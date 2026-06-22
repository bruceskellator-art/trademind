import type { CalibrationReport } from "@/lib/domain/types";

interface ReliabilityChartProps {
  report: CalibrationReport;
}

const SIZE = 240;
const PAD = 32;
const INNER = SIZE - PAD * 2;

function scale(v: number): number {
  return PAD + v * INNER;
}

function yScale(v: number): number {
  return PAD + (1 - v) * INNER;
}

/** Accessible SVG reliability (calibration) diagram with a screen-reader table fallback. */
export function ReliabilityChart({ report }: ReliabilityChartProps) {
  const { buckets } = report;

  const accessibleLabel =
    buckets.length === 0
      ? "No calibration data yet."
      : `Reliability diagram. ${buckets.length} buckets. Overall accuracy ${Math.round(report.overallAccuracy * 100)}%.`;

  return (
    <div>
      {buckets.length === 0 ? (
        <div className="flex items-center justify-center h-40 rounded-lg border border-border bg-surface-2">
          <p className="text-sm text-subtle">No resolved predictions yet.</p>
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={accessibleLabel}
          className="w-full max-w-xs"
        >
          {/* Gridlines */}
          {[0.25, 0.5, 0.75].map((v) => (
            <g key={v}>
              <line
                x1={scale(0)} y1={yScale(v)}
                x2={scale(1)} y2={yScale(v)}
                stroke="var(--tm-border)" strokeWidth="1"
              />
              <line
                x1={scale(v)} y1={yScale(0)}
                x2={scale(v)} y2={yScale(1)}
                stroke="var(--tm-border)" strokeWidth="1"
              />
            </g>
          ))}

          {/* Diagonal reference line */}
          <line
            x1={scale(0)} y1={yScale(0)}
            x2={scale(1)} y2={yScale(1)}
            stroke="var(--tm-text-subtle)" strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Axes */}
          <line x1={scale(0)} y1={yScale(0)} x2={scale(1)} y2={yScale(0)} stroke="var(--tm-border-strong)" strokeWidth="1" />
          <line x1={scale(0)} y1={yScale(0)} x2={scale(0)} y2={yScale(1)} stroke="var(--tm-border-strong)" strokeWidth="1" />

          {/* Axis labels */}
          <text x={SIZE / 2} y={SIZE - 4} textAnchor="middle" fontSize="9" fill="var(--tm-text-muted)">Predicted confidence</text>
          <text x={10} y={SIZE / 2} textAnchor="middle" fontSize="9" fill="var(--tm-text-muted)" transform={`rotate(-90, 10, ${SIZE / 2})`}>Observed accuracy</text>

          {/* Bucket points sized by count */}
          {buckets.map((b, i) => {
            const cx = scale(b.meanConfidence);
            const cy = yScale(b.observedAccuracy);
            const r = Math.max(4, Math.min(12, Math.sqrt(b.count) * 2));
            return (
              <circle
                key={i}
                cx={cx} cy={cy} r={r}
                fill="var(--tm-accent)"
                fillOpacity="0.8"
              >
                <title>{`Predicted: ${Math.round(b.meanConfidence * 100)}%, Observed: ${Math.round(b.observedAccuracy * 100)}%, n=${b.count}`}</title>
              </circle>
            );
          })}
        </svg>
      )}

      {/* Screen-reader table equivalent — only rendered when there is data */}
      {buckets.length > 0 && (
        <table className="sr-only">
          <caption>Calibration buckets</caption>
          <thead>
            <tr>
              <th scope="col">Bucket</th>
              <th scope="col">Mean predicted confidence</th>
              <th scope="col">Observed accuracy</th>
              <th scope="col">Count</th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((b, i) => (
              <tr key={i}>
                <td>{`${Math.round(b.lowerBound * 100)}–${Math.round(b.upperBound * 100)}%`}</td>
                <td>{`${Math.round(b.meanConfidence * 100)}%`}</td>
                <td>{`${Math.round(b.observedAccuracy * 100)}%`}</td>
                <td>{b.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
