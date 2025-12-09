import express from 'express';
import { statusController } from '../controllers/statusController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * @route   POST /api/status
 * @desc    Create a new status
 * @access  Private
 */
router.post('/', statusController.createStatus);

/**
 * @route   GET /api/status
 * @desc    Get all statuses (my statuses + contacts' statuses)
 * @access  Private
 */
router.get('/', statusController.getStatuses);

/**
 * @route   GET /api/status/me
 * @desc    Get my statuses only
 * @access  Private
 */
router.get('/me', statusController.getMyStatuses);

/**
 * @route   PUT /api/status/:statusId/view
 * @desc    Mark status as viewed
 * @access  Private
 */
router.put('/:statusId/view', statusController.viewStatus);

/**
 * @route   DELETE /api/status/:statusId
 * @desc    Delete status
 * @access  Private
 */
router.delete('/:statusId', statusController.deleteStatus);

/**
 * @route   GET /api/status/privacy
 * @desc    Get status privacy settings
 * @access  Private
 */
router.get('/privacy', statusController.getStatusPrivacy);

export default router;
