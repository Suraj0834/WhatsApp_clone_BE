import { Router } from 'express';
import { communityEnhancedController } from '../controllers/communityEnhancedController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.get('/all', authMiddleware, communityEnhancedController.getAllCommunities);
router.get('/:id/details', authMiddleware, communityEnhancedController.getCommunityDetails);
router.put('/:id', authMiddleware, communityEnhancedController.updateCommunity);
router.delete('/:id', authMiddleware, communityEnhancedController.deleteCommunity);
router.post('/:id/join', authMiddleware, communityEnhancedController.joinCommunity);
router.post('/:id/leave', authMiddleware, communityEnhancedController.leaveCommunity);
router.get('/:id/members', authMiddleware, communityEnhancedController.getCommunityMembers);
router.post('/:id/groups', authMiddleware, communityEnhancedController.createCommunityGroup);

export default router;
