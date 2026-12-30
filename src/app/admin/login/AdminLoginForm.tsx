"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!password) {
      setError("Please enter the admin password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Sign-in failed. Please try again.");
        setIsSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-lg sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight">Trends Admin</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Sign in to view login activity
          </p>
        </div>
      </div>

      {!configured ? (
        <div className="space-y-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-amber-700 dark:text-amber-300">
            <strong className="font-bold">ADMIN_PASSWORD is not set.</strong> Add it to
            your environment variables and redeploy to unlock this page.
          </p>
          <p>
            <strong className="text-[var(--text)]">On Vercel:</strong> Project &rarr;
            Settings &rarr; Environment Variables &rarr; add{" "}
            <code className="rounded bg-[var(--surface-muted)] px-1 py-0.5">
              ADMIN_PASSWORD
            </code>{" "}
            with a strong password, then redeploy.
          </p>
          <p>
            <strong className="text-[var(--text)]">Locally:</strong> add{" "}
            <code className="rounded bg-[var(--surface-muted)] px-1 py-0.5">
              ADMIN_PASSWORD=your-password
            </code>{" "}
            to <code className="rounded bg-[var(--surface-muted)] px-1 py-0.5">facenote/.env.local</code>{" "}
            and restart <code>npm run dev</code>.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-rose-500">
              {error}
            </div>
          )}
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Admin password"
              autoComplete="current-password"
              autoFocus
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] py-3 text-sm font-bold text-white transition hover:bg-[var(--brand-hover)] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {isSubmitting ? "Signing in..." : "Open Admin Dashboard"}
          </button>
        </form>
      )}

      <div className="mt-5 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Trends
        </Link>
      </div>
    </section>
  );
}
