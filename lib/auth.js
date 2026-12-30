// Edge-safe helpers (Web Crypto) shared by middleware and route handlers.
export const COOKIE = "pl_session";

function secret() {
  return process.env.SESSION_SECRET || process.env.APP_PASSWORD || "";
}

export function authEnabled() {
  return Boolean(process.env.APP_PASSWORD);
}

async function hmac(text) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(text));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sessionToken() {
  return hmac("planner-2027-session:" + (process.env.APP_PASSWORD || ""));
}

export async function isValidSession(token) {
  if (!token) return false;
  const expected = await sessionToken();
  if (token.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export async function passwordMatches(input) {
  const a = await hmac("pw:" + String(input || ""));
  const b = await hmac("pw:" + (process.env.APP_PASSWORD || ""));
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
