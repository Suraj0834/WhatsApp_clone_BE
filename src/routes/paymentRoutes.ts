import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createPayment,
    getPayment,
    getUserPayments,
    updatePaymentStatus,
    cancelPayment,
    getPaymentStatistics,
} from '../controllers/paymentController';

const router = express.Router();

router.post('/', authMiddleware, createPayment);
router.get('/statistics', authMiddleware, getPaymentStatistics);
router.get('/user', authMiddleware, getUserPayments);
router.get('/:paymentId', authMiddleware, getPayment);
router.put('/:paymentId/status', authMiddleware, updatePaymentStatus);
router.post('/:paymentId/cancel', authMiddleware, cancelPayment);

export default router;
