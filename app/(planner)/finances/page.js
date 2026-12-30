"use client";
import { useMemo, useState } from "react";
import { useCollection } from "@/components/api";
import { useSettings } from "@/components/SettingsProvider";
import { Page, Card, NavArrows, Bar, Empty, Del } from "@/components/ui";
import { addMonths, monthKey, monthLabel, parseMonth, daysInMonth, ymd, pad } from "@/lib/dates";

const num = (v) => Math.round((Number(v) || 0) * 100) / 100;

function SavingsJar({ money, symbol, goal }) {
  const { items, add, remove } = useCollection("transactions", { kind: "saving" });
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("in");
  const total = items.reduce((s, t) => s + num(t.amount), 0);
  const pct = goal > 0 ? Math.max(0, Math.min(100, (total / goal) * 100)) : 0;
  const put = (n) => n && add({ kind: "saving", amount: num(n), date: ymd(), month: monthKey() });
  const submit = (e) => {
    e.preventDefault();
    const n = num(amount);
    if (!n) return;
    put(mode === "in" ? Math.abs(n) : -Math.abs(n));
    setAmount("");
    setMode("in");
  };
  const recent = [...items].reverse().slice(0, 4);
  return (
    <Card title="Savings jar" hint={`goal ${money(goal)}`}>
      <div className="jar-wrap">
        <div className="jar">
          <div className="jar-lid" />
          <div className="jar-body"><div className="jar-fill" style={{ height: `${pct}%` }} /></div>
        </div>
      </div>
      <div className="big">{money(total)}</div>
      <div className="muted small">{Math.round(pct)}% of your goal</div>
      <div className="row mt">
        {[10, 50, 100].map((n) => <button key={n} className="pill" onClick={() => put(n)}>+{n}</button>)}
        <button className="pill" onClick={() => put(500)}>+500</button>
      </div>
      <form className="row mt" onSubmit={submit}>
        <input className="input sm grow" inputMode="decimal" placeholder={mode === "in" ? "Amount" : `Take out (${symbol})`} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button className="btn">{mode === "in" ? "Add" : "Take"}</button>
      </form>
      <button className="link mt" onClick={() => setMode(mode === "in" ? "out" : "in")}>{mode === "in" ? "Take money out" : "Put money in instead"}</button>
      {recent.length > 0 && (
        <div className="list mt">
          {recent.map((t) => (
            <div key={t.id} className="list-row small">
              <span className="title muted">{t.date}</span>
              <span className="amount">{t.amount > 0 ? "+" : "−"}{money(Math.abs(t.amount))}</span>
              <Del onClick={() => remove(t.id)} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function ThisMonth({ month, money, symbol, income, expenses }) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const totalIn = income.items.reduce((s, t) => s + num(t.amount), 0);
  const totalOut = expenses.items.reduce((s, t) => s + num(t.amount), 0);
  const left = totalIn - totalOut;
  const submit = (e) => {
    e.preventDefault();
    if (!label.trim() || !num(amount)) return;
    income.add({ kind: "income", label: label.trim(), amount: Math.abs(num(amount)), month, date: ymd() });
    setLabel(""); setAmount("");
  };
  return (
    <Card title="This month">
      <div className="grid g2">
        <div className="inset"><div className="label">In</div><div className="big" style={{ fontSize: 24 }}>{money(totalIn)}</div></div>
        <div className="inset"><div className="label">Out</div><div className="big" style={{ fontSize: 24 }}>{money(totalOut)}</div></div>
      </div>
      <div className="inset mt row between">
        <div>
          <div className="label">Left to spend or save</div>
          <div className="big" style={{ fontSize: 24, color: left < 0 ? "#c25b4b" : undefined }}>{money(left)}</div>
        </div>
        <div style={{ fontSize: 42 }} aria-hidden>🐷</div>
      </div>
      <form className="row mt" onSubmit={submit}>
        <input className="input sm grow" placeholder="Income, e.g. salary" value={label} onChange={(e) => setLabel(e.target.value)} />
        <input className="input sm num" inputMode="decimal" placeholder={symbol} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button className="btn">Add</button>
      </form>
      <div className="list mt">
        {income.items.length === 0 && <Empty>No income added for this month yet.</Empty>}
        {income.items.map((t) => (
          <div key={t.id} className="list-row">
            <span className="title" style={{ fontWeight: 600 }}>{t.label}</span>
            <span className="amount">{money(t.amount)}</span>
            <Del onClick={() => income.remove(t.id)} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function Budget({ month, money, symbol, expenses }) {
  const budgets = useCollection("budgets");
  const [active, setActive] = useState(null);
  const [spend, setSpend] = useState("");
  const [note, setNote] = useState("");
  const [newCat, setNewCat] = useState("");
  const [newLimit, setNewLimit] = useState("");
  const [editing, setEditing] = useState(false);

  const spentBy = useMemo(() => {
    const m = {};
    for (const t of expenses.items) m[t.category] = (m[t.category] || 0) + num(t.amount);
    return m;
  }, [expenses.items]);

  const addSpend = (e) => {
    e.preventDefault();
    const cat = budgets.items.find((b) => b.id === active);
    if (!cat || !num(spend)) return;
    expenses.add({ kind: "expense", category: cat.name, amount: Math.abs(num(spend)), note: note.trim(), month, date: ymd() });
    setSpend(""); setNote("");
  };
  const addCat = (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    budgets.add({ name: newCat.trim(), limit: Math.abs(num(newLimit)), order: budgets.items.length });
    setNewCat(""); setNewLimit("");
  };
  const activeCat = budgets.items.find((b) => b.id === active);
  const catExpenses = activeCat ? expenses.items.filter((t) => t.category === activeCat.name) : [];

  return (
    <Card title="Budget" hint="tap a category, then add what you spent" right={<button className="link" onClick={() => setEditing(!editing)}>{editing ? "Done" : "Edit"}</button>}>
      <div className="stack">
        {budgets.items.length === 0 && !budgets.loading && <Empty>Add your first category below, like Home, Food or Travel.</Empty>}
        {budgets.items.map((b, i) => {
          const spent = spentBy[b.name] || 0;
          return (
            <div key={b.id}>
              <div className="row" style={{ cursor: "pointer" }} onClick={() => setActive(active === b.id ? null : b.id)}>
                <span style={{ width: 90, fontWeight: 600, fontSize: 13 }}>{b.name}</span>
                <div className="grow"><Bar value={spent} max={b.limit} tone={i % 2 ? "navy" : "coral"} /></div>
                <span className="amount muted" style={{ minWidth: 120, textAlign: "right" }}>{money(spent)} / {money(b.limit)}</span>
                {editing && <Del onClick={(e) => { e.stopPropagation(); budgets.remove(b.id); }} />}
              </div>
              {editing && (
                <div className="row mt small">
                  <span className="muted">Limit</span>
                  <input className="input sm num" inputMode="decimal" defaultValue={b.limit} onBlur={(e) => budgets.update(b.id, { limit: Math.abs(num(e.target.value)) })} />
                </div>
              )}
              {active === b.id && (
                <div className="inset mt">
                  <form className="row wrap" onSubmit={addSpend}>
                    <input className="input sm num" inputMode="decimal" autoFocus placeholder={`Spent (${symbol})`} value={spend} onChange={(e) => setSpend(e.target.value)} />
                    <input className="input sm grow" placeholder="What for? (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
                    <button className="btn">Add</button>
                  </form>
                  <div className="list mt">
                    {catExpenses.length === 0 && <Empty>Nothing spent here this month.</Empty>}
                    {catExpenses.map((t) => (
                      <div key={t.id} className="list-row small">
                        <span className="muted">{t.date?.slice(8)}</span>
                        <span className="title">{t.note || b.name}</span>
                        <span className="amount">{money(t.amount)}</span>
                        <Del onClick={() => expenses.remove(t.id)} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <form className="row" onSubmit={addCat}>
          <input className="input sm grow" placeholder="New category" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
          <input className="input sm num" inputMode="decimal" placeholder="Limit" value={newLimit} onChange={(e) => setNewLimit(e.target.value)} />
          <button className="pill">Add</button>
        </form>
      </div>
    </Card>
  );
}

function NoSpend({ month }) {
  const { items, add, remove } = useCollection("noSpendDays", { month });
  const d = parseMonth(month);
  const n = daysInMonth(d.getFullYear(), d.getMonth());
  const today = ymd();
  const byDate = Object.fromEntries(items.map((x) => [x.date, x]));
  const toggle = (date) => (byDate[date] ? remove(byDate[date].id) : add({ date, month }));
  return (
    <Card title="No-spend days" hint={`${items.length} this month`}>
      <div className="mini-grid">
        {Array.from({ length: n }, (_, i) => {
          const date = `${month}-${pad(i + 1)}`;
          return (
            <button key={date} className={`mini-day ${byDate[date] ? "on" : ""} ${date > today ? "future" : ""}`} onClick={() => toggle(date)}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="muted small mt">Tap a day when you spent nothing.</p>
    </Card>
  );
}

export default function Finances() {
  const { money, symbol, settings } = useSettings();
  const [month, setMonth] = useState(monthKey());
  const income = useCollection("transactions", { month, kind: "income" });
  const expenses = useCollection("transactions", { month, kind: "expense" });
  return (
    <Page kicker="Money, made calm" title={`Finances · ${monthLabel(month)}`} actions={<NavArrows onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} onToday={() => setMonth(monthKey())} />}>
      <div className="grid g-1-2">
        <SavingsJar money={money} symbol={symbol} goal={num(settings.savingsGoal)} />
        <ThisMonth month={month} money={money} symbol={symbol} income={income} expenses={expenses} />
      </div>
      <div className="grid g-2-1 mt" style={{ marginTop: 18 }}>
        <Budget month={month} money={money} symbol={symbol} expenses={expenses} />
        <NoSpend month={month} />
      </div>
    </Page>
  );
}
