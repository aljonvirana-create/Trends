const encoder = new TextEncoder();
const STATE_MAX_AGE_MS = 15 * 60 * 1000;

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toHex(sig);
}

export async function createSignedOAuthState(secret: string): Promise<string> {
  const ts = String(Date.now());
  const nonce = crypto.randomUUID().replaceAll("-", "");
  const payload = `${ts}.${nonce}`;
  const sig = await signPayload(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyOAuthState(
  state: string,
  secret: string
): Promise<boolean> {
  const parts = state.split(".");
  if (parts.length !== 3) return false;

  const [tsRaw, nonce, sig] = parts;
  if (!tsRaw || !nonce || !sig) return false;

  const ts = Number(tsRaw);
  if (!Number.isFinite(ts)) return false;

  const age = Date.now() - ts;
  if (age < 0 || age > STATE_MAX_AGE_MS) return false;

  const expected = await signPayload(`${tsRaw}.${nonce}`, secret);
  return timingSafeEqual(sig, expected);
}
