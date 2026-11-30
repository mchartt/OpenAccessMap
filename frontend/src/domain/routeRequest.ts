import { isInArea, samePoint, type Area, type Place } from "./place";
import type { TravelProfile } from "./profile";
import { parseSpeedKmh } from "./speed";
import { err, ok, type Result } from "./result";

export interface RouteRequest {
  readonly from: Place;
  readonly to: Place;
  readonly profile: TravelProfile;
  readonly saveFrom?: string;
  readonly saveTo?: string;
}
export type RouteRequestError =
  | "same_place"
  | "from_out_of_area"
  | "to_out_of_area"
  | "speed_invalid"
  | "from_label_empty"
  | "to_label_empty"
  | "from_label_taken"
  | "to_label_taken"
  | "labels_equal";

/** Invariante: from ≠ to; entrambi nell'area; etichette non vuote e non già tra i preferiti. */
export function makeRouteRequest(
  r: RouteRequest,
  area: Area,
  existingLabels: readonly string[],
): Result<RouteRequest, RouteRequestError> {
  if (samePoint(r.from, r.to)) return err("same_place");
  if (!isInArea(r.from, area)) return err("from_out_of_area");
  if (!isInArea(r.to, area)) return err("to_out_of_area");
  if (!parseSpeedKmh(r.profile.speedKmh).ok) return err("speed_invalid");
  const taken = new Set(existingLabels.map((l) => l.trim().toLowerCase()));
  for (const side of ["from", "to"] as const) {
    const label = side === "from" ? r.saveFrom : r.saveTo;
    if (label === undefined) continue;
    if (label.trim() === "") return err(`${side}_label_empty` as const);
    if (taken.has(label.trim().toLowerCase())) return err(`${side}_label_taken` as const);
  }
  if (
    r.saveFrom !== undefined &&
    r.saveTo !== undefined &&
    r.saveFrom.trim().toLowerCase() === r.saveTo.trim().toLowerCase()
  )
    return err("labels_equal");
  return ok(r);
}
