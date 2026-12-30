// Seeds made-up demo data into a running planner (used for README screenshots).
// Usage: BASE_URL=http://localhost:3000 node scripts/seed-demo.mjs
const BASE = process.env.BASE_URL || "http://localhost:3000";

async function call(method, col, body) {
  const res = await fetch(`${BASE}/api/data/${col}`, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${col}: ${res.status} ${await res.text()}`);
  return res.json();
}
const add = (col, body) => call("POST", col, body);
const upsert = (col, match, set) => call("PUT", col, { match, set });
const d = (day) => `2027-01-${String(day).padStart(2, "0")}`;

await upsert("settings", { key: "main" }, { name: "Alex", currency: "INR", savingsGoal: 100000, year: 2027, waterGoal: 8, sleepGoal: 8, stepsGoal: 8000 });

// Savings jar
for (const [amount, day] of [[20000, 2], [15000, 6], [10000, 10], [12500, 14], [5000, 17]]) {
  await add("transactions", { kind: "saving", amount, date: d(day), month: "2027-01" });
}

// Income + budget + expenses
await add("transactions", { kind: "income", label: "Salary", amount: 85000, month: "2027-01", date: d(1) });
await add("transactions", { kind: "income", label: "Freelance project", amount: 15000, month: "2027-01", date: d(12) });
await add("transactions", { kind: "income", label: "Salary", amount: 82000, month: "2026-12", date: "2026-12-01" });
await add("transactions", { kind: "expense", category: "Home", amount: 51000, month: "2026-12", date: "2026-12-05" });
const budgets = [["Home", 25000], ["Food", 9000], ["Transport", 4000], ["Fun", 5000], ["Health", 3000]];
for (const [i, [name, limit]] of budgets.entries()) await add("budgets", { name, limit, order: i });
for (const [category, amount, note, day] of [
  ["Home", 22000, "Rent", 1], ["Home", 1800, "Electricity", 7], ["Food", 3200, "Groceries", 3], ["Food", 1450, "Dinner out", 9],
  ["Food", 900, "Groceries", 15], ["Transport", 1500, "Metro card", 2], ["Fun", 3400, "Concert", 11], ["Fun", 2100, "Books", 16],
  ["Health", 900, "Pharmacy", 8],
]) await add("transactions", { kind: "expense", category, amount, note, month: "2027-01", date: d(day) });
for (const day of [4, 5, 10, 13, 14, 17]) await add("noSpendDays", { date: d(day), month: "2027-01" });

// Today
const today = d(18);
for (const [i, [title, done]] of [["Finish project proposal", true], ["Call the bank about the card", false], ["30 min revision: history notes", false]].entries()) {
  await add("tasks", { date: today, title, done, order: i });
}
const habits = [];
for (const [i, name] of ["Read 20 pages", "Walk 30 minutes", "No phone after 10 PM", "Stretch"].entries()) habits.push(await add("habits", { name, order: i }));
for (const h of habits.slice(0, 2)) await add("habitLogs", { date: today, habitId: h.id });
await upsert("dayNotes", { date: today }, { text: "Good focus in the morning. Proposal is done, now keep the evening light.", grateful: "Sunny walk at lunch" });
await upsert("healthLogs", { date: today }, { water: 5, sleep: 7.5, steps: 6200, workout: true, month: "2027-01" });

// Year in dots (deterministic pattern)
const moods = [4, 3, 5, 4, 2, 4, 5, 3, 4, 4, 5, 3, 2, 4, 5, 4, 4, 5];
for (const [i, rating] of moods.entries()) await upsert("dayRatings", { date: d(i + 1) }, { rating, year: "2027" });

// Calendar
for (const [day, title, time, color] of [
  [3, "Dentist", "10:00", "sky"], [8, "Team offsite", "", "gold"], [11, "Concert", "19:30", "lilac"], [15, "Mom's birthday", "", "coral"],
  [18, "Gym", "07:00", "mint"], [18, "Project review", "15:00", "sky"], [22, "Weekend trip", "", "gold"], [26, "Mock test", "09:00", "coral"],
  [29, "Monthly reset", "18:00", "lilac"],
]) await add("events", { date: d(day), month: "2027-01", title, time, color });

// Health history
for (let day = 5; day < 18; day++) {
  await upsert("healthLogs", { date: d(day) }, { water: 4 + (day % 5), sleep: 6 + (day % 4) * 0.5, steps: 4000 + day * 300, workout: day % 2 === 0, month: "2027-01" });
}

// Goals
for (const g of [
  { title: "Read 24 books", area: "Learning", target: 24, unit: "books", progress: 2, why: "Two books a month, mostly non-fiction.", steps: [{ text: "Make a reading list", done: true }, { text: "Read before bed", done: false }] },
  { title: "Run a 10K", area: "Health", target: 0, deadline: "2027-06-30", why: "Feel strong and fit.", steps: [{ text: "Run 3K without stopping", done: true }, { text: "Run 5K", done: true }, { text: "Run 8K", done: false }, { text: "Race day", done: false }] },
  { title: "Emergency fund of ₹1,00,000", area: "Money", target: 10, unit: "steps of 10K", progress: 6, why: "Peace of mind." },
  { title: "Ship a side project", area: "Career", target: 0, deadline: "2027-03-31", steps: [{ text: "Pick the idea", done: true }, { text: "Build MVP", done: false }, { text: "Launch", done: false }] },
]) await add("goals", { done: false, steps: [], ...g });

// Content
for (const [title, platform, status, date] of [
  ["5 habits that changed my mornings", "Instagram", "idea", ""], ["Desk setup tour", "YouTube", "idea", ""],
  ["What I learned building a planner", "LinkedIn", "drafting", ""], ["January reading list", "Instagram", "scheduled", "2027-01-24"],
  ["Year in dots: how I track mood", "Blog", "scheduled", "2027-01-27"], ["2027 goals carousel", "Instagram", "posted", "2027-01-02"],
]) await add("content", { title, platform, status, date, notes: "" });

// Vision board
for (const [text, tint] of [
  ["Calm mornings, slow coffee", "#f7d6cc"], ["Trip to the mountains", "#d6e4f4"], ["Strong body, clear mind", "#d4ece2"],
  ["Debt free & saving 30%", "#f4e6b8"], ["Learn to play the guitar", "#e3d9f3"], ["More time with family", "#f6dfe8"],
]) await add("vision", { text, tint });

// Monthly reset
await upsert("monthlyResets", { month: "2027-01" }, {
  checklist: [
    { text: "Review last month's budget", done: true }, { text: "Clear phone photos & downloads", done: true },
    { text: "Cancel subscriptions I don't use", done: false }, { text: "Plan big dates on the calendar", done: true },
    { text: "Set 3 goals for this month", done: true }, { text: "Clean desk and inbox", done: false },
  ],
  wins: "Kept a 10-day reading streak.", lessons: "Planning the week on Sunday saves me hours.",
  letgo: "Doom-scrolling at night.", focus: "Consistency over intensity.", word: "Steady",
});

console.log("Demo data seeded.");
