import dotenv from 'dotenv';

dotenv.config();

export const config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),

    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-clone',
    },

    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET || 'access-secret',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
        accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
        refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
    },

    storage: {
        uploadDir: process.env.UPLOAD_DIR || 'uploads',
        staticUrl: process.env.STATIC_URL || 'http://localhost:3000/uploads',
    },

    turn: {
        url: process.env.TURN_SERVER_URL || 'turn:localhost:3478',
        username: process.env.TURN_USERNAME || 'turnuser',
        password: process.env.TURN_PASSWORD || 'turnpass',
    },

    cors: {
        origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:19006'],
    },

    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },

    upload: {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '104857600', 10),
    },
};
