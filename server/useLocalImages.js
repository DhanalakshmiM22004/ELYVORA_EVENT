// Sets every event & category to a matching LOCAL image (no internet, no API key).
// If you add a real photo named after the event in client/public/images/photos/ (e.g. summer-music-festival.jpg), it is used instead.
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { Event, Category } from './models.js';
const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/public/images');
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const find = (kind, name) => {
  const s = slug(name);
  for (const ext of ['jpg', 'jpeg', 'png', 'webp']) if (fs.existsSync(`${pub}/photos/${s}.${ext}`)) return `/images/photos/${s}.${ext}`;
  return `/images/${kind}/${s}.svg`;
};
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elyvora');
for (const e of await Event.find()) { await Event.updateOne({ _id: e._id }, { image: find('events', e.title) }); console.log('event   ', e.title); }
for (const c of await Category.find()) { await Category.updateOne({ _id: c._id }, { image: find('categories', c.name) }); console.log('category', c.name); }
console.log('Done — hard refresh the website (Ctrl+Shift+R).'); process.exit();
