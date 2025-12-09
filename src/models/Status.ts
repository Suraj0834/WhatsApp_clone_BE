import { Schema, model, Document, Types } from 'mongoose';

export interface IStatus extends Document {
    userId: Types.ObjectId;
    type: 'text' | 'image' | 'video';
    content?: string; // For text status
    mediaUrl?: string; // For image/video status
    backgroundColor?: string; // For text status
    textColor?: string; // For text status
    caption?: string; // For media status
    viewedBy: Types.ObjectId[];
    createdAt: Date;
    expiresAt: Date; // Auto-delete after 24 hours
}

const StatusSchema = new Schema<IStatus>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: ['text', 'image', 'video'],
        required: true,
    },
    content: {
        type: String,
        // Required for text status
    },
    mediaUrl: {
        type: String,
        // Required for image/video status
    },
    backgroundColor: {
        type: String,
        default: '#25D366',
    },
    textColor: {
        type: String,
        default: '#FFFFFF',
    },
    caption: {
        type: String,
    },
    viewedBy: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
    }],
    createdAt: {
        type: Date,
        default: Date.now,
        index: true,
    },
    expiresAt: {
        type: Date,
        required: true,
        index: true,
    },
});

// Index for auto-deletion
StatusSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for fetching statuses efficiently
StatusSchema.index({ userId: 1, createdAt: -1 });

// Virtual for checking if status is viewed by a user
StatusSchema.methods.isViewedBy = function (userId: string): boolean {
    return this.viewedBy.some((id: Types.ObjectId) => id.toString() === userId);
};

export const Status = model<IStatus>('Status', StatusSchema);
