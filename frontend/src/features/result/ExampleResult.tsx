/** Isola della pagina /esempi/N: apre l'esempio dal backend reale, con stati di attesa ed errore (M4, M8). */
import { useCallback, useEffect } from "react";
import type { Route } from "@/domain/route";
import type { ExampleId } from "@/services/ports";
import { services } from "@/services/client";
import { RESULT_TEXT as T } from "@/content/result";
import { useRemote } from "@/features/remote/useRemote";
import { WaitPanel } from "@/features/remote/WaitPanel";
import { ResultView, requestedAt } from "./ResultView";

export default function ExampleResult({ id, title }: { id: ExampleId; title: string }) {
  const remote = useRemote<Route>({ s: "loading", visible: false, slow: false });
  const { state, run, cancel } = remote;
  const load = useCallback(
    () => void run((signal) => services().openExample(id, signal)),
    [id, run],
  );

  useEffect(load, [load]);
  useEffect(() => {
    if (state.s === "ok") document.getElementById("res-title")?.focus();
    if (state.s === "error") document.getElementById("res-error")?.focus();
  }, [state.s]);

  if (state.s === "ok")
    return (
      <ResultView
        route={state.value}
        title={title}
        note={T.exampleNote(requestedAt(state.value))}
        actions={
          <a className="btn btn-secondary" href="/pianifica/">
            {T.tryYours}
          </a>
        }
      />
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
    <WaitPanel
      title={title}
      visible={state.s === "loading" && state.visible}
      slow={state.s === "loading" && state.slow}
      onCancel={cancel}
    />
  );
}
