import { Response, NextFunction } from 'express';
import { Payment } from '../models/Payment';
import { AuthRequest } from '../middleware/authMiddleware';

export const createPayment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { receiverId, amount, currency, paymentMethod, note } = req.body;
        const userId = req.user!.userId;

        const payment = await Payment.create({
            senderId: userId,
            receiverId,
            amount,
            currency: currency || 'USD',
            status: 'pending',
            paymentMethod,
            note,
        });

        const populatedPayment = await Payment.findById(payment._id)
            .populate('senderId', 'name avatarUrl phoneNumber')
            .populate('receiverId', 'name avatarUrl phoneNumber');

        res.status(201).json(populatedPayment);
    } catch (error) {
        next(error);
    }
};

export const getPayment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { paymentId } = req.params;
        const userId = req.user!.userId;

        const payment = await Payment.findOne({
            _id: paymentId,
            $or: [{ senderId: userId }, { receiverId: userId }],
        })
            .populate('senderId', 'name avatarUrl phoneNumber')
            .populate('receiverId', 'name avatarUrl phoneNumber');

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        res.json(payment);
    } catch (error) {
        next(error);
    }
};

export const getUserPayments = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;
        const { status, type } = req.query;

        const filter: any = {};

        if (type === 'sent') {
            filter.senderId = userId;
        } else if (type === 'received') {
            filter.receiverId = userId;
        } else {
            filter.$or = [{ senderId: userId }, { receiverId: userId }];
        }

        if (status) {
            filter.status = status;
        }

        const payments = await Payment.find(filter)
            .sort({ createdAt: -1 })
            .populate('senderId', 'name avatarUrl phoneNumber')
            .populate('receiverId', 'name avatarUrl phoneNumber');

        res.json(payments);
    } catch (error) {
        next(error);
    }
};

export const updatePaymentStatus = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { paymentId } = req.params;
        const { status, transactionId, metadata } = req.body;
        const userId = req.user!.userId;

        const payment = await Payment.findOne({
            _id: paymentId,
            $or: [{ senderId: userId }, { receiverId: userId }],
        });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        if (status) payment.status = status;
        if (transactionId) payment.transactionId = transactionId;
        if (metadata) payment.metadata = { ...payment.metadata, ...metadata };

        await payment.save();

        const populatedPayment = await Payment.findById(payment._id)
            .populate('senderId', 'name avatarUrl phoneNumber')
            .populate('receiverId', 'name avatarUrl phoneNumber');

        res.json(populatedPayment);
    } catch (error) {
        next(error);
    }
};

export const cancelPayment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { paymentId } = req.params;
        const userId = req.user!.userId;

        const payment = await Payment.findOne({
            _id: paymentId,
            senderId: userId,
            status: 'pending',
        });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found or cannot be cancelled' });
        }

        payment.status = 'cancelled';
        await payment.save();

        const populatedPayment = await Payment.findById(payment._id)
            .populate('senderId', 'name avatarUrl phoneNumber')
            .populate('receiverId', 'name avatarUrl phoneNumber');

        res.json(populatedPayment);
    } catch (error) {
        next(error);
    }
};

export const getPaymentStatistics = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;

        const [sent, received] = await Promise.all([
            Payment.aggregate([
                { $match: { senderId: userId, status: 'completed' } },
                {
                    $group: {
                        _id: '$currency',
                        totalAmount: { $sum: '$amount' },
                        count: { $sum: 1 },
                    },
                },
            ]),
            Payment.aggregate([
                { $match: { receiverId: userId, status: 'completed' } },
                {
                    $group: {
                        _id: '$currency',
                        totalAmount: { $sum: '$amount' },
                        count: { $sum: 1 },
                    },
                },
            ]),
        ]);

        res.json({
            sent,
            received,
        });
    } catch (error) {
        next(error);
    }
};
