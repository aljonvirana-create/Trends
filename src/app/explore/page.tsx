"use client";

import { Heart, Search } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";

const TRENDING_TAGS = [
  "#Trends",
  "#UIUX",
  "#Photography",
  "#WebDev",
  "#Setup",
  "#Coffee",
];

const EXPLORE_ITEMS = [
  {
    id: "ex-1",
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80",
    title: "Misty sunrise ridge",
    tag: "#Photography",
    likes: 412,
  },
  {
    id: "ex-2",
    url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
    title: "Minimal dev setup",
    tag: "#Setup",
    likes: 289,
  },
  {
    id: "ex-3",
    url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    title: "Morning espresso",
    tag: "#Coffee",
    likes: 194,
  },
  {
    id: "ex-4",
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
    title: "Golden forest light",
    tag: "#Photography",
    likes: 530,
  },
  {
    id: "ex-5",
    url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    title: "Team sprint notes",
    tag: "#WebDev",
    likes: 162,
  },
  {
    id: "ex-6",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    title: "Weekend coast reset",
    tag: "#Trends",
    likes: 348,
  },
];

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const filtered = EXPLORE_ITEMS.filter((item) => {
    const matchesTag = !activeTag || item.tag === activeTag;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q || item.title.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q);
    return matchesTag && matchesQuery;
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
        <h1 className="mb-4 text-xl font-extrabold sm:text-2xl">Explore</h1>

        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts, tags, or topics..."
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--brand)]"
          />
        </div>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTag(null)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTag === null
                ? "bg-[var(--brand)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            All
          </button>
          {TRENDING_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTag === tag
                  ? "bg-[var(--brand)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-muted)]">
            No matching posts found.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <img
                  src={item.url}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 text-white">
                  <p className="truncate text-xs font-semibold">{item.title}</p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-white/80">
                    <span>{item.tag}</span>
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {item.likes}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
