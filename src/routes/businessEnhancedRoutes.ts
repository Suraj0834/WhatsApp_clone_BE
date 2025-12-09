import { Router } from 'express';
import { businessController } from '../controllers/businessEnhancedController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/setup', authMiddleware, businessController.setupBusiness);
router.get('/profile', authMiddleware, businessController.getBusinessProfile);
router.put('/profile', authMiddleware, businessController.updateBusinessProfile);
router.get('/statistics', authMiddleware, businessController.getStatistics);
router.get('/quick-replies', authMiddleware, businessController.getQuickReplies);
router.post('/quick-replies', authMiddleware, businessController.createQuickReply);
router.put('/quick-replies/:id', authMiddleware, businessController.updateQuickReply);
router.delete('/quick-replies/:id', authMiddleware, businessController.deleteQuickReply);
router.post('/auto-reply', authMiddleware, businessController.setAutoReply);
router.get('/catalog', authMiddleware, businessController.getCatalog);
router.post('/catalog', authMiddleware, businessController.addProduct);
router.put('/catalog/:id', authMiddleware, businessController.updateProduct);
router.delete('/catalog/:id', authMiddleware, businessController.deleteProduct);

export default router;
