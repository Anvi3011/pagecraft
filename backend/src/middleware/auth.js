import jwt from 'jsonwebtoken';
export function protect(req, res, next) {
  const value = req.headers.authorization;
  if (!value || !/^Bearer\s+\S+$/i.test(value)) return res.status(401).json({ success: false, message: 'Authentication required.' });
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(503).json({ success: false, message: 'Authentication is not configured.' });
    const payload = jwt.verify(value.replace(/^Bearer\s+/i, ''), secret, { algorithms: ['HS256'], maxAge: process.env.JWT_EXPIRES_IN || '7d' });
    if (!payload.id || !/^[a-f\d]{24}$/i.test(payload.id)) throw new Error('Invalid identity');
    req.user = { id: payload.id, role: payload.role || 'user' };
    next();
  } catch { res.status(401).json({ success: false, message: 'Invalid or expired token.' }); }
}
