/** Errori del ponte sui moduli di account → riepilogo e/o testo accanto al campo (ux §8.2). */
import type { BackendError } from "@/domain/errors";

export interface FormErrorView {
  readonly summary?: string;
  readonly field?: Partial<Record<"username" | "email" | "password", string>>;
  /** Mostrare un link ad Accedi (email già registrata). */
  readonly suggestSignIn?: true;
}

const DOWN_SIGN_IN =
  "Accesso non disponibile in questo momento. Riprova tra poco o guarda un esempio.";
const DOWN_SIGN_UP = "Non sono riuscito a creare l'account. Riprova tra poco.";

export function signInErrorView(e: BackendError): FormErrorView {
  return e.code === "invalid_credentials"
    ? { summary: "Username o password non corretti." }
    : { summary: DOWN_SIGN_IN };
}

export function signUpErrorView(e: BackendError): FormErrorView {
  switch (e.code) {
    case "username_taken":
      return { field: { username: "Questo username è già usato. Scegline un altro." } };
    case "email_taken":
      return {
        field: { email: "Esiste già un account con questa email. Vuoi accedere?" },
        suggestSignIn: true,
      };
    case "missing_fields":
      return { summary: "Compila username, email e password." };
    default:
      return { summary: DOWN_SIGN_UP };
  }
}
