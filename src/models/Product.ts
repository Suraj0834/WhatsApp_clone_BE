import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
    userId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    price: number;
    currency: string;
    image: string;
    category: string;
    inStock: boolean;
    sku?: string;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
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
        description: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            required: true,
            default: 'USD',
        },
        image: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            trim: true,
        },
        inStock: {
            type: Boolean,
            default: true,
        },
        sku: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

productSchema.index({ userId: 1, category: 1 });
productSchema.index({ name: 'text', description: 'text' });

export const Product = mongoose.model<IProduct>('Product', productSchema);
