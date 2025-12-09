import mongoose, { Document, Schema } from 'mongoose';

export interface IBroadcastList extends Document {
    userId: mongoose.Types.ObjectId;
    name: string;
    recipientIds: mongoose.Types.ObjectId[];
    lastUsed?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const broadcastListSchema = new Schema<IBroadcastList>(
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
        recipientIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        ],
        lastUsed: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

broadcastListSchema.index({ userId: 1 });

export const BroadcastList = mongoose.model<IBroadcastList>(
    'BroadcastList',
    broadcastListSchema
);
