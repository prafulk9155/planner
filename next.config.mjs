// Two ways to build:
//  - normal (Vercel / any Node host): UI + API + MongoDB in one app
//  - GH_PAGES=1: static UI only, for GitHub Pages; it talks to the API at NEXT_PUBLIC_API_BASE
const pages = process.env.GH_PAGES === "1";
const basePath = pages ? process.env.NEXT_PUBLIC_BASE_PATH || "/planner" : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(pages && {
    output: "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};
export default nextConfig;
