import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { COLLECTIONS, serialize } from "@/lib/collections";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const out = { exportedAt: new Date().toISOString() };
  for (const col of Object.keys(COLLECTIONS)) {
    out[col] = (await db.collection(col).find({}).toArray()).map(serialize);
  }
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="planner-2027-backup.json"`,
    },
  });
}
