"use client";
import { useState } from "react";
import { useCollection, api } from "@/components/api";
import { useSettings } from "@/components/SettingsProvider";
import { Page, Card } from "@/components/ui";
import { MOODS } from "@/components/MoodPicker";
import MoodPicker from "@/components/MoodPicker";
import { MONTHS, daysInMonth, firstWeekday, pad, ymd, prettyDate } from "@/lib/dates";

export default function Dots() {
  const { settings } = useSettings();
  const year = Number(settings.year) || 2027;
  const { items, setItems } = useCollection("dayRatings", { year: String(year) });
  const [sel, setSel] = useState(null);
  const byDate = Object.fromEntries(items.map((r) => [r.date, r]));
  const today = ymd();

  const rate = async (date, rating) => {
    setItems((xs) => {
      const i = xs.findIndex((x) => x.date === date);
      if (i < 0) return [...xs, { id: "tmp" + date, date, rating }];
      const c = [...xs]; c[i] = { ...c[i], rating }; return c;
    });
    await api.upsert("dayRatings", { date }, { rating, year: String(year) });
  };

  const rated = items.filter((r) => r.rating);
  const counts = MOODS.map((m) => rated.filter((r) => r.rating === m.v).length);
  const avg = rated.length ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1) : "–";

  return (
    <Page kicker={`${rated.length} days coloured · average ${avg}`} title={`${year} in dots`}>
      <Card>
        <div className="legend">
          {MOODS.map((m, i) => <span key={m.v}><i className={`r${m.v}`} />{m.label} ({counts[i]})</span>)}
        </div>
        {sel && (
          <div className="inset mt">
            <div className="row between"><strong className="serif">{prettyDate(sel)}</strong><button className="x" onClick={() => setSel(null)}>×</button></div>
            <div className="mt"><MoodPicker value={byDate[sel]?.rating} onChange={(r) => rate(sel, r)} /></div>
          </div>
        )}
      </Card>
      <div className="dots-year" style={{ marginTop: 18 }}>
        {MONTHS.map((name, m) => {
          const n = daysInMonth(year, m);
          const lead = firstWeekday(year, m);
          return (
            <Card key={name} className="dots-month">
              <h3>{name}</h3>
              <div className="dots-grid">
                {Array.from({ length: lead }, (_, i) => <span key={"b" + i} className="ydot blank" />)}
                {Array.from({ length: n }, (_, i) => {
                  const date = `${year}-${pad(m + 1)}-${pad(i + 1)}`;
                  const r = byDate[date]?.rating;
                  return <button key={date} title={date} className={`ydot ${r ? "r" + r : ""} ${date === today ? "today" : ""}`} onClick={() => setSel(date)} />;
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </Page>
  );
}
