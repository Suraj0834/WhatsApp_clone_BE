import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
    createCommunity,
    getCommunities,
    getCommunity,
    updateCommunity,
    addMembersToCommunity,
    removeMemberFromCommunity,
    addGroupToCommunity,
    removeGroupFromCommunity,
    leaveCommunity,
} from '../controllers/communityController';

const router = express.Router();

router.post('/', authMiddleware, createCommunity);
router.get('/', authMiddleware, getCommunities);
router.get('/:communityId', authMiddleware, getCommunity);
router.put('/:communityId', authMiddleware, updateCommunity);
router.post('/:communityId/members', authMiddleware, addMembersToCommunity);
router.delete('/:communityId/members/:memberId', authMiddleware, removeMemberFromCommunity);
router.post('/:communityId/groups', authMiddleware, addGroupToCommunity);
router.delete('/:communityId/groups/:groupId', authMiddleware, removeGroupFromCommunity);
router.post('/:communityId/leave', authMiddleware, leaveCommunity);

export default router;
