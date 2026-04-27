import { test, expect, type Page } from '@playwright/test';
import path from 'path';

const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');

const MOCK_CHAPTER = {
  title: 'Revenge, Served in a Black Dress',
  content: '<p class="mb-4 leading-relaxed">She stepped into the boardroom like she owned it.</p>\n<p class="mb-4 leading-relaxed">No one knew she did.</p>\n<p class="mb-4 leading-relaxed">The silence that followed her entrance was the kind that precedes storms.</p>',
  word_count: 32,
  next_chapter_url: 'https://jobnib.com/book/revenge-served-in-a-black-dress-chapter-2',
};

// ── Happy path: home page ───────────────────────────────────────────────────

test('home page renders install instructions', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'ProseProxy' })).toBeVisible();
  await expect(page.getByText('Add to Home Screen')).toBeVisible();
  await page.screenshot({ path: `${SCREENSHOT_DIR}/01-home.png`, fullPage: true });
});

// ── Happy path: share target redirect ─────────────────────────────────────

test('share target redirects to reader with URL param', async ({ page }) => {
  const targetUrl = 'https://jobnib.com/book/revenge-served-in-a-black-dress-chapter-1';
  const response = await page.goto(
    `/api/share?url=${encodeURIComponent(targetUrl)}`,
    { waitUntil: 'domcontentloaded' },
  );
  expect(page.url()).toContain('/read?url=');
  expect(page.url()).toContain(encodeURIComponent(targetUrl));
  await page.screenshot({ path: `${SCREENSHOT_DIR}/02-share-redirect-loading.png`, fullPage: true });
});

// ── Happy path: chapter loads successfully ────────────────────────────────

test('reader renders chapter content from mocked API', async ({ page }) => {
  await mockFetchChapter(page, { ok: true, body: MOCK_CHAPTER });

  await page.goto('/read?url=https%3A%2F%2Fjobnib.com%2Fbook%2Frevenge-chapter-1');

  // Loading state appears briefly — capture it
  const loader = page.getByText('Fetching chapter');
  if (await loader.isVisible()) {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/03-reader-loading.png`, fullPage: true });
  }

  // Wait for title to appear
  await expect(page.getByRole('heading', { name: 'Revenge, Served in a Black Dress' })).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('32 words')).toBeVisible();
  await expect(page.getByText('She stepped into the boardroom')).toBeVisible();

  await page.screenshot({ path: `${SCREENSHOT_DIR}/04-reader-chapter-loaded.png`, fullPage: true });
});

// ── Happy path: next chapter button ──────────────────────────────────────

test('next chapter button navigates to chapter 2', async ({ page }) => {
  await mockFetchChapter(page, { ok: true, body: MOCK_CHAPTER });

  await page.goto('/read?url=https%3A%2F%2Fjobnib.com%2Fbook%2Frevenge-chapter-1');
  await expect(page.getByRole('heading', { name: 'Revenge, Served in a Black Dress' })).toBeVisible({ timeout: 10000 });

  const nextBtn = page.getByRole('button', { name: /next chapter/i });
  await expect(nextBtn).toBeVisible();
  await page.screenshot({ path: `${SCREENSHOT_DIR}/05-reader-next-chapter-button.png`, fullPage: true });

  await nextBtn.click();
  await page.waitForURL('**chapter-2**', { timeout: 5000 });
  expect(page.url()).toContain('chapter-2');
});

// ── Happy path: theme toggle ──────────────────────────────────────────────

test('theme toggle cycles through light → sepia → dark', async ({ page }) => {
  await page.goto('/');

  // Force starting theme to light for predictable cycle
  await page.evaluate(() => localStorage.setItem('pp-theme', 'light'));
  await page.reload();

  const toggle = page.getByRole('button', { name: /switch to/i });

  await expect(toggle).toContainText('Light');
  await page.screenshot({ path: `${SCREENSHOT_DIR}/06-theme-light.png`, fullPage: true });

  await toggle.click();
  await expect(toggle).toContainText('Sepia');
  await page.screenshot({ path: `${SCREENSHOT_DIR}/07-theme-sepia.png`, fullPage: true });

  await toggle.click();
  await expect(toggle).toContainText('Dark');
  await page.screenshot({ path: `${SCREENSHOT_DIR}/08-theme-dark.png`, fullPage: true });
});

// ── Failure mode: no URL provided ────────────────────────────────────────

test('reader shows empty state when no URL param given', async ({ page }) => {
  await page.goto('/read');
  await expect(page.getByText('No URL provided')).toBeVisible();
  await page.screenshot({ path: `${SCREENSHOT_DIR}/09-reader-no-url.png`, fullPage: true });
});

// ── Failure mode: extraction error from API ───────────────────────────────

test('reader shows error state when API returns 500', async ({ page }) => {
  await mockFetchChapter(page, {
    ok: false,
    status: 500,
    body: { error: 'Failed to extract chapter. Cloudflare block or unexpected DOM.' },
  });

  await page.goto('/read?url=https%3A%2F%2Fjobnib.com%2Fbook%2Fcloudflare-blocked-chapter');
  await expect(page.getByText('Extraction failed')).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('Cloudflare block')).toBeVisible();
  await expect(page.getByRole('button', { name: /try again/i })).toBeVisible();
  await page.screenshot({ path: `${SCREENSHOT_DIR}/10-reader-extraction-error.png`, fullPage: true });
});

// ── Failure mode: share target with no URL ────────────────────────────────

test('share target with empty params redirects to home', async ({ page }) => {
  await page.goto('/api/share', { waitUntil: 'domcontentloaded' });
  expect(page.url()).toMatch(/localhost:3000\/$/);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/11-share-no-url-fallback.png`, fullPage: true });
});

// ── Failure mode: malformed share text with embedded URL ─────────────────

test('share target extracts URL from freeform text', async ({ page }) => {
  const text = 'Check this out: https://jobnib.com/book/some-chapter-1 great read!';
  await page.goto(
    `/api/share?text=${encodeURIComponent(text)}`,
    { waitUntil: 'domcontentloaded' },
  );
  expect(page.url()).toContain('/read?url=');
  expect(page.url()).toContain('jobnib.com');
  await page.screenshot({ path: `${SCREENSHOT_DIR}/12-share-text-url-extraction.png`, fullPage: true });
});

// ── Helper ────────────────────────────────────────────────────────────────

async function mockFetchChapter(
  page: Page,
  opts: { ok: boolean; status?: number; body: unknown },
) {
  await page.route('**/api/fetch-chapter', async route => {
    await route.fulfill({
      status: opts.ok ? 200 : (opts.status ?? 500),
      contentType: 'application/json',
      body: JSON.stringify(opts.body),
    });
  });
}
