import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = n => ({ type: Schema.Types.ObjectId, ref: n });
export const User = model('User', new Schema({
  name: String, email: { type: String, unique: true }, password: String, avatar: String, resetToken: String, resetExpires: Number,
  role: { type: String, enum: ['user', 'organizer', 'admin'], default: 'user' }, saved: [ref('Event')]
}, { timestamps: true }));
export const Category = model('Category', new Schema({ name: String, slug: String, image: String }));
export const Event = model('Event', new Schema({
  title: String, category: String, description: String, image: String, city: String, venue: String,
  date: Date, time: String, price: { type: Number, default: 0 }, organizer: String, views: { type: Number, default: 0 }, theme: String,
  createdBy: ref('User'), mode: { type: String, default: 'offline' }, status: { type: String, default: 'active' }, outdoor: Boolean, cancelHours: { type: Number, default: 48 },
  mapPoints: [{ type: { type: String }, label: String, x: Number, y: Number }],
  updates: [{ type: { type: String }, message: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true }));
export const Booking = model('Booking', new Schema({
  bookingId: { type: String, unique: true }, user: ref('User'), event: ref('Event'), ticketType: String, quantity: Number, items: [new Schema({ ticketType: String, quantity: Number }, { _id: false })],
  attendee: String, total: Number, status: { type: String, default: 'confirmed' }, paymentStatus: String, paymentId: String, orderId: String,
  subtotal: Number, fee: Number, tax: Number, email: String, phone: String, guests: [String], payment: ref('Payment'), refundStatus: { type: String, default: 'none' },
  refund: Number, cancelledAt: Date, reminders: [String], qr: String, checkedIn: { type: Boolean, default: false }
}, { timestamps: true }));
export const Review = model('Review', new Schema({ event: ref('Event'), user: ref('User'), rating: Number, comment: String }, { timestamps: true }));
export const Notification = model('Notification', new Schema({
  user: ref('User'), type: String, title: String, message: String, link: String, read: { type: Boolean, default: false }, key: { type: String, index: true }
}, { timestamps: true }));
export const Payment = model('Payment', new Schema({
  user: ref('User'), event: ref('Event'), booking: ref('Booking'), ticketType: String, quantity: Number, items: [new Schema({ ticketType: String, quantity: Number }, { _id: false })], attendee: String, email: String, phone: String, guests: [String],
  subtotal: Number, fee: Number, tax: Number, amount: Number, currency: { type: String, default: 'INR' },
  razorpayOrderId: { type: String, index: true }, razorpayPaymentId: String, method: String, methodDetail: String,
  status: { type: String, enum: ['pending', 'processing', 'successful', 'failed', 'refunded', 'partially_refunded'], default: 'pending' },
  failureReason: String, refunded: { type: Number, default: 0 }, finalizing: Boolean
}, { timestamps: true }));
export const Refund = model('Refund', new Schema({
  booking: ref('Booking'), payment: ref('Payment'), user: ref('User'), amount: Number, percent: Number, reason: String, note: String,
  status: { type: String, enum: ['requested', 'processing', 'processed', 'rejected', 'failed'], default: 'requested' },
  razorpayRefundId: String, processedAt: Date
}, { timestamps: true }));
export const Subscriber = model('Subscriber', new Schema({ email: { type: String, unique: true } }, { timestamps: true }));
export const ContactMessage = model('ContactMessage', new Schema({ name: String, email: String, subject: String, message: String, emailed: Boolean }, { timestamps: true }));
