/** Strati e segnali della mappa: funzioni piccole, ognuna con un compito (revisione metà fase 7). */
import type { Map as MlMap, Marker } from "maplibre-gl";
import type { Route } from "@/domain/route";
import { ESRI_IMAGERY, applyGesso, token, tokenPx } from "./gesso";
import { layoutSigns, type PlacedInput } from "./layout";
import type { Sign } from "./markers/registry";
import { signHtml, signKind } from "./signs";
import type { MapLib } from "./useMaplibre";

/** Fondo gesso + satellite (nascosto o visibile secondo `satellite`). */
export function addBaseLayers(map: MlMap, satellite: boolean): void {
  applyGesso(map);
  map.addSource("satellite", {
    type: "raster",
    tiles: [ESRI_IMAGERY],
    tileSize: 256,
    attribution: "Satellite © Esri",
  });
  const firstSymbol = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
  map.addLayer(
    {
      id: "satellite",
      type: "raster",
      source: "satellite",
      layout: { visibility: satellite ? "visible" : "none" },
    },
    firstSymbol,
  );
}

export function setSatellite(map: MlMap | null, on: boolean): void {
  if (map?.getLayer("satellite"))
    map.setLayoutProperty("satellite", "visibility", on ? "visible" : "none");
}

const lineFeatures = (route: Route, kind: "walk" | "transit") => ({
  type: "FeatureCollection" as const,
  features: route.legs.flatMap((l) =>
    l.kind === kind && l.geometry
      ? [
          {
            type: "Feature" as const,
            properties: {},
            geometry: {
              type: "LineString" as const,
              coordinates: l.geometry.map(([lat, lon]) => [lon, lat]),
            },
          },
        ]
      : [],
  ),
});

/** Percorso: mezzi spessi, tratti a piedi sottili (forma oltre al colore, M5), bordo Grafite. */
export function addRouteLayers(map: MlMap, route: Route): void {
  const color = token("--map-route-color", "#E2531B");
  const casing = token("--map-route-casing", "#1C2125");
  const edge = 2 * tokenPx("--map-route-casing-width", 2);
  const round = { "line-cap": "round" as const, "line-join": "round" as const };
  for (const kind of ["transit", "walk"] as const) {
    const width = tokenPx(`--map-route-${kind}-width`, kind === "walk" ? 4 : 10);
    map.addSource(kind, { type: "geojson", data: lineFeatures(route, kind) });
    map.addLayer({
      id: `${kind}-casing`,
      type: "line",
      source: kind,
      layout: round,
      paint: { "line-color": casing, "line-width": width + edge },
    });
    map.addLayer({
      id: kind,
      type: "line",
      source: kind,
      layout: round,
      paint: { "line-color": color, "line-width": width },
    });
  }
}

export const routeStops = (route: Route) =>
  route.legs.flatMap((l) => (l.kind === "transit" && l.stops ? l.stops : []));

export function addStops(ml: MapLib, map: MlMap, route: Route): void {
  for (const s of routeStops(route)) {
    const el = document.createElement("div");
    el.className = "map-stop";
    new ml.Marker({ element: el }).setLngLat([s.lon, s.lat]).addTo(map);
  }
}

export interface SignPoint {
  readonly sign: Sign;
  readonly lat: number;
  readonly lon: number;
}

/**
 * Segnali senza sovrapposizioni: ridisposti a ogni fine zoom. Restituisce la funzione che li toglie.
 * I segnali sono decorativi (aria-hidden): l'equivalente accessibile è il testo accanto alla mappa.
 */
export function placeSigns(
  ml: MapLib,
  map: MlMap,
  points: readonly SignPoint[],
  blockers: readonly { lat: number; lon: number }[] = [],
): () => void {
  const size = tokenPx("--sign-size", 32);
  const gap = tokenPx("--map-sign-gap", 12);
  const stopRadius = tokenPx("--map-stop-size", 18) / 2;
  let markers: Marker[] = [];
  const draw = () => {
    for (const m of markers) m.remove();
    const inputs: PlacedInput<number>[] = points.map((p, i) => {
      const px = map.project([p.lon, p.lat]);
      return { key: i, kind: signKind(p.sign), priority: p.sign.priority, x: px.x, y: px.y };
    });
    const blocked = blockers.map((b) => map.project([b.lon, b.lat]));
    markers = layoutSigns(inputs, size, gap, blocked, stopRadius).map((g) => {
      const p = points[g.keys[0]!]!;
      const el = document.createElement("div");
      el.className = g.dx || g.dy ? "map-sign map-sign--fanned" : "map-sign";
      el.style.zIndex = String(p.sign.priority);
      el.style.setProperty("--fan-dx", `${-g.dx}px`);
      el.style.setProperty("--fan-dy", `${-g.dy}px`);
      el.innerHTML = signHtml(p.sign, size, g.count);
      return new ml.Marker({ element: el, offset: [g.dx, g.dy] })
        .setLngLat([p.lon, p.lat])
        .addTo(map);
    });
  };
  draw();
  map.on("zoomend", draw);
  return () => {
    map.off("zoomend", draw);
    for (const m of markers) m.remove();
  };
}
