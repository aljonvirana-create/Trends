import { NextRequest, NextResponse } from "next/server";

export interface SessionUser {
  provider: "facebook" | "local";
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string;
}

function toUsername(displayName: string, email: string): string {
  const source = email.split("@")[0] || displayName || "trends.user";
  return source
    .toLowerCase()
    .replace(/[^a-z0-9._]+/g, ".")
    .replace(/^\.+|\.+$/g, "") || "trends.user";
}

export async function GET(request: NextRequest) {
  const raw = request.cookies.get("facenote_session")?.value;
  if (!raw) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    if (!parsed || typeof parsed !== "object" || !parsed.id) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    const displayName = parsed.displayName?.trim() || "Trends User";
    const email = parsed.email?.trim() || "";
    const user: SessionUser = {
      provider: parsed.provider === "facebook" ? "facebook" : "local",
      id: parsed.id,
      username: parsed.username?.trim() || toUsername(displayName, email),
      displayName,
      email,
      avatarUrl: parsed.avatarUrl?.trim() || "",
    };

    return NextResponse.json(
      { authenticated: true, user },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, user: null },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
