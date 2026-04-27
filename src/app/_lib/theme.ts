export type Theme = 'light' | 'sepia' | 'dark';

const STORAGE_KEY = 'pp-theme';
const THEMES: Theme[] = ['light', 'sepia', 'dark'];

export function getStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  return (localStorage.getItem(STORAGE_KEY) as Theme) ?? 'dark';
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove(...THEMES);
  if (theme !== 'light') root.classList.add(theme);
  localStorage.setItem(STORAGE_KEY, theme);
}

export function cycleTheme(current: Theme): Theme {
  return THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
}

export const THEME_LABELS: Record<Theme, string> = {
  light: 'Light',
  sepia: 'Sepia',
  dark: 'Dark',
};

/** Inline script string — must run before React hydration to prevent flash */
export const THEME_SCRIPT = `(function(){
  var t = localStorage.getItem('pp-theme') || 'dark';
  if (t !== 'light') document.documentElement.classList.add(t);
})();`;
