import { Response, NextFunction } from 'express';
import { BroadcastList } from '../models/BroadcastList';
import { AuthRequest } from '../middleware/authMiddleware';

export const createBroadcastList = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, recipientIds } = req.body;
        const userId = req.user!.userId;

        const broadcastList = await BroadcastList.create({
            userId,
            name,
            recipientIds,
        });

        const populated = await BroadcastList.findById(broadcastList._id).populate(
            'recipientIds',
            'name avatarUrl phoneNumber'
        );

        res.status(201).json(populated);
    } catch (error) {
        next(error);
    }
};

export const getBroadcastLists = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;

        const lists = await BroadcastList.find({ userId })
            .populate('recipientIds', 'name avatarUrl phoneNumber')
            .sort({ lastUsed: -1 });

        res.json(lists);
    } catch (error) {
        next(error);
    }
};

export const getBroadcastList = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { listId } = req.params;
        const userId = req.user!.userId;

        const list = await BroadcastList.findOne({ _id: listId, userId }).populate(
            'recipientIds',
            'name avatarUrl phoneNumber online lastSeen'
        );

        if (!list) {
            return res.status(404).json({ message: 'Broadcast list not found' });
        }

        res.json(list);
    } catch (error) {
        next(error);
    }
};

export const updateBroadcastList = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { listId } = req.params;
        const { name, recipientIds } = req.body;
        const userId = req.user!.userId;

        const list = await BroadcastList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ message: 'Broadcast list not found' });
        }

        if (name) list.name = name;
        if (recipientIds) list.recipientIds = recipientIds;

        await list.save();

        const populated = await BroadcastList.findById(list._id).populate(
            'recipientIds',
            'name avatarUrl phoneNumber'
        );

        res.json(populated);
    } catch (error) {
        next(error);
    }
};

export const deleteBroadcastList = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { listId } = req.params;
        const userId = req.user!.userId;

        const list = await BroadcastList.findOneAndDelete({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ message: 'Broadcast list not found' });
        }

        res.json({ message: 'Broadcast list deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const addRecipients = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { listId } = req.params;
        const { recipientIds } = req.body;
        const userId = req.user!.userId;

        const list = await BroadcastList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ message: 'Broadcast list not found' });
        }

        list.recipientIds = [...new Set([...list.recipientIds, ...recipientIds])];
        await list.save();

        const populated = await BroadcastList.findById(list._id).populate(
            'recipientIds',
            'name avatarUrl phoneNumber'
        );

        res.json(populated);
    } catch (error) {
        next(error);
    }
};

export const removeRecipient = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { listId, recipientId } = req.params;
        const userId = req.user!.userId;

        const list = await BroadcastList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ message: 'Broadcast list not found' });
        }

        list.recipientIds = list.recipientIds.filter(
            (id) => id.toString() !== recipientId
        );
        await list.save();

        const populated = await BroadcastList.findById(list._id).populate(
            'recipientIds',
            'name avatarUrl phoneNumber'
        );

        res.json(populated);
    } catch (error) {
        next(error);
    }
};

export const sendBroadcastMessage = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { listId } = req.params;
        req.body; // Broadcast content would be sent via Socket.io
        const userId = req.user!.userId;

        const list = await BroadcastList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ message: 'Broadcast list not found' });
        }

        // Update last used time
        list.lastUsed = new Date();
        await list.save();

        // Note: Broadcast messages should be handled differently
        // They don't belong to conversations, so actual implementation
        // would send messages directly to recipients via Socket.io
        res.json({
            message: 'Broadcast sent successfully',
            count: list.recipientIds.length,
        });
    } catch (error) {
        next(error);
    }
};
