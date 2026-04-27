# ProseProxy — Developer Guide

## Overview

ProseProxy is a local-first Next.js 14 app that proxies web novel chapters through a headless Chromium browser, bypasses Cloudflare bot protection, and serves clean ad-free content as a mobile PWA. It is exposed to the internet via a Cloudflare Tunnel so a phone can share URLs directly to it.

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18+ |
| npm | 9+ |
| Chromium (Playwright) | Installed via `npx playwright install chromium` |
| OS | Linux (officially; macOS works too) |

---

## Quick Start

```bash
git clone <repo>
cd ProseProxy
npm install
npx playwright install chromium   # one-time browser download
npm run dev                        # http://localhost:3000
```

---

## Commands

```bash
npm run dev          # Next.js dev server with hot reload
npm run build        # Production build (type-checks + compiles)
npm start            # Serve the production build
npm run lint         # ESLint via next lint
npm test             # Jest unit + API integration tests
npm run test:e2e     # Playwright E2E tests (requires dev or prod server)
npm run test:e2e:ui  # Playwright interactive test UI
```

---

## Project Structure

```
ProseProxy/
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── layout.tsx              # Root layout: fonts, theme script, top bar
│   │   ├── page.tsx                # Home / install instructions page
│   │   ├── globals.css             # Tailwind + CSS theme variable definitions
│   │   ├── _components/
│   │   │   ├── ThemeToggle.tsx     # Light/Sepia/Dark three-way toggle
│   │   │   └── ChapterSkeleton.tsx # Animated loading skeleton for reader
│   │   ├── _lib/
│   │   │   └── theme.ts            # Theme types, applyTheme, anti-flash script
│   │   ├── api/share/route.ts      # Web Share Target handler (App Router)
│   │   └── read/page.tsx           # Chapter reader page
│   └── lib/
│       └── analytics.ts            # GoatCounter event tracking helpers
├── pages/
│   └── api/
│       └── fetch-chapter.ts        # Chapter fetch + SQLite cache (Pages Router)
├── tests/
│   ├── __fixtures__/               # HTML fixtures for unit tests
│   ├── unit/extractor.test.ts      # Pure unit tests for extractFromHtml()
│   ├── api/test_fetch_chapter.test.ts  # API handler integration tests
│   └── e2e/
│       ├── share-read-flow.spec.ts # Playwright E2E tests
│       └── screenshots/            # Auto-captured screenshots per test
├── public/
│   ├── manifest.json               # PWA manifest + Web Share Target config
│   ├── icon-192.png                # PWA icon
│   └── icon-512.png                # PWA icon
├── docs/
│   ├── developer-guide.md          # This file
│   ├── user-manual.md              # End-user instructions
│   └── adr/                        # Architecture Decision Records
├── novels.db                       # SQLite chapter cache (git-ignored)
└── playwright.config.ts            # Playwright E2E config
```

---

## Architecture

### Request flow (chapter load)

```
Mobile Share
    │
    ▼
GET /api/share?url=…          ← App Router route
    │  Extracts URL, redirects
    ▼
/read?url=…                   ← App Router page (client component)
    │  useEffect fires POST
    ▼
POST /api/fetch-chapter        ← Pages Router API route
    │
    ├─ Cache hit?  → Return cached row from novels.db
    │
    └─ Cache miss?
           │
           ▼
       fetchAndExtractChapter(url)     ← src/lib/extractor.ts
           │  Playwright: launch Chromium, goto url
           │  Cheerio: prune DOM, extract <p> tags
           ▼
       { title, htmlContent, wordCount, nextChapterUrl }
           │
           ▼
       INSERT into novels.db           ← better-sqlite3
           │
           ▼
       Return JSON to client
```

### Dual router split

The project uses **both** Next.js routers simultaneously. This is intentional:

- `src/app/` — App Router (UI pages + `/api/share`)
- `pages/api/` — Pages Router (API routes only; no UI pages here)

The Pages Router API routes (`fetch-chapter`) cannot be moved to the App Router because they use synchronous `better-sqlite3` and long-running Playwright processes — both incompatible with the Edge/serverless model.

---

## Extraction Pipeline (`src/lib/extractor.ts`)

### `extractFromHtml(rawHtml, title, baseUrl?)`

Pure function — safe to call in tests without a browser.

