import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createBroadcastList,
    getBroadcastLists,
    getBroadcastList,
    updateBroadcastList,
    deleteBroadcastList,
    addRecipients,
    removeRecipient,
    sendBroadcastMessage,
} from '../controllers/broadcastController';

const router = express.Router();

router.post('/', authMiddleware, createBroadcastList);
router.get('/', authMiddleware, getBroadcastLists);
router.get('/:listId', authMiddleware, getBroadcastList);
router.put('/:listId', authMiddleware, updateBroadcastList);
router.delete('/:listId', authMiddleware, deleteBroadcastList);
router.post('/:listId/recipients', authMiddleware, addRecipients);
router.delete('/:listId/recipients/:recipientId', authMiddleware, removeRecipient);
router.post('/:listId/send', authMiddleware, sendBroadcastMessage);

export default router;
