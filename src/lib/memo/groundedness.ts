import type { MemoPoint } from "@/lib/domain/types";
import type { Evidence, GroundednessVerdict } from "@/lib/providers/types";

export type JudgeFn = (
  claim: string,
  evidence: Evidence[],
) => Promise<GroundednessVerdict>;

export interface GatedPoints {
  kept: MemoPoint[];
  /** Human-readable "Could not verify: …" flags for demoted points. */
  uncertaintyFlags: string[];
}

/**
 * The anti-hallucination gate. Each candidate point must (a) cite at least one
 * source and (b) pass the groundedness judge against that source's evidence.
 * Points that fail are demoted to uncertainty flags rather than stated as facts.
 *
 * Pure with respect to the injected `judge` — testable with a fake judge.
 */
export async function gatePoints(
  points: MemoPoint[],
  evidenceById: Map<string, Evidence>,
  judge: JudgeFn,
): Promise<GatedPoints> {
  const kept: MemoPoint[] = [];
  const uncertaintyFlags: string[] = [];

  for (const point of points) {
    if (point.sourceIds.length === 0) {
      uncertaintyFlags.push(`Could not verify: ${point.point}`);
      continue;
    }

    const evidence = point.sourceIds
      .map((id) => evidenceById.get(id))
      .filter((e): e is Evidence => e !== undefined);

    if (evidence.length === 0) {
      uncertaintyFlags.push(`Could not verify: ${point.point}`);
      continue;
    }

    const verdict = await judge(point.point, evidence);
    if (verdict.grounded) {
      kept.push(point);
    } else {
      uncertaintyFlags.push(`Could not verify: ${point.point}`);
    }
  }

  return { kept, uncertaintyFlags };
}
