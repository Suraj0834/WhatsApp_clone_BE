import { Response, NextFunction } from 'express';
import { AutoReply } from '../models/AutoReply';
import { AuthRequest } from '../middleware/authMiddleware';

export const createAutoReply = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, message, keywords, schedule } = req.body;
        const userId = req.user!.userId;

        const autoReply = await AutoReply.create({
            userId,
            name,
            message,
            keywords: keywords || [],
            active: true,
            schedule: schedule || { enabled: false, days: [] },
        });

        res.status(201).json(autoReply);
    } catch (error) {
        next(error);
    }
};

export const getAutoReplies = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;
        const { active } = req.query;

        const filter: any = { userId };

        if (active !== undefined) {
            filter.active = active === 'true';
        }

        const autoReplies = await AutoReply.find(filter).sort({ createdAt: -1 });

        res.json(autoReplies);
    } catch (error) {
        next(error);
    }
};

export const getAutoReply = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { autoReplyId } = req.params;
        const userId = req.user!.userId;

        const autoReply = await AutoReply.findOne({ _id: autoReplyId, userId });

        if (!autoReply) {
            return res.status(404).json({ message: 'Auto-reply not found' });
        }

        res.json(autoReply);
    } catch (error) {
        next(error);
    }
};

export const updateAutoReply = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { autoReplyId } = req.params;
        const userId = req.user!.userId;

        const autoReply = await AutoReply.findOne({ _id: autoReplyId, userId });

        if (!autoReply) {
            return res.status(404).json({ message: 'Auto-reply not found' });
        }

        const { name, message, keywords, active, schedule } = req.body;

        if (name) autoReply.name = name;
        if (message) autoReply.message = message;
        if (keywords) autoReply.keywords = keywords;
        if (active !== undefined) autoReply.active = active;
        if (schedule) autoReply.schedule = { ...autoReply.schedule, ...schedule };

        await autoReply.save();

        res.json(autoReply);
    } catch (error) {
        next(error);
    }
};

export const deleteAutoReply = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { autoReplyId } = req.params;
        const userId = req.user!.userId;

        const autoReply = await AutoReply.findOneAndDelete({
            _id: autoReplyId,
            userId,
        });

        if (!autoReply) {
            return res.status(404).json({ message: 'Auto-reply not found' });
        }

        res.json({ message: 'Auto-reply deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const toggleAutoReply = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { autoReplyId } = req.params;
        const userId = req.user!.userId;

        const autoReply = await AutoReply.findOne({ _id: autoReplyId, userId });

        if (!autoReply) {
            return res.status(404).json({ message: 'Auto-reply not found' });
        }

        autoReply.active = !autoReply.active;
        await autoReply.save();

        res.json(autoReply);
    } catch (error) {
        next(error);
    }
};

export const getActiveAutoReply = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { userId } = req.params;
        const { keyword } = req.query;

        const now = new Date();
        const currentDayIndex = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const currentTime = now.toTimeString().slice(0, 5);

        const filter: any = {
            userId,
            active: true,
        };

        // Find auto-replies matching keyword
        if (keyword) {
            filter.keywords = {
                $in: [new RegExp(keyword as string, 'i')],
            };
        }

        const autoReplies = await AutoReply.find(filter);

        // Filter by schedule
        const validAutoReplies = autoReplies.filter((reply) => {
            if (!reply.schedule || !reply.schedule.enabled) {
                return true;
            }

            const isDayValid = reply.schedule.days.includes(currentDayIndex);
            const isTimeValid =
                currentTime >= reply.schedule.startTime &&
                currentTime <= reply.schedule.endTime;

            return isDayValid && isTimeValid;
        });

        if (validAutoReplies.length > 0) {
            const selectedReply = validAutoReplies[0];
            selectedReply.usageCount += 1;
            await selectedReply.save();

            res.json(selectedReply);
        } else {
            res.json(null);
        }
    } catch (error) {
        next(error);
    }
};
