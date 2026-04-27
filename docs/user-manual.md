# ProseProxy — User Manual

ProseProxy is a personal reading app that strips ads and paywalls from web novels. You share a chapter URL from your phone's browser, and ProseProxy fetches it cleanly in the background and displays it as plain readable text.

---

## Installation

ProseProxy runs as a web app. To use the Share feature you need to install it as a PWA (Progressive Web App) on your phone.

### Android (Chrome)

1. Open Chrome and navigate to your ProseProxy URL.
2. Tap the three-dot menu (⋮) in the top-right corner.
3. Tap **"Add to Home Screen"**.
4. Confirm the name and tap **Add**.

### iPhone (Safari)

1. Open Safari and navigate to your ProseProxy URL.
2. Tap the Share button (box with an arrow) at the bottom of the screen.
3. Scroll down and tap **"Add to Home Screen"**.
4. Confirm the name and tap **Add**.

> **Why install?** The Share button only appears in your phone's share sheet after the app is installed. Without installation, you can still open the app directly and paste a URL, but the one-tap share flow won't work.

---

## Reading a Chapter

### Method 1: Share from your browser (recommended)

1. Open any web novel chapter in your browser.
2. Tap the browser's **Share** button.
3. Select **ProseProxy** from the share sheet.
4. ProseProxy opens automatically and begins fetching the chapter.
5. Wait a few seconds while the chapter loads. First-time loads take 4–8 seconds; revisiting a cached chapter is instant.

### Method 2: Open ProseProxy directly

1. Open ProseProxy from your home screen.
2. The app shows the home screen with setup instructions — it does not have a built-in URL bar.
3. Use Method 1 to load chapters.

---

## The Reading Experience

Once a chapter loads you'll see:

- **Title** at the top, cleaned of site-specific suffixes.
- **Word count** below the title — useful for estimating reading time.
- **Chapter text** set in a comfortable serif font at a generous line height.
- **Next Chapter button** pinned to the bottom of the screen when the site provides a next-chapter link. Tap it to load the following chapter.

---

## Themes

Tap the theme button in the top-right corner of the app to cycle through three reading modes:

| Theme | Appearance |
|---|---|
| **Light** | Warm cream background, dark text — best in daylight |
| **Sepia** | Amber tones — easy on the eyes in mixed light |
| **Dark** | Deep black background — best at night |

Your preference is saved and restored the next time you open the app.

---

## Troubleshooting

### "Extraction failed" error

The chapter could not be fetched. Common causes:

- **Cloudflare challenge** — the site is actively blocking automated requests. Try again in a few minutes. Some sites block more aggressively than others.
- **Unsupported site** — the site uses a content layout ProseProxy doesn't recognise yet. The developer can add support by inspecting the site's HTML.
- **Network issue** — make sure the device running ProseProxy has internet access.

Tap **Try again** to retry the current URL.

### The app is very slow on first load

Cold starts take 4–8 seconds because ProseProxy launches a full browser in the background to bypass bot protection. Once a chapter is cached, reloading it is instant.

### "No URL provided"

You navigated directly to the reader page without a URL — this usually means you typed the address manually or used a bookmark that doesn't include a `?url=` parameter. Use the Share flow to load a chapter.

### ProseProxy doesn't appear in the share sheet

Make sure you've installed it using **"Add to Home Screen"** (see Installation above). The share sheet integration only works after installation.

### The next chapter button doesn't appear

The site doesn't mark up its next-chapter link in a way ProseProxy can detect, or the current chapter is the latest one. Use the Share method from the site directly to navigate to the next chapter.

---

## Privacy

- ProseProxy runs entirely on your own hardware. No chapter content is sent to any third-party service.
- Anonymous usage statistics (page loads, chapter fetches, theme changes) may be collected via GoatCounter if configured by the person who set up the server. No personal data — names, emails, IP addresses, or reading history — is collected.
- Chapters are cached locally in a SQLite database on the server. The cache is not shared with anyone.
