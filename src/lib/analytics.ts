declare global {
  interface Window {
    goatcounter?: {
      count: (opts: { path: string; title: string; event: boolean }) => void;
    };
  }
}

export function trackEvent(name: string) {
  if (typeof window === 'undefined' || !window.goatcounter) return;
  window.goatcounter.count({ path: `/event/${name}`, title: name, event: true });
}

// Named events for ProseProxy
export const analytics = {
  chapterFetchStart: () => trackEvent('chapter-fetch-start'),
  chapterFetchSuccess: () => trackEvent('chapter-fetch-success'),
  chapterFetchError: () => trackEvent('chapter-fetch-error'),
  nextChapterTap: () => trackEvent('next-chapter-tap'),
  shareReceived: () => trackEvent('share-received'),
  themeChanged: (theme: string) => trackEvent(`theme-${theme}`),
};
