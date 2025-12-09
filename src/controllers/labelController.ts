import { Response, NextFunction } from 'express';
import { Label } from '../models/Label';
import { AuthRequest } from '../middleware/authMiddleware';

export const createLabel = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, color } = req.body;
        const userId = req.user!.userId;

        const label = await Label.create({
            userId,
            name,
            color: color || '#2196F3',
            conversationIds: [],
        });

        res.status(201).json(label);
    } catch (error) {
        next(error);
    }
};

export const getLabels = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;

        const labels = await Label.find({ userId }).sort({ createdAt: -1 });

        res.json(labels);
    } catch (error) {
        next(error);
    }
};

export const updateLabel = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { labelId } = req.params;
        const { name, color } = req.body;
        const userId = req.user!.userId;

        const label = await Label.findOneAndUpdate(
            { _id: labelId, userId },
            { name, color },
            { new: true }
        );

        if (!label) {
            return res.status(404).json({ message: 'Label not found' });
        }

        res.json(label);
    } catch (error) {
        next(error);
    }
};

export const deleteLabel = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { labelId } = req.params;
        const userId = req.user!.userId;

        const label = await Label.findOneAndDelete({ _id: labelId, userId });

        if (!label) {
            return res.status(404).json({ message: 'Label not found' });
        }

        res.json({ message: 'Label deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const addConversationToLabel = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { labelId } = req.params;
        const { conversationId } = req.body;
        const userId = req.user!.userId;

        const label = await Label.findOneAndUpdate(
            { _id: labelId, userId },
            { $addToSet: { conversationIds: conversationId } },
            { new: true }
        );

        if (!label) {
            return res.status(404).json({ message: 'Label not found' });
        }

        res.json(label);
    } catch (error) {
        next(error);
    }
};

export const removeConversationFromLabel = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { labelId, conversationId } = req.params;
        const userId = req.user!.userId;

        const label = await Label.findOneAndUpdate(
            { _id: labelId, userId },
            { $pull: { conversationIds: conversationId } },
            { new: true }
        );

        if (!label) {
            return res.status(404).json({ message: 'Label not found' });
        }

        res.json(label);
    } catch (error) {
        next(error);
    }
};
