import crypto from 'crypto';
import QRCode from 'qrcode';
import nodemailer from 'nodemailer';
import PDFDocument from 'pdfkit';
import { Booking, Notification, User, Payment, Refund } from './models.js';

export const MULT = { General: 1, VIP: 1.8, Premium: 2.5, 'Early Bird': 0.8 };
export const itemsText = b => b.items?.length ? b.items.map(i => `${i.ticketType} x ${i.quantity}`).join(', ') : `${b.ticketType} x ${b.quantity}`;
export const priceFor = (e, t, q) => Math.round(e.price * (MULT[t] || 1)) * q;
// "7:00 PM" + date  ->  real Date (India time)
export const startAt = e => {
  const ymd = new Date(e.date).toISOString().slice(0, 10), m = /(\d+):(\d+)\s*(AM|PM)/i.exec(e.time || '');
  let h = m ? (+m[1]) % 12 : 0; if (m && m[3].toUpperCase() === 'PM') h += 12;
  return new Date(`${ymd}T${String(h).padStart(2, '0')}:${m ? m[2] : '00'}:00+05:30`);
};
// ---- signed QR (cannot be forged) ----
const sig = id => crypto.createHmac('sha256', process.env.JWT_SECRET || 'x').update(id).digest('hex').slice(0, 10);
export const signQR = id => `ELY|${id}|${sig(id)}`;
export const parseQR = t => { t = String(t || '').trim(); if (/^ELY-\d+$/.test(t)) return t; const [p, id, s] = t.split('|'); return p === 'ELY' && s === sig(id) ? id : null; };
// ---- email ----
const APP = process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173';
const wrap = (t, b, link, label = 'View details') => `<div style="background:#F8F6F2;padding:28px 12px;font-family:Poppins,Arial,sans-serif"><div style="max-width:560px;margin:auto;background:#fff;border-radius:20px;overflow:hidden"><div style="background:#080D16;padding:26px 30px"><span style="color:#D4A373;font-weight:700;letter-spacing:8px;font-size:20px">ELYVORA</span><div style="color:#A7AFBC;font-size:9px;letter-spacing:3px;margin-top:6px">CRAFTING EXTRAORDINARY EXPERIENCES</div></div><div style="height:3px;background:linear-gradient(90deg,#D4A373,#E7BE86)"></div><div style="padding:30px;color:#0B1220"><h2 style="margin:0 0 12px;font-size:20px">${t}</h2><p style="margin:0 0 24px;line-height:1.7;color:#4b5563;font-size:14px">${b}</p>${link ? `<a href="${APP}${link}" style="display:inline-block;background:#D4A373;color:#080D16;text-decoration:none;padding:12px 26px;border-radius:999px;font-weight:600;font-size:14px">${label}</a>` : ''}</div><div style="background:#080D16;color:#A7AFBC;padding:18px 30px;font-size:11px;text-align:center">&copy; 2026 ELYVORA &middot; You received this because you have an ELYVORA account.</div></div></div>`;
const tx = process.env.SMTP_HOST ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: process.env.SMTP_PORT == 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }) : null;
export const emailStatus = async () => { if (!tx) return 'no Gmail app password has been set up.'; try { await tx.verify(); return true; } catch (x) { return x.message; } };
export async function mail(to, subject, body, attachments = [], link = '', label = 'View details', replyTo) {   // true = really sent
  if (!tx) return console.log(`[EMAIL (SMTP not configured) -> ${to}] ${subject}`), false;
  try { await tx.sendMail({ from: process.env.MAIL_FROM || 'ELYVORA <no-reply@elyvora.com>', to, replyTo, subject, html: wrap(subject, body, link, label), attachments }); return true; } catch (x) { console.log('Email failed:', x.message); return false; }
}
// ---- in-app notification + email ----
export async function notify(uid, type, title, message, { link = '', key, email = true, attachments } = {}) {
  if (key && await Notification.exists({ key })) return;
  await Notification.create({ user: uid, type, title, message, link, key });
  if (email) { const u = await User.findById(uid); if (u) await mail(u.email, title, message, attachments, link); }
}
export async function notifyEventUsers(event, type, title, message) {
  const ids = await Booking.distinct('user', { event: event._id, status: { $ne: 'cancelled' } });
  for (const id of ids) await notify(id, type, title, message, { link: `/events/${event._id}` });
}
// ---- e-ticket PDF ----
export const ticketPDF = (b, e) => new Promise(async (res, rej) => {
  try {
    const d = new PDFDocument({ size: [420, 640], margin: 30 }), bufs = [];
    d.on('data', c => bufs.push(c)); d.on('end', () => res(Buffer.concat(bufs)));
    d.rect(0, 0, 420, 640).fill('#080D16');
    d.fillColor('#D4A373').fontSize(24).text('ELYVORA', 30, 34, { characterSpacing: 6 });
    d.fillColor('#A7AFBC').fontSize(8).text('CRAFTING EXTRAORDINARY EXPERIENCES', 30, 66, { characterSpacing: 2 });
    d.fillColor('#fff').fontSize(20).text(e.title, 30, 110, { width: 360 });
    d.fillColor('#E7BE86').fontSize(11).text(`${new Date(e.date).toDateString()}  |  ${e.time}`, 30, 170).text(`${e.venue}, ${e.city}`, 30, 188);
    const qr = await QRCode.toBuffer(signQR(b.bookingId), { margin: 1, width: 260 });
    d.roundedRect(80, 230, 260, 260, 14).fill('#fff'); d.image(qr, 90, 240, { width: 240 });
    d.fillColor('#fff').fontSize(13).text(itemsText(b), 30, 515, { align: 'center', width: 360 });
    d.fillColor('#D4A373').fontSize(15).text(b.bookingId, 30, 538, { align: 'center', width: 360 });
    d.fillColor('#A7AFBC').fontSize(9).text(`Attendee: ${b.attendee}  |  Paid: Rs ${b.total}`, 30, 570, { align: 'center', width: 360 });
    d.end();
  } catch (x) { rej(x); }
});
// ---- calendar (.ics with reminders 7d / 1d / 2h / 30m) ----
const f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
export const icsFor = (b, e) => {
  const s = startAt(e), en = new Date(+s + 3 * 36e5);
  const alarm = t => `BEGIN:VALARM\r\nTRIGGER:${t}\r\nACTION:DISPLAY\r\nDESCRIPTION:${e.title} reminder\r\nEND:VALARM`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ELYVORA//EN', 'BEGIN:VEVENT', `UID:${b.bookingId}@elyvora`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(en)}`,
    `SUMMARY:${e.title}`, `LOCATION:${e.venue}, ${e.city}`, `DESCRIPTION:Booking ${b.bookingId} (${itemsText(b)})`,
    alarm('-P7D'), alarm('-P1D'), alarm('-PT2H'), alarm('-PT30M'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
};
// ---- pricing: tickets + booking fee (2.5% default) + optional GST on the fee ----
export const pricing = (e, items, q) => {   // items: [{ticketType, quantity}, ...]  (old call style pricing(e, type, qty) still works)
  const list = Array.isArray(items) ? items : [{ ticketType: items, quantity: q }];
  const subtotal = list.reduce((n, i) => n + priceFor(e, i.ticketType, i.quantity), 0), fee = subtotal ? Math.round(subtotal * (+process.env.FEE_PERCENT || 2.5) / 100) : 0, tax = Math.round(fee * (+process.env.GST_PERCENT || 0) / 100);
  return { subtotal, fee, tax, total: subtotal + fee + tax };
};
const KEY = process.env.RAZORPAY_KEY_ID, SECRET = process.env.RAZORPAY_KEY_SECRET;
export const rzpAuth = () => 'Basic ' + Buffer.from(`${KEY}:${SECRET}`).toString('base64');
// ---- booking creation AFTER verified, captured payment ----
export async function createBooking({ user, event, payment }) {
  const bookingId = 'ELY-' + Math.floor(10000 + Math.random() * 89999);
  const b = await Booking.create({ bookingId, user: user._id, event: event._id, ticketType: payment.ticketType, quantity: payment.quantity, items: payment.items, attendee: payment.attendee || user.name, email: payment.email, phone: payment.phone, guests: payment.guests,
    subtotal: payment.subtotal, fee: payment.fee, tax: payment.tax, total: payment.amount, payment: payment._id, paymentId: payment.razorpayPaymentId, orderId: payment.razorpayOrderId,
    paymentStatus: 'successful', status: 'confirmed', qr: await QRCode.toDataURL(signQR(bookingId), { margin: 1, width: 220 }) });
  payment.booking = b._id; await payment.save();
  const pdf = await ticketPDF(b, event);
  if (payment.amount) await notify(user._id, 'payment_success', 'Payment successful - receipt', `Receipt for ${event.title}: tickets Rs ${payment.subtotal} + booking fee Rs ${payment.fee}${payment.tax ? ' + tax Rs ' + payment.tax : ''} = Rs ${payment.amount}. Paid via ${payment.method || 'online'}. Payment ID: ${payment.razorpayPaymentId}.`, { link: '/bookings' });
  await notify(user._id, 'booking', `Booking confirmed - ${event.title}`, `Your booking ${bookingId} (${itemsText(b)}) is confirmed for ${new Date(event.date).toDateString()} at ${event.time}, ${event.venue}. Your e-ticket and calendar file are attached.`, { link: '/bookings', attachments: [{ filename: `${bookingId}.pdf`, content: pdf }, { filename: `${bookingId}.ics`, content: icsFor(b, event) }] });
  await notify(user._id, 'ticket', 'E-ticket generated', `Your e-ticket ${bookingId} is ready - download it from My Bookings.`, { link: '/bookings', email: false });
  return b;
}
// ---- refunds ----
export async function processRefund(rf) {
  const p = await Payment.findById(rf.payment), b = await Booking.findById(rf.booking).populate('event');
  let id = 'demo_rf_' + crypto.randomBytes(4).toString('hex'), st = 'processed';
  if (KEY && p.razorpayPaymentId && !p.razorpayPaymentId.startsWith('demo_')) {
    try {
      const x = await fetch(`https://api.razorpay.com/v1/payments/${p.razorpayPaymentId}/refund`, { method: 'POST', headers: { Authorization: rzpAuth(), 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: rf.amount * 100, notes: { booking: b.bookingId } }) });
      const j = await x.json(); if (!x.ok) throw new Error(j.error?.description || 'Refund failed');
      id = j.id; st = j.status === 'processed' ? 'processed' : 'processing';
    } catch (err) { rf.status = 'failed'; rf.note = err.message; await rf.save(); await Booking.updateOne({ _id: b._id }, { refundStatus: 'failed' }); await notify(rf.user, 'refund', 'Refund could not be processed', `We could not process your refund for ${b.event.title} (${err.message}). Our team will retry.`, { link: '/bookings' }); return rf; }
  }
  rf.razorpayRefundId = id; rf.status = st; if (st === 'processed') rf.processedAt = new Date(); await rf.save();
  p.refunded = (p.refunded || 0) + rf.amount; p.status = p.refunded >= p.amount ? 'refunded' : 'partially_refunded'; await p.save();
  await Booking.updateOne({ _id: b._id }, { refundStatus: st, refund: rf.amount });
  await notify(rf.user, 'refund', st === 'processed' ? 'Refund processed' : 'Refund initiated', `Rs ${rf.amount} for ${b.event.title} ${st === 'processed' ? 'has been refunded' : 'is being refunded'} to your original payment method (usually 5-7 business days).`, { link: '/bookings' });
  return rf;
}
// ---- cancellation request: policy check -> refund request (booking fee is non-refundable unless the organizer cancels) ----
export async function cancelBooking(b, event, { force = false, reason = '' } = {}) {
  const hrs = (startAt(event) - Date.now()) / 36e5, ch = event.cancelHours ?? 48;
  const pct = force || hrs >= ch ? 1 : hrs >= ch / 2 ? 0.5 : 0;
  if (!pct) throw new Error(`Cancellation window closed. Free cancellation is allowed up to ${ch} hours before the event (50% refund up to ${ch / 2} hours).`);
  const amount = Math.round((force ? b.total : (b.subtotal ?? b.total)) * pct);
  b.status = 'cancelled'; b.cancelledAt = new Date(); b.refund = amount; b.refundStatus = amount && b.payment ? 'requested' : 'none'; await b.save();
  let rf = null;
  if (amount && b.payment) {
    rf = await Refund.create({ booking: b._id, payment: b.payment, user: b.user, amount, percent: pct * 100, reason, status: 'requested' });
    if (force || process.env.AUTO_REFUND === 'true') rf = await processRefund(rf);
    else await notify(b.user, 'refund', 'Refund requested', `Your cancellation for ${event.title} was accepted. A refund of Rs ${amount} is awaiting approval.`, { link: '/bookings' });
  }
  await notify(b.user, 'cancellation', `Booking cancelled - ${event.title}`, `${reason || 'Your booking ' + b.bookingId + ' was cancelled.'}${amount ? ` Refund amount: Rs ${amount}.` : ''}`, { link: '/bookings' });
  return { amount, status: rf?.status || 'none' };
}
