import { Server } from 'socket.io';
import { socketAuthMiddleware, AuthenticatedSocket } from './middleware/authMiddleware';
import { connectionHandler } from './handlers/connectionHandler';
import { messageHandler } from './handlers/messageHandler';
import { registerCallHandlers } from './handlers/callHandler';
import { registerPresenceHandlers } from './handlers/presenceHandler';
import logger from '../utils/logger';

export const initializeSocketIO = (io: Server) => {
    io.use(socketAuthMiddleware);

    io.on('connection', (socket: AuthenticatedSocket) => {
        connectionHandler(socket);
        messageHandler(socket);
        registerCallHandlers(socket);
        registerPresenceHandlers(socket);
    });

    logger.info('Socket.IO initialized');
};
