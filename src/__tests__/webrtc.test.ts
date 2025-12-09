import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { connectDatabase } from '../config/database';
import { jwtService } from '../services/jwtService';
import mongoose from 'mongoose';

const app = createApp();

describe('WebRTC API Tests', () => {
    let authToken: string;
    let userId: mongoose.Types.ObjectId;

    beforeAll(async () => {
        await connectDatabase();
    });

    beforeEach(async () => {
        // Clean up database
        await User.deleteMany({});

        // Create test user
        const user = await User.create({
            name: 'Test User',
            email: 'test@webrtc.com',
            phone: '+1234567898', // Changed to avoid collision
            passwordHash: 'password123',
        });
        userId = user._id as mongoose.Types.ObjectId;

        // Generate auth token
        authToken = jwtService.generateAccessToken({
            userId: userId.toString(),
            email: user.email,
        });
    });

    afterAll(async () => {
        await User.deleteMany({});
        await mongoose.connection.close();
    });

    describe('GET /api/webrtc/config', () => {
        it('should get WebRTC configuration', async () => {
            const response = await request(app)
                .get('/api/webrtc/config')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('iceServers');
            expect(Array.isArray(response.body.iceServers)).toBe(true);
            expect(response.body.iceServers.length).toBeGreaterThan(0);
        });

        it('should include STUN server configuration', async () => {
            const response = await request(app)
                .get('/api/webrtc/config')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            const stunServer = response.body.iceServers.find((server: any) => 
                server.urls && server.urls.some((url: string) => url.startsWith('stun:'))
            );

            expect(stunServer).toBeDefined();
            expect(stunServer.urls).toContain('stun:stun.l.google.com:19302');
        });

        it('should include TURN server configuration', async () => {
            const response = await request(app)
                .get('/api/webrtc/config')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            const turnServer = response.body.iceServers.find((server: any) => 
                server.urls && server.urls.some((url: string) => url.startsWith('turn:'))
            );

            expect(turnServer).toBeDefined();
            expect(turnServer).toHaveProperty('username');
            expect(turnServer).toHaveProperty('credential');
        });

        it('should include WebRTC policies', async () => {
            const response = await request(app)
                .get('/api/webrtc/config')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('iceTransportPolicy');
            expect(response.body).toHaveProperty('bundlePolicy');
            expect(response.body).toHaveProperty('rtcpMuxPolicy');
            expect(response.body).toHaveProperty('iceCandidatePoolSize');
        });

        it('should set correct policy values', async () => {
            const response = await request(app)
                .get('/api/webrtc/config')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.iceTransportPolicy).toBe('all');
            expect(response.body.bundlePolicy).toBe('balanced');
            expect(response.body.rtcpMuxPolicy).toBe('require');
            expect(response.body.iceCandidatePoolSize).toBe(10);
        });

        it('should require authentication', async () => {
            await request(app)
                .get('/api/webrtc/config')
                .expect(401);
        });

        it('should generate time-limited credentials when static auth secret is set', async () => {
            // This test verifies the time-limited credential generation logic
            const originalSecret = process.env.TURN_STATIC_AUTH_SECRET;
            process.env.TURN_STATIC_AUTH_SECRET = 'test-secret';

            const response = await request(app)
                .get('/api/webrtc/config')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            const turnServer = response.body.iceServers.find((server: any) => 
                server.urls && server.urls.some((url: string) => url.startsWith('turn:'))
            );

            expect(turnServer.username).toMatch(/^\d+:/); // Should start with timestamp
            expect(turnServer.credential).toBeTruthy();

            // Restore original value
            if (originalSecret) {
                process.env.TURN_STATIC_AUTH_SECRET = originalSecret;
            } else {
                delete process.env.TURN_STATIC_AUTH_SECRET;
            }
        });
    });
});
