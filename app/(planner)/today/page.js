"use client";
import { useState } from "react";
import Link from "next/link";
import { useCollection, useKeyedDoc } from "@/components/api";
import { useSettings } from "@/components/SettingsProvider";
import { Page, Card, NavArrows, Empty, Del, Bar } from "@/components/ui";
import MoodPicker from "@/components/MoodPicker";
import { ymd, addDays, prettyDate, monthKey, parseYmd } from "@/lib/dates";

function Tasks({ date }) {
  const { items, add, update, remove } = useCollection("tasks", { date });
  const [text, setText] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    add({ date, title: text.trim(), done: false, order: Date.now() });
    setText("");
  };
  const done = items.filter((t) => t.done).length;
  return (
    <Card title="Priorities" hint={items.length ? `${done}/${items.length} done` : "pick 3 things"}>
      <div className="list">
        {items.length === 0 && <Empty>What would make today a good day?</Empty>}
        {items.map((t) => (
          <div key={t.id} className={`list-row ${t.done ? "done" : ""}`}>
            <button className={`check ${t.done ? "on" : ""}`} onClick={() => update(t.id, { done: !t.done })} aria-label="Toggle done">{t.done ? "✓" : ""}</button>
            <span className="title">{t.title}</span>
            <Del onClick={() => remove(t.id)} />
          </div>
        ))}
      </div>
      <form className="row mt" onSubmit={submit}>
        <input className="input sm grow" placeholder="Add a task" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn">Add</button>
      </form>
    </Card>
  );
}

function Habits({ date }) {
  const habits = useCollection("habits");
  const logs = useCollection("habitLogs", { date });
  const [name, setName] = useState("");
  const logFor = (id) => logs.items.find((l) => l.habitId === id);
  const toggle = (h) => {
    const l = logFor(h.id);
    if (l) logs.remove(l.id); else logs.add({ date, habitId: h.id });
  };
  const addHabit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    habits.add({ name: name.trim(), order: Date.now() });
    setName("");
  };
  const doneCount = habits.items.filter((h) => logFor(h.id)).length;
  return (
    <Card title="Habits" hint={habits.items.length ? `${doneCount}/${habits.items.length}` : ""}>
      <div className="list">
        {habits.items.length === 0 && <Empty>Add a habit you want to keep this year.</Empty>}
        {habits.items.map((h) => {
          const on = Boolean(logFor(h.id));
          return (
            <div key={h.id} className="list-row">
              <button className={`check ${on ? "on" : ""}`} onClick={() => toggle(h)} aria-label="Toggle habit">{on ? "✓" : ""}</button>
              <span className="title">{h.name}</span>
              <Del onClick={() => habits.remove(h.id)} label="Delete habit" />
            </div>
          );
        })}
      </div>
      <form className="row mt" onSubmit={addHabit}>
        <input className="input sm grow" placeholder="New habit, e.g. Read 20 pages" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="pill">Add</button>
      </form>
    </Card>
  );
}

function Mood({ date }) {
  const year = String(parseYmd(date).getFullYear());
  const { doc, save } = useKeyedDoc("dayRatings", { date }, {});
  return (
    <Card title="How was today?" hint={<Link href="/dots" className="link">Year in dots</Link>}>
      <MoodPicker value={doc.rating} onChange={(rating) => save({ rating, year }, { immediate: true })} />
    </Card>
  );
}

function Water({ date }) {
  const { settings } = useSettings();
  const goal = Number(settings.waterGoal) || 8;
  const { doc, save } = useKeyedDoc("healthLogs", { date }, { water: 0 });
  const w = Number(doc.water) || 0;
  return (
    <Card title="Water" hint={`${w}/${goal} glasses`}>
      <Bar value={w} max={goal} tone="sky" />
      <div className="row mt">
        <button className="pill" onClick={() => save({ water: Math.max(0, w - 1), month: monthKey(parseYmd(date)) }, { immediate: true })}>−</button>
        <button className="pill" onClick={() => save({ water: w + 1, month: monthKey(parseYmd(date)) }, { immediate: true })}>+ glass</button>
        <Link className="link" href="/health" style={{ marginLeft: "auto" }}>More health</Link>
      </div>
    </Card>
  );
}

function Agenda({ date }) {
  const { items } = useCollection("events", { date });
  const sorted = [...items].sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  return (
    <Card title="Schedule" hint={<Link href="/calendar" className="link">Calendar</Link>}>
      {sorted.length === 0 && <Empty>Nothing on the calendar.</Empty>}
      <div className="list">
        {sorted.map((e) => (
          <div key={e.id} className="list-row">
            <span className="tag">{e.time || "All day"}</span>
            <span className="title">{e.title}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Note({ date }) {
  const { doc, save } = useKeyedDoc("dayNotes", { date }, { text: "", grateful: "" });
  return (
    <Card title="Notes" hint="saves as you type">
      <div className="stack">
        <textarea className="input" placeholder="Thoughts, wins, things to remember…" value={doc.text || ""} onChange={(e) => save({ text: e.target.value })} />
        <input className="input sm" placeholder="One thing I'm grateful for" value={doc.grateful || ""} onChange={(e) => save({ grateful: e.target.value })} />
      </div>
    </Card>
  );
}

export default function Today() {
  const [date, setDate] = useState(ymd());
  const { settings } = useSettings();
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <Page
      kicker={`${greet}${settings.name ? ", " + settings.name : ""}`}
      title={prettyDate(date)}
      actions={<NavArrows onPrev={() => setDate(addDays(date, -1))} onNext={() => setDate(addDays(date, 1))} onToday={() => setDate(ymd())} />}
    >
      <div className="grid g3">
        <div className="stack span2">
          <Tasks date={date} />
          <Note date={date} />
        </div>
        <div className="stack">
          <Mood date={date} />
          <Agenda date={date} />
          <Water date={date} />
          <Habits date={date} />
        </div>
      </div>
    </Page>
  );
}
