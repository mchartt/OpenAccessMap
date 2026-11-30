/**
 * Registrati (M9, M10, ux §7.10, §4.1): validazione nel browser, errori accanto ai campi e in
 * riepilogo, dati conservati (password esclusa dopo un errore del server); tipo di difficoltà
 * facoltativo, inviato solo con consenso esplicito; poi accesso automatico (lo fa il ponte) e
 * Benvenuto.
 */
import { useState, type SyntheticEvent } from "react";
import {
  mobilityToSend,
  safeNext,
  validateSignUp,
  type MobilityChoice,
  type SignUpField,
} from "@/domain/account";
import { services } from "@/services/client";
import { ACCOUNT_TEXT as T } from "@/content/account";
import { ErrorSummary, TextField } from "./TextField";
import { signUpErrorView, type FormErrorView } from "./errors";
import { CREATED_KEY, focusSummary } from "./SignInForm";
import { MobilityFields } from "./MobilityFields";

export const CHOICE_KEY = "oam.account.mobility";
const FIELDS: readonly SignUpField[] = ["username", "email", "password"];

export default function SignUpForm() {
  const [v, setV] = useState({ username: "", email: "", password: "" });
  const [choice, setChoice] = useState<MobilityChoice>("");
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<SignUpField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [server, setServer] = useState<FormErrorView>({});

  const problems = validateSignUp(v);
  const errorOf = (f: SignUpField) =>
    server.field?.[f] ??
    ((submitted || touched[f]) && problems[f] ? T.problems[f][problems[f]] : undefined);
  const next = () => safeNext(new URLSearchParams(location.search).get("dopo"));
  const set = (f: SignUpField) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((o) => ({ ...o, [f]: e.target.value }));
    if (server.field?.[f]) setServer((s) => ({ ...s, field: { ...s.field, [f]: undefined } }));
  };

  async function submit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setSubmitted(true);
    setServer({});
    if (Object.keys(problems).length) return focusSummary();
    setBusy(true);
    const mobilityProblem = mobilityToSend(choice, consent);
    const r = await services().signUp({
      username: v.username.trim(),
      email: v.email.trim(),
      password: v.password,
      ...(mobilityProblem ? { mobilityProblem } : {}),
    });
    remember(CHOICE_KEY, choice);
    if (r.ok) return location.assign(`/benvenuto/?dopo=${encodeURIComponent(next())}`);
    if (r.error.code === "auto_login_failed") {
      remember(CREATED_KEY, v.username.trim());
      return location.assign(`/accedi/?dopo=${encodeURIComponent(next())}`);
    }
    setBusy(false);
    setV((o) => ({ ...o, password: "" }));
    setSubmitted(false);
    setTouched({});
    setServer(signUpErrorView(r.error));
    focusSummary();
  }

  const items = FIELDS.flatMap((f) => {
    const t = errorOf(f);
    return t && (submitted || server.field?.[f]) ? [{ id: `up-${f}`, text: t }] : [];
  });
  return (
    <form className="account-form" onSubmit={(e) => void submit(e)} noValidate>
      <ErrorSummary title={T.summaryTitle} message={server.summary} items={items}>
        {server.suggestSignIn && (
          <p>
            <a href="/accedi/">{T.signInTitle}</a>
          </p>
        )}
      </ErrorSummary>
      <TextField
        fieldId="up-username"
        label={T.username}
        help={T.usernameHelp}
        name="username"
        autoComplete="username"
        maxLength={60}
        value={v.username}
        onChange={set("username")}
        onBlur={() => setTouched((t) => ({ ...t, username: true }))}
        error={errorOf("username")}
      />
      <TextField
        fieldId="up-email"
        label={T.email}
        name="email"
        type="email"
        autoComplete="email"
        value={v.email}
        onChange={set("email")}
        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
        error={errorOf("email")}
      />
      <TextField
        fieldId="up-password"
        label={T.password}
        help={T.passwordHelp}
        name="password"
        type="password"
        autoComplete="new-password"
        value={v.password}
        onChange={set("password")}
        onBlur={() => setTouched((t) => ({ ...t, password: true }))}
        error={errorOf("password")}
      />
      <MobilityFields
        choice={choice}
        consent={consent}
        onChoice={setChoice}
        onConsent={setConsent}
      />
      <button type="submit" className="btn btn-primary btn-large" aria-disabled={busy}>
        {busy ? T.busySignUp : T.submitSignUp}
      </button>
    </form>
  );
}

function remember(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* archivio bloccato: si perde solo una comodità */
  }
}
