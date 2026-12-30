"use client";

import { Eye, Plus, X } from "lucide-react";
import { useState } from "react";
import { useSession } from "@/components/SessionProvider";
import { CURRENT_USER } from "@/lib/mock-data";
import type { StoryItem } from "@/types/social";

interface StoriesBarProps {
  stories: StoryItem[];
}

export function StoriesBar({ stories }: StoriesBarProps) {
  const { user } = useSession();
  const myAvatar = user?.avatarUrl || CURRENT_USER.avatarUrl;
  const myName = user?.displayName || "Your note";
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [viewedIds, setViewedIds] = useState<Set<string>>(
    () => new Set(stories.filter((s) => s.isViewed).map((s) => s.id))
  );

  const openStory = (story: StoryItem) => {
    setActiveStory(story);
    setViewedIds((prev) => new Set(prev).add(story.id));
  };

  return (
    <>
      <section
        aria-label="Stories"
        className="flex gap-2.5 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 no-scrollbar sm:gap-3 sm:p-4"
      >
        {/* Add Story card */}
        <button
          type="button"
          className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center sm:w-20 sm:gap-2"
        >
          <div className="relative h-14 w-14 rounded-full p-0.5 sm:h-16 sm:w-16">
            <img
              src={myAvatar}
              alt={myName}
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--brand)] text-white">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </div>
          <span className="w-full truncate text-xs font-medium text-[var(--text-muted)]">
            Your note
          </span>
        </button>

        {stories.map((story) => {
          const isViewed = viewedIds.has(story.id);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => openStory(story)}
              className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center sm:w-20 sm:gap-2"
            >
              <div
                className={`h-14 w-14 rounded-full p-[2.5px] transition hover:scale-105 sm:h-16 sm:w-16 ${
                  isViewed
                    ? "bg-[var(--border)]"
                    : "bg-gradient-to-tr from-[var(--brand)] via-emerald-400 to-[var(--accent)]"
                }`}
              >
                <img
                  src={story.author.avatarUrl}
                  alt={story.author.displayName}
                  className="h-full w-full rounded-full border-2 border-[var(--surface)] object-cover"
                />
              </div>
              <span className="w-full truncate text-xs font-medium">
                {story.author.displayName.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </section>

      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-black text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeStory.mediaUrl}
              alt={activeStory.caption}
              className="h-[70vh] max-h-[520px] w-full object-cover"
            />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4">
              <div className="flex items-center gap-2.5">
                <img
                  src={activeStory.author.avatarUrl}
                  alt={activeStory.author.displayName}
                  className="h-9 w-9 rounded-full border border-white/60 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">{activeStory.author.displayName}</p>
                  <p className="text-[11px] text-white/75">{activeStory.expiresIn} left</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close story"
                className="rounded-full bg-white/15 p-1.5 hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <p className="mb-2 text-sm">{activeStory.caption}</p>
              <div className="flex items-center gap-1.5 text-xs text-white/75">
                <Eye className="h-3.5 w-3.5" />
                {activeStory.viewsCount + 1} views
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
