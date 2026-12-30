import { NextRequest, NextResponse } from "next/server";
import { createSignedOAuthState } from "@/lib/oauth-state";

export async function GET(request: NextRequest) {
  const appId = process.env.FACEBOOK_APP_ID?.trim();
  const appSecret = process.env.FACEBOOK_APP_SECRET?.trim();
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || request.nextUrl.origin
  ).replace(/\/+$/, "");

  if (!appId || !appSecret) {
    return NextResponse.redirect(
      new URL("/login?error=missing_config", baseUrl)
    );
  }

  const redirectUri = `${baseUrl}/api/auth/facebook/callback`;
  const state = await createSignedOAuthState(appSecret);
  const isHttps = baseUrl.startsWith("https://");

  const scope =
    process.env.FACEBOOK_REQUEST_EMAIL === "true"
      ? "email,public_profile"
      : "public_profile";

  const oauthUrl = new URL("https://www.facebook.com/v19.0/dialog/oauth");
  oauthUrl.searchParams.set("client_id", appId);
  oauthUrl.searchParams.set("redirect_uri", redirectUri);
  oauthUrl.searchParams.set("scope", scope);
  oauthUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(oauthUrl);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.cookies.set("fn_oauth_state", state, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    maxAge: 900,
    path: "/",
  });
  return response;
}
