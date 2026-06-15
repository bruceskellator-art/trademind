import { describe, it, expect } from "vitest";
import { makePriceSeries, priceAtOrBefore } from "@/fixtures/priceSeries";

describe("makePriceSeries", () => {
  it("returns empty array when days is 0", () => {
    expect(makePriceSeries(42, 100, 200, 0)).toEqual([]);
  });

  it("returns empty array when days is negative", () => {
    expect(makePriceSeries(42, 100, 200, -5)).toEqual([]);
  });

  it("returns the requested number of points", () => {
    expect(makePriceSeries(1001, 165, 195, 130)).toHaveLength(130);
    expect(makePriceSeries(99, 50, 80, 30)).toHaveLength(30);
    expect(makePriceSeries(1, 10, 10, 1)).toHaveLength(1);
  });

  it("is deterministic: same seed produces identical arrays", () => {
    const a = makePriceSeries(1001, 165, 195, 130);
    const b = makePriceSeries(1001, 165, 195, 130);
    expect(a).toEqual(b);
  });

  it("different seeds produce different arrays", () => {
    const a = makePriceSeries(1001, 165, 195, 130);
    const b = makePriceSeries(2001, 165, 195, 130);
    expect(a).not.toEqual(b);
  });

  it("dates are strictly ascending (oldest first)", () => {
    const series = makePriceSeries(1001, 165, 195, 130);
    for (let i = 1; i < series.length; i++) {
      const prev = series[i - 1];
      const curr = series[i];
      expect(prev).toBeDefined();
      expect(curr).toBeDefined();
      expect(curr!.date > prev!.date).toBe(true);
    }
  });

  it("last point is anchored at 2026-06-20", () => {
    const series = makePriceSeries(1001, 165, 195, 130);
    expect(series[series.length - 1]?.date).toBe("2026-06-20T00:00:00.000Z");
  });

  it("all closes are positive", () => {
    const series = makePriceSeries(3001, 180, 220, 130);
    for (const point of series) {
      expect(point.close).toBeGreaterThan(0);
    }
  });

  it("closes are rounded to 2 decimal places", () => {
    const series = makePriceSeries(4001, 58, 65, 130);
    for (const point of series) {
      const rounded = Math.round(point.close * 100) / 100;
      expect(point.close).toBe(rounded);
    }
  });
});

describe("priceAtOrBefore", () => {
  const series = makePriceSeries(1001, 165, 195, 130);

  it("returns null when isoDate is before all points", () => {
    expect(priceAtOrBefore(series, "2020-01-01T00:00:00.000Z")).toBeNull();
  });

  it("returns the close for an exact date match", () => {
    const last = series[series.length - 1]!;
    const result = priceAtOrBefore(series, last.date);
    expect(result).toBe(last.close);
  });

  it("returns the most recent point on or before the given date", () => {
    // Use a date one day after the anchor so last point is still included
    const result = priceAtOrBefore(series, "2026-06-21T00:00:00.000Z");
    expect(result).toBe(series[series.length - 1]!.close);
  });

  it("returns the correct point when date falls between two points", () => {
    // second-to-last point date
    const secondLast = series[series.length - 2]!;
    const result = priceAtOrBefore(series, secondLast.date);
    expect(result).toBe(secondLast.close);
  });

  it("returns null for empty series", () => {
    expect(priceAtOrBefore([], "2026-06-20T00:00:00.000Z")).toBeNull();
  });
});
