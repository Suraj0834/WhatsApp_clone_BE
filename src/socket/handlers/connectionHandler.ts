import { AuthenticatedSocket } from '../middleware/authMiddleware';
import { User } from '../../models/User';
import logger from '../../utils/logger';

export const connectionHandler = (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.user?.userId}`);

    const updateUserPresence = async (online: boolean) => {
        try {
            if (socket.user?.userId) {
                await User.findByIdAndUpdate(socket.user.userId, {
                    online,
                    lastSeen: new Date(),
                });

                socket.broadcast.emit('presence:update', {
                    userId: socket.user.userId,
                    online,
                    lastSeen: new Date(),
                });
            }
        } catch (error) {
            logger.error('Error updating user presence:', error);
        }
    };

    // Join user to their own room for direct messaging/notifications
    if (socket.user?.userId) {
        socket.join(socket.user.userId);
    }

    updateUserPresence(true);

    // Join all conversation rooms
    socket.on('join_conversations', (conversationIds: string[]) => {
        conversationIds.forEach((id) => {
            socket.join(id);
            logger.info(`User ${socket.user?.userId} joined conversation ${id}`);
        });
    });

    socket.on('disconnect', () => {
        logger.info(`User disconnected: ${socket.user?.userId}`);
        updateUserPresence(false);
    });

    socket.on('presence:update', async ({ status }) => {
        if (status === 'online' || status === 'offline') {
            await updateUserPresence(status === 'online');
        }
    });
};
