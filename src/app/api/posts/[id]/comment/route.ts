import { NextRequest, NextResponse } from "next/server";
import { commentOnPost } from "@/lib/posts-store";
import { getSessionUserSummary } from "@/lib/server-session";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = getSessionUserSummary(request);
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await context.params;
  let text = "";
  try {
    const body = (await request.json()) as { body?: string };
    text = body.body?.trim() ?? "";
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }
  if (!text) {
    return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
  }

  const updated = await commentOnPost(id, user, text);
  if (!updated) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, post: updated });
}
