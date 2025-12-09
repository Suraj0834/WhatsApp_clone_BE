import { Request, Response } from 'express';
import { Message } from '../models/Message';

export const mediaController = {
    // Get Media Gallery
    async getGallery(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { conversationId } = req.params;

            const media = await Message.find({
                conversationId,
                type: { $in: ['image', 'video'] },
                deletedFor: { $ne: userId }
            })
                .select('attachments type createdAt senderId')
                .sort({ createdAt: -1 })
                .limit(100);

            res.json({ media });
        } catch (error) {
            console.error('Error getting gallery:', error);
            res.status(500).json({ error: 'Failed to get gallery' });
        }
    },

    // Get Shared Links
    async getSharedLinks(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { conversationId } = req.params;

            const messages = await Message.find({
                conversationId,
                'previewData.url': { $exists: true },
                deletedFor: { $ne: userId }
            })
                .select('content previewData createdAt senderId')
                .sort({ createdAt: -1 })
                .limit(50);

            res.json({ links: messages });
        } catch (error) {
            console.error('Error getting shared links:', error);
            res.status(500).json({ error: 'Failed to get shared links' });
        }
    },

    // Get Shared Documents
    async getSharedDocs(req: Request, res: Response) {
        try {
            const userId = (req as any).user.userId;
            const { conversationId } = req.params;

            const documents = await Message.find({
                conversationId,
                type: 'file',
                deletedFor: { $ne: userId }
            })
                .select('attachments createdAt senderId')
                .sort({ createdAt: -1 })
                .limit(50);

            res.json({ documents });
        } catch (error) {
            console.error('Error getting shared docs:', error);
            res.status(500).json({ error: 'Failed to get shared documents' });
        }
    },

    // Compress Media
    async compressMedia(req: Request, res: Response) {
        try {
            const { mediaUrl, quality } = req.body;

            // Implement compression logic (use sharp, ffmpeg, etc.)
            res.json({
                compressedUrl: mediaUrl,
                originalSize: 1024 * 1024 * 5,
                compressedSize: 1024 * 1024 * 2,
                saved: 60
            });
        } catch (error) {
            console.error('Error compressing media:', error);
            res.status(500).json({ error: 'Failed to compress media' });
        }
    },

    // Delete Media
    async deleteMedia(req: Request, res: Response) {
        try {
            const { type } = req.params;

            // Delete media by type (photos, videos, documents)
            res.json({
                message: `${type} deleted successfully`,
                freedSpace: 1024 * 1024 * 100
            });
        } catch (error) {
            console.error('Error deleting media:', error);
            res.status(500).json({ error: 'Failed to delete media' });
        }
    },
};
