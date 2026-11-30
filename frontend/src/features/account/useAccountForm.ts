/**
 * Stato comune ai moduli di account (revisione inc. 4-5, metriche): campi toccati, invio, attesa.
 * Regola (ux §7.10): un errore di campo si mostra all'uscita dal campo o dopo l'invio; dopo un
 * errore del SERVER la password si svuota e non si segnala «mancante» finché non si reinvia.
 */
import { useState } from "react";

export function useAccountForm<F extends string>() {
  const [touched, setTouched] = useState<Partial<Record<F, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  return {
    busy,
    submitted,
    /** Il problema del campo va mostrato adesso? */
    visible: (f: F, problem: unknown) => (submitted || touched[f] === true) && !!problem,
    touch: (f: F) => () => setTouched((t) => ({ ...t, [f]: true })),
    /** Inizio dell'invio: false se è già in corso. */
    begin(): boolean {
      if (busy) return false;
      setSubmitted(true);
      return true;
    },
    sending: () => setBusy(true),
    /** Errore del server: si torna allo stato «non ancora inviato». */
    serverFailed() {
      setBusy(false);
      setSubmitted(false);
      setTouched({});
    },
  };
}

export function focusSummary() {
  queueMicrotask(() => document.getElementById("form-errors")?.focus());
}
