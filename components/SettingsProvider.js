"use client";
import { createContext, useContext, useMemo } from "react";
import { useKeyedDoc } from "./api";

export const CURRENCIES = [
  { code: "INR", locale: "en-IN" },
  { code: "USD", locale: "en-US" },
  { code: "EUR", locale: "de-DE" },
  { code: "GBP", locale: "en-GB" },
  { code: "AED", locale: "en-AE" },
  { code: "SGD", locale: "en-SG" },
  { code: "AUD", locale: "en-AU" },
  { code: "CAD", locale: "en-CA" },
  { code: "JPY", locale: "ja-JP" },
];

export const DEFAULT_SETTINGS = {
  name: "",
  currency: "INR",
  savingsGoal: 100000,
  year: 2027,
  waterGoal: 8,
  stepsGoal: 8000,
  sleepGoal: 8,
};

const Ctx = createContext(null);

export function SettingsProvider({ children }) {
  const { doc, save, loading } = useKeyedDoc("settings", { key: "main" }, DEFAULT_SETTINGS);
  const value = useMemo(() => {
    const cur = CURRENCIES.find((c) => c.code === doc.currency) || CURRENCIES[0];
    const fmt = new Intl.NumberFormat(cur.locale, { style: "currency", currency: cur.code, maximumFractionDigits: 0 });
    const symbol = fmt.formatToParts(0).find((p) => p.type === "currency")?.value || cur.code;
    return { settings: doc, save, loading, money: (n) => fmt.format(Number(n) || 0), symbol };
  }, [doc, save, loading]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
