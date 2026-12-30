export const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const parseMonth = (s) => { const [y, m] = s.split("-").map(Number); return new Date(y, m - 1, 1); };
export const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
export const addMonths = (key, n) => { const d = parseMonth(key); d.setMonth(d.getMonth() + n); return monthKey(d); };
export const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
export const WEEKDAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export const monthLabel = (key) => { const d = parseMonth(key); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
export const prettyDate = (s) => parseYmd(s).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
// Monday-first offset of the first day of a month
export const firstWeekday = (y, m) => (new Date(y, m, 1).getDay() + 6) % 7;
