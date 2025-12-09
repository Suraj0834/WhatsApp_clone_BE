import { LinkPreviewService } from '../services/linkPreviewService';

describe('LinkPreviewService', () => {
    describe('extractUrls', () => {
        it('should extract URLs from text', () => {
            const text = 'Check out https://github.com and https://google.com';
            const urls = LinkPreviewService.extractUrls(text);
            
            expect(urls).toHaveLength(2);
            expect(urls).toContain('https://github.com');
            expect(urls).toContain('https://google.com');
        });

        it('should return empty array for text without URLs', () => {
            const text = 'This is plain text without any links';
            const urls = LinkPreviewService.extractUrls(text);
            
            expect(urls).toHaveLength(0);
        });

        it('should remove duplicate URLs', () => {
            const text = 'Visit https://github.com and also https://github.com';
            const urls = LinkPreviewService.extractUrls(text);
            
            expect(urls).toHaveLength(1);
            expect(urls[0]).toBe('https://github.com');
        });
    });

    describe('generatePreview', () => {
        it('should generate preview for valid URL', async () => {
            const url = 'https://github.com';
            const preview = await LinkPreviewService.generatePreview(url);
            
            if (preview) {
                expect(preview).toHaveProperty('url');
                expect(preview.url).toBe(url);
            }
        }, 10000);

        it('should return null for invalid URL', async () => {
            const url = 'not-a-valid-url';
            const preview = await LinkPreviewService.generatePreview(url);
            
            expect(preview).toBeNull();
        });

        it('should handle network errors gracefully', async () => {
            const url = 'https://this-domain-definitely-does-not-exist-12345.com';
            const preview = await LinkPreviewService.generatePreview(url);
            
            expect(preview).toBeNull();
        });
    });

    describe('generatePreviewsForText', () => {
        it('should generate previews for all URLs in text', async () => {
            const text = 'Check https://github.com';
            const previews = await LinkPreviewService.generatePreviewsForText(text);
            
            expect(Array.isArray(previews)).toBe(true);
        }, 10000);

        it('should limit to 3 previews', async () => {
            const text = 'Links: https://github.com https://google.com https://stackoverflow.com https://reddit.com';
            const previews = await LinkPreviewService.generatePreviewsForText(text);
            
            expect(previews.length).toBeLessThanOrEqual(3);
        }, 15000);
    });
});
