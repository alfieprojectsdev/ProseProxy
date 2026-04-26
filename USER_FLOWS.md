# User Flows & Journeys

## Flow 1: Sharing a Novel URL (PWA Share Target)
1.  **User Action**: User is browsing a novel on a site like *RoyalRoad* or *ScribbleHub*. They click "Share" and select "ProseProxy".
2.  **App State**: ProseProxy opens to `/api/share`, which redirects to `/read?url=...`.
3.  **Loading**: User sees the `LoadingState` with skeleton paragraphs and status ticker.
4.  **Success**: Chapter content appears in the `ReaderContainer`.
5.  **Persistence**: The chapter is automatically saved to the local SQLite database.

## Flow 2: Continuous Reading (Auto-Pagination)
1.  **User Action**: User finishes a chapter and taps the "Next" button or the right tap zone.
2.  **Logic**:
    - If `next_chapter_url` is already cached: Load instantly from DB.
    - If not cached: Initiate background fetch.
3.  **Optimization**: Implementing prefetching as the user nears the end of the current chapter to make this flow feel "instant".

## Flow 3: Return to Library
1.  **User Action**: User opens the app directly (not via sharing).
2.  **App State**: Loads `/` (Home/Library).
3.  **Content**: Displays a list of all novels currently in the SQLite cache.
4.  **User Action**: Taps a novel card.
5.  **Result**: Opens the last-read chapter for that novel.

## Flow 4: Handling Extraction Failure
1.  **Event**: Playwright times out or Cloudflare block is not bypassed.
2.  **App State**: Show an error screen with a "Retry" button.
3.  **Alternative**: Offer a "View Original" link that opens the source site in the system browser as a fallback.
