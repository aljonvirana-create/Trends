"use client";

import { useRouter } from "next/navigation";
import { Flame, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { LiveFeedItem } from "@/app/api/live/route";
import { AppShell } from "@/components/AppShell";
import { FeedSkeleton } from "@/components/FeedSkeleton";
import { LiveNewsCard } from "@/components/LiveNewsCard";
import { useSession } from "@/components/SessionProvider";

type FilterCategory = "all" | "news" | "tech" | "reddit";

const CATEGORIES: { id: FilterCategory; label: string }[] = [
  { id: "all", label: "All Live" },
  { id: "news", label: "World News" },
  { id: "tech", label: "Tech & HN" },
  { id: "reddit", label: "Reddit" },
];

export default function ExplorePage() {
  const router = useRouter();
  const { isAuthenticated } = useSession();
  const [category, setCategory] = useState<FilterCategory>("all");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<LiveFeedItem[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLive = useCallback(async (cat: FilterCategory) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/live?category=${cat}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        items?: LiveFeedItem[];
        sources?: string[];
      };
      setItems(Array.isArray(data.items) ? data.items : []);
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLive(category);
  }, [category, fetchLive]);

  const handleDiscuss = async (item: LiveFeedItem) => {
    if (!isAuthenticated) {
      router.push("/login?next=/explore");
      return;
    }
    const caption = `${item.title}\n\n${item.url}\n\n#${item.community.replace("t/", "")} #LiveNews`;
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption, visibility: "PUBLIC" }),
    });
    if (res.ok) {
      router.push("/");
    }
  };

  const q = query.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.source.toLowerCase().includes(q) ||
      item.community.toLowerCase().includes(q)
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-3 py-4 sm:px-4 sm:py-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl">
              <Flame className="h-5 w-5 text-orange-500" />
              Explore Live
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Real-time headlines from {sources.length > 0 ? sources.join(", ") : "world news, tech & Reddit"}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchLive(category)}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold transition hover:bg-[var(--surface-muted)] active:scale-95 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Sync live
          </button>
        </div>

        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter live headlines, sources, or t/communities..."
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--brand)]"
          />
        </div>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                category === cat.id
                  ? "bg-[var(--brand)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <FeedSkeleton />
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-muted)]">
            No matching live stories right now. Try switching categories or refreshing.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <LiveNewsCard key={item.id} item={item} onDiscuss={handleDiscuss} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
