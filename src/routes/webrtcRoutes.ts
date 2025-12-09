import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import crypto from 'crypto';

const router = Router();

/**
 * Get TURN server configuration
 * GET /api/webrtc/config
 */
router.get('/config', authMiddleware, (_req: Request, res: Response) => {
    const turnServerUrl = process.env.TURN_SERVER_URL || 'turn:localhost:3478';
    const turnUsername = process.env.TURN_USERNAME || 'whatsapp';
    const turnCredential = process.env.TURN_CREDENTIAL || 'turnpassword123';
    const staticAuthSecret = process.env.TURN_STATIC_AUTH_SECRET;

    let username = turnUsername;
    let credential = turnCredential;

    // If using time-limited credentials with static-auth-secret
    if (staticAuthSecret) {
        const timestamp = Math.floor(Date.now() / 1000) + 24 * 3600; // Valid for 24 hours
        username = `${timestamp}:${turnUsername}`;
        
        const hmac = crypto.createHmac('sha1', staticAuthSecret);
        hmac.update(username);
        credential = hmac.digest('base64');
    }

    const config = {
        iceServers: [
            {
                urls: ['stun:stun.l.google.com:19302'],
            },
            {
                urls: [turnServerUrl],
                username,
                credential,
            },
        ],
        iceTransportPolicy: 'all',
        bundlePolicy: 'balanced',
        rtcpMuxPolicy: 'require',
        iceCandidatePoolSize: 10,
    };

    res.json(config);
});

export default router;
