import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { connectDatabase } from '../config/database';
import { jwtService } from '../services/jwtService';
import mongoose from 'mongoose';

const app = createApp();

describe('User API Tests', () => {
    let authToken: string;
    let userId: mongoose.Types.ObjectId;

    beforeAll(async () => {
        await connectDatabase();
    });

    beforeEach(async () => {
        // Clean up database
        await User.deleteMany({});

        // Create test user
        const user: any = await User.create({
            name: 'Test User',
            email: 'test@user.com',
            phone: '+1234567894', // Changed to avoid collision
            passwordHash: 'password123',
        });
        userId = user._id as mongoose.Types.ObjectId;

        // Generate auth token
        authToken = jwtService.generateAccessToken({
            userId: userId.toString(),
            email: user.email,
        });

        // Create additional users for search
        await User.create({
            name: 'John Doe',
            email: 'john@example.com',
            phone: '+1234567895', // Changed to avoid collision
            passwordHash: 'password123',
        });

        await User.create({
            name: 'Jane Smith',
            email: 'jane@example.com',
            phone: '+1234567896', // Changed to avoid collision
            passwordHash: 'password123',
        });

        await User.create({
            name: 'Bob Johnson',
            email: 'bob@example.com',
            phone: '+1234567897', // Changed to avoid collision
            passwordHash: 'password123',
        });
    });

    afterAll(async () => {
        await User.deleteMany({});
        await mongoose.connection.close();
    });

    describe('GET /api/users/profile', () => {
        it('should get user profile', async () => {
            const response = await request(app)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('user');
            expect(response.body.user.email).toBe('test@user.com');
            expect(response.body.user.name).toBe('Test User');
            expect(response.body.user.email).toBe('test@user.com');
            expect(response.body.user.name).toBe('Test User');
        });

        it('should not return password hash', async () => {
            const response = await request(app)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.user).not.toHaveProperty('passwordHash');
        });

        it('should reject request without authorization', async () => {
            await request(app)
                .get('/api/users/profile')
                .expect(401);
        });
    });

    describe('GET /api/users/search', () => {
        it('should search users by name', async () => {
            const response = await request(app)
                .get('/api/users/search?query=John')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('users');
            expect(Array.isArray(response.body.users)).toBe(true);
            expect(response.body.users.length).toBeGreaterThan(0);
            expect(response.body.users.some((u: any) => u.name === 'John Doe')).toBe(true);
        });

        it('should search users by email', async () => {
            const response = await request(app)
                .get('/api/users/search?query=jane@example.com')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users.length).toBeGreaterThan(0);
            expect(response.body.users.some((u: any) => u.email === 'jane@example.com')).toBe(true);
        });

        it('should search users by phone', async () => {
            const response = await request(app)
                .get('/api/users/search?query=+1234567897')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users.length).toBeGreaterThan(0);
            expect(response.body.users.some((u: any) => u.phone === '+1234567897')).toBe(true);
        });

        it('should return empty array for no matches', async () => {
            const response = await request(app)
                .get('/api/users/search?query=NonExistentUser')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users).toEqual([]);
        });

        it('should exclude current user from search results', async () => {
            const response = await request(app)
                .get('/api/users/search?query=Test User')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users.every((u: any) => u._id !== userId.toString())).toBe(true);
        });

        it('should support pagination', async () => {
            const response = await request(app)
                .get('/api/users/search?query=&limit=2')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users.length).toBeLessThanOrEqual(2);
        });

        it('should require authentication', async () => {
            await request(app)
                .get('/api/users/search?query=John')
                .expect(401);
        });

        it('should handle partial name matches', async () => {
            const response = await request(app)
                .get('/api/users/search?query=Jo')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users.length).toBeGreaterThan(0);
            const hasJohn = response.body.users.some((u: any) => u.name.includes('Jo'));
            expect(hasJohn).toBe(true);
        });

        it('should be case-insensitive', async () => {
            const response = await request(app)
                .get('/api/users/search?query=JOHN')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.users.length).toBeGreaterThan(0);
            expect(response.body.users.some((u: any) => u.name === 'John Doe')).toBe(true);
        });
    });
});
