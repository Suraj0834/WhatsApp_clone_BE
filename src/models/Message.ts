import mongoose, { Document, Schema } from 'mongoose';

export interface IAttachment {
    url: string;
    mimeType: string;
    size: number;
    thumbnailUrl?: string;
    duration?: number;
}

export interface IReaction {
    userId: mongoose.Types.ObjectId;
    emoji: string;
    timestamp: Date;
}

export interface IMessage extends Document {
    conversationId: mongoose.Types.ObjectId;
    senderId: mongoose.Types.ObjectId;
    type: 'text' | 'image' | 'video' | 'file' | 'voice' | 'system';
    content: string;
    attachments: IAttachment[];
    status: 'sent' | 'delivered' | 'read' | 'failed';
    deliveredTo: mongoose.Types.ObjectId[];
    readBy: mongoose.Types.ObjectId[];
    reactions: IReaction[];
    replyToMessageId?: mongoose.Types.ObjectId;
    editedAt?: Date;
    deletedAt?: Date;
    deletedFor: mongoose.Types.ObjectId[];
    previewData?: {
        title?: string;
        description?: string;
        image?: string;
        url?: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
    {
        conversationId: {
            type: Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true,
        },
        senderId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        type: {
            type: String,
            enum: ['text', 'image', 'video', 'file', 'voice', 'system'],
            required: true,
        },
        content: {
            type: String,
            default: '',
        },
        attachments: [
            {
                url: String,
                mimeType: String,
                size: Number,
                thumbnailUrl: String,
                duration: Number,
            },
        ],
        status: {
            type: String,
            enum: ['sent', 'delivered', 'read', 'failed'],
            default: 'sent',
        },
        deliveredTo: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        readBy: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        reactions: [
            {
                userId: {
                    type: Schema.Types.ObjectId,
                    ref: 'User',
                },
                emoji: String,
                timestamp: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        replyToMessageId: {
            type: Schema.Types.ObjectId,
            ref: 'Message',
        },
        editedAt: {
            type: Date,
        },
        deletedAt: {
            type: Date,
        },
        deletedFor: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        previewData: {
            title: String,
            description: String,
            image: String,
            url: String,
        },
    },
    {
        timestamps: true,
    }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ status: 1 });

export const Message = mongoose.model<IMessage>('Message', messageSchema);
