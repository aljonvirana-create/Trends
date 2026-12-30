"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, Flame, Newspaper, UserCheck, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { LiveFeedItem } from "@/app/api/live/route";
import { AppShell } from "@/components/AppShell";
import { FeedSkeleton } from "@/components/FeedSkeleton";
import { LiveNewsCard } from "@/components/LiveNewsCard";
import { PostCard } from "@/components/PostCard";
import { PostComposer } from "@/components/PostComposer";
import { StoriesBar } from "@/components/StoriesBar";
import { useSession } from "@/components/SessionProvider";
import { INITIAL_POSTS, INITIAL_STORIES, SUGGESTED_USERS } from "@/lib/mock-data";
import type { PostItem } from "@/types/social";

type FeedTab = "FOR_YOU" | "LIVE_NEWS" | "FOLLOWING";

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useSession();
  const [tab, setTab] = useState<FeedTab>("FOR_YOU");
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [liveItems, setLiveItems] = useState<LiveFeedItem[]>([]);
  const [liveSources, setLiveSources] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [followedIds, setFollowedIds] = useState<Set<string>>(
    () => new Set(SUGGESTED_USERS.filter((u) => u.isFollowing).map((u) => u.id))
  );

  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/posts", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { posts?: PostItem[] };
      if (Array.isArray(data.posts) && data.posts.length > 0) {
        setPosts(data.posts);
      }
    } catch {
      // Keep current posts on transient errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadLiveNews = useCallback(async () => {
    try {
      const res = await fetch("/api/live", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        items?: LiveFeedItem[];
        sources?: string[];
      };
      if (Array.isArray(data.items)) setLiveItems(data.items);
      if (Array.isArray(data.sources)) setLiveSources(data.sources);
    } catch {
      // Keep current items on transient errors
    } finally {
      setIsLoadingLive(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
    void loadLiveNews();
    const postsTimer = window.setInterval(() => void loadPosts(), 15000);
    const liveTimer = window.setInterval(() => void loadLiveNews(), 60000);
    return () => {
      window.clearInterval(postsTimer);
      window.clearInterval(liveTimer);
    };
  }, [loadPosts, loadLiveNews]);

  const handleCreatePost = (newPost: PostItem) => {
    setPosts((prev) => [newPost, ...prev]);
    setTab("FOR_YOU");
  };

  const handleDiscuss = async (item: LiveFeedItem) => {
    if (!isAuthenticated) {
      router.push("/login?next=/");
      return;
    }
    const caption = `${item.title}\n\n${item.url}\n\n#${item.community.replace("t/", "")} #LiveNews`;
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption, visibility: "PUBLIC" }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { post?: PostItem };
      if (data.post) {
        handleCreatePost(data.post);
      }
    } catch {
      // Ignore transient errors
    }
  };

  const toggleFollow = (userId: string) => {
    setFollowedIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const visiblePosts =
    tab === "FOLLOWING"
      ? posts.filter(
          (p) =>
            p.author.id === "u-me" ||
            (user && p.author.id === user.id) ||
            followedIds.has(p.author.id)
        )
      : posts;

  return (
    <AppShell>
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-3 py-4 sm:gap-6 sm:px-4 sm:py-6 xl:grid-cols-[minmax(0,1fr)_310px]">
        {/* Center Feed */}
        <div className="space-y-4 sm:space-y-5">
          {/* Feed Mode Toggle */}
          <div className="flex rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1">
            {(
              [
                { id: "FOR_YOU", label: "For You" },
                { id: "LIVE_NEWS", label: "Live News" },
                { id: "FOLLOWING", label: "Following" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition active:scale-[0.98] sm:text-sm ${
                  tab === item.id
                    ? "bg-[var(--brand)] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {item.id === "LIVE_NEWS" && (
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                )}
                {item.label}
              </button>
            ))}
          </div>

          {tab === "LIVE_NEWS" ? (
            <div className="page-enter space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-[var(--brand)]" />
                  <h2 className="text-sm font-bold">Real-Time News & Reddit Feed</h2>
                </div>
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {liveSources.length > 0 ? liveSources.join(" · ") : "Syncing live..."}
                </span>
              </div>

              {isLoadingLive ? (
                <FeedSkeleton />
              ) : liveItems.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-muted)]">
                  Live news sources are temporarily unavailable. Please try again shortly.
                </div>
              ) : (
                liveItems.map((item) => (
                  <LiveNewsCard key={item.id} item={item} onDiscuss={handleDiscuss} />
                ))
              )}
            </div>
          ) : (
            <>
              <StoriesBar stories={INITIAL_STORIES} />
              <PostComposer onCreatePost={handleCreatePost} />

              {isLoading ? (
                <FeedSkeleton />
              ) : visiblePosts.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-muted)]">
                  No posts yet in this feed. Follow more people to see their posts here!
                </div>
              ) : (
                <div className="space-y-5">
                  {visiblePosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="hidden space-y-5 xl:block">
          {/* Trending Live News Ticker */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold">
                <Flame className="h-4 w-4 text-orange-500" />
                Trending Live
              </h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-rose-500">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
                Live
              </span>
            </div>

            {liveItems.length === 0 ? (
              <div className="space-y-2.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-10 animate-pulse rounded-lg bg-[var(--surface-muted)]" />
                ))}
              </div>
            ) : (
              <ul className="space-y-3">
                {liveItems.slice(0, 5).map((item) => (
                  <li key={item.id} className="border-b border-[var(--border)] pb-2.5 last:border-b-0 last:pb-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block text-xs font-semibold leading-snug hover:text-[var(--brand)]"
                    >
                      {item.title}
                      <ExternalLink className="ml-1 inline h-3 w-3 text-[var(--text-muted)] opacity-0 transition group-hover:opacity-100" />
                    </a>
                    <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                      {item.community} &middot; {item.source} &middot; {item.score} pts
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Suggested Users */}
          <div className="sticky top-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="mb-4 text-sm font-bold">Suggested for you</h2>
            <div className="space-y-3.5">
              {SUGGESTED_USERS.map((person) => {
                const isFollowing = followedIds.has(person.id);
                return (
                  <div key={person.id} className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={person.avatarUrl}
                        alt={person.displayName}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">{person.displayName}</p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {person.mutualFriends} mutual friends
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFollow(person.id)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                        isFollowing
                          ? "border border-[var(--border)] text-[var(--text-muted)]"
                          : "bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="h-3 w-3" /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3 w-3" /> Follow
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
