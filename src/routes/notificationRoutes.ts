import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/authMiddleware';
import { notificationService } from '../services/notificationService';
import logger from '../utils/logger';

const router = Router();

router.use(authMiddleware);

/**
 * Register push token
 * POST /api/notifications/token
 */
router.post('/token', async (req: AuthRequest, res: Response) => {
    try {
        const { pushToken } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (!pushToken) {
            return res.status(400).json({ error: 'Push token is required' });
        }

        await notificationService.registerPushToken(userId as any, pushToken);

        logger.info(`Push token registered for user ${userId}`);

        res.json({ message: 'Push token registered successfully' });
    } catch (error: any) {
        logger.error('Error registering push token:', error);
        res.status(500).json({ error: error.message || 'Failed to register push token' });
    }
});

/**
 * Remove push token
 * DELETE /api/notifications/token
 */
router.delete('/token', async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        await notificationService.removePushToken(userId as any);

        logger.info(`Push token removed for user ${userId}`);

        res.json({ message: 'Push token removed successfully' });
    } catch (error: any) {
        logger.error('Error removing push token:', error);
        res.status(500).json({ error: error.message || 'Failed to remove push token' });
    }
});

export default router;
