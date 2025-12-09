import { Socket } from 'socket.io';
import { User } from '../../models/User';
import logger from '../../utils/logger';

interface StatusData {
    statusMessage: string;
}


export const registerPresenceHandlers = (socket: Socket) => {
    const userId = (socket as any).userId;

    /**
     * User comes online
     */
    socket.on('presence:online', async () => {
        try {
            if (!userId) return;

            await User.findByIdAndUpdate(userId, {
                online: true,
                lastSeen: new Date(),
            });

            // Broadcast to all connected users
            socket.broadcast.emit('presence:update', {
                userId,
                status: 'online',
            });

            logger.info(`User ${userId} is online`);
        } catch (error) {
            logger.error('Error in presence:online', error);
        }
    });

    /**
     * User goes offline
     */
    socket.on('presence:offline', async () => {
        try {
            if (!userId) return;

            await User.findByIdAndUpdate(userId, {
                online: false,
                lastSeen: new Date(),
            });

            // Broadcast to all connected users
            socket.broadcast.emit('presence:update', {
                userId,
                status: 'offline',
                lastSeen: new Date(),
            });

            logger.info(`User ${userId} is offline`);
        } catch (error) {
            logger.error('Error in presence:offline', error);
        }
    });

    /**
     * Update status message
     */
    socket.on('presence:status', async (data: StatusData) => {
        try {
            if (!userId) return;

            await User.findByIdAndUpdate(userId, {
                statusMessage: data.statusMessage,
            });

            logger.info(`User ${userId} updated status message`);

            socket.emit('presence:status-updated', {
                statusMessage: data.statusMessage,
            });
        } catch (error) {
            logger.error('Error in presence:status', error);
            socket.emit('presence:error', { message: 'Failed to update status' });
        }
    });

    /**
     * Get user presence
     */
    socket.on('presence:get', async (data: { userIds: string[] }) => {
        try {
            const users = await User.find({
                _id: { $in: data.userIds },
            }).select('_id online lastSeen statusMessage');

            const presenceData = users.map(user => ({
                userId: user._id,
                online: user.online,
                lastSeen: user.lastSeen,
                statusMessage: user.statusMessage,
            }));

            socket.emit('presence:data', { users: presenceData });
        } catch (error) {
            logger.error('Error in presence:get', error);
            socket.emit('presence:error', { message: 'Failed to get presence data' });
        }
    });

    /**
     * Handle disconnect - mark user as offline
     */
    socket.on('disconnect', async () => {
        try {
            if (!userId) return;

            await User.findByIdAndUpdate(userId, {
                online: false,
                lastSeen: new Date(),
            });

            // Broadcast to all connected users
            socket.broadcast.emit('presence:update', {
                userId,
                status: 'offline',
                lastSeen: new Date(),
            });

            logger.info(`User ${userId} disconnected and marked offline`);
        } catch (error) {
            logger.error('Error in disconnect handler', error);
        }
    });
};
