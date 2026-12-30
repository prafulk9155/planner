"use client";
import { useState } from "react";
import { useSettings, CURRENCIES } from "@/components/SettingsProvider";
import { Page, Card } from "@/components/ui";
import { apiFetch, goToLogin, TOKEN_KEY } from "@/lib/client-config";

function Field({ label, children, help }) {
  return (
    <label className="stack" style={{ gap: 6 }}>
      <span className="small muted">{label}</span>
      {children}
      {help && <span className="small muted">{help}</span>}
    </label>
  );
}

export default function Settings() {
  const { settings, save, money } = useSettings();
  const [saved, setSaved] = useState(false);
  const set = (patch) => { save(patch); setSaved(true); clearTimeout(window.__st); window.__st = setTimeout(() => setSaved(false), 1500); };
  const logout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.localStorage.removeItem(TOKEN_KEY);
    goToLogin();
  };
  const backup = async () => {
    const res = await apiFetch("/api/export");
    if (!res.ok) return;
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url; a.download = "planner-2027-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Page kicker={saved ? "Saved" : "Make it yours"} title="Settings">
      <div className="grid g2">
        <Card title="You">
          <div className="stack">
            <Field label="Your name"><input className="input" value={settings.name || ""} onChange={(e) => set({ name: e.target.value })} placeholder="Shown in greetings" /></Field>
            <Field label="Planner year" help="Used by Year in dots and the sidebar">
              <input className="input" inputMode="numeric" value={settings.year || ""} onChange={(e) => set({ year: Number(e.target.value) || 2027 })} />
            </Field>
          </div>
        </Card>
        <Card title="Money">
          <div className="stack">
            <Field label="Currency" help={`Example: ${money(12500)}`}>
              <select className="input" value={settings.currency || "INR"} onChange={(e) => set({ currency: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
            </Field>
            <Field label="Savings jar goal">
              <input className="input" inputMode="decimal" value={settings.savingsGoal ?? ""} onChange={(e) => set({ savingsGoal: Number(e.target.value) || 0 })} />
            </Field>
          </div>
        </Card>
        <Card title="Daily health goals">
          <div className="grid g3">
            <Field label="Water (glasses)"><input className="input" inputMode="numeric" value={settings.waterGoal ?? ""} onChange={(e) => set({ waterGoal: Number(e.target.value) || 0 })} /></Field>
            <Field label="Sleep (hours)"><input className="input" inputMode="decimal" value={settings.sleepGoal ?? ""} onChange={(e) => set({ sleepGoal: Number(e.target.value) || 0 })} /></Field>
            <Field label="Steps"><input className="input" inputMode="numeric" value={settings.stepsGoal ?? ""} onChange={(e) => set({ stepsGoal: Number(e.target.value) || 0 })} /></Field>
          </div>
        </Card>
        <Card title="Your data">
          <div className="stack">
            <p className="muted small" style={{ margin: 0 }}>Everything is stored in your own MongoDB database. Download a backup any time.</p>
            <div className="row wrap">
              <button className="btn" onClick={backup}>Download backup (JSON)</button>
              <button className="pill" onClick={logout}>Log out</button>
            </div>
          </div>
        </Card>
      </div>
    </Page>
  );
}
