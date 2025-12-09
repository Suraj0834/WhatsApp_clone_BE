import { Request, Response } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { User } from '../models/User';

export const chatFeaturesController = {
    // Archive Chat
    async archiveChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;

            await User.findByIdAndUpdate(userId, {
                $addToSet: { archivedChats: conversationId }
            });

            res.json({ message: 'Chat archived successfully' });
        } catch (error) {
            console.error('Error archiving chat:', error);
            res.status(500).json({ error: 'Failed to archive chat' });
        }
    },

    // Unarchive Chat
    async unarchiveChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;

            await User.findByIdAndUpdate(userId, {
                $pull: { archivedChats: conversationId }
            });

            res.json({ message: 'Chat unarchived successfully' });
        } catch (error) {
            console.error('Error unarchiving chat:', error);
            res.status(500).json({ error: 'Failed to unarchive chat' });
        }
    },

    // Get Archived Chats
    async getArchivedChats(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            const user = await User.findById(userId).populate('archivedChats');

            res.json({ archivedChats: user?.archivedChats || [] });
        } catch (error) {
            console.error('Error getting archived chats:', error);
            res.status(500).json({ error: 'Failed to get archived chats' });
        }
    },

    // Pin Chat
    async pinChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;

            // Update conversation with pin info
            await Conversation.findByIdAndUpdate(conversationId, {
                $set: { [`pinnedBy.${userId}`]: new Date() }
            });

            res.json({ message: 'Chat pinned successfully' });
        } catch (error) {
            console.error('Error pinning chat:', error);
            res.status(500).json({ error: 'Failed to pin chat' });
        }
    },

    // Unpin Chat
    async unpinChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;

            await Conversation.findByIdAndUpdate(conversationId, {
                $unset: { [`pinnedBy.${userId}`]: 1 }
            });

            res.json({ message: 'Chat unpinned successfully' });
        } catch (error) {
            console.error('Error unpinning chat:', error);
            res.status(500).json({ error: 'Failed to unpin chat' });
        }
    },

    // Mute Chat
    async muteChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;
            const { duration } = req.body; // duration in minutes, null for forever

            const muteUntil = duration ? new Date(Date.now() + duration * 60000) : null;

            await Conversation.findByIdAndUpdate(conversationId, {
                $set: { [`mutedBy.${userId}`]: muteUntil || 'forever' }
            });

            res.json({
                message: 'Chat muted successfully',
                mutedUntil: muteUntil
            });
        } catch (error) {
            console.error('Error muting chat:', error);
            res.status(500).json({ error: 'Failed to mute chat' });
        }
    },

    // Unmute Chat
    async unmuteChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;

            await Conversation.findByIdAndUpdate(conversationId, {
                $unset: { [`mutedBy.${userId}`]: 1 }
            });

            res.json({ message: 'Chat unmuted successfully' });
        } catch (error) {
            console.error('Error unmuting chat:', error);
            res.status(500).json({ error: 'Failed to unmute chat' });
        }
    },

    // Star Message
    async starMessage(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: messageId } = req.params;

            await Message.findByIdAndUpdate(messageId, {
                $addToSet: { starredBy: userId }
            });

            res.json({ message: 'Message starred successfully' });
        } catch (error) {
            console.error('Error starring message:', error);
            res.status(500).json({ error: 'Failed to star message' });
        }
    },

    // Unstar Message
    async unstarMessage(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: messageId } = req.params;

            await Message.findByIdAndUpdate(messageId, {
                $pull: { starredBy: userId }
            });

            res.json({ message: 'Message unstarred successfully' });
        } catch (error) {
            console.error('Error unstarring message:', error);
            res.status(500).json({ error: 'Failed to unstar message' });
        }
    },

    // Get Starred Messages
    async getStarredMessages(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            const messages = await Message.find({
                starredBy: userId
            }).populate('senderId', 'name avatarUrl')
                .sort({ createdAt: -1 })
                .limit(100);

            res.json({ messages });
        } catch (error) {
            console.error('Error getting starred messages:', error);
            res.status(500).json({ error: 'Failed to get starred messages' });
        }
    },

    // Forward Message
    async forwardMessage(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { messageId, conversationIds } = req.body;

            const originalMessage = await Message.findById(messageId);
            if (!originalMessage) {
                return res.status(404).json({ error: 'Message not found' });
            }

            // Create forwarded messages
            const forwardedMessages = await Promise.all(
                conversationIds.map((convId: string) => {
                    return Message.create({
                        conversationId: convId,
                        senderId: userId,
                        content: originalMessage.content,
                        type: originalMessage.type,
                        attachments: originalMessage.attachments || [],
                        replyToMessageId: originalMessage._id, // Mark as forwarded via reply
                    });
                })
            );

            res.json({
                message: 'Message forwarded successfully',
                count: forwardedMessages.length
            });
        } catch (error) {
            console.error('Error forwarding message:', error);
            res.status(500).json({ error: 'Failed to forward message' });
        }
    },

    // React to Message
    async reactToMessage(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: messageId } = req.params;
            const { emoji } = req.body;

            await Message.findByIdAndUpdate(messageId, {
                $push: {
                    reactions: {
                        userId,
                        emoji,
                        createdAt: new Date()
                    }
                }
            });

            res.json({ message: 'Reaction added successfully' });
        } catch (error) {
            console.error('Error reacting to message:', error);
            res.status(500).json({ error: 'Failed to react to message' });
        }
    },

    // Remove Reaction
    async removeReaction(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: messageId } = req.params;

            await Message.findByIdAndUpdate(messageId, {
                $pull: {
                    reactions: { userId }
                }
            });

            res.json({ message: 'Reaction removed successfully' });
        } catch (error) {
            console.error('Error removing reaction:', error);
            res.status(500).json({ error: 'Failed to remove reaction' });
        }
    },

    // Set Disappearing Messages
    async setDisappearingMessages(req: Request, res: Response) {
        try {
            const { id: conversationId } = req.params;
            const { duration } = req.body; // duration in seconds, 0 to disable

            await Conversation.findByIdAndUpdate(conversationId, {
                $set: {
                    'settings.disappearingMessages': duration > 0,
                    'settings.disappearingDuration': duration
                }
            });

            res.json({
                message: duration > 0 ? 'Disappearing messages enabled' : 'Disappearing messages disabled',
                duration
            });
        } catch (error) {
            console.error('Error setting disappearing messages:', error);
            res.status(500).json({ error: 'Failed to set disappearing messages' });
        }
    },

    // Clear Chat
    async clearChat(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: conversationId } = req.params;

            // Delete all messages for this user in this conversation
            await Message.updateMany(
                { conversationId },
                { $addToSet: { deletedFor: userId } }
            );

            res.json({ message: 'Chat cleared successfully' });
        } catch (error) {
            console.error('Error clearing chat:', error);
            res.status(500).json({ error: 'Failed to clear chat' });
        }
    },

    // Export Chat
    async exportChat(req: Request, res: Response) {
        try {
            const { id: conversationId } = req.params;

            const messages = await Message.find({ conversationId })
                .populate('senderId', 'name')
                .sort({ createdAt: 1 });

            // Format for export
            const exportData = messages.map(msg => ({
                date: msg.createdAt,
                sender: (msg.senderId as any).name,
                message: msg.content,
                type: msg.type
            }));

            res.json({
                conversation: conversationId,
                exportedAt: new Date(),
                messages: exportData,
                totalMessages: exportData.length
            });
        } catch (error) {
            console.error('Error exporting chat:', error);
            res.status(500).json({ error: 'Failed to export chat' });
        }
    },
};
