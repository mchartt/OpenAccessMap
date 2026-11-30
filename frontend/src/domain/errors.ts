/** Codici d'errore del ponte (elenco chiuso, `docs/ux.md` §8). Il testo del backend non arriva mai qui. */
export const ERROR_CODES = [
  "session_expired",
  "invalid_credentials",
  "username_taken",
  "email_taken",
  "missing_fields",
  "signup_failed",
  "auto_login_failed",
  "from_missing",
  "to_missing",
  "from_favourite_invalid",
  "to_favourite_invalid",
  "no_transit_route",
  "no_walk_route",
  "route_too_large",
  "route_invalid",
  "walk_service_config",
  "walk_service_unavailable",
  "otp_unavailable",
  "routing_failed",
  "map_render_failed",
  "example_failed",
  "example_not_found",
  "geocode_failed",
  "network",
  "cancelled",
  "client_header_required",
  "cross_origin",
  "unknown",
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export interface BackendError {
  readonly code: ErrorCode;
  readonly retryable: boolean;
  /** Avvisi non bloccanti arrivati con l'errore (es. preferito con nome già usato). */
  readonly warnings?: readonly string[];
}

const KNOWN = new Set<string>(ERROR_CODES);
export function toBackendError(raw: {
  code?: unknown;
  retryable?: unknown;
  warnings?: unknown;
}): BackendError {
  const code =
    typeof raw.code === "string" && KNOWN.has(raw.code) ? (raw.code as ErrorCode) : "unknown";
  if (code === "unknown") return { code, retryable: true };
  const warnings = Array.isArray(raw.warnings)
    ? raw.warnings.filter((w): w is string => typeof w === "string")
    : [];
  return { code, retryable: raw.retryable === true, ...(warnings.length ? { warnings } : {}) };
}
