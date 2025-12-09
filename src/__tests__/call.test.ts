import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { CallLog } from '../models/CallLog';
import { Conversation } from '../models/Conversation';
import { connectDatabase } from '../config/database';
import { jwtService } from '../services/jwtService';
import mongoose from 'mongoose';

const app = createApp();

describe('Call API Tests', () => {
    let authToken: string;
    let userId: mongoose.Types.ObjectId;
    let callerId: mongoose.Types.ObjectId;
    let conversationId: mongoose.Types.ObjectId;

    beforeAll(async () => {
        await connectDatabase();
    });

    beforeEach(async () => {
        // Clean up database before each test
        await User.deleteMany({});
        await CallLog.deleteMany({});
        await Conversation.deleteMany({});
        
        // Create test users with unique timestamp-based phone numbers
        const timestamp = Date.now();
        const user = await User.create({
            name: 'Test User',
            email: `test-call-${timestamp}@call.com`,
            phone: `+555${timestamp.toString().slice(-7)}`,
            passwordHash: 'password123',
        });
        userId = user._id as mongoose.Types.ObjectId;
        
        const caller = await User.create({
            name: 'Caller User',
            email: `caller-${timestamp}@call.com`,
            phone: `+556${timestamp.toString().slice(-7)}`,
            passwordHash: 'password123',
        });
        callerId = caller._id as mongoose.Types.ObjectId;
        
        // Create conversation
        const conversation = await Conversation.create({
            members: [userId, callerId],
            type: 'direct',
        });
        conversationId = conversation._id as mongoose.Types.ObjectId;
        
        authToken = jwtService.generateAccessToken({
            userId: userId.toString(),
            email: 'test@call.com',
        });
    });

    afterAll(async () => {
        await CallLog.deleteMany({});
        await User.deleteMany({});
        await mongoose.connection.close();
    });

    describe('POST /api/calls', () => {
        it('should create a new call log', async () => {
            const callData = {
                calleeIds: [callerId.toString()],
                conversationId: conversationId.toString(),
                callType: 'audio',
            };

            const response = await request(app)
                .post('/api/calls')
                .set('Authorization', `Bearer ${authToken}`)
                .send(callData)
                .expect(201);

            expect(response.body).toHaveProperty('callLog');
            expect(response.body.callLog).toHaveProperty('_id');
            expect(response.body.callLog.callType).toBe('audio');
        });

        it('should validate required fields', async () => {
            const response = await request(app)
                .post('/api/calls')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ conversationId: conversationId.toString() }) // Missing calleeIds and callType
                .expect(400); // Validation error

            expect(response.body).toHaveProperty('error');
        });

        it('should reject invalid call type', async () => {
            const callData = {
                calleeIds: [callerId.toString()],
                conversationId: conversationId.toString(),
                callType: 'invalid',
            };

            await request(app)
                .post('/api/calls')
                .set('Authorization', `Bearer ${authToken}`)
                .send(callData)
                .expect(400);
        });
    });

    describe('GET /api/calls', () => {
        beforeEach(async () => {
            // Create test call logs
            await CallLog.create([
                {
                    callerId: callerId,
                    calleeIds: [userId],
                    conversationId: conversationId,
                    callType: 'audio',
                    status: 'answered',
                    duration: 120,
                    startedAt: new Date(),
                },
                {
                    callerId: userId,
                    calleeIds: [callerId],
                    conversationId: conversationId,
                    callType: 'video',
                    status: 'missed',
                    startedAt: new Date(),
                },
            ]);
        });

        afterEach(async () => {
            await CallLog.deleteMany({});
        });

        it('should get call history', async () => {
            const response = await request(app)
                .get('/api/calls')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(Array.isArray(response.body.callLogs)).toBe(true);
            expect(response.body.callLogs.length).toBeGreaterThan(0);
            expect(response.body.pagination).toBeDefined();
        });

        it('should support pagination', async () => {
            const response = await request(app)
                .get('/api/calls?limit=1&skip=0')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.callLogs.length).toBe(1);
            expect(response.body.pagination.limit).toBe(1);
        });
    });

    describe('PATCH /api/calls/:id', () => {
        let callId: mongoose.Types.ObjectId;

        beforeEach(async () => {
            const call = await CallLog.create({
                callerId: callerId,
                calleeIds: [userId],
                conversationId: conversationId,
                callType: 'audio',
                status: 'missed',
                startedAt: new Date(),
            });
            callId = call._id as mongoose.Types.ObjectId;
        });

        afterEach(async () => {
            await CallLog.deleteMany({});
        });

        it('should update call status', async () => {
            const response = await request(app)
                .patch(`/api/calls/${callId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ status: 'answered' })
                .expect(200);

            expect(response.body.callLog.status).toBe('answered');
        });

        it('should update call duration on completion', async () => {
            const response = await request(app)
                .patch(`/api/calls/${callId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ status: 'answered', duration: 300, endedAt: new Date() })
                .expect(200);

            expect(response.body.callLog.status).toBe('answered');
            expect(response.body.callLog.duration).toBe(300);
        });
    });
});
