"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Compass,
  Home,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  Sun,
  User,
} from "lucide-react";
import type { ReactNode } from "react";
import { useSession } from "@/components/SessionProvider";
import { useTheme } from "@/components/ThemeProvider";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
  requiresAuth?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/messages", label: "Messages", icon: MessageCircle, requiresAuth: true },
  { href: "/alerts", label: "Alerts", icon: Bell, requiresAuth: true },
  { href: "/profile", label: "Profile", icon: User, requiresAuth: true },
];

function UserAvatar({
  name,
  avatarUrl,
  size = "sm",
}: {
  name: string;
  avatarUrl: string;
  size?: "xs" | "sm";
}) {
  const dim = size === "xs" ? "h-7 w-7 text-[11px]" : "h-9 w-9 text-xs";
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${dim} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] font-bold text-[var(--brand)]`}
    >
      {(name || "U").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isLoading, logout } = useSession();

  const resolveHref = (item: NavItem) => {
    if (item.requiresAuth && !isLoading && !isAuthenticated) {
      return `/login?next=${encodeURIComponent(item.href)}`;
    }
    return item.href;
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Mobile / Tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2.5 backdrop-blur sm:px-4 sm:py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-[var(--brand)] transition active:scale-95">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-xs font-black text-white">
            TR
          </span>
          Trends
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-[var(--border)] p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] active:scale-95"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isLoading ? (
            <div className="h-8 w-16 animate-pulse rounded-lg bg-[var(--surface-muted)]" />
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                aria-label="My profile"
                className="transition active:scale-95"
              >
                <UserAvatar name={user.displayName} avatarUrl={user.avatarUrl} size="xs" />
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] active:scale-95"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-95"
            >
              Log in
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl">
        {/* Persistent Desktop Left Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] px-4 py-6 lg:flex">
          <div>
            <Link href="/" className="mb-8 flex items-center gap-3 px-2 transition active:scale-[0.98]">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-sm font-black text-white shadow-sm">
                TR
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-[var(--brand)]">
                Trends
              </span>
            </Link>

            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const { href, label, icon: Icon } = item;
                const isActive =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={label}
                    href={resolveHref(item)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${
                      isActive
                        ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                        : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text)] active:scale-[0.98]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>

            {isLoading ? (
              <div className="h-12 animate-pulse rounded-xl bg-[var(--surface-muted)]" />
            ) : isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-rose-500 active:scale-[0.98]"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>

                <Link
                  href="/profile"
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[var(--surface-muted)] active:scale-[0.98]"
                >
                  <UserAvatar name={user.displayName} avatarUrl={user.avatarUrl} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.displayName}</p>
                    <p className="truncate text-xs text-[var(--text-muted)]">@{user.username}</p>
                  </div>
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
              >
                <LogIn className="h-4 w-4" />
                Log in to Trends
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content with smooth page entrance animation */}
        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile & Tablet Bottom Nav (< 1024px) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--border)] bg-[var(--surface)]/95 px-1 py-2 backdrop-blur lg:hidden">
        {NAV_ITEMS.map((item) => {
          const { href, label, icon: Icon } = item;
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={label}
              href={resolveHref(item)}
              aria-label={label}
              className={`flex min-w-[52px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium transition active:scale-95 sm:px-3 sm:text-[11px] ${
                isActive ? "text-[var(--brand)]" : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
