import { NextRequest, NextResponse } from "next/server";
import { getRequestInfo, recordLogin } from "@/lib/login-store";
import { verifyOAuthState } from "@/lib/oauth-state";

interface FacebookTokenResponse {
  access_token?: string;
  error?: {
    message?: string;
    type?: string;
    code?: number;
  };
}

interface FacebookMeResponse {
  id?: string;
  name?: string;
  email?: string;
  picture?: {
    data?: {
      url?: string;
    };
  };
}

export async function GET(request: NextRequest) {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || request.nextUrl.origin
  ).replace(/\/+$/, "");
  const isHttps = baseUrl.startsWith("https://");

  const fbError = request.nextUrl.searchParams.get("error");
  if (fbError) {
    const fbDesc = request.nextUrl.searchParams.get("error_description") ?? fbError;
    return NextResponse.redirect(
      new URL(
        `/login?error=oauth_denied&reason=${encodeURIComponent(fbDesc)}`,
        baseUrl
      )
    );
  }

  const appId = process.env.FACEBOOK_APP_ID?.trim();
  const appSecret = process.env.FACEBOOK_APP_SECRET?.trim();
  if (!appId || !appSecret) {
    return NextResponse.redirect(
      new URL("/login?error=missing_config", baseUrl)
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const storedState = request.cookies.get("fn_oauth_state")?.value;

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_state&reason=no_code", baseUrl)
    );
  }
  if (!state) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_state&reason=no_state", baseUrl)
    );
  }

  // Accept either matching cookie OR valid HMAC-signed, non-expired state token
  // so embedded webviews/browsers that drop cross-site cookies still complete OAuth safely.
  const cookieMatches = Boolean(storedState && state === storedState);
  const signatureValid = await verifyOAuthState(state, appSecret);
  if (!cookieMatches && !signatureValid) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_state&reason=invalid_state", baseUrl)
    );
  }

  const redirectUri = `${baseUrl}/api/auth/facebook/callback`;

  try {
    const tokenUrl = new URL(
      "https://graph.facebook.com/v19.0/oauth/access_token"
    );
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("client_secret", appSecret);
    tokenUrl.searchParams.set("code", code);

    const tokenRes = await fetch(tokenUrl.toString(), { cache: "no-store" });
    const tokenData = (await tokenRes.json()) as FacebookTokenResponse;
    if (!tokenRes.ok || !tokenData.access_token) {
      const reason = tokenData.error?.message ?? `http_${tokenRes.status}`;
      return NextResponse.redirect(
        new URL(
          `/login?error=token_exchange&reason=${encodeURIComponent(reason)}`,
          baseUrl
        )
      );
    }

    const meUrl = new URL("https://graph.facebook.com/v19.0/me");
    meUrl.searchParams.set("fields", "id,name,email,picture.type(large)");
    meUrl.searchParams.set("access_token", tokenData.access_token);

    const meRes = await fetch(meUrl.toString(), { cache: "no-store" });
    if (!meRes.ok) {
      return NextResponse.redirect(
        new URL(`/login?error=profile_fetch&reason=http_${meRes.status}`, baseUrl)
      );
    }

    const profile = (await meRes.json()) as FacebookMeResponse;
    const sessionData = {
      provider: "facebook",
      id: profile.id ?? "fb-user",
      displayName: profile.name ?? "Trends User",
      email: profile.email ?? "",
      avatarUrl: profile.picture?.data?.url ?? "",
    };

    await recordLogin({
      provider: "facebook",
      providerId: profile.id ?? "",
      name: sessionData.displayName,
      email: sessionData.email,
      avatarUrl: sessionData.avatarUrl,
      ...getRequestInfo(request),
    });

    const response = NextResponse.redirect(new URL("/", baseUrl));
    response.headers.set("Cache-Control", "no-store, max-age=0");
    response.cookies.delete("fn_oauth_state");
    response.cookies.set("facenote_session", JSON.stringify(sessionData), {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/login?error=oauth_failed", baseUrl));
  }
}
