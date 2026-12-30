import { promises as fs } from "node:fs";
import path from "node:path";

export type LoginProvider = "facebook" | "local";
export type LoginStorage = "redis" | "file" | "unconfigured";

export interface LoginEvent {
  id: string;
  provider: LoginProvider;
  providerId: string;
  name: string;
  email: string;
  avatarUrl: string;
  loggedInAt: string;
  ip: string;
  country: string;
  city: string;
  userAgent: string;
}

export interface NewLoginEvent {
  provider: LoginProvider;
  providerId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  ip?: string;
  country?: string;
  city?: string;
  userAgent?: string;
}

export const MAX_LOGIN_EVENTS = 500;
const LOGIN_KEY = "trends:logins";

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

export function getLoginStorage(): LoginStorage {
  if (getRedisConfig()) return "redis";
  if (process.env.VERCEL) return "unconfigured";
  return "file";
}

export function getRequestInfo(request: Request) {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for") ?? "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown";
  let city = headers.get("x-vercel-ip-city") ?? "";
  try {
    city = decodeURIComponent(city);
  } catch {
    // Keep the raw header value if it is not URI encoded.
  }
  return {
    ip,
    country: headers.get("x-vercel-ip-country") ?? "",
    city,
    userAgent: headers.get("user-agent") ?? "",
  };
}

async function redisPipeline(
  commands: (string | number)[][]
): Promise<Array<{ result: unknown }>> {
  const config = getRedisConfig();
  if (!config) throw new Error("Redis storage is not configured.");

  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Redis request failed with status ${response.status}`);
  }

  const data = (await response.json()) as Array<{
    result?: unknown;
    error?: string;
  }>;
  for (const entry of data) {
    if (entry?.error) throw new Error(entry.error);
  }
  return data.map((entry) => ({ result: entry?.result ?? null }));
}

function logFilePath(): string {
  return path.join(process.cwd(), ".data", "logins.json");
}

function parseEvent(raw: string): LoginEvent | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as LoginEvent).id === "string" &&
      typeof (parsed as LoginEvent).loggedInAt === "string"
    ) {
      return parsed as LoginEvent;
    }
  } catch {
    // Ignore malformed entries.
  }
  return null;
}

async function readFileLogins(): Promise<LoginEvent[]> {
  try {
    const raw = await fs.readFile(logFilePath(), "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) =>
        typeof item === "string" ? parseEvent(item) : parseEvent(JSON.stringify(item))
      )
      .filter((event): event is LoginEvent => event !== null);
  } catch {
    return [];
  }
}

async function writeFileLogins(events: LoginEvent[]): Promise<void> {
  const file = logFilePath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(events, null, 2), "utf8");
}

export async function recordLogin(input: NewLoginEvent): Promise<void> {
  const event: LoginEvent = {
    id: crypto.randomUUID(),
    provider: input.provider,
    providerId: input.providerId,
    name: input.name,
    email: input.email,
    avatarUrl: input.avatarUrl ?? "",
    loggedInAt: new Date().toISOString(),
    ip: input.ip || "unknown",
    country: input.country ?? "",
    city: input.city ?? "",
    userAgent: input.userAgent ?? "",
  };

  try {
    const storage = getLoginStorage();
    if (storage === "redis") {
      await redisPipeline([
        ["LPUSH", LOGIN_KEY, JSON.stringify(event)],
        ["LTRIM", LOGIN_KEY, 0, MAX_LOGIN_EVENTS - 1],
      ]);
    } else if (storage === "file") {
      const events = await readFileLogins();
      events.unshift(event);
      await writeFileLogins(events.slice(0, MAX_LOGIN_EVENTS));
    }
  } catch (error) {
    console.error("Failed to record login event:", error);
  }
}

export async function getLogins(): Promise<{
  events: LoginEvent[];
  storage: LoginStorage;
}> {
  const storage = getLoginStorage();
  try {
    if (storage === "redis") {
      const [entry] = await redisPipeline([
        ["LRANGE", LOGIN_KEY, 0, MAX_LOGIN_EVENTS - 1],
      ]);
      const raw = Array.isArray(entry.result) ? entry.result : [];
      const events = raw
        .map((item) =>
          typeof item === "string"
            ? parseEvent(item)
            : parseEvent(JSON.stringify(item))
        )
        .filter((event): event is LoginEvent => event !== null);
      return { events, storage };
    }
    if (storage === "file") {
      return { events: await readFileLogins(), storage };
    }
  } catch (error) {
    console.error("Failed to read login events:", error);
  }
  return { events: [], storage };
}

export async function clearLogins(): Promise<void> {
  const storage = getLoginStorage();
  if (storage === "redis") {
    await redisPipeline([["DEL", LOGIN_KEY]]);
  } else if (storage === "file") {
    await writeFileLogins([]);
  }
}
