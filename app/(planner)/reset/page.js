"use client";
import { useState } from "react";
import { useKeyedDoc, useCollection } from "@/components/api";
import { useSettings } from "@/components/SettingsProvider";
import { Page, Card, NavArrows, Del } from "@/components/ui";
import { addMonths, monthKey, monthLabel } from "@/lib/dates";

const DEFAULT_CHECKLIST = [
  "Review last month's budget",
  "Clear phone photos & downloads",
  "Cancel subscriptions I don't use",
  "Plan big dates on the calendar",
  "Set 3 goals for this month",
  "Clean desk and inbox",
  "Back up important files",
];

const PROMPTS = [
  { key: "wins", label: "Wins from last month" },
  { key: "lessons", label: "What I learned" },
  { key: "letgo", label: "What I'm letting go of" },
  { key: "focus", label: "My focus this month" },
];

export default function Reset() {
  const [month, setMonth] = useState(monthKey());
  const { money } = useSettings();
  const { doc, save } = useKeyedDoc("monthlyResets", { month }, {});
  const prev = addMonths(month, -1);
  const prevTx = useCollection("transactions", { month: prev });
  const prevIn = prevTx.items.filter((t) => t.kind === "income").reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const prevOut = prevTx.items.filter((t) => t.kind === "expense").reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const [newItem, setNewItem] = useState("");

  const checklist = doc.checklist || DEFAULT_CHECKLIST.map((text) => ({ text, done: false }));
  const setList = (list) => save({ checklist: list }, { immediate: true });
  const done = checklist.filter((c) => c.done).length;

  return (
    <Page kicker={`${done}/${checklist.length} reset steps done`} title={`Monthly reset · ${monthLabel(month)}`} actions={<NavArrows onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} onToday={() => setMonth(monthKey())} />}>
      <div className="grid g2">
        <Card title="Reset checklist">
          <div className="list">
            {checklist.map((c, i) => (
              <div key={i} className={`list-row ${c.done ? "done" : ""}`}>
                <button className={`check ${c.done ? "on" : ""}`} onClick={() => setList(checklist.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))}>{c.done ? "✓" : ""}</button>
                <span className="title">{c.text}</span>
                <Del onClick={() => setList(checklist.filter((_, j) => j !== i))} />
              </div>
            ))}
          </div>
          <form className="row mt" onSubmit={(e) => { e.preventDefault(); if (newItem.trim()) { setList([...checklist, { text: newItem.trim(), done: false }]); setNewItem(""); } }}>
            <input className="input sm grow" placeholder="Add a step" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
            <button className="pill">Add</button>
          </form>
        </Card>
        <div className="stack">
          <Card title={`${monthLabel(prev)} in numbers`}>
            <div className="grid g3">
              <div className="inset"><div className="label">In</div><strong>{money(prevIn)}</strong></div>
              <div className="inset"><div className="label">Out</div><strong>{money(prevOut)}</strong></div>
              <div className="inset"><div className="label">Kept</div><strong>{money(prevIn - prevOut)}</strong></div>
            </div>
          </Card>
          <Card title="Reflect" hint="saves as you type">
            <div className="stack">
              {PROMPTS.map((p) => (
                <label key={p.key} className="stack" style={{ gap: 6 }}>
                  <span className="small muted">{p.label}</span>
                  <textarea className="input" style={{ minHeight: 64 }} value={doc[p.key] || ""} onChange={(e) => save({ [p.key]: e.target.value })} />
                </label>
              ))}
              <label className="stack" style={{ gap: 6 }}>
                <span className="small muted">Word of the month</span>
                <input className="input" value={doc.word || ""} onChange={(e) => save({ word: e.target.value })} placeholder="e.g. Steady" />
              </label>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
