import { Response, NextFunction } from 'express';
import { CallLog } from '../models/CallLog';
import { AuthRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';
import { Conversation } from '../models/Conversation';
import mongoose from 'mongoose';

export const callController = {
    /**
     * Create a new call log
     */
    async createCallLog(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { conversationId, calleeIds, callType } = req.body;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Verify conversation exists and user is a member
            const conversation = await Conversation.findOne({
                _id: conversationId,
                members: userId,
            });

            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }

            const callLog = await CallLog.create({
                callerId: userId,
                calleeIds: calleeIds.map((id: string) => new mongoose.Types.ObjectId(id)),
                conversationId,
                callType,
                status: 'missed', // Will be updated when call is answered
                startedAt: new Date(),
            });

            const populated = await CallLog.findById(callLog._id)
                .populate('callerId', 'name email avatarUrl')
                .populate('calleeIds', 'name email avatarUrl');

            logger.info(`Call log created: ${callLog._id}`);

            res.status(201).json({ callLog: populated });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Update call log (status, duration, etc.)
     */
    async updateCallLog(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { status, duration, endedAt } = req.body;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const callLog = await CallLog.findById(id);

            if (!callLog) {
                return res.status(404).json({ error: 'Call log not found' });
            }

            // Verify user is caller or callee
            const isParticipant =
                callLog.callerId.toString() === userId ||
                callLog.calleeIds.some(id => id.toString() === userId);

            if (!isParticipant) {
                return res.status(403).json({ error: 'Access denied' });
            }

            if (status) callLog.status = status;
            if (duration !== undefined) callLog.duration = duration;
            if (endedAt) callLog.endedAt = endedAt;

            await callLog.save();

            const populated = await CallLog.findById(id)
                .populate('callerId', 'name email avatarUrl')
                .populate('calleeIds', 'name email avatarUrl');

            logger.info(`Call log updated: ${id}`);

            res.json({ callLog: populated });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Get call history
     */
    async getCallHistory(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;
            const limit = parseInt(req.query.limit as string) || 50;
            const skip = parseInt(req.query.skip as string) || 0;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const callLogs = await CallLog.find({
                $or: [
                    { callerId: userId },
                    { calleeIds: userId },
                ],
            })
                .populate('callerId', 'name email avatarUrl')
                .populate('calleeIds', 'name email avatarUrl')
                .sort({ createdAt: -1 })
                .limit(limit)
                .skip(skip);

            const total = await CallLog.countDocuments({
                $or: [
                    { callerId: userId },
                    { calleeIds: userId },
                ],
            });

            res.json({
                callLogs,
                pagination: {
                    total,
                    limit,
                    skip,
                    hasMore: skip + callLogs.length < total,
                },
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Get call log by ID
     */
    async getCallLog(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const callLog = await CallLog.findById(id)
                .populate('callerId', 'name email avatarUrl')
                .populate('calleeIds', 'name email avatarUrl');

            if (!callLog) {
                return res.status(404).json({ error: 'Call log not found' });
            }

            // Verify user is caller or callee
            const isParticipant =
                callLog.callerId._id.toString() === userId ||
                callLog.calleeIds.some(user => (user as any)._id.toString() === userId);

            if (!isParticipant) {
                return res.status(403).json({ error: 'Access denied' });
            }

            res.json({ callLog });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Delete call log
     */
    async deleteCallLog(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const callLog = await CallLog.findById(id);

            if (!callLog) {
                return res.status(404).json({ error: 'Call log not found' });
            }

            // Only caller can delete call log
            if (callLog.callerId.toString() !== userId) {
                return res.status(403).json({ error: 'Only caller can delete call log' });
            }

            await CallLog.findByIdAndDelete(id);

            logger.info(`Call log deleted: ${id}`);

            res.status(204).send();
        } catch (error) {
            next(error);
        }
    },
};
