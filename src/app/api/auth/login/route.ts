import { NextRequest, NextResponse } from "next/server";
import { getRequestInfo, recordLogin } from "@/lib/login-store";
import {
  getUserPasswordHash,
  setUserPassword,
  verifyPassword,
} from "@/lib/user-credentials";

interface LoginBody {
  email?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Please enter both your email and password." },
      { status: 400 }
    );
  }

  try {
    const existingHash = await getUserPasswordHash(email);
    if (existingHash) {
      if (!verifyPassword(password, existingHash)) {
        return NextResponse.json(
          { error: "Incorrect password for this account." },
          { status: 401 }
        );
      }
    } else {
      await setUserPassword(email, password);
    }
  } catch (error) {
    console.error("Credential check error:", error);
  }

  const rawHandle = email.split("@")[0] || "trends.user";
  const displayName = rawHandle
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ") || "Trends User";
  const username = rawHandle.toLowerCase().replace(/[^a-z0-9._]+/g, ".") || "trends.user";

  const sessionData = {
    provider: "local" as const,
    id: `local-${username}`,
    username,
    displayName,
    email,
    avatarUrl: "",
  };

  await recordLogin({
    provider: "local",
    providerId: sessionData.id,
    name: sessionData.displayName,
    email: sessionData.email,
    ...getRequestInfo(request),
  });

  const isHttps = request.nextUrl.protocol === "https:" ||
    (process.env.NEXT_PUBLIC_APP_URL?.trim().startsWith("https://") ?? false);

  const response = NextResponse.json({ ok: true, user: sessionData });
  response.cookies.set("facenote_session", JSON.stringify(sessionData), {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  return response;
}
