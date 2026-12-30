import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { COLLECTIONS, sanitize, serialize } from "@/lib/collections";

export const dynamic = "force-dynamic";

function target(col, id) {
  if (!COLLECTIONS[col]) return { error: "Unknown collection" };
  if (!ObjectId.isValid(id)) return { error: "Bad id" };
  return { filter: { _id: new ObjectId(id) } };
}

export async function PATCH(req, { params }) {
  const { col, id } = await params;
  const t = target(col, id);
  if (t.error) return NextResponse.json({ error: t.error }, { status: 400 });
  try {
    const set = sanitize(await req.json());
    const db = await getDb();
    const doc = await db.collection(col).findOneAndUpdate(
      t.filter,
      { $set: { ...set, updatedAt: new Date().toISOString() } },
      { returnDocument: "after" }
    );
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(serialize(doc));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(req, { params }) {
  const { col, id } = await params;
  const t = target(col, id);
  if (t.error) return NextResponse.json({ error: t.error }, { status: 400 });
  const db = await getDb();
  await db.collection(col).deleteOne(t.filter);
  if (col === "habits") await db.collection("habitLogs").deleteMany({ habitId: id });
  return NextResponse.json({ ok: true });
}
