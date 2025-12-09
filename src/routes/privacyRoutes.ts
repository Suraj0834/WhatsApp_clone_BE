import { Router } from 'express';
import { privacyController } from '../controllers/privacyController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Last Seen Privacy
router.get('/last-seen', authMiddleware, privacyController.getLastSeenPrivacy);
router.put('/last-seen', authMiddleware, privacyController.updateLastSeenPrivacy);

// Profile Photo Privacy
router.get('/profile-photo', authMiddleware, privacyController.getProfilePhotoPrivacy);
router.put('/profile-photo', authMiddleware, privacyController.updateProfilePhotoPrivacy);

// About Privacy
router.get('/about', authMiddleware, privacyController.getAboutPrivacy);
router.put('/about', authMiddleware, privacyController.updateAboutPrivacy);

// Read Receipts
router.get('/read-receipts', authMiddleware, privacyController.getReadReceipts);
router.put('/read-receipts', authMiddleware, privacyController.updateReadReceipts);

// Get All Privacy Settings
router.get('/all', authMiddleware, privacyController.getAllPrivacySettings);

export default router;
