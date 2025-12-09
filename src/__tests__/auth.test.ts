import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { connectDatabase } from '../config/database';
import mongoose from 'mongoose';

const app = createApp();

describe('Auth API Tests', () => {
    beforeAll(async () => {
        await connectDatabase();
    });

    beforeEach(async () => {
        // Clean up database before each test
        await User.deleteMany({});
    });

    afterAll(async () => {
        await User.deleteMany({});
        await mongoose.connection.close();
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                phone: '+1234567890',
                password: 'password123',
            };

            const response = await request(app)
                .post('/api/auth/register')
                .send(userData)
                .expect(201);

            expect(response.body).toHaveProperty('user');
            expect(response.body).toHaveProperty('accessToken');
            expect(response.body).toHaveProperty('refreshToken');
            expect(response.body.user.email).toBe(userData.email);
        });

        it('should not register user with existing email', async () => {
            // First create a user
            await User.create({
                name: 'Existing User',
                email: 'test@example.com',
                phone: '+1234567890',
                passwordHash: 'hashedpassword',
            });

            // Try to register with same email
            const userData = {
                name: 'Test User 2',
                email: 'test@example.com',
                phone: '+1234567891',
                password: 'password123',
            };

            await request(app)
                .post('/api/auth/register')
                .send(userData)
                .expect(400);
        });

        it('should validate required fields', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                })
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            // Create a test user for login tests with unique credentials
            const bcrypt = require('bcryptjs');
            const passwordHash = await bcrypt.hash('password123', 10);
            await User.create({
                name: 'Login Test User',
                email: 'login@example.com',
                phone: '+9876543210',
                passwordHash,
            });
        });

        it('should login with valid credentials', async () => {
            const credentials = {
                email: 'login@example.com',
                password: 'password123',
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(credentials)
                .expect(200);

            expect(response.body).toHaveProperty('user');
            expect(response.body).toHaveProperty('accessToken');
            expect(response.body).toHaveProperty('refreshToken');
        });

        it('should not login with invalid password', async () => {
            const credentials = {
                email: 'login@example.com',
                password: 'wrongpassword',
            };

            await request(app)
                .post('/api/auth/login')
                .send(credentials)
                .expect(401);
        });

        it('should not login with non-existent email', async () => {
            const credentials = {
                email: 'nonexistent@example.com',
                password: 'password123',
            };

            await request(app)
                .post('/api/auth/login')
                .send(credentials)
                .expect(401);
        });
    });
});
