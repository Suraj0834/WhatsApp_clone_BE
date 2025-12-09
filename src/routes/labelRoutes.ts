import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createLabel,
    getLabels,
    updateLabel,
    deleteLabel,
    addConversationToLabel,
    removeConversationFromLabel,
} from '../controllers/labelController';

const router = express.Router();

router.post('/', authMiddleware, createLabel);
router.get('/', authMiddleware, getLabels);
router.put('/:labelId', authMiddleware, updateLabel);
router.delete('/:labelId', authMiddleware, deleteLabel);
router.post('/:labelId/conversations', authMiddleware, addConversationToLabel);
router.delete(
    '/:labelId/conversations/:conversationId',
    authMiddleware,
    removeConversationFromLabel
);

export default router;
