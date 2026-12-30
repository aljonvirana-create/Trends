import { NextRequest, NextResponse } from "next/server";
import { reactToPost } from "@/lib/posts-store";
import { getSessionUserSummary } from "@/lib/server-session";
import type { ReactionType } from "@/types/social";

const VALID: ReactionType[] = ["LIKE", "LOVE", "HAHA", "WOW", "SAD", "ANGRY"];

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = getSessionUserSummary(request);
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await context.params;
  let reaction: ReactionType | null = null;
  try {
    const body = (await request.json()) as { reaction?: string | null };
    if (body.reaction && VALID.includes(body.reaction as ReactionType)) {
      reaction = body.reaction as ReactionType;
    }
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const updated = await reactToPost(id, user, reaction);
  if (!updated) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, post: updated });
}
