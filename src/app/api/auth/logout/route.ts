import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const acceptsJson = request.headers.get("accept")?.includes("application/json");
  if (acceptsJson) {
    const response = NextResponse.json({ ok: true });
    response.cookies.delete("facenote_session");
    return response;
  }

  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || request.nextUrl.origin
  ).replace(/\/+$/, "");
  const response = NextResponse.redirect(new URL("/login", baseUrl), 303);
  response.cookies.delete("facenote_session");
  return response;
}
