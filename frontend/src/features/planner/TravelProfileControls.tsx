/**
 * «Come ti muovi» (`docs/componenti/travel-profile-controls.md`, ux §7.3): domande in positivo
 * con radio, velocità con regolatore e pulsanti − / + (alternativa al trascinamento, WCAG 2.5.7).
 */
import { useId, useState } from "react";
import type { TravelProfileDraft } from "@/domain/profile";
import { SPEED_MAX, SPEED_MIN, SPEED_STEP } from "@/domain/speed";
import { formatSpeed } from "@/domain/format";
import { PLANNER_TEXT as T } from "@/content/planner";

export function TravelProfileControls(p: {
  value: TravelProfileDraft;
  readOnly: boolean;
  /** Con un profilo già salvato (Benvenuto o ricerca precedente) si parte dal riepilogo. */
  collapsed?: boolean;
  summary?: string;
  speedRef?: React.Ref<HTMLInputElement>;
  onWheelchair: (on: boolean) => void;
  onTransit: (on: boolean) => void;
  onSpeed: (v: number) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(!p.collapsed);
  const v = p.value.speedKmh;
  if (!open)
    return (
      <section className="how how-collapsed" aria-labelledby={`${id}-t`}>
        <h2 id={`${id}-t`}>{T.howTitle}</h2>
        <p className="how-summary">
          <span>{p.summary}</span>
          {!p.readOnly && (
            <button
              type="button"
              className="btn btn-secondary btn-small"
              aria-expanded={false}
              onClick={() => setOpen(true)}
            >
              {T.editHow}
              <span className="visually-hidden"> {T.howTitle.toLowerCase()}</span>
            </button>
          )}
        </p>
      </section>
    );
  const spoken = T.speedText(String(v).replace(".", ","));
  return (
    <fieldset className="how" disabled={p.readOnly}>
      <legend>
        <h2>{T.howTitle}</h2>
      </legend>
      <fieldset className="radios">
        <legend className="field-label">{T.wheelchairQ}</legend>
        <label className="radio">
          <input
            type="radio"
            name={`${id}-wc`}
            checked={p.value.wheelchair}
            onChange={() => p.onWheelchair(true)}
          />
          {T.yes}
        </label>
        <label className="radio">
          <input
            type="radio"
            name={`${id}-wc`}
            checked={!p.value.wheelchair}
            onChange={() => p.onWheelchair(false)}
          />
          {T.no}
        </label>
      </fieldset>
      <fieldset className="radios">
        <legend className="field-label">{T.transitQ}</legend>
        <label className="radio">
          <input
            type="radio"
            name={`${id}-tr`}
            checked={p.value.publicTransport}
            onChange={() => p.onTransit(true)}
          />
          {T.transitYes}
        </label>
        <label className="radio">
          <input
            type="radio"
            name={`${id}-tr`}
            checked={!p.value.publicTransport}
            onChange={() => p.onTransit(false)}
          />
          {T.transitNo}
        </label>
      </fieldset>
      <div className="speed">
        <label className="field-label" htmlFor={`${id}-sp`}>
          {T.speed}
        </label>
        <div className="speed-row">
          <button
            type="button"
            className="btn btn-secondary btn-square"
            aria-label={T.speedDown}
            disabled={v <= SPEED_MIN}
            onClick={() => p.onSpeed(v - SPEED_STEP)}
          >
            −
          </button>
          <input
            ref={p.speedRef}
            id={`${id}-sp`}
            type="range"
            min={SPEED_MIN}
            max={SPEED_MAX}
            step={SPEED_STEP}
            value={v}
            aria-valuetext={spoken}
            aria-describedby={`${id}-sh`}
            onChange={(e) => p.onSpeed(Number(e.target.value))}
          />
          <button
            type="button"
            className="btn btn-secondary btn-square"
            aria-label={T.speedUp}
            disabled={v >= SPEED_MAX}
            onClick={() => p.onSpeed(v + SPEED_STEP)}
          >
            +
          </button>
          <output className="speed-value" htmlFor={`${id}-sp`} aria-hidden="true">
            {formatSpeed(v)}
          </output>
        </div>
        <p className="field-help" id={`${id}-sh`}>
          {T.speedHelp}
        </p>
      </div>
      {p.summary && <p className="planner-summary">{p.summary}</p>}
    </fieldset>
  );
}
