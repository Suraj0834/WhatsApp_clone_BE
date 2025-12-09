import axios from 'axios';
import * as cheerio from 'cheerio';
import logger from '../utils/logger';

interface LinkPreview {
    title?: string;
    description?: string;
    image?: string;
    url: string;
}

export class LinkPreviewService {
    private static readonly URL_REGEX = /(https?:\/\/[^\s]+)/g;
    private static readonly TIMEOUT = 5000;
    private static readonly MAX_REDIRECTS = 5;

    /**
     * Extract URLs from text content
     */
    static extractUrls(text: string): string[] {
        const matches = text.match(this.URL_REGEX);
        return matches ? [...new Set(matches)] : [];
    }

    /**
     * Generate link preview for a URL
     */
    static async generatePreview(url: string): Promise<LinkPreview | null> {
        try {
            // Validate URL
            new URL(url);

            // Fetch the page
            const response = await axios.get(url, {
                timeout: this.TIMEOUT,
                maxRedirects: this.MAX_REDIRECTS,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; WhatsAppClone/1.0; +http://whatsappclone.com)',
                },
                validateStatus: (status) => status < 400,
            });

            const html = response.data;
            const $ = cheerio.load(html);

            // Extract metadata
            const responseUrl = response.request.res.responseUrl || url;
            const preview: LinkPreview = {
                url: responseUrl.replace(/\/$/, ''), // Remove trailing slash
                title: this.extractTitle($),
                description: this.extractDescription($),
                image: this.extractImage($, url),
            };

            // Return null if we couldn't extract any useful data
            if (!preview.title && !preview.description && !preview.image) {
                return null;
            }

            return preview;
        } catch (error) {
            logger.error('Error generating link preview:', error);
            return null;
        }
    }

    /**
     * Extract title from HTML
     */
    private static extractTitle($: cheerio.CheerioAPI): string | undefined {
        // Try Open Graph title
        let title = $('meta[property="og:title"]').attr('content');
        
        // Try Twitter title
        if (!title) {
            title = $('meta[name="twitter:title"]').attr('content');
        }
        
        // Try regular title tag
        if (!title) {
            title = $('title').text();
        }

        return title ? title.trim().substring(0, 200) : undefined;
    }

    /**
     * Extract description from HTML
     */
    private static extractDescription($: cheerio.CheerioAPI): string | undefined {
        // Try Open Graph description
        let description = $('meta[property="og:description"]').attr('content');
        
        // Try Twitter description
        if (!description) {
            description = $('meta[name="twitter:description"]').attr('content');
        }
        
        // Try meta description
        if (!description) {
            description = $('meta[name="description"]').attr('content');
        }

        return description ? description.trim().substring(0, 300) : undefined;
    }

    /**
     * Extract image from HTML
     */
    private static extractImage($: cheerio.CheerioAPI, baseUrl: string): string | undefined {
        // Try Open Graph image
        let image = $('meta[property="og:image"]').attr('content');
        
        // Try Twitter image
        if (!image) {
            image = $('meta[name="twitter:image"]').attr('content');
        }
        
        // Try to find first reasonable image
        if (!image) {
            const imgTag = $('img').first();
            image = imgTag.attr('src');
        }

        // Convert relative URLs to absolute
        if (image && !image.startsWith('http')) {
            try {
                const base = new URL(baseUrl);
                image = new URL(image, base.origin).toString();
            } catch {
                return undefined;
            }
        }

        return image;
    }

    /**
     * Generate previews for all URLs in text
     */
    static async generatePreviewsForText(text: string): Promise<LinkPreview[]> {
        const urls = this.extractUrls(text);
        
        if (urls.length === 0) {
            return [];
        }

        // Generate previews for all URLs (limit to first 3)
        const previewPromises = urls.slice(0, 3).map((url) => 
            this.generatePreview(url)
        );

        const previews = await Promise.all(previewPromises);
        
        // Filter out null results
        return previews.filter((preview): preview is LinkPreview => preview !== null);
    }
}
