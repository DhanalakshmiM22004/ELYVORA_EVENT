// Run:  node applyImageLinks.js   — tests every link from your computer and saves the first one that works.
import 'dotenv/config';
import mongoose from 'mongoose';
import { Event, Category } from './models.js';
import { EVENTS, CATEGORIES } from './imageLinks.js';
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
async function works(u) {
  for (const init of [{ method: 'HEAD' }, { headers: { Range: 'bytes=0-0' } }]) {
    try { const r = await fetch(u, { ...init, signal: AbortSignal.timeout(15000) }); if (r.ok && (r.headers.get('content-type') || '').startsWith('image')) return true; } catch {}
  }
  return false;
}
async function pick(links, kind, name) {
  for (const u of links) if (await works(u)) return { img: u, ok: true };
  return { img: `/images/${kind}/${slug(name)}.svg`, ok: false };   // falls back to built-in artwork
}
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elyvora');
for (const [t, links] of Object.entries(EVENTS)) { const { img, ok } = await pick(links, 'events', t); await Event.updateOne({ title: t }, { image: img }); console.log(ok ? 'PHOTO  ' : 'NO LINK', t); }
for (const [n, links] of Object.entries(CATEGORIES)) { const { img, ok } = await pick(links, 'categories', n); await Category.updateOne({ name: n }, { image: img }); console.log(ok ? 'PHOTO  ' : 'NO LINK', 'category', n); }
console.log('\nNO LINK = none of its links worked. Paste a working photo link for it in imageLinks.js and run again.'); process.exit();
