import { Router } from 'express';
import mongoose from 'mongoose';
import { User, Event, Booking, Payment, Refund } from '../models.js';
import { protect, role } from '../middleware.js';
const r = Router(), DAY = 864e5;
// time buckets for the "This Week / This Month / This Year" charts
function buckets(range) {
  const now = new Date(), out = [];
  if (range === 'year') for (let i = 11; i >= 0; i--) { const s = new Date(now.getFullYear(), now.getMonth() - i, 1), e = new Date(now.getFullYear(), now.getMonth() - i + 1, 1); out.push({ label: s.toLocaleString('en', { month: 'short' }), s, e }); }
  else { const n = range === 'week' ? 7 : 10, step = range === 'week' ? 1 : 3, end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    for (let i = n - 1; i >= 0; i--) { const e = new Date(+end - i * step * DAY), s = new Date(+e - step * DAY); out.push({ label: step === 1 ? s.toLocaleString('en', { weekday: 'short' }) : `${s.getDate()} ${s.toLocaleString('en', { month: 'short' })}`, s, e }); } }
  return out;
}
const rangeOf = q => ['week', 'month', 'year'].includes(q) ? q : 'month';
const rev = b => b.subtotal ?? b.total ?? 0;            // ticket revenue (booking fee excluded)
const mine = async u => Event.find(u.role === 'admin' ? {} : { $or: [{ createdBy: u._id }, { organizer: u.name }] }).lean();
// ---- organizer overview ----
r.get('/organizer', protect, role('organizer', 'admin'), async (req, res) => {
  const events = await mine(req.user), ids = events.map(e => e._id), range = rangeOf(req.query.range);
  const bookings = await Booking.find({ event: { $in: ids }, status: { $ne: 'cancelled' } }).select('createdAt quantity subtotal total event checkedIn').lean();
  const series = buckets(range).map(({ label, s, e }) => { const bs = bookings.filter(b => b.createdAt >= s && b.createdAt < e); return { label, revenue: bs.reduce((n, b) => n + rev(b), 0), bookings: bs.length }; });
  const perEvent = events.map(e => { const bs = bookings.filter(b => String(b.event) === String(e._id)); return { _id: e._id, title: e.title, date: e.date, status: e.status, city: e.city, tickets: bs.reduce((n, b) => n + b.quantity, 0), revenue: bs.reduce((n, b) => n + rev(b), 0), checkedIn: bs.filter(b => b.checkedIn).reduce((n, b) => n + b.quantity, 0) }; });
  res.json({ range, stats: { events: events.length, attendees: bookings.reduce((n, b) => n + b.quantity, 0), revenue: bookings.reduce((n, b) => n + rev(b), 0), checkedIn: perEvent.reduce((n, e) => n + e.checkedIn, 0) }, series, perEvent });
});
// bookings of my events (admin: all)
r.get('/bookings', protect, role('organizer', 'admin'), async (req, res) => {
  const ids = (await mine(req.user)).map(e => e._id);
  res.json(await Booking.find({ event: { $in: ids } }).populate('event', 'title date time city').populate('user', 'name email').sort('-createdAt').limit(500).select('-qr'));
});
// ---- admin overview ----
r.get('/admin', protect, role('admin'), async (req, res) => {
  const range = rangeOf(req.query.range), bk = buckets(range), from = bk[0].s;
  const [users, events, organizers, bookingsAll, pays, pendingRefunds, newUsers, newBookings] = await Promise.all([
    User.countDocuments(), Event.countDocuments(), User.countDocuments({ role: 'organizer' }), Booking.countDocuments({ status: { $ne: 'cancelled' } }),
    Payment.find({ status: { $in: ['successful', 'partially_refunded', 'refunded'] } }).select('amount refunded').lean(), Refund.countDocuments({ status: 'requested' }),
    User.find({ createdAt: { $gte: from } }).select('createdAt').lean(), Booking.find({ createdAt: { $gte: from }, status: { $ne: 'cancelled' } }).select('createdAt').lean()]);
  const inB = (list, s, e) => list.filter(x => x.createdAt >= s && x.createdAt < e).length;
  res.json({ range, stats: { users, events, organizers, bookings: bookingsAll, revenue: pays.reduce((n, p) => n + (p.amount - (p.refunded || 0)), 0), pendingRefunds },
    series: bk.map(({ label, s, e }) => ({ label, users: inB(newUsers, s, e), bookings: inB(newBookings, s, e) })) });
});
r.get('/admin/users', protect, role('admin'), async (_, res) => res.json(await User.find().select('-password -resetToken -resetExpires').sort('-createdAt').lean()));
r.patch('/admin/users/:id', protect, role('admin'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'User not found' });
  if (!['user', 'organizer', 'admin'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role' });
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: 'You cannot change your own role.' });
  const u = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
  u ? res.json(u) : res.status(404).json({ message: 'User not found' });
});
export default r;
