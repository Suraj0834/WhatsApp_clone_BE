import { Router } from 'express';
import { locationController } from '../controllers/locationController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/share', authMiddleware, locationController.shareLocation);
router.post('/live/start', authMiddleware, locationController.startLiveLocation);
router.put('/live/:sessionId', authMiddleware, locationController.updateLiveLocation);
router.post('/live/:sessionId/stop', authMiddleware, locationController.stopLiveLocation);
router.get('/live/:userId', authMiddleware, locationController.getLiveLocation);

export default router;
