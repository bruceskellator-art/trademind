import { ok } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { listPredictions } from "@/lib/db/repositories/predictions";

export async function GET(): Promise<Response> {
  const db = getSeededDb();
  return ok(listPredictions(db));
}
