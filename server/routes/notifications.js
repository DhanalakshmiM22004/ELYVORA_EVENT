import { Router } from 'express';
import { Notification } from '../models.js';
import { protect } from '../middleware.js';
const r = Router();
r.get('/', protect, async (req, res) => res.json({ items: await Notification.find({ user: req.user._id }).sort('-createdAt').limit(60), unread: await Notification.countDocuments({ user: req.user._id, read: false }) }));
r.post('/read-all', protect, async (req, res) => { await Notification.updateMany({ user: req.user._id }, { read: true }); res.json({ ok: true }); });
r.post('/:id/read', protect, async (req, res) => { await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true }); res.json({ ok: true }); });
export default r;
