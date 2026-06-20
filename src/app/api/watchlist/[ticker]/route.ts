import { ok } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { removeFromWatchlist } from "@/lib/db/repositories/watchlist";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ ticker: string }> },
): Promise<Response> {
  const { ticker } = await params;
  const db = getSeededDb();
  removeFromWatchlist(db, ticker.toUpperCase());
  return ok({ removed: ticker.toUpperCase() });
}
