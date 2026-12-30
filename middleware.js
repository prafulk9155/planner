import { NextResponse } from "next/server";
import { COOKIE, authEnabled, isValidSession } from "@/lib/auth";

// Sites allowed to call the API from the browser (the GitHub Pages copy of the UI).
function allowedOrigins() {
  return (process.env.ALLOWED_ORIGINS || "https://prafulk9155.github.io")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);
}

function withCors(req, res) {
  const origin = req.headers.get("origin");
  if (origin && allowedOrigins().includes(origin)) {
    res.headers.set("access-control-allow-origin", origin);
    res.headers.set("access-control-allow-methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.headers.set("access-control-allow-headers", "content-type,authorization");
    res.headers.set("access-control-max-age", "86400");
    res.headers.set("vary", "Origin");
  }
  return res;
}

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/");

  if (isApi && req.method === "OPTIONS") return withCors(req, new NextResponse(null, { status: 204 }));
  if (pathname.startsWith("/api/auth/")) return withCors(req, NextResponse.next());
  if (pathname === "/login") return NextResponse.next();

  if (!authEnabled()) {
    if (process.env.NODE_ENV === "production") {
      return withCors(req, new NextResponse("Set APP_PASSWORD in your environment variables to protect your planner.", { status: 503 }));
    }
    return withCors(req, NextResponse.next()); // local dev without a passcode
  }

  const auth = req.headers.get("authorization") || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const ok = (await isValidSession(req.cookies.get(COOKIE)?.value)) || (await isValidSession(bearer));
  if (ok) return withCors(req, NextResponse.next());
  if (isApi) return withCors(req, NextResponse.json({ error: "Not signed in" }, { status: 401 }));
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest).*)"],
};
