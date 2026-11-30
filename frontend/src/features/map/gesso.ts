/**
 * Stile «gesso» sulla base OpenFreeMap Liberty (ADR-004, `docs/design.md` §5): fondo chiaro neutro,
 * strade bianche, etichette delle vie tenute in Grafite chiaro, nient'altro di colorato: l'unico
 * colore forte sulla mappa è il percorso. Valori presi dai token in esecuzione.
 */
import type { Map as MlMap } from "maplibre-gl";

export const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
export const ESRI_IMAGERY =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

export function token(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
/** Token numerico (px senza unità o con "px"). */
export function tokenPx(name: string, fallback: number): number {
  const n = Number.parseFloat(token(name, String(fallback)));
  return Number.isFinite(n) ? n : fallback;
}

interface Palette {
  land: string;
  building: string;
  road: string;
  casing: string;
  label: string;
  water: string;
}
type Layer = ReturnType<MlMap["getStyle"]>["layers"][number];

/** Regola per tipo di strato: una funzione per tipo invece di una catena di if (tabella). */
const STYLERS: Partial<Record<Layer["type"], (m: MlMap, id: string, p: Palette) => void>> = {
  symbol(m, id, p) {
    if (!/highway-name|road_label|street/.test(id)) {
      m.setLayoutProperty(id, "visibility", "none");
      return;
    }
    m.setPaintProperty(id, "text-color", p.label);
    m.setPaintProperty(id, "text-halo-color", p.road);
  },
  background: (m, id, p) => m.setPaintProperty(id, "background-color", p.land),
  fill(m, id, p) {
    const c = /water/.test(id) ? p.water : /building/.test(id) ? p.building : p.land;
    m.setPaintProperty(id, "fill-color", c);
    m.setPaintProperty(id, "fill-opacity", 1);
  },
  line(m, id, p) {
    if (/water|river|waterway/.test(id)) m.setPaintProperty(id, "line-color", p.water);
    else if (/rail|transit|boundary|admin/.test(id)) m.setLayoutProperty(id, "visibility", "none");
    else m.setPaintProperty(id, "line-color", /casing|outline/.test(id) ? p.casing : p.road);
  },
  "fill-extrusion": (m, id) => m.setLayoutProperty(id, "visibility", "none"),
};

export function applyGesso(map: MlMap): void {
  const p: Palette = {
    land: token("--map-land", "#E6E8E6"),
    building: token("--map-building", "#AEB4B1"),
    road: token("--map-road", "#FFFFFF"),
    casing: token("--map-road-casing", "#AEB4B1"),
    label: token("--color-text-muted", "#5B6368"),
    water: token("--map-water", "#D3D9D8"),
  };
  for (const l of map.getStyle().layers) STYLERS[l.type]?.(map, l.id, p);
}
