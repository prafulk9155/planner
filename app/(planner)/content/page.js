"use client";
import { useState } from "react";
import { useCollection } from "@/components/api";
import { Page, Card, Empty, Del } from "@/components/ui";

const STATUSES = [
  { key: "idea", label: "Ideas" },
  { key: "drafting", label: "Drafting" },
  { key: "scheduled", label: "Scheduled" },
  { key: "posted", label: "Posted" },
];
const PLATFORMS = ["Instagram", "YouTube", "LinkedIn", "X", "Blog", "Other"];

export default function Content() {
  const { items, add, update, remove } = useCollection("content");
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [pf, setPf] = useState("All");
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    add({ title: title.trim(), platform, status: "idea", date: "", notes: "" });
    setTitle("");
  };
  const move = (c, dir) => {
    const i = STATUSES.findIndex((s) => s.key === c.status);
    const next = STATUSES[Math.min(STATUSES.length - 1, Math.max(0, i + dir))];
    update(c.id, { status: next.key });
  };
  const shown = items.filter((c) => pf === "All" || c.platform === pf);
  const posted = items.filter((c) => c.status === "posted").length;
  return (
    <Page kicker={`${posted} posted so far`} title="Content plan">
      <Card>
        <form className="row wrap" onSubmit={submit}>
          <input className="input grow" style={{ minWidth: 200 }} placeholder="New idea: reel, post, video…" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className="input" style={{ maxWidth: 150 }} value={platform} onChange={(e) => setPlatform(e.target.value)}>
            {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="btn">Add idea</button>
        </form>
        <div className="row wrap mt">
          {["All", ...PLATFORMS].map((p) => <button key={p} className={`pill ${pf === p ? "on" : ""}`} onClick={() => setPf(p)}>{p}</button>)}
        </div>
      </Card>
      <div className="kanban" style={{ marginTop: 18 }}>
        {STATUSES.map((s, si) => {
          const col = shown.filter((c) => c.status === s.key);
          return (
            <Card key={s.key} title={s.label} hint={String(col.length)}>
              <div className="stack">
                {col.length === 0 && <Empty>Empty</Empty>}
                {col.map((c) => (
                  <div key={c.id} className="kcard">
                    <div className="row">
                      <input className="input sm grow" defaultValue={c.title} onBlur={(e) => e.target.value.trim() && e.target.value !== c.title && update(c.id, { title: e.target.value.trim() })} />
                      <Del onClick={() => remove(c.id)} />
                    </div>
                    <div className="row small">
                      <span className="tag">{c.platform}</span>
                      <input className="input sm" type="date" value={c.date || ""} onChange={(e) => update(c.id, { date: e.target.value })} style={{ maxWidth: 150 }} />
                    </div>
                    <textarea className="input sm" style={{ minHeight: 50 }} placeholder="Hook, caption, notes" defaultValue={c.notes} onBlur={(e) => e.target.value !== (c.notes || "") && update(c.id, { notes: e.target.value })} />
                    <div className="row between">
                      <button className="pill" disabled={si === 0} onClick={() => move(c, -1)}>‹</button>
                      <button className="pill" disabled={si === STATUSES.length - 1} onClick={() => move(c, 1)}>{si === STATUSES.length - 2 ? "Mark posted ›" : "Next ›"}</button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </Page>
  );
}
