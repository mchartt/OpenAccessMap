/**
 * Mappa 2D del risultato (MapLibre, ADR-004). Percorso: tratti a piedi sottili e mezzi spessi
 * (forma oltre al colore, M5), entrambi con bordo Grafite; segnali dal registro, senza
 * sovrapposizioni. Ripieghi: senza WebGL, stile non caricato o risposta degradata → mappa del
 * backend (`classicHtml`). I segnali sono decorativi: l'equivalente accessibile è la Linea del percorso.
 * Il componente sceglie solo tra ripiego e mappa viva; la mappa viva si ricrea a ogni nuovo `route`.
 */
import { useEffect, useRef, useState } from "react";
import type { Route } from "@/domain/route";
import { bounds } from "@/domain/geo";
import { END_SIGN, START_SIGN, signFor } from "./markers/registry";
import { tokenPx } from "./gesso";
import {
  addBaseLayers,
  addRouteLayers,
  addStops,
  placeSigns,
  routeStops,
  setSatellite,
  type SignPoint,
} from "./layers";
import { reducedMotion, useMaplibre, type Bounds } from "./useMaplibre";
import { RESULT_TEXT as T } from "@/content/result";

type Base = "street" | "satellite";

function signPoints(route: Route): SignPoint[] {
  const pts: SignPoint[] = route.elements.map((e) => ({
    sign: signFor(e.kind, e.name),
    lat: e.lat,
    lon: e.lon,
  }));
  const first = route.legs[0]?.geometry?.[0];
  const lastGeom = route.legs.at(-1)?.geometry;
  const last = lastGeom?.[lastGeom.length - 1];
  if (first) pts.push({ sign: START_SIGN, lat: first[0], lon: first[1] });
  if (last) pts.push({ sign: END_SIGN, lat: last[0], lon: last[1] });
  return pts;
}

function LiveMap({ route, label, onFail }: { route: Route; label: string; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [base, setBase] = useState<Base>("street");
  const baseRef = useRef(base);
  baseRef.current = base;
  const b = bounds(route.legs.flatMap((l) => (l.geometry ? [l.geometry] : []))) as Bounds | null;
  const padding = tokenPx("--map-fit-padding", 56);
  const { status, map } = useMaplibre(
    box,
    {
      bounds: b,
      padding,
      onLoad(ml, m) {
        addBaseLayers(m, baseRef.current === "satellite");
        addRouteLayers(m, route);
        addStops(ml, m, route);
        if (b) m.fitBounds(b, { padding, animate: !reducedMotion() });
        placeSigns(ml, m, signPoints(route), routeStops(route));
      },
    },
    [route],
  );
  useEffect(() => {
    if (status === "failed") onFail();
  }, [status, onFail]);

  const choose = (v: Base) => {
    setBase(v);
    setSatellite(map.current, v === "satellite");
  };
  return (
    <div className="map-col">
      <div className="map-tools">
        <div className="seg" role="group" aria-label={T.viewGroup}>
          <button type="button" aria-pressed={base === "street"} onClick={() => choose("street")}>
            {T.street}
          </button>
          <button
            type="button"
            aria-pressed={base === "satellite"}
            onClick={() => choose("satellite")}
          >
            {T.satellite}
          </button>
        </div>
      </div>
      <div
        ref={box}
        className="map map-live"
        role="region"
        aria-label={label}
        aria-busy={status === "loading"}
      />
    </div>
  );
}

function ClassicMap({ route, label }: { route: Route; label: string }) {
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
}

export function MapView({ route, label }: { route: Route; label: string }) {
  // Il guasto della mappa viva vale per QUESTO percorso: un nuovo route riparte dalla mappa viva.
  const [failedFor, setFailedFor] = useState<Route | null>(null);
  if (route.degraded || failedFor === route) return <ClassicMap route={route} label={label} />;
  return <LiveMap route={route} label={label} onFail={() => setFailedFor(route)} />;
}
