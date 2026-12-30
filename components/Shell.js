"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SettingsProvider, useSettings } from "./SettingsProvider";

export const NAV = [
  { href: "/today", label: "Today", icon: "☼" },
  { href: "/calendar", label: "Calendar", icon: "▦" },
  { href: "/health", label: "Health", icon: "♡" },
  { href: "/goals", label: "Goals", icon: "△" },
  { href: "/finances", label: "Finances", icon: "◎" },
  { href: "/content", label: "Content", icon: "▭" },
  { href: "/vision", label: "Vision board", icon: "✧" },
  { href: "/dots", label: "Year in dots", icon: "⁘" },
  { href: "/reset", label: "Monthly reset", icon: "↻" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

function Brand() {
  const { settings } = useSettings();
  return (
    <div className="brand">
      <div className="brand-year serif">{settings.year || 2027}</div>
      <div className="brand-sub">{settings.name ? `${settings.name}'s year` : "Bloom planner"}</div>
    </div>
  );
}

function Inner({ children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // Pages depend on the user's own clock and time zone, so render them only in the browser
  // (avoids hydration mismatches between the server/build date and the user's date).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="app">
      <div className="backdrop" aria-hidden />
      <aside className={`sidebar glass ${open ? "open" : ""}`}>
        <Brand />
        <nav>
          {NAV.map((n) => {
            const active = path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`nav-item ${active ? "active" : ""}`} onClick={() => setOpen(false)}>
                <span className="nav-icon">{n.icon}</span>
                <span>{n.label}</span>
                {active && <span className="dot" />}
              </Link>
            );
          })}
        </nav>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="mobile-bar glass">
        <button className="round" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
        <Brand />
      </div>
      <main className="main">{mounted ? children : null}</main>
    </div>
  );
}

export default function Shell({ children }) {
  return (
    <SettingsProvider>
      <Inner>{children}</Inner>
    </SettingsProvider>
  );
}
