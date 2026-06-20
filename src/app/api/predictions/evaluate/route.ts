import { ok, fail } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { listDuePredictions, resolvePrediction } from "@/lib/db/repositories/predictions";
import { makeProviders } from "@/lib/providers/factory";
import { scorePrediction } from "@/lib/analysis/predictions";

export async function POST(): Promise<Response> {
  try {
    const db = getSeededDb();
    const providers = makeProviders();
    const now = new Date().toISOString();
    const due = listDuePredictions(db, now);
    let resolved = 0;

    for (const p of due) {
      const price = await providers.market.getPriceAt(p.ticker, p.evaluateAt);
      if (price !== null) {
        const outcome = scorePrediction(p, price);
        resolvePrediction(db, p.id, outcome.actualValue, price, outcome.wasCorrect, now);
        resolved++;
      }
    }

    return ok({ resolved });
  } catch (err) {
    console.error("[POST /api/predictions/evaluate] unexpected error:", err);
    return fail("Something went wrong", 500);
  }
}
