import { Response, NextFunction } from 'express';
import { Community } from '../models/Community';
import { Conversation } from '../models/Conversation';
import { AuthRequest } from '../middleware/authMiddleware';
import mongoose from 'mongoose';

export const createCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, description, icon } = req.body;
        const userId = req.user!.userId;

        const community = await Community.create({
            name,
            description,
            icon: icon || '🏘️',
            creatorId: new mongoose.Types.ObjectId(userId),
            adminIds: [new mongoose.Types.ObjectId(userId)],
            memberIds: [new mongoose.Types.ObjectId(userId)],
            groupIds: [],
        });

        res.status(201).json(community);
    } catch (error) {
        next(error);
    }
};

export const getCommunities = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;

        const communities = await Community.find({
            $or: [{ memberIds: userId }, { adminIds: userId }],
        })
            .populate('groupIds', 'title avatarUrl members')
            .sort({ updatedAt: -1 });

        res.json(communities);
    } catch (error) {
        next(error);
    }
};

export const getCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId } = req.params;
        const userId = req.user!.userId;

        const community = await Community.findOne({
            _id: communityId,
            memberIds: userId,
        })
            .populate('groupIds', 'title avatarUrl members lastMessage')
            .populate('adminIds', 'name avatarUrl')
            .populate('memberIds', 'name avatarUrl online lastSeen');

        if (!community) {
            return res.status(404).json({ message: 'Community not found' });
        }

        res.json(community);
    } catch (error) {
        next(error);
    }
};

export const updateCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId } = req.params;
        const { name, description, icon, settings } = req.body;
        const userId = req.user!.userId;

        const community = await Community.findOne({
            _id: communityId,
            adminIds: userId,
        });

        if (!community) {
            return res.status(404).json({ message: 'Community not found or unauthorized' });
        }

        if (name) community.name = name;
        if (description !== undefined) community.description = description;
        if (icon) community.icon = icon;
        if (settings) community.settings = { ...community.settings, ...settings };

        await community.save();

        res.json(community);
    } catch (error) {
        next(error);
    }
};

export const addMembersToCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId } = req.params;
        const { memberIds } = req.body;
        const userId = req.user!.userId;

        const community = await Community.findOne({
            _id: communityId,
            adminIds: userId,
        });

        if (!community) {
            return res.status(404).json({ message: 'Community not found or unauthorized' });
        }

        community.memberIds = [...new Set([...community.memberIds, ...memberIds])];
        await community.save();

        res.json(community);
    } catch (error) {
        next(error);
    }
};

export const removeMemberFromCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId, memberId } = req.params;
        const userId = req.user!.userId;

        const community = await Community.findOne({
            _id: communityId,
            adminIds: userId,
        });

        if (!community) {
            return res.status(404).json({ message: 'Community not found or unauthorized' });
        }

        community.memberIds = community.memberIds.filter(
            (id) => id.toString() !== memberId
        );
        await community.save();

        res.json(community);
    } catch (error) {
        next(error);
    }
};

export const addGroupToCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId } = req.params;
        const { groupId } = req.body;
        const userId = req.user!.userId;

        const community = await Community.findOne({
            _id: communityId,
            adminIds: userId,
        });

        if (!community) {
            return res.status(404).json({ message: 'Community not found or unauthorized' });
        }

        const group = await Conversation.findById(groupId);
        if (!group || group.type !== 'group') {
            return res.status(404).json({ message: 'Group not found' });
        }

        group.communityId = community._id;
        await group.save();

        if (!community.groupIds.includes(groupId)) {
            community.groupIds.push(groupId);
            await community.save();
        }

        res.json(community);
    } catch (error) {
        next(error);
    }
};

export const removeGroupFromCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId, groupId } = req.params;
        const userId = req.user!.userId;

        const community = await Community.findOne({
            _id: communityId,
            adminIds: userId,
        });

        if (!community) {
            return res.status(404).json({ message: 'Community not found or unauthorized' });
        }

        community.groupIds = community.groupIds.filter(
            (id) => id.toString() !== groupId
        );
        await community.save();

        const group = await Conversation.findById(groupId);
        if (group) {
            group.communityId = undefined;
            await group.save();
        }

        res.json(community);
    } catch (error) {
        next(error);
    }
};

export const leaveCommunity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { communityId } = req.params;
        const userId = req.user!.userId;

        const community = await Community.findById(communityId);

        if (!community) {
            return res.status(404).json({ message: 'Community not found' });
        }

        community.memberIds = community.memberIds.filter(
            (id) => id.toString() !== userId.toString()
        );
        community.adminIds = community.adminIds.filter(
            (id) => id.toString() !== userId.toString()
        );

        await community.save();

        res.json({ message: 'Left community successfully' });
    } catch (error) {
        next(error);
    }
};
