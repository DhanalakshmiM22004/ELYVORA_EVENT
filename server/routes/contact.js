import { Router } from 'express';
import { ContactMessage } from '../models.js';
import { mail } from '../services.js';
const r = Router(), hits = new Map();
export const inbox = () => process.env.CONTACT_TO || 'elyvoraevent@gmail.com';
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
r.post('/', async (req, res) => {
  const get = (k, n) => String(req.body[k] || '').trim().slice(0, n);
  const name = get('name', 80), email = get('email', 120), subject = get('subject', 80), message = get('message', 3000);
  if (!name || !subject || !message || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please fill in every field with a valid email address.' });
  const recent = (hits.get(req.ip) || []).filter(t => Date.now() - t < 6e5);
  if (recent.length >= 5) return res.status(429).json({ message: 'Too many messages. Please try again in a few minutes.' });
  hits.set(req.ip, [...recent, Date.now()]);
  if (req.body.via === 'emailjs') { await ContactMessage.create({ name, email, subject, message, emailed: true }); return res.json({ message: 'saved' }); }
  const doc = await ContactMessage.create({ name, email, subject, message });   // saved even if email fails
  const emailed = await mail(inbox(), `Contact form: ${subject.replace(/[\r\n]/g, ' ')}`, `From: <b>${esc(name)}</b> (${esc(email)})<br><br>${esc(message).replace(/\n/g, '<br>')}`, [], '', '', email);
  await ContactMessage.updateOne({ _id: doc._id }, { emailed });
  if (!emailed) return res.status(503).json({ message: `We could not send your message right now. Please email ${inbox()} directly.` });
  res.json({ message: 'Thank you — your message has been sent ✓' });
});
export default r;
