import { NextRequest } from "next/server";
import type { UserSummary } from "@/types/social";

interface RawSession {
  id?: string;
  username?: string;
  displayName?: string;
  email?: string;
  avatarUrl?: string;
}

export function getSessionUserSummary(request: NextRequest): UserSummary | null {
  const raw = request.cookies.get("facenote_session")?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as RawSession;
    if (!parsed || typeof parsed !== "object" || !parsed.id) return null;
    const displayName = parsed.displayName?.trim() || "Trends User";
    const username =
      parsed.username?.trim() ||
      (parsed.email?.split("@")[0] || displayName)
        .toLowerCase()
        .replace(/[^a-z0-9._]+/g, ".") ||
      "trends.user";
    return {
      id: parsed.id,
      username,
      displayName,
      avatarUrl:
        parsed.avatarUrl?.trim() ||
        `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(displayName)}`,
    };
  } catch {
    return null;
  }
}
