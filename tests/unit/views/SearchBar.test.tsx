import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SearchBar } from "@/components/search/SearchBar";

// Minimal router mock — SearchBar uses useRouter for navigation only
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("SearchBar", () => {
  it("renders the search input", () => {
    render(<SearchBar />);
    expect(screen.getByPlaceholderText(/Enter ticker or company name/i)).toBeInTheDocument();
  });

  it("renders all four example ticker chips", () => {
    render(<SearchBar />);
    expect(screen.getByText("AAPL")).toBeInTheDocument();
    expect(screen.getByText("NVDA")).toBeInTheDocument();
    expect(screen.getByText("TSLA")).toBeInTheDocument();
    expect(screen.getByText("KO")).toBeInTheDocument();
  });

  it("renders the submit button", () => {
    render(<SearchBar />);
    expect(screen.getByRole("button", { name: /^research$/i })).toBeInTheDocument();
  });
});
