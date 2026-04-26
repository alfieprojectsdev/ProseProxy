# ProseProxy

**A local-first, headless-browser proxy that extracts web novel content from aggressively monetized DOMs and serves it via a pristine, distraction-free mobile UI.**

---

### Overview
ProseProxy is designed to rescue web fiction from hostile reading environments. When target sites utilize heavy client-side JavaScript, clipboard hijacking, and aggressively mutating DOMs (moving ad targets), standard ad-blockers and simple server-side fetching fail. 

ProseProxy solves this by acting as a local middleman. It spins up a headless Chromium instance to execute the hostile JavaScript locally, waits for the DOM to settle, and surgically extracts the pure chapter text using heuristic analysis. It then caches the text in a local SQLite database and serves it to a heavily optimized, responsive Next.js frontend. 

By exposing the Next.js server via a Cloudflare Tunnel, the reader can access a lightning-fast, ad-free UI from any mobile browser, anywhere in the world, without ever exposing the host network.

### Architecture
* **Frontend**: Next.js (App Router), Tailwind CSS (`@tailwindcss/typography`).
* **Backend / Bridge**: Next.js API Routes executing native shell commands (`child_process`).
* **Extraction Daemon**: Python (managed via `uv`), Playwright (Headless Chromium), `readability-lxml`, BeautifulSoup4.
* **Storage**: SQLite.
* **Networking**: Cloudflare Tunnels (`cloudflared`).
* **Host Environment**: Designed to run silently in the background of a local Linux machine (e.g., a Linux Mint laptop).

### Quick Start (Local Deployment)

1.  **Clone & Install Frontend:**
    ```bash
    git clone https://github.com/yourusername/proseproxy.git
    cd proseproxy
    npm install
    ```
2.  **Setup Python Daemon:**
    ```bash
    cd scraper-daemon
    uv venv
    uv pip install playwright readability-lxml beautifulsoup4
    playwright install chromium
    ```
3.  **Run the Next.js Server (via PM2 for persistence):**
    ```bash
    npm run build
    pm2 start npm --name "proseproxy" -- start
    pm2 save
    ```
4.  **Expose via Cloudflare:**
    ```bash
    cloudflared tunnel route dns <your-tunnel-name> read.yourdomain.com
    ```
