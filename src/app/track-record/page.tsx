export const dynamic = "force-dynamic";

import { getSeededDb } from "@/lib/db/index";
import { listResolvedPredictions } from "@/lib/db/repositories/predictions";
import { computeCalibration } from "@/lib/analysis/calibration";
import { ReliabilityChart } from "@/components/charts/ReliabilityChart";

export default function TrackRecordPage() {
  const db = getSeededDb();
  const report = computeCalibration(listResolvedPredictions(db));
  const accuracyPct = Math.round(report.overallAccuracy * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-10">
      <header>
        <h1 className="text-2xl font-semibold text-text">Track record</h1>
        <p className="mt-2 text-sm text-muted max-w-prose">
          How accurate has TradeMind been? Every resolved prediction is logged here so you can judge for yourself.
        </p>
      </header>

      {report.totalEvaluated === 0 ? (
        <div className="rounded-lg border border-border bg-surface-2 px-6 py-10 space-y-3">
          <h2 className="text-lg font-semibold text-text">Track record building…</h2>
          <p className="text-sm text-muted max-w-prose">
            TradeMind records a prediction each time it publishes a memo, then checks
            the outcome when the horizon arrives. Once enough predictions have been
            resolved, accuracy stats and a calibration chart will appear here.
          </p>
          <p className="text-sm text-muted max-w-prose">
            A well-calibrated tool sits on the diagonal: when it says 70% confidence,
            it should be right roughly 70% of the time.
          </p>
        </div>
      ) : (
        <>
          {/* Headline stats */}
          <section aria-label="Headline accuracy stats" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-border bg-surface px-5 py-4">
              <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1">Overall accuracy</p>
              <p className="font-mono tnum text-3xl font-semibold text-accent">{accuracyPct}%</p>
            </div>
            <div className="rounded-lg border border-border bg-surface px-5 py-4">
              <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1">Resolved calls</p>
              <p className="font-mono tnum text-3xl font-semibold text-text">{report.totalEvaluated}</p>
            </div>
            <div className="rounded-lg border border-border bg-surface px-5 py-4">
              <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1">Brier score</p>
              <p className="font-mono tnum text-3xl font-semibold text-text">
                {report.brierScore !== null ? report.brierScore.toFixed(3) : "—"}
              </p>
              <p className="text-xs text-subtle mt-1">Lower is better</p>
            </div>
          </section>

          {/* Chart + explainer */}
          <section aria-label="Calibration chart">
            <h2 className="text-lg font-semibold text-text mb-2">Reliability diagram</h2>
            <p className="text-sm text-muted mb-6 max-w-prose">
              A perfectly calibrated tool sits on the diagonal: when it says 70%, it&apos;s
              right ~70% of the time. Points above the diagonal mean under-confidence;
              points below mean over-confidence. Circle size reflects the number of
              predictions in that bucket.
            </p>
            <ReliabilityChart report={report} />
          </section>
        </>
      )}
    </div>
  );
}
