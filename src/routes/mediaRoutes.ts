import { Router } from 'express';
import { mediaController, uploadMiddleware } from '../controllers/mediaController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/upload', authMiddleware, uploadMiddleware, mediaController.uploadFile);

export default router;
