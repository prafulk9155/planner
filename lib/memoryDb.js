// Tiny in-memory stand-in for MongoDB, ONLY for local preview (MONGODB_URI=memory in `npm run dev`).
// Data is lost on restart. Never used in production.
import { ObjectId } from "mongodb";

function matches(doc, filter) {
  return Object.entries(filter).every(([k, cond]) => {
    const v = doc[k];
    if (cond && typeof cond === "object" && !(cond instanceof ObjectId)) {
      if ("$gte" in cond && !(v >= cond.$gte)) return false;
      if ("$lte" in cond && !(v <= cond.$lte)) return false;
      return true;
    }
    if (cond instanceof ObjectId) return v instanceof ObjectId && v.equals(cond);
    return v === cond;
  });
}

class Cursor {
  constructor(rows) { this.rows = rows; }
  sort(spec) {
    const keys = Object.entries(spec);
    this.rows.sort((a, b) => {
      for (const [k, dir] of keys) {
        const x = a[k] ?? "", y = b[k] ?? "";
        if (x < y) return -dir;
        if (x > y) return dir;
      }
      return 0;
    });
    return this;
  }
  limit(n) { this.rows = this.rows.slice(0, n); return this; }
  async toArray() { return this.rows.map((r) => ({ ...r })); }
}

class Collection {
  constructor() { this.rows = []; }
  find(filter = {}) { return new Cursor(this.rows.filter((r) => matches(r, filter))); }
  async insertOne(doc) { const _id = new ObjectId(); this.rows.push({ _id, ...doc }); return { insertedId: _id }; }
  async findOneAndUpdate(filter, update, opts = {}) {
    let row = this.rows.find((r) => matches(r, filter));
    if (!row) {
      if (!opts.upsert) return null;
      row = { _id: new ObjectId(), ...(update.$setOnInsert || {}) };
      this.rows.push(row);
    }
    Object.assign(row, update.$set || {});
    return { ...row };
  }
  async deleteOne(filter) { const i = this.rows.findIndex((r) => matches(r, filter)); if (i >= 0) this.rows.splice(i, 1); }
  async deleteMany(filter) { this.rows = this.rows.filter((r) => !matches(r, filter)); }
  async createIndex() {}
}

const store = (globalThis._plannerMemory ||= {});
export const memoryDb = {
  collection(name) { return (store[name] ||= new Collection()); },
};
