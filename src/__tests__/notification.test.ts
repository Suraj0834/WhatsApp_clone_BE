import { notificationService } from '../services/notificationService';
import { User } from '../models/User';
import mongoose from 'mongoose';

// Mock Expo SDK
jest.mock('expo-server-sdk', () => {
    const mockExpo: any = jest.fn().mockImplementation(() => ({
        sendPushNotificationsAsync: jest.fn().mockResolvedValue([
            { status: 'ok', id: 'mock-receipt-id' }
        ]),
        chunkPushNotifications: jest.fn((messages) => [messages]),
    }));
    
    // Add static method to the constructor
    mockExpo.isExpoPushToken = jest.fn((token) => token.startsWith('ExponentPushToken['));
    
    return {
        Expo: mockExpo,
    };
});

describe('NotificationService', () => {
    const mockUserId = new mongoose.Types.ObjectId();
    const mockPushToken = 'ExponentPushToken[mock-token]';

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('registerPushToken', () => {
        it('should register valid push token', async () => {
            const findByIdAndUpdate = jest.spyOn(User, 'findByIdAndUpdate').mockResolvedValue(null);

            await notificationService.registerPushToken(mockUserId, mockPushToken);

            expect(findByIdAndUpdate).toHaveBeenCalledWith(
                mockUserId,
                { expoPushToken: mockPushToken }
            );
        });

        it('should reject invalid push token', async () => {
            await expect(
                notificationService.registerPushToken(mockUserId, 'invalid-token')
            ).rejects.toThrow('Invalid Expo push token');
        });
    });

    describe('removePushToken', () => {
        it('should remove push token', async () => {
            const findByIdAndUpdate = jest.spyOn(User, 'findByIdAndUpdate').mockResolvedValue(null);

            await notificationService.removePushToken(mockUserId);

            expect(findByIdAndUpdate).toHaveBeenCalledWith(
                mockUserId,
                { $unset: { expoPushToken: 1 } }
            );
        });
    });

    describe('sendMessageNotification', () => {
        it('should send message notification', async () => {
            const mockUser = {
                _id: mockUserId,
                expoPushToken: mockPushToken,
            };

            jest.spyOn(User, 'find').mockResolvedValue([mockUser] as any);

            await notificationService.sendMessageNotification(
                [mockUserId],
                'John Doe',
                'Hello, World!',
                'conversation-id',
                'message-id'
            );

            // Verify User.find was called
            expect(User.find).toHaveBeenCalled();
        });
    });

    describe('sendCallNotification', () => {
        it('should send call notification', async () => {
            const mockUser = {
                _id: mockUserId,
                expoPushToken: mockPushToken,
            };

            jest.spyOn(User, 'find').mockResolvedValue([mockUser] as any);

            await notificationService.sendCallNotification(
                [mockUserId],
                'John Doe',
                'audio',
                'call-id',
                'conversation-id'
            );

            expect(User.find).toHaveBeenCalled();
        });
    });
});
