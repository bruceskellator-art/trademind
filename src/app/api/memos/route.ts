import { z } from "zod";
import { ok, fail } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { listMemos } from "@/lib/db/repositories/memos";

const querySchema = z.object({
  ticker: z.string().optional(),
  sentiment: z.enum(["bullish", "neutral", "bearish"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Invalid query params", 400);
  }
  const db = getSeededDb();
  return ok(listMemos(db, parsed.data));
}
