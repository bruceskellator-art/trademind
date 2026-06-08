import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("renders children", () => {
    // Arrange + Act
    render(<Button>Click me</Button>);

    // Assert
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("applies primary variant classes by default", () => {
    // Arrange + Act
    render(<Button>Primary</Button>);

    // Assert
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-accent");
    expect(btn.className).toContain("text-accent-fg");
  });

  it("applies secondary variant classes when variant is secondary", () => {
    // Arrange + Act
    render(<Button variant="secondary">Secondary</Button>);

    // Assert
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-surface");
    expect(btn.className).toContain("border-border");
  });

  it("applies ghost variant classes when variant is ghost", () => {
    // Arrange + Act
    render(<Button variant="ghost">Ghost</Button>);

    // Assert
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-transparent");
  });

  it("applies danger variant classes when variant is danger", () => {
    // Arrange + Act
    render(<Button variant="danger">Danger</Button>);

    // Assert
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("text-white");
  });

  it("shows spinner, sets aria-busy, and disables button when isLoading is true", () => {
    // Arrange + Act
    render(<Button isLoading>Save</Button>);

    // Assert
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("calls onClick handler when clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click</Button>);

    // Act
    await user.click(screen.getByRole("button"));

    // Assert
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("does not call onClick when button is disabled", async () => {
    // Arrange
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Button disabled onClick={handleClick}>Disabled</Button>);

    // Act
    await user.click(screen.getByRole("button"));

    // Assert
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("does not call onClick when isLoading is true", async () => {
    // Arrange
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Button isLoading onClick={handleClick}>Loading</Button>);

    // Act
    await user.click(screen.getByRole("button"));

    // Assert
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders leftIcon before children when not loading", () => {
    // Arrange + Act
    render(<Button leftIcon={<span data-testid="icon" />}>With Icon</Button>);

    // Assert
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByText("With Icon")).toBeInTheDocument();
  });

  it("applies cursor-not-allowed class when disabled", () => {
    // Arrange + Act
    render(<Button disabled>Disabled</Button>);

    // Assert
    expect(screen.getByRole("button").className).toContain("cursor-not-allowed");
  });

  it("applies reduced opacity when disabled", () => {
    // Arrange + Act
    render(<Button disabled>Disabled</Button>);

    // Assert
    expect(screen.getByRole("button").className).toContain("opacity-50");
  });

  it("forwards ref to the underlying button element", () => {
    // Arrange
    const ref = createRef<HTMLButtonElement>();

    // Act
    render(<Button ref={ref}>Ref</Button>);

    // Assert
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toBe(screen.getByRole("button"));
  });
});
