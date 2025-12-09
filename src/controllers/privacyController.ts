import { Request, Response } from 'express';
import { User } from '../models/User';

export const privacyController = {
    // Get Last Seen Privacy
    async getLastSeenPrivacy(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const user = await User.findById(userId).select('privacy');

            res.json({
                whoCanSee: user?.privacy?.lastSeen || 'everyone',
            });
        } catch (error) {
            console.error('Error getting last seen privacy:', error);
            res.status(500).json({ error: 'Failed to get last seen privacy' });
        }
    },

    // Update Last Seen Privacy
    async updateLastSeenPrivacy(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { whoCanSee } = req.body;

            await User.findByIdAndUpdate(userId, {
                'privacy.lastSeen': whoCanSee,
            });

            res.json({ message: 'Last seen privacy updated successfully' });
        } catch (error) {
            console.error('Error updating last seen privacy:', error);
            res.status(500).json({ error: 'Failed to update last seen privacy' });
        }
    },

    // Get Profile Photo Privacy
    async getProfilePhotoPrivacy(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const user = await User.findById(userId).select('privacy');

            res.json({
                whoCanSee: user?.privacy?.profilePhoto || 'everyone',
            });
        } catch (error) {
            console.error('Error getting profile photo privacy:', error);
            res.status(500).json({ error: 'Failed to get profile photo privacy' });
        }
    },

    // Update Profile Photo Privacy
    async updateProfilePhotoPrivacy(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { whoCanSee } = req.body;

            await User.findByIdAndUpdate(userId, {
                'privacy.profilePhoto': whoCanSee,
            });

            res.json({ message: 'Profile photo privacy updated successfully' });
        } catch (error) {
            console.error('Error updating profile photo privacy:', error);
            res.status(500).json({ error: 'Failed to update profile photo privacy' });
        }
    },

    // Get About Privacy
    async getAboutPrivacy(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const user = await User.findById(userId).select('privacy');

            res.json({
                whoCanSee: user?.privacy?.about || 'everyone',
            });
        } catch (error) {
            console.error('Error getting about privacy:', error);
            res.status(500).json({ error: 'Failed to get about privacy' });
        }
    },

    // Update About Privacy
    async updateAboutPrivacy(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { whoCanSee } = req.body;

            await User.findByIdAndUpdate(userId, {
                'privacy.about': whoCanSee,
            });

            res.json({ message: 'About privacy updated successfully' });
        } catch (error) {
            console.error('Error updating about privacy:', error);
            res.status(500).json({ error: 'Failed to update about privacy' });
        }
    },

    // Get Read Receipts Settings
    async getReadReceipts(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const user = await User.findById(userId).select('privacy');

            res.json({
                enabled: user?.privacy?.readReceipts ?? true,
            });
        } catch (error) {
            console.error('Error getting read receipts settings:', error);
            res.status(500).json({ error: 'Failed to get read receipts settings' });
        }
    },

    // Update Read Receipts Settings
    async updateReadReceipts(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { enabled } = req.body;

            await User.findByIdAndUpdate(userId, {
                'privacy.readReceipts': enabled,
            });

            res.json({ message: 'Read receipts settings updated successfully' });
        } catch (error) {
            console.error('Error updating read receipts settings:', error);
            res.status(500).json({ error: 'Failed to update read receipts settings' });
        }
    },

    // Get All Privacy Settings
    async getAllPrivacySettings(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const user = await User.findById(userId).select('privacy');

            res.json({
                lastSeen: user?.privacy?.lastSeen || 'everyone',
                profilePhoto: user?.privacy?.profilePhoto || 'everyone',
                about: user?.privacy?.about || 'everyone',
                readReceipts: user?.privacy?.readReceipts ?? true,
                groups: user?.privacy?.groups || 'everyone',
                status: user?.privacy?.status || 'contacts',
                liveLocation: user?.privacy?.liveLocation || 'contacts',
            });
        } catch (error) {
            console.error('Error getting privacy settings:', error);
            res.status(500).json({ error: 'Failed to get privacy settings' });
        }
    },
};
