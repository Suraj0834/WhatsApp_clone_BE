import { Router } from 'express';
import { statusEnhancedController } from '../controllers/statusEnhancedController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.put('/:id/view', authMiddleware, statusEnhancedController.recordView);
router.get('/:id/views', authMiddleware, statusEnhancedController.getViews);
router.post('/:id/reply', authMiddleware, statusEnhancedController.replyToStatus);
router.post('/mute/:targetUserId', authMiddleware, statusEnhancedController.muteUserStatuses);
router.delete('/mute/:targetUserId', authMiddleware, statusEnhancedController.unmuteUserStatuses);

export default router;
