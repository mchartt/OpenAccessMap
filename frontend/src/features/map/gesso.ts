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

export function applyGesso(map: MlMap): void {
  const land = token("--map-land", "#E6E8E6");
  const building = token("--map-building", "#DCE0DE");
  const road = token("--map-road", "#FFFFFF");
  const casing = token("--map-road-casing", "#DCE0DE");
  const label = token("--color-text-muted", "#5B6368");
  for (const l of map.getStyle().layers) {
    const id = l.id;
    if (l.type === "symbol") {
      if (/highway-name|road_label|street/.test(id)) {
        map.setPaintProperty(id, "text-color", label);
        map.setPaintProperty(id, "text-halo-color", road);
      } else map.setLayoutProperty(id, "visibility", "none");
    } else if (l.type === "background") map.setPaintProperty(id, "background-color", land);
    else if (l.type === "fill") {
      map.setPaintProperty(
        id,
        "fill-color",
        /water/.test(id) ? "#D3D9D8" : /building/.test(id) ? building : land,
      );
      map.setPaintProperty(id, "fill-opacity", 1);
    } else if (l.type === "line") {
      if (/water|river|waterway/.test(id)) map.setPaintProperty(id, "line-color", "#D3D9D8");
      else if (/rail|transit|boundary|admin/.test(id))
        map.setLayoutProperty(id, "visibility", "none");
      else map.setPaintProperty(id, "line-color", /casing|outline/.test(id) ? casing : road);
    } else if (l.type === "fill-extrusion") map.setLayoutProperty(id, "visibility", "none");
  }
}
