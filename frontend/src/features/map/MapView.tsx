/**
 * Mappa 2D del risultato (MapLibre, ADR-004). Percorso: tratti a piedi sottili e mezzi spessi
 * (forma oltre al colore, M5), entrambi con bordo Grafite; segnali dal registro.
 * Ripieghi: senza WebGL o con risposta degradata → mappa del backend (`classicHtml`).
 * I segnali sulla mappa sono decorativi: l'equivalente accessibile è la Linea del percorso.
 */
import { useEffect, useRef, useState } from "react";
import type { Map as MlMap } from "maplibre-gl";
import type { Route } from "@/domain/route";
import { bounds } from "@/domain/geo";
import { END_SIGN, START_SIGN, signFor, type Sign } from "./markers/registry";
import { applyGesso, ESRI_IMAGERY, OPENFREEMAP_STYLE, token } from "./gesso";
import { RESULT_TEXT as T } from "@/content/result";
import "maplibre-gl/dist/maplibre-gl.css";
// Il worker di MapLibre 6 è un modulo separato: Vite lo impacchetta con le sue dipendenze.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

type Base = "street" | "satellite";

const reducedMotion = () =>
  document.documentElement.dataset.motion === "reduce" ||
  (document.documentElement.dataset.motion !== "full" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches);

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function signHtml(sign: Sign, size: number): string {
  const obstacle = sign.container === "c-obstacle";
  const inner = sign.pictogram
    ? `<svg x="${obstacle ? 13 : 10}" y="${obstacle ? 18 : 10}" width="${obstacle ? 22 : 28}" height="${obstacle ? 22 : 28}" viewBox="0 0 24 24" style="color:${obstacle ? "var(--sign-obstacle-pictogram)" : "var(--sign-pictogram)"}"><use href="#${sign.pictogram}"/></svg>`
    : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#${sign.container}"/>${inner}</svg>`;
}

const lineFeatures = (route: Route, kind: "walk" | "transit") => ({
  type: "FeatureCollection" as const,
  features: route.legs
    .filter((l) => l.kind === kind && l.geometry)
    .map((l) => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: l.geometry!.map(([lat, lon]) => [lon, lat]),
      },
    })),
});

export function MapView({ route, label }: { route: Route; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const [base, setBase] = useState<Base>("street");
  const [fallback, setFallback] = useState(route.degraded);

  useEffect(() => {
    if (route.degraded || !box.current) return;
    if (!webglAvailable()) {
      setFallback(true);
      return;
    }
    let cancelled = false;
    void import("maplibre-gl")
      .then((mod) => {
        const ml = (mod as unknown as { default?: typeof mod }).default ?? mod;
        if (cancelled || !box.current) return;
        ml.setWorkerUrl(new URL(workerUrl, location.href).href);
        const b = bounds(route.legs.flatMap((l) => (l.geometry ? [l.geometry] : [])));
        const map = new ml.Map({
          container: box.current,
          style: OPENFREEMAP_STYLE,
          ...(b
            ? { bounds: b as [number, number, number, number], fitBoundsOptions: { padding: 48 } }
            : {}),
          attributionControl: { compact: false },
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
        });
        mapRef.current = map;
        map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        map.on("error", () => undefined);
        map.on("load", () => {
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
              layout: { visibility: "none" },
            },
            firstSymbol,
          );
          const route_ = token("--map-route-color", "#E2531B");
          const casing = token("--map-route-casing", "#1C2125");
          map.addSource("walk", { type: "geojson", data: lineFeatures(route, "walk") });
          map.addSource("transit", { type: "geojson", data: lineFeatures(route, "transit") });
          const round = { "line-cap": "round" as const, "line-join": "round" as const };
          map.addLayer({
            id: "transit-casing",
            type: "line",
            source: "transit",
            layout: round,
            paint: { "line-color": casing, "line-width": 14 },
          });
          map.addLayer({
            id: "transit",
            type: "line",
            source: "transit",
            layout: round,
            paint: { "line-color": route_, "line-width": 10 },
          });
          map.addLayer({
            id: "walk-casing",
            type: "line",
            source: "walk",
            layout: round,
            paint: { "line-color": casing, "line-width": 8 },
          });
          map.addLayer({
            id: "walk",
            type: "line",
            source: "walk",
            layout: round,
            paint: { "line-color": route_, "line-width": 4 },
          });

          const add = (sign: Sign, lon: number, lat: number, size: number) => {
            const el = document.createElement("div");
            el.className = "map-sign";
            el.style.zIndex = String(sign.priority);
            el.innerHTML = signHtml(sign, size);
            new ml.Marker({ element: el }).setLngLat([lon, lat]).addTo(map);
          };
          for (const leg of route.legs)
            if (leg.kind === "transit" && leg.stops)
              for (const s of leg.stops) {
                const el = document.createElement("div");
                el.className = "map-stop";
                new ml.Marker({ element: el }).setLngLat([s.lon, s.lat]).addTo(map);
              }
          for (const e of route.elements) add(signFor(e.kind, e.name), e.lon, e.lat, 32);
          const first = route.legs[0]?.geometry?.[0];
          const lastGeom = route.legs.at(-1)?.geometry;
          const last = lastGeom?.[lastGeom.length - 1];
          if (first) add(START_SIGN, first[1], first[0], 32);
          if (last) add(END_SIGN, last[1], last[0], 32);
          map.resize();
          if (b)
            map.fitBounds(b as [number, number, number, number], {
              padding: 56,
              animate: !reducedMotion(),
            });
        });
      })
      .catch(() => setFallback(true));
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [route]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer("satellite")) return;
    map.setLayoutProperty("satellite", "visibility", base === "satellite" ? "visible" : "none");
  }, [base]);

  if (fallback)
    return (
      <div className="map-col">
        <div className="notice" role="note">
          <p>{T.degraded}</p>
        </div>
        <iframe
          className="map map-classic"
          title={label}
          srcDoc={route.classicHtml}
          sandbox="allow-scripts allow-popups"
          loading="lazy"
        />
      </div>
    );

  return (
    <div className="map-col">
      <div className="map-tools">
        <div className="seg" role="group" aria-label={T.viewGroup}>
          <button type="button" aria-pressed={base === "street"} onClick={() => setBase("street")}>
            {T.street}
          </button>
          <button
            type="button"
            aria-pressed={base === "satellite"}
            onClick={() => setBase("satellite")}
          >
            {T.satellite}
          </button>
        </div>
      </div>
      <div ref={box} className="map map-live" role="region" aria-label={label} />
    </div>
  );
}
