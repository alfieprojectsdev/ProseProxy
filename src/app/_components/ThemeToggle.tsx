'use client';

import { useEffect, useState } from 'react';
import { Sun, BookOpen, Moon } from 'lucide-react';
import { type Theme, getStoredTheme, applyTheme, cycleTheme, THEME_LABELS } from '../_lib/theme';
import { analytics } from '../../lib/analytics';

const ICONS: Record<Theme, React.ReactNode> = {
  light: <Sun className="w-4 h-4" />,
  sepia: <BookOpen className="w-4 h-4" />,
  dark: <Moon className="w-4 h-4" />,
};

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTheme(getStoredTheme());
    setMounted(true);
  }, []);

  const toggle = () => {
    const next = cycleTheme(theme);
    applyTheme(next);
    setTheme(next);
    analytics.themeChanged(next);
  };

  if (!mounted) return <div className="w-8 h-8" />;

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${cycleTheme(theme)} theme`}
      title={`Theme: ${THEME_LABELS[theme]}`}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all
        border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]
        hover:border-[var(--text-faint)] active:scale-95"
    >
      {ICONS[theme]}
      <span>{THEME_LABELS[theme]}</span>
    </button>
  );
}
