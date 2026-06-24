import { test, expect } from "@playwright/test";

/**
 * Critical user journey in demo mode:
 * search → watch the agent trace → read the memo → verify a source →
 * add to watchlist → view the track record.
 */

test("home page shows the search hero and track-record stat", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /honest research for any stock/i }),
  ).toBeVisible();
  await expect(page.getByText(/demo data/i).first()).toBeVisible();
  await expect(page.getByText(/resolved calls|track record building/i)).toBeVisible();
});

test("research flow: search a ticker, watch the trace, read the memo", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel(/ticker or company name/i).fill("AAPL");
  await page.getByRole("button", { name: /^research$/i }).click();

  // Navigates to the research session page.
  await expect(page).toHaveURL(/\/research\/[0-9a-f-]+/, { timeout: 30_000 });

  // The agent trace streams, then the memo is revealed.
  await expect(page.getByText(/Apple Inc\./i).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: /bull case/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /bear case/i })).toBeVisible();

  // A confidence meter is present and honest about uncertainty.
  await expect(page.getByRole("meter")).toBeVisible();
});

test("memos list is reachable and shows seeded memos", async ({ page }) => {
  await page.goto("/memos");
  await expect(page.getByRole("heading", { name: /memos/i }).first()).toBeVisible();
  // At least one seeded memo row links to a memo detail page.
  await expect(page.locator('a[href^="/memo/"]').first()).toBeVisible();
});

test("watchlist: add a ticker and see it listed", async ({ page }) => {
  await page.goto("/watchlist");
  await page.getByRole("textbox", { name: /ticker symbol/i }).fill("MSFT");
  await page.getByRole("button", { name: /add/i }).click();
  await expect(page.getByText("MSFT")).toBeVisible({ timeout: 15_000 });
});

test("track record shows the reliability diagram and headline accuracy", async ({ page }) => {
  await page.goto("/track-record");
  await expect(page.getByRole("heading", { name: /track record/i })).toBeVisible();
  await expect(page.getByText(/overall accuracy/i)).toBeVisible();
  await expect(page.getByText(/reliability diagram/i)).toBeVisible();
});
