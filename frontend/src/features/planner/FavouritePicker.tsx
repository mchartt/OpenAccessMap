/**
 * Preferiti (`docs/componenti/favourite-picker.md`, ux §7.2): scelta di un preferito come punto e
 * «Salva come preferito» per un indirizzo cercato. Variante `<select>` nativo per ogni lunghezza
 * dell'elenco (stesso contratto della variante a radio; decisione in `docs/decisioni.md`).
 */
import { useId } from "react";
import type { Favourite } from "@/domain/user";
import { makePlace, type Place } from "@/domain/place";
import { PLANNER_TEXT as T } from "@/content/planner";
import type { Endpoint, Side } from "./state";

/** Preferito → luogo passando dal costruttore del dominio (revisione inc. 4-5, minore). */
export function favouriteToPlace(f: Favourite): Place | null {
  const p = makePlace({
    label: f.label,
    lat: f.lat,
    lon: f.lon,
    source: "favourite",
    favouriteId: f.id,
  });
  return p.ok ? p.value : null;
}

export function FavouriteSelect(p: {
  side: Side;
  favourites: readonly Favourite[];
  value: Place | null;
  onSelect: (pl: Place | null) => void;
  readOnly: boolean;
}) {
  const id = useId();
  if (p.favourites.length === 0) return null;
  const selected = p.value?.source === "favourite" ? String(p.value.favouriteId) : "";
  return (
    <div className="fav-select">
      <label className="field-label" htmlFor={id}>
        {T.favourites}
        <span className="visually-hidden"> ({T.sideLabel[p.side].toLowerCase()})</span>
      </label>
      <select
        id={id}
        className="field"
        value={selected}
        disabled={p.readOnly}
        onChange={(e) => {
          const f = p.favourites.find((x) => String(x.id) === e.target.value);
          p.onSelect(f ? favouriteToPlace(f) : null);
        }}
      >
        <option value="">{T.favouriteNone}</option>
        {p.favourites.map((f) => (
          <option key={f.id} value={String(f.id)}>
            {f.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SaveAsFavourite(p: {
  side: Side;
  endpoint: Endpoint;
  onSave: (on: boolean) => void;
  onName: (name: string) => void;
  readOnly: boolean;
  error?: string | undefined;
  nameRef?: React.RefObject<HTMLInputElement | null>;
}) {
  const id = useId();
  if (!p.endpoint.place || p.endpoint.place.source === "favourite") return null;
  return (
    <div className="save-fav">
      <label className="check">
        <input
          type="checkbox"
          checked={p.endpoint.save}
          disabled={p.readOnly}
          aria-describedby={p.endpoint.save ? `${id}-w` : undefined}
          onChange={(e) => p.onSave(e.target.checked)}
        />
        {T.saveAs}
        <span className="visually-hidden"> ({T.sideLabel[p.side].toLowerCase()})</span>
      </label>
      {p.endpoint.save && (
        <>
          <p className="notice notice-info notice-small" id={`${id}-w`}>
            {T.saveWarning}
          </p>
          <label className="field-label" htmlFor={`${id}-n`}>
            {T.saveName}
          </label>
          <input
            ref={p.nameRef}
            id={`${id}-n`}
            className="field"
            type="text"
            maxLength={80}
            required
            readOnly={p.readOnly}
            value={p.endpoint.saveName}
            aria-invalid={p.error ? true : undefined}
            aria-describedby={p.error ? `${id}-e` : undefined}
            onChange={(e) => p.onName(e.target.value)}
          />
          {p.error && (
            <p className="field-error" id={`${id}-e`}>
              {p.error}
            </p>
          )}
        </>
      )}
    </div>
  );
}
