/** Punto d'ingresso unico dei servizi nel browser (nessun Singleton nascosto: si importa da qui). */
import { createFacade, type Facade } from "./index";
import { createBridgeServices } from "./adapters/bridge";
import { browserStore } from "./adapters/local/storage";
import { routeDraftSchema } from "@/domain/routeRequest";
import { travelProfileDraftSchema } from "@/domain/profile";
import { KEYS } from "./adapters/local/keys";

/** Chiave del memento: in `sessionStorage`, sopravvive al passaggio da /accedi/ (M4) e
 *  sparisce chiudendo la scheda (gli indirizzi non restano sul dispositivo). */
export const MEMENTO_KEY = KEYS.memento;

let facade: Facade | null = null;
export function services(): Facade {
  facade ??= createFacade({
    ...createBridgeServices(),
    memento: browserStore(MEMENTO_KEY, routeDraftSchema, () => window.sessionStorage),
    profile: browserStore(KEYS.profile, travelProfileDraftSchema),
  });
  return facade;
}
