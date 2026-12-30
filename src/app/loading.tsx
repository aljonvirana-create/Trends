export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-5 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-[var(--brand)]" />
      </div>
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        <div className="h-56 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
      </div>
    </div>
  );
}
