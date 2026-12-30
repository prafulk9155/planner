"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch, API_BASE, BASE_PATH, TOKEN_KEY } from "@/lib/client-config";

function LoginForm() {
  const params = useSearchParams();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const res = await apiFetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error("That passcode didn't work.");
      if (API_BASE && data.token) window.localStorage.setItem(TOKEN_KEY, data.token);
      const next = params.get("next");
      const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : "/today";
      window.location.href = BASE_PATH + safe;
    } catch (e2) {
      setErr(e2.message === "Failed to fetch" ? "Can't reach the planner server. Check the API address." : e2.message);
      setBusy(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <div>
        <div className="kicker">Your year, gently</div>
        <h1 className="serif" style={{ margin: 0, fontSize: 40 }}>2027</h1>
      </div>
      <input className="input" type="password" autoFocus placeholder="Passcode" value={pw} onChange={(e) => setPw(e.target.value)} />
      {err && <div className="error">{err}</div>}
      <button className="btn" disabled={busy || !pw}>{busy ? "Opening…" : "Open planner"}</button>
    </form>
  );
}

export default function Login() {
  return (
    <div className="login">
      <div className="backdrop" aria-hidden />
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}
