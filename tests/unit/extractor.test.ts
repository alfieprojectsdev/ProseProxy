/**
 * @jest-environment node
 */
import { extractFromHtml } from '../../src/lib/extractor';
import fs from 'fs';
import path from 'path';

describe('Extractor Unit Tests', () => {
  it('correctly prunes toxic nodes and extracts clean content', () => {
    const fixturePath = path.join(__dirname, '../__fixtures__/madara-chapter.html');
    const rawHtml = fs.readFileSync(fixturePath, 'utf8');
    const title = 'Chapter 101: The Beginning - ProseProxy Manga';

    const result = extractFromHtml(rawHtml, title);

    expect(result.title).toBe('Chapter 101: The Beginning');
    expect(result.htmlContent).toContain('<p class="mb-4 leading-relaxed">First paragraph of the story.</p>');
    expect(result.htmlContent).toContain('<p class="mb-4 leading-relaxed">Second paragraph after an ad.</p>');
    expect(result.htmlContent).toContain('<p class="mb-4 leading-relaxed">Third paragraph with hidden stuff.</p>');
    
    // Ensure toxic nodes are gone
    expect(result.htmlContent).not.toContain('Ad script');
    expect(result.htmlContent).not.toContain('kln');
    expect(result.htmlContent).not.toContain('ads.com');
    expect(result.htmlContent).not.toContain('bottomnav');
    
    expect(result.wordCount).toBeGreaterThan(0);
  });
});
