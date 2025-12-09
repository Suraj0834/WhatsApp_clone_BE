import { Response, NextFunction } from 'express';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';

export const createProduct = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            name,
            description,
            price,
            currency,
            image,
            category,
            inStock,
            sku,
        } = req.body;
        const userId = req.user!.userId;

        const product = await Product.create({
            userId,
            name,
            description,
            price,
            currency: currency || 'USD',
            image,
            category,
            inStock: inStock !== undefined ? inStock : true,
            sku,
        });

        res.status(201).json(product);
    } catch (error) {
        next(error);
    }
};

export const getProducts = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { userId } = req.params;
        const { category, search, inStock } = req.query;

        const filter: any = { userId };

        if (category) {
            filter.category = category;
        }

        if (inStock !== undefined) {
            filter.inStock = inStock === 'true';
        }

        let products;

        if (search) {
            products = await Product.find({
                ...filter,
                $text: { $search: search as string },
            }).sort({ score: { $meta: 'textScore' } });
        } else {
            products = await Product.find(filter).sort({ createdAt: -1 });
        }

        res.json(products);
    } catch (error) {
        next(error);
    }
};

export const getMyProducts = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;
        const { category, inStock } = req.query;

        const filter: any = { userId };

        if (category) {
            filter.category = category;
        }

        if (inStock !== undefined) {
            filter.inStock = inStock === 'true';
        }

        const products = await Product.find(filter).sort({ createdAt: -1 });

        res.json(products);
    } catch (error) {
        next(error);
    }
};

export const getProduct = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { productId } = req.params;

        const product = await Product.findById(productId).populate(
            'userId',
            'name avatarUrl businessProfile'
        );

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        next(error);
    }
};

export const updateProduct = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { productId } = req.params;
        const userId = req.user!.userId;

        const product = await Product.findOne({ _id: productId, userId });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const {
            name,
            description,
            price,
            currency,
            image,
            category,
            inStock,
            sku,
        } = req.body;

        if (name) product.name = name;
        if (description !== undefined) product.description = description;
        if (price) product.price = price;
        if (currency) product.currency = currency;
        if (image) product.image = image;
        if (category) product.category = category;
        if (inStock !== undefined) product.inStock = inStock;
        if (sku) product.sku = sku;

        await product.save();

        res.json(product);
    } catch (error) {
        next(error);
    }
};

export const deleteProduct = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { productId } = req.params;
        const userId = req.user!.userId;

        const product = await Product.findOneAndDelete({ _id: productId, userId });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const getCategories = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;

        const categories = await Product.distinct('category', { userId });

        res.json(categories);
    } catch (error) {
        next(error);
    }
};
