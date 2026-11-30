/** Dal percorso del dominio alle righe della Linea del percorso (testi in `content/result.ts`). */
import { distanceAlongM } from "@/domain/geo";
import { formatDistance, formatDuration, formatStopName } from "@/domain/format";
import type { MapElement, Route } from "@/domain/route";
import { transitMode } from "@/features/map/markers/registry";
import { RESULT_TEXT as T } from "@/content/result";

export interface ElementRow {
  readonly element: MapElement;
  readonly distanceM: number;
  /** Elementi uguali e vicini fusi in una riga (critica metà fase 7, M3). */
  readonly count: number;
  readonly lastDistanceM: number;
}

/** Distanza massima entro cui elementi uguali consecutivi diventano una riga sola. */
export const GROUP_WITHIN_M = 100;

const sameElement = (a: MapElement, b: MapElement) =>
  a.kind === b.kind && a.name === b.name && a.description === b.description;

/** Pre: `sorted` ordinato per distanza. Post: stessa sequenza, con i gruppi fusi. */
export function groupElements(
  sorted: readonly { element: MapElement; distanceM: number }[],
): ElementRow[] {
  const out: ElementRow[] = [];
  for (const it of sorted) {
    const g = out.at(-1);
    if (g && sameElement(g.element, it.element) && it.distanceM - g.distanceM <= GROUP_WITHIN_M) {
      out[out.length - 1] = { ...g, count: g.count + 1, lastDistanceM: it.distanceM };
    } else out.push({ ...it, count: 1, lastDistanceM: it.distanceM });
  }
  return out;
}
export interface LegRow {
  readonly kind: "walk" | "transit" | "end";
  readonly time: string;
  readonly title: string;
  readonly meta: string;
  readonly badge?: { mode: string; label: string };
  readonly elements: readonly ElementRow[];
  readonly first: boolean;
}

/** Il backend chiama "Origin" e "Destination" i capi del percorso. */
const place = (name: string) =>
  /^(origin|destination|\?)$/i.test(name) ? "" : formatStopName(name);

export function totalMinutes(start: string, end: string): number {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  return (toMin(end) - toMin(start) + 24 * 60) % (24 * 60);
}

export function describeLegs(route: Route, arrivalName?: string): LegRow[] {
  const how = route.query.wheelchair ? T.wheelchair : T.onFoot;
  const rows: LegRow[] = route.legs.map((leg, i) => {
    const dur = leg.durationS !== null ? formatDuration(leg.durationS) : "";
    const dist = leg.distanceM !== null ? formatDistance(leg.distanceM) : "";
    const span = [dur, dist].filter(Boolean).join(", ");
    if (leg.kind === "transit") {
      const m = transitMode(leg.mode);
      const code = leg.line.split(/\s+/)[0] ?? leg.line;
      return {
        kind: "transit",
        time: leg.startTime,
        first: i === 0,
        elements: [],
        badge: { mode: leg.mode, label: `${m.label} ${code}` },
        title: T.board(place(leg.from)),
        meta: `${span} ${T.until(place(leg.to))}. ${T.stopUnavailable}`,
      };
    }
    const elements = groupElements(
      route.elements
        .filter((e) => e.legIndex === i)
        .map((e) => ({
          element: e,
          distanceM: leg.geometry ? Math.round(distanceAlongM(leg.geometry, e)) : 0,
        }))
        .sort((a, b) => a.distanceM - b.distanceM),
    );
    const prev = route.legs[i - 1];
    const title =
      i === 0
        ? T.start(how)
        : prev?.kind === "transit"
          ? T.alight(place(leg.from))
          : T.walkFrom(place(leg.from));
    const to = place(leg.to);
    const none = route.degraded
      ? T.elementsUnavailable
      : elements.length === 0
        ? ` ${T.noElements}`
        : "";
    return {
      kind: "walk",
      time: leg.startTime,
      first: i === 0,
      elements,
      title,
      // la prima tappa dice già "in carrozzina" / "a piedi" nel titolo
      meta: `${span}${to ? ` ${T.until(to)}` : ""}${i === 0 ? "" : ` ${how}`}.${none}`
        .replace(/\s+/g, " ")
        .trim(),
    };
  });
  const last = route.legs.at(-1)!;
  rows.push({
    kind: "end",
    time: last.endTime,
    title: T.arrivalAt(arrivalName ?? place(last.to)),
    meta: "",
    elements: [],
    first: false,
  });
  return rows;
}
