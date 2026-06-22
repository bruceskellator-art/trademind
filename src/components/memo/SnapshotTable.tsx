import { GlossaryTerm } from "@/components/ui";
import type { FinancialSnapshot } from "@/lib/domain/types";

interface SnapshotTableProps {
  snapshot: FinancialSnapshot;
}

function fmt(val: number | null, prefix = "", suffix = ""): string {
  if (val === null) return "—";
  return `${prefix}${val.toLocaleString()}${suffix}`;
}

function fmtPct(val: number | null): string {
  if (val === null) return "—";
  return `${(val * 100).toFixed(1)}%`;
}

function fmtLargeCurrency(val: number | null, currency: string): string {
  if (val === null) return "—";
  if (Math.abs(val) >= 1e12) return `${currency}${(val / 1e12).toFixed(2)}T`;
  if (Math.abs(val) >= 1e9) return `${currency}${(val / 1e9).toFixed(2)}B`;
  if (Math.abs(val) >= 1e6) return `${currency}${(val / 1e6).toFixed(2)}M`;
  return `${currency}${val.toLocaleString()}`;
}

/** Financial snapshot table with glossary terms for jargon. */
export function SnapshotTable({ snapshot: s }: SnapshotTableProps) {
  const cur = s.currency;
  const rows = [
    { label: "Price", value: fmt(s.price, cur) },
    {
      label: (
        <GlossaryTerm term="Market cap" definition="Total market value of all outstanding shares (price × shares outstanding).">
          Market cap
        </GlossaryTerm>
      ),
      value: fmtLargeCurrency(s.marketCap, cur),
    },
    {
      label: (
        <GlossaryTerm term="P/E ratio" definition="Price-to-earnings ratio: share price divided by earnings per share over the last twelve months.">
          P/E ratio
        </GlossaryTerm>
      ),
      value: fmt(s.peRatio),
    },
    { label: "Revenue growth (YoY)", value: fmtPct(s.revenueGrowthYoY) },
    { label: "Gross margin", value: fmtPct(s.grossMargin) },
    {
      label: (
        <GlossaryTerm term="Free cash flow" definition="Cash generated after capital expenditure — the money a business has left to pay debts, dividends, or reinvest.">
          Free cash flow
        </GlossaryTerm>
      ),
      value: fmtLargeCurrency(s.freeCashFlow, cur),
    },
    {
      label: "52-week range",
      value:
        s.fiftyTwoWeekLow !== null && s.fiftyTwoWeekHigh !== null
          ? `${cur}${s.fiftyTwoWeekLow.toLocaleString()} – ${cur}${s.fiftyTwoWeekHigh.toLocaleString()}`
          : "—",
    },
  ] as const;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <caption className="sr-only">Financial snapshot</caption>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-border last:border-0">
              <th
                scope="row"
                className="py-2 pr-4 text-left font-medium text-muted whitespace-nowrap w-1/2"
              >
                {row.label}
              </th>
              <td className="py-2 text-right font-mono tnum text-text">
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
