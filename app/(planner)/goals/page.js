"use client";
import { useState } from "react";
import { useCollection } from "@/components/api";
import { Page, Card, Bar, Empty, Del } from "@/components/ui";

const AREAS = ["Career", "Health", "Money", "Learning", "Relationships", "Personal"];

function Goal({ g, update, remove }) {
  const [step, setStep] = useState("");
  const target = Number(g.target) || 0;
  const progress = Number(g.progress) || 0;
  const steps = g.steps || [];
  const doneSteps = steps.filter((s) => s.done).length;
  const pct = target > 0 ? Math.min(100, (progress / target) * 100) : steps.length ? (doneSteps / steps.length) * 100 : g.done ? 100 : 0;
  const addStep = (e) => {
    e.preventDefault();
    if (!step.trim()) return;
    update(g.id, { steps: [...steps, { text: step.trim(), done: false }] });
    setStep("");
  };
  const toggleStep = (i) => update(g.id, { steps: steps.map((s, j) => (j === i ? { ...s, done: !s.done } : s)) });
  const removeStep = (i) => update(g.id, { steps: steps.filter((_, j) => j !== i) });
  return (
    <Card className={g.done ? "goal-done" : ""}>
      <div className="row">
        <button className={`check ${g.done ? "on" : ""}`} onClick={() => update(g.id, { done: !g.done })} aria-label="Mark goal done">{g.done ? "✓" : ""}</button>
        <h2 className="serif grow" style={{ margin: 0, fontSize: 17, textDecoration: g.done ? "line-through" : "none" }}>{g.title}</h2>
        <span className="tag">{g.area}</span>
        <Del onClick={() => remove(g.id)} />
      </div>
      {g.why && <p className="muted small" style={{ margin: "8px 0 0" }}>{g.why}</p>}
      <div className="mt"><Bar value={pct} max={100} tone="mint" /></div>
      <div className="row between small mt">
        <span className="muted">{Math.round(pct)}%{g.deadline ? ` · by ${g.deadline}` : ""}</span>
        {target > 0 && (
          <span className="row">
            <button className="round" onClick={() => update(g.id, { progress: Math.max(0, progress - 1) })}>−</button>
            <span className="amount">{progress} / {target} {g.unit || ""}</span>
            <button className="round" onClick={() => update(g.id, { progress: progress + 1 })}>+</button>
          </span>
        )}
      </div>
      <div className="list mt">
        {steps.map((s, i) => (
          <div key={i} className={`list-row small ${s.done ? "done" : ""}`}>
            <button className={`check ${s.done ? "on" : ""}`} onClick={() => toggleStep(i)}>{s.done ? "✓" : ""}</button>
            <span className="title">{s.text}</span>
            <Del onClick={() => removeStep(i)} />
          </div>
        ))}
      </div>
      <form className="row mt" onSubmit={addStep}>
        <input className="input sm grow" placeholder="Add a milestone" value={step} onChange={(e) => setStep(e.target.value)} />
        <button className="pill">Add</button>
      </form>
    </Card>
  );
}

export default function Goals() {
  const { items, add, update, remove, loading } = useCollection("goals");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({ title: "", area: "Personal", target: "", unit: "", deadline: "", why: "" });
  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    add({ ...form, title: form.title.trim(), target: Number(form.target) || 0, progress: 0, done: false, steps: [] });
    setForm({ ...form, title: "", target: "", unit: "", deadline: "", why: "" });
  };
  const shown = items.filter((g) => filter === "All" || g.area === filter);
  const done = items.filter((g) => g.done).length;
  return (
    <Page kicker={`${done} of ${items.length} achieved`} title="Goals for the year">
      <Card title="New goal">
        <form className="stack" onSubmit={submit}>
          <input className="input" placeholder="e.g. Clear BPSC prelims, Run a 10K, Save for a trip" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="row wrap">
            <select className="input sm" style={{ maxWidth: 160 }} value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
              {AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
            <input className="input sm num" inputMode="numeric" placeholder="Target (opt.)" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
            <input className="input sm num" placeholder="Unit, e.g. books" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            <input className="input sm" type="date" style={{ maxWidth: 170 }} value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <input className="input sm" placeholder="Why does this matter to you?" value={form.why} onChange={(e) => setForm({ ...form, why: e.target.value })} />
          <div><button className="btn">Add goal</button></div>
        </form>
      </Card>
      <div className="row wrap" style={{ margin: "18px 0" }}>
        {["All", ...AREAS].map((a) => <button key={a} className={`pill ${filter === a ? "on" : ""}`} onClick={() => setFilter(a)}>{a}</button>)}
      </div>
      {!loading && shown.length === 0 && <Empty>No goals here yet.</Empty>}
      <div className="grid g2">
        {shown.map((g) => <Goal key={g.id} g={g} update={update} remove={remove} />)}
      </div>
    </Page>
  );
}
