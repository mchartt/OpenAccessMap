/** Campo di testo (`docs/componenti/text-field.md`): etichetta sopra, aiuto, errore collegato,
 *  «Mostra password» per le password; incolla sempre permesso (WCAG 3.3.8). */
import { useId, useState, type InputHTMLAttributes, type Ref } from "react";
import { ACCOUNT_TEXT as T } from "@/content/account";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  help?: string | undefined;
  error?: string | undefined;
  inputRef?: Ref<HTMLInputElement>;
  fieldId?: string;
}

export function TextField({
  label,
  help,
  error,
  inputRef,
  fieldId,
  type = "text",
  ...rest
}: TextFieldProps) {
  const auto = useId();
  const id = fieldId ?? auto;
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const described = [help ? `${id}-h` : "", error ? `${id}-e` : ""].filter(Boolean).join(" ");
  return (
    <div className="tf">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className={isPassword ? "tf-row" : undefined}>
        <input
          {...rest}
          ref={inputRef}
          id={id}
          className="field"
          type={isPassword && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={described || undefined}
        />
        {isPassword && (
          <button
            type="button"
            className="btn btn-secondary btn-small"
            aria-pressed={shown}
            aria-controls={id}
            onClick={() => setShown((v) => !v)}
          >
            {T.showPassword}
          </button>
        )}
      </div>
      {help && (
        <p className="field-help" id={`${id}-h`}>
          {help}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${id}-e`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Riepilogo degli errori in cima al modulo, con link ai campi; riceve il fuoco all'invio. */
export function ErrorSummary(p: {
  title: string;
  items: readonly { id: string; text: string }[];
  message?: string | undefined;
  children?: React.ReactNode;
}) {
  if (p.items.length === 0 && !p.message) return null;
  return (
    <div className="notice notice-error" role="alert" id="form-errors" tabIndex={-1}>
      {p.message && <p>{p.message}</p>}
      {p.items.length > 0 && (
        <>
          <p>
            <strong>{p.title}</strong>
          </p>
          <ul className="err-links">
            {p.items.map((it) => (
              <li key={it.id}>
                <a href={`#${it.id}`}>{it.text}</a>
              </li>
            ))}
          </ul>
        </>
      )}
      {p.children}
    </div>
  );
}
