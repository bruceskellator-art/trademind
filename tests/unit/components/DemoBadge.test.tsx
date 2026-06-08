import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { DemoBadge } from "@/components/ui/DemoBadge";

describe("DemoBadge", () => {
  it("renders the visible 'Demo data' label", () => {
    // Arrange + Act
    render(<DemoBadge />);

    // Assert
    expect(screen.getByText("Demo data")).toBeInTheDocument();
  });

  it("exposes the full demo explanation to assistive tech via aria-describedby", () => {
    // Arrange + Act
    render(<DemoBadge />);

    // Assert — badge is linked to a description element by id
    const badge = screen.getByText("Demo data").closest("span");
    const describedBy = badge?.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();

    const description = document.getElementById(describedBy ?? "");
    expect(description).toBeInTheDocument();
    expect(description?.textContent).toContain("simulated demo data");
    expect(description?.className).toContain("sr-only");
  });
});
