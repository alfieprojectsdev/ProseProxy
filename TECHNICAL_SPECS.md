# Technical Specifications

### 1. The Frontend (Mobile Reader UI)
**Objective**: Deliver a zero-distraction, highly legible reading experience optimized for smartphone screens.
* **Framework**: Next.js App Router (`/app`).
* **Styling**: Tailwind CSS. Primary reliance on the `@tailwindcss/typography` plugin.
* **PWA Integration**: 
    - Registers as a **Web Share Target**, allowing users to "share" novel URLs directly from their browser to ProseProxy.
    - Manifest configured for standalone display and theme consistency.

### 2. The Backend (API & Extraction)
**Objective**: Securely fetch, extract, and cache narrative prose.
* **Endpoints**: 
    - `POST /api/fetch-chapter`: Standard extraction trigger.
    - `GET /api/share`: PWA share target handler that redirects to the reader.
* **Logic**:
    1.  Receives URL (via POST or Share redirect).
    2.  Checks local SQLite cache.
    3.  If miss, uses Playwright to bypass Cloudflare and Cheerio for surgical extraction.
    4.  **Auto-Pagination**: Extracts the `nextChapterUrl` to allow seamless reading.

### 3. The Extraction Logic (`src/lib/extractor.ts`)
**Objective**: Defeat Cloudflare and DOM obfuscation.
* **Workflow**:
    1.  **Playwright**: Bypasses bot protection by executing DOM content loading locally.
    2.  **Surgical Pruning (Cheerio)**:
        - Targets `.epcontent`, `.entry-content`, or `.reading-content`.
        - Extracts the `next` relation link for auto-pagination.
        - Removes `script`, `iframe`, `style`, `noscript`, and ad wrappers (`.kln`, `.bottomnav`).
        - Normalizes content into clean `<p>` tags with `leading-relaxed` styling.

### 4. Database Schema (SQLite)
```sql
CREATE TABLE chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE,
    title TEXT,
    content TEXT,
    word_count INTEGER,
    next_chapter_url TEXT,
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
