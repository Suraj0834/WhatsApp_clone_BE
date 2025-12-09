import { Router } from 'express';
import { settingsController } from '../controllers/settingsController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.put('/profile', authMiddleware, settingsController.updateProfile);
router.get('/notifications', authMiddleware, settingsController.getNotificationSettings);
router.put('/notifications', authMiddleware, settingsController.updateNotificationSettings);
router.get('/chat', authMiddleware, settingsController.getChatSettings);
router.put('/chat', authMiddleware, settingsController.updateChatSettings);
router.get('/storage', authMiddleware, settingsController.getStorageUsage);
router.delete('/cache', authMiddleware, settingsController.clearCache);
router.get('/data-usage', authMiddleware, settingsController.getDataUsage);
router.put('/language', authMiddleware, settingsController.updateLanguage);

export default router;
