import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createProduct,
    getProducts,
    getMyProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    getCategories,
} from '../controllers/productController';

const router = express.Router();

router.post('/', authMiddleware, createProduct);
router.get('/my-products', authMiddleware, getMyProducts);
router.get('/categories', authMiddleware, getCategories);
router.get('/user/:userId', authMiddleware, getProducts);
router.get('/:productId', authMiddleware, getProduct);
router.put('/:productId', authMiddleware, updateProduct);
router.delete('/:productId', authMiddleware, deleteProduct);

export default router;
