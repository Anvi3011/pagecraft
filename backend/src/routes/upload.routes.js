import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getUploadSignature } from '../controllers/upload.controller.js';

const router = Router();
router.post('/signature', protect, getUploadSignature);
export default router;
