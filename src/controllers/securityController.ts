import { Request, Response } from 'express';
import { User } from '../models/User';
import bcrypt from 'bcryptjs';

export const securityController = {
    // Enable App Lock
    async enableAppLock(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { pin } = req.body;

            const hashedPin = await bcrypt.hash(pin, 10);

            await User.findByIdAndUpdate(userId, {
                $set: {
                    'settings.security.screenLock': true,
                    'settings.security.lockPin': hashedPin
                }
            });

            res.json({ message: 'App lock enabled successfully' });
        } catch (error) {
            console.error('Error enabling app lock:', error);
            res.status(500).json({ error: 'Failed to enable app lock' });
        }
    },

    // Change Lock PIN
    async changeLockPin(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { oldPin, newPin } = req.body;

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            const lockPin = (user.settings?.security as any)?.lockPin;
            if (lockPin) {
                const validPin = await bcrypt.compare(oldPin, lockPin);
                if (!validPin) {
                    return res.status(401).json({ error: 'Invalid PIN' });
                }
            }

            const hashedPin = await bcrypt.hash(newPin, 10);

            await User.findByIdAndUpdate(userId, {
                $set: { 'settings.security.lockPin': hashedPin }
            });

            res.json({ message: 'PIN changed successfully' });
        } catch (error) {
            console.error('Error changing PIN:', error);
            res.status(500).json({ error: 'Failed to change PIN' });
        }
    },

    // Enable Biometric Auth
    async enableBiometric(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            await User.findByIdAndUpdate(userId, {
                $set: { 'settings.security.fingerprintLock': true }
            });

            res.json({ message: 'Biometric authentication enabled successfully' });
        } catch (error) {
            console.error('Error enabling biometric:', error);
            res.status(500).json({ error: 'Failed to enable biometric authentication' });
        }
    },

    // Disable Biometric Auth
    async disableBiometric(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            await User.findByIdAndUpdate(userId, {
                $set: { 'settings.security.fingerprintLock': false }
            });

            res.json({ message: 'Biometric authentication disabled successfully' });
        } catch (error) {
            console.error('Error disabling biometric:', error);
            res.status(500).json({ error: 'Failed to disable biometric authentication' });
        }
    },

    // Get Security Notifications
    async getSecurityNotifications(req: Request, res: Response) {
        try {
            // @ts-ignore - Variable for future implementation
            const userId = (req as any).user.userId;

            // Mock security notifications
            res.json({
                notifications: [
                    {
                        id: '1',
                        type: 'new_device',
                        message: 'New device logged in',
                        timestamp: new Date(),
                        read: false,
                    }
                ],
            });
        } catch (error) {
            console.error('Error getting security notifications:', error);
            res.status(500).json({ error: 'Failed to get security notifications' });
        }
    },

    // Enable Two-Step Verification
    async enableTwoStep(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { pin, email } = req.body;

            const hashedPin = await bcrypt.hash(pin, 10);

            await User.findByIdAndUpdate(userId, {
                $set: {
                    'twoStepVerification.enabled': true,
                    'twoStepVerification.pin': hashedPin,
                    'twoStepVerification.email': email,
                }
            });

            res.json({ message: 'Two-step verification enabled successfully' });
        } catch (error) {
            console.error('Error enabling two-step:', error);
            res.status(500).json({ error: 'Failed to enable two-step verification' });
        }
    },

    // Change Two-Step PIN
    async changeTwoStepPin(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { oldPin, newPin } = req.body;

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            if (user.twoStepVerification?.pin) {
                const validPin = await bcrypt.compare(oldPin, user.twoStepVerification.pin);
                if (!validPin) {
                    return res.status(401).json({ error: 'Invalid PIN' });
                }
            }

            const hashedPin = await bcrypt.hash(newPin, 10);

            await User.findByIdAndUpdate(userId, {
                $set: { 'twoStepVerification.pin': hashedPin }
            });

            res.json({ message: 'Two-step PIN changed successfully' });
        } catch (error) {
            console.error('Error changing two-step PIN:', error);
            res.status(500).json({ error: 'Failed to change two-step PIN' });
        }
    },

    // Disable Two-Step Verification
    async disableTwoStep(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            await User.findByIdAndUpdate(userId, {
                $set: {
                    'twoStepVerification.enabled': false,
                    'twoStepVerification.pin': null,
                }
            });

            res.json({ message: 'Two-step verification disabled successfully' });
        } catch (error) {
            console.error('Error disabling two-step:', error);
            res.status(500).json({ error: 'Failed to disable two-step verification' });
        }
    },
};
