import { Socket } from 'socket.io';
import { CallLog } from '../../models/CallLog';
import { User } from '../../models/User';
import logger from '../../utils/logger';
import { notificationService } from '../../services/notificationService';
import mongoose from 'mongoose';

interface CallOfferData {
    conversationId: string;
    calleeIds: string[];
    callType: 'audio' | 'video';
    offer: any; // WebRTC SDP offer
    callId?: string;
}

interface CallAnswerData {
    callId: string;
    answer: any; // WebRTC SDP answer
}

interface IceCandidateData {
    callId: string;
    candidate: any; // WebRTC ICE candidate
}

interface CallEndData {
    callId: string;
    duration?: number;
}

export const registerCallHandlers = (socket: Socket) => {
    /**
     * Initiate a call
     */
    socket.on('call:offer', async (data: CallOfferData) => {
        try {
            const userId = (socket as any).userId;

            if (!userId) {
                socket.emit('call:error', { message: 'Unauthorized' });
                return;
            }

            logger.info(`Call offer from ${userId} to conversation ${data.conversationId}`);

            // Create call log
            const callLog = await CallLog.create({
                callerId: userId,
                calleeIds: data.calleeIds.map(id => new mongoose.Types.ObjectId(id)),
                conversationId: data.conversationId,
                callType: data.callType,
                status: 'missed',
                startedAt: new Date(),
            }) as any;

            // Get caller info for notification
            const caller = await User.findById(userId).select('name');
            const callerName = caller?.name || 'Someone';

            // Send push notifications to callees
            await notificationService.sendCallNotification(
                data.calleeIds.map(id => id as any),
                callerName,
                data.callType,
                callLog._id.toString(),
                data.conversationId
            );

            // Send offer to all callees
            data.calleeIds.forEach(calleeId => {
                socket.to(`user:${calleeId}`).emit('call:incoming', {
                    callId: callLog._id.toString(),
                    callerId: userId,
                    callType: data.callType,
                    offer: data.offer,
                    conversationId: data.conversationId,
                });
            });

            // Send call ID back to caller
            socket.emit('call:created', {
                callId: callLog._id.toString(),
            });

        } catch (error) {
            logger.error('Error in call:offer', error);
            socket.emit('call:error', { message: 'Failed to initiate call' });
        }
    });

    /**
     * Answer a call
     */
    socket.on('call:answer', async (data: CallAnswerData) => {
        try {
            const userId = (socket as any).userId;

            if (!userId) {
                socket.emit('call:error', { message: 'Unauthorized' });
                return;
            }

            logger.info(`Call answer from ${userId} for call ${data.callId}`);

            // Update call log status
            const callLog = await CallLog.findById(data.callId);

            if (!callLog) {
                socket.emit('call:error', { message: 'Call not found' });
                return;
            }

            callLog.status = 'answered';
            await callLog.save();

            // Send answer to caller
            socket.to(`user:${callLog.callerId.toString()}`).emit('call:answered', {
                callId: data.callId,
                calleeId: userId,
                answer: data.answer,
            });

        } catch (error) {
            logger.error('Error in call:answer', error);
            socket.emit('call:error', { message: 'Failed to answer call' });
        }
    });

    /**
     * Decline a call
     */
    socket.on('call:decline', async (data: { callId: string }) => {
        try {
            const userId = (socket as any).userId;

            if (!userId) {
                socket.emit('call:error', { message: 'Unauthorized' });
                return;
            }

            logger.info(`Call declined by ${userId} for call ${data.callId}`);

            const callLog = await CallLog.findById(data.callId);

            if (!callLog) {
                socket.emit('call:error', { message: 'Call not found' });
                return;
            }

            callLog.status = 'declined';
            callLog.endedAt = new Date();
            await callLog.save();

            // Notify caller
            socket.to(`user:${callLog.callerId.toString()}`).emit('call:declined', {
                callId: data.callId,
                calleeId: userId,
            });

        } catch (error) {
            logger.error('Error in call:decline', error);
            socket.emit('call:error', { message: 'Failed to decline call' });
        }
    });

    /**
     * Exchange ICE candidates
     */
    socket.on('call:ice-candidate', async (data: IceCandidateData) => {
        try {
            const userId = (socket as any).userId;

            if (!userId) {
                socket.emit('call:error', { message: 'Unauthorized' });
                return;
            }

            const callLog = await CallLog.findById(data.callId);

            if (!callLog) {
                socket.emit('call:error', { message: 'Call not found' });
                return;
            }

            // Forward ICE candidate to other participants
            const isCaller = callLog.callerId.toString() === userId;

            if (isCaller) {
                // Send to all callees
                callLog.calleeIds.forEach(calleeId => {
                    socket.to(`user:${calleeId.toString()}`).emit('call:ice-candidate', {
                        callId: data.callId,
                        candidate: data.candidate,
                        from: userId,
                    });
                });
            } else {
                // Send to caller
                socket.to(`user:${callLog.callerId.toString()}`).emit('call:ice-candidate', {
                    callId: data.callId,
                    candidate: data.candidate,
                    from: userId,
                });
            }

        } catch (error) {
            logger.error('Error in call:ice-candidate', error);
        }
    });

    /**
     * End a call
     */
    socket.on('call:end', async (data: CallEndData) => {
        try {
            const userId = (socket as any).userId;

            if (!userId) {
                socket.emit('call:error', { message: 'Unauthorized' });
                return;
            }

            logger.info(`Call ended by ${userId} for call ${data.callId}`);

            const callLog = await CallLog.findById(data.callId);

            if (!callLog) {
                socket.emit('call:error', { message: 'Call not found' });
                return;
            }

            // Update call log
            callLog.endedAt = new Date();
            if (data.duration !== undefined) {
                callLog.duration = data.duration;
            }

            // Set status if not already answered
            if (callLog.status === 'missed') {
                callLog.status = 'missed';
            }

            await callLog.save();

            // Notify all participants
            const isCaller = callLog.callerId.toString() === userId;

            if (isCaller) {
                callLog.calleeIds.forEach(calleeId => {
                    socket.to(`user:${calleeId.toString()}`).emit('call:ended', {
                        callId: data.callId,
                        endedBy: userId,
                    });
                });
            } else {
                socket.to(`user:${callLog.callerId.toString()}`).emit('call:ended', {
                    callId: data.callId,
                    endedBy: userId,
                });

                // Notify other callees
                callLog.calleeIds.forEach(calleeId => {
                    if (calleeId.toString() !== userId) {
                        socket.to(`user:${calleeId.toString()}`).emit('call:ended', {
                            callId: data.callId,
                            endedBy: userId,
                        });
                    }
                });
            }

        } catch (error) {
            logger.error('Error in call:end', error);
            socket.emit('call:error', { message: 'Failed to end call' });
        }
    });

    /**
     * Handle missed call when no one answers
     */
    socket.on('call:missed', async (data: { callId: string }) => {
        try {
            const callLog = await CallLog.findById(data.callId);

            if (!callLog) {
                return;
            }

            callLog.status = 'missed';
            callLog.endedAt = new Date();
            await callLog.save();

            logger.info(`Call ${data.callId} marked as missed`);

        } catch (error) {
            logger.error('Error in call:missed', error);
        }
    });
};
