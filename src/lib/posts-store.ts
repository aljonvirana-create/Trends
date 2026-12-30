import { promises as fs } from "node:fs";
import path from "node:path";
import { INITIAL_POSTS } from "@/lib/mock-data";
import type { PostItem, ReactionType, UserSummary, Visibility } from "@/types/social";

const POSTS_KEY = "trends:posts";
const ALERTS_KEY = "trends:alerts";
const MAX_POSTS = 100;
const MAX_ALERTS = 100;

export interface StoredAlert {
  id: string;
  actor: UserSummary;
  type: "LIKE" | "COMMENT" | "NEW_POST";
  message: string;
  createdAt: string;
}

interface RedisConfig {
  url: string;
  token: string;
}

function getRedisConfig(): RedisConfig | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  )?.trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  )?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisPipeline(commands: (string | number)[][]): Promise<unknown[]> {
  const config = getRedisConfig();
  if (!config) throw new Error("Redis is not configured.");
  const res = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as Array<{ result?: unknown; error?: string }>;
  for (const row of data) {
    if (row?.error) throw new Error(row.error);
  }
  return data.map((row) => row?.result ?? null);
}

function dataFile(name: string): string {
  return path.join(process.cwd(), ".data", name);
}

async function readJsonFile<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(dataFile(name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(name: string, value: T): Promise<void> {
  const target = dataFile(name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, JSON.stringify(value, null, 2), "utf8");
}

export async function getAllPosts(): Promise<PostItem[]> {
  try {
    if (getRedisConfig()) {
      const [raw] = await redisPipeline([["GET", POSTS_KEY]]);
      if (typeof raw === "string") {
        const parsed = JSON.parse(raw) as PostItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      await redisPipeline([["SET", POSTS_KEY, JSON.stringify(INITIAL_POSTS)]]);
      return INITIAL_POSTS;
    }
    if (!process.env.VERCEL) {
      const posts = await readJsonFile<PostItem[]>("posts.json", []);
      if (posts.length > 0) return posts;
      await writeJsonFile("posts.json", INITIAL_POSTS);
      return INITIAL_POSTS;
    }
  } catch (error) {
    console.error("Failed to read posts:", error);
  }
  return INITIAL_POSTS;
}

async function saveAllPosts(posts: PostItem[]): Promise<void> {
  const trimmed = posts.slice(0, MAX_POSTS);
  if (getRedisConfig()) {
    await redisPipeline([["SET", POSTS_KEY, JSON.stringify(trimmed)]]);
    return;
  }
  if (!process.env.VERCEL) {
    await writeJsonFile("posts.json", trimmed);
  }
}

export async function pushAlert(alert: Omit<StoredAlert, "id" | "createdAt">): Promise<void> {
  const entry: StoredAlert = {
    ...alert,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  try {
    if (getRedisConfig()) {
      await redisPipeline([
        ["LPUSH", ALERTS_KEY, JSON.stringify(entry)],
        ["LTRIM", ALERTS_KEY, 0, MAX_ALERTS - 1],
      ]);
      return;
    }
    if (!process.env.VERCEL) {
      const alerts = await readJsonFile<StoredAlert[]>("alerts.json", []);
      alerts.unshift(entry);
      await writeJsonFile("alerts.json", alerts.slice(0, MAX_ALERTS));
    }
  } catch (error) {
    console.error("Failed to record alert:", error);
  }
}

export async function getAllAlerts(): Promise<StoredAlert[]> {
  try {
    if (getRedisConfig()) {
      const [raw] = await redisPipeline([["LRANGE", ALERTS_KEY, 0, MAX_ALERTS - 1]]);
      if (!Array.isArray(raw)) return [];
      return raw
        .map((item) => (typeof item === "string" ? (JSON.parse(item) as StoredAlert) : null))
        .filter((a): a is StoredAlert => a !== null);
    }
    if (!process.env.VERCEL) {
      return await readJsonFile<StoredAlert[]>("alerts.json", []);
    }
  } catch (error) {
    console.error("Failed to read alerts:", error);
  }
  return [];
}

export async function addPost(input: {
  author: UserSummary;
  caption: string;
  imageUrl?: string;
  visibility: Visibility;
}): Promise<PostItem> {
  const posts = await getAllPosts();
  const post: PostItem = {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: input.author,
    caption: input.caption,
    visibility: input.visibility,
    media: input.imageUrl
      ? [{ id: `m-${Date.now()}`, url: input.imageUrl, type: "IMAGE", alt: "Post image" }]
      : [],
    createdAt: "Just now",
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    userReaction: null,
    isBookmarked: false,
    comments: [],
  };
  await saveAllPosts([post, ...posts]);
  await pushAlert({
    actor: input.author,
    type: "NEW_POST",
    message: input.caption
      ? `shared a new post: "${input.caption.slice(0, 60)}"`
      : "shared a new photo.",
  });
  return post;
}

export async function reactToPost(
  postId: string,
  actor: UserSummary,
  reaction: ReactionType | null
): Promise<PostItem | null> {
  const posts = await getAllPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx === -1) return null;

  const target = posts[idx];
  const nextLikes =
    reaction && !target.userReaction
      ? target.likesCount + 1
      : !reaction && target.userReaction
        ? Math.max(0, target.likesCount - 1)
        : target.likesCount;

  const updated: PostItem = {
    ...target,
    likesCount: nextLikes,
    userReaction: reaction,
  };
  posts[idx] = updated;
  await saveAllPosts(posts);

  if (reaction) {
    await pushAlert({
      actor,
      type: "LIKE",
      message: `reacted ${reaction.toLowerCase()} to ${target.author.displayName}'s post.`,
    });
  }
  return updated;
}

export async function commentOnPost(
  postId: string,
  author: UserSummary,
  body: string
): Promise<PostItem | null> {
  const posts = await getAllPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx === -1) return null;

  const target = posts[idx];
  const updated: PostItem = {
    ...target,
    commentsCount: target.comments.length + 1,
    comments: [
      ...target.comments,
      {
        id: `c-${Date.now()}`,
        author,
        body,
        createdAt: "Just now",
        likesCount: 0,
      },
    ],
  };
  posts[idx] = updated;
  await saveAllPosts(posts);
  await pushAlert({
    actor: author,
    type: "COMMENT",
    message: `commented: "${body.slice(0, 60)}"`,
  });
  return updated;
}
