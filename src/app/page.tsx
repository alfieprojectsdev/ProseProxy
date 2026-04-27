'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Share2, Zap, BookOpen, ArrowRight } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [url, setUrl] = useState('');

  const handleRead = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    // Extract URL if user pasted surrounding text
    const match = trimmed.match(/(https?:\/\/[^\s]+)/);
    const target = match ? match[1] : trimmed;
    router.push(`/read?url=${encodeURIComponent(target)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleRead();
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-full px-6 py-12 text-center">
      <div className="max-w-sm w-full space-y-8">

        {/* Icon mark */}
        <div className="flex justify-center">
          <div
            className="w-16 h-16 rounded-[22px] flex items-center justify-center shadow-xl"
            style={{ background: 'var(--btn-next-bg)' }}
          >
            <BookOpen className="w-7 h-7" style={{ color: 'var(--btn-next-fg)' }} />
          </div>
        </div>

        {/* Headline */}
        <div>
          <h1
            className="text-3xl font-bold tracking-tight mb-1"
            style={{ fontFamily: 'var(--font-lora), Georgia, serif', color: 'var(--text)' }}
          >
            ProseProxy
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Web fiction, clean and ad&#8209;free.
          </p>
        </div>

        {/* URL input */}
        <div className="space-y-2">
          <div
            className="flex items-center gap-2 rounded-2xl border px-4 py-3 transition-colors focus-within:border-[var(--accent)]"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
          >
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Paste a chapter URL…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-faint)]"
              style={{ color: 'var(--text)' }}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <button
              onClick={handleRead}
              disabled={!url.trim()}
              aria-label="Read"
              className="shrink-0 p-1.5 rounded-lg transition active:scale-95 disabled:opacity-30"
              style={{ background: 'var(--btn-next-bg)', color: 'var(--btn-next-fg)' }}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
            Supports jobnib, madara-based sites, and more.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-2 text-left">
          <Step icon={<Share2 className="w-4 h-4" />} label="Or share from your browser">
            Tap &ldquo;Share&rdquo; on any chapter and choose ProseProxy from the share sheet.
          </Step>
          <Step icon={<Zap className="w-4 h-4" />} label="Instant clean reading">
            Ads and popups stripped. Chapters cached for instant re-reads.
          </Step>
        </div>

        {/* Install hint */}
        <div
          className="text-xs rounded-2xl px-4 py-3 border"
          style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--border)',
            color: 'var(--text-muted)',
          }}
        >
          <strong style={{ color: 'var(--text)' }}>Install as app</strong> — tap{' '}
          <strong>Add to Home Screen</strong> to enable the Share Target.
        </div>
      </div>
    </main>
  );
}

function Step({ icon, label, children }: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex items-start gap-3 p-3.5 rounded-2xl border"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div
        className="mt-0.5 p-1.5 rounded-lg shrink-0"
        style={{ background: 'var(--bg-elevated)', color: 'var(--accent)' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--text)' }}>{label}</p>
        <p className="text-xs leading-snug" style={{ color: 'var(--text-muted)' }}>{children}</p>
      </div>
    </div>
  );
}
