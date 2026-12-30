"use client";
import { useState } from "react";
import { useCollection } from "@/components/api";
import { Page, Card, NavArrows, Empty, Del } from "@/components/ui";
import { addMonths, monthKey, monthLabel, parseMonth, daysInMonth, firstWeekday, WEEKDAYS, ymd, pad, prettyDate } from "@/lib/dates";

const COLORS = ["coral", "mint", "sky", "gold", "lilac"];

export default function Calendar() {
  const [month, setMonth] = useState(monthKey());
  const [sel, setSel] = useState(ymd());
  const { items, add, remove, update } = useCollection("events", { month });
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [color, setColor] = useState("coral");

  const d = parseMonth(month);
  const n = daysInMonth(d.getFullYear(), d.getMonth());
  const lead = firstWeekday(d.getFullYear(), d.getMonth());
  const today = ymd();
  const byDay = {};
  for (const e of items) (byDay[e.date] ||= []).push(e);
  for (const k in byDay) byDay[k].sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

  const go = (delta) => {
    const m = addMonths(month, delta);
    setMonth(m);
    setSel(`${m}-01`);
  };
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !sel.startsWith(month)) return;
    add({ date: sel, month, title: title.trim(), time, color });
    setTitle(""); setTime("");
  };
  const selEvents = byDay[sel] || [];

  return (
    <Page kicker="Plans & dates" title={monthLabel(month)} actions={<NavArrows onPrev={() => go(-1)} onNext={() => go(1)} onToday={() => { setMonth(monthKey()); setSel(ymd()); }} />}>
      <div className="grid g-2-1">
        <Card>
          <div className="cal">
            {WEEKDAYS.map((w) => <div key={w} className="cal-wd">{w}</div>)}
            {Array.from({ length: lead }, (_, i) => <div key={"b" + i} className="cal-day muted-day" />)}
            {Array.from({ length: n }, (_, i) => {
              const date = `${month}-${pad(i + 1)}`;
              const evs = byDay[date] || [];
              return (
                <button key={date} className={`cal-day ${date === today ? "today" : ""} ${date === sel ? "sel" : ""}`} onClick={() => setSel(date)}>
                  <span className="cal-num">{i + 1}</span>
                  {evs.slice(0, 3).map((e) => <span key={e.id} className={`cal-ev c-${e.color || "coral"}`}>{e.title}</span>)}
                  {evs.length > 3 && <span className="small muted">+{evs.length - 3}</span>}
                </button>
              );
            })}
          </div>
        </Card>
        <Card title={sel.startsWith(month) ? prettyDate(sel) : "Pick a day"}>
          <div className="list">
            {selEvents.length === 0 && <Empty>No plans yet.</Empty>}
            {selEvents.map((e) => (
              <div key={e.id} className="list-row">
                <span className={`tag c-${e.color || "coral"}`}>{e.time || "All day"}</span>
                <input className="input sm grow" defaultValue={e.title} onBlur={(ev) => ev.target.value.trim() && ev.target.value !== e.title && update(e.id, { title: ev.target.value.trim() })} />
                <Del onClick={() => remove(e.id)} />
              </div>
            ))}
          </div>
          <form className="stack mt" onSubmit={submit}>
            <input className="input sm" placeholder="Add a plan, birthday, trip…" value={title} onChange={(e) => setTitle(e.target.value)} />
            <div className="row">
              <input className="input sm" type="time" value={time} onChange={(e) => setTime(e.target.value)} style={{ maxWidth: 130 }} />
              {COLORS.map((c) => (
                <button type="button" key={c} className={`swatch c-${c} ${color === c ? "on" : ""}`} onClick={() => setColor(c)} aria-label={c} />
              ))}
              <button className="btn" style={{ marginLeft: "auto" }}>Add</button>
            </div>
          </form>
        </Card>
      </div>
    </Page>
  );
}
