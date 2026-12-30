import { NextRequest, NextResponse } from "next/server";

export type LiveCategory = "news" | "tech" | "reddit";

export interface LiveFeedItem {
  id: string;
  category: LiveCategory;
  source: string;
  community: string;
  title: string;
  url: string;
  score: number;
  commentsCount: number;
  publishedAt: string;
}

function decodeHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

async function fetchGoogleNews(limit = 8): Promise<LiveFeedItem[]> {
  try {
    const res = await fetch(
      "https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en",
      {
        headers: { "User-Agent": "TrendsApp/1.0 (+https://facenote-gold.vercel.app)" },
        next: { revalidate: 120 },
      }
    );
    if (!res.ok) return [];
    const xml = await res.text();
    const matches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, limit);

    return matches
      .map((match, idx): LiveFeedItem | null => {
        const block = match[1];
        const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
        const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "";
        const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
        const source =
          block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "Google News";
        const cleanedTitle = decodeHtml(rawTitle).replace(/\s+-\s+[^-]+$/, "");
        if (!cleanedTitle || !link) return null;
        return {
          id: `gn-${idx}-${Buffer.from(link).toString("base64").slice(0, 8)}`,
          category: "news",
          source: decodeHtml(source),
          community: "t/worldnews",
          title: cleanedTitle,
          url: decodeHtml(link),
          score: Math.max(42, 420 - idx * 37),
          commentsCount: Math.max(8, 95 - idx * 9),
          publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        };
      })
      .filter((item): item is LiveFeedItem => item !== null);
  } catch {
    return [];
  }
}

interface HnStory {
  id: number;
  title?: string;
  url?: string;
  score?: number;
  descendants?: number;
  time?: number;
  by?: string;
}

async function fetchHackerNews(limit = 8): Promise<LiveFeedItem[]> {
  try {
    const idsRes = await fetch(
      "https://hacker-news.firebaseio.com/v0/topstories.json",
      { next: { revalidate: 120 } }
    );
    if (!idsRes.ok) return [];
    const ids = (await idsRes.json()) as number[];
    const topIds = ids.slice(0, limit);

    const stories = await Promise.all(
      topIds.map(async (id) => {
        try {
          const r = await fetch(
            `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
            { next: { revalidate: 120 } }
          );
          if (!r.ok) return null;
          return (await r.json()) as HnStory;
        } catch {
          return null;
        }
      })
    );

    return stories
      .filter((s): s is HnStory => Boolean(s && s.title))
      .map((s) => ({
        id: `hn-${s.id}`,
        category: "tech" as const,
        source: "Hacker News",
        community: "t/tech",
        title: s.title ?? "",
        url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
        score: s.score ?? 1,
        commentsCount: s.descendants ?? 0,
        publishedAt: s.time
          ? new Date(s.time * 1000).toISOString()
          : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

interface RedditListing {
  data?: {
    children?: Array<{
      data?: {
        id: string;
        title?: string;
        subreddit?: string;
        score?: number;
        num_comments?: number;
        permalink?: string;
        url?: string;
        created_utc?: number;
      };
    }>;
  };
}

async function fetchRedditHot(subreddit: string, limit = 5): Promise<LiveFeedItem[]> {
  try {
    const res = await fetch(
      `https://www.reddit.com/r/${subreddit}/hot.json?limit=${limit}`,
      {
        headers: { "User-Agent": "TrendsApp/1.0 (live news aggregator)" },
        next: { revalidate: 120 },
      }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as RedditListing;
    const children = json.data?.children ?? [];
    return children
      .map((c) => c.data)
      .filter((d): d is NonNullable<typeof d> => Boolean(d && d.title && d.id))
      .map((d) => ({
        id: `rd-${d.id}`,
        category: "reddit" as const,
        source: `r/${d.subreddit ?? subreddit}`,
        community: `t/${d.subreddit ?? subreddit}`,
        title: decodeHtml(d.title ?? ""),
        url: d.permalink
          ? `https://www.reddit.com${d.permalink}`
          : d.url || "https://www.reddit.com",
        score: d.score ?? 0,
        commentsCount: d.num_comments ?? 0,
        publishedAt: d.created_utc
          ? new Date(d.created_utc * 1000).toISOString()
          : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") ?? "all";

  const [news, tech, redditWorld] = await Promise.all([
    category === "all" || category === "news" ? fetchGoogleNews(8) : Promise.resolve([]),
    category === "all" || category === "tech" ? fetchHackerNews(8) : Promise.resolve([]),
    category === "all" || category === "reddit"
      ? fetchRedditHot("worldnews", 6)
      : Promise.resolve([]),
  ]);

  const items = [...news, ...redditWorld, ...tech].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const sources = Array.from(
    new Set([
      ...(news.length ? ["Google News"] : []),
      ...(redditWorld.length ? ["Reddit"] : []),
      ...(tech.length ? ["Hacker News"] : []),
    ])
  );

  return NextResponse.json(
    {
      items,
      sources,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=60",
      },
    }
  );
}
