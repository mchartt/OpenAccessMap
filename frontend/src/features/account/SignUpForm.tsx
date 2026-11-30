/**
 * Registrati (M9, M10, ux §7.10, §4.1): validazione nel browser, errori accanto ai campi e in
 * riepilogo, dati conservati (password esclusa dopo un errore del server); tipo di difficoltà
 * facoltativo, inviato solo con consenso esplicito; poi accesso automatico (lo fa il ponte) e
 * Benvenuto.
 */
import { useState, type SyntheticEvent } from "react";
import {
  wheelchairDefault,
  mobilityToSend,
  safeNext,
  validateSignUp,
  type MobilityChoice,
  type SignUpField,
} from "@/domain/account";
import { services } from "@/services/client";
import { ACCOUNT_FEATURES, ACCOUNT_TEXT as T } from "@/content/account";
import { ErrorSummary, TextField } from "./TextField";
import { signUpErrorView, type FormErrorView } from "./errors";
import { focusSummary, useAccountForm } from "./useAccountForm";
import { KEYS, putOnce } from "@/services/adapters/local/keys";
import { MobilityFields } from "./MobilityFields";

const FIELDS: readonly SignUpField[] = ["username", "email", "password"];

export default function SignUpForm() {
  const [v, setV] = useState({ username: "", email: "", password: "" });
  const [choice, setChoice] = useState<MobilityChoice>("");
  const [consent, setConsent] = useState(false);
  const f = useAccountForm<SignUpField>();
  const [server, setServer] = useState<FormErrorView>({});

  const problems = validateSignUp(v);
  const errorOf = (k: SignUpField) =>
    server.field?.[k] ?? (f.visible(k, problems[k]) ? T.problems[k][problems[k]!] : undefined);
  const next = () => safeNext(new URLSearchParams(location.search).get("dopo"));
  const set = (k: SignUpField) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((o) => ({ ...o, [k]: e.target.value }));
    if (server.field?.[k]) setServer((s) => ({ ...s, field: { ...s.field, [k]: undefined } }));
  };

  async function submit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!f.begin()) return;
    setServer({});
    if (Object.keys(problems).length) return focusSummary();
    f.sending();
    const mobilityProblem = mobilityToSend(choice, consent);
    const r = await services().signUp({
      username: v.username.trim(),
      email: v.email.trim(),
      password: v.password,
      ...(mobilityProblem ? { mobilityProblem } : {}),
    });
    // Del tipo di difficoltà resta solo "sedia a rotelle sì/no", e solo se l'account esiste.
    if (r.ok || r.error.code === "auto_login_failed")
      putOnce(KEYS.wheelchairHint, wheelchairDefault(choice) ? "1" : "0");
    if (r.ok) return location.assign(`/benvenuto/?dopo=${encodeURIComponent(next())}`);
    if (r.error.code === "auto_login_failed") {
      putOnce(KEYS.createdUser, v.username.trim());
      return location.assign(`/accedi/?dopo=${encodeURIComponent(next())}`);
    }
    setV((o) => ({ ...o, password: "" }));
    f.serverFailed();
    setServer(signUpErrorView(r.error));
    focusSummary();
  }

  const items = FIELDS.flatMap((k) => {
    const t = errorOf(k);
    return t && (f.submitted || server.field?.[k]) ? [{ id: `up-${k}`, text: t }] : [];
  });
  return (
    // Senza JavaScript (o prima che sia pronto) il modulo va in POST all'interfaccia originale
    // del backend: mai GET, che metterebbe la password nell'indirizzo.
    <form
      className="account-form"
      method="post"
      action="/classic/signup"
      onSubmit={(e) => void submit(e)}
      noValidate
    >
      <ErrorSummary title={T.summaryTitle} message={server.summary} items={items}>
        {server.suggestSignIn && (
          <p>
            <a href={`/accedi/?dopo=${encodeURIComponent(next())}`}>{T.signInTitle}</a>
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
        onBlur={f.touch("username")}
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
        onBlur={f.touch("email")}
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
        onBlur={f.touch("password")}
        error={errorOf("password")}
      />
      {ACCOUNT_FEATURES.askMobility && (
        <MobilityFields
          choice={choice}
          consent={consent}
          onChoice={setChoice}
          onConsent={setConsent}
        />
      )}
      <button type="submit" className="btn btn-primary btn-large" aria-disabled={f.busy}>
        {f.busy ? T.busySignUp : T.submitSignUp}
      </button>
    </form>
  );
}
