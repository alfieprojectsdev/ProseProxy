'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2, ChevronRight, AlertCircle, BookOpen } from 'lucide-react';
import ChapterSkeleton from '../_components/ChapterSkeleton';
import { analytics } from '../../lib/analytics';

interface ChapterData {
  title: string;
  content: string;
  word_count: number;
  next_chapter_url: string | null;
}

function ReaderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const url = searchParams?.get('url');

  const [data, setData] = useState<ChapterData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    const fetchChapter = async () => {
      setIsLoading(true);
      setError(null);
      analytics.chapterFetchStart();
      try {
        const response = await fetch('/api/fetch-chapter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to fetch chapter');
        }
        const chapterData = await response.json();
        setData(chapterData);
        analytics.chapterFetchSuccess();
        window.scrollTo(0, 0);
      } catch (err: unknown) {
        analytics.chapterFetchError();
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchChapter();
  }, [url]);

  const handleNextChapter = () => {
    if (data?.next_chapter_url) {
      analytics.nextChapterTap();
      router.push(`/read?url=${encodeURIComponent(data.next_chapter_url)}`);
    }
  };

  if (!url) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full p-8 text-center gap-4">
        <BookOpen className="w-10 h-10" style={{ color: 'var(--text-faint)' }} />
        <div>
          <h1 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>No URL provided</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Share a novel chapter link to start reading.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Loader2 className="w-7 h-7 animate-spin" style={{ color: 'var(--accent)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            Fetching chapter&hellip;
          </p>
        </div>
        <ChapterSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full p-8 text-center gap-4">
        <AlertCircle className="w-10 h-10 text-red-500" />
        <div>
          <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--text)' }}>Extraction failed</h2>
          <p className="text-sm max-w-xs" style={{ color: 'var(--text-muted)' }}>{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-6 py-2 rounded-full text-sm font-semibold transition active:scale-95"
          style={{ background: 'var(--btn-next-bg)', color: 'var(--btn-next-fg)' }}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <main className="pb-28">
      <article className="max-w-[65ch] px-5 py-8 mx-auto">
        {data && (
          <>
            <header className="mb-8 pb-5 border-b" style={{ borderColor: 'var(--border)' }}>
              <h1
                className="text-2xl sm:text-3xl font-bold leading-snug mb-2"
                style={{
                  fontFamily: 'var(--font-lora), Georgia, serif',
                  color: 'var(--text)',
                }}
              >
                {data.title}
              </h1>
              <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--text-faint)' }}>
                {data.word_count.toLocaleString()} words
              </p>
            </header>

            <div
              className="prose-themed prose prose-base max-w-none"
              style={{
                fontFamily: 'var(--font-lora), Georgia, serif',
                fontSize: '1.0625rem',
                lineHeight: '1.85',
                color: 'var(--text)',
              }}
              dangerouslySetInnerHTML={{ __html: data.content }}
            />

            {data.next_chapter_url && (
              <div
                className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-12"
                style={{
                  background: `linear-gradient(to top, var(--bg) 60%, transparent)`,
                }}
              >
                <button
                  onClick={handleNextChapter}
                  className="flex items-center justify-center w-full max-w-sm mx-auto py-4 rounded-2xl text-base font-semibold shadow-lg transition active:scale-[0.97]"
                  style={{ background: 'var(--btn-next-bg)', color: 'var(--btn-next-fg)' }}
                >
                  Next Chapter
                  <ChevronRight className="ml-1.5 w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </article>
    </main>
  );
}

export default function ReadPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-7 h-7 animate-spin" style={{ color: 'var(--accent)' }} />
      </div>
    }>
      <ReaderContent />
    </Suspense>
  );
}
