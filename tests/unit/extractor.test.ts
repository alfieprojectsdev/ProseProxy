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

    expect(result.htmlContent).not.toContain('Ad script');
    expect(result.htmlContent).not.toContain('kln');
    expect(result.htmlContent).not.toContain('ads.com');
    expect(result.htmlContent).not.toContain('bottomnav');

    expect(result.wordCount).toBeGreaterThan(0);
  });

  it('extracts next chapter URL from jobnib real DOM (sibling bottomnav)', () => {
    // jobnib uses class="epcontent entry-content" on a single div;
    // .bottomnav is a sibling at the same depth, not nested inside the content.
    const fixturePath = path.join(__dirname, '../../src/__fixtures__/jobnib-chapter-1.html');
    const rawHtml = fs.readFileSync(fixturePath, 'utf8');
    const title = 'Revenge, served in a black dress – Chapter 1 - Jobnib';
    const baseUrl = 'https://jobnib.com/book/revenge-served-in-a-black-dress-chapter-1';

    const result = extractFromHtml(rawHtml, title, baseUrl);

    expect(result.title).toBe('Revenge, served in a black dress – Chapter 1');
    expect(result.nextChapterUrl).toBe('https://jobnib.com/book/revenge-served-in-a-black-dress-chapter-2');
    expect(result.htmlContent).not.toContain('kln');
    expect(result.htmlContent).not.toContain('bottomnav');
    expect(result.wordCount).toBeGreaterThan(100);

    // Comment section <p> tags must not bleed into the content
    expect(result.htmlContent).not.toContain('Your email address will not be published');
  });
});
