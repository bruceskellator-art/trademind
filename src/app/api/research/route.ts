import { z } from "zod";
import { ok, fail } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { runResearch } from "@/lib/research/runResearch";

const bodySchema = z.object({
  query: z.string().min(1, "query is required").max(120, "query must be 120 chars or fewer"),
});

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Invalid request", 400);
  }

  const { query } = parsed.data;

  try {
    const db = getSeededDb();
    const { session } = await runResearch(db, query);
    return ok({ sessionId: session.id, ticker: session.ticker });
  } catch (err) {
    console.error("[POST /api/research] unexpected error:", err);
    return fail("Something went wrong", 500);
  }
}
