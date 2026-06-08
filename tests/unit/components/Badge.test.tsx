import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Badge, SentimentBadge } from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("applies neutral tone classes by default", () => {
    render(<Badge>Neutral</Badge>);
    const badge = screen.getByText("Neutral");
    expect(badge.className).toContain("bg-surface-2");
    expect(badge.className).toContain("text-muted");
  });

  it("applies bull tone classes when tone is bull", () => {
    render(<Badge tone="bull">Bullish</Badge>);
    const badge = screen.getByText("Bullish");
    expect(badge.className).toContain("bg-bull-subtle");
    expect(badge.className).toContain("text-bull");
  });

  it("applies bear tone classes when tone is bear", () => {
    render(<Badge tone="bear">Bearish</Badge>);
    const badge = screen.getByText("Bearish");
    expect(badge.className).toContain("bg-bear-subtle");
    expect(badge.className).toContain("text-bear");
  });
});

describe("SentimentBadge", () => {
  it("renders 'Bullish' label for bullish sentiment", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="bullish" />);

    // Assert
    expect(screen.getByText("Bullish")).toBeInTheDocument();
  });

  it("renders TrendingUp icon for bullish sentiment", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="bullish" />);

    // Assert — lucide renders an svg; verify it's present inside the badge
    const badge = screen.getByText("Bullish").closest("span");
    expect(badge?.querySelector("svg")).toBeInTheDocument();
  });

  it("renders 'Bearish' label for bearish sentiment", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="bearish" />);

    // Assert
    expect(screen.getByText("Bearish")).toBeInTheDocument();
  });

  it("renders an icon for bearish sentiment (not color-only)", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="bearish" />);

    // Assert
    const badge = screen.getByText("Bearish").closest("span");
    expect(badge?.querySelector("svg")).toBeInTheDocument();
  });

  it("renders 'Neutral' label for neutral sentiment", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="neutral" />);

    // Assert
    expect(screen.getByText("Neutral")).toBeInTheDocument();
  });

  it("renders an icon for neutral sentiment (not color-only)", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="neutral" />);

    // Assert
    const badge = screen.getByText("Neutral").closest("span");
    expect(badge?.querySelector("svg")).toBeInTheDocument();
  });

  it("applies bull tone for bullish sentiment", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="bullish" />);

    // Assert
    const badge = screen.getByText("Bullish").closest("span");
    expect(badge?.className).toContain("bg-bull-subtle");
  });

  it("applies bear tone for bearish sentiment", () => {
    // Arrange + Act
    render(<SentimentBadge sentiment="bearish" />);

    // Assert
    const badge = screen.getByText("Bearish").closest("span");
    expect(badge?.className).toContain("bg-bear-subtle");
  });
});
