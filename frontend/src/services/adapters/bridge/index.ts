/**
 * Adattatori su /api/v1 (ponte). Traducono il dominio nei nomi del backend (`on_foot`, `from_lat`...)
 * e il JSON del ponte nel dominio (schemi zod). Quando il team pubblicherà un endpoint JSON
 * ufficiale del percorso, nascerà un altro RouteSource; il resto non cambia.
 */
import { z } from "zod";
import type { BackendError } from "@/domain/errors";
import type { Place } from "@/domain/place";
import { err, ok, type Result } from "@/domain/result";
import { parseRoute, type Route } from "@/domain/route";
import type { RouteRequest } from "@/domain/routeRequest";
import { favouriteSchema, userSchema, type User } from "@/domain/user";
import type { Auth, Examples, Favourites, Geocoder, RouteSource } from "../../ports";
import { API, createHttp, type Fetch, type Http } from "./http";

const INVALID: BackendError = { code: "unknown", retryable: true };

function toRoute(r: Result<unknown, BackendError>): Result<Route, BackendError> {
  if (!r.ok) return r;
  const parsed = parseRoute(r.value);
  return parsed.ok ? parsed : err(INVALID);
}

/** Campi del modulo di `/dashboard` (contratto del backend, `docs/memoria/backend.md`). */
export function toBackendForm(req: RouteRequest): Record<string, string> {
  const form: Record<string, string> = {};
  for (const side of ["from", "to"] as const) {
    const place = req[side];
    if (place.source === "favourite" && place.favouriteId !== undefined) {
      form[`${side}_mode`] = "favourite";
      form[`${side}_favourite`] = String(place.favouriteId);
    } else {
      form[`${side}_mode`] = "manual";
      form[`${side}_lat`] = String(place.lat);
      form[`${side}_lon`] = String(place.lon);
      const label = side === "from" ? req.saveFrom : req.saveTo;
      if (label !== undefined) {
        form[`save_${side}`] = "on";
        form[`${side}_label`] = label.trim();
      }
    }
  }
  if (req.profile.wheelchair) form.wheelchair = "on";
  if (!req.profile.publicTransport) form.on_foot = "on";
  form.speed = String(req.profile.speedKmh);
  return form;
}

const placesSchema = z.array(z.object({ label: z.string(), lat: z.number(), lon: z.number() }));

export interface BridgeServices {
  routes: RouteSource;
  examples: Examples;
  geocoder: Geocoder;
  auth: Auth;
  favourites: Favourites;
}

export function createBridgeServices(fetchImpl: Fetch = (...a) => fetch(...a)): BridgeServices {
  const http: Http = createHttp(fetchImpl);
  const user = (r: Result<unknown, BackendError>): Result<User, BackendError> => {
    if (!r.ok) return r;
    const p = z.object({ user: userSchema }).safeParse(r.value);
    return p.success ? ok(p.data.user) : err(INVALID);
  };
  return {
    routes: {
      plan: async (req, signal) =>
        toRoute(await http.post(`${API}/route`, toBackendForm(req), signal)),
    },
    examples: {
      open: async (id, signal) => toRoute(await http.get(`${API}/examples/${id}`, signal)),
    },
    geocoder: {
      async search(text, signal) {
        const r = await http.get(`/api/geocode?q=${encodeURIComponent(text)}`, signal);
        if (!r.ok)
          return r.error.code === "cancelled" || r.error.code === "network"
            ? r
            : err({ code: "geocode_failed", retryable: true });
        const p = placesSchema.safeParse(r.value);
        if (!p.success) return err({ code: "geocode_failed", retryable: true });
        const places: Place[] = p.data
          .slice(0, 5)
          .map((x) => ({ ...x, source: "search" as const }));
        return ok(places);
      },
    },
    auth: {
      signUp: async (d) =>
        user(
          await http.post(`${API}/signup`, {
            username: d.username,
            email: d.email,
            password: d.password,
            ...(d.mobilityProblem ? { mobility_problem: d.mobilityProblem } : {}),
          }),
        ),
      signIn: async (c) =>
        user(await http.post(`${API}/login`, { username: c.username, password: c.password })),
      signOut: async () => {
        const r = await http.post(`${API}/logout`);
        return r.ok ? ok(undefined) : r;
      },
      current: async () => {
        const r = await http.get(`${API}/session`);
        if (!r.ok) return r;
        const p = z.object({ user: userSchema.nullable() }).safeParse(r.value);
        return p.success ? ok(p.data.user) : err(INVALID);
      },
    },
    favourites: {
      list: async () => {
        const r = await http.get(`${API}/favourites`);
        if (!r.ok) return r;
        const p = z.object({ favourites: z.array(favouriteSchema) }).safeParse(r.value);
        return p.success ? ok(p.data.favourites) : err(INVALID);
      },
    },
  };
}
