/** Tipo di difficoltà (facoltativo) con consenso dedicato, non preselezionato (decisioni fase 3). */
import { useId } from "react";
import type { MobilityChoice } from "@/domain/account";
import { ACCOUNT_TEXT as T } from "@/content/account";

export function MobilityFields(p: {
  choice: MobilityChoice;
  consent: boolean;
  onChoice: (c: MobilityChoice) => void;
  onConsent: (on: boolean) => void;
}) {
  const id = useId();
  const sensitive = p.choice !== "" && p.choice !== "nessuna";
  return (
    <fieldset className="mobility">
      <legend className="field-label">{T.mobility}</legend>
      <p className="field-help" id={`${id}-h`}>
        {T.mobilityHelp}
      </p>
      <div className="radios radios-stack" aria-describedby={`${id}-h`}>
        {T.mobilityOptions.map((o) => (
          <label key={o.value || "none"} className="radio">
            <input
              type="radio"
              name={`${id}-mp`}
              value={o.value}
              checked={p.choice === o.value}
              onChange={() => {
                p.onChoice(o.value as MobilityChoice);
                if (o.value === "" || o.value === "nessuna") p.onConsent(false);
              }}
            />
            {o.label}
          </label>
        ))}
      </div>
      {sensitive && (
        <div className="consent">
          <label className="check">
            <input
              type="checkbox"
              checked={p.consent}
              aria-describedby={p.consent ? undefined : `${id}-c`}
              onChange={(e) => p.onConsent(e.target.checked)}
            />
            {T.consent}
          </label>
          <p className="field-help">
            <a href="/privacy/">{T.consentLink}</a>
          </p>
          {!p.consent && (
            <p className="field-help" id={`${id}-c`}>
              {T.consentMissing}
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}
