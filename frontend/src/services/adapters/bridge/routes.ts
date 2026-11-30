import type { RouteRequest } from "@/domain/routeRequest";
import type { Examples, RouteSource } from "../../ports";
import { API, type Http } from "./http";
import { toRoute } from "./parse";

/** Campi del modulo di `/dashboard` (contratto del backend, `docs/memoria/backend.md`). */
export function toBackendForm(req: RouteRequest): Record<string, string> {
  const form: Record<string, string> = {};
  for (const side of ["from", "to"] as const) {
    const place = req[side];
    if (place.source === "favourite" && place.favouriteId !== undefined) {
      form[`${side}_mode`] = "favourite";
      form[`${side}_favourite`] = String(place.favouriteId);
      continue;
    }
    form[`${side}_mode`] = "manual";
    form[`${side}_lat`] = String(place.lat);
    form[`${side}_lon`] = String(place.lon);
    const label = side === "from" ? req.saveFrom : req.saveTo;
    if (label !== undefined) {
      form[`save_${side}`] = "on";
      form[`${side}_label`] = label;
    }
  }
  if (req.profile.wheelchair) form.wheelchair = "on";
  if (!req.profile.publicTransport) form.on_foot = "on";
  form.speed = String(req.profile.speedKmh);
  return form;
}

export const bridgeRoutes = (http: Http): RouteSource => ({
  plan: async (req, signal) => toRoute(await http.post(`${API}/route`, toBackendForm(req), signal)),
});

export const bridgeExamples = (http: Http): Examples => ({
  open: async (id, signal) => toRoute(await http.get(`${API}/examples/${id}`, signal)),
});
