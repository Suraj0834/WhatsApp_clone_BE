import { Router } from 'express';
import { securityController } from '../controllers/securityController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/app-lock', authMiddleware, securityController.enableAppLock);
router.put('/app-lock/pin', authMiddleware, securityController.changeLockPin);
router.post('/biometric', authMiddleware, securityController.enableBiometric);
router.delete('/biometric', authMiddleware, securityController.disableBiometric);
router.get('/notifications', authMiddleware, securityController.getSecurityNotifications);
router.post('/two-step', authMiddleware, securityController.enableTwoStep);
router.put('/two-step/pin', authMiddleware, securityController.changeTwoStepPin);
router.delete('/two-step', authMiddleware, securityController.disableTwoStep);

export default router;
