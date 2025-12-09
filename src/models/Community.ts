import mongoose, { Document, Schema } from 'mongoose';

export interface ICommunity extends Document {
    name: string;
    description: string;
    icon: string;
    creatorId: mongoose.Types.ObjectId;
    adminIds: mongoose.Types.ObjectId[];
    memberIds: mongoose.Types.ObjectId[];
    groupIds: mongoose.Types.ObjectId[];
    settings: {
        whoCanSendMessages: 'adminsOnly' | 'allMembers';
        whoCanEditInfo: 'adminsOnly' | 'allMembers';
        requireAdminApproval: boolean;
    };
    createdAt: Date;
    updatedAt: Date;
}

const communitySchema = new Schema<ICommunity>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        icon: {
            type: String,
            default: '🏘️',
        },
        creatorId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        adminIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        memberIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        groupIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Conversation',
            },
        ],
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
        },
    },
    {
        timestamps: true,
    }
);

communitySchema.index({ creatorId: 1 });
communitySchema.index({ memberIds: 1 });

export const Community = mongoose.model<ICommunity>('Community', communitySchema);
