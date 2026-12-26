import { Router } from 'express';
import { Refund, Booking } from '../models.js';
import { protect, role } from '../middleware.js';
import { processRefund, notify } from '../services.js';
const r = Router();
const pop = q => q.populate({ path: 'booking', populate: { path: 'event', select: 'title' } }).populate('user', 'name email').populate('payment', 'method status amount');
r.get('/mine', protect, async (req, res) => res.json(await pop(Refund.find({ user: req.user._id }).sort('-createdAt'))));
r.get('/', protect, role('admin'), async (_, res) => res.json(await pop(Refund.find().sort('-createdAt').limit(200))));
r.post('/:id/approve', protect, role('admin'), async (req, res) => {
  const rf = await Refund.findById(req.params.id); if (!rf || !['requested', 'failed'].includes(rf.status)) return res.status(400).json({ message: 'Refund is not awaiting approval' });
  res.json(await processRefund(rf));
});
r.post('/:id/reject', protect, role('admin'), async (req, res) => {
  const rf = await Refund.findById(req.params.id); if (!rf || rf.status !== 'requested') return res.status(400).json({ message: 'Refund is not awaiting approval' });
  rf.status = 'rejected'; rf.note = req.body.note || 'Not eligible'; await rf.save(); await Booking.updateOne({ _id: rf.booking }, { refundStatus: 'rejected' });
  await notify(rf.user, 'refund', 'Refund request declined', `Your refund request of Rs ${rf.amount} was declined. Reason: ${rf.note}`, { link: '/bookings' });
  res.json(rf);
});
export default r;
