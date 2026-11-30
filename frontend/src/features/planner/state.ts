/**
 * Stato del modulo di Pianifica (Pattern State come riduttore puro, `docs/architettura.md` §8).
 * Le regole di validità NON stanno qui: `validate` chiede al dominio (`makeRouteRequest`) e
 * traduce il primo errore nel campo da segnalare.
 */
import type { Area, Place } from "@/domain/place";
import { DEFAULT_PROFILE, type TravelProfileDraft } from "@/domain/profile";
import { SPEED_MAX, SPEED_MIN, SPEED_STEP } from "@/domain/speed";
import {
  makeRouteRequest,
  type RouteDraft,
  type RouteRequest,
  type RouteRequestError,
} from "@/domain/routeRequest";

export type Side = "from" | "to";
export interface Endpoint {
  readonly place: Place | null;
  readonly save: boolean;
  readonly saveName: string;
}
export interface PlannerForm {
  readonly from: Endpoint;
  readonly to: Endpoint;
  readonly profile: TravelProfileDraft;
  /** Nomi dei preferiti risultati salvati dopo un errore o un annullamento (ux §7.2). */
  readonly savedNotice: readonly string[];
}

export type PlannerAction =
  | { type: "choose"; side: Side; place: Place | null }
  | { type: "save"; side: Side; on: boolean }
  | { type: "saveName"; side: Side; name: string }
  | { type: "wheelchair"; on: boolean }
  | { type: "transit"; on: boolean }
  | { type: "speed"; value: number }
  | { type: "favouritesSaved"; labels: readonly string[] }
  | { type: "restore"; form: PlannerForm };

const EMPTY: Endpoint = { place: null, save: false, saveName: "" };
const norm = (s: string) => s.trim().toLowerCase();

function endpointFrom(place: Place, saveName: string | undefined): Endpoint {
  return { place, save: saveName !== undefined, saveName: saveName ?? "" };
}

/** Modulo iniziale: memento (ultima ricerca di questa sessione) > profilo del dispositivo > predefiniti. */
export function initialForm(
  memento: RouteDraft | null,
  device: TravelProfileDraft | null,
): PlannerForm {
  if (memento)
    return {
      from: endpointFrom(memento.from, memento.saveFrom),
      to: endpointFrom(memento.to, memento.saveTo),
      profile: memento.profile,
      savedNotice: [],
    };
  return { from: EMPTY, to: EMPTY, profile: device ?? DEFAULT_PROFILE, savedNotice: [] };
}

export const clampSpeed = (v: number): number => {
  const stepped = Math.round((Number.isFinite(v) ? v : SPEED_MIN) / SPEED_STEP) * SPEED_STEP;
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, stepped));
};

function patch(f: PlannerForm, side: Side, e: Partial<Endpoint>): PlannerForm {
  return { ...f, [side]: { ...f[side], ...e } };
}

export function plannerReducer(f: PlannerForm, a: PlannerAction): PlannerForm {
  switch (a.type) {
    case "choose":
      // un preferito non si salva di nuovo come preferito (ux §7.2, Disabilitato)
      return patch(f, a.side, {
        place: a.place,
        ...(a.place?.source === "favourite" ? { save: false } : {}),
      });
    case "save":
      return patch(f, a.side, { save: a.on && f[a.side].place?.source !== "favourite" });
    case "saveName":
      return patch(f, a.side, { saveName: a.name });
    case "wheelchair":
      return { ...f, profile: { ...f.profile, wheelchair: a.on } };
    case "transit":
      return { ...f, profile: { ...f.profile, publicTransport: a.on } };
    case "speed":
      return { ...f, profile: { ...f.profile, speedKmh: clampSpeed(a.value) } };
    case "favouritesSaved": {
      const saved = new Set(a.labels.map(norm));
      let next = f;
      const notice: string[] = [];
      for (const side of ["from", "to"] as const) {
        const e = f[side];
        if (e.save && saved.has(norm(e.saveName))) {
          next = patch(next, side, { save: false });
          notice.push(e.saveName.trim());
        }
      }
      return { ...next, savedNotice: notice };
    }
    case "restore":
      return a.form;
  }
}

export function toDraft(f: PlannerForm): RouteDraft | null {
  if (!f.from.place || !f.to.place) return null;
  return {
    from: f.from.place,
    to: f.to.place,
    profile: f.profile,
    ...(f.from.save ? { saveFrom: f.from.saveName } : {}),
    ...(f.to.save ? { saveTo: f.to.saveName } : {}),
  };
}

export type FieldError =
  "out_of_area" | "label_empty" | "label_taken" | "labels_equal" | "same_place" | "invalid";
export type Validation =
  | { ok: true; request: RouteRequest }
  | { ok: false; missing?: Side; field?: Partial<Record<Side, FieldError>>; speed?: true };

const FIELD: Record<RouteRequestError, [Side | "speed", FieldError]> = {
  from_invalid: ["from", "invalid"],
  to_invalid: ["to", "invalid"],
  same_place: ["to", "same_place"],
  from_out_of_area: ["from", "out_of_area"],
  to_out_of_area: ["to", "out_of_area"],
  speed_invalid: ["speed", "invalid"],
  from_label_empty: ["from", "label_empty"],
  to_label_empty: ["to", "label_empty"],
  from_label_taken: ["from", "label_taken"],
  to_label_taken: ["to", "label_taken"],
  labels_equal: ["to", "labels_equal"],
};

export function validate(f: PlannerForm, area: Area, labels: readonly string[]): Validation {
  if (!f.from.place) return { ok: false, missing: "from" };
  if (!f.to.place) return { ok: false, missing: "to" };
  const r = makeRouteRequest(toDraft(f)!, area, labels);
  if (r.ok) return { ok: true, request: r.value };
  const [where, what] = FIELD[r.error];
  return where === "speed" ? { ok: false, speed: true } : { ok: false, field: { [where]: what } };
}
