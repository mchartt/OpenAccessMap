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

/** Trasporto unico verso il ponte: stessa origine, cookie di sessione, intestazione anti-CSRF. */
export function createHttp(fetchImpl: Fetch): Http {
  async function send(path: string, init: RequestInit): Promise<Result<unknown, BackendError>> {
    let res: Response;
    try {
      res = await fetchImpl(path, {
        credentials: "same-origin",
        ...init,
        headers: { ...HEADERS, ...(init.headers ?? {}) },
      });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError")
        return err({ code: "cancelled", retryable: true });
      return err({ code: "network", retryable: true });
    }
    if (res.status === 204) return ok(undefined);
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    if (res.ok) return ok(body);
    const raw = (
      body as { error?: { code?: unknown; retryable?: unknown; warnings?: unknown } } | null
    )?.error;
    if (raw) return err(toBackendError(raw));
    return err({ code: res.status >= 500 ? "unknown" : "unknown", retryable: res.status >= 500 });
  }
  return {
    get: (path, signal) => send(path, signal ? { method: "GET", signal } : { method: "GET" }),
    post: (path, form, signal) =>
      send(path, {
        method: "POST",
        body: new URLSearchParams(form ?? {}),
        ...(signal ? { signal } : {}),
      }),
  };
}
