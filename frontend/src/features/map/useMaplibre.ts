/**
 * Ciclo di vita di una mappa MapLibre condiviso da Risultato e anteprima di Pianifica (ADR-004).
 * - senza WebGL, o se lo stile non carica PRIMA di `load`, segnala `failed` (il chiamante ripiega);
 * - errori dopo `load` (una tessera persa) si registrano e la mappa resta;
 * - la mappa si ricrea quando cambia `deps` e si distrugge allo smontaggio.
 */
import { useEffect, useRef, useState, type DependencyList, type RefObject } from "react";
import type { Map as MlMap } from "maplibre-gl";
import { OPENFREEMAP_STYLE } from "./gesso";
import "maplibre-gl/dist/maplibre-gl.css";
// Il worker di MapLibre 6 è un modulo separato: Vite lo impacchetta con le sue dipendenze.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

export type MapLib = typeof import("maplibre-gl");
export type MapStatus = "loading" | "ready" | "failed";
export type Bounds = [number, number, number, number];

export const reducedMotion = (): boolean =>
  document.documentElement.dataset.motion === "reduce" ||
  (document.documentElement.dataset.motion !== "full" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches);

export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export interface MapOptions {
  /** Inquadratura iniziale; senza, Milano intera. */
  bounds?: Bounds | null;
  padding: number;
  interactive?: boolean;
  /** Chiamata una volta a stile caricato: aggiunge strati e segnali. */
  onLoad: (ml: MapLib, map: MlMap) => void;
}

/** Se lo stile non arriva entro questo tempo (nessun errore, nessun load) si ripiega. */
const LOAD_TIMEOUT_MS = 15_000;
const MILANO: Bounds = [9.111, 45.436, 9.255, 45.508];

export function useMaplibre(
  box: RefObject<HTMLDivElement | null>,
  opts: MapOptions,
  deps: DependencyList,
): { status: MapStatus; map: RefObject<MlMap | null> } {
  const [status, setStatus] = useState<MapStatus>("loading");
  const map = useRef<MlMap | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  useEffect(() => {
    if (!box.current) return;
    if (!webglAvailable()) {
      setStatus("failed");
      return;
    }
    setStatus("loading");
    let disposed = false;
    let loaded = false;
    import("maplibre-gl")
      .then((mod) => {
        const ml = ((mod as unknown as { default?: MapLib }).default ?? mod) as MapLib;
        if (disposed || !box.current) return;
        ml.setWorkerUrl(new URL(workerUrl, location.href).href);
        const o = optsRef.current;
        const m = new ml.Map({
          container: box.current,
          style: OPENFREEMAP_STYLE,
          bounds: o.bounds ?? MILANO,
          fitBoundsOptions: { padding: o.padding },
          attributionControl: { compact: false },
          interactive: o.interactive ?? true,
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
        });
        map.current = m;
        const giveUp = setTimeout(
          () => !loaded && !disposed && setStatus("failed"),
          LOAD_TIMEOUT_MS,
        );
        m.once("remove", () => clearTimeout(giveUp));
        if (o.interactive ?? true)
          m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        m.on("error", (e) => {
          if (!loaded) {
            setStatus("failed");
            return;
          }
          console.warn("[mappa] errore dopo il caricamento", e.error?.message);
        });
        // Il riquadro cambia misura (barra del browser su telefono, caratteri caricati, layout):
        // si ridimensiona la tela e, finché la persona non ha mosso la mappa, si reinquadra.
        let userMoved = false;
        const mark = (e: { originalEvent?: unknown }) => {
          if (e.originalEvent) userMoved = true;
        };
        m.on("dragstart", mark);
        m.on("zoomstart", mark);
        const ro = new ResizeObserver(() => {
          m.resize();
          const b = optsRef.current.bounds;
          if (loaded && b && !userMoved)
            m.fitBounds(b, { padding: optsRef.current.padding, animate: false });
        });
        ro.observe(box.current);
        m.once("remove", () => ro.disconnect());
        m.on("load", () => {
          loaded = true;
          if (disposed) return;
          m.resize(); // prima dell'inquadratura: il riquadro può aver cambiato misura
          optsRef.current.onLoad(ml, m);
          setStatus("ready");
        });
      })
      .catch(() => !disposed && setStatus("failed"));
    return () => {
      disposed = true;
      map.current?.remove();
      map.current = null;
    };
    // dipendenze scelte dal chiamante (es. [route]): le opzioni si leggono da optsRef
  }, deps);

  return { status, map };
}
