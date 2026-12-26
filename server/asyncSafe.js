// Makes errors inside async route handlers return a proper JSON error instead of hanging the request forever.
import Layer from 'express/lib/router/layer.js';
Layer.prototype.handle_request = function (req, res, next) {
  const fn = this.handle;
  if (fn.length > 3) return next();
  try { const r = fn(req, res, next); if (r && typeof r.catch === 'function') r.catch(next); } catch (e) { next(e); }
};
