import { Response, NextFunction } from 'express';
import { Status } from '../models/Status';
import { AuthRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';

export const statusController = {
    /**
     * Create a new status
     */
    async createStatus(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;
            const { type, content, mediaUrl, backgroundColor, textColor, caption } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Validate based on type
            if (type === 'text' && !content) {
                return res.status(400).json({ error: 'Content required for text status' });
            }
            if ((type === 'image' || type === 'video') && !mediaUrl) {
                return res.status(400).json({ error: 'Media URL required for media status' });
            }

            // Calculate expiration (24 hours from now)
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24);

            const status = await Status.create({
                userId,
                type,
                content,
                mediaUrl,
                backgroundColor: backgroundColor || '#25D366',
                textColor: textColor || '#FFFFFF',
                caption,
                viewedBy: [],
                expiresAt,
            });

            const populated = await Status.findById(status._id)
                .populate('userId', 'name email avatarUrl');

            logger.info(`Status created: ${status._id} by user: ${userId}`);
            res.status(201).json(populated);
        } catch (error) {
            logger.error('Error creating status:', error);
            next(error);
        }
    },

    /**
     * Get all statuses visible to current user
     * Returns: my statuses + contacts' recent statuses
     */
    async getStatuses(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get all non-expired statuses
            const now = new Date();
            const statuses = await Status.find({
                expiresAt: { $gt: now },
            })
                .populate('userId', 'name email avatarUrl')
                .populate('viewedBy', 'name')
                .sort({ createdAt: -1 });

            // Group by user
            const groupedStatuses = statuses.reduce((acc: any, status: any) => {
                const userId = status.userId._id.toString();
                if (!acc[userId]) {
                    acc[userId] = {
                        userId: status.userId._id,
                        userName: status.userId.name,
                        userAvatar: status.userId.avatarUrl,
                        statuses: [],
                    };
                }
                acc[userId].statuses.push({
                    id: status._id,
                    type: status.type,
                    content: status.content,
                    mediaUrl: status.mediaUrl,
                    backgroundColor: status.backgroundColor,
                    textColor: status.textColor,
                    caption: status.caption,
                    viewedBy: status.viewedBy,
                    createdAt: status.createdAt,
                    expiresAt: status.expiresAt,
                    isViewed: status.viewedBy.some((v: any) => v._id?.toString() === userId),
                });
                return acc;
            }, {});

            res.json(Object.values(groupedStatuses));
        } catch (error) {
            logger.error('Error fetching statuses:', error);
            next(error);
        }
    },

    /**
     * Get my statuses only
     */
    async getMyStatuses(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const now = new Date();
            const statuses = await Status.find({
                userId,
                expiresAt: { $gt: now },
            })
                .populate('viewedBy', 'name email avatarUrl')
                .sort({ createdAt: -1 });

            res.json(statuses);
        } catch (error) {
            logger.error('Error fetching my statuses:', error);
            next(error);
        }
    },

    /**
     * Mark status as viewed
     */
    async viewStatus(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;
            const { statusId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const status = await Status.findById(statusId);
            if (!status) {
                return res.status(404).json({ error: 'Status not found' });
            }

            // Don't add if already viewed
            if (!status.viewedBy.includes(userId as any)) {
                status.viewedBy.push(userId as any);
                await status.save();
            }

            logger.info(`Status ${statusId} viewed by user: ${userId}`);
            res.json({ message: 'Status viewed' });
        } catch (error) {
            logger.error('Error viewing status:', error);
            next(error);
        }
    },

    /**
     * Delete status
     */
    async deleteStatus(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;
            const { statusId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const status = await Status.findById(statusId);
            if (!status) {
                return res.status(404).json({ error: 'Status not found' });
            }

            // Only owner can delete
            if (status.userId.toString() !== userId) {
                return res.status(403).json({ error: 'Not authorized to delete this status' });
            }

            await Status.findByIdAndDelete(statusId);

            logger.info(`Status deleted: ${statusId} by user: ${userId}`);
            res.json({ message: 'Status deleted' });
        } catch (error) {
            logger.error('Error deleting status:', error);
            next(error);
        }
    },

    /**
     * Get status privacy settings (for future implementation)
     */
    async getStatusPrivacy(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // For now, return default settings
            // In production, this would be stored in User model
            res.json({
                whoCanView: 'contacts', // 'everyone', 'contacts', 'contacts_except', 'only_share_with'
                excludedContacts: [],
                includedContacts: [],
            });
        } catch (error) {
            logger.error('Error fetching status privacy:', error);
            next(error);
        }
    },
};
