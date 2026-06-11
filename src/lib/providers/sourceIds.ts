/**
 * Deterministic Source ID conventions, shared by the memo generator (which builds
 * the `sources` array) and the demo fixtures (whose memoDraft points reference
 * these IDs). Keeping the convention in one place guarantees that every
 * MemoPoint.sourceId resolves to a real Source.
 */

export const FINANCIAL_SOURCE_ID = "fin";
export const PRICE_SOURCE_ID = "price";

export function filingSourceId(): string {
  return "filing";
}

/** News article IDs are used verbatim as Source IDs. */
export function newsSourceId(articleId: string): string {
  return articleId;
}

export function calcSourceId(index: number): string {
  return `calc-${index}`;
}
