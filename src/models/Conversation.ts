import mongoose, { Document, Schema } from 'mongoose';

export interface IConversation extends Document {
    type: 'direct' | 'group' | 'broadcast';
    members: mongoose.Types.ObjectId[];
    adminIds: mongoose.Types.ObjectId[];
    title?: string;
    description?: string;
    avatarUrl?: string;
    lastMessage?: {
        text: string;
        senderId: mongoose.Types.ObjectId;
        timestamp: Date;
        messageId: mongoose.Types.ObjectId;
    };
    unreadCount: Map<string, number>;
    pinnedBy: mongoose.Types.ObjectId[];
    mutedUntil: Map<string, Date>;
    settings?: {
        whoCanSendMessages: 'adminsOnly' | 'allMembers';
        whoCanEditInfo: 'adminsOnly' | 'allMembers';
        requireAdminApproval: boolean;
        allowMemberMessaging: boolean;
    };
    communityId?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
    {
        type: {
            type: String,
            enum: ['direct', 'group', 'broadcast'],
            required: true,
        },
        members: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        ],
        adminIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        title: {
            type: String,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        avatarUrl: {
            type: String,
        },
        lastMessage: {
            text: String,
            senderId: {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
            timestamp: Date,
            messageId: {
                type: Schema.Types.ObjectId,
                ref: 'Message',
            },
        },
        unreadCount: {
            type: Map,
            of: Number,
            default: new Map(),
        },
        pinnedBy: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        mutedUntil: {
            type: Map,
            of: Date,
            default: new Map(),
        },
        settings: {
            whoCanSendMessages: {
                type: String,
                enum: ['adminsOnly', 'allMembers'],
                default: 'allMembers',
            },
            whoCanEditInfo: {
                type: String,
                enum: ['adminsOnly', 'allMembers'],
                default: 'adminsOnly',
            },
            requireAdminApproval: {
                type: Boolean,
                default: false,
            },
            allowMemberMessaging: {
                type: Boolean,
                default: true,
            },
        },
        communityId: {
            type: Schema.Types.ObjectId,
            ref: 'Community',
        },
    },
    {
        timestamps: true,
    }
);

conversationSchema.index({ members: 1 });
conversationSchema.index({ type: 1 });
conversationSchema.index({ updatedAt: -1 });

export const Conversation = mongoose.model<IConversation>('Conversation', conversationSchema);
