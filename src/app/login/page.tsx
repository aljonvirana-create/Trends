"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSession } from "@/components/SessionProvider";
import { useTheme } from "@/components/ThemeProvider";

const ERROR_MESSAGES: Record<string, string> = {
  missing_config:
    "Real Facebook Login needs FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in facenote/.env.local. Add http://localhost:3000/api/auth/facebook/callback to your Meta App's Valid OAuth Redirect URIs, then restart the dev server.",
  oauth_state: "Facebook login state mismatch. Please try again.",
  oauth_denied: "Facebook login was cancelled or denied.",
  token_exchange: "Could not exchange the Facebook authorization code for a token.",
  no_token: "Facebook did not return an access token.",
  profile_fetch: "Could not fetch your Facebook profile details.",
  oauth_failed: "Facebook sign-in failed unexpectedly. Please try again.",
};

function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useSession();

  const urlError = searchParams.get("error");
  const urlReason = searchParams.get("reason");
  const nextPath = searchParams.get("next");
  const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : "/";

  const baseError = urlError ? (ERROR_MESSAGES[urlError] ?? ERROR_MESSAGES.oauth_failed) : "";
  const initialError = baseError && urlReason ? `${baseError} (${urlReason})` : baseError;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset submit state if /login is restored from Next.js router cache or browser bfcache
  useEffect(() => {
    setIsSubmitting(false);
    const onPageShow = () => setIsSubmitting(false);
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Sign-in failed. Please try again.");
        setIsSubmitting(false);
        return;
      }

      await refreshSession();
      setIsSubmitting(false);
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-enter rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-lg sm:p-6">
      {nextPath && !error && (
        <div className="mb-4 rounded-xl border border-[var(--brand)]/30 bg-[var(--brand-soft)]/50 px-3.5 py-2.5 text-xs font-medium text-[var(--brand)]">
          Sign in first to access that page.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-rose-500">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          autoComplete="email"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20"
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] py-3 pl-4 pr-11 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] transition hover:text-[var(--text)] active:scale-95"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[var(--brand)] py-3 text-sm font-bold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98] disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Log in to Trends"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        or
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <a
        href="/api/auth/facebook"
        className="block w-full rounded-xl bg-[var(--accent)] py-3 text-center text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.98]"
      >
        Continue with Facebook
      </a>

      <div className="mt-5 text-center">
        <Link href="/" className="text-xs font-semibold text-[var(--brand)] hover:underline">
          Preview the Trends Feed &rarr;
        </Link>
      </div>
    </section>
  );
}

export default function LoginPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <div className="flex justify-end p-4">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-muted)] transition hover:text-[var(--text)] active:scale-95"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>

      <main className="flex flex-1 items-center justify-center px-4 pb-10 sm:px-6 sm:pb-16">
        <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
          <section className="page-enter text-center md:text-left">
            <div className="mb-3 inline-flex items-center gap-2.5 sm:mb-4 sm:gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)] text-base font-black text-white shadow-sm sm:h-12 sm:w-12 sm:text-lg">
                TR
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand)] sm:text-4xl md:text-5xl">
                Trends
              </h1>
            </div>
            <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg md:text-xl">
              Share quick notes, visual stories, and moments with your friends and favorite creators.
            </p>
          </section>

          <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />}>
            <LoginCard />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
