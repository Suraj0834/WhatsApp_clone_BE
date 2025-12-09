import mongoose, { Document, Schema } from 'mongoose';

export interface IAutoReply extends Document {
    userId: mongoose.Types.ObjectId;
    name: string;
    message: string;
    keywords: string[];
    active: boolean;
    usageCount: number;
    schedule?: {
        enabled: boolean;
        startTime: string;
        endTime: string;
        days: number[];
    };
    createdAt: Date;
    updatedAt: Date;
}

const autoReplySchema = new Schema<IAutoReply>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
        },
        keywords: [
            {
                type: String,
                lowercase: true,
                trim: true,
            },
        ],
        active: {
            type: Boolean,
            default: true,
        },
        usageCount: {
            type: Number,
            default: 0,
        },
        schedule: {
            enabled: {
                type: Boolean,
                default: false,
            },
            startTime: String,
            endTime: String,
            days: [Number],
        },
    },
    {
        timestamps: true,
    }
);

autoReplySchema.index({ userId: 1, active: 1 });

export const AutoReply = mongoose.model<IAutoReply>('AutoReply', autoReplySchema);
