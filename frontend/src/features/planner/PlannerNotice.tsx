/** Messaggi di compito di Pianifica, divisi per responsabilità (revisione inc. 4-5, M6):
 *  `SessionNotice` (stato dell'accesso) e `PlanErrorNotice` (errore del calcolo, ux §8.1). */
import type { BackendError } from "@/domain/errors";
import { PLANNER_TEXT as T } from "@/content/planner";
import { errorView, type ErrorAction } from "./errors";
import type { SessionState } from "./useSession";
import type { Side } from "./state";

const SIGN_IN = "/accedi/?dopo=/pianifica/";
const SIGN_UP = "/registrati/?dopo=/pianifica/";

export function SessionNotice({ session }: { session: SessionState }) {
  if (session.s === "checking")
    return (
      <p role="status" className="lede">
        {T.checkingSession}
      </p>
    );
  const anonymous = session.s === "anonymous";
  return (
    <div className="notice notice-info" role="status">
      <p>{anonymous ? T.needAccount : T.sessionUnavailable}</p>
      <p className="actions-row">
        {anonymous ? (
          <>
            <a className="btn btn-primary" href={SIGN_IN}>
              {T.signIn}
            </a>
            <a className="btn btn-secondary" href={SIGN_UP}>
              {T.signUp}
            </a>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => location.reload()}>
            {T.retry}
          </button>
        )}
        <a className="btn btn-secondary" href="/esempi/">
          {T.seeExamples}
        </a>
      </p>
    </div>
  );
}

interface Handlers {
  onRetry: () => void;
  onEdit: (side?: Side) => void;
  onReloadFavourites: () => void;
}

/** Tabella azione → controllo: un'azione nuova è una riga. */
function ActionControl({
  action,
  field,
  h,
}: {
  action: ErrorAction;
  field?: Side | undefined;
  h: Handlers;
}) {
  switch (action) {
    case "signin":
      return (
        <a className="btn btn-primary" href={SIGN_IN}>
          {T.signIn}
        </a>
      );
    case "examples":
      return (
        <a className="btn btn-secondary" href="/esempi/">
          {T.seeExamples}
        </a>
      );
    case "retry":
      return (
        <button type="button" className="btn btn-primary" onClick={h.onRetry}>
          {T.retry}
        </button>
      );
    case "edit":
      return (
        <button type="button" className="btn btn-secondary" onClick={() => h.onEdit(field)}>
          {T.editSearch}
        </button>
      );
    case "reloadFavourites":
      return (
        <button type="button" className="btn btn-secondary" onClick={h.onReloadFavourites}>
          {T.reloadFavourites}
        </button>
      );
  }
}

export function PlanErrorNotice({ error, ...h }: { error: BackendError } & Handlers) {
  const v = errorView(error);
  const cancelled = error.code === "cancelled";
  return (
    <div
      className={cancelled ? "notice notice-info" : "notice notice-error"}
      role={cancelled ? "status" : "alert"}
      id="plan-error"
      tabIndex={-1}
    >
      <p>{v.message}</p>
      {v.actions.length > 0 && (
        <p className="actions-row">
          {v.actions.map((a) => (
            <ActionControl key={a} action={a} field={v.field} h={h} />
          ))}
        </p>
      )}
    </div>
  );
}
