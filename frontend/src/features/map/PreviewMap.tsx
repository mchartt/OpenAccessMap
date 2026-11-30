/**
 * Anteprima di partenza e arrivo prima del calcolo (M14, ux §7.4). La mappa è facoltativa: gli
 * indirizzi sono sempre scritti accanto (legenda in testo). Cambio d'inquadratura istantaneo con
 * movimento ridotto. Si crea una volta; i punti si aggiornano senza ricreare la mappa.
 */
import { useEffect, useRef } from "react";
import type { Marker } from "maplibre-gl";
import type { Place } from "@/domain/place";
import { END_SIGN, START_SIGN } from "./markers/registry";
import { addBaseLayers } from "./layers";
import { signHtml } from "./signs";
import { tokenPx } from "./gesso";
import { reducedMotion, useMaplibre, type Bounds, type MapLib } from "./useMaplibre";
import { PLANNER_TEXT as T } from "@/content/planner";
import { shortLabel } from "@/features/planner/label";

function boundsOf(points: Place[]): Bounds | null {
  if (points.length === 0) return null;
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  const pad = points.length === 1 ? 0.004 : 0; // un punto solo: un quartiere attorno
  return [
    Math.min(...lons) - pad,
    Math.min(...lats) - pad,
    Math.max(...lons) + pad,
    Math.max(...lats) + pad,
  ];
}

export function PreviewMap({ from, to }: { from: Place | null; to: Place | null }) {
  const box = useRef<HTMLDivElement>(null);
  const ml = useRef<MapLib | null>(null);
  const markers = useRef<Marker[]>([]);
  const points = [from, to].filter((p): p is Place => p !== null);
  const b = boundsOf(points);
  const padding = tokenPx("--map-fit-padding", 56);
  const { status, map } = useMaplibre(
    box,
    {
      bounds: b,
      padding,
      interactive: false,
      onLoad(lib, m) {
        ml.current = lib;
        addBaseLayers(m, false);
      },
    },
    [],
  );

  useEffect(() => {
    const m = map.current;
    const lib = ml.current;
    if (status !== "ready" || !m || !lib) return;
    for (const mk of markers.current) mk.remove();
    const size = tokenPx("--sign-size", 32);
    markers.current = (
      [
        [from, START_SIGN],
        [to, END_SIGN],
      ] as const
    ).flatMap(([pl, sign]) => {
      if (!pl) return [];
      const el = document.createElement("div");
      el.className = "map-sign";
      el.innerHTML = signHtml(sign, size);
      return [new lib.Marker({ element: el }).setLngLat([pl.lon, pl.lat]).addTo(m)];
    });
    if (b) m.fitBounds(b, { padding, animate: !reducedMotion(), maxZoom: 16 });
    // `b` e `padding` derivano da from/to e dai token: non servono come dipendenze
  }, [status, from, to]);

  return (
    <section className="preview" aria-labelledby="preview-title">
      <h2 id="preview-title">{T.previewTitle}</h2>
      {points.length === 0 ? (
        <p className="preview-note">{T.previewEmpty}</p>
      ) : (
        <ul className="preview-legend">
          {from && <li>{T.legend("P", T.sideLabel.from, shortLabel(from.label))}</li>}
          {to && <li>{T.legend("A", T.sideLabel.to, shortLabel(to.label))}</li>}
        </ul>
      )}
      {status === "failed" ? (
        <p className="notice notice-info">{T.previewFailed}</p>
      ) : (
        <div
          ref={box}
          className="map map-preview"
          role="group"
          aria-label={T.previewLabel}
          aria-busy={status === "loading"}
        />
      )}
    </section>
  );
}
