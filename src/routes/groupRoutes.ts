import { Router } from 'express';
import { groupController } from '../controllers/groupController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authMiddleware, groupController.createGroup);
router.post('/:id/participants', authMiddleware, groupController.addParticipants);
router.delete('/:id/participants/:userId', authMiddleware, groupController.removeParticipant);
router.put('/:id', authMiddleware, groupController.updateGroupInfo);
router.post('/:id/admins/:userId', authMiddleware, groupController.makeAdmin);
router.delete('/:id/admins/:userId', authMiddleware, groupController.removeAdmin);
router.put('/:id/permissions', authMiddleware, groupController.updatePermissions);
router.post('/:id/invite-link', authMiddleware, groupController.generateInviteLink);
router.delete('/:id/invite-link', authMiddleware, groupController.revokeInviteLink);
router.post('/join/:inviteCode', authMiddleware, groupController.joinViaInvite);
router.post('/:id/leave', authMiddleware, groupController.leaveGroup);

export default router;
