/**
 * Porte (contratti) dei servizi. Ogni adattatore che le implementa rispetta lo stesso contratto
 * (principio di sostituzione): i test delle porte girano su ogni implementazione.
 */
import type { BackendError } from "@/domain/errors";
import type { Place } from "@/domain/place";
import type { Result } from "@/domain/result";
import type { Route } from "@/domain/route";
import type { RouteRequest } from "@/domain/routeRequest";
import type { Credentials, Favourite, SignUpData, User } from "@/domain/user";

export type ExampleId = 1 | 2 | 3 | 4 | 5 | 6;

/** Pre: req rispetta l'invariante di RouteRequest; sessione attiva.
 *  Post: Route valida oppure BackendError con code noto.
 *  Effetti: il backend può salvare i preferiti richiesti ANCHE se il calcolo fallisce. */
export interface RouteSource {
  plan(req: RouteRequest, signal?: AbortSignal): Promise<Result<Route, BackendError>>;
}
/** Esempio senza account. Post: Route con il profilo dell'esempio (km/h corretti). */
export interface Examples {
  open(id: ExampleId, signal?: AbortSignal): Promise<Result<Route, BackendError>>;
}
/** Pre: testo ≥ 3 caratteri (lo controlla la facciata). Post: ≤ 5 Place. Nessun ritentativo qui. */
export interface Geocoder {
  search(text: string, signal?: AbortSignal): Promise<Result<Place[], BackendError>>;
}
export interface Auth {
  signUp(d: SignUpData): Promise<Result<User, BackendError>>;
  signIn(c: Credentials): Promise<Result<User, BackendError>>;
  signOut(): Promise<Result<void, BackendError>>;
  current(): Promise<Result<User | null, BackendError>>;
}
/** Lettura dal backend; la creazione avviene SOLO durante plan() (vincolo del backend). */
export interface Favourites {
  list(signal?: AbortSignal): Promise<Result<Favourite[], BackendError>>;
}
/** Archivio del dispositivo (preferenze, profili, ultime ricerche, memento). */
export interface LocalStore<T> {
  get(): T | null;
  set(v: T): void;
  clear(): void;
}

/** Insieme delle porte che la facciata richiede. Gli adattatori concreti (ponte oggi, endpoint
 *  JSON del team domani) le implementano; la facciata non conosce nessun adattatore. */
export interface ServicePorts {
  routes: RouteSource;
  examples: Examples;
  geocoder: Geocoder;
  auth: Auth;
  favourites: Favourites;
}
