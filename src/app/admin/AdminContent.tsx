import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  Activity,
  Clock,
  Globe,
  LogOut,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { ADMIN_COOKIE, isAdminCookieValid } from "@/lib/admin-auth";
import { getLogins, type LoginEvent } from "@/lib/login-store";
import { ResetPasswordButton } from "./ResetPasswordButton";

function formatUtc(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return `${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date)} UTC`;
}

function locationLabel(event: LoginEvent): string {
  return [event.city, event.country].filter(Boolean).join(", ") || "Unknown location";
}

function providerLabel(provider: LoginEvent["provider"]): string {
  return provider === "facebook" ? "Facebook" : "Email";
}

function EventAvatar({ event }: { event: LoginEvent }) {
  if (event.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={event.avatarUrl}
        alt={event.name || "User avatar"}
        referrerPolicy="no-referrer"
        className="h-11 w-11 shrink-0 rounded-full border border-[var(--border)] object-cover"
      />
    );
  }
  return (
    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-sm font-black text-[var(--brand)]">
      {(event.name || event.email || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

function StorageNotice({ storage }: { storage: "redis" | "file" | "unconfigured" }) {
  if (storage === "unconfigured") {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
        <p className="font-bold">Login storage is not connected yet.</p>
        <p className="mt-1">
          On Vercel: open your project &rarr; <strong>Storage</strong> (or Marketplace)
          &rarr; add <strong>Upstash Redis</strong> (free tier) &rarr; connect it to this
          project. Vercel adds <code>UPSTASH_REDIS_REST_URL</code> and{" "}
          <code>UPSTASH_REDIS_REST_TOKEN</code> automatically. Then go to{" "}
          <strong>Deployments &rarr; Redeploy</strong> so logins start being saved.
        </p>
      </div>
    );
  }
  if (storage === "file") {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
        Local mode: logins are saved to <code>facenote/.data/logins.json</code>. On
        Vercel, connect Upstash Redis to persist them in production.
      </div>
    );
  }
  return null;
}

export async function AdminContent() {
  const cookieStore = await cookies();
  const authenticated = await isAdminCookieValid(
    cookieStore.get(ADMIN_COOKIE)?.value
  );
  if (!authenticated) {
    redirect("/admin/login");
  }

  const { events, storage } = await getLogins();

  const totalLogins = events.length;
  const uniqueUsers = new Set(
    events.map(
      (event) =>
        `${event.provider}:${event.providerId || event.email || event.name}`
    )
  ).size;
  const facebookLogins = events.filter(
    (event) => event.provider === "facebook"
  ).length;
  const lastLogin = events[0];

  const stats = [
    { label: "Total logins", value: String(totalLogins), icon: Activity },
    { label: "Unique users", value: String(uniqueUsers), icon: Users },
    { label: "Facebook logins", value: String(facebookLogins), icon: ShieldCheck },
    {
      label: "Last login",
      value: lastLogin ? formatUtc(lastLogin.loggedInAt) : "—",
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold tracking-tight">Trends Admin</p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Login activity dashboard
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form action="/api/admin/logout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:py-7">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Who logged in
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)] sm:text-sm">
            Every successful Facebook and email sign-in on Trends, newest first.
          </p>
        </div>

        <StorageNotice storage={storage} />

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <Icon className="h-4 w-4" />
                <p className="text-[11px] font-semibold uppercase tracking-wide">
                  {label}
                </p>
              </div>
              <p className="mt-2 text-lg font-extrabold leading-snug break-words sm:text-xl">
                {value}
              </p>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold">Login history</h2>
            <span className="text-[11px] text-[var(--text-muted)]">
              Showing {events.length} of up to 500 recent logins
            </span>
          </div>

          {events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-10 text-center">
              <UserRound className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
              <p className="mt-3 text-sm font-bold">No logins recorded yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--text-muted)]">
                When someone signs in with Facebook or email on Trends, their name,
                email, time, and approximate location will show up here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {events.map((event) => (
                <li
                  key={event.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4"
                >
                  <div className="flex items-start gap-3">
                    <EventAvatar event={event} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold">
                          {event.name || "Unknown user"}
                        </p>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            event.provider === "facebook"
                              ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                              : "bg-[var(--brand-soft)] text-[var(--brand)]"
                          }`}
                        >
                          {providerLabel(event.provider)}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {event.email || "No email shared"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatUtc(event.loggedInAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Globe className="h-3.5 w-3.5" />
                          {locationLabel(event)}
                        </span>
                        <span>IP: {event.ip}</span>
                        {event.provider === "facebook" && event.providerId && (
                          <span>FB ID: {event.providerId}</span>
                        )}
                      </div>
                      {event.userAgent && (
                        <p
                          className="mt-1.5 truncate text-[11px] text-[var(--text-muted)]"
                          title={event.userAgent}
                        >
                          {event.userAgent}
                        </p>
                      )}
                      {event.provider === "local" && event.email && (
                        <ResetPasswordButton email={event.email} />
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
