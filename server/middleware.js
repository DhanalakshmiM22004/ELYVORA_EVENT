import jwt from 'jsonwebtoken';
import { User } from './models.js';
export const protect = async (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').replace('Bearer ', '');
    req.user = await User.findById(jwt.verify(t, process.env.JWT_SECRET).id).select('-password');
    if (!req.user) throw 0; next();
  } catch { res.status(401).json({ message: 'Please log in' }); }
};
export const role = (...r) => (req, res, next) => r.includes(req.user.role) ? next() : res.status(403).json({ message: 'Forbidden' });
