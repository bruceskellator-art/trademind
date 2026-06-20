import { ok } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { listResolvedPredictions } from "@/lib/db/repositories/predictions";
import { computeCalibration } from "@/lib/analysis/calibration";

export async function GET(): Promise<Response> {
  const db = getSeededDb();
  return ok(computeCalibration(listResolvedPredictions(db)));
}
