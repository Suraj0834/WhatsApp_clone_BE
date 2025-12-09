import { Router } from 'express';
import { chatFeaturesController } from '../controllers/chatFeaturesController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Archive
router.post('/conversations/:id/archive', authMiddleware, chatFeaturesController.archiveChat);
router.delete('/conversations/:id/archive', authMiddleware, chatFeaturesController.unarchiveChat);
router.get('/conversations/archived', authMiddleware, chatFeaturesController.getArchivedChats);

// Pin
router.post('/conversations/:id/pin', authMiddleware, chatFeaturesController.pinChat);
router.delete('/conversations/:id/pin', authMiddleware, chatFeaturesController.unpinChat);

// Mute
router.post('/conversations/:id/mute', authMiddleware, chatFeaturesController.muteChat);
router.delete('/conversations/:id/mute', authMiddleware, chatFeaturesController.unmuteChat);

// Star Messages
router.post('/messages/:id/star', authMiddleware, chatFeaturesController.starMessage);
router.delete('/messages/:id/star', authMiddleware, chatFeaturesController.unstarMessage);
router.get('/messages/starred', authMiddleware, chatFeaturesController.getStarredMessages);

// Forward Message
router.post('/messages/forward', authMiddleware, chatFeaturesController.forwardMessage);

// Reactions
router.post('/messages/:id/react', authMiddleware, chatFeaturesController.reactToMessage);
router.delete('/messages/:id/react', authMiddleware, chatFeaturesController.removeReaction);

// Disappearing Messages
router.put('/conversations/:id/disappearing', authMiddleware, chatFeaturesController.setDisappearingMessages);

// Clear Chat
router.delete('/conversations/:id/messages', authMiddleware, chatFeaturesController.clearChat);

// Export Chat
router.get('/conversations/:id/export', authMiddleware, chatFeaturesController.exportChat);

export default router;
