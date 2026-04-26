import { chromium } from 'playwright';
import * as cheerio from 'cheerio';

export async function fetchAndExtractChapter(url: string) {
  // 1. Launch Playwright to bypass Cloudflare
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // Block heavy assets to speed up execution
  await page.route('**/*.{png,jpg,jpeg,gif,webp,css,woff2}', route => route.abort());

  try {
    // 2. Navigate and wait for the specific Syndicate container
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.epcontent, .entry-content, .reading-content', { timeout: 10000 });

    // 3. Grab the raw HTML of that specific container
    const rawHtml = await page.innerHTML('.epcontent, .entry-content, .reading-content');
    const title = await page.title();

    // 4. Pass to Cheerio for weaponized pruning
    const $ = cheerio.load(rawHtml);
    
    // Find the Next Chapter link BEFORE pruning the navigation containers
    const nextChapterHref = $('.bottomnav .nvs a[rel="next"]').attr('href');
    
    // Ensure we have an absolute URL
    let nextChapterUrl = null;
    if (nextChapterHref) {
      nextChapterUrl = nextChapterHref.startsWith('http') 
        ? nextChapterHref 
        : new URL(nextChapterHref, url).toString();
    }

    // Nuke the ad wrappers, scripts, and navigation
    $('script, iframe, style, noscript, .kln, .bottomnav').remove();

    // Clean and format the paragraphs
    const cleanParagraphs: string[] = [];
    $('p').each((_, el) => {
      const text = $(el).text().trim();
      // Filter out ad-injection placeholders or empty paragraphs
      if (text.length > 2) {
        cleanParagraphs.push(`<p class="mb-4 leading-relaxed">${text}</p>`);
      }
    });

    return {
      title: title.split('-')[0].trim(), // Clean up "Chapter X - SiteName"
      htmlContent: cleanParagraphs.join('\n'),
      wordCount: cleanParagraphs.join(' ').split(/\s+/).length,
      nextChapterUrl
    };

  } catch (error) {
    console.error('Extraction failed for URL:', url, error);
    throw new Error('Failed to extract chapter. Cloudflare block or unexpected DOM.');
  } finally {
    // Always clean up the browser process to prevent memory leaks
    await browser.close();
  }
}
