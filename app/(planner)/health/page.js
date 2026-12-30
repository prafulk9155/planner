"use client";
import { useState } from "react";
import { useCollection, useKeyedDoc } from "@/components/api";
import { useSettings } from "@/components/SettingsProvider";
import { Page, Card, NavArrows, Bar, Empty } from "@/components/ui";
import { ymd, addDays, prettyDate, monthKey, parseYmd } from "@/lib/dates";

function Stepper({ label, value, onChange, step = 1, unit, max, tone }) {
  const v = Number(value) || 0;
  return (
    <div className="inset">
      <div className="row between"><span className="label">{label}</span><span className="small muted">{max ? `goal ${max}${unit ? " " + unit : ""}` : ""}</span></div>
      <div className="row">
        <button className="round" onClick={() => onChange(Math.max(0, Math.round((v - step) * 10) / 10))}>−</button>
        <input className="input sm" style={{ textAlign: "center", maxWidth: 100 }} inputMode="decimal" value={v} onChange={(e) => onChange(Number(e.target.value) || 0)} />
        <button className="round" onClick={() => onChange(Math.round((v + step) * 10) / 10)}>+</button>
        <span className="small muted">{unit}</span>
      </div>
      {max ? <div className="mt"><Bar value={v} max={max} tone={tone} /></div> : null}
    </div>
  );
}

export default function Health() {
  const { settings } = useSettings();
  const [date, setDate] = useState(ymd());
  const month = monthKey(parseYmd(date));
  const { doc, save } = useKeyedDoc("healthLogs", { date }, { water: 0, sleep: 0, steps: 0, workout: false, weight: "", meals: "", symptoms: "" });
  const from = addDays(date, -13);
  const history = useCollection("healthLogs", { from, to: date });
  const set = (patch) => {
    save({ ...patch, month });
    history.setItems((xs) => {
      const i = xs.findIndex((x) => x.date === date);
      if (i < 0) return [...xs, { date, ...patch }];
      const c = [...xs]; c[i] = { ...c[i], ...patch }; return c;
    });
  };
  const byDate = Object.fromEntries(history.items.map((x) => [x.date, x]));
  const days = Array.from({ length: 14 }, (_, i) => addDays(from, i));
  const workouts = days.filter((d) => byDate[d]?.workout).length;
  const avgSleep = (() => {
    const s = days.map((d) => Number(byDate[d]?.sleep) || 0).filter(Boolean);
    return s.length ? (s.reduce((a, b) => a + b, 0) / s.length).toFixed(1) : "–";
  })();

  return (
    <Page kicker="Body & energy" title={prettyDate(date)} actions={<NavArrows onPrev={() => setDate(addDays(date, -1))} onNext={() => setDate(addDays(date, 1))} onToday={() => setDate(ymd())} />}>
      <div className="grid g-2-1">
        <Card title="Today's log" hint="saves automatically">
          <div className="grid g2">
            <Stepper label="Water" unit="glasses" value={doc.water} max={Number(settings.waterGoal) || 8} tone="sky" onChange={(water) => set({ water })} />
            <Stepper label="Sleep" unit="hours" step={0.5} value={doc.sleep} max={Number(settings.sleepGoal) || 8} tone="lilac" onChange={(sleep) => set({ sleep })} />
            <Stepper label="Steps" unit="" step={500} value={doc.steps} max={Number(settings.stepsGoal) || 8000} tone="mint" onChange={(steps) => set({ steps })} />
            <div className="inset">
              <div className="label">Moved my body</div>
              <div className="row">
                <button className={`pill ${doc.workout ? "on" : ""}`} onClick={() => set({ workout: !doc.workout })}>{doc.workout ? "✓ Workout done" : "Mark workout"}</button>
              </div>
              <div className="label mt">Weight (kg)</div>
              <input className="input sm" inputMode="decimal" placeholder="optional" value={doc.weight ?? ""} onChange={(e) => set({ weight: e.target.value })} />
            </div>
          </div>
          <div className="stack mt">
            <input className="input sm" placeholder="Meals today" value={doc.meals || ""} onChange={(e) => set({ meals: e.target.value })} />
            <input className="input sm" placeholder="How does your body feel?" value={doc.symptoms || ""} onChange={(e) => set({ symptoms: e.target.value })} />
          </div>
        </Card>
        <Card title="Last 14 days">
          <div className="grid g2">
            <div className="inset"><div className="label">Workouts</div><div className="big" style={{ fontSize: 24 }}>{workouts}</div></div>
            <div className="inset"><div className="label">Avg sleep</div><div className="big" style={{ fontSize: 24 }}>{avgSleep}h</div></div>
          </div>
          <div className="stack mt">
            {history.items.length === 0 && <Empty>Your log will show here.</Empty>}
            {days.slice().reverse().map((d) => {
              const h = byDate[d];
              if (!h) return null;
              return (
                <div key={d} className="row small">
                  <span className="muted" style={{ width: 56 }}>{d.slice(5)}</span>
                  <div className="grow"><Bar value={Number(h.water) || 0} max={Number(settings.waterGoal) || 8} tone="sky" /></div>
                  <span style={{ width: 36, textAlign: "right" }}>{h.sleep ? `${h.sleep}h` : ""}</span>
                  <span style={{ width: 16 }}>{h.workout ? "✓" : ""}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </Page>
  );
}
