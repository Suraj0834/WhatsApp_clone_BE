import mongoose, { Document, Schema } from 'mongoose';

export interface IPoll extends Document {
    conversationId: mongoose.Types.ObjectId;
    messageId: mongoose.Types.ObjectId;
    creatorId: mongoose.Types.ObjectId;
    question: string;
    options: {
        id: string;
        text: string;
        votes: mongoose.Types.ObjectId[];
    }[];
    allowMultipleAnswers: boolean;
    expiresAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const pollSchema = new Schema<IPoll>(
    {
        conversationId: {
            type: Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true,
            index: true,
        },
        messageId: {
            type: Schema.Types.ObjectId,
            ref: 'Message',
            required: true,
        },
        creatorId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        question: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255,
        },
        options: [
            {
                id: {
                    type: String,
                    required: true,
                },
                text: {
                    type: String,
                    required: true,
                    maxlength: 100,
                },
                votes: [
                    {
                        type: Schema.Types.ObjectId,
                        ref: 'User',
                    },
                ],
            },
        ],
        allowMultipleAnswers: {
            type: Boolean,
            default: false,
        },
        expiresAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

pollSchema.index({ conversationId: 1, createdAt: -1 });

export const Poll = mongoose.model<IPoll>('Poll', pollSchema);
