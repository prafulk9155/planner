import { MongoClient } from "mongodb";
import { memoryDb } from "./memoryDb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "planner2027";

let clientPromise = globalThis._plannerMongo;

function connect() {
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local or your Vercel env vars.");
  if (!clientPromise) {
    const client = new MongoClient(uri, { maxPoolSize: 10 });
    clientPromise = client.connect().then(async (c) => {
      const db = c.db(dbName);
      // Helpful indexes, created once per cold start (cheap if they exist)
      await Promise.all([
        db.collection("tasks").createIndex({ date: 1 }),
        db.collection("events").createIndex({ date: 1 }),
        db.collection("habitLogs").createIndex({ date: 1, habitId: 1 }),
        db.collection("healthLogs").createIndex({ date: 1 }, { unique: true }),
        db.collection("dayNotes").createIndex({ date: 1 }, { unique: true }),
        db.collection("dayRatings").createIndex({ date: 1 }, { unique: true }),
        db.collection("transactions").createIndex({ month: 1, kind: 1 }),
        db.collection("noSpendDays").createIndex({ date: 1 }, { unique: true }),
        db.collection("monthlyResets").createIndex({ month: 1 }, { unique: true }),
      ]).catch(() => {});
      return c;
    });
    globalThis._plannerMongo = clientPromise;
  }
  return clientPromise;
}

export async function getDb() {
  if (uri === "memory" && process.env.NODE_ENV !== "production") return memoryDb;
  const client = await connect();
  return client.db(dbName);
}
