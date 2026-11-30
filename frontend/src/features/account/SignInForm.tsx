/** Accedi (M9, ux §7.10): errori dopo l'invio o all'uscita dal campo, username conservato,
 *  password svuotata dopo un errore; poi alla pagina richiesta (`?dopo=`, solo interna). */
import { useEffect, useState, type SyntheticEvent } from "react";
import { safeNext, validateSignIn } from "@/domain/account";
import { services } from "@/services/client";
import { ACCOUNT_TEXT as T } from "@/content/account";
import { ErrorSummary, TextField } from "./TextField";
import { signInErrorView } from "./errors";

export const CREATED_KEY = "oam.account.created";

export default function SignInForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ username: false, password: false });
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const [info, setInfo] = useState<string | undefined>();

  useEffect(() => {
    try {
      const u = sessionStorage.getItem(CREATED_KEY);
      if (u) {
        setUsername(u);
        setInfo(T.created);
        sessionStorage.removeItem(CREATED_KEY);
      }
    } catch {
      /* archivio bloccato */
    }
  }, []);

  const problems = validateSignIn({ username, password });
  const show = (f: "username" | "password") => (submitted || touched[f]) && problems[f];
  const text = { username: "Scrivi lo username.", password: "Scrivi la password." };

  async function submit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setSubmitted(true);
    setMessage(undefined);
    if (Object.keys(problems).length) return focusSummary();
    setBusy(true);
    const r = await services().signIn({ username: username.trim(), password });
    if (r.ok) return location.assign(safeNext(new URLSearchParams(location.search).get("dopo")));
    setBusy(false);
    // Password svuotata per sicurezza: non va segnalata come "mancante" finché non si riprova.
    setPassword("");
    setSubmitted(false);
    setTouched({ username: false, password: false });
    setMessage(signInErrorView(r.error).summary);
    focusSummary();
  }

  return (
    <form className="account-form" onSubmit={(e) => void submit(e)} noValidate>
      {info && (
        <p className="notice notice-success" role="status">
          {info}
        </p>
      )}
      <ErrorSummary
        title={T.summaryTitle}
        message={message}
        items={
          submitted
            ? (["username", "password"] as const)
                .filter((f) => problems[f])
                .map((f) => ({ id: `in-${f}`, text: text[f] }))
            : []
        }
      >
        {message && (
          <p>
            <a href="/esempi/">{T.seeExample}</a>
          </p>
        )}
      </ErrorSummary>
      <TextField
        fieldId="in-username"
        label={T.username}
        name="username"
        autoComplete="username"
        value={username}
        required
        onChange={(e) => setUsername(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, username: true }))}
        error={show("username") ? text.username : undefined}
      />
      <TextField
        fieldId="in-password"
        label={T.password}
        name="password"
        type="password"
        autoComplete="current-password"
        value={password}
        required
        onChange={(e) => setPassword(e.target.value)}
        onBlur={() => setTouched((t) => ({ ...t, password: true }))}
        error={show("password") ? text.password : undefined}
      />
      <button type="submit" className="btn btn-primary btn-large" aria-disabled={busy}>
        {busy ? T.busySignIn : T.submitSignIn}
      </button>
    </form>
  );
}

export function focusSummary() {
  queueMicrotask(() => document.getElementById("form-errors")?.focus());
}
