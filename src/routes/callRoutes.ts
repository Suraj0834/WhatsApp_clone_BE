import { Router } from 'express';
import { callController } from '../controllers/callController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Create call log
router.post('/', callController.createCallLog);

// Get call history
router.get('/', callController.getCallHistory);

// Get specific call log
router.get('/:id', callController.getCallLog);

// Update call log
router.patch('/:id', callController.updateCallLog);

// Delete call log
router.delete('/:id', callController.deleteCallLog);

export default router;
