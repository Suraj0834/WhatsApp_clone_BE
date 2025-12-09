import { AuthenticatedSocket } from '../middleware/authMiddleware';
import logger from '../../utils/logger';

export const messageHandler = (socket: AuthenticatedSocket) => {
    socket.on('typing', ({ conversationId, isTyping }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('typing:update', {
            conversationId,
            userId: socket.user.userId,
            isTyping,
        });
    });

    socket.on('join_conversation', (conversationId: string) => {
        socket.join(conversationId);
        logger.info(`User ${socket.user?.userId} joined conversation ${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId: string) => {
        socket.leave(conversationId);
    });

    // Message reactions
    socket.on('message:react', ({ messageId, conversationId, reaction }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('message:reaction', {
            messageId,
            conversationId,
            userId: socket.user.userId,
            reaction,
        });
    });

    // Message status updates
    socket.on('message:status', ({ messageId, conversationId, status }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('message:status:update', {
            messageId,
            conversationId,
            status,
            userId: socket.user.userId,
        });
    });

    // Poll vote updates
    socket.on('poll:vote', ({ pollId, conversationId, optionIds }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('poll:vote:update', {
            pollId,
            conversationId,
            userId: socket.user.userId,
            optionIds,
        });
    });

    // Live location updates
    socket.on('location:update', ({ conversationId, location }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('location:update', {
            conversationId,
            userId: socket.user.userId,
            location,
            timestamp: Date.now(),
        });
    });

    // Group/Community updates
    socket.on('group:member:added', ({ conversationId, members }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('group:members:update', {
            conversationId,
            action: 'added',
            members,
            addedBy: socket.user.userId,
        });
    });

    socket.on('group:member:removed', ({ conversationId, memberId }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('group:members:update', {
            conversationId,
            action: 'removed',
            memberId,
            removedBy: socket.user.userId,
        });
    });

    socket.on('group:settings:updated', ({ conversationId, settings }) => {
        if (!socket.user?.userId) return;

        socket.to(conversationId).emit('group:settings:update', {
            conversationId,
            settings,
            updatedBy: socket.user.userId,
        });
    });

    // Status view tracking
    socket.on('status:viewed', ({ statusId, userId }) => {
        if (!socket.user?.userId) return;

        socket.to(userId).emit('status:view', {
            statusId,
            viewerId: socket.user.userId,
            timestamp: Date.now(),
        });
    });

    // Payment notifications
    socket.on('payment:update', ({ paymentId, receiverId, status }) => {
        if (!socket.user?.userId) return;

        socket.to(receiverId).emit('payment:status:update', {
            paymentId,
            status,
            senderId: socket.user.userId,
            timestamp: Date.now(),
        });
    });

    // Broadcast message delivery
    socket.on('broadcast:sent', ({ broadcastId, recipientIds }) => {
        if (!socket.user?.userId) return;

        recipientIds.forEach((recipientId: string) => {
            socket.to(recipientId).emit('broadcast:received', {
                broadcastId,
                senderId: socket.user!.userId,
                timestamp: Date.now(),
            });
        });
    });
};
