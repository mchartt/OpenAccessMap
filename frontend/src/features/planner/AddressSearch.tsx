/**
 * Ricerca indirizzo (`docs/componenti/address-search.md`, ux §7.1). Schema combobox ARIA: l'elenco
 * si apre solo dopo una ricerca esplicita (Invio o «Cerca»: policy d'uso del geocoder, ≤ 1 al
 * secondo); il fuoco resta nel campo; frecce, Invio, Esc. Le opzioni fuori area non si scelgono.
 * Logica in `useAddressSearch`, regole pure in `combobox.ts`, parti in `AddressParts.tsx`.
 */
import { useId, useRef } from "react";
import type { Area, Place } from "@/domain/place";
import type { BackendError } from "@/domain/errors";
import type { Result } from "@/domain/result";
import { PLANNER_TEXT as T } from "@/content/planner";
import { AddressOptions, ChosenAddress } from "./AddressParts";
import { useAddressSearch } from "./useAddressSearch";

export interface AddressSearchProps {
  side: "from" | "to";
  value: Place | null;
  onSelect: (p: Place | null) => void;
  search: (text: string, signal: AbortSignal) => Promise<Result<Place[], BackendError>>;
  area: Area;
  readOnly: boolean;
  /** Errore di campo già tradotto in testo (es. fuori area, punti coincidenti). */
  error?: string | undefined;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  /** Riferimento comune per il fuoco: campo di ricerca o, se il luogo è scelto, «Cambia». */
  focusRef?: React.RefObject<HTMLElement | null>;
}

export function AddressSearch(p: AddressSearchProps) {
  const id = useId();
  const name = T.sideLabel[p.side];
  const ownRef = useRef<HTMLInputElement>(null);
  const input = p.inputRef ?? ownRef;
  const s = useAddressSearch({ ...p, input });

  if (!s.editing && p.value)
    return (
      <ChosenAddress
        id={id}
        name={name}
        value={p.value}
        readOnly={p.readOnly}
        error={p.error}
        onChange={s.reopen}
        focusRef={p.focusRef as React.Ref<HTMLButtonElement> | undefined}
      />
    );

  const describedBy = [`${id}-h`, s.tooShort ? `${id}-min` : "", p.error ? `${id}-e` : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="addr">
      <label className="field-label" htmlFor={`${id}-i`}>
        {name}
      </label>
      <div className="addr-row">
        <input
          ref={(el) => {
            input.current = el;
            if (p.focusRef) p.focusRef.current = el;
          }}
          id={`${id}-i`}
          className="field"
          type="text"
          role="combobox"
          aria-expanded={s.open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={s.open && s.active >= 0 ? `${id}-o${s.active}` : undefined}
          aria-describedby={describedBy}
          aria-invalid={p.error ? true : undefined}
          autoComplete="off"
          enterKeyHint="search"
          value={s.text}
          readOnly={p.readOnly}
          onChange={(e) => s.change(e.target.value)}
          onKeyDown={s.onKey}
        />
        <button
          type="button"
          className="btn btn-secondary"
          aria-disabled={s.tooShort || s.busy || p.readOnly}
          aria-describedby={s.tooShort ? `${id}-min` : undefined}
          onClick={() => void s.run()}
        >
          {T.search}
          <span className="visually-hidden"> {name.toLowerCase()}</span>
        </button>
      </div>
      <p className="field-help" id={`${id}-h`}>
        {T.example}
      </p>
      {s.tooShort && s.text.length > 0 && (
        <p className="field-help" id={`${id}-min`}>
          {T.minChars}
        </p>
      )}
      <p className="addr-status" role="status" aria-live="polite">
        {s.status}
      </p>
      {s.state.s === "error" && (
        <button type="button" className="btn btn-secondary btn-small" onClick={() => void s.run()}>
          {T.retry}
        </button>
      )}
      <AddressOptions
        id={id}
        name={name}
        places={s.places}
        active={s.active}
        open={s.open}
        selectable={s.selectable}
        onChoose={s.choose}
      />
      {p.error && (
        <p className="field-error" id={`${id}-e`}>
          {p.error}
        </p>
      )}
    </div>
  );
}
