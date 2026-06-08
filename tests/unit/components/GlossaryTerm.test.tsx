import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";

describe("GlossaryTerm", () => {
  it("renders the term text when no children are provided", () => {
    // Arrange + Act
    render(
      <GlossaryTerm term="P/E Ratio" definition="Price-to-earnings ratio." />,
    );

    // Assert
    expect(screen.getByText("P/E Ratio")).toBeInTheDocument();
  });

  it("renders children instead of term when children are provided", () => {
    // Arrange + Act
    render(
      <GlossaryTerm term="P/E Ratio" definition="Price-to-earnings ratio.">
        <span>P/E</span>
      </GlossaryTerm>,
    );

    // Assert
    expect(screen.getByText("P/E")).toBeInTheDocument();
    expect(screen.queryByText("P/E Ratio")).not.toBeInTheDocument();
  });

  it("has the tooltip definition in the document", () => {
    // Arrange + Act
    render(
      <GlossaryTerm term="P/E Ratio" definition="Price-to-earnings ratio." />,
    );

    // Assert — tooltip element is present in the DOM (may be hidden)
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Price-to-earnings ratio.",
    );
  });

  it("exposes the trigger with role=button", () => {
    // Arrange + Act
    render(
      <GlossaryTerm term="P/E Ratio" definition="Price-to-earnings ratio." />,
    );

    // Assert
    const trigger = screen.getByRole("button", { name: "P/E Ratio" });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute("tabindex", "0");
  });

  it("links the term to the tooltip via aria-describedby only while visible", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <GlossaryTerm term="P/E Ratio" definition="Price-to-earnings ratio." />,
    );
    const tooltip = screen.getByRole("tooltip");
    const tooltipId = tooltip.id;
    const trigger = screen.getByText("P/E Ratio");

    // Assert — not referenced when hidden
    expect(tooltipId).toBeTruthy();
    expect(trigger).not.toHaveAttribute("aria-describedby");

    // Act — focus reveals the tooltip
    await user.tab();

    // Assert — now referenced
    expect(trigger).toHaveAttribute("aria-describedby", tooltipId);
  });

  it("tooltip is hidden before the term is focused", () => {
    // Arrange + Act
    render(
      <GlossaryTerm term="P/E Ratio" definition="Price-to-earnings ratio." />,
    );

    // Assert — tooltip has `hidden` class (our visibility implementation)
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.className).toContain("hidden");
  });

  it("tooltip becomes visible when the term is focused", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <GlossaryTerm term="EBITDA" definition="Earnings before interest, taxes, depreciation and amortization." />,
    );

    // Act — userEvent.tab() fires real focus events that React processes
    await user.tab();

    // Assert — tooltip switches from hidden to block
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.className).toContain("block");
    expect(tooltip.className).not.toContain("hidden");
  });

  it("tooltip is hidden after pressing Escape while focused", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <GlossaryTerm term="EBITDA" definition="Earnings before interest." />,
    );

    // Focus the trigger via tab so React's onFocus fires
    await user.tab();

    // Confirm tooltip is visible first
    expect(screen.getByRole("tooltip").className).toContain("block");

    // Act
    await user.keyboard("{Escape}");

    // Assert
    expect(screen.getByRole("tooltip").className).toContain("hidden");
  });

  it("tooltip is hidden after the term loses focus (blur)", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <>
        <GlossaryTerm term="EBITDA" definition="Earnings measure." />
        <button>Other</button>
      </>,
    );

    // Focus the trigger via tab
    await user.tab();
    expect(screen.getByRole("tooltip").className).toContain("block");

    // Act — tab away to the next focusable element
    await user.tab();

    // Assert
    expect(screen.getByRole("tooltip").className).toContain("hidden");
  });

  it("Enter toggles the tooltip visibility while focused", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <GlossaryTerm term="EBITDA" definition="Earnings measure." />,
    );

    // Focus the trigger (focus alone reveals the tooltip)
    await user.tab();
    expect(screen.getByRole("tooltip").className).toContain("block");

    // Act — Enter toggles it off
    await user.keyboard("{Enter}");

    // Assert — hidden after first toggle
    expect(screen.getByRole("tooltip").className).toContain("hidden");

    // Act — Enter toggles it back on
    await user.keyboard("{Enter}");

    // Assert — visible again
    expect(screen.getByRole("tooltip").className).toContain("block");
  });

  it("Space toggles the tooltip visibility while focused", async () => {
    // Arrange
    const user = userEvent.setup();
    render(
      <GlossaryTerm term="EBITDA" definition="Earnings measure." />,
    );

    // Focus the trigger
    await user.tab();
    expect(screen.getByRole("tooltip").className).toContain("block");

    // Act — Space toggles it off
    await user.keyboard(" ");

    // Assert
    expect(screen.getByRole("tooltip").className).toContain("hidden");
  });
});
