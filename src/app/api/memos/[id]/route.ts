import { ok, notFound } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { getMemo } from "@/lib/db/repositories/memos";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const db = getSeededDb();
  const memo = getMemo(db, id);
  if (!memo) return notFound("Memo not found");
  return ok(memo);
}
