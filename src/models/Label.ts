import mongoose, { Document, Schema } from 'mongoose';

export interface ILabel extends Document {
    userId: mongoose.Types.ObjectId;
    name: string;
    color: string;
    conversationIds: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const labelSchema = new Schema<ILabel>(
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
        color: {
            type: String,
            required: true,
            default: '#2196F3',
        },
        conversationIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Conversation',
            },
        ],
    },
    {
        timestamps: true,
    }
);

labelSchema.index({ userId: 1, name: 1 }, { unique: true });

export const Label = mongoose.model<ILabel>('Label', labelSchema);
