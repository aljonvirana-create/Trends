"use client";

import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  Lock,
  MessageCircle,
  Send,
  Share2,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSession } from "@/components/SessionProvider";
import { CURRENT_USER } from "@/lib/mock-data";
import type { PostItem, ReactionType, Visibility } from "@/types/social";

interface PostCardProps {
  post: PostItem;
}

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: "LIKE", emoji: "👍", label: "Like" },
  { type: "LOVE", emoji: "❤️", label: "Love" },
  { type: "HAHA", emoji: "😂", label: "Haha" },
  { type: "WOW", emoji: "😮", label: "Wow" },
  { type: "SAD", emoji: "😢", label: "Sad" },
  { type: "ANGRY", emoji: "😡", label: "Angry" },
];

function VisibilityIcon({ visibility }: { visibility: Visibility }) {
  if (visibility === "FRIENDS") return <Users className="h-3.5 w-3.5" aria-label="Friends only" />;
  if (visibility === "PRIVATE") return <Lock className="h-3.5 w-3.5" aria-label="Only me" />;
  return <Globe className="h-3.5 w-3.5" aria-label="Public" />;
}

function renderFormattedCaption(text: string) {
  return text.split(/(\s+)/).map((token, idx) => {
    if (token.startsWith("#") || token.startsWith("@")) {
      return (
        <span key={idx} className="font-semibold text-[var(--brand)]">
          {token}
        </span>
      );
    }
    return token;
  });
}

