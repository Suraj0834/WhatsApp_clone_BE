import { Response, NextFunction } from 'express';
import { Message } from '../models/Message';
import { Conversation } from '../models/Conversation';
import { AuthRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';
import { LinkPreviewService } from '../services/linkPreviewService';

export const messageController = {
    async sendMessage(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { conversationId, type, content, attachments, replyToMessageId } = req.body;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const conversation = await Conversation.findOne({
                _id: conversationId,
                members: userId,
            });

            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }

            // Generate link preview if message contains URLs
            let previewData;
            if (type === 'text' && content) {
                const previews = await LinkPreviewService.generatePreviewsForText(content);
                if (previews.length > 0) {
                    previewData = previews[0]; // Use first preview
                }
            }

            const message = await Message.create({
                conversationId,
                senderId: userId,
                type,
                content,
                attachments: attachments || [],
                replyToMessageId,
                status: 'sent',
                previewData,
            });

            conversation.lastMessage = {
                text: content || 'Attachment',
                senderId: userId as any,
                timestamp: message.createdAt,
                messageId: message._id as any,
            };
            await conversation.save();

            const populated = await Message.findById(message._id)
                .populate('senderId', 'name email avatarUrl')
                .populate('replyToMessageId');

            logger.info(`Message sent: ${message._id} in conversation ${conversationId}`);

            // Emit socket event
            const { socketService } = await import('../services/socketService');
            socketService.emitToRoom(conversationId, 'message:new', populated);

            res.status(201).json({ message: populated });
        } catch (error) {
            next(error);
        }
    },

    async getMessages(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { conversationId } = req.params;
            const userId = req.user?.userId;
            const limit = parseInt(req.query.limit as string) || 50;
            const before = req.query.before as string;
            const search = req.query.search as string;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const conversation = await Conversation.findOne({
                _id: conversationId,
                members: userId,
            });

            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }

            const query: any = {
                conversationId,
                deletedFor: { $ne: userId },
            };

            if (search) {
                query.content = { $regex: search, $options: 'i' };
            }

            if (before) {
                const beforeMessage = await Message.findById(before);
                if (beforeMessage) {
                    query.createdAt = { $lt: beforeMessage.createdAt };
                }
            }

            const messages = await Message.find(query)
                .populate('senderId', 'name email avatarUrl')
                .populate('replyToMessageId')
                .sort({ createdAt: -1 })
                .limit(limit);

            const hasMore = messages.length === limit;

            res.json({
                messages: messages.reverse(),
                hasMore,
            });
        } catch (error) {
            next(error);
        }
    },

    async getMessage(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await Message.findById(id)
                .populate('senderId', 'name email avatarUrl')
                .populate('replyToMessageId');

            if (!message) {
                return res.status(404).json({ error: 'Message not found' });
            }

            const conversation = await Conversation.findOne({
                _id: message.conversationId,
                members: userId,
            });

            if (!conversation) {
                return res.status(403).json({ error: 'Access denied' });
            }

            res.json({ message });
        } catch (error) {
            next(error);
        }
    },

    async updateMessage(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { content } = req.body;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await Message.findOne({
                _id: id,
                senderId: userId,
            });

            if (!message) {
                return res.status(404).json({ error: 'Message not found or access denied' });
            }

            message.content = content;
            message.editedAt = new Date();
            await message.save();

            const updated = await Message.findById(id)
                .populate('senderId', 'name email avatarUrl')
                .populate('replyToMessageId');

            logger.info(`Message edited: ${id} by user ${userId}`);

            const { socketService } = await import('../services/socketService');
            socketService.emitToRoom(message.conversationId.toString(), 'message:update', updated);

            res.json({ message: updated });
        } catch (error) {
            next(error);
        }
    },

    async deleteMessage(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await Message.findOne({
                _id: id,
                senderId: userId,
            });

            if (!message) {
                return res.status(404).json({ error: 'Message not found or access denied' });
            }

            message.deletedFor.push(userId as any);
            message.deletedAt = new Date();
            await message.save();

            logger.info(`Message deleted: ${id} by user ${userId}`);

            const { socketService } = await import('../services/socketService');
            socketService.emitToRoom(message.conversationId.toString(), 'message:deleted', { messageId: id });

            res.status(204).send();
        } catch (error) {
            next(error);
        }
    },

    async addReaction(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { emoji } = req.body;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await Message.findById(id);

            if (!message) {
                return res.status(404).json({ error: 'Message not found' });
            }

            const existingReaction = message.reactions.find(
                r => r.userId.toString() === userId && r.emoji === emoji
            );

            if (existingReaction) {
                return res.status(400).json({ error: 'Reaction already exists' });
            }

            message.reactions.push({
                userId: userId as any,
                emoji,
                timestamp: new Date(),
            });

            await message.save();

            const updated = await Message.findById(id)
                .populate('senderId', 'name email avatarUrl')
                .populate('reactions.userId', 'name avatarUrl');

            res.json({ message: updated });
        } catch (error) {
            next(error);
        }
    },

    async removeReaction(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { emoji } = req.body;
            const userId = req.user?.userId;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await Message.findById(id);

            if (!message) {
                return res.status(404).json({ error: 'Message not found' });
            }

            message.reactions = message.reactions.filter(
                r => !(r.userId.toString() === userId && r.emoji === emoji)
            );

            await message.save();

            const updated = await Message.findById(id)
                .populate('senderId', 'name email avatarUrl')
                .populate('reactions.userId', 'name avatarUrl');

            res.json({ message: updated });
        } catch (error) {
            next(error);
        }
    },
};
