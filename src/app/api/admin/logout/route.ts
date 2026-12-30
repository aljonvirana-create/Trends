import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || request.nextUrl.origin;
  const response = NextResponse.redirect(
    new URL("/admin/login", baseUrl),
    303
  );
  response.cookies.delete(ADMIN_COOKIE);
  return response;
}
