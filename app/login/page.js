"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function LoginForm() {
  const params = useSearchParams();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr("");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (res.ok) {
      const next = params.get("next");
      window.location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : "/today";
    } else {
      setErr("That passcode didn't work.");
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
