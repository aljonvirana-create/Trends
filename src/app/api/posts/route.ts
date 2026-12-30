import { NextRequest, NextResponse } from "next/server";
import { addPost, getAllPosts } from "@/lib/posts-store";
import { getSessionUserSummary } from "@/lib/server-session";
import type { Visibility } from "@/types/social";

export async function GET() {
  const posts = await getAllPosts();
  return NextResponse.json(
    { posts },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

interface CreatePostBody {
  caption?: string;
  imageUrl?: string;
  visibility?: Visibility;
}

export async function POST(request: NextRequest) {
  const user = getSessionUserSummary(request);
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to create a post." },
      { status: 401 }
    );
  }

  let body: CreatePostBody;
  try {
    body = (await request.json()) as CreatePostBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const caption = body.caption?.trim() ?? "";
  const imageUrl = body.imageUrl?.trim() ?? "";
  if (!caption && !imageUrl) {
    return NextResponse.json(
      { error: "Write a note or add a photo URL." },
      { status: 400 }
    );
  }

  const visibility: Visibility =
    body.visibility === "FRIENDS" || body.visibility === "PRIVATE"
      ? body.visibility
      : "PUBLIC";

  const post = await addPost({
    author: user,
    caption,
    imageUrl: imageUrl || undefined,
    visibility,
  });

  return NextResponse.json({ ok: true, post }, { status: 201 });
}
