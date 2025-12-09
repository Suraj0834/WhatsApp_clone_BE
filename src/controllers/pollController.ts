import { Response, NextFunction } from 'express';
import { Poll } from '../models/Poll';
import { AuthRequest } from '../middleware/authMiddleware';
import mongoose from 'mongoose';

export const createPoll = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { conversationId, messageId, question, options, allowMultipleAnswers } =
            req.body;
        const userId = req.user!.userId;

        const poll = await Poll.create({
            conversationId,
            messageId,
            creatorId: userId,
            question,
            options: options.map((opt: string, index: number) => ({
                id: `opt_${index + 1}`,
                text: opt,
                votes: [],
            })),
            allowMultipleAnswers: allowMultipleAnswers || false,
        });

        res.status(201).json(poll);
    } catch (error) {
        next(error);
    }
};

export const getPoll = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { pollId } = req.params;

        const poll = await Poll.findById(pollId)
            .populate('creatorId', 'name avatarUrl')
            .populate('options.votes', 'name avatarUrl');

        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' });
        }

        res.json(poll);
    } catch (error) {
        next(error);
    }
};

export const votePoll = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { pollId } = req.params;
        const { optionIds } = req.body;
        const userId = req.user!.userId;

        const poll = await Poll.findById(pollId);

        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' });
        }

        // Remove previous votes if single answer
        if (!poll.allowMultipleAnswers) {
            poll.options.forEach((option) => {
                option.votes = option.votes.filter(
                    (voteId) => voteId.toString() !== userId.toString()
                );
            });
        }

        // Add new votes
        optionIds.forEach((optionId: string) => {
            const option = poll.options.find((opt) => opt.id === optionId);
            if (option && !option.votes.some((id) => id.toString() === userId.toString())) {
                option.votes.push(new mongoose.Types.ObjectId(userId));
            }
        });

        await poll.save();

        const populatedPoll = await Poll.findById(pollId)
            .populate('creatorId', 'name avatarUrl')
            .populate('options.votes', 'name avatarUrl');

        res.json(populatedPoll);
    } catch (error) {
        next(error);
    }
};

export const unvotePoll = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { pollId } = req.params;
        const { optionId } = req.body;
        const userId = req.user!.userId;

        const poll = await Poll.findById(pollId);

        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' });
        }

        const option = poll.options.find((opt) => opt.id === optionId);
        if (option) {
            option.votes = option.votes.filter(
                (voteId) => voteId.toString() !== userId.toString()
            );
        }

        await poll.save();

        const populatedPoll = await Poll.findById(pollId)
            .populate('creatorId', 'name avatarUrl')
            .populate('options.votes', 'name avatarUrl');

        res.json(populatedPoll);
    } catch (error) {
        next(error);
    }
};

export const getConversationPolls = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const { conversationId } = req.params;

        const polls = await Poll.find({ conversationId })
            .sort({ createdAt: -1 })
            .populate('creatorId', 'name avatarUrl');

        res.json(polls);
    } catch (error) {
        next(error);
    }
};
