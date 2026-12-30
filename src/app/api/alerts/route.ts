import { NextRequest, NextResponse } from "next/server";
import { getAllAlerts } from "@/lib/posts-store";
import { getSessionUserSummary } from "@/lib/server-session";

export async function GET(request: NextRequest) {
  const user = getSessionUserSummary(request);
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const alerts = await getAllAlerts();
  return NextResponse.json(
    { alerts },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
