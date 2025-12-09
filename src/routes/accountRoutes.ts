import { Router } from 'express';
import { accountController } from '../controllers/accountController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Change Number
router.post('/change-number/initiate', authMiddleware, accountController.initiateChangeNumber);
router.post('/change-number/verify', authMiddleware, accountController.verifyAndChangeNumber);

// Account Actions
router.delete('/delete', authMiddleware, accountController.deleteAccount);
router.post('/deactivate', authMiddleware, accountController.deactivateAccount);
router.post('/reactivate', authMiddleware, accountController.reactivateAccount);

// Account Info
router.post('/info-request', authMiddleware, accountController.requestAccountInfo);
router.get('/activity', authMiddleware, accountController.getAccountActivity);

// Verification
router.post('/verify', authMiddleware, accountController.requestVerification);

export default router;
