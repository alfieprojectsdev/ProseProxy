export default function ChapterSkeleton() {
  return (
    <div className="max-w-2xl px-4 py-8 mx-auto animate-pulse">
      <div className="mb-8 pb-4 border-b border-[var(--border)]">
        <div className="h-8 bg-[var(--bg-surface)] rounded-lg w-3/4 mb-3" />
        <div className="h-4 bg-[var(--bg-surface)] rounded w-24" />
      </div>
      <div className="space-y-3">
        {[100, 92, 87, 95, 78, 100, 90, 83, 96, 88, 72, 100, 85].map((w, i) => (
          <div
            key={i}
            className="h-5 bg-[var(--bg-surface)] rounded"
            style={{ width: `${w}%` }}
          />
        ))}
        <div className="h-5 bg-[var(--bg-surface)] rounded w-1/2" />
      </div>
    </div>
  );
}
