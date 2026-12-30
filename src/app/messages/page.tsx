"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/components/AppShell";
import { useSession } from "@/components/SessionProvider";
import { SUGGESTED_USERS } from "@/lib/mock-data";

interface ChatMessage {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
}

const INITIAL_CHATS: Record<string, ChatMessage[]> = {
  "u-1": [
    { id: "m-1", sender: "them", text: "Hey! Did you see the new carousel layout?", time: "9:12 AM" },
    { id: "m-2", sender: "me", text: "Yes, looks super crisp on mobile!", time: "9:14 AM" },
  ],
  "u-3": [
    { id: "m-3", sender: "them", text: "Want to test dark mode contrast together later?", time: "Yesterday" },
  ],
};

export default function MessagesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useSession();
  const [selectedId, setSelectedId] = useState<string>("u-1");
  const [showMobileThread, setShowMobileThread] = useState(false);
  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>(INITIAL_CHATS);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/messages");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <AppShell>
        <div className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
          <div className="h-[460px] animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        </div>
      </AppShell>
    );
  }

  const activeUser = SUGGESTED_USERS.find((u) => u.id === selectedId) ?? SUGGESTED_USERS[0];
  const messages = threads[activeUser.id] ?? [];

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setThreads((prev) => ({
      ...prev,
      [activeUser.id]: [
        ...(prev[activeUser.id] ?? []),
        { id: `msg-${Date.now()}`, sender: "me", text, time: "Just now" },
      ],
    }));
    setDraft("");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
        <div className="grid h-[calc(100vh-180px)] min-h-[420px] grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] md:grid-cols-[260px_1fr] lg:h-[calc(100vh-64px)]">
          {/* Conversation list */}
          <aside
            className={`border-r border-[var(--border)] overflow-y-auto ${
              showMobileThread ? "hidden md:block" : "block"
            }`}
          >
            <div className="border-b border-[var(--border)] p-4">
              <h1 className="text-lg font-extrabold">Messages</h1>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {SUGGESTED_USERS.map((user) => {
                const isSelected = user.id === activeUser.id;
                const lastMsg = (threads[user.id] ?? []).at(-1);
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(user.id);
                      setShowMobileThread(true);
                    }}
                    className={`flex w-full items-center gap-3 p-3.5 text-left transition ${
                      isSelected ? "bg-[var(--brand-soft)]/60" : "hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{user.displayName}</p>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {lastMsg ? lastMsg.text : "Start a conversation"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active thread */}
          <section
            className={`flex min-h-0 flex-col ${
              showMobileThread ? "flex" : "hidden md:flex"
            }`}
          >
            <header className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
              <button
                type="button"
                aria-label="Back to conversations"
                onClick={() => setShowMobileThread(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] md:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <img
                src={activeUser.avatarUrl}
                alt={activeUser.displayName}
                className="h-9 w-9 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-bold">{activeUser.displayName}</p>
                <p className="text-xs text-[var(--text-muted)]">@{activeUser.username}</p>
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <p className="py-12 text-center text-xs text-[var(--text-muted)]">
                  Say hello to {activeUser.displayName}!
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm ${
                        msg.sender === "me"
                          ? "bg-[var(--brand)] text-white"
                          : "bg-[var(--surface-muted)] text-[var(--text)]"
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          msg.sender === "me" ? "text-white/75" : "text-[var(--text-muted)]"
                        }`}
                      >
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[var(--border)] p-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${activeUser.displayName}...`}
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand)]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="rounded-xl bg-[var(--brand)] p-2.5 text-white transition hover:bg-[var(--brand-hover)]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
