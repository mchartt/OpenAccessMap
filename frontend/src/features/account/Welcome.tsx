/**
 * Benvenuto: percorso guidato in 4 passi (`docs/componenti/stepper.md`, ux §6, M10). Tutto locale:
 * nessun invio al server. Completare salva il profilo nel dispositivo (stessa chiave di Pianifica);
 * «Salta» va a Pianifica con i predefiniti del backend.
 */
import { useEffect, useRef, useState } from "react";
import { safeNext, wheelchairDefault, type MobilityChoice } from "@/domain/account";
import {
  DEFAULT_PROFILE,
  travelProfileDraftSchema,
  type TravelProfileDraft,
} from "@/domain/profile";
import { formatSpeed } from "@/domain/format";
import { browserStore } from "@/services/adapters/local/storage";
import { WELCOME_TEXT as W } from "@/content/account";
import { PLANNER_TEXT as P } from "@/content/planner";
import { RESULT_TEXT as R } from "@/content/result";
import { clampSpeed } from "@/features/planner/state";
import { PROFILE_KEY } from "@/features/planner/usePlanner";
import { CHOICE_KEY } from "./SignUpForm";
import { WelcomeStep } from "./WelcomeStep";
import { motionReduced, setReduced, systemRequestsReduce } from "./motion";

const LAST = W.steps.length - 1;

function initialProfile(): TravelProfileDraft {
  let choice: MobilityChoice = "";
  try {
    choice = (sessionStorage.getItem(CHOICE_KEY) ?? "") as MobilityChoice;
  } catch {
    /* archivio bloccato */
  }
  return { ...DEFAULT_PROFILE, wheelchair: wheelchairDefault(choice) };
}

export default function Welcome() {
  const [step, setStep] = useState(0);
  // Predefiniti al primo disegno (uguale alla pagina statica), poi la scelta fatta in Registrati.
  const [profile, setProfile] = useState<TravelProfileDraft>(DEFAULT_PROFILE);
  const [reduced, setReducedState] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const next = () => safeNext(new URLSearchParams(location.search).get("dopo"));

  useEffect(() => {
    setReducedState(motionReduced());
    setProfile(initialProfile());
  }, []);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    title.current?.focus();
  }, [step]);

  function finish() {
    browserStore(PROFILE_KEY, travelProfileDraftSchema).set(profile);
    location.assign(next());
  }

  const content = [
    <WelcomeStep.Choice
      key="wc"
      name="wc"
      value={profile.wheelchair}
      yes={P.yes}
      no={P.no}
      onChange={(wheelchair) => setProfile((p) => ({ ...p, wheelchair }))}
    />,
    <WelcomeStep.Choice
      key="tr"
      name="tr"
      value={profile.publicTransport}
      yes={W.yesTransit}
      no={W.noTransit}
      onChange={(publicTransport) => setProfile((p) => ({ ...p, publicTransport }))}
    />,
    <WelcomeStep.Speed
      key="sp"
      value={profile.speedKmh}
      onChange={(v) => setProfile((p) => ({ ...p, speedKmh: clampSpeed(v) }))}
    />,
    <WelcomeStep.Summary
      key="sum"
      rows={[
        [W.wheelchair, profile.wheelchair ? P.yes : P.no, 0],
        [W.transit, profile.publicTransport ? W.yesTransit : W.noTransit, 1],
        [W.speed, formatSpeed(profile.speedKmh), 2],
      ]}
      onEdit={setStep}
      reduced={reduced}
      locked={systemRequestsReduce()}
      onReduced={(on) => {
        setReduced(on);
        setReducedState(motionReduced());
      }}
    />,
  ];

  return (
    <section className="welcome" aria-labelledby="w-title">
      <p className="welcome-step" id="w-step">
        {W.step(step + 1, W.steps.length)}
      </p>
      <ol className="welcome-line" aria-hidden="true">
        {W.steps.map((s, i) => (
          <li key={s.title} className={i <= step ? "is-done" : undefined} />
        ))}
      </ol>
      <h1 id="w-title" ref={title} tabIndex={-1} aria-describedby="w-step">
        {W.steps[step]!.title}
      </h1>
      {content[step]}
      <p className="field-help welcome-help">{W.steps[step]!.help}</p>
      {step === LAST && (
        <p className="welcome-recap">
          {R.params({
            wheelchair: profile.wheelchair,
            publicTransport: profile.publicTransport,
            speed: formatSpeed(profile.speedKmh),
          })}
        </p>
      )}
      <div className="actions-row welcome-actions">
        <button
          type="button"
          className="btn btn-secondary"
          aria-disabled={step === 0}
          onClick={() => step > 0 && setStep(step - 1)}
        >
          {W.back}
        </button>
        {step < LAST ? (
          <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>
            {W.next}
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={finish}>
            {W.finish}
          </button>
        )}
        {step < LAST && (
          <a
            className="btn btn-quiet"
            href="/pianifica/"
            onClick={(e) => {
              e.preventDefault();
              location.assign(next());
            }}
          >
            {W.skip}
          </a>
        )}
      </div>
    </section>
  );
}
