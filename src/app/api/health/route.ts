import { ok } from "@/lib/api/respond";
import { appMode } from "@/lib/config";

export async function GET(): Promise<Response> {
  return ok({ status: "ok", mode: appMode() });
}
