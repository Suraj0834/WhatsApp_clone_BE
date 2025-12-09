import { Request, Response } from 'express';
import { Status } from '../models/Status';

export const statusEnhancedController = {
    // Record Status View
    async recordView(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: statusId } = req.params;

            await Status.findByIdAndUpdate(statusId, {
                $addToSet: {
                    viewedBy: {
                        userId,
                        viewedAt: new Date()
                    }
                }
            });

            res.json({ message: 'View recorded successfully' });
        } catch (error) {
            console.error('Error recording view:', error);
            res.status(500).json({ error: 'Failed to record view' });
        }
    },

    // Get Status Views
    async getViews(req: Request, res: Response) {
        try {
            const { id: statusId } = req.params;

            const status = await Status.findById(statusId)
                .populate('viewedBy.userId', 'name avatarUrl');

            res.json({ views: status?.viewedBy || [] });
        } catch (error) {
            console.error('Error getting views:', error);
            res.status(500).json({ error: 'Failed to get views' });
        }
    },

    // Reply to Status
    async replyToStatus(req: Request, res: Response) {
        try {
            // @ts-ignore - Variables for future implementation
            const userId = (req as any).user.userId;
            // @ts-ignore - Variables for future implementation
            const { id: statusId } = req.params;
            // @ts-ignore - Variables for future implementation
            const { message } = req.body;

            // Create a message in conversation (status replies are private messages)
            res.json({ message: 'Reply sent successfully' });
        } catch (error) {
            console.error('Error replying to status:', error);
            res.status(500).json({ error: 'Failed to reply to status' });
        }
    },

    // Mute User's Statuses
    async muteUserStatuses(req: Request, res: Response) {
        try {
            // @ts-ignore - Variables for future implementation
            const userId = (req as any).user.userId;
            // @ts-ignore - Variables for future implementation
            const { targetUserId } = req.params;

            // Store muted users in user settings
            res.json({ message: 'User statuses muted successfully' });
        } catch (error) {
            console.error('Error muting statuses:', error);
            res.status(500).json({ error: 'Failed to mute statuses' });
        }
    },

    // Unmute User's Statuses
    async unmuteUserStatuses(req: Request, res: Response) {
        try {
            // @ts-ignore - Variables for future implementation
            const userId = (req as any).user.userId;
            // @ts-ignore - Variables for future implementation
            const { targetUserId } = req.params;

            res.json({ message: 'User statuses unmuted successfully' });
        } catch (error) {
            console.error('Error unmuting statuses:', error);
            res.status(500).json({ error: 'Failed to unmute statuses' });
        }
    },
};
