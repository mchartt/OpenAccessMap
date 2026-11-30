/** Isola della pagina /esempi/N: apre l'esempio dal backend reale, con stati di attesa ed errore (M4, M8). */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "@/domain/route";
import type { BackendError } from "@/domain/errors";
import type { ExampleId } from "@/services/ports";
import { services } from "@/services/client";
import { RESULT_TEXT as T } from "@/content/result";
import { ResultView, requestedAt } from "./ResultView";

type State =
  | { s: "loading"; slow: boolean; visible: boolean }
  | { s: "ok"; route: Route }
  | { s: "error"; error: BackendError };

const SHOW_AFTER_MS = 400;
const SLOW_AFTER_MS = 15_000;

export default function ExampleResult({ id, title }: { id: ExampleId; title: string }) {
  const [state, setState] = useState<State>({ s: "loading", slow: false, visible: false });
  const ctrl = useRef<AbortController | null>(null);

  const load = useCallback(() => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setState({ s: "loading", slow: false, visible: false });
    const t1 = setTimeout(
      () => setState((p) => (p.s === "loading" ? { ...p, visible: true } : p)),
      SHOW_AFTER_MS,
    );
    const t2 = setTimeout(
      () => setState((p) => (p.s === "loading" ? { ...p, slow: true } : p)),
      SLOW_AFTER_MS,
    );
    void services()
      .openExample(id, c.signal)
      .then((r) => {
        clearTimeout(t1);
        clearTimeout(t2);
        if (ctrl.current !== c) return; // superato da un nuovo tentativo
        setState(r.ok ? { s: "ok", route: r.value } : { s: "error", error: r.error });
      });
  }, [id]);

  useEffect(() => {
    load();
    return () => ctrl.current?.abort();
  }, [load]);

  useEffect(() => {
    if (state.s === "ok") document.getElementById("res-title")?.focus();
    if (state.s === "error") document.getElementById("res-error")?.focus();
  }, [state.s]);

  if (state.s === "loading")
    return (
      <div className="wait" role="status" aria-live="polite">
        <h1 className="res-title-wait">{title}</h1>
        {state.visible && <p>{T.waiting}</p>}
        {state.slow && (
          <p>
            {T.slow}{" "}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => ctrl.current?.abort()}
            >
              {T.cancel}
            </button>
          </p>
        )}
      </div>
    );

  if (state.s === "error")
    return (
      <div className="wait">
        <h1>{title}</h1>
        <div className="notice notice-error" role="alert" id="res-error" tabIndex={-1}>
          <p>{state.error.code === "cancelled" ? T.cancelled : T.demoUnavailable}</p>
        </div>
        <p className="actions-row">
          <button type="button" className="btn btn-primary" onClick={load}>
            {T.retry}
          </button>
          <a className="btn btn-secondary" href="/">
            {T.backHome}
          </a>
        </p>
      </div>
    );

  return (
    <ResultView
      route={state.route}
      title={title}
      note={T.exampleNote(requestedAt(state.route))}
      actions={
        <a className="btn btn-secondary" href="/pianifica/">
          {T.tryYours}
        </a>
      }
    />
  );
}
