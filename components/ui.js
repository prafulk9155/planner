"use client";

export function Page({ kicker, title, actions, children }) {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          {kicker && <div className="kicker">{kicker}</div>}
          <h1 className="serif">{title}</h1>
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

export function Card({ title, hint, children, className = "", right }) {
  return (
    <section className={`card ${className}`}>
      {(title || hint || right) && (
        <div className="card-head">
          {title && <h2 className="serif">{title}</h2>}
          {hint && <span className="hint">{hint}</span>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function NavArrows({ onPrev, onNext, onToday }) {
  return (
    <div className="arrows">
      <button className="round" onClick={onPrev} aria-label="Previous">‹</button>
      {onToday && <button className="pill ghost" onClick={onToday}>Today</button>}
      <button className="round" onClick={onNext} aria-label="Next">›</button>
    </div>
  );
}

export function Bar({ value, max, tone = "coral" }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const over = max > 0 && value > max;
  return (
    <div className="bar">
      <div className={`bar-fill ${over ? "over" : tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ children }) {
  return <p className="empty">{children}</p>;
}

export function Del({ onClick, label = "Delete" }) {
  return <button className="x" onClick={onClick} aria-label={label} title={label}>×</button>;
}
