import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { jwtService } from '../services/jwtService';
import logger from '../utils/logger';

export const authController = {
    async register(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, email, phone, password } = req.body;

            // Validate required fields
            if (!name || !email || !phone || !password) {
                return res.status(400).json({
                    error: 'All fields (name, email, phone, password) are required',
                });
            }

            const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
            if (existingUser) {
                return res.status(400).json({
                    error: 'User with this email or phone already exists',
                });
            }

            const passwordHash = await bcrypt.hash(password, 10);

            const user = await User.create({
                name,
                email,
                phone,
                passwordHash,
            });

            const tokens = jwtService.generateTokenPair({
                userId: user._id.toString(),
                email: user.email,
            });

            logger.info(`User registered: ${user.email}`);

            res.status(201).json({
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    avatarUrl: user.avatarUrl,
                    statusMessage: user.statusMessage,
                },
                ...tokens,
            });
        } catch (error) {
            next(error);
        }
    },

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, phone, password } = req.body;

            const user = await User.findOne({
                $or: [{ email: email || '' }, { phone: phone || '' }],
            });

            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
            if (!isPasswordValid) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const tokens = jwtService.generateTokenPair({
                userId: user._id.toString(),
                email: user.email,
            });

            user.online = true;
            user.lastSeen = new Date();
            await user.save();

            logger.info(`User logged in: ${user.email}`);

            res.json({
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    avatarUrl: user.avatarUrl,
                    statusMessage: user.statusMessage,
                },
                ...tokens,
            });
        } catch (error) {
            next(error);
        }
    },

    async refresh(req: Request, res: Response, next: NextFunction) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({ error: 'Refresh token required' });
            }

            const payload = jwtService.verifyRefreshToken(refreshToken);

            const user = await User.findById(payload.userId);
            if (!user) {
                return res.status(401).json({ error: 'User not found' });
            }

            const tokens = jwtService.generateTokenPair({
                userId: user._id.toString(),
                email: user.email,
            });

            res.json(tokens);
        } catch (error) {
            next(error);
        }
    },

    async logout(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user?.userId;

            if (userId) {
                await User.findByIdAndUpdate(userId, {
                    online: false,
                    lastSeen: new Date(),
                });
            }

            res.status(204).send();
        } catch (error) {
            next(error);
        }
    },
};
