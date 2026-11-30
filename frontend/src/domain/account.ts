/**
 * Regole dei moduli di account (M9, M10, ux §7.10). Funzioni pure: le stesse regole valgono nel
 * browser e nei test. Il backend resta l'arbitro finale (duplicati, credenziali).
 */
import { MOBILITY_PROBLEMS, type MobilityProblem } from "./user";

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const PASSWORD_MIN = 8;
/** Email ragionevole: qualcosa@dominio.estensione, senza spazi (il backend non la valida). */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type SignUpField = "username" | "email" | "password";
export type FieldProblem = "required" | "too_short" | "too_long" | "invalid";

export function validateSignUp(d: {
  username: string;
  email: string;
  password: string;
}): Partial<Record<SignUpField, FieldProblem>> {
  const out: Partial<Record<SignUpField, FieldProblem>> = {};
  const u = d.username.trim();
  if (!u) out.username = "required";
  else if (u.length < USERNAME_MIN) out.username = "too_short";
  else if (u.length > USERNAME_MAX) out.username = "too_long";
  if (!d.email.trim()) out.email = "required";
  else if (!EMAIL.test(d.email.trim())) out.email = "invalid";
  if (!d.password) out.password = "required";
  else if (d.password.length < PASSWORD_MIN) out.password = "too_short";
  return out;
}

export function validateSignIn(d: {
  username: string;
  password: string;
}): Partial<Record<"username" | "password", "required">> {
  return {
    ...(d.username.trim() ? {} : { username: "required" as const }),
    ...(d.password ? {} : { password: "required" as const }),
  };
}

const DEFAULT_NEXT = "/pianifica/";
const NO_RETURN = /^\/(accedi|registrati|benvenuto)\//;

/** Destinazione dopo l'accesso: solo percorsi interni (mai `//host` o schemi), mai le pagine
 *  dell'account stesse (evita i giri a vuoto). Protegge dal reindirizzamento aperto. */
export function safeNext(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\"))
    return DEFAULT_NEXT;
  if (NO_RETURN.test(raw)) return DEFAULT_NEXT;
  return raw;
}

/** Scelte del modulo: i valori del backend più due scelte che NON si inviano. */
export type MobilityChoice = MobilityProblem | "nessuna" | "";

/** Il dato sulla salute si invia solo se è un valore del backend E c'è il consenso. */
export function mobilityToSend(c: MobilityChoice, consent: boolean): MobilityProblem | undefined {
  return consent && (MOBILITY_PROBLEMS as readonly string[]).includes(c)
    ? (c as MobilityProblem)
    : undefined;
}

/** Decisione fase 3: sedia a rotelle predefinita No con «Nessuna», Sì altrimenti. */
export const wheelchairDefault = (c: MobilityChoice): boolean => c !== "nessuna";
