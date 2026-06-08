import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ConfidenceMeter } from "@/components/ui/ConfidenceMeter";

describe("ConfidenceMeter", () => {
  it("renders correct percent text for score 0.72", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.72} />);

    // Assert
    expect(screen.getByText("72%")).toBeInTheDocument();
  });

  it("has role meter with aria-valuenow of 72 for score 0.72", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.72} />);

    // Assert
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "72");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
  });

  it("shows label 'High' for score 0.72", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.72} />);

    // Assert — visible label combines prefix and tier
    expect(screen.getByText(/High/)).toBeInTheDocument();
    expect(screen.getByText("Confidence: High")).toBeInTheDocument();
  });

  it("shows label 'Low' for score 0.25", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.25} />);

    // Assert
    expect(screen.getByText("Confidence: Low")).toBeInTheDocument();
  });

  it("clamps score above 1 to 100%", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={1.5} />);

    // Assert
    expect(screen.getByText("100%")).toBeInTheDocument();
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "100");
  });

  it("clamps score below 0 to 0%", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={-0.5} />);

    // Assert
    expect(screen.getByText("0%")).toBeInTheDocument();
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "0");
  });

  it("hides percent text when showPercent is false", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.72} showPercent={false} />);

    // Assert
    expect(screen.queryByText("72%")).not.toBeInTheDocument();
  });

  it("uses a custom label in the visible label and accessible name", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.72} label="Signal strength" />);

    // Assert — label is the single source of truth, surfaced via aria-labelledby
    expect(screen.getByText("Signal strength: High")).toBeInTheDocument();
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-labelledby");
    expect(meter).toHaveAttribute("aria-valuenow", "72");
    // Accessible name resolves from the referenced visible text nodes.
    expect(meter).toHaveAccessibleName(/Signal strength: High/);
  });

  it("links the meter to its visible label via aria-labelledby (no duplicate aria-label)", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.72} />);

    // Assert
    const meter = screen.getByRole("meter");
    expect(meter).not.toHaveAttribute("aria-label");
    expect(meter).toHaveAttribute("aria-labelledby");
    expect(meter).toHaveAccessibleName(/Confidence: High 72%/);
  });

  it("renders 'Very low' label for score 0.1", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.1} />);

    // Assert
    expect(screen.getByText("Confidence: Very low")).toBeInTheDocument();
  });

  it("renders 'Very high' label for score 0.9", () => {
    // Arrange + Act
    render(<ConfidenceMeter score={0.9} />);

    // Assert
    expect(screen.getByText("Confidence: Very high")).toBeInTheDocument();
  });
});
