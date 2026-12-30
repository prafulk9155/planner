import { NextResponse } from "next/server";
import { COOKIE, authEnabled, isValidSession } from "@/lib/auth";

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (!authEnabled()) {
    if (process.env.NODE_ENV === "production") {
      return new NextResponse("Set APP_PASSWORD in your environment variables to protect your planner.", { status: 503 });
    }
    return NextResponse.next(); // local dev without a passcode
  }
  const ok = await isValidSession(req.cookies.get(COOKIE)?.value);
  if (ok) return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!login|api/auth|_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest).*)"],
};
