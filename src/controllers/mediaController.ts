import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { storageService } from '../services/storageService';
import { config } from '../config/env';
import logger from '../utils/logger';

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: config.upload.maxFileSize,
    },
    fileFilter: (_req, file, cb) => {
        const allowedMimes = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'video/mp4',
            'video/quicktime',
            'audio/mpeg',
            'audio/wav',
            'audio/ogg',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ];

        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    },
});

export const uploadMiddleware = upload.single('file');

export const mediaController = {
    async uploadFile(req: Request, res: Response, next: NextFunction) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'No file provided' });
            }

            const { buffer, originalname, mimetype, size } = req.file;

            const result = await storageService.uploadFile(buffer, originalname, mimetype);

            logger.info(`File uploaded by user: ${(req as any).user?.userId}`);

            res.json({
                url: result.url,
                mimeType: mimetype,
                size,
                filename: originalname,
            });
        } catch (error) {
            next(error);
        }
    },
};
