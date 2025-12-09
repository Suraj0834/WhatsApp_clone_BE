import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createAutoReply,
    getAutoReplies,
    getAutoReply,
    updateAutoReply,
    deleteAutoReply,
    toggleAutoReply,
    getActiveAutoReply,
} from '../controllers/autoReplyController';

const router = express.Router();

router.post('/', authMiddleware, createAutoReply);
router.get('/', authMiddleware, getAutoReplies);
router.get('/:autoReplyId', authMiddleware, getAutoReply);
router.put('/:autoReplyId', authMiddleware, updateAutoReply);
router.delete('/:autoReplyId', authMiddleware, deleteAutoReply);
router.post('/:autoReplyId/toggle', authMiddleware, toggleAutoReply);
router.get('/user/:userId/active', authMiddleware, getActiveAutoReply);

export default router;
