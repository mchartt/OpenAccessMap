/**
 * Attesa di un percorso (CalculateAction/WaitState, `docs/componenti/calculate-action.md`):
 * riserva lo spazio della griglia del risultato (niente salto di layout, critica m6) e annuncia
 * l'attesa una sola volta. Indicatore: tre segmenti della Linea, statici con movimento ridotto.
 */
import { RESULT_TEXT as T } from "@/content/result";

export function WaitPanel({
  title,
  visible,
  slow,
  onCancel,
}: {
  title: string;
  visible: boolean;
  slow: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="wait wait-skeleton">
      <h1 className="res-title-wait">{title}</h1>
      <div role="status" aria-live="polite">
        {visible && (
          <p className="wait-line">
            <span className="wait-ind" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {T.waiting}
          </p>
        )}
        {slow && <p>{T.slow}</p>}
      </div>
      {slow && (
        <p>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {T.cancel}
          </button>
        </p>
      )}
      <div className="map wait-map" aria-hidden="true" />
    </div>
  );
}
