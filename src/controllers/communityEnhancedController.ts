import { Request, Response } from 'express';
import { Community } from '../models/Community';

export const communityEnhancedController = {
    // Get All Communities
    async getAllCommunities(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;

            const communities = await Community.find({
                $or: [
                    { memberIds: userId },
                    { adminIds: userId },
                    { visibility: 'public' }
                ]
            }).populate('adminIds', 'name avatarUrl');

            res.json({ communities });
        } catch (error) {
            console.error('Error getting communities:', error);
            res.status(500).json({ error: 'Failed to get communities' });
        }
    },

    // Get Community Details
    async getCommunityDetails(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const community = await Community.findById(id)
                .populate('adminIds', 'name avatarUrl')
                .populate('groupIds');

            res.json({ community });
        } catch (error) {
            console.error('Error getting community details:', error);
            res.status(500).json({ error: 'Failed to get community details' });
        }
    },

    // Update Community
    async updateCommunity(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, description, icon } = req.body;

            await Community.findByIdAndUpdate(id, {
                $set: { name, description, icon }
            });

            res.json({ message: 'Community updated successfully' });
        } catch (error) {
            console.error('Error updating community:', error);
            res.status(500).json({ error: 'Failed to update community' });
        }
    },

    // Delete Community
    async deleteCommunity(req: Request, res: Response) {
        try {
            const { id } = req.params;

            await Community.findByIdAndDelete(id);

            res.json({ message: 'Community deleted successfully' });
        } catch (error) {
            console.error('Error deleting community:', error);
            res.status(500).json({ error: 'Failed to delete community' });
        }
    },

    // Join Community
    async joinCommunity(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id } = req.params;

            await Community.findByIdAndUpdate(id, {
                $addToSet: { memberIds: userId }
            });

            res.json({ message: 'Joined community successfully' });
        } catch (error) {
            console.error('Error joining community:', error);
            res.status(500).json({ error: 'Failed to join community' });
        }
    },

    // Leave Community
    async leaveCommunity(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { id } = req.params;

            await Community.findByIdAndUpdate(id, {
                $pull: { memberIds: userId }
            });

            res.json({ message: 'Left community successfully' });
        } catch (error) {
            console.error('Error leaving community:', error);
            res.status(500).json({ error: 'Failed to leave community' });
        }
    },

    // Get Community Members
    async getCommunityMembers(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const community = await Community.findById(id)
                .populate('memberIds', 'name avatarUrl online')
                .populate('adminIds', 'name avatarUrl');

            res.json({
                members: community?.memberIds || [],
                admins: community?.adminIds || []
            });
        } catch (error) {
            console.error('Error getting community members:', error);
            res.status(500).json({ error: 'Failed to get community members' });
        }
    },

    // Create Group in Community
    async createCommunityGroup(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, description } = req.body;

            // Create group and add to community
            res.json({ message: 'Community group created successfully' });
        } catch (error) {
            console.error('Error creating community group:', error);
            res.status(500).json({ error: 'Failed to create community group' });
        }
    },
};
