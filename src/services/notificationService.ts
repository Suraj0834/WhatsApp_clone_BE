import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';
import logger from '../utils/logger';
import { User } from '../models/User';
import mongoose from 'mongoose';

class NotificationService {
    private expo: Expo;

    constructor() {
        this.expo = new Expo();
    }

    /**
     * Send push notification to specific users
     */
    async sendNotification(
        userIds: mongoose.Types.ObjectId[],
        title: string,
        body: string,
        data?: any
    ): Promise<void> {
        try {
            // Get push tokens for users
            const users = await User.find({
                _id: { $in: userIds },
                expoPushToken: { $exists: true, $ne: null },
            }).select('expoPushToken');

            if (users.length === 0) {
                logger.info('No users with push tokens found');
                return;
            }

            const messages: ExpoPushMessage[] = [];

            for (const user of users) {
                if (!user.expoPushToken) continue;

                // Check if token is valid
                if (!Expo.isExpoPushToken(user.expoPushToken)) {
                    logger.warn(`Invalid push token for user ${user._id}: ${user.expoPushToken}`);
                    continue;
                }

                messages.push({
                    to: user.expoPushToken,
                    sound: 'default',
                    title,
                    body,
                    data,
                    priority: 'high',
                });
            }

            if (messages.length === 0) {
                logger.info('No valid push tokens to send notifications');
                return;
            }

            // Send notifications in chunks
            const chunks = this.expo.chunkPushNotifications(messages);
            const tickets: ExpoPushTicket[] = [];

            for (const chunk of chunks) {
                try {
                    const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
                    tickets.push(...ticketChunk);
                } catch (error) {
                    logger.error('Error sending push notification chunk:', error);
                }
            }

            // Log results
            this.processTickets(tickets);
        } catch (error) {
            logger.error('Error in sendNotification:', error);
        }
    }

    /**
     * Send notification for new message
     */
    async sendMessageNotification(
        recipientIds: mongoose.Types.ObjectId[],
        senderName: string,
        messageContent: string,
        conversationId: string,
        messageId: string
    ): Promise<void> {
        await this.sendNotification(
            recipientIds,
            senderName,
            messageContent || 'Sent an attachment',
            {
                type: 'message',
                conversationId,
                messageId,
            }
        );
    }

    /**
     * Send notification for incoming call
     */
    async sendCallNotification(
        calleeIds: mongoose.Types.ObjectId[],
        callerName: string,
        callType: 'audio' | 'video',
        callId: string,
        conversationId: string
    ): Promise<void> {
        await this.sendNotification(
            calleeIds,
            `${callType === 'video' ? 'Video' : 'Audio'} call`,
            `${callerName} is calling you...`,
            {
                type: 'call',
                callType,
                callId,
                conversationId,
            }
        );
    }

    /**
     * Process push notification tickets
     */
    private processTickets(tickets: ExpoPushTicket[]): void {
        for (const ticket of tickets) {
            if (ticket.status === 'error') {
                logger.error('Push notification error:', {
                    message: ticket.message,
                    details: ticket.details,
                });

                // Handle specific errors
                if (ticket.details && typeof ticket.details === 'object' && 'error' in ticket.details) {
                    const error = (ticket.details as any).error;
                    
                    if (error === 'DeviceNotRegistered') {
                        // Token is invalid, should remove from user
                        logger.warn('Device not registered, token should be removed');
                    }
                }
            } else {
                logger.info('Push notification sent successfully:', ticket.id);
            }
        }
    }

    /**
     * Register/update push token for user
     */
    async registerPushToken(
        userId: mongoose.Types.ObjectId,
        pushToken: string
    ): Promise<void> {
        try {
            if (!Expo.isExpoPushToken(pushToken)) {
                throw new Error('Invalid Expo push token');
            }

            await User.findByIdAndUpdate(userId, {
                expoPushToken: pushToken,
            });

            logger.info(`Push token registered for user ${userId}`);
        } catch (error) {
            logger.error('Error registering push token:', error);
            throw error;
        }
    }

    /**
     * Remove push token for user
     */
    async removePushToken(userId: mongoose.Types.ObjectId): Promise<void> {
        try {
            await User.findByIdAndUpdate(userId, {
                $unset: { expoPushToken: 1 },
            });

            logger.info(`Push token removed for user ${userId}`);
        } catch (error) {
            logger.error('Error removing push token:', error);
            throw error;
        }
    }
}

export const notificationService = new NotificationService();
