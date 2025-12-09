import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createPoll,
    getPoll,
    votePoll,
    unvotePoll,
    getConversationPolls,
} from '../controllers/pollController';

const router = express.Router();

router.post('/', authMiddleware, createPoll);
router.get('/:pollId', authMiddleware, getPoll);
router.post('/:pollId/vote', authMiddleware, votePoll);
router.post('/:pollId/unvote', authMiddleware, unvotePoll);
router.get('/conversation/:conversationId', authMiddleware, getConversationPolls);

export default router;
