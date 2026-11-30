/** Parti di AddressSearch: indirizzo scelto con «Cambia» ed elenco delle opzioni. */
import type { Place } from "@/domain/place";
import { PLANNER_TEXT as T } from "@/content/planner";
import { shortLabel } from "./label";

export function ChosenAddress(p: {
  id: string;
  name: string;
  value: Place;
  readOnly: boolean;
  error?: string | undefined;
  onChange: () => void;
  /** Il fuoco su un errore di questo punto arriva al pulsante «Cambia» (revisione M4). */
  focusRef?: React.Ref<HTMLButtonElement> | undefined;
}) {
  return (
    <div className="addr addr-chosen">
      <span className="field-label" id={`${p.id}-l`}>
        {p.name}
      </span>
      <p className="addr-value" title={p.value.label} aria-labelledby={`${p.id}-l`}>
        <span className="visually-hidden">{T.chosen(p.name, p.value.label)}</span>
        <span aria-hidden="true">{shortLabel(p.value.label)}</span>
      </p>
      {!p.readOnly && (
        <button
          ref={p.focusRef}
          type="button"
          className="btn btn-secondary btn-small"
          aria-describedby={p.error ? `${p.id}-e` : undefined}
          onClick={p.onChange}
        >
          {T.change}
          <span className="visually-hidden"> {p.name.toLowerCase()}</span>
        </button>
      )}
      {p.error && (
        <p className="field-error" id={`${p.id}-e`}>
          {p.error}
        </p>
      )}
    </div>
  );
}

export function AddressOptions(p: {
  id: string;
  name: string;
  places: readonly Place[];
  active: number;
  open: boolean;
  selectable: (pl: Place) => boolean;
  onChoose: (i: number) => void;
}) {
  return (
    <ul
      className="addr-list"
      id={`${p.id}-list`}
      role="listbox"
      aria-label={p.name}
      hidden={!p.open}
    >
      {p.places.map((pl, i) => {
        const ok = p.selectable(pl);
        return (
          <li
            key={`${pl.lat},${pl.lon},${i}`}
            id={`${p.id}-o${i}`}
            role="option"
            aria-selected={i === p.active}
            aria-disabled={!ok || undefined}
            className={i === p.active ? "is-active" : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => p.onChoose(i)}
          >
            <span className="addr-opt">{shortLabel(pl.label)}</span>
            <span className="visually-hidden">, {pl.label}</span>
            {!ok && (
              <span className="addr-out">
                <span className="visually-hidden">, </span>
                {T.outOfArea}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
