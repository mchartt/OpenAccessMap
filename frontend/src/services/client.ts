/** Punto d'ingresso unico dei servizi nel browser (nessun Singleton nascosto: si importa da qui). */
import { createFacade, type Facade } from "./index";
import { createBridgeServices } from "./adapters/bridge";
import { memoryStore } from "./adapters/local/storage";
import type { RouteRequest } from "@/domain/routeRequest";

let facade: Facade | null = null;
export function services(): Facade {
  facade ??= createFacade({ ...createBridgeServices(), memento: memoryStore<RouteRequest>() });
  return facade;
}
