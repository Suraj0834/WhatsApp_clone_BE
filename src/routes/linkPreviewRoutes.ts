import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { LinkPreviewService } from '../services/linkPreviewService';
import { authMiddleware } from '../middleware/authMiddleware';
import logger from '../utils/logger';

const router = Router();

/**
 * Generate link preview for a URL
 * POST /api/link-preview
 */
router.post(
    '/',
    authMiddleware,
    [
        body('url').isURL().withMessage('Invalid URL'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { url } = req.body;

            const preview = await LinkPreviewService.generatePreview(url);

            if (!preview) {
                return res.status(404).json({ 
                    message: 'Could not generate preview for this URL' 
                });
            }

            res.json(preview);
        } catch (error) {
            logger.error('Error in link preview endpoint:', error);
            res.status(500).json({ message: 'Failed to generate link preview' });
        }
    }
);

/**
 * Generate link previews for text content
 * POST /api/link-preview/text
 */
router.post(
    '/text',
    authMiddleware,
    [
        body('text').isString().withMessage('Text is required'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { text } = req.body;

            const previews = await LinkPreviewService.generatePreviewsForText(text);

            res.json({ previews });
        } catch (error) {
            logger.error('Error in link preview text endpoint:', error);
            res.status(500).json({ message: 'Failed to generate link previews' });
        }
    }
);

export default router;
