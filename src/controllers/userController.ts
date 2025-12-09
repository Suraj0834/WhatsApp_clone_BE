import { Response, NextFunction } from 'express';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';

export const userController = {
    async getAllUsers(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;

            // Get all users except the current user
            const users = await User.find({
                _id: { $ne: userId },
            })
                .select('name email phone avatarUrl statusMessage online lastSeen')
                .sort({ name: 1 });

            res.json(users);
        } catch (error) {
            next(error);
        }
    },

    async searchUsers(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { query } = req.query;
            const userId = req.user?.userId;

            if (!query || typeof query !== 'string') {
                return res.status(400).json({ error: 'Query parameter is required' });
            }

            const users = await User.find({
                $or: [
                    { name: { $regex: query, $options: 'i' } },
                    { email: { $regex: query, $options: 'i' } },
                    { phone: { $regex: query, $options: 'i' } },
                ],
                _id: { $ne: userId },
            })
                .select('name email phone avatarUrl statusMessage')
                .limit(20);

            res.json({ users });
        } catch (error) {
            next(error);
        }
    },

    async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;
            const user = await User.findById(userId).select('-passwordHash');
            res.json({ user });
        } catch (error) {
            next(error);
        }
    },
};
