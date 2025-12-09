import { Socket } from 'socket.io';
import { jwtService } from '../../services/jwtService';
import logger from '../../utils/logger';

export interface AuthenticatedSocket extends Socket {
    user?: {
        userId: string;
        email: string;
    };
}

export const socketAuthMiddleware = (socket: AuthenticatedSocket, next: (err?: Error) => void) => {
    try {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error('Authentication error: No token provided'));
        }

        const payload = jwtService.verifyAccessToken(token);
        socket.user = payload;
        next();
    } catch (error) {
        logger.error('Socket authentication error:', error);
        next(new Error('Authentication error: Invalid token'));
    }
};
