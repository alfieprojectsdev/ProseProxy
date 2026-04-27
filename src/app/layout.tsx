import type { Metadata, Viewport } from 'next';
import { Lora, DM_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import ThemeToggle from './_components/ThemeToggle';
import { THEME_SCRIPT } from './_lib/theme';

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ProseProxy',
  description: 'Ad-free web novel reader',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#12100e' },
    { media: '(prefers-color-scheme: light)', color: '#faf7f2' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lora.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased" style={{ fontFamily: 'var(--font-dm-sans), system-ui, sans-serif' }}>
        <header className="sticky top-0 z-50 flex items-center justify-between px-4 h-12
          border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-sm">
          <span className="text-sm font-semibold tracking-wide text-[var(--text-muted)]">
            ProseProxy
          </span>
          <ThemeToggle />
        </header>
        <div className="min-h-[calc(100vh-3rem)]">
          {children}
        </div>
        {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GOATCOUNTER_URL && (
          <Script
            data-goatcounter={process.env.NEXT_PUBLIC_GOATCOUNTER_URL}
            src="https://gc.zgo.at/count.js"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
