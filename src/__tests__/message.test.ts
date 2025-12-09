import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { connectDatabase } from '../config/database';
import { jwtService } from '../services/jwtService';
import mongoose from 'mongoose';

const app = createApp();

describe('Message API Tests', () => {
    let authToken: string;
    let userId: mongoose.Types.ObjectId;
    let conversationId: mongoose.Types.ObjectId;

    beforeAll(async () => {
        await connectDatabase();
    });

    beforeEach(async () => {
        // Clean up database before each test
        await User.deleteMany({});
        await Conversation.deleteMany({});
        await Message.deleteMany({});
        
        // Create test user with unique data
        const timestamp = Date.now();
        const user = await User.create({
            name: `Test User ${timestamp}`,
            email: `test${timestamp}@example.com`,
            phone: `+1234567${timestamp.toString().slice(-3)}`,
            passwordHash: 'password123',
        });
        userId = user._id as mongoose.Types.ObjectId;
        
        // Generate auth token
        authToken = jwtService.generateAccessToken({
            userId: userId.toString(),
            email: user.email,
        });
        
        // Create test conversation
        const conversation = await Conversation.create({
            members: [userId],
            type: 'direct',
        });
        conversationId = conversation._id as mongoose.Types.ObjectId;
    });

    afterAll(async () => {
        await Message.deleteMany({});
        await Conversation.deleteMany({});
        await User.deleteMany({});
        await mongoose.connection.close();
    });

    describe('POST /api/messages', () => {
        it('should send a text message', async () => {
            const messageData = {
                conversationId: conversationId.toString(),
                content: 'Hello, World!',
                type: 'text',
            };

            const response = await request(app)
                .post('/api/messages')
                .set('Authorization', `Bearer ${authToken}`)
                .send(messageData)
                .expect(201);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toHaveProperty('_id');
            expect(response.body.message.content).toBe(messageData.content);
            expect(response.body.message.senderId).toBeDefined();
        });

        it('should send a message with link preview', async () => {
            const messageData = {
                conversationId: conversationId.toString(),
                content: 'Check out https://github.com',
                type: 'text',
            };

            const response = await request(app)
                .post('/api/messages')
                .set('Authorization', `Bearer ${authToken}`)
                .send(messageData)
                .expect(201);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message.content).toBe(messageData.content);
            expect(response.body.message.previewData).toBeDefined();
        }, 10000);

        it('should reject message without authorization', async () => {
            const messageData = {
                conversationId: conversationId.toString(),
                content: 'Unauthorized message',
                type: 'text',
            };

            await request(app)
                .post('/api/messages')
                .send(messageData)
                .expect(401);
        });

        it('should reject message with invalid conversation ID', async () => {
            const invalidConversationId = new mongoose.Types.ObjectId();
            const messageData = {
                conversationId: invalidConversationId.toString(),
                content: 'Test message',
                type: 'text',
            };

            await request(app)
                .post('/api/messages')
                .set('Authorization', `Bearer ${authToken}`)
                .send(messageData)
                .expect(404);
        });
    });

    describe('GET /api/messages/conversation/:conversationId', () => {
        beforeEach(async () => {
            // Create some test messages
            await Message.create([
                {
                    conversationId: conversationId,
                    senderId: userId,
                    content: 'Message 1',
                    type: 'text',
                },
                {
                    conversationId: conversationId,
                    senderId: userId,
                    content: 'Message 2',
                    type: 'text',
                },
            ]);
        });

        afterEach(async () => {
            await Message.deleteMany({});
        });

        it('should get messages for a conversation', async () => {
            const response = await request(app)
                .get(`/api/messages/conversation/${conversationId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('messages');
            expect(response.body).toHaveProperty('hasMore');
            expect(Array.isArray(response.body.messages)).toBe(true);
            expect(response.body.messages.length).toBeGreaterThan(0);
        });

        it('should support pagination', async () => {
            const response = await request(app)
                .get(`/api/messages/conversation/${conversationId}?limit=1&skip=0`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('messages');
            expect(response.body.messages.length).toBe(1);
        });
    });
});
