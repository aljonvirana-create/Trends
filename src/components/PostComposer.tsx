"use client";

import { useRouter } from "next/navigation";
import { Globe, Image as ImageIcon, Lock, Send, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSession } from "@/components/SessionProvider";
import { CURRENT_USER } from "@/lib/mock-data";
import type { PostItem, Visibility } from "@/types/social";

interface PostComposerProps {
  onCreatePost: (post: PostItem) => void;
}

const VISIBILITY_OPTIONS: { value: Visibility; label: string; icon: typeof Globe }[] = [
  { value: "PUBLIC", label: "Public", icon: Globe },
  { value: "FRIENDS", label: "Friends", icon: Users },
  { value: "PRIVATE", label: "Only Me", icon: Lock },
];

export function PostComposer({ onCreatePost }: PostComposerProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useSession();
  const activeAuthor = user
    ? {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl || CURRENT_USER.avatarUrl,
      }
    : CURRENT_USER;

  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const trimmed = caption.trim();
    const trimmedImg = imageUrl.trim();
    if (!trimmed && !trimmedImg) return;

    if (!isAuthenticated) {
      router.push("/login?next=/");
      return;
    }

    setIsPosting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: trimmed,
          imageUrl: trimmedImg || undefined,
          visibility,
        }),
      });
      const data = (await res.json()) as { post?: PostItem; error?: string };
      if (!res.ok || !data.post) {
        setError(data.error ?? "Could not publish post.");
        return;
      }
      onCreatePost(data.post);
      setCaption("");
      setImageUrl("");
      setShowImageInput(false);
    } catch {
      setError("Network error while posting.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4"
    >
      <div className="flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeAuthor.avatarUrl}
          alt={activeAuthor.displayName}
          referrerPolicy="no-referrer"
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={2}
          placeholder="What's on your mind? Share a note or #topic..."
          className="w-full resize-none rounded-xl bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm outline-none ring-1 ring-transparent transition placeholder:text-[var(--text-muted)] focus:ring-[var(--brand)]"
        />
      </div>

      {showImageInput && (
        <div className="mt-3 sm:pl-[52px]">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Paste an image URL (https://...)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
          />
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs font-medium text-rose-500 sm:pl-[52px]">{error}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowImageInput((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--brand)] active:scale-95"
          >
            <ImageIcon className="h-4 w-4" />
            Photo
          </button>

          <label className="sr-only" htmlFor="post-visibility">
            Post visibility
          </label>
          <select
            id="post-visibility"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as Visibility)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] outline-none"
          >
            {VISIBILITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isPosting || (!caption.trim() && !imageUrl.trim())}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {isPosting ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
