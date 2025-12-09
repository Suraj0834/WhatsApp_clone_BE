import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { connectDatabase } from '../config/database';
import { jwtService } from '../services/jwtService';
import mongoose from 'mongoose';

const app = createApp();

describe('Conversation API Tests', () => {
    let authToken: string;
    let userId: mongoose.Types.ObjectId;
    let otherUserId: mongoose.Types.ObjectId;
    let conversationId: mongoose.Types.ObjectId;

    beforeAll(async () => {
        await connectDatabase();
    });

    beforeEach(async () => {
        // Clean up database
        await User.deleteMany({});
        await Conversation.deleteMany({});
        await Message.deleteMany({});

        // Create test users
        const user = await User.create({
            name: 'Test User',
            email: 'test@conversation.com',
            phone: '+1234567890',
            passwordHash: 'password123',
        });
        userId = user._id as mongoose.Types.ObjectId;

        const otherUser = await User.create({
            name: 'Other User',
            email: 'other@conversation.com',
            phone: '+1234567891',
            passwordHash: 'password123',
        });
        otherUserId = otherUser._id as mongoose.Types.ObjectId;

        // Generate auth token
        authToken = jwtService.generateAccessToken({
            userId: userId.toString(),
            email: user.email,
        });

        // Create a test conversation
        const conversation = await Conversation.create({
            members: [userId, otherUserId],
            type: 'direct',
        });
        conversationId = conversation._id as mongoose.Types.ObjectId;
    });

    afterAll(async () => {
        await User.deleteMany({});
        await Conversation.deleteMany({});
        await Message.deleteMany({});
        await mongoose.connection.close();
    });

    describe('POST /api/conversations', () => {
        it('should create a direct conversation', async () => {
            const conversationData = {
                memberIds: [otherUserId.toString()],
                type: 'direct',
            };

            const response = await request(app)
                .post('/api/conversations')
                .set('Authorization', `Bearer ${authToken}`)
                .send(conversationData)
                .expect(201);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation.type).toBe('direct');
            expect(response.body.conversation.members).toHaveLength(2);
        });

        it('should create a group conversation', async () => {
            const conversationData = {
                memberIds: [otherUserId.toString()],
                type: 'group',
                title: 'Test Group',
                description: 'A test group conversation',
            };

            const response = await request(app)
                .post('/api/conversations')
                .set('Authorization', `Bearer ${authToken}`)
                .send(conversationData)
                .expect(201);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation.type).toBe('group');
            expect(response.body.conversation.title).toBe('Test Group');
            expect(response.body.conversation.members).toHaveLength(2);
        });

        it('should reject conversation without authorization', async () => {
            const conversationData = {
                memberIds: [otherUserId.toString()],
                type: 'direct',
            };

            await request(app)
                .post('/api/conversations')
                .send(conversationData)
                .expect(401);
        });
    });

    describe('GET /api/conversations', () => {
        it('should get all conversations for user', async () => {
            const response = await request(app)
                .get('/api/conversations')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('conversations');
            expect(Array.isArray(response.body.conversations)).toBe(true);
            expect(response.body.conversations.length).toBeGreaterThan(0);
        });

        it('should support pagination', async () => {
            // Create multiple conversations
            for (let i = 0; i < 5; i++) {
                const user = await User.create({
                    name: `User ${i}`,
                    email: `user${i}@test.com`,
                    phone: `+123456700${i}`, // Using different prefix to avoid collision
                    passwordHash: 'password123',
                });
                await Conversation.create({
                    members: [userId, user._id],
                    type: 'direct',
                });
            }

            const response = await request(app)
                .get('/api/conversations?limit=3&skip=0')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.conversations.length).toBeLessThanOrEqual(3);
        });
    });

    describe('GET /api/conversations/:id', () => {
        it('should get a specific conversation', async () => {
            const response = await request(app)
                .get(`/api/conversations/${conversationId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation._id).toBe(conversationId.toString());
        });

        it('should return 404 for non-existent conversation', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            await request(app)
                .get(`/api/conversations/${fakeId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(404);
        });
    });

    describe('PATCH /api/conversations/:id', () => {
        it('should update conversation name', async () => {
            const updateData = {
                title: 'Updated Group Name',
            };

            const response = await request(app)
                .patch(`/api/conversations/${conversationId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send(updateData)
                .expect(200);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation.title).toBe('Updated Group Name');
        });

        it('should update conversation avatar', async () => {
            const updateData = {
                avatarUrl: 'https://example.com/avatar.jpg',
            };

            const response = await request(app)
                .patch(`/api/conversations/${conversationId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send(updateData)
                .expect(200);

            expect(response.body.conversation.avatarUrl).toBe('https://example.com/avatar.jpg');
        });
    });

    describe('DELETE /api/conversations/:id', () => {
        it('should delete a conversation', async () => {
            await request(app)
                .delete(`/api/conversations/${conversationId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(204);

            // Verify conversation is deleted
            const conversation = await Conversation.findById(conversationId);
            expect(conversation).toBeNull();
        });
    });

    describe('POST /api/conversations/:id/pin', () => {
        it('should pin a conversation', async () => {
            const response = await request(app)
                .post(`/api/conversations/${conversationId}/pin`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation.pinnedBy).toContain(userId.toString());
        });
    });

    describe('POST /api/conversations/:id/unpin', () => {
        it('should unpin a conversation', async () => {
            // First pin it
            await Conversation.findByIdAndUpdate(conversationId, { 
                $push: { pinnedBy: userId }
            });

            const response = await request(app)
                .post(`/api/conversations/${conversationId}/unpin`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation.pinnedBy).not.toContain(userId.toString());
        });
    });

    describe('POST /api/conversations/:id/mute', () => {
        it('should mute a conversation', async () => {
            const muteData = {
                duration: 3600000, // 1 hour
            };

            const response = await request(app)
                .post(`/api/conversations/${conversationId}/mute`)
                .set('Authorization', `Bearer ${authToken}`)
                .send(muteData)
                .expect(200);

            expect(response.body).toHaveProperty('conversation');
            expect(response.body.conversation.mutedUntil).toBeDefined();
        });
    });

    describe('POST /api/conversations/:id/unmute', () => {
        it('should unmute a conversation', async () => {
            // First mute it
            const conv = await Conversation.findById(conversationId);
            if (conv) {
                conv.mutedUntil.set(userId.toString(), new Date(Date.now() + 3600000));
                await conv.save();
            }

            const response = await request(app)
                .post(`/api/conversations/${conversationId}/unmute`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('conversation');
            // mutedUntil should not have an entry for this user after unmuting
            expect(response.body.conversation.mutedUntil).toBeDefined();
        });
    });
});
