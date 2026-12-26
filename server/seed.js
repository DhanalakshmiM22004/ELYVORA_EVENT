// Creates demo users, categories and events.  Run:  npm run seed   (also runs automatically when the database is empty)
// Event dates are generated relative to TODAY, so there are always upcoming events.
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Event, Category, Review } from './models.js';
import { EVENTS as PHOTO, CATEGORIES as CATPHOTO } from './imageLinks.js';
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const day = n => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + n); return d; };
const E = (title, category, city, venue, inDays, time, price, views, theme = 'default', mode = 'offline') => ({
  title, category, city, venue, date: day(inDays), time, price, views, theme, mode, cancelHours: 48, organizer: 'ELYVORA Events',
  image: PHOTO[title]?.[0] || `/images/events/${slug(title)}.svg`,
  description: `${title} brings together the best of ${category.toLowerCase()} for an unforgettable experience${mode === 'online' ? ' — join live from anywhere' : ` at ${venue}, ${city}`}. Expect world-class production, curated moments and seamless entry with your QR ticket.` });
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elyvora');
await Promise.all([User.deleteMany(), Event.deleteMany(), Category.deleteMany(), Review.deleteMany()]);
// Public sites must not use the known demo password: set SEED_PASSWORD on the host
const plain = process.env.SEED_PASSWORD || (process.env.NODE_ENV === 'production' ? Math.random().toString(36).slice(2) + Date.now().toString(36) : 'elyvora123');
const pw = await bcrypt.hash(plain, 10);
const [admin, organizer, demo] = await User.create([{ name: 'Admin', email: 'admin@elyvora.com', password: pw, role: 'admin' }, { name: 'ELYVORA Events', email: 'organizer@elyvora.com', password: pw, role: 'organizer' }, { name: 'Demo User', email: 'user@elyvora.com', password: pw }]);
await Category.insertMany(Object.entries(CATPHOTO).map(([name, links]) => ({ name, slug: name.toLowerCase(), image: links[0] })));
const events = await Event.insertMany([
  E('Summer Music Festival', 'Music', 'Chennai', 'YMCA Grounds', 14, '7:00 PM', 999, 1250, 'neon'),
  E('Indie Acoustic Nights', 'Music', 'Bengaluru', 'Phoenix Arena', 21, '8:00 PM', 600, 540),
  E('Electronic Sunrise DJ Set', 'Music', 'Mumbai', 'Jio Gardens', 9, '9:00 PM', 1800, 980, 'neon'),
  E('Theatre Night: The Last Act', 'Arts', 'Chennai', 'Museum Theatre', 18, '6:30 PM', 500, 820),
  E('Contemporary Art Exhibition', 'Arts', 'Mumbai', 'NGMA Gallery', 25, '10:00 AM', 200, 540),
  E('Street Food Carnival', 'Food', 'Bengaluru', 'Palace Grounds', 12, '12:00 PM', 300, 700),
  E("Chef's Table Wine Evening", 'Food', 'Chennai', 'Taj Coromandel', 30, '7:30 PM', 3500, 310),
  E('Esports Arena Cup', 'Gaming', 'Bengaluru', 'KTPO Hall', 27, '4:00 PM', 400, 610, 'dark'),
  E('Retro Gaming Expo', 'Gaming', 'Chennai', 'Trade Centre', 40, '11:00 AM', 250, 330, 'dark'),
  E('Tech Leaders Summit', 'Corporate', 'Chennai', 'ITC Grand Chola', 33, '9:00 AM', 1500, 380, 'navy'),
  E('Startup Pitch Day', 'Corporate', 'Bengaluru', 'The Leela', 45, '10:00 AM', 800, 290, 'navy'),
  E('Royal Wedding Expo', 'Wedding', 'Mumbai', 'Bandra Fort Hall', 50, '11:00 AM', 0, 460, 'gold'),
  E('Sunset Yoga Retreat', 'Wellness', 'Chennai', "Elliot's Beach", 5, '5:30 PM', 0, 290),
  E('Marathon: Run for Chennai', 'Sports', 'Chennai', 'Marina Beach', 37, '5:00 AM', 350, 720),
  E('Pro Kabaddi Fan Night', 'Sports', 'Mumbai', 'NSCI Dome', 55, '7:00 PM', 700, 640),
  E('AI & Web Hackathon 48h', 'Tech', 'Bengaluru', 'Online · Microsoft Teams', 35, '9:00 AM', 100, 510, 'default', 'online'),
  E('Stand-Up Comedy Live', 'Comedy', 'Mumbai', 'Canvas Laugh Club', 16, '8:30 PM', 450, 600),
  E('Couture Fashion Week', 'Fashion', 'Mumbai', 'Jio World Centre', 60, '6:00 PM', 2200, 450),
  E('Photography Masterclass', 'Education', 'Chennai', 'Madras Studio', 23, '10:00 AM', 900, 260)].map(e => ({ ...e, createdBy: organizer._id })));
const by = t => events.find(e => e.title === t)._id;     // a few sample reviews so ratings show up
await Review.insertMany([[by('Summer Music Festival'), demo, 5, 'Unreal energy and amazing sound!'], [by('Summer Music Festival'), admin, 4, 'Great lineup, well organised.'], [by('Electronic Sunrise DJ Set'), demo, 5, 'Best night of the year.'], [by('Marathon: Run for Chennai'), demo, 4, 'Smooth route and great volunteers.']].map(([event, user, rating, comment]) => ({ event, user: user._id, rating, comment })));
console.log('Seeded: 3 users, 12 categories, 19 events. Logins: admin@ / organizer@ / user@elyvora.com  (password: SEED_PASSWORD, or elyvora123 on your own computer)');
process.exit();
