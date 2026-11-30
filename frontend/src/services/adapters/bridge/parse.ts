import type { BackendError } from "@/domain/errors";
import { err, type Result } from "@/domain/result";
import { parseRoute, type Route } from "@/domain/route";

export const INVALID: BackendError = { code: "unknown", retryable: true };

/** Funzione di astrazione JSON del ponte → Route (schema zod = invariante). */
export function toRoute(r: Result<unknown, BackendError>): Result<Route, BackendError> {
  if (!r.ok) return r;
  const parsed = parseRoute(r.value);
  return parsed.ok ? parsed : err(INVALID);
}
