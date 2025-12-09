import { Router } from 'express';
import { mediaController } from '../controllers/mediaEnhancedController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.get('/gallery/:conversationId', authMiddleware, mediaController.getGallery);
router.get('/links/:conversationId', authMiddleware, mediaController.getSharedLinks);
router.get('/docs/:conversationId', authMiddleware, mediaController.getSharedDocs);
router.post('/compress', authMiddleware, mediaController.compressMedia);
router.delete('/:type', authMiddleware, mediaController.deleteMedia);

export default router;
