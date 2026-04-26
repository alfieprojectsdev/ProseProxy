# ProseProxy UI/UX Improvement Plan

## 1. Design Vision
ProseProxy aims to provide a **"Kindle-like"** reading experience for web-based novels. The UI should be invisible, letting the content lead. It must be optimized for one-handed mobile use and eliminate all "visual noise" found on original source sites.

## 2. Typography & Readability
Since the core value is reading, typography is the highest priority.
- **Framework**: Leverage `@tailwindcss/typography` (`prose` classes) for consistent spacing, headings, and paragraph rhythm.
- **Font Selection**:
  - *Serif (Default)*: Better for long-form reading (e.g., Georgia, Charter, or system-serif).
  - *Sans-Serif (Option)*: For users who prefer modern interfaces (e.g., Inter, system-ui).
- **Customization**:
  - Adjustable font sizes (14px to 24px).
  - Line height: `leading-relaxed` (1.625) or `leading-loose` (2).
  - Max-width: Limit content width to `prose-lg` (~65 characters) to reduce eye strain.

## 3. Theme Strategy
Support three distinct reading modes to accommodate different environments and user preferences:
- **Light**: High contrast for daylight reading (Slate-50 background, Slate-900 text).
- **Dark**: Low light reading (Slate-950 background, Slate-400 text).
- **Sepia**: Reduced blue light for comfort (Background: `#f4ecd8`, Text: `#5b4636`).

## 4. Latency Management (The "Cold Start" Problem)
ADR 001 notes a 4-8 second latency for new chapters. We must manage this to prevent user bounce.
- **Skeleton Screens**: Show a shimmer effect representing paragraphs instead of a blank screen or a simple spinner.
- **Progress Stepper**: Inform the user what the backend is doing (e.g., "Bypassing Cloudflare...", "Extracting Prose...", "Cleaning DOM...").
- **Prefetching**: Implement an "Optimistic Next" feature. When a user reaches the last 20% of a chapter, the API should trigger the fetch for the `next_chapter_url` in the background.

## 5. Mobile-First Navigation
- **Tap Zones**: Divide the screen into three invisible vertical zones:
  - *Left 20%*: Previous Page/Chapter.
  - *Middle 60%*: Toggle Control Panel.
  - *Right 20%*: Next Page/Chapter.
- **Floating Action Button (FAB)**: A subtle, auto-hiding button to quickly access the Library or Table of Contents.
- **Pull-to-Refresh**: Allow users to force a re-fetch of the current chapter if extraction seems incomplete.

## 6. PWA & Installation
- **Splash Screens**: Custom branded splash screens for iOS and Android.
- **Offline Indicators**: Visually distinguish between cached chapters (available offline) and those requiring a network fetch.
- **Theme Color Sync**: Update the browser `theme-color` meta tag dynamically based on the selected reading theme (Light/Dark/Sepia).
