import { Router } from 'express';
import { getPublishedPortfolio } from '../controllers/portfolio.controller.js';
const router = Router();
router.get('/:slug', getPublishedPortfolio);
export default router;
