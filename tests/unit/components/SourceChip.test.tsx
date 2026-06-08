import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { SourceChip } from "@/components/ui/SourceChip";

describe("SourceChip", () => {
  it("renders the kind prefix in uppercase", () => {
    // Arrange + Act
    render(
      <SourceChip id="s1" kind="news" title="Fed raises rates" />,
    );

    // Assert
    expect(screen.getByText("news")).toBeInTheDocument();
  });

  it("renders the title text", () => {
    // Arrange + Act
    render(
      <SourceChip id="s1" kind="news" title="Fed raises rates" />,
    );

    // Assert
    expect(screen.getByText("Fed raises rates")).toBeInTheDocument();
  });

  it("calls onSelect with the source id when the button is clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    const handleSelect = vi.fn();
    render(
      <SourceChip
        id="src-42"
        kind="filing"
        title="10-K Annual Report"
        onSelect={handleSelect}
      />,
    );

    // Act
    await user.click(screen.getByRole("button"));

    // Assert
    expect(handleSelect).toHaveBeenCalledOnce();
    expect(handleSelect).toHaveBeenCalledWith("src-42");
  });

  it("renders a button when onSelect is provided", () => {
    // Arrange + Act
    render(
      <SourceChip
        id="s1"
        kind="price"
        title="Price data"
        onSelect={() => undefined}
      />,
    );

    // Assert
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("renders an anchor with href and rel='noopener noreferrer' for an https href", () => {
    // Arrange + Act
    render(
      <SourceChip
        id="s1"
        kind="fundamental"
        title="Balance sheet"
        href="https://example.com/balance-sheet"
      />,
    );

    // Assert
    const link = screen.getByRole("link", { name: /balance sheet/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "https://example.com/balance-sheet");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does NOT render an anchor for a javascript: href (renders a span instead)", () => {
    // Arrange + Act
    render(
      <SourceChip
        id="s1"
        kind="news"
        // eslint-disable-next-line no-script-url
        href={"javascript:alert(1)"}
        title="Malicious"
      />,
    );

    // Assert — unsafe scheme falls through to a non-link span
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Malicious")).toBeInTheDocument();
  });

  it("does NOT render an anchor for a data: href", () => {
    // Arrange + Act
    render(
      <SourceChip
        id="s1"
        kind="news"
        href="data:text/html,<script>alert(1)</script>"
        title="Data URI"
      />,
    );

    // Assert
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Data URI")).toBeInTheDocument();
  });

  it("does not render a button when only href is provided", () => {
    // Arrange + Act
    render(
      <SourceChip
        id="s1"
        kind="calculation"
        title="DCF model"
        href="https://example.com/dcf"
      />,
    );

    // Assert
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders onSelect button even when href is also provided (onSelect takes priority)", async () => {
    // Arrange
    const user = userEvent.setup();
    const handleSelect = vi.fn();
    render(
      <SourceChip
        id="s1"
        kind="news"
        title="Article"
        onSelect={handleSelect}
        href="https://example.com"
      />,
    );

    // Act
    await user.click(screen.getByRole("button"));

    // Assert
    expect(handleSelect).toHaveBeenCalledWith("s1");
  });
});
