import { ok, notFound } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { getSession } from "@/lib/db/repositories/sessions";
import { getMemoBySession } from "@/lib/db/repositories/memos";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const db = getSeededDb();
  const session = getSession(db, id);
  if (!session) return notFound("Session not found");
  const memo = getMemoBySession(db, id);
  return ok({ session, memo });
}
