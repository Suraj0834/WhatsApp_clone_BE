import { Router } from 'express';
import { messageController } from '../controllers/messageController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authMiddleware, messageController.sendMessage);
router.get('/conversation/:conversationId', authMiddleware, messageController.getMessages);
router.get('/:id', authMiddleware, messageController.getMessage);
router.patch('/:id', authMiddleware, messageController.updateMessage);
router.delete('/:id', authMiddleware, messageController.deleteMessage);
router.post('/:id/reactions', authMiddleware, messageController.addReaction);
router.delete('/:id/reactions', authMiddleware, messageController.removeReaction);

export default router;
