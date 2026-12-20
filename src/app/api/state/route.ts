import { db } from "@/db";
import { preview } from "@/db/schema";
import { eq } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(
    (await db.select().from(preview).limit(1))[0] ?? { version: 0 },
  );
}
export async function POST(r: Request) {
  const { version, data } = await r.json();
  if (!data?.orders || !data?.pilots || !Number.isInteger(version))
    return new Response(null, { status: 400 });
  const result = await db
    .insert(preview)
    .values({ id: 1, data, version: version + 1 })
    .onConflictDoUpdate({
      target: preview.id,
      set: { data, version: version + 1 },
      setWhere: eq(preview.version, version),
    })
    .returning();
  return Response.json(result[0] ?? {}, { status: result.length ? 200 : 409 });
}
