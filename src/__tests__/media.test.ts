import request from 'supertest';
import { createApp } from '../app';
import { User } from '../models/User';
import { connectDatabase } from '../config/database';
import { jwtService } from '../services/jwtService';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

const app = createApp();

describe('Media API Tests', () => {
    let authToken: string;
    let userId: mongoose.Types.ObjectId;
    const testImagePath = path.join(__dirname, 'fixtures', 'test-image.jpg');
    const testFilePath = path.join(__dirname, 'fixtures', 'test-file.txt');

    beforeAll(async () => {
        await connectDatabase();

        // Create test fixtures directory if it doesn't exist
        const fixturesDir = path.join(__dirname, 'fixtures');
        if (!fs.existsSync(fixturesDir)) {
            fs.mkdirSync(fixturesDir, { recursive: true });
        }

        // Create test image file (1x1 pixel PNG)
        const pngBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
        fs.writeFileSync(testImagePath, pngBuffer);

        // Create test text file
        fs.writeFileSync(testFilePath, 'This is a test file');
    });

    beforeEach(async () => {
        // Clean up database
        await User.deleteMany({});

        // Create test user
        const user = await User.create({
            name: 'Test User',
            email: 'test@media.com',
            phone: '+1234567899', // Changed to avoid collision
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

        // Clean up test fixtures
        if (fs.existsSync(testImagePath)) {
            fs.unlinkSync(testImagePath);
        }
        if (fs.existsSync(testFilePath)) {
            fs.unlinkSync(testFilePath);
        }
        const fixturesDir = path.join(__dirname, 'fixtures');
        if (fs.existsSync(fixturesDir)) {
            fs.rmdirSync(fixturesDir);
        }
    });

    describe('POST /api/media/upload', () => {
        it('should upload an image file', async () => {
            const response = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testImagePath)
                .field('type', 'image')
                .expect(200);

            expect(response.body).toHaveProperty('url');
            expect(response.body).toHaveProperty('type', 'image');
            expect(response.body.url).toMatch(/\/uploads\/images\//);
        });

        it('should upload a document file', async () => {
            const response = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testFilePath)
                .field('type', 'file')
                .expect(200);

            expect(response.body).toHaveProperty('url');
            expect(response.body).toHaveProperty('type', 'file');
            expect(response.body.url).toMatch(/\/uploads\/files\//);
        });

        it('should return file metadata', async () => {
            const response = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testImagePath)
                .field('type', 'image')
                .expect(200);

            expect(response.body).toHaveProperty('filename');
            expect(response.body).toHaveProperty('size');
            expect(response.body).toHaveProperty('mimeType');
        });

        it('should reject upload without authentication', async () => {
            await request(app)
                .post('/api/media/upload')
                .attach('file', testImagePath)
                .field('type', 'image')
                .expect(401);
        });

        it('should reject upload without file', async () => {
            await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .field('type', 'image')
                .expect(400);
        });

        it('should handle multiple file uploads', async () => {
            const response1 = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testImagePath)
                .field('type', 'image')
                .expect(200);

            const response2 = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testFilePath)
                .field('type', 'file')
                .expect(200);

            expect(response1.body.url).not.toBe(response2.body.url);
        });
    });

    describe('File Type Validation', () => {
        it('should accept image types', async () => {
            await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testImagePath)
                .field('type', 'image')
                .expect(200);
        });

        it('should accept video type', async () => {
            const response = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testFilePath)
                .field('type', 'video')
                .expect(200);

            expect(response.body.type).toBe('video');
        });

        it('should accept audio type', async () => {
            const response = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testFilePath)
                .field('type', 'audio')
                .expect(200);

            expect(response.body.type).toBe('audio');
        });

        it('should accept file type', async () => {
            const response = await request(app)
                .post('/api/media/upload')
                .set('Authorization', `Bearer ${authToken}`)
                .attach('file', testFilePath)
                .field('type', 'file')
                .expect(200);

            expect(response.body.type).toBe('file');
        });
    });
});
