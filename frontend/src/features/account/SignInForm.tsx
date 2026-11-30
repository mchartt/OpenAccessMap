/** Accedi (M9, ux §7.10): errori dopo l'invio o all'uscita dal campo, username conservato,
 *  password svuotata dopo un errore; poi alla pagina richiesta (`?dopo=`, solo interna). */
import { useEffect, useState, type SyntheticEvent } from "react";
import { safeNext, validateSignIn } from "@/domain/account";
import { services } from "@/services/client";
import { ACCOUNT_TEXT as T } from "@/content/account";
import { ErrorSummary, TextField } from "./TextField";
import { focusSummary, useAccountForm } from "./useAccountForm";
import { KEYS, takeOnce } from "@/services/adapters/local/keys";
import { signInErrorView } from "./errors";

export default function SignInForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const f = useAccountForm<"username" | "password">();
  const [message, setMessage] = useState<string | undefined>();
  const [info, setInfo] = useState<string | undefined>();

  useEffect(() => {
    const u = takeOnce(KEYS.createdUser);
    if (u) {
      setUsername(u);
      setInfo(T.created);
    }
  }, []);

  const problems = validateSignIn({ username, password });
  const show = (k: "username" | "password") => f.visible(k, problems[k]);
  const text = { username: "Scrivi lo username.", password: "Scrivi la password." };

  async function submit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!f.begin()) return;
    setMessage(undefined);
    if (Object.keys(problems).length) return focusSummary();
    f.sending();
    const r = await services().signIn({ username: username.trim(), password });
    if (r.ok) return location.assign(safeNext(new URLSearchParams(location.search).get("dopo")));
    setPassword(""); // per sicurezza; non segnalata "mancante" finché non si reinvia
    f.serverFailed();
    setMessage(signInErrorView(r.error).summary);
    focusSummary();
  }

  return (
    // Senza JavaScript (o prima che sia pronto) il modulo va in POST all'interfaccia originale
    // del backend: mai GET, che metterebbe la password nell'indirizzo.
    <form
      className="account-form"
      method="post"
      action="/classic/login"
      onSubmit={(e) => void submit(e)}
      noValidate
    >
      {info && (
        <p className="notice notice-success" role="status">
          {info}
        </p>
      )}
      <ErrorSummary
        title={T.summaryTitle}
        message={message}
        items={
          f.submitted
            ? (["username", "password"] as const)
                .filter((k) => problems[k])
                .map((k) => ({ id: `in-${k}`, text: text[k] }))
            : []
        }
      />
      <TextField
        fieldId="in-username"
        label={T.username}
        name="username"
        autoComplete="username"
        value={username}
        required
        onChange={(e) => setUsername(e.target.value)}
        onBlur={f.touch("username")}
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
        onBlur={f.touch("password")}
        error={show("password") ? text.password : undefined}
      />
      <button type="submit" className="btn btn-primary btn-large" aria-disabled={f.busy}>
        {f.busy ? T.busySignIn : T.submitSignIn}
      </button>
    </form>
  );
}
