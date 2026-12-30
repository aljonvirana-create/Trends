"use client";

import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Sparkles, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useSession } from "@/components/SessionProvider";
import { SUGGESTED_USERS } from "@/lib/mock-data";
import type { UserSummary } from "@/types/social";

interface LiveAlert {
  id: string;
  actor: UserSummary;
  type: "LIKE" | "COMMENT" | "NEW_POST" | "FRIEND_REQUEST";
  message: string;
  createdAt: string;
}

const STARTER_ALERTS: LiveAlert[] = [
  {
    id: "starter-fr-1",
    actor: SUGGESTED_USERS[1],
    type: "FRIEND_REQUEST",
    message: "sent you a friend request.",
    createdAt: "12m ago",
  },
];

function formatAlertTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return date.toLocaleDateString();
}

export default function AlertsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useSession();
  const [alerts, setAlerts] = useState<LiveAlert[]>(STARTER_ALERTS);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [handledRequests, setHandledRequests] = useState<
    Record<string, "accepted" | "declined">
  >({});

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/alerts");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    fetch("/api/alerts", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { alerts: [] }))
      .then((data: { alerts?: LiveAlert[] }) => {
        if (!active) return;
        const live = Array.isArray(data.alerts) ? data.alerts : [];
        setAlerts([...live, ...STARTER_ALERTS]);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingAlerts(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
          <div className="h-56 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-extrabold sm:text-2xl">Alerts</h1>
          <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand)]">
            Live
          </span>
        </div>

        {loadingAlerts ? (
          <div className="h-44 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        ) : (
          <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            {alerts.map((alert) => {
              const status = handledRequests[alert.id];
              return (
                <div key={alert.id} className="flex items-start gap-3 p-4">
                  <div className="relative shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={alert.actor.avatarUrl}
                      alt={alert.actor.displayName}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--brand)] text-white">
                      {alert.type === "LIKE" && <Heart className="h-2.5 w-2.5" />}
                      {alert.type === "COMMENT" && <MessageCircle className="h-2.5 w-2.5" />}
                      {alert.type === "NEW_POST" && <Sparkles className="h-2.5 w-2.5" />}
                      {alert.type === "FRIEND_REQUEST" && <UserPlus className="h-2.5 w-2.5" />}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug">
                      <span className="font-bold">{alert.actor.displayName}</span>{" "}
                      {alert.message}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {formatAlertTime(alert.createdAt)}
                    </p>

                    {alert.type === "FRIEND_REQUEST" && (
                      <div className="mt-2.5 flex gap-2">
                        {status ? (
                          <span className="text-xs font-semibold text-[var(--text-muted)]">
                            {status === "accepted" ? "Request accepted" : "Request declined"}
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setHandledRequests((prev) => ({
                                  ...prev,
                                  [alert.id]: "accepted",
                                }))
                              }
                              className="rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-95"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHandledRequests((prev) => ({
                                  ...prev,
                                  [alert.id]: "declined",
                                }))
                              }
                              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] active:scale-95"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
