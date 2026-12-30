"use client";

import { ArrowBigUp, ExternalLink, MessageSquare, Share2 } from "lucide-react";
import { useState } from "react";
import type { LiveFeedItem } from "@/app/api/live/route";

interface LiveNewsCardProps {
  item: LiveFeedItem;
  onDiscuss?: (item: LiveFeedItem) => void;
}

function relativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "now";
  const secs = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (secs < 60) return "just now";
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

export function LiveNewsCard({ item, onDiscuss }: LiveNewsCardProps) {
  const [voted, setVoted] = useState(false);

  const badgeStyles =
    item.category === "reddit"
      ? "bg-orange-500/15 text-orange-500"
      : item.category === "tech"
        ? "bg-sky-500/15 text-sky-500"
        : "bg-emerald-500/15 text-emerald-500";

  return (
    <article className="flex gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 transition hover:border-[var(--brand)]/50 sm:p-4">
      {/* Reddit-style vote column */}
      <button
        type="button"
        onClick={() => setVoted((v) => !v)}
        aria-label="Upvote story"
        className={`flex w-11 shrink-0 flex-col items-center justify-center rounded-xl py-2 text-xs font-bold transition active:scale-95 ${
          voted
            ? "bg-[var(--brand-soft)] text-[var(--brand)]"
            : "bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--brand)]"
        }`}
      >
        <ArrowBigUp className="h-5 w-5" fill={voted ? "currentColor" : "none"} />
        <span>{item.score + (voted ? 1 : 0)}</span>
      </button>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeStyles}`}>
            {item.community}
          </span>
          <span className="truncate font-semibold">{item.source}</span>
          <span>&middot;</span>
          <span>{relativeTime(item.publishedAt)}</span>
        </div>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block text-sm font-bold leading-snug text-[var(--text)] transition hover:text-[var(--brand)] sm:text-[15px]"
        >
          {item.title}
          <ExternalLink className="ml-1.5 inline h-3.5 w-3.5 text-[var(--text-muted)] opacity-70 transition group-hover:text-[var(--brand)]" />
        </a>

        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" />
            {item.commentsCount} comments
          </span>
          {onDiscuss && (
            <button
              type="button"
              onClick={() => onDiscuss(item)}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] px-2.5 py-1 text-[var(--text)] transition hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] active:scale-95"
            >
              <Share2 className="h-3 w-3" />
              Discuss on Trends
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
