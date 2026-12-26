import { Router } from 'express';
import { Booking } from '../models.js';
import { protect, role } from '../middleware.js';
import { ticketPDF, icsFor, parseQR, cancelBooking, notify, itemsText } from '../services.js';
const r = Router();
const mine = async (req, res) => {
  const b = await Booking.findById(req.params.id).populate('event');
  if (!b || (!b.user.equals(req.user._id) && req.user.role !== 'admin')) { res.status(404).json({ message: 'Booking not found' }); return null; }
  return b;
};
r.get('/mine', protect, async (req, res) => res.json(await Booking.find({ user: req.user._id }).populate('event').sort('-createdAt')));
r.get('/:id/ticket.pdf', protect, async (req, res) => { const b = await mine(req, res); if (!b) return; res.type('pdf').send(await ticketPDF(b, b.event)); });
r.get('/:id/calendar.ics', protect, async (req, res) => { const b = await mine(req, res); if (!b) return; res.type('text/calendar').send(icsFor(b, b.event)); });
r.post('/:id/cancel', protect, async (req, res) => {
  const b = await mine(req, res); if (!b) return;
  if (b.status === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });
  try { const r2 = await cancelBooking(b, b.event, { reason: `You cancelled booking ${b.bookingId}.` }); res.json({ refund: r2.amount, status: r2.status }); } catch (x) { res.status(400).json({ message: x.message }); }
});
// Smart QR verification (organizer / admin)
r.post('/checkin', protect, role('organizer', 'admin'), async (req, res) => {
  const id = parseQR(req.body.code);
  if (!id) return res.status(400).json({ valid: false, message: 'Invalid or forged QR code' });
  const b = await Booking.findOne({ bookingId: id }).populate('event');
  if (!b) return res.status(404).json({ valid: false, message: 'Ticket not found' });
  const e = b.event;
  if (req.user.role !== 'admin' && e.createdBy && !e.createdBy.equals(req.user._id)) return res.status(403).json({ valid: false, message: 'This ticket is for another organizer\'s event' });
  if (b.status === 'cancelled' || e.status === 'cancelled') return res.status(400).json({ valid: false, message: 'Ticket was cancelled' });
  if (b.checkedIn) return res.status(409).json({ valid: false, message: 'Ticket already used' });
  b.checkedIn = true; await b.save();
  await notify(b.user, 'checkin', 'Checked in', `Welcome to ${e.title}! Enjoy the event.`, { email: false });
  res.json({ valid: true, message: 'Entry allowed', attendee: b.attendee, ticketType: b.ticketType, quantity: b.quantity, tickets: itemsText(b), event: e.title });
});
export default r;
