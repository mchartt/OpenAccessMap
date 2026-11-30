/** Controlli dei passi del Benvenuto (stessi controlli di Pianifica, composizione diversa). */
import { useId } from "react";
import { SPEED_MAX, SPEED_MIN, SPEED_STEP } from "@/domain/speed";
import { formatSpeed } from "@/domain/format";
import { PLANNER_TEXT as P } from "@/content/planner";
import { WELCOME_TEXT as W } from "@/content/account";

function Choice(p: {
  name: string;
  value: boolean;
  yes: string;
  no: string;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="radios radios-big" role="radiogroup" aria-labelledby="w-title">
      {[true, false].map((v) => (
        <label key={String(v)} className="radio">
          <input
            type="radio"
            name={`${id}-${p.name}`}
            checked={p.value === v}
            onChange={() => p.onChange(v)}
          />
          {v ? p.yes : p.no}
        </label>
      ))}
    </div>
  );
}

function Speed(p: { value: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="speed-row">
      <button
        type="button"
        className="btn btn-secondary btn-square"
        aria-label={P.speedDown}
        disabled={p.value <= SPEED_MIN}
        onClick={() => p.onChange(p.value - SPEED_STEP)}
      >
        −
      </button>
      <input
        id={id}
        type="range"
        min={SPEED_MIN}
        max={SPEED_MAX}
        step={SPEED_STEP}
        value={p.value}
        aria-labelledby="w-title"
        aria-valuetext={P.speedText(String(p.value).replace(".", ","))}
        onChange={(e) => p.onChange(Number(e.target.value))}
      />
      <button
        type="button"
        className="btn btn-secondary btn-square"
        aria-label={P.speedUp}
        disabled={p.value >= SPEED_MAX}
        onClick={() => p.onChange(p.value + SPEED_STEP)}
      >
        +
      </button>
      <output className="speed-value" htmlFor={id} aria-hidden="true">
        {formatSpeed(p.value)}
      </output>
    </div>
  );
}

function Summary(p: {
  rows: readonly (readonly [string, string, number])[];
  onEdit: (step: number) => void;
  reduced: boolean;
  locked: boolean;
  onReduced: (on: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="welcome-summary">
      <dl>
        {p.rows.map(([k, v, step]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {v}{" "}
              <button
                type="button"
                className="btn btn-quiet btn-small"
                onClick={() => p.onEdit(step)}
              >
                {W.edit}
                <span className="visually-hidden"> {k.toLowerCase()}</span>
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <div className="switch-row">
        <button
          type="button"
          role="switch"
          className="switch"
          aria-checked={p.reduced}
          aria-labelledby={`${id}-l`}
          aria-describedby={p.locked ? `${id}-why` : undefined}
          aria-disabled={p.locked || undefined}
          onClick={() => !p.locked && p.onReduced(!p.reduced)}
        >
          <span className="switch-thumb" aria-hidden="true" />
        </button>
        <span id={`${id}-l`}>{W.reduce}</span>
        <span className="text-muted" aria-hidden="true">
          {p.reduced ? W.reduceOn : W.reduceOff}
        </span>
      </div>
      {p.locked && (
        <p className="field-help" id={`${id}-why`}>
          {W.reduceBySystem}
        </p>
      )}
    </div>
  );
}

export const WelcomeStep = { Choice, Speed, Summary };
