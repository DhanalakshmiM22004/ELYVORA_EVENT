import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models.js';
import { protect } from '../middleware.js';
import { notify, mail } from '../services.js';
const r = Router();
// Social IDs are re-read from .env on every request, so saving the file is enough (no server restart needed)
const here = p => fileURLToPath(new URL(p, import.meta.url));
// Looks in server/.env first, then client/.env and common Windows mistakes such as .env.txt
const DEFAULT_ID = '1005742608297-n01osh4vf2l15o5q5ffrbjvb450svffm.apps.googleusercontent.com';   // ELYVORA web client
const ENV_FILES = [path.resolve(process.cwd(), '.env'), here('../.env'), here('../.env.txt'), here('../../client/.env'), here('../../client/.env.txt'), here('../../.env')];
export const googleId = () => {
  let found = false;
  for (const f of ENV_FILES) {
    try {
      const v = dotenv.parse(fs.readFileSync(f)); found = true;
      const id = (v.GOOGLE_CLIENT_ID || v.VITE_GOOGLE_CLIENT_ID || '').trim();
      if (id) return { id, file: f, found };
    } catch { /* file does not exist */ }
  }
  const env = (process.env.GOOGLE_CLIENT_ID || '').trim();
  return env ? { id: env, file: 'environment', found } : { id: DEFAULT_ID, file: 'the built-in default', found };
};
const APP = process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173';
const send = (u, res) => res.json({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: { id: u._id, name: u.name, email: u.email, role: u.role, saved: u.saved, avatar: u.avatar } });
const strong = p => typeof p === 'string' && p.length >= 8 && /\d/.test(p) && /[A-Za-z]/.test(p);
const json = async url => { const x = await fetch(url.url || url, url.headers ? { headers: url.headers } : undefined); return x.json(); };
// find or create the account that belongs to a verified social profile
async function social({ email, name, avatar }) {
  email = email.toLowerCase(); let u = await User.findOne({ email });
  if (!u) {
    u = await User.create({ name: name || email.split('@')[0], email, avatar, password: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10), role: 'user' });
    await notify(u._id, 'registration', 'Welcome to ELYVORA', `Hi ${u.name}, your account is ready. Discover events, book tickets and plan your weekends.`, { link: '/events' });
  } else if (!u.avatar && avatar) { u.avatar = avatar; await u.save(); }
  return u;
}
r.post('/register', async (req, res) => {
  const { name = '', email = '', password, role = 'user' } = req.body;
  if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter your name and a valid email.' });
  if (!strong(password)) return res.status(400).json({ message: 'Password must be at least 8 characters and include a letter and a number.' });
  if (await User.findOne({ email: email.trim().toLowerCase() })) return res.status(400).json({ message: 'Email already registered' });
  const u = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password: await bcrypt.hash(password, 10), role: role === 'organizer' ? 'organizer' : 'user' });
  await notify(u._id, 'registration', 'Welcome to ELYVORA', `Hi ${u.name}, your account is ready. Discover events, book tickets and plan your weekends.`, { link: '/events' });
  send(u, res);
});
r.post('/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').trim().toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) return res.status(400).json({ message: 'Invalid email or password' });
  send(u, res);
});
// ---- Google sign-in (access token from Google popup, verified against Google) ----
r.post('/google', async (req, res) => {
  const CID = googleId().id, t = encodeURIComponent(req.body.accessToken || '');
  if (!CID) return res.status(501).json({ message: 'Google sign-in is not configured on the server (set GOOGLE_CLIENT_ID).' });
  const ti = await json('https://oauth2.googleapis.com/tokeninfo?access_token=' + t);
  if (ti.aud !== CID && ti.azp !== CID) return res.status(401).json({ message: 'Invalid Google sign-in.' });
  const info = await json({ url: 'https://www.googleapis.com/oauth2/v3/userinfo', headers: { Authorization: 'Bearer ' + req.body.accessToken } });
  if (!info.email || info.email_verified === false) return res.status(400).json({ message: 'Your Google email is not verified.' });
  send(await social({ email: info.email, name: info.name, avatar: info.picture }), res);
});
// ---- forgot / reset password ----
r.post('/forgot', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').trim().toLowerCase() });
  if (u) {
    const raw = crypto.randomBytes(32).toString('hex'), link = `/reset-password?token=${raw}`;
    u.resetToken = crypto.createHash('sha256').update(raw).digest('hex'); u.resetExpires = Date.now() + 3600e3; await u.save();
    if (!process.env.SMTP_HOST) console.log('PASSWORD RESET LINK (SMTP not configured):', APP + link);
    await mail(u.email, 'Reset your ELYVORA password', 'We received a request to reset your password. This link works for 1 hour. If you did not ask for this, you can safely ignore this email.', [], link, 'Reset password');
  }
  res.json({ message: 'If that email is registered, a reset link has been sent.' });   // same answer either way
});
r.post('/reset', async (req, res) => {
  const { token = '', password } = req.body;
  if (!strong(password)) return res.status(400).json({ message: 'Password must be at least 8 characters and include a letter and a number.' });
  const u = await User.findOne({ resetToken: crypto.createHash('sha256').update(token).digest('hex'), resetExpires: { $gt: Date.now() } });
  if (!u) return res.status(400).json({ message: 'This reset link is invalid or has expired.' });
  u.password = await bcrypt.hash(password, 10); u.resetToken = undefined; u.resetExpires = undefined; await u.save();
  send(u, res);
});
// public client IDs so the website needs no extra config
r.get('/providers', (_, res) => { const g = googleId(); res.json({ google: g.id || null, envFound: g.found }); });
r.get('/me', protect, (req, res) => res.json(req.user));
r.post('/save/:id', protect, async (req, res) => {
  const u = req.user, i = u.saved.findIndex(x => x.equals(req.params.id));
  i > -1 ? u.saved.splice(i, 1) : u.saved.push(req.params.id);
  await u.save(); res.json(u.saved);
});
export default r;
