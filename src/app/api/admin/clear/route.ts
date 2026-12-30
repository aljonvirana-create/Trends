import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, isAdminCookieValid } from "@/lib/admin-auth";
import { clearLogins } from "@/lib/login-store";

export async function POST(request: NextRequest) {
  const authenticated = await isAdminCookieValid(
    request.cookies.get(ADMIN_COOKIE)?.value
  );
  if (!authenticated) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  await clearLogins();
  return NextResponse.json({ ok: true });
}
