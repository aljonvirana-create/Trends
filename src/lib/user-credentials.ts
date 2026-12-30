import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const KEY_PREFIX = "trends:pwd:";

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

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, "hex");
    const derived = scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derived.length) return false;
    return timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

async function redisCommand(command: string[]): Promise<unknown> {
  const config = getRedisConfig();
  if (!config) throw new Error("Redis storage is not configured.");
  const res = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([command]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as Array<{ result?: unknown; error?: string }>;
  if (data[0]?.error) throw new Error(data[0].error);
  return data[0]?.result ?? null;
}

function filePath(): string {
  return path.join(process.cwd(), ".data", "credentials.json");
}

async function readFileMap(): Promise<Record<string, string>> {
  try {
    const raw = await fs.readFile(filePath(), "utf8");
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

async function writeFileMap(map: Record<string, string>): Promise<void> {
  const target = filePath();
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, JSON.stringify(map, null, 2), "utf8");
}

export async function setUserPassword(
  email: string,
  newPassword: string
): Promise<void> {
  const normalized = normalizeEmail(email);
  const hashed = hashPassword(newPassword);
  if (getRedisConfig()) {
    await redisCommand(["SET", `${KEY_PREFIX}${normalized}`, hashed]);
    return;
  }
  if (!process.env.VERCEL) {
    const map = await readFileMap();
    map[normalized] = hashed;
    await writeFileMap(map);
  }
}

export async function getUserPasswordHash(
  email: string
): Promise<string | null> {
  const normalized = normalizeEmail(email);
  if (getRedisConfig()) {
    const value = await redisCommand(["GET", `${KEY_PREFIX}${normalized}`]);
    return typeof value === "string" ? value : null;
  }
  if (!process.env.VERCEL) {
    const map = await readFileMap();
    return map[normalized] ?? null;
  }
  return null;
}
