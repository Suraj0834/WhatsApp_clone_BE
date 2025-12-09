import { Request, Response } from 'express';
import { User } from '../models/User';
import bcrypt from 'bcryptjs';

export const accountController = {
    // Change Phone Number - Step 1: Verify old number
    async initiateChangeNumber(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { newPhone } = req.body;

            // Check if new phone is already used
            const existingUser = await User.findOne({ phone: newPhone });
            if (existingUser && existingUser._id.toString() !== userId) {
                return res.status(400).json({ error: 'Phone number already in use' });
            }

            // Generate OTP (in production, send via SMS)
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            // Store OTP temporarily (use Redis in production)
            // For now, return it in response (ONLY FOR DEVELOPMENT)
            res.json({
                message: 'OTP sent to new number',
                otp, // Remove in production
                expiresIn: 300 // 5 minutes
            });
        } catch (error) {
            console.error('Error initiating number change:', error);
            res.status(500).json({ error: 'Failed to initiate number change' });
        }
    },

    // Change Phone Number - Step 2: Verify OTP and update
    async verifyAndChangeNumber(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { newPhone, otp } = req.body;

            // Verify OTP (implement proper verification in production)
            // For now, accept any 6-digit OTP
            if (!otp || otp.length !== 6) {
                return res.status(400).json({ error: 'Invalid OTP' });
            }

            // Update phone number
            await User.findByIdAndUpdate(userId, { phone: newPhone });

            res.json({ message: 'Phone number updated successfully' });
        } catch (error) {
            console.error('Error changing number:', error);
            res.status(500).json({ error: 'Failed to change number' });
        }
    },

    // Delete Account Permanently
    async deleteAccount(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { password, reason } = req.body;

            // Verify password
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            const validPassword = await bcrypt.compare(password, user.passwordHash);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid password' });
            }

            // Log deletion reason (optional)
            console.log(`User ${userId} deleted account. Reason: ${reason}`);

            // Soft delete or hard delete
            // For now, just mark as deleted (implement cleanup job later)
            await User.findByIdAndUpdate(userId, {
                $set: {
                    online: false,
                    deletedAt: new Date(),
                    phone: `deleted_${Date.now()}`, // Free up phone number
                    email: `deleted_${Date.now()}@deleted.com`,
                }
            });

            res.json({ message: 'Account deleted successfully' });
        } catch (error) {
            console.error('Error deleting account:', error);
            res.status(500).json({ error: 'Failed to delete account' });
        }
    },

    // Deactivate Account Temporarily
    async deactivateAccount(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            await User.findByIdAndUpdate(userId, {
                $set: {
                    deactivated: true,
                    deactivatedAt: new Date(),
                    online: false,
                }
            });

            res.json({ message: 'Account deactivated successfully' });
        } catch (error) {
            console.error('Error deactivating account:', error);
            res.status(500).json({ error: 'Failed to deactivate account' });
        }
    },

    // Reactivate Account
    async reactivateAccount(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            await User.findByIdAndUpdate(userId, {
                $set: {
                    deactivated: false,
                    deactivatedAt: null,
                }
            });

            res.json({ message: 'Account reactivated successfully' });
        } catch (error) {
            console.error('Error reactivating account:', error);
            res.status(500).json({ error: 'Failed to reactivate account' });
        }
    },

    // Request Account Info Download
    async requestAccountInfo(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            // In production, generate a report file with user data
            // For now, return basic info
            const user = await User.findById(userId).select('-passwordHash');

            res.json({
                message: 'Account info report generated',
                data: {
                    user,
                    requestedAt: new Date(),
                    status: 'processing',
                    estimatedTime: '24 hours'
                }
            });
        } catch (error) {
            console.error('Error requesting account info:', error);
            res.status(500).json({ error: 'Failed to request account info' });
        }
    },

    // Get Account Activity
    async getAccountActivity(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            // In production, fetch from activity logs
            // For now, return basic info
            const user = await User.findById(userId);

            res.json({
                currentDevice: {
                    lastActive: user?.lastSeen,
                    online: user?.online,
                },
                recentActivity: [
                    {
                        action: 'Login',
                        timestamp: user?.lastSeen,
                        device: 'Current Device',
                    }
                ],
                stats: {
                    accountCreated: user?.createdAt,
                    lastPasswordChange: user?.updatedAt,
                }
            });
        } catch (error) {
            console.error('Error getting account activity:', error);
            res.status(500).json({ error: 'Failed to get account activity' });
        }
    },

    // Verify Account (Blue Check)
    async requestVerification(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { businessName, documents } = req.body;

            // In production, start verification process
            // For now, just log the request
            console.log(`Verification requested by ${userId}`, { businessName, documents });

            res.json({
                message: 'Verification request submitted',
                status: 'pending',
                estimatedTime: '7-10 days'
            });
        } catch (error) {
            console.error('Error requesting verification:', error);
            res.status(500).json({ error: 'Failed to request verification' });
        }
    },
};
