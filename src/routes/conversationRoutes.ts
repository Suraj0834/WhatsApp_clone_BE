import { Router } from 'express';
import { conversationController } from '../controllers/conversationController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authMiddleware, conversationController.createConversation);
router.get('/', authMiddleware, conversationController.getConversations);
router.get('/:id', authMiddleware, conversationController.getConversation);
router.patch('/:id', authMiddleware, conversationController.updateConversation);
router.delete('/:id', authMiddleware, conversationController.deleteConversation);
router.post('/:id/pin', authMiddleware, conversationController.pinConversation);
router.post('/:id/unpin', authMiddleware, conversationController.unpinConversation);
router.post('/:id/mute', authMiddleware, conversationController.muteConversation);
router.post('/:id/unmute', authMiddleware, conversationController.unmuteConversation);

export default router;
