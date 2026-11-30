/**
 * «Calcola il percorso» e attesa (`docs/componenti/calculate-action.md`, ux §7.5). Il pulsante
 * resta nel Tab anche quando manca un punto (`aria-disabled`) e dice il motivo.
 */
import type { RemoteState } from "@/features/remote/useRemote";
import type { Route } from "@/domain/route";
import { PLANNER_TEXT as T } from "@/content/planner";
import { RESULT_TEXT as R } from "@/content/result";
import type { Side } from "./state";

export function CalculateAction(p: {
  missing: Side | null;
  state: RemoteState<Route>;
  onCalculate: () => void;
  onCancel: () => void;
}) {
  const loading = p.state.s === "loading";
  const visible = p.state.s === "loading" && p.state.visible;
  const slow = p.state.s === "loading" && p.state.slow;
  return (
    <div className="calc">
      <button
        type="button"
        className="btn btn-primary btn-large"
        aria-disabled={p.missing !== null || loading}
        aria-describedby={p.missing ? "calc-why" : undefined}
        onClick={() => !loading && p.onCalculate()}
      >
        {T.calculate}
      </button>
      {p.missing && (
        <p className="field-help" id="calc-why">
          {T.missing[p.missing]}
        </p>
      )}
      <div role="status" aria-live="polite" className="calc-status">
        {visible && (
          <p className="wait-line">
            <span className="wait-ind" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span aria-hidden="true">{R.waiting}</span>
            <span className="visually-hidden">{T.calculating}</span>
          </p>
        )}
        {slow && <p>{R.slow}</p>}
      </div>
      {slow && (
        <button type="button" className="btn btn-secondary" onClick={p.onCancel}>
          {R.cancel}
        </button>
      )}
    </div>
  );
}
