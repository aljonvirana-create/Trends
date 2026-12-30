import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ADMIN_COOKIE, isAdminCookieValid } from "@/lib/admin-auth";
import { AdminLoginForm } from "./AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login | Trends",
  robots: { index: false, follow: false },
};

async function AdminLoginGate() {
  const cookieStore = await cookies();
  const configured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  if (
    configured &&
    (await isAdminCookieValid(cookieStore.get(ADMIN_COOKIE)?.value))
  ) {
    redirect("/admin");
  }
  return <AdminLoginForm configured={configured} />;
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-10 text-[var(--text)]">
      <Suspense
        fallback={
          <div className="h-80 w-full max-w-sm animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        }
      >
        <AdminLoginGate />
      </Suspense>
    </div>
  );
}
