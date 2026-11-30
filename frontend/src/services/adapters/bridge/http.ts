import { toBackendError, type BackendError } from "@/domain/errors";
import { err, ok, type Result } from "@/domain/result";

export const API = "/api/v1";
const HEADERS = { "X-OAM-Client": "1", Accept: "application/json" };

export type Fetch = typeof fetch;
export interface Http {
  get(path: string, signal?: AbortSignal): Promise<Result<unknown, BackendError>>;
  post(
    path: string,
    form?: Record<string, string>,
    signal?: AbortSignal,
  ): Promise<Result<unknown, BackendError>>;
}

const CANCELLED: BackendError = { code: "cancelled", retryable: true };
const NETWORK: BackendError = { code: "network", retryable: true };

/** Un'interruzione chiesta dal chiamante (annulla) è "cancelled" in qualunque punto avvenga. */
const interrupted = (signal: AbortSignal | undefined, e?: unknown): boolean =>
  signal?.aborted === true || (e instanceof DOMException && e.name === "AbortError");

async function readBody(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    return null; // corpo vuoto o non JSON
  }
}

function toResult(res: Response, body: unknown): Result<unknown, BackendError> {
  if (res.ok) return ok(body);
  const raw = (body as { error?: Record<string, unknown> } | null)?.error;
  if (raw && typeof raw === "object") return err(toBackendError(raw));
  return err({ code: "unknown", retryable: res.status >= 500 });
}

/** Trasporto unico verso il ponte: stessa origine, cookie di sessione, intestazione anti-CSRF. */
export function createHttp(fetchImpl: Fetch): Http {
  async function send(
    path: string,
    init: RequestInit,
    signal?: AbortSignal,
  ): Promise<Result<unknown, BackendError>> {
    try {
      const res = await fetchImpl(path, {
        credentials: "same-origin",
        ...init,
        ...(signal ? { signal } : {}),
        headers: HEADERS,
      });
      if (res.status === 204) return ok(undefined);
      const body = await readBody(res);
      if (signal?.aborted) return err(CANCELLED);
      return toResult(res, body);
    } catch (e) {
      return err(interrupted(signal, e) ? CANCELLED : NETWORK);
    }
  }
  return {
    get: (path, signal) => send(path, { method: "GET" }, signal),
    post: (path, form, signal) =>
      send(path, { method: "POST", body: new URLSearchParams(form ?? {}) }, signal),
  };
}
