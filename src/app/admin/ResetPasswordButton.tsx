"use client";

import { Eye, EyeOff, KeyRound, X } from "lucide-react";
import { useState, type FormEvent } from "react";

export function ResetPasswordButton({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);
    if (newPassword.length < 6) {
      setStatus({ type: "err", text: "Minimum 6 characters." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({ type: "err", text: data.error ?? "Failed to update password." });
        return;
      }
      setStatus({ type: "ok", text: "Password updated (stored hashed)." });
      setNewPassword("");
    } catch {
      setStatus({ type: "err", text: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setStatus(null);
        }}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] transition hover:border-[var(--brand)] hover:text-[var(--brand)] active:scale-95"
      >
        <KeyRound className="h-3 w-3" />
        Reset password
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-2.5"
    >
      <div className="relative min-w-[180px] flex-1">
        <input
          type={showPassword ? "text" : "password"}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password (min 6 chars)"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-2.5 pr-8 text-xs outline-none focus:border-[var(--brand)]"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </button>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Cancel password reset"
        className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {status && (
        <p
          className={`w-full text-[11px] font-medium ${
            status.type === "ok" ? "text-emerald-500" : "text-rose-500"
          }`}
        >
          {status.text}
        </p>
      )}
    </form>
  );
}
