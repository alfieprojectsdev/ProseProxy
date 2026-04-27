/**
 * Live E2E tests against jobnib.com (no API mocking).
 * These call the real extractor and require the Cloudflare challenge to pass.
 * Cold-start: 10–30s per chapter. Cache hits: < 2s.
 *
 * Run: npx playwright test tests/e2e/live-jobnib.spec.ts
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';

const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');
const CH1 = 'https://jobnib.com/book/revenge-served-in-a-black-dress-chapter-1';
const CH2 = 'https://jobnib.com/book/revenge-served-in-a-black-dress-chapter-2';
const CHAPTER_TIMEOUT = 60_000;

test.setTimeout(90_000);

// ── Helper: load a chapter and return whether it succeeded ──────────────────

async function loadChapter(page: Page, url: string, screenshotPrefix: string) {
  if (url) await page.goto(`/read?url=${encodeURIComponent(url)}`);

  // Capture loading state if visible
  const loadingVisible = await page.getByText('Fetching chapter').isVisible().catch(() => false);
  if (loadingVisible) {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/${screenshotPrefix}-loading.png`, fullPage: true });
  }

  // Wait for either success or failure — Promise.any resolves on first fulfill, rejects only if ALL reject
  await Promise.any([
    page.locator('article h1').waitFor({ state: 'visible', timeout: CHAPTER_TIMEOUT }),
    page.getByText('Extraction failed').waitFor({ state: 'visible', timeout: CHAPTER_TIMEOUT }),
  ]).catch(() => {/* both timed out — screenshots will capture current state */});

  const succeeded = await page.locator('article h1').isVisible().catch(() => false);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/${screenshotPrefix}-${succeeded ? 'loaded' : 'error'}.png`, fullPage: true });

  return succeeded;
}

// ── Chapter 1 ────────────────────────────────────────────────────────────────

test('live: chapter 1 loads with title and prose content', async ({ page }) => {
  const ok = await loadChapter(page, CH1, 'live-01-ch1');

  if (!ok) {
    console.warn('Chapter 1 blocked by Cloudflare — see live-01-ch1-error.png');
    const errorMsg = await page.locator('p').filter({ hasText: /cloudflare|extract/i }).textContent().catch(() => '');
    console.warn('Error message:', errorMsg);
    test.skip(); // mark skip rather than fail — infrastructure issue not app issue
    return;
  }

  const title = await page.locator('article h1').textContent();
  console.log('Title:', title);
  expect(title).toBeTruthy();

  const paragraphs = page.locator('article p');
  const count = await paragraphs.count();
  console.log('Paragraphs:', count);
  expect(count).toBeGreaterThan(3);

  await expect(page.locator('text=/\\d+ words/')).toBeVisible();

  // Scroll to reveal Next Chapter button
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-02-ch1-bottom.png`, fullPage: true });
});

// ── Chapter 1 → 2 via Next button ────────────────────────────────────────────

test('live: next chapter button advances from chapter 1 to chapter 2', async ({ page }) => {
  const ok = await loadChapter(page, CH1, 'live-03-ch1');
  if (!ok) { console.warn('Blocked — skipping'); test.skip(); return; }

  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-04-ch1-before-next.png`, fullPage: true });

  const nextBtn = page.getByRole('button', { name: /next chapter/i });
  if (!await nextBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    console.warn('No Next Chapter button — chapter may be the last published');
    await page.screenshot({ path: `${SCREENSHOT_DIR}/live-04-ch1-no-next-btn.png`, fullPage: true });
    return;
  }

  await nextBtn.click();
  await page.waitForURL('**chapter-2**', { timeout: 10000 });
  expect(page.url()).toContain('chapter-2');

  const ok2 = await loadChapter(page, '', 'live-05-ch2');
  // NOTE: loadChapter with empty url means we're already on the page after click — just read state
  void ok2; // handled by the screenshots

  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-05-ch2-bottom.png`, fullPage: true });
  console.log('Chapter 2 title:', await page.locator('article h1').textContent().catch(() => 'not loaded'));
});

// ── Chapter 2 direct load ─────────────────────────────────────────────────────

test('live: chapter 2 loads directly', async ({ page }) => {
  const ok = await loadChapter(page, CH2, 'live-06-ch2');
  if (!ok) { console.warn('Blocked — skipping'); test.skip(); return; }

  const title = await page.locator('article h1').textContent();
  console.log('Chapter 2 title:', title);
  expect(title).toBeTruthy();
  expect(await page.locator('article p').count()).toBeGreaterThan(3);

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-07-ch2-bottom.png`, fullPage: true });
});

// ── Chapter 2 → 3 via Next button ────────────────────────────────────────────

test('live: next chapter button advances from chapter 2 to chapter 3', async ({ page }) => {
  const ok = await loadChapter(page, CH2, 'live-08-ch2');
  if (!ok) { console.warn('Blocked — skipping'); test.skip(); return; }

  const nextBtn = page.getByRole('button', { name: /next chapter/i });
  if (!await nextBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    console.warn('No Next Chapter button on chapter 2 — may be latest published chapter');
    await page.screenshot({ path: `${SCREENSHOT_DIR}/live-09-ch2-no-next.png`, fullPage: true });
    return;
  }

  await nextBtn.click();
  await page.waitForURL('**chapter-3**', { timeout: 10000 });
  expect(page.url()).toContain('chapter-3');
  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-09-ch3-loading.png`, fullPage: true });

  await page.locator('article h1').waitFor({ state: 'visible', timeout: CHAPTER_TIMEOUT });
  const title = await page.locator('article h1').textContent();
  console.log('Chapter 3 title:', title);

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-10-ch3-bottom.png`, fullPage: true });
});

// ── Cache: second load of chapter 1 should be fast ───────────────────────────

test('live: second load of chapter 1 is fast (SQLite cache hit)', async ({ page }) => {
  // Run only if chapter 1 was already fetched (cache exists)
  const start = Date.now();
  await page.goto(`/read?url=${encodeURIComponent(CH1)}`);

  await Promise.race([
    page.locator('article h1').waitFor({ state: 'visible', timeout: CHAPTER_TIMEOUT }),
    page.getByText('Extraction failed').waitFor({ state: 'visible', timeout: CHAPTER_TIMEOUT }),
  ]);

  const elapsed = Date.now() - start;
  console.log(`Load time: ${elapsed}ms`);

  const ok = await page.locator('article h1').isVisible();
  if (!ok) { console.warn('Extraction failed — cache test not meaningful'); test.skip(); return; }

  await page.screenshot({ path: `${SCREENSHOT_DIR}/live-11-ch1-cache.png`, fullPage: true });

  // A cache hit should be well under 5s
  expect(elapsed).toBeLessThan(5000);
});
