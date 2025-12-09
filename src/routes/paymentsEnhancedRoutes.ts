import { Router } from 'express';
import { paymentsController } from '../controllers/paymentsEnhancedController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/send', authMiddleware, paymentsController.sendPayment);
router.post('/request', authMiddleware, paymentsController.requestPayment);
router.get('/history', authMiddleware, paymentsController.getPaymentHistory);
router.get('/balance', authMiddleware, paymentsController.getBalance);
router.post('/wallet/add', authMiddleware, paymentsController.addMoney);
router.get('/methods', authMiddleware, paymentsController.getPaymentMethods);
router.post('/methods', authMiddleware, paymentsController.addPaymentMethod);

export default router;
