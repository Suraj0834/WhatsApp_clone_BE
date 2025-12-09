import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { config } from '../config/env';
import logger from '../utils/logger';

const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);
const mkdir = promisify(fs.mkdir);

export class LocalStorageService {
    private uploadDir: string;
    private staticUrl: string;

    constructor() {
        this.uploadDir = path.join(process.cwd(), config.storage.uploadDir);
        this.staticUrl = config.storage.staticUrl;
        this.ensureUploadDirExists();
    }

    private async ensureUploadDirExists() {
        try {
            if (!fs.existsSync(this.uploadDir)) {
                await mkdir(this.uploadDir, { recursive: true });
                logger.info(`Created upload directory: ${this.uploadDir}`);
            }

            const subdirs = ['images', 'videos', 'audio', 'files'];
            for (const subdir of subdirs) {
                const subdirPath = path.join(this.uploadDir, subdir);
                if (!fs.existsSync(subdirPath)) {
                    await mkdir(subdirPath, { recursive: true });
                }
            }
        } catch (error) {
            logger.error('Error creating upload directories:', error);
        }
    }

    async uploadFile(
        file: Buffer,
        filename: string,
        mimeType: string
    ): Promise<{ url: string; path: string }> {
        try {
            const category = this.getCategoryFromMimeType(mimeType);
            const uniqueFilename = `${Date.now()}-${filename}`;
            const filePath = path.join(this.uploadDir, category, uniqueFilename);

            await writeFile(filePath, file);

            const url = `${this.staticUrl}/${category}/${uniqueFilename}`;

            logger.info(`File uploaded: ${url}`);

            return {
                url,
                path: filePath,
            };
        } catch (error) {
            logger.error('Error uploading file:', error);
            throw new Error('File upload failed');
        }
    }

    async deleteFile(filePath: string): Promise<void> {
        try {
            if (fs.existsSync(filePath)) {
                await unlink(filePath);
                logger.info(`File deleted: ${filePath}`);
            }
        } catch (error) {
            logger.error('Error deleting file:', error);
            throw new Error('File deletion failed');
        }
    }

    private getCategoryFromMimeType(mimeType: string): string {
        if (mimeType.startsWith('image/')) return 'images';
        if (mimeType.startsWith('video/')) return 'videos';
        if (mimeType.startsWith('audio/')) return 'audio';
        return 'files';
    }

    getFileUrl(category: string, filename: string): string {
        return `${this.staticUrl}/${category}/${filename}`;
    }
}

export const storageService = new LocalStorageService();
