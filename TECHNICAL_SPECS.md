# Technical Specifications

### 1. The Frontend (Mobile Reader UI)
**Objective**: Deliver a zero-distraction, highly legible reading experience optimized for smartphone screens.
* **Framework**: Next.js App Router (`/app`).
* **Styling**: Tailwind CSS. Primary reliance on the `@tailwindcss/typography` plugin (`prose`, `prose-lg`, `leading-relaxed`).
* **Theming**: Toggleable states for Dark Mode (`bg-slate-900 text-slate-300`), Sepia (`bg-[#f4ecd8] text-[#5b4636]`), and Light Mode.
* **UX / Interaction**:
    * Because the headless browser takes 4-8 seconds to process a new chapter, the UI must gracefully handle the "Playwright Pause".
    * Clicking "Fetch Next Chapter" disables the button and triggers a pulsing skeleton loader or a "Brewing chapter..." overlay to prevent duplicate requests.
    * Sticky footer navigation with large, thumb-friendly tap targets.

### 2. The Bridge (Next.js API Route)
**Objective**: Connect the V8 JavaScript runtime securely to the Python extraction daemon.
* **Endpoint**: `POST /api/fetch-chapter`
* **Payload**: `{ "url": "https://target-site.com/chapter-1" }`
* **Logic**:
    1.  Receives URL.
    2.  Uses `require('child_process').exec` to invoke: `uv run worker.py "<url>"`.
    3.  Awaits script completion (exit code 0).
    4.  Queries the local SQLite database (`novels.db`) using `better-sqlite3` for the newly inserted row matching the URL.
    5.  Returns the JSON payload containing the clean HTML string.

### 3. The Extraction Daemon (Python)
**Objective**: Defeat DOM obfuscation and extract narrative prose.
* **Execution**: Triggered on-demand via CLI arguments.
* **Workflow**:
    1.  **Playwright**: Launches headless Chromium. Navigates to the URL. Aborts requests for images, media, and fonts to speed up load times. Waits for `networkidle`.
    2.  **Heuristic Pass**: Passes the rendered HTML to `readability-lxml`. If the output text density is high enough, it proceeds to storage.
    3.  **AST Fallback (BeautifulSoup)**: If Readability fails (yields <200 chars), the script falls back to structural DOM traversal. It drops known toxic nodes (`script`, `iframe`, elements with `position: fixed`) and extracts text from remaining `p` and `div` tags.
* **Storage**: Inserts the clean HTML string, title, and source URL into the SQLite `chapters` table.

### 4. Database Schema (SQLite)
```sql
CREATE TABLE chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE,
    title TEXT,
    content TEXT, -- Stored as sanitized HTML fragments
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
