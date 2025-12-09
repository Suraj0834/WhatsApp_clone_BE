import mongoose, { Document, Schema } from 'mongoose';

export interface ICallLog extends Document {
    callerId: mongoose.Types.ObjectId;
    calleeIds: mongoose.Types.ObjectId[];
    conversationId: mongoose.Types.ObjectId;
    callType: 'audio' | 'video';
    duration: number;
    status: 'missed' | 'answered' | 'declined' | 'failed';
    startedAt: Date;
    endedAt?: Date;
    createdAt: Date;
}

const callLogSchema = new Schema<ICallLog>(
    {
        callerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        calleeIds: {
            type: [Schema.Types.ObjectId],
            ref: 'User',
            required: true,
        },
        conversationId: {
            type: Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true,
        },
        callType: {
            type: String,
            enum: ['audio', 'video'],
            required: true,
        },
        duration: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            enum: ['missed', 'answered', 'declined', 'failed'],
            required: true,
        },
        startedAt: {
            type: Date,
            required: true,
        },
        endedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

callLogSchema.index({ callerId: 1 });
callLogSchema.index({ calleeIds: 1 });
callLogSchema.index({ createdAt: -1 });

export const CallLog = mongoose.model<ICallLog>('CallLog', callLogSchema);
