import { createHash, randomBytes } from 'node:crypto';
import Portfolio from '../models/Portfolio.js';
import mongoose from 'mongoose';

function requireDatabase(res) {
  if (mongoose.connection.readyState === 1) return true;
  res.status(503).json({ success: false, message: 'Portfolio storage is unavailable. Check the MongoDB connection and restart the backend.' });
  return false;
}

const allowed = new Set(['header', 'about', 'skills', 'projects', 'experience', 'contact', 'footer']);
function validPage(page) {
  if (!page || typeof page !== 'object' || Array.isArray(page)) return false;
  if (typeof page.title !== 'string' || !page.title.trim() || page.title.length > 120) return false;
  if (!Array.isArray(page.blocks) || page.blocks.length > 100) return false;
  const ids = new Set();
  return page.blocks.every((b) => {
    if (!b || typeof b !== 'object' || typeof b.id !== 'string' || !b.id.trim() || b.id.length > 120 || ids.has(b.id) || !allowed.has(b.type) || !b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return false;
    ids.add(b.id);
    return JSON.stringify(b).length <= 100_000;
  }) && JSON.stringify(page).length <= 1_000_000;
}
export async function savePortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    const page = req.body?.page;
    if (!validPage(page)) return res.status(400).json({ success: false, message: 'Invalid portfolio page schema.' });
    const id = req.params.id;
    let portfolio;
    if (id) {
      if (!/^[a-f\d]{24}$/i.test(id)) return res.status(400).json({ success: false, message: 'Invalid portfolio ID.' });
      portfolio = await Portfolio.findOne({ _id: id, ownerId: req.user.id });
      if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    } else portfolio = new Portfolio({ ownerId: req.user.id });
    if (page.theme !== undefined && (!page.theme || typeof page.theme !== 'object' || Array.isArray(page.theme) || JSON.stringify(page.theme).length > 10_000)) return res.status(400).json({ success: false, message: 'Invalid page theme.' });
    portfolio.title = page.title.trim(); portfolio.theme = page.theme || {};
    portfolio.blocks = page.blocks;
    // Preserve the precise block sequence submitted by the editor.
    portfolio.markModified('blocks');
    portfolio.markModified('theme');
    await portfolio.save();
    return res.status(id ? 200 : 201).json({ success: true, portfolio });
  } catch (error) { next(error); }
}
export async function listPortfolios(req, res, next) {
  try { if (!requireDatabase(res)) return; const portfolios = await Portfolio.find({ ownerId: req.user.id }).select('title published slug updatedAt visitCount').sort({ updatedAt: -1, _id: -1 }); res.json({ success: true, portfolios }); }
  catch (error) { next(error); }
}
export async function unpublishPortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid portfolio ID.' });
    const portfolio = await Portfolio.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    portfolio.published = false; portfolio.slug = undefined; portfolio.publishedAt = undefined;
    await portfolio.save();
    res.json({ success: true, portfolio });
  } catch (error) { next(error); }
}
export async function deletePortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid portfolio ID.' });
    const result = await Portfolio.deleteOne({ _id: req.params.id, ownerId: req.user.id });
    if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    res.json({ success: true });
  } catch (error) { next(error); }
}
export async function duplicatePortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid portfolio ID.' });
    const source = await Portfolio.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!source) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    const copy = await Portfolio.create({ ownerId: req.user.id, title: `${source.title} copy`.slice(0, 120), theme: source.theme, blocks: source.blocks, published: false });
    res.status(201).json({ success: true, portfolio: copy });
  } catch (error) { next(error); }
}
export async function loadPortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid portfolio ID.' });
    const portfolio = await Portfolio.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    res.json({ success: true, portfolio });
  } catch (error) { next(error); }
}
export async function publishPortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid portfolio ID.' });
    const portfolio = await Portfolio.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    const publicOrigin = process.env.PUBLIC_APP_URL || process.env.CLIENT_URL;
    if (!publicOrigin) return res.status(503).json({ success: false, message: 'PUBLIC_APP_URL must be configured to publish.' });
    if (!portfolio.published) {
      let saved = false;
      for (let attempt = 0; attempt < 3 && !saved; attempt += 1) {
        portfolio.slug = randomBytes(18).toString('hex'); portfolio.published = true; portfolio.publishedAt = new Date();
        try { await portfolio.save(); saved = true; }
        catch (error) {
          if (error?.code !== 11000 || !(error.keyPattern?.slug || error.keyValue?.slug)) throw error;
          if (attempt === 2) return res.status(409).json({ success: false, message: 'Could not allocate a unique public URL. Please try again.' });
        }
      }
    }
    res.json({ success: true, url: `${publicOrigin.replace(/\/$/, '')}/published/${portfolio.slug}`, portfolio });
  } catch (error) { next(error); }
}
export async function getPublishedPortfolio(req, res, next) {
  try {
    if (!requireDatabase(res)) return;
    const seen = hasRecentVisitCookie(req.headers.cookie, req.params.slug);
    const p = seen
      ? await Portfolio.findOne({ slug: req.params.slug, published: true }).select('title theme blocks publishedAt updatedAt')
      : await recordPublishedVisit(Portfolio, req.params.slug);
    if (!p) return res.status(404).json({ success: false, message: 'Published portfolio not found.' });
    if (!seen) {
      const cookieName = publicVisitCookieName(req.params.slug);
      res.append('Set-Cookie', `${cookieName}=1; Max-Age=1800; Path=/api/public; HttpOnly; SameSite=Lax${req.secure ? '; Secure' : ''}`);
    }
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate').json({ success: true, portfolio: p });
  } catch (error) { next(error); }
}

export function publicVisitCookieName(slug) {
  return `pc_visit_${createHashForVisitCookie(slug)}`;
}

function createHashForVisitCookie(slug) {
  return createHash('sha256').update(String(slug)).digest('hex').slice(0, 16);
}

export function hasRecentVisitCookie(cookieHeader, slug) {
  const expected = `${publicVisitCookieName(slug)}=1`;
  return typeof cookieHeader === 'string' && cookieHeader.split(';').some((part) => part.trim() === expected);
}

export function recordPublishedVisit(model, slug) {
  return model.findOneAndUpdate(
    { slug, published: true },
    { $inc: { visitCount: 1 } },
    { returnDocument: 'after' },
  ).select('title theme blocks publishedAt updatedAt');
}
