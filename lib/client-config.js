// Where the API lives. Empty = same site (Vercel). Set for the GitHub Pages build.
export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const TOKEN_KEY = "planner_token";

export function getToken() {
  if (!API_BASE || typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function apiFetch(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers.authorization = `Bearer ${token}`;
  return fetch(API_BASE + path, { ...opts, headers, cache: "no-store", credentials: API_BASE ? "omit" : "same-origin" });
}

export function goToLogin() {
  const here = window.location.pathname.replace(BASE_PATH, "") || "/today";
  window.location.href = `${BASE_PATH}/login/?next=${encodeURIComponent(here)}`;
}
