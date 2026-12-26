import { Router } from 'express';
import mongoose from 'mongoose';
import { Event, Category, Review, Booking } from '../models.js';
import { protect, role } from '../middleware.js';
import { startAt, cancelBooking, notifyEventUsers } from '../services.js';
import { forecast, isOutdoor } from '../weather.js';
const r = Router(), streams = new Map();
r.param('id', (req, res, next, id) => mongoose.isValidObjectId(id) ? next() : res.status(404).json({ message: 'Event not found' }));   // malformed id = not found
const broadcast = (id, data) => { for (const res of streams.get(String(id)) || []) res.write(`data: ${JSON.stringify(data)}\n\n`); };
const canManage = (u, e) => u.role === 'admin' || !e.createdBy || e.createdBy.equals(u._id);
r.get('/categories', async (_, res) => res.json(await Category.find()));
r.get('/organizer/mine', protect, role('organizer', 'admin'), async (req, res) => {
  const f = req.user.role === 'admin' ? {} : { $or: [{ createdBy: req.user._id }, { organizer: req.user.name }] };
  const list = await Event.find(f).sort('date').lean();
  for (const e of list) { const bs = await Booking.find({ event: e._id, status: { $ne: 'cancelled' } }); e.bookings = bs.reduce((n, b) => n + b.quantity, 0); e.revenue = bs.reduce((n, b) => n + b.total, 0); e.checkedIn = bs.filter(b => b.checkedIn).length; }
  res.json(list);
});
r.get('/', async (req, res) => {
  const { q, category, categories, city, free, sort, mode, minPrice, maxPrice } = req.query, f = {};
  if (q) f.$or = [{ title: new RegExp(q, 'i') }, { category: new RegExp(q, 'i') }, { city: new RegExp(q, 'i') }];
  if (categories) f.category = { $in: String(categories).split(',').filter(Boolean) }; else if (category && category !== 'All') f.category = category;
  if (city) f.city = city;
  const modes = String(mode || '').split(',').filter(Boolean);                         // online / offline checkboxes
  if (modes.length === 1) f.mode = modes[0] === 'online' ? 'online' : { $ne: 'online' };
  if (free === 'true') f.price = 0; else if (minPrice || maxPrice) f.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
  if (req.query.from || req.query.to) f.date = { ...(req.query.from && { $gte: new Date(req.query.from) }), ...(req.query.to && { $lte: new Date(req.query.to) }) };
  const list = await Event.find(f).sort('date').lean();
  for (const e of list) { const bs = await Booking.find({ event: e._id, status: { $ne: 'cancelled' } }); e.bookings = bs.reduce((n, b) => n + b.quantity, 0); e.revenue = bs.reduce((n, b) => n + b.total, 0); e.checkedIn = bs.filter(b => b.checkedIn).length; }
  res.json(list);
});
r.get('/', async (req, res) => {
  const { q, category, city, free, sort } = req.query, f = {};
  if (q) f.$or = [{ title: new RegExp(q, 'i') }, { category: new RegExp(q, 'i') }, { city: new RegExp(q, 'i') }];
  if (category && category !== 'All') f.category = category;
  if (city) f.city = city;
  if (free === 'true') f.price = 0;
  if (req.query.from || req.query.to) f.date = { ...(req.query.from && { $gte: new Date(req.query.from) }), ...(req.query.to && { $lte: new Date(req.query.to) }) };
  const list = await Event.find(f).sort(sort === 'date' ? { date: 1 } : { views: -1 }).lean();
  const agg = await Review.aggregate([{ $group: { _id: '$event', avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  const m = Object.fromEntries(agg.map(a => [String(a._id), { avg: +a.avg.toFixed(1), count: a.count }]));
  res.json(list.map(e => ({ ...e, rating: m[String(e._id)] || { avg: 0, count: 0 } })));
});
r.get('/:id', async (req, res) => {
  const e = await Event.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true }).lean();
  if (!e) return res.status(404).json({ message: 'Not found' });
  const rs = await Review.find({ event: e._id }); e.rating = { count: rs.length, avg: rs.length ? +(rs.reduce((n, x) => n + x.rating, 0) / rs.length).toFixed(1) : 0 };
  res.json(e);
});
r.post('/', protect, role('organizer', 'admin'), async (req, res) => res.status(201).json(await Event.create({ ...req.body, createdBy: req.user._id, organizer: req.user.name })));
r.delete('/:id', protect, role('organizer', 'admin'), async (req, res) => { await Event.findByIdAndDelete(req.params.id); res.json({ ok: true }); });
// ---- weather + indoor alternatives ----
r.get('/:id/weather', async (req, res) => {
  const e = await Event.findById(req.params.id); if (!e) return res.status(404).json({});
  const outdoor = isOutdoor(e), w = await forecast(e.city, new Date(e.date).toISOString().slice(0, 10)), rainy = !!w && w.rainChance >= 60;
  let alternatives = [];
  if (outdoor && rainy) alternatives = (await Event.find({ city: e.city, status: 'active', _id: { $ne: e._id } }).limit(12)).filter(x => !isOutdoor(x)).slice(0, 3);
  res.json({ outdoor, forecast: w, rainy, alternatives });
});
// ---- reviews & ratings ----
r.get('/:id/reviews', async (req, res) => res.json(await Review.find({ event: req.params.id }).populate('user', 'name').sort('-createdAt')));
r.post('/:id/reviews', protect, async (req, res) => {
  const e = await Event.findById(req.params.id), b = await Booking.findOne({ event: req.params.id, user: req.user._id, status: { $ne: 'cancelled' } });
  if (!e || !b) return res.status(403).json({ message: 'Only attendees who booked this event can review it' });
  if (process.env.STRICT_REVIEWS === 'true' && !b.checkedIn && startAt(e) > new Date()) return res.status(403).json({ message: 'You can review after attending the event' });
  const rating = Math.min(5, Math.max(1, +req.body.rating || 5));
  res.status(201).json(await Review.findOneAndUpdate({ event: e._id, user: req.user._id }, { rating, comment: req.body.comment || '' }, { upsert: true, new: true }));
});
// ---- live updates (organizer) + realtime stream ----
r.get('/:id/stream', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' }); res.flushHeaders(); res.write('retry: 5000\n\n');
  const s = streams.get(req.params.id) || new Set(); s.add(res); streams.set(req.params.id, s); req.on('close', () => s.delete(res));
});
r.post('/:id/updates', protect, role('organizer', 'admin'), async (req, res) => {
  const e = await Event.findById(req.params.id); if (!e || !canManage(req.user, e)) return res.status(403).json({ message: 'Not allowed' });
  const { type = 'announcement', message = '', venue, date, time } = req.body, notes = [];
  if (venue && venue !== e.venue) { notes.push(`Venue changed to ${venue}`); e.venue = venue; }
  if (date && new Date(date).toISOString() !== new Date(e.date).toISOString()) { notes.push(`Date changed to ${new Date(date).toDateString()}`); e.date = date; }
  if (time && time !== e.time) { notes.push(`Time changed to ${time}`); e.time = time; }
  const text = [...notes, message].filter(Boolean).join('. ');
  if (!text) return res.status(400).json({ message: 'Write a message or change a detail' });
  const kind = notes.length ? (venue ? 'venue' : 'schedule') : type;
  e.updates.push({ type: kind, message: text }); await e.save();
  await notifyEventUsers(e, notes.length ? 'event_update' : 'announcement', `${notes.length ? 'Event update' : 'Announcement'}: ${e.title}`, text);
  broadcast(e._id, { type: kind, message: text, createdAt: new Date() });
  res.json(e);
});
r.post('/:id/cancel', protect, role('organizer', 'admin'), async (req, res) => {
  const e = await Event.findById(req.params.id); if (!e || !canManage(req.user, e)) return res.status(403).json({ message: 'Not allowed' });
  e.status = 'cancelled'; e.updates.push({ type: 'cancelled', message: 'This event has been cancelled. Full refunds are being issued.' }); await e.save();
  for (const b of await Booking.find({ event: e._id, status: { $ne: 'cancelled' } })) await cancelBooking(b, e, { force: true, reason: `${e.title} has been cancelled by the organizer.` });
  broadcast(e._id, { type: 'cancelled', message: 'This event has been cancelled.', createdAt: new Date() });
  res.json(e);
});
export default r;
