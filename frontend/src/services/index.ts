/**
 * Facciata dei servizi: le isole usano solo queste funzioni. Nasconde porte, memento del modulo,
 * rilettura dei preferiti dopo un errore e ritentativi della ricerca. Dipende solo dalle porte.
 */
import type { BackendError } from "@/domain/errors";
import type { Place } from "@/domain/place";
import { err, type Result } from "@/domain/result";
import type { Route } from "@/domain/route";
import type { RouteDraft, RouteRequest } from "@/domain/routeRequest";
import type { Credentials, Favourite, SignUpData, User } from "@/domain/user";
import type { ExampleId, LocalStore, ServicePorts } from "./ports";

export const GEOCODE_MIN_CHARS = 3;
const GEOCODE_RETRIES = 2;
/** Policy d'uso di Nominatim: al massimo una richiesta al secondo. */
export const GEOCODE_MIN_GAP_MS = 1000;

export interface FacadeDeps extends ServicePorts {
  memento: LocalStore<RouteDraft>;
  retryDelayMs?: number;
}

export interface Facade {
  planRoute(req: RouteRequest, signal?: AbortSignal): Promise<Result<Route, BackendError>>;
  openExample(id: ExampleId, signal?: AbortSignal): Promise<Result<Route, BackendError>>;
  searchPlaces(text: string, signal?: AbortSignal): Promise<Result<Place[], BackendError>>;
  signUp(d: SignUpData): Promise<Result<User, BackendError>>;
  signIn(c: Credentials): Promise<Result<User, BackendError>>;
  signOut(): Promise<Result<void, BackendError>>;
  currentUser(): Promise<Result<User | null, BackendError>>;
  listFavourites(signal?: AbortSignal): Promise<Result<Favourite[], BackendError>>;
  /** Ultimo modulo inviato, per ripristinarlo dopo errore, annullamento o sessione scaduta (M4). */
  lastRequest(): RouteDraft | null;
  /** Preferiti riletti dopo l'ultimo calcolo fallito (il backend può averli salvati comunque). */
  favouritesAfterPlan(): Favourite[] | null;
}

/** Attesa annullabile: un annullamento non aspetta la fine del ritardo. */
function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const t = setTimeout(done, ms);
    function done() {
      clearTimeout(t);
      signal?.removeEventListener("abort", done);
      resolve();
    }
    signal?.addEventListener("abort", done, { once: true });
  });
}

export function createFacade(deps: FacadeDeps): Facade {
  const delay = deps.retryDelayMs ?? GEOCODE_MIN_GAP_MS;
  let refreshed: Favourite[] | null = null;
  let lastPlan = 0; // "vince l'ultima": solo il calcolo più recente aggiorna i preferiti riletti
  return {
    async planRoute(req, signal) {
      const id = ++lastPlan;
      deps.memento.set(req);
      const r = await deps.routes.plan(req, signal);
      if (!r.ok && r.error.code !== "session_expired") {
        // senza il segnale del calcolo: dopo "Annulla" la rilettura serve proprio
        const favs = await deps.favourites.list();
        if (id === lastPlan && favs.ok) refreshed = favs.value;
      }
      return r;
    },
    openExample: (id, signal) => deps.examples.open(id, signal),
    async searchPlaces(text, signal) {
      const q = text.trim();
      if (q.length < GEOCODE_MIN_CHARS) return err({ code: "geocode_failed", retryable: false });
      let r = await deps.geocoder.search(q, signal);
      for (let i = 0; i < GEOCODE_RETRIES && !r.ok && r.error.retryable; i++) {
        if (r.error.code === "cancelled") break;
        await wait(delay * (i + 1), signal);
        if (signal?.aborted) return err({ code: "cancelled", retryable: true });
        r = await deps.geocoder.search(q, signal);
      }
      return r;
    },
    signUp: (d) => deps.auth.signUp(d),
    signIn: (c) => deps.auth.signIn(c),
    signOut: () => deps.auth.signOut(),
    currentUser: () => deps.auth.current(),
    listFavourites: (signal) => deps.favourites.list(signal),
    lastRequest: () => deps.memento.get(),
    favouritesAfterPlan: () => refreshed,
  };
}
