import { z } from "zod";
import { isInArea, makePlace, placeSchema, samePoint, type Area, type Place } from "./place";
import {
  makeProfile,
  travelProfileDraftSchema,
  type TravelProfile,
  type TravelProfileDraft,
} from "./profile";
import { err, ok, type Result } from "./result";

/** Bozza del modulo di Pianifica: ciò che la persona ha compilato, non ancora validato. */
export interface RouteDraft {
  readonly from: Place;
  readonly to: Place;
  readonly profile: TravelProfileDraft;
  readonly saveFrom?: string;
  readonly saveTo?: string;
}
export const routeDraftSchema = z.object({
  from: placeSchema,
  to: placeSchema,
  profile: travelProfileDraftSchema,
  saveFrom: z.string().exactOptional(),
  saveTo: z.string().exactOptional(),
});

declare const validRequest: unique symbol;
/** Richiesta validata: esiste SOLO come esito di `makeRouteRequest` (tipo con marchio). */
export type RouteRequest = Omit<RouteDraft, "profile"> & {
  readonly profile: TravelProfile;
  readonly [validRequest]: true;
};

export type RouteRequestError =
  | "from_invalid"
  | "to_invalid"
  | "same_place"
  | "from_out_of_area"
  | "to_out_of_area"
  | "speed_invalid"
  | "from_label_empty"
  | "to_label_empty"
  | "from_label_taken"
  | "to_label_taken"
  | "labels_equal";

const norm = (s: string) => s.trim().toLowerCase();

/** Regole in ordine: la prima che fallisce dà l'errore (tabella invece di una catena di if). */
type Rule = (d: RouteDraft, area: Area, taken: ReadonlySet<string>) => RouteRequestError | null;
const RULES: readonly Rule[] = [
  (d) => (makePlace(d.from).ok ? null : "from_invalid"),
  (d) => (makePlace(d.to).ok ? null : "to_invalid"),
  (d) => (samePoint(d.from, d.to) ? "same_place" : null),
  (d, a) => (isInArea(d.from, a) ? null : "from_out_of_area"),
  (d, a) => (isInArea(d.to, a) ? null : "to_out_of_area"),
  (d) => (makeProfile(d.profile).ok ? null : "speed_invalid"),
  (d, _a, t) => labelRule("from", d.saveFrom, t),
  (d, _a, t) => labelRule("to", d.saveTo, t),
  (d) =>
    d.saveFrom !== undefined && d.saveTo !== undefined && norm(d.saveFrom) === norm(d.saveTo)
      ? "labels_equal"
      : null,
];

function labelRule(
  side: "from" | "to",
  label: string | undefined,
  taken: ReadonlySet<string>,
): RouteRequestError | null {
  if (label === undefined) return null;
  if (label.trim() === "") return `${side}_label_empty`;
  return taken.has(norm(label)) ? `${side}_label_taken` : null;
}

/** Invariante: luoghi validi, from ≠ to, entrambi nell'area, velocità valida, etichette non vuote,
 *  non già tra i preferiti e diverse tra loro. */
export function makeRouteRequest(
  d: RouteDraft,
  area: Area,
  existingLabels: readonly string[],
): Result<RouteRequest, RouteRequestError> {
  const taken = new Set(existingLabels.map(norm));
  for (const rule of RULES) {
    const e = rule(d, area, taken);
    if (e) return err(e);
  }
  const profile = makeProfile(d.profile);
  if (!profile.ok) return err("speed_invalid");
  return ok({
    ...d,
    ...(d.saveFrom !== undefined ? { saveFrom: d.saveFrom.trim() } : {}),
    ...(d.saveTo !== undefined ? { saveTo: d.saveTo.trim() } : {}),
    profile: profile.value,
  } as RouteRequest);
}
