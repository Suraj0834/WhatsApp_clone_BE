import mongoose, { Document, Schema } from 'mongoose';

export interface IPayment extends Document {
    senderId: mongoose.Types.ObjectId;
    receiverId: mongoose.Types.ObjectId;
    amount: number;
    currency: string;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    paymentMethod: string;
    transactionId?: string;
    note?: string;
    metadata?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
    {
        senderId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        receiverId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            required: true,
            default: 'USD',
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'cancelled'],
            default: 'pending',
        },
        paymentMethod: {
            type: String,
            required: true,
        },
        transactionId: {
            type: String,
            unique: true,
            sparse: true,
        },
        note: {
            type: String,
            maxlength: 100,
        },
        metadata: {
            type: Schema.Types.Mixed,
        },
    },
    {
        timestamps: true,
    }
);

paymentSchema.index({ senderId: 1, status: 1 });
paymentSchema.index({ receiverId: 1, status: 1 });

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
