import { createServer } from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';
import { connectDatabase } from './config/database';
import { config } from './config/env';
import logger from './utils/logger';
import { initializeSocketIO } from './socket';

const startServer = async () => {
    try {
        await connectDatabase();

        const app = createApp();
        const httpServer = createServer(app);

        const io = new Server(httpServer, {
            cors: {
                origin: config.cors.origin,
                credentials: true,
            },
        });

        // Initialize SocketService singleton
        const { socketService } = await import('./services/socketService');
        socketService.init(io);

        initializeSocketIO(io);

        httpServer.listen(config.port, () => {
            logger.info(`Server running on port ${config.port} in ${config.env} mode`);
        });

        process.on('SIGTERM', () => {
            logger.info('SIGTERM signal received: closing HTTP server');
            httpServer.close(() => {
                logger.info('HTTP server closed');
                process.exit(0);
            });
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
