"use client";

import { UserPlus, UserCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { FeedSkeleton } from "@/components/FeedSkeleton";
import { PostCard } from "@/components/PostCard";
import { PostComposer } from "@/components/PostComposer";
import { StoriesBar } from "@/components/StoriesBar";
import { useSession } from "@/components/SessionProvider";
import { INITIAL_POSTS, INITIAL_STORIES, SUGGESTED_USERS } from "@/lib/mock-data";
import type { PostItem } from "@/types/social";

type FeedTab = "FOR_YOU" | "FOLLOWING";

export default function HomePage() {
  const { user } = useSession();
  const [tab, setTab] = useState<FeedTab>("FOR_YOU");
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [isLoading, setIsLoading] = useState(true);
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

  useEffect(() => {
    void loadPosts();
    const timer = window.setInterval(() => {
      void loadPosts();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [loadPosts]);

  const handleCreatePost = (newPost: PostItem) => {
    setPosts((prev) => [newPost, ...prev]);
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
    tab === "FOR_YOU"
      ? posts
      : posts.filter(
          (p) =>
            p.author.id === "u-me" ||
            (user && p.author.id === user.id) ||
            followedIds.has(p.author.id)
        );

  return (
    <AppShell>
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-3 py-4 sm:gap-6 sm:px-4 sm:py-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Center Feed */}
        <div className="space-y-4 sm:space-y-5">
          {/* Feed Mode Toggle */}
          <div className="flex rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1">
            {(
              [
                { id: "FOR_YOU", label: "For You" },
                { id: "FOLLOWING", label: "Following & Friends" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 rounded-xl py-2 text-xs font-semibold transition active:scale-[0.98] sm:text-sm ${
                  tab === item.id
                    ? "bg-[var(--brand)] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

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
        </div>

        {/* Right Sidebar */}
        <aside className="hidden space-y-5 xl:block">
          <div className="sticky top-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold">Suggested for you</h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-500">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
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
