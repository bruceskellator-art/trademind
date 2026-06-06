import { randomUUID } from "node:crypto";

/** Generate a UUID v4. Wrapped for a single swap point and easy mocking. */
export function newId(): string {
  return randomUUID();
}
