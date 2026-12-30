"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, Grid, List, Tag, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { useSession } from "@/components/SessionProvider";
import { CURRENT_USER, INITIAL_POSTS, SUGGESTED_USERS } from "@/lib/mock-data";

type ProfileTab = "POSTS" | "MEDIA" | "TAGGED" | "FRIENDS";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useSession();
  const [activeTab, setActiveTab] = useState<ProfileTab>("POSTS");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/profile");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl px-3 py-4 sm:px-4 sm:py-6">
          <div className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        </div>
      </AppShell>
    );
  }

  const mediaItems = INITIAL_POSTS.flatMap((p) => p.media);

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-3 py-4 sm:px-4 sm:py-6">
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {/* Cover Photo */}
          <div className="h-36 w-full overflow-hidden bg-[var(--surface-muted)] sm:h-56">
            <img
              src={CURRENT_USER.coverUrl}
              alt="Cover photo"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Profile Info */}
          <div className="px-4 pb-5 sm:px-6 sm:pb-6">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-3 sm:-mt-12 sm:gap-4">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-full border-4 border-[var(--surface)] object-cover shadow-md sm:h-28 sm:w-28"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[var(--surface)] bg-[var(--brand-soft)] text-2xl font-black text-[var(--brand)] shadow-md sm:h-28 sm:w-28 sm:text-3xl">
                  {(user.displayName || "U").slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold transition hover:bg-[var(--surface-muted)] active:scale-95"
              >
                Edit profile
              </button>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold">{user.displayName}</h1>
                <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--brand)]">
                  {user.provider === "facebook" ? "Facebook" : "Email"}
                </span>
              </div>
              <p className="text-sm text-[var(--text-muted)]">@{user.username}</p>
              {user.email && (
                <p className="mt-1 text-xs text-[var(--text-muted)]">{user.email}</p>
              )}
              <p className="mt-2 max-w-xl text-sm leading-relaxed">{CURRENT_USER.bio}</p>
              <a
                href={CURRENT_USER.websiteUrl}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {CURRENT_USER.websiteUrl.replace(/^https?:\/\//, "")}
              </a>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border)] pt-4 text-xs sm:mt-5 sm:gap-6 sm:text-sm">
              <div>
                <span className="font-bold">{CURRENT_USER.friendsCount}</span>{" "}
                <span className="text-[var(--text-muted)]">Friends</span>
              </div>
              <div>
                <span className="font-bold">{CURRENT_USER.followersCount}</span>{" "}
                <span className="text-[var(--text-muted)]">Followers</span>
              </div>
              <div>
                <span className="font-bold">{CURRENT_USER.followingCount}</span>{" "}
                <span className="text-[var(--text-muted)]">Following</span>
              </div>
            </div>
          </div>

          {/* Profile Tabs */}
          <div className="flex border-t border-[var(--border)]">
            {(
              [
                { id: "POSTS", label: "Posts", icon: List },
                { id: "MEDIA", label: "Media", icon: Grid },
                { id: "TAGGED", label: "Tagged", icon: Tag },
                { id: "FRIENDS", label: "Friends", icon: Users },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-1 flex-col items-center justify-center gap-1 border-b-2 py-2.5 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:py-3 sm:text-xs ${
                  activeTab === id
                    ? "border-[var(--brand)] text-[var(--brand)]"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div key={activeTab} className="page-enter mt-6">
          {activeTab === "POSTS" && (
            <div className="space-y-5">
              {INITIAL_POSTS.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          {activeTab === "MEDIA" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {mediaItems.map((item) => (
                <img
                  key={item.id}
                  src={item.url}
                  alt={item.alt}
                  loading="lazy"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          )}

          {activeTab === "TAGGED" && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-muted)]">
              No tagged posts yet.
            </div>
          )}

          {activeTab === "FRIENDS" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SUGGESTED_USERS.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <img
                    src={friend.avatarUrl}
                    alt={friend.displayName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold">{friend.displayName}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      @{friend.username} &middot; {friend.mutualFriends} mutual
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
