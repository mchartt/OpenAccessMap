/**
 * Adattatori su /api/v1 (ponte), uno per porta. Traducono il dominio nei nomi del backend e il
 * JSON del ponte nel dominio (schemi zod). Quando il team pubblicherà un endpoint JSON ufficiale
 * del percorso, si sostituirà solo `bridgeRoutes`; la facciata dipende da `ServicePorts`.
 */
import type { ServicePorts } from "../../ports";
import { bridgeAuth, bridgeFavourites } from "./account";
import { bridgeGeocoder } from "./geocoder";
import { createHttp, type Fetch } from "./http";
import { bridgeExamples, bridgeRoutes } from "./routes";

export { toBackendForm } from "./routes";

export function createBridgeServices(fetchImpl: Fetch = (...a) => fetch(...a)): ServicePorts {
  const http = createHttp(fetchImpl);
  return {
    routes: bridgeRoutes(http),
    examples: bridgeExamples(http),
    geocoder: bridgeGeocoder(http),
    auth: bridgeAuth(http),
    favourites: bridgeFavourites(http),
  };
}
