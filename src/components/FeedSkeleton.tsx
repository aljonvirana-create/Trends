export function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1].map((key) => (
        <div
          key={key}
          className="animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[var(--surface-muted)]" />
            <div className="space-y-2">
              <div className="h-3 w-32 rounded bg-[var(--surface-muted)]" />
              <div className="h-2.5 w-20 rounded bg-[var(--surface-muted)]" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full rounded bg-[var(--surface-muted)]" />
            <div className="h-3 w-4/5 rounded bg-[var(--surface-muted)]" />
          </div>
          <div className="mt-4 h-56 w-full rounded-xl bg-[var(--surface-muted)]" />
        </div>
      ))}
    </div>
  );
}
