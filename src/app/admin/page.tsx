import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminContent } from "./AdminContent";

export const metadata: Metadata = {
  title: "Admin — Login Activity | Trends",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-muted)]">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
