import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  computeAdminToken,
  getAdminPassword,
  isSameSecret,
} from "@/lib/admin-auth";

interface AdminLoginBody {
  password?: string;
}

export async function POST(request: NextRequest) {
  const password = getAdminPassword();
  if (!password) {
    return NextResponse.json(
      {
        error:
          "ADMIN_PASSWORD is not configured. Add it to your environment variables, then redeploy.",
      },
      { status: 503 }
    );
  }

  let body: AdminLoginBody;
  try {
    body = (await request.json()) as AdminLoginBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const provided = typeof body.password === "string" ? body.password : "";
  if (!provided) {
    return NextResponse.json(
      { error: "Please enter the admin password." },
      { status: 400 }
    );
  }

  if (!isSameSecret(provided, password)) {
    return NextResponse.json(
      { error: "Incorrect admin password." },
      { status: 401 }
    );
  }

  const token = await computeAdminToken(password);
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  return response;
}
