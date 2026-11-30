/** Messaggi di compito di Pianifica: errore del calcolo con le azioni (ux §8.1) e stato dell'accesso. */
import type { BackendError } from "@/domain/errors";
import { PLANNER_TEXT as T } from "@/content/planner";
import { errorView } from "./errors";
import type { SessionState } from "./useSession";
import type { Side } from "./state";

const SIGN_IN = "/accedi/?dopo=/pianifica/";

type Props =
  | { session: SessionState }
  | {
      error: BackendError;
      onRetry: () => void;
      onEdit: (side?: Side) => void;
      onReloadFavourites: () => void;
    };

export function PlannerNotice(p: Props) {
  if ("session" in p) {
    if (p.session.s === "checking")
      return (
        <p role="status" className="lede">
          {T.checkingSession}
        </p>
      );
    const anonymous = p.session.s === "anonymous";
    return (
      <div className="notice notice-info" role="status">
        <p>{anonymous ? T.needAccount : T.sessionUnavailable}</p>
        <p className="actions-row">
          {anonymous && (
            <>
              <a className="btn btn-primary" href={SIGN_IN}>
                {T.signIn}
              </a>
              <a className="btn btn-secondary" href="/registrati/?dopo=/pianifica/">
                {T.signUp}
              </a>
            </>
          )}
          <a className="btn btn-secondary" href="/esempi/">
            {T.seeExamples}
          </a>
        </p>
      </div>
    );
  }
  const v = errorView(p.error);
  const cancelled = p.error.code === "cancelled";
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
          {v.actions.map((a) =>
            a === "signin" ? (
              <a key={a} className="btn btn-primary" href={SIGN_IN}>
                {T.signIn}
              </a>
            ) : a === "examples" ? (
              <a key={a} className="btn btn-secondary" href="/esempi/">
                {T.seeExamples}
              </a>
            ) : (
              <button
                key={a}
                type="button"
                className={a === "retry" ? "btn btn-primary" : "btn btn-secondary"}
                onClick={
                  a === "retry"
                    ? p.onRetry
                    : a === "reloadFavourites"
                      ? p.onReloadFavourites
                      : () => p.onEdit(v.field)
                }
              >
                {a === "retry" ? T.retry : a === "edit" ? T.editSearch : T.reloadFavourites}
              </button>
            ),
          )}
        </p>
      )}
    </div>
  );
}
