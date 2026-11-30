/**
 * Errore del backend → messaggio per la persona e azioni proposte (`docs/ux.md` §8.1, §7.5).
 * Tabella completa sull'elenco chiuso dei codici: un codice nuovo senza riga non compila.
 */
import type { BackendError, ErrorCode } from "@/domain/errors";

export type ErrorAction = "retry" | "edit" | "signin" | "examples" | "reloadFavourites";
export interface ErrorView {
  readonly message: string;
  readonly actions: readonly ErrorAction[];
  /** Campo su cui portare il fuoco, se l'errore riguarda un punto. */
  readonly field?: "from" | "to";
}

const RETRY_LATER = "Non sono riuscito a calcolare il percorso. Riprova tra qualche minuto.";
const ACCOUNT = "Non sono riuscito a completare l'operazione sull'account. Riprova tra poco.";

const VIEWS: Record<ErrorCode, ErrorView> = {
  session_expired: {
    message:
      "La sessione è scaduta. Accedi di nuovo: partenza, arrivo e impostazioni restano compilati.",
    actions: ["signin"],
  },
  from_missing: {
    message: "Scegli la partenza tra i suggerimenti.",
    actions: ["edit"],
    field: "from",
  },
  to_missing: { message: "Scegli l'arrivo tra i suggerimenti.", actions: ["edit"], field: "to" },
  from_favourite_invalid: {
    message:
      "Il preferito scelto per la partenza non è più disponibile. Scegline un altro o cerca l'indirizzo.",
    actions: ["reloadFavourites"],
    field: "from",
  },
  to_favourite_invalid: {
    message:
      "Il preferito scelto per l'arrivo non è più disponibile. Scegline un altro o cerca l'indirizzo.",
    actions: ["reloadFavourites"],
    field: "to",
  },
  no_transit_route: {
    message:
      "Non ho trovato un percorso con mezzi accessibili tra questi due punti. Controlla che siano entrambi a Milano, oppure prova «Senza mezzi pubblici».",
    actions: ["edit"],
  },
  no_walk_route: {
    message:
      "Non ho trovato un percorso a piedi o in carrozzina tra questi due punti. Prova a spostare la partenza o l'arrivo su una strada vicina.",
    actions: ["edit"],
  },
  route_too_large: {
    message:
      "Il percorso è troppo lungo o ha troppi ostacoli da aggirare. Prova con i mezzi pubblici o con una destinazione più vicina.",
    actions: ["edit"],
  },
  route_invalid: {
    message:
      "Non riesco a calcolare questo percorso. Prova a cambiare leggermente partenza o arrivo.",
    actions: ["edit"],
  },
  walk_service_config: {
    message:
      "Il calcolo dei tratti a piedi non è disponibile per un problema del servizio, non dei tuoi dati. Riprova più tardi o guarda un esempio.",
    actions: ["examples"],
  },
  walk_service_unavailable: {
    message: "Il servizio che calcola i tratti a piedi non risponde. Riprova tra qualche minuto.",
    actions: ["retry"],
  },
  otp_unavailable: {
    message: "Il servizio dei mezzi pubblici non è disponibile. Riprova tra qualche minuto.",
    actions: ["retry"],
  },
  routing_failed: {
    message:
      "Non sono riuscito a calcolare il percorso per un errore del servizio. Riprova; se succede ancora, prova con altri punti.",
    actions: ["retry", "edit"],
  },
  map_render_failed: {
    message: "Il percorso è stato calcolato ma la mappa non si è potuta preparare. Riprova.",
    actions: ["retry"],
  },
  network: {
    message:
      "Il servizio non risponde. I tuoi dati sono ancora nel modulo: riprova tra qualche minuto.",
    actions: ["retry"],
  },
  cancelled: { message: "Calcolo annullato. I dati sono ancora nel modulo.", actions: [] },
  example_failed: {
    message: "Demo non disponibile in questo momento. Riprova tra qualche minuto.",
    actions: ["retry"],
  },
  example_not_found: {
    message: "Questo esempio non esiste. Scegline un altro.",
    actions: ["examples"],
  },
  geocode_failed: { message: "Ricerca non disponibile, riprova tra poco.", actions: ["retry"] },
  invalid_credentials: { message: "Username o password non corretti.", actions: [] },
  username_taken: { message: "Questo username è già usato. Scegline un altro.", actions: [] },
  email_taken: {
    message: "Esiste già un account con questa email. Vuoi accedere?",
    actions: ["signin"],
  },
  missing_fields: { message: "Compila i campi indicati.", actions: [] },
  signup_failed: {
    message: "Non sono riuscito a creare l'account. Riprova tra poco.",
    actions: ["retry"],
  },
  auto_login_failed: {
    message:
      "L'account è stato creato, ma l'accesso automatico non è riuscito. Accedi con i tuoi dati.",
    actions: ["signin"],
  },
  client_header_required: { message: ACCOUNT, actions: ["retry"] },
  cross_origin: { message: ACCOUNT, actions: ["retry"] },
  unknown: { message: RETRY_LATER, actions: ["retry"] },
};

export const errorView = (e: BackendError): ErrorView => VIEWS[e.code];