export function PostCard({ post }: PostCardProps) {
  const { user } = useSession();
  const activeAuthor = user
    ? {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl || CURRENT_USER.avatarUrl,
      }
    : CURRENT_USER;
  const [reaction, setReaction] = useState<ReactionType | null>(post.userReaction);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked);
  const [showPicker, setShowPicker] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(post.comments);
  const [commentInput, setCommentInput] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [heartPulse, setHeartPulse] = useState(false);

  const applyReaction = (next: ReactionType) => {
    const resolved: ReactionType | null = reaction === next ? null : next;
    if (resolved === null) {
      setReaction(null);
      setLikesCount((c) => Math.max(0, c - 1));
    } else {
      if (!reaction) setLikesCount((c) => c + 1);
      setReaction(resolved);
    }
    setShowPicker(false);
    void fetch(`/api/posts/${post.id}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reaction: resolved }),
    });
  };

  const handleDoubleTap = () => {
    if (reaction !== "LOVE") {
      if (!reaction) setLikesCount((c) => c + 1);
      setReaction("LOVE");
      void fetch(`/api/posts/${post.id}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: "LOVE" }),
      });
    }
    setHeartPulse(true);
    setTimeout(() => setHeartPulse(false), 650);
  };

  const handleAddComment = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = commentInput.trim();
    if (!body) return;
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: activeAuthor,
        body,
        createdAt: "Just now",
        likesCount: 0,
      },
    ]);
    setCommentInput("");
    void fetch(`/api/posts/${post.id}/comment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
  };

  const currentReactionMeta = REACTIONS.find((r) => r.type === reaction);
  const activeMedia = post.media[slideIndex];

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-3">
          <img
            src={post.author.avatarUrl}
            alt={post.author.displayName}
            loading="lazy"
            className="h-10 w-10 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-bold leading-tight">{post.author.displayName}</p>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <span>@{post.author.username}</span>
              <span>&middot;</span>
              <span>{post.createdAt}</span>
              <span>&middot;</span>
              <VisibilityIcon visibility={post.visibility} />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsBookmarked((prev) => !prev)}
          aria-label="Bookmark post"
          className={`rounded-lg p-2 transition ${
            isBookmarked
              ? "text-[var(--brand)]"
              : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          }`}
        >
          <Bookmark className="h-5 w-5" fill={isBookmarked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Caption */}
      {post.caption && (
        <p className="px-4 py-3 text-sm leading-relaxed">{renderFormattedCaption(post.caption)}</p>
      )}

      {/* Media Carousel */}
      {activeMedia && (
        <div
          className="relative select-none overflow-hidden bg-[var(--surface-muted)]"
          onDoubleClick={handleDoubleTap}
        >
          <img
            src={activeMedia.url}
            alt={activeMedia.alt}
            loading="lazy"
            className="max-h-[340px] w-full object-cover sm:max-h-[460px]"
          />

          {heartPulse && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10">
              <Heart className="h-20 w-20 animate-ping text-rose-500" fill="currentColor" />
            </div>
          )}

          {post.media.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() =>
                  setSlideIndex((i) => (i === 0 ? post.media.length - 1 : i - 1))
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => setSlideIndex((i) => (i + 1) % post.media.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/45 px-2.5 py-1">
                {post.media.map((item, idx) => (
                  <span
                    key={item.id}
                    className={`h-1.5 w-1.5 rounded-full ${
                      idx === slideIndex ? "bg-white" : "bg-white/45"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="relative flex items-center justify-between gap-1 border-t border-[var(--border)] px-2 py-2 sm:px-3">
        <div
          className="relative"
          onMouseEnter={() => setShowPicker(true)}
          onMouseLeave={() => setShowPicker(false)}
        >
          <button
            type="button"
            onClick={() => applyReaction(reaction ?? "LIKE")}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3 sm:text-xs ${
              reaction
                ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            {currentReactionMeta ? (
              <span>{currentReactionMeta.emoji}</span>
            ) : (
              <Heart className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{currentReactionMeta ? currentReactionMeta.label : "React"}</span>
            <span>{likesCount}</span>
          </button>

          {showPicker && (
            <div className="absolute bottom-full left-0 z-20 mb-1 flex max-w-[calc(100vw-2rem)] items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1 shadow-lg sm:gap-1 sm:px-2">
              {REACTIONS.map((r) => (
                <button
                  key={r.type}
                  type="button"
                  title={r.label}
                  onClick={() => applyReaction(r.type)}
                  className="rounded-full p-1 text-base transition hover:scale-125 sm:text-lg"
                >
                  {r.emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] sm:gap-1.5 sm:px-3 sm:text-xs"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Comment &middot;</span>
          <span>{comments.length}</span>
        </button>

        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] sm:gap-1.5 sm:px-3 sm:text-xs"
        >
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Share &middot;</span>
          <span>{post.sharesCount}</span>
        </button>
      </div>

      {/* Nested Comments */}
      {showComments && (
        <div className="space-y-3 border-t border-[var(--border)] bg-[var(--surface-muted)]/60 p-4">
          {comments.map((comment) => (
            <div key={comment.id} className="space-y-2">
              <div className="flex gap-2.5">
                <img
                  src={comment.author.avatarUrl}
                  alt={comment.author.displayName}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div className="flex-1 rounded-xl bg-[var(--surface)] px-3 py-2 text-xs">
                  <span className="font-bold">{comment.author.displayName}</span>{" "}
                  <span className="text-[var(--text-muted)]">&middot; {comment.createdAt}</span>
                  <p className="mt-1 text-sm">{renderFormattedCaption(comment.body)}</p>
                </div>
              </div>
              {comment.replies?.map((reply) => (
                <div key={reply.id} className="ml-6 flex gap-2 sm:ml-10 sm:gap-2.5">
                  <img
                    src={reply.author.avatarUrl}
                    alt={reply.author.displayName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <div className="flex-1 rounded-xl bg-[var(--surface)] px-3 py-2 text-xs">
                    <span className="font-bold">{reply.author.displayName}</span>{" "}
                    <span className="text-[var(--text-muted)]">&middot; {reply.createdAt}</span>
                    <p className="mt-1 text-sm">{renderFormattedCaption(reply.body)}</p>
                  </div>
                </div>
              ))}
            </div>
          ))}

          <form onSubmit={handleAddComment} className="flex gap-2 pt-1">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none focus:border-[var(--brand)]"
            />
            <button
              type="submit"
              aria-label="Send comment"
              className="rounded-xl bg-[var(--brand)] px-3 py-2 text-white transition hover:bg-[var(--brand-hover)]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
