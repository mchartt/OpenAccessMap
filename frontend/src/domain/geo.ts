import type { LatLon } from "./place";

const R = 6_371_000;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineM(a: LatLon, b: LatLon): number {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distanza in metri dall'inizio della linea al punto della linea più vicino a `p` (proiezione locale). */
export function distanceAlongM(line: readonly (readonly [number, number])[], p: LatLon): number {
  if (line.length < 2) return 0;
  const k = Math.cos(rad(p.lat));
  let best = Number.POSITIVE_INFINITY;
  let bestAlong = 0;
  let walked = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [aLat, aLon] = line[i]!;
    const [bLat, bLon] = line[i + 1]!;
    const ax = aLon * k,
      ay = aLat,
      bx = bLon * k,
      by = bLat,
      px = p.lon * k,
      py = p.lat;
    const dx = bx - ax,
      dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    const qx = ax + t * dx,
      qy = ay + t * dy;
    const d2 = (px - qx) ** 2 + (py - qy) ** 2;
    const seg = haversineM({ lat: aLat, lon: aLon }, { lat: bLat, lon: bLon });
    if (d2 < best) {
      best = d2;
      bestAlong = walked + t * seg;
    }
    walked += seg;
  }
  return bestAlong;
}

/** Riquadro [ovest, sud, est, nord] di più linee [lat, lon]. */
export function bounds(
  lines: readonly (readonly (readonly [number, number])[])[],
): [number, number, number, number] | null {
  let w = 180,
    s = 90,
    e = -180,
    n = -90,
    any = false;
  for (const l of lines)
    for (const [lat, lon] of l) {
      any = true;
      w = Math.min(w, lon);
      e = Math.max(e, lon);
      s = Math.min(s, lat);
      n = Math.max(n, lat);
    }
  return any ? [w, s, e, n] : null;
}
