import { Router } from 'express';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { Event, User, Payment, Refund, Booking } from '../models.js';
import { protect, role } from '../middleware.js';
import { MULT, pricing, createBooking, notify, rzpAuth } from '../services.js';
const r = Router(), KEY = process.env.RAZORPAY_KEY_ID, SECRET = process.env.RAZORPAY_KEY_SECRET, LIVE = !!(KEY && SECRET);
const rzp = async (path, method = 'GET', body) => { const x = await fetch('https://api.razorpay.com/v1' + path, { method, headers: { Authorization: rzpAuth(), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }); const j = await x.json(); if (!x.ok) throw new Error(j.error?.description || 'Gateway error'); return j; };
const validAttendee = (b, q) => {
  if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test((b.attendee || '').trim())) return 'Please enter the attendee\'s full name.';
  if (!/^\S+@\S+\.\S+$/.test((b.email || '').trim())) return 'Please enter a valid email address for the ticket.';
  if (!/^[6-9]\d{9}$/.test(String(b.phone || '').trim())) return 'Please enter a valid 10-digit mobile number.';
  if (q > 1 && (!Array.isArray(b.guests) || b.guests.length < q - 1 || b.guests.slice(0, q - 1).some(g => String(g).trim().length < 2))) return 'Please enter the name of every guest.';
  return '';
};
const load = async (req, res, strict = false) => {
  const b = req.body, event = await Event.findById(b.eventId);
  // several ticket types per booking: items = [{ ticketType, quantity }]  (old single ticketType + quantity still accepted)
  const raw = Array.isArray(b.items) ? b.items : [{ ticketType: b.ticketType || 'General', quantity: b.quantity || 1 }];
  const items = raw.map(i => ({ ticketType: i.ticketType, quantity: +i.quantity })).filter(i => i.quantity > 0), q = items.reduce((n, i) => n + i.quantity, 0);
  if (!event || !items.length || items.some(i => !MULT[i.ticketType] || !Number.isInteger(i.quantity)) || q < 1 || q > 10) { res.status(400).json({ message: 'Please choose between 1 and 10 tickets.' }); return null; }
  if (event.status === 'cancelled') { res.status(400).json({ message: 'This event has been cancelled' }); return null; }
  const bad = strict && validAttendee(b, q); if (bad) { res.status(400).json({ message: bad }); return null; }
  const label = items.length === 1 ? items[0].ticketType : items.map(i => `${i.ticketType} x${i.quantity}`).join(' + ');
  return { event, items, ticketType: label, quantity: q, ...pricing(event, items) };
};
async function markFailed(p, reason) {
  if (!p || ['successful', 'refunded', 'partially_refunded'].includes(p.status) || p.booking) return;
  p.status = 'failed'; p.failureReason = reason; await p.save();
  const ev = await Event.findById(p.event);
  await notify(p.user, 'payment_failed', 'Payment failed', `Your payment of Rs ${p.amount} for ${ev?.title || 'your booking'} was not completed${reason ? ' (' + reason + ')' : ''}. No booking was made - please try again.`, { link: `/events/${p.event}` });
}
async function finalize(p) {                       // idempotent: safe to call from verify AND webhook
  if (p.booking) return Booking.findById(p.booking);
  const lock = await Payment.findOneAndUpdate({ _id: p._id, booking: { $exists: false }, finalizing: { $ne: true } }, { finalizing: true });
  if (!lock) return Booking.findOne({ payment: p._id });
  return createBooking({ user: await User.findById(p.user), event: await Event.findById(p.event), payment: p });
}
r.get('/config', (_, res) => res.json({ demo: !LIVE, keyId: KEY || null, version: 2 }));
r.post('/quote', async (req, res) => { const d = await load(req, res); if (d) res.json({ subtotal: d.subtotal, fee: d.fee, tax: d.tax, total: d.total }); });
// Steps 2-3: backend calculates total and creates the order
r.post('/order', protect, async (req, res) => {
  const d = await load(req, res, true); if (!d) return;
  const b = req.body, p = await Payment.create({ user: req.user._id, event: d.event._id, ticketType: d.ticketType, quantity: d.quantity, items: d.items, attendee: b.attendee.trim(), email: b.email.trim(), phone: String(b.phone).trim(), guests: (b.guests || []).slice(0, d.quantity - 1).map(g => String(g).trim()), subtotal: d.subtotal, fee: d.fee, tax: d.tax, amount: d.total });
  if (!d.total) { p.method = 'free'; p.status = 'successful'; p.razorpayPaymentId = 'free'; await p.save(); return res.json({ free: true, booking: await finalize(p) }); }
  if (!LIVE) { p.razorpayOrderId = 'demo_order_' + crypto.randomBytes(5).toString('hex'); await p.save(); return res.json({ demo: true, orderId: p.razorpayOrderId, amount: d.total }); }
  try { const o = await rzp('/orders', 'POST', { amount: d.total * 100, currency: 'INR', receipt: 'ely_' + p._id, notes: { event: d.event.title } }); p.razorpayOrderId = o.id; await p.save(); res.json({ orderId: o.id, amount: d.total, keyId: KEY }); }
  catch (x) { await markFailed(p, x.message); res.status(502).json({ message: x.message }); }
});
// Steps 6-7: verify signature, confirm captured status, then confirm the booking
r.post('/verify', protect, async (req, res) => {
  const { orderId, paymentId, signature, simulateFail, method, methodDetail, failReason } = req.body, p = await Payment.findOne({ razorpayOrderId: orderId, user: req.user._id });
  if (!p) return res.status(404).json({ message: 'Payment not found' });
  if (p.booking) return res.json(await Booking.findById(p.booking));
  p.status = 'processing'; await p.save();
  const fail = async msg => { await markFailed(p, msg); res.status(402).json({ message: 'Payment failed. ' + msg }); };
  if (!LIVE) {
    if (!orderId.startsWith('demo_order_')) return fail('Gateway not configured.');
    if (simulateFail) return fail(String(failReason || 'Payment declined.').slice(0, 80));
    p.razorpayPaymentId = 'demo_pay_' + crypto.randomBytes(5).toString('hex'); p.method = ['upi', 'card', 'netbanking', 'wallet', 'emi'].includes(method) ? method : 'upi'; p.methodDetail = String(methodDetail || '').slice(0, 60);
  } else {
    if (crypto.createHmac('sha256', SECRET).update(`${orderId}|${paymentId}`).digest('hex') !== signature) return fail('Signature mismatch.');
    try {
      let e = await rzp(`/payments/${paymentId}`);
      if (e.status === 'authorized') e = await rzp(`/payments/${paymentId}/capture`, 'POST', { amount: e.amount, currency: e.currency });
      if (e.status !== 'captured' || e.order_id !== orderId || e.amount !== p.amount * 100) return fail(`Payment status is "${e.status}".`);
      p.razorpayPaymentId = paymentId; p.method = e.method; p.methodDetail = e.vpa || e.bank || e.wallet || (e.card && `${e.card.network} ${e.card.type} •••• ${e.card.last4}`) || '';
    } catch (x) { return fail(x.message); }
  }
  p.status = 'successful'; await p.save();
  res.status(201).json(await finalize(p));
});
// UPI QR for users without a UPI ID (demo VPA until a real gateway is connected; Razorpay checkout shows its own live QR)
r.post('/qr', protect, async (req, res) => {
  const p = await Payment.findOne({ razorpayOrderId: req.body.orderId, user: req.user._id });
  if (!p || p.booking || p.status === 'failed') return res.status(404).json({ message: 'Payment not found or already completed' });
  const url = `upi://pay?pa=${encodeURIComponent(process.env.UPI_VPA || 'elyvora@demo')}&pn=ELYVORA&am=${p.amount}&cu=INR&tn=${encodeURIComponent('ELYVORA ' + p.razorpayOrderId)}&tr=${p.razorpayOrderId}`;
  res.json({ qr: await QRCode.toDataURL(url, { width: 280, margin: 1 }), url });
});
r.post('/failed', protect, async (req, res) => { await markFailed(await Payment.findOne({ razorpayOrderId: req.body.orderId, user: req.user._id }), req.body.reason || 'Cancelled at checkout'); res.json({ ok: true }); });
r.get('/mine', protect, async (req, res) => res.json(await Payment.find({ user: req.user._id }).populate('event', 'title').sort('-createdAt')));
r.get('/admin/all', protect, role('admin'), async (_, res) => res.json(await Payment.find().populate('event', 'title').populate('user', 'name email').sort('-createdAt').limit(200)));
// Webhook: reliable status updates even if the user closes the browser
export const webhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || crypto.createHmac('sha256', secret).update(req.body).digest('hex') !== req.headers['x-razorpay-signature']) return res.status(400).send('bad signature');
  const ev = JSON.parse(req.body.toString()), ent = ev.payload?.payment?.entity;
  try {
    if (ev.event === 'payment.captured' && ent) { const p = await Payment.findOne({ razorpayOrderId: ent.order_id }); if (p && !p.booking) { Object.assign(p, { razorpayPaymentId: ent.id, method: ent.method, status: 'successful' }); await p.save(); await finalize(p); } }
    else if (ev.event === 'payment.failed' && ent) await markFailed(await Payment.findOne({ razorpayOrderId: ent.order_id }), ent.error_description);
    else if (ev.event === 'refund.processed') {
      const rf = await Refund.findOne({ razorpayRefundId: ev.payload.refund.entity.id });
      if (rf && rf.status !== 'processed') { rf.status = 'processed'; rf.processedAt = new Date(); await rf.save(); await Booking.updateOne({ _id: rf.booking }, { refundStatus: 'processed' }); await notify(rf.user, 'refund', 'Refund processed', `Your refund of Rs ${rf.amount} has been completed.`, { link: '/bookings' }); }
    }
  } catch (x) { console.log('webhook error', x.message); }
  res.json({ ok: true });
};
export default r;
