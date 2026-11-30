import { z } from "zod";
import { err, ok, type Result } from "./result";

export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}
/** Riquadro dell'area di servizio (estensione dei dati del backend). */
export interface Area {
  readonly south: number;
  readonly west: number;
  readonly north: number;
  readonly east: number;
}
export type PlaceSource = "search" | "favourite";
/** Invariante: lat ∈ [-90, 90], lon ∈ [-180, 180], etichetta non vuota. */
export interface Place extends LatLon {
  readonly label: string;
  readonly source: PlaceSource;
  readonly favouriteId?: number;
}

export function makePlace(p: Place): Result<Place, "place_invalid"> {
  const valid =
    p.label.trim().length > 0 &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lon) &&
    p.lat >= -90 &&
    p.lat <= 90 &&
    p.lon >= -180 &&
    p.lon <= 180;
  return valid ? ok({ ...p, label: p.label.trim() }) : err("place_invalid");
}

export function isInArea(p: LatLon, a: Area): boolean {
  return p.lat >= a.south && p.lat <= a.north && p.lon >= a.west && p.lon <= a.east;
}

export const samePoint = (a: LatLon, b: LatLon): boolean =>
  Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lon - b.lon) < 1e-6;

export const placeSchema = z.object({
  label: z.string().trim().min(1),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  source: z.enum(["search", "favourite"]),
  favouriteId: z.number().int().exactOptional(),
});