| Step | Detail |
|---|---|
| Parse | `cheerio.load(rawHtml)` |
| Next URL | Read `.bottomnav .nvs a[rel="next"]` href **before** pruning |
| Prune | Remove `script, iframe, style, noscript, .kln, .bottomnav` |
| Extract | `$('.epcontent, .entry-content, .reading-content').find('p')` |
| Fallback | If no content selector matches, use all `$('p')` in document |
| Filter | Drop paragraphs with ≤ 2 characters |

### `fetchAndExtractChapter(url)`

Async — launches Chromium via Playwright.

- Aborts image/CSS/font network requests to reduce latency
- Calls `page.content()` (full page HTML) so `.bottomnav` is captured alongside the content div
- Cold-start latency: 4–8 s (Playwright boot + page render + Cloudflare wait)

---

## Database (`novels.db`)

SQLite file at the project root. Created lazily on first request.

```sql
CREATE TABLE IF NOT EXISTS chapters (
  url         TEXT PRIMARY KEY,
  title       TEXT,
  content     TEXT,
  word_count  INTEGER,
  next_chapter_url TEXT,
  fetched_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

The `url` column is the canonical cache key. Cached chapters are returned instantly without launching Playwright.

---

## Theme System

Three themes are supported: **light** (warm cream), **sepia** (amber), **dark** (ink black).

Themes are implemented as CSS classes on `<html>`. CSS custom properties (`--bg`, `--text`, `--accent`, etc.) are defined per-theme in `globals.css`. Components use `var(--token)` inline styles rather than hardcoded Tailwind colour classes, so they respond to theme changes without re-rendering.

**Anti-flash**: `layout.tsx` injects an inline `<script>` that runs synchronously before React hydration. It reads `localStorage.pp-theme` and adds the class to `<html>` immediately, preventing a white flash on dark/sepia themes.

---

## Analytics (`src/lib/analytics.ts`)

GoatCounter integration. Only active in production when `NEXT_PUBLIC_GOATCOUNTER_URL` is set.

```bash
# .env.local
NEXT_PUBLIC_GOATCOUNTER_URL=https://your-site.goatcounter.com/count
```

Events tracked:

| Event | Trigger |
|---|---|
| `chapter-fetch-start` | Every chapter fetch attempt |
| `chapter-fetch-success` | Successful extraction or cache hit |
| `chapter-fetch-error` | API returned an error |
| `next-chapter-tap` | User taps "Next Chapter" |
| `theme-light/sepia/dark` | User changes theme |

Privacy: no personal data is collected. All events are anonymous usage patterns.

---

## Testing

### Unit tests (`npm test`)

- `tests/unit/extractor.test.ts` — tests `extractFromHtml()` directly against HTML fixtures. Runs in Node environment (`@jest-environment node`).
- `tests/api/test_fetch_chapter.test.ts` — tests the API handler with `node-mocks-http`; mocks `better-sqlite3` and `src/lib/extractor`.

### E2E tests (`npm run test:e2e`)

Playwright tests in `tests/e2e/`. Require the dev (or prod) server to be running. The `webServer` config in `playwright.config.ts` auto-starts `npm run dev` if no server is detected on port 3000.

Screenshots are saved to `tests/e2e/screenshots/` for every test run. Traces are saved on failure.

**Adding fixtures**: HTML fixtures live in `tests/__fixtures__/`. The extractor unit test reads `madara-chapter.html` and `jobnib-chapter-1.html` from that directory.

---

## Deployment

The app is hosted locally (not on Vercel or any PaaS — Playwright and SQLite are incompatible with serverless runtimes). It is exposed via a Cloudflare Tunnel. See `docs/adr/002-local-hosting.md`.

```bash
# Start the production server
npm run build && npm start

# In a separate terminal, run the tunnel
cloudflared tunnel run <tunnel-name>
```

The tunnel URL is what you install as the PWA on your phone.

---

## Adding a new extraction target

1. Identify the content selector on the target site (e.g. `.chapter-content`).
2. Add it to `CONTENT_SELECTOR` in `src/lib/extractor.ts`.
3. If the site uses a different next-chapter link structure, update `NEXT_CHAPTER_SELECTOR`.
4. Add an HTML fixture to `tests/__fixtures__/` and a test case to `tests/unit/extractor.test.ts`.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_GOATCOUNTER_URL` | No | GoatCounter count endpoint URL. Analytics only active in production when set. |
