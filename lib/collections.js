// Every collection the API is allowed to touch, with the fields that can be used as filters.
export const COLLECTIONS = {
  settings: ["key"],
  tasks: ["date", "done"],
  habits: [],
  habitLogs: ["date", "habitId"],
  dayNotes: ["date"],
  events: ["date", "month"],
  healthLogs: ["date", "month"],
  goals: ["area", "done"],
  transactions: ["month", "kind", "category"],
  budgets: [],
  noSpendDays: ["date", "month"],
  content: ["status", "platform"],
  vision: [],
  dayRatings: ["date", "year"],
  monthlyResets: ["month"],
};

const MAX_STRING = 5000;

// Reject operator keys ($...) and dotted keys so request bodies can't inject Mongo operators.
export function sanitize(value, depth = 0) {
  if (depth > 5) throw new Error("Too deeply nested");
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Bad number");
    return value;
  }
  if (typeof value === "string") return value.slice(0, MAX_STRING);
  if (Array.isArray(value)) {
    if (value.length > 500) throw new Error("Array too long");
    return value.map((v) => sanitize(v, depth + 1));
  }
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith("$") || k.includes(".") || k === "_id" || k === "__proto__") continue;
      out[k] = sanitize(v, depth + 1);
    }
    return out;
  }
  throw new Error("Unsupported value");
}

export function buildFilter(col, searchParams) {
  const allowed = COLLECTIONS[col] || [];
  const filter = {};
  for (const field of allowed) {
    const v = searchParams.get(field);
    if (v === null) continue;
    filter[field] = v === "true" ? true : v === "false" ? false : v;
  }
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = String(from);
    if (to) filter.date.$lte = String(to);
  }
  return filter;
}

export function serialize(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: String(_id), ...rest };
}
