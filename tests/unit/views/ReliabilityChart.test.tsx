import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ReliabilityChart } from "@/components/charts/ReliabilityChart";
import type { CalibrationReport } from "@/lib/domain/types";

const REPORT_WITH_BUCKETS: CalibrationReport = {
  totalEvaluated: 30,
  overallAccuracy: 0.7,
  brierScore: 0.18,
  buckets: [
    { lowerBound: 0.5, upperBound: 0.6, meanConfidence: 0.55, observedAccuracy: 0.5, count: 10 },
    { lowerBound: 0.6, upperBound: 0.7, meanConfidence: 0.65, observedAccuracy: 0.7, count: 12 },
    { lowerBound: 0.7, upperBound: 0.8, meanConfidence: 0.75, observedAccuracy: 0.8, count: 8 },
  ],
};

const EMPTY_REPORT: CalibrationReport = {
  totalEvaluated: 0,
  overallAccuracy: 0,
  brierScore: null,
  buckets: [],
};

describe("ReliabilityChart", () => {
  it("renders table rows for each bucket", () => {
    render(<ReliabilityChart report={REPORT_WITH_BUCKETS} />);
    // Table has 3 data rows
    expect(screen.getByText("50–60%")).toBeInTheDocument();
    expect(screen.getByText("60–70%")).toBeInTheDocument();
    expect(screen.getByText("70–80%")).toBeInTheDocument();
  });

  it("renders observed accuracy values in the table", () => {
    render(<ReliabilityChart report={REPORT_WITH_BUCKETS} />);
    expect(screen.getByText("50%")).toBeInTheDocument(); // observedAccuracy 0.5
    expect(screen.getByText("70%")).toBeInTheDocument(); // observedAccuracy 0.7
    expect(screen.getByText("80%")).toBeInTheDocument(); // observedAccuracy 0.8
  });

  it("renders empty state when no buckets", () => {
    render(<ReliabilityChart report={EMPTY_REPORT} />);
    expect(screen.getByText(/No resolved predictions yet/)).toBeInTheDocument();
  });

  it("has an accessible name on the SVG", () => {
    render(<ReliabilityChart report={REPORT_WITH_BUCKETS} />);
    const svg = document.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-label")).toBeTruthy();
  });

  it("does not render a screen-reader table when there are no buckets", () => {
    render(<ReliabilityChart report={EMPTY_REPORT} />);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
