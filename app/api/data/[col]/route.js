import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { COLLECTIONS, buildFilter, sanitize, serialize } from "@/lib/collections";

export const dynamic = "force-dynamic";

function bad(msg, status = 400) {
  return NextResponse.json({ error: msg }, { status });
}

async function readJson(req) {
  const text = await req.text();
  if (text.length > 200_000) throw new Error("Body too large");
  return text ? JSON.parse(text) : {};
}

// GET /api/data/:col?field=value&from=YYYY-MM-DD&to=YYYY-MM-DD
export async function GET(req, { params }) {
  const { col } = await params;
  if (!COLLECTIONS[col]) return bad("Unknown collection", 404);
  try {
    const db = await getDb();
    const filter = buildFilter(col, req.nextUrl.searchParams);
    const docs = await db.collection(col).find(filter).sort({ order: 1, createdAt: 1 }).limit(2000).toArray();
    return NextResponse.json(docs.map(serialize));
  } catch (e) {
    return bad(e.message, 500);
  }
}

// POST /api/data/:col  -> insert a document
export async function POST(req, { params }) {
  const { col } = await params;
  if (!COLLECTIONS[col]) return bad("Unknown collection", 404);
  try {
    const body = sanitize(await readJson(req));
    const now = new Date().toISOString();
    const doc = { ...body, createdAt: now, updatedAt: now };
    const db = await getDb();
    const res = await db.collection(col).insertOne(doc);
    return NextResponse.json(serialize({ _id: res.insertedId, ...doc }), { status: 201 });
  } catch (e) {
    return bad(e.message);
  }
}

// PUT /api/data/:col  { match: {date: "..."}, set: {...} } -> upsert one document by its key fields
export async function PUT(req, { params }) {
  const { col } = await params;
  if (!COLLECTIONS[col]) return bad("Unknown collection", 404);
  try {
    const { match, set } = await readJson(req);
    const allowed = COLLECTIONS[col];
    const filter = {};
    for (const [k, v] of Object.entries(match || {})) {
      if (!allowed.includes(k)) return bad(`Can't match on ${k}`);
      if (typeof v !== "string") return bad("Match values must be strings");
      filter[k] = v;
    }
    if (!Object.keys(filter).length) return bad("match is required");
    const clean = sanitize(set || {});
    for (const k of [...Object.keys(filter), "createdAt", "updatedAt"]) delete clean[k];
    const now = new Date().toISOString();
    const db = await getDb();
    const doc = await db.collection(col).findOneAndUpdate(
      filter,
      { $set: { ...clean, updatedAt: now }, $setOnInsert: { ...filter, createdAt: now } },
      { upsert: true, returnDocument: "after" }
    );
    return NextResponse.json(serialize(doc));
  } catch (e) {
    return bad(e.message);
  }
}
