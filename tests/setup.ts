import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Force deterministic demo mode for all unit/integration tests.
process.env.TRADEMIND_MODE = "demo";

afterEach(() => {
  cleanup();
});
