import { Request, Response } from 'express';
import { Conversation } from '../models/Conversation';

export const groupController = {
    // Create Group
    async createGroup(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { name, description, participants, iconUrl } = req.body;

            const group = await Conversation.create({
                type: 'group',
                title: name,
                description,
                avatarUrl: iconUrl,
                members: [...participants, userId],
                adminIds: [userId],
            });

            res.status(201).json({ group });
        } catch (error) {
            console.error('Error creating group:', error);
            res.status(500).json({ error: 'Failed to create group' });
        }
    },

    // Add Participants
    async addParticipants(req: Request, res: Response) {
        try {
            const { id: groupId } = req.params;
            const { userIds } = req.body;

            await Conversation.findByIdAndUpdate(groupId, {
                $addToSet: { members: { $each: userIds } }
            });

            res.json({ message: 'Participants added successfully' });
        } catch (error) {
            console.error('Error adding participants:', error);
            res.status(500).json({ error: 'Failed to add participants' });
        }
    },

    // Remove Participant
    async removeParticipant(req: Request, res: Response) {
        try {
            const { id: groupId, userId } = req.params;

            await Conversation.findByIdAndUpdate(groupId, {
                $pull: { members: userId, adminIds: userId }
            });

            res.json({ message: 'Participant removed successfully' });
        } catch (error) {
            console.error('Error removing participant:', error);
            res.status(500).json({ error: 'Failed to remove participant' });
        }
    },

    // Update Group Info
    async updateGroupInfo(req: Request, res: Response) {
        try {
            const { id: groupId } = req.params;
            const { name, description, iconUrl } = req.body;

            await Conversation.findByIdAndUpdate(groupId, {
                $set: {
                    title: name,
                    description,
                    avatarUrl: iconUrl
                }
            });

            res.json({ message: 'Group info updated successfully' });
        } catch (error) {
            console.error('Error updating group info:', error);
            res.status(500).json({ error: 'Failed to update group info' });
        }
    },

    // Make Admin
    async makeAdmin(req: Request, res: Response) {
        try {
            const { id: groupId, userId } = req.params;

            await Conversation.findByIdAndUpdate(groupId, {
                $addToSet: { adminIds: userId }
            });

            res.json({ message: 'User promoted to admin successfully' });
        } catch (error) {
            console.error('Error making admin:', error);
            res.status(500).json({ error: 'Failed to make admin' });
        }
    },

    // Remove Admin
    async removeAdmin(req: Request, res: Response) {
        try {
            const { id: groupId, userId } = req.params;

            await Conversation.findByIdAndUpdate(groupId, {
                $pull: { adminIds: userId }
            });

            res.json({ message: 'Admin removed successfully' });
        } catch (error) {
            console.error('Error removing admin:', error);
            res.status(500).json({ error: 'Failed to remove admin' });
        }
    },

    // Update Group Permissions
    async updatePermissions(req: Request, res: Response) {
        try {
            const { id: groupId } = req.params;
            const { permissions } = req.body;

            await Conversation.findByIdAndUpdate(groupId, {
                $set: { 'settings': permissions }
            });

            res.json({ message: 'Permissions updated successfully' });
        } catch (error) {
            console.error('Error updating permissions:', error);
            res.status(500).json({ error: 'Failed to update permissions' });
        }
    },

    // Generate Invite Link
    async generateInviteLink(req: Request, res: Response) {
        try {
            const { id: groupId } = req.params;

            const inviteCode = Math.random().toString(36).substring(2, 15);
            const inviteLink = `https://whatsapp.com/invite/${inviteCode}`;

            await Conversation.findByIdAndUpdate(groupId, {
                $set: {
                    'settings.inviteLink': inviteLink,
                    'settings.inviteCode': inviteCode
                }
            });

            res.json({ inviteLink, inviteCode });
        } catch (error) {
            console.error('Error generating invite link:', error);
            res.status(500).json({ error: 'Failed to generate invite link' });
        }
    },

    // Revoke Invite Link
    async revokeInviteLink(req: Request, res: Response) {
        try {
            const { id: groupId } = req.params;

            await Conversation.findByIdAndUpdate(groupId, {
                $unset: {
                    'settings.inviteLink': 1,
                    'settings.inviteCode': 1
                }
            });

            res.json({ message: 'Invite link revoked successfully' });
        } catch (error) {
            console.error('Error revoking invite link:', error);
            res.status(500).json({ error: 'Failed to revoke invite link' });
        }
    },

    // Join via Invite
    async joinViaInvite(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { inviteCode } = req.params;

            const group = await Conversation.findOne({
                'settings.inviteCode': inviteCode
            });

            if (!group) {
                return res.status(404).json({ error: 'Invalid invite link' });
            }

            await Conversation.findByIdAndUpdate(group._id, {
                $addToSet: { members: userId }
            });

            res.json({ message: 'Joined group successfully', group });
        } catch (error) {
            console.error('Error joining group:', error);
            res.status(500).json({ error: 'Failed to join group' });
        }
    },

    // Leave Group
    async leaveGroup(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id: groupId } = req.params;

            await Conversation.findByIdAndUpdate(groupId, {
                $pull: { members: userId, adminIds: userId }
            });

            res.json({ message: 'Left group successfully' });
        } catch (error) {
            console.error('Error leaving group:', error);
            res.status(500).json({ error: 'Failed to leave group' });
        }
    },
};
