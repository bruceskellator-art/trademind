import { NextResponse } from "next/server";
import type { ApiResponse } from "@/lib/domain/types";

export function ok<T>(data: T, meta?: Record<string, unknown>): NextResponse {
  const body: ApiResponse<T> = { ok: true, data, error: null, ...(meta ? { meta } : {}) };
  return NextResponse.json(body, { status: 200 });
}

export function fail(error: string, status = 400): NextResponse {
  const body: ApiResponse<null> = { ok: false, data: null, error };
  return NextResponse.json(body, { status });
}

export function notFound(error = "Not found"): NextResponse {
  return fail(error, 404);
}
