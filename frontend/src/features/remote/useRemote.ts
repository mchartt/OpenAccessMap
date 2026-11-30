/**
 * Stato di una richiesta lunga e annullabile (Pattern State, `docs/architettura.md` §8), condiviso
 * da Esempi e Pianifica (M4): attesa mostrata solo dopo 400 ms (niente lampi), avviso "ci vuole
 * più del solito" con Annulla dopo 15 s, errore sempre classificato. Vince sempre l'ultima richiesta.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { BackendError } from "@/domain/errors";
import type { Result } from "@/domain/result";

export const SHOW_AFTER_MS = 400;
export const SLOW_AFTER_MS = 15_000;

export type RemoteState<T> =
  | { s: "idle" }
  | { s: "loading"; visible: boolean; slow: boolean }
  | { s: "ok"; value: T }
  | { s: "error"; error: BackendError };

export interface Remote<T> {
  state: RemoteState<T>;
  run(
    fetcher: (signal: AbortSignal) => Promise<Result<T, BackendError>>,
  ): Promise<Result<T, BackendError>>;
  cancel(): void;
  reset(): void;
}

const UNEXPECTED: BackendError = { code: "unknown", retryable: true };

export function useRemote<T>(initial: RemoteState<T> = { s: "idle" }): Remote<T> {
  const [state, setState] = useState<RemoteState<T>>(initial);
  const current = useRef<{ ctrl: AbortController; timers: number[] } | null>(null);

  const stop = useCallback(() => {
    const c = current.current;
    if (!c) return;
    c.timers.forEach((t) => clearTimeout(t));
    current.current = null;
  }, []);

  useEffect(
    () => () => {
      current.current?.ctrl.abort();
      stop();
    },
    [stop],
  );

  const run = useCallback<Remote<T>["run"]>(
    async (fetcher) => {
      current.current?.ctrl.abort();
      stop();
      const ctrl = new AbortController();
      const mine = {
        ctrl,
        timers: [
          window.setTimeout(
            () => setState((p) => (p.s === "loading" ? { ...p, visible: true } : p)),
            SHOW_AFTER_MS,
          ),
          window.setTimeout(
            () => setState((p) => (p.s === "loading" ? { ...p, slow: true } : p)),
            SLOW_AFTER_MS,
          ),
        ],
      };
      current.current = mine;
      setState({ s: "loading", visible: false, slow: false });
      let r: Result<T, BackendError>;
      try {
        r = await fetcher(ctrl.signal);
      } catch {
        r = { ok: false, error: UNEXPECTED };
      }
      if (current.current !== mine) return r; // superata da una richiesta più recente
      stop();
      setState(r.ok ? { s: "ok", value: r.value } : { s: "error", error: r.error });
      return r;
    },
    [stop],
  );

  const cancel = useCallback(() => current.current?.ctrl.abort(), []);
  const reset = useCallback(() => {
    current.current?.ctrl.abort();
    stop();
    setState({ s: "idle" });
  }, [stop]);

  return { state, run, cancel, reset };
}
