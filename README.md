# ProseProxy

**A local-first, headless-browser proxy that extracts web novel content from aggressively monetized DOMs and serves it via a pristine, distraction-free mobile UI.**

---

### Key Features
- **Cloudflare Bypass**: Native Playwright integration to defeat bot protection.
- **Surgical Extraction**: Cheerio-powered DOM pruning targeting specific narrative containers.
- **PWA Share Target**: Share URLs directly from your mobile browser to ProseProxy.
- **Auto-Pagination**: Seamlessly fetch and navigate to the next chapter.
- **Local-First**: SQLite caching for lightning-fast subsequent reads.

### Architecture
* **Frontend**: Next.js (App Router), Tailwind CSS.
* **Backend**: Node.js, Playwright, Cheerio.
* **Storage**: SQLite (`better-sqlite3`).

### Quick Start (Local Deployment)

1.  **Clone & Install Dependencies:**
    ```bash
    git clone https://github.com/yourusername/proseproxy.git
    cd proseproxy
    npm install
    npx playwright install chromium
    ```
2.  **Run the Next.js Server:**
    ```bash
    npm run build
    npm start
    ```
3.  **Install as PWA:**
    Open the hosted URL on your mobile device and select "Add to Home Screen" to enable the Share Target API.
