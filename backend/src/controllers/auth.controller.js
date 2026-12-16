import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });
function issueToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return null;
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}
export async function register(req, res, next) {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ success: false, message: 'Authentication is not configured. Set JWT_SECRET (at least 32 characters) in backend/.env and restart the backend.' });
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80 || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 10 || password.length > 128 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) return res.status(400).json({ success: false, message: 'Provide a valid name, email, and password (10+ characters with upper, lower, and number).' });
    const user = new User({ name: name.trim(), email: email.trim().toLowerCase() });
    await user.setPassword(password);
    const token = issueToken(user);
    if (!token) return res.status(503).json({ success: false, message: 'Authentication is not configured. Set JWT_SECRET in backend/.env.' });
    await user.save();
    res.status(201).json({ success: true, user: publicUser(user), token });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    next(error);
  }
}
export async function login(req, res, next) {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ success: false, message: 'Authentication is not configured. Set JWT_SECRET (at least 32 characters) in backend/.env and restart the backend.' });
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.verifyPassword(password))) return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    res.json({ success: true, user: publicUser(user), token: issueToken(user) });
  } catch (error) { next(error); }
}
export async function currentUser(req, res, next) {
  try { const user = await User.findById(req.user.id); if (!user) return res.status(401).json({ success: false, message: 'Account no longer exists.' }); res.json({ success: true, user: publicUser(user) }); }
  catch (error) { next(error); }
}
