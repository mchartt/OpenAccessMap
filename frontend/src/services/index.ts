/**
 * Facciata dei servizi: le isole usano solo queste funzioni. Nasconde porte, memento del modulo,
 * rilettura dei preferiti dopo un errore e ritentativi della ricerca.
 */
import type { BackendError } from "@/domain/errors";
import type { Place } from "@/domain/place";
import { err, type Result } from "@/domain/result";
import type { Route } from "@/domain/route";
import type { RouteRequest } from "@/domain/routeRequest";
import type { Credentials, Favourite, SignUpData, User } from "@/domain/user";
import type { BridgeServices } from "./adapters/bridge";
import type { ExampleId, LocalStore } from "./ports";

export const GEOCODE_MIN_CHARS = 3;
const GEOCODE_RETRIES = 2;

export interface FacadeDeps extends BridgeServices {
  memento: LocalStore<RouteRequest>;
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
  listFavourites(): Promise<Result<Favourite[], BackendError>>;
  /** Ultimo modulo inviato, per ripristinarlo dopo errore, annullamento o sessione scaduta (M4). */
  lastRequest(): RouteRequest | null;
  /** Ultimi preferiti letti (anche dopo un errore: il backend può averli salvati comunque). */
  favouritesAfterPlan(): Favourite[] | null;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function createFacade(deps: FacadeDeps): Facade {
  const delay = deps.retryDelayMs ?? 800;
  let refreshed: Favourite[] | null = null;
  return {
    async planRoute(req, signal) {
      deps.memento.set(req);
      const r = await deps.routes.plan(req, signal);
      if (!r.ok && r.error.code !== "session_expired") {
        const favs = await deps.favourites.list();
        refreshed = favs.ok ? favs.value : refreshed;
      }
      return r;
    },
    openExample: (id, signal) => deps.examples.open(id, signal),
    async searchPlaces(text, signal) {
      if (text.trim().length < GEOCODE_MIN_CHARS)
        return err({ code: "geocode_failed", retryable: false });
      let r = await deps.geocoder.search(text.trim(), signal);
      for (
        let i = 0;
        i < GEOCODE_RETRIES && !r.ok && r.error.retryable && r.error.code !== "cancelled";
        i++
      ) {
        await wait(delay * (i + 1));
        r = await deps.geocoder.search(text.trim(), signal);
      }
      return r;
    },
    signUp: (d) => deps.auth.signUp(d),
    signIn: (c) => deps.auth.signIn(c),
    signOut: () => deps.auth.signOut(),
    currentUser: () => deps.auth.current(),
    listFavourites: () => deps.favourites.list(),
    lastRequest: () => deps.memento.get(),
    favouritesAfterPlan: () => refreshed,
  };
}
