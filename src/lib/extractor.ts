import { chromium } from 'playwright';
import * as cheerio from 'cheerio';

const CONTENT_SELECTOR = '.epcontent, .entry-content, .reading-content';
const NEXT_CHAPTER_SELECTOR = '.bottomnav .nvs a[rel="next"]';
const TOXIC_SELECTOR = 'script, iframe, style, noscript, .kln, .bottomnav';

export function extractFromHtml(rawHtml: string, title: string, baseUrl?: string) {
  const $ = cheerio.load(rawHtml);

  // Read next-chapter link BEFORE pruning
  const nextChapterHref = $(NEXT_CHAPTER_SELECTOR).attr('href');
  let nextChapterUrl: string | null = null;
  if (nextChapterHref) {
    nextChapterUrl =
      nextChapterHref.startsWith('http')
        ? nextChapterHref
        : baseUrl
          ? new URL(nextChapterHref, baseUrl).toString()
          : nextChapterHref;
  }

  $(TOXIC_SELECTOR).remove();

  // Extract paragraphs from the content container specifically
  const cleanParagraphs: string[] = [];
  const paragraphs = $(CONTENT_SELECTOR).find('p');
  
  // Fallback to all paragraphs if specific containers aren't found
  const targetParagraphs = paragraphs.length > 0 ? paragraphs : $('p');

  targetParagraphs.each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 2) {
      cleanParagraphs.push(`<p class="mb-4 leading-relaxed">${text}</p>`);
    }
  });

  return {
    title: title.split('-')[0].trim(),
    htmlContent: cleanParagraphs.join('\n'),
    wordCount: cleanParagraphs.join(' ').split(/\s+/).length,
    nextChapterUrl,
  };
}

export async function fetchAndExtractChapter(url: string) {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-setuid-sandbox',
    ],
  });

  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    viewport: { width: 390, height: 844 },
    locale: 'en-US',
  });

  const page = await context.newPage();

  // Remove automation marker before any script runs
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });

  await page.route('**/*.{png,jpg,jpeg,gif,webp,css,woff2}', route => route.abort());

  try {
    // Load the page — Cloudflare may serve a JS challenge first ("Just a moment...")
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Wait until the title is no longer the Cloudflare challenge title,
    // giving the JS challenge up to 15s to solve and redirect
    await page.waitForFunction(
      () => !document.title.toLowerCase().includes('just a moment'),
      { timeout: 15000 },
    ).catch(() => {/* still blocked — waitForSelector below will surface the real error */});

    // Now wait for actual chapter content
    await page.waitForSelector(CONTENT_SELECTOR, { timeout: 15000 });

    const rawHtml = await page.content();
    const title = await page.title();

    return extractFromHtml(rawHtml, title, url);
  } catch (error) {
    console.error('Extraction failed for URL:', url, error);
    throw new Error('Failed to extract chapter. Cloudflare block or unexpected DOM.');
  } finally {
    await browser.close();
  }
}
