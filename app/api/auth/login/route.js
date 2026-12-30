import { NextResponse } from "next/server";
import { COOKIE, passwordMatches, sessionToken } from "@/lib/auth";

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  if (!process.env.APP_PASSWORD) return NextResponse.json({ ok: true });
  if (!(await passwordMatches(password))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "Wrong passcode" }, { status: 401 });
  }
  const token = await sessionToken();
  // token is also returned for the GitHub Pages UI (cross-site cookies are blocked by Safari)
  const res = NextResponse.json({ ok: true, token });
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
