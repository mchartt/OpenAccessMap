import { z } from "zod";
import { makePlace, type Place } from "@/domain/place";
import { err, ok } from "@/domain/result";
import type { Geocoder } from "../../ports";
import type { Http } from "./http";

const MAX_RESULTS = 5;
const rowsSchema = z.array(z.object({ label: z.string(), lat: z.number(), lon: z.number() }));

/** `GET /api/geocode` del backend (route originale, non del ponte). Nessun ritentativo qui. */
export const bridgeGeocoder = (http: Http): Geocoder => ({
  async search(text, signal) {
    const r = await http.get(`/api/geocode?q=${encodeURIComponent(text)}`, signal);
    if (!r.ok)
      return r.error.code === "cancelled" || r.error.code === "network"
        ? r
        : err({ code: "geocode_failed", retryable: true });
    const p = rowsSchema.safeParse(r.value);
    if (!p.success) return err({ code: "geocode_failed", retryable: true });
    const places: Place[] = [];
    for (const row of p.data) {
      const place = makePlace({ ...row, source: "search" });
      if (place.ok) places.push(place.value); // le righe invalide si scartano
    }
    return ok(places.slice(0, MAX_RESULTS));
  },
});
