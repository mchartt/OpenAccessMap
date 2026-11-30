/**
 * Disposizione dei segnali sulla mappa senza sovrapposizioni (critica di metà fase 7, M2).
 * Funzione pura sulle posizioni in pixel: testabile senza MapLibre. Algoritmo goloso per priorità:
 *  - un segnale UGUALE a uno già posato e vicino al suo punto si fonde (conteggio, es. 3 panchine);
 *  - altrimenti si prova il punto reale, poi posizioni attorno (sopra, lati, sotto, a distanza
 *    crescente) e si prende la prima libera; il punto reale resta marcato da un pallino.
 */
export interface PlacedInput<K> {
  readonly key: K;
  /** Segnali con lo stesso `kind` si fondono. */
  readonly kind: string;
  readonly priority: number;
  readonly x: number;
  readonly y: number;
}
export interface Placed<K> {
  readonly keys: readonly K[];
  readonly kind: string;
  readonly count: number;
  /** Punto reale (pixel) del primo elemento. */
  readonly x: number;
  readonly y: number;
  /** Spostamento del disegno rispetto al punto reale (0, 0 = sul punto). */
  readonly dx: number;
  readonly dy: number;
}

/** Direzioni provate in ordine: sopra prima (non copre il percorso sotto il punto). */
const DIRS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, -1],
  [-1, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [-1, 1],
  [0, 1],
];
const RINGS = 3;

/** Pre: size > 0, gap ≥ 0. Post: ogni ingresso compare in esattamente un `Placed`;
 *  due `Placed` non si sovrappongono se esiste una posizione libera entro RINGS passi. */
export function layoutSigns<K>(
  items: readonly PlacedInput<K>[],
  size: number,
  gap: number,
  /** Punti già occupati sulla mappa (fermate): nessun segnale ci si posa sopra. */
  blocked: readonly { x: number; y: number }[] = [],
  blockRadius = 0,
): Placed<K>[] {
  const reach = size + gap;
  const placed: { keys: K[]; kind: string; x: number; y: number; dx: number; dy: number }[] = [];
  const clearOfBlocked = (cx: number, cy: number) =>
    blocked.every(
      (b) => Math.max(Math.abs(b.x - cx), Math.abs(b.y - cy)) >= size / 2 + blockRadius,
    );
  const free = (cx: number, cy: number) =>
    clearOfBlocked(cx, cy) &&
    placed.every((p) => Math.max(Math.abs(p.x + p.dx - cx), Math.abs(p.y + p.dy - cy)) >= reach);
  const byPriority = [...items].sort((a, b) => b.priority - a.priority);
  for (const it of byPriority) {
    const twin = placed.find(
      (p) => p.kind === it.kind && Math.hypot(p.x - it.x, p.y - it.y) < reach,
    );
    if (twin) {
      twin.keys.push(it.key);
      continue;
    }
    let off: readonly [number, number] = [0, 0];
    if (!free(it.x, it.y)) {
      search: for (let r = 1; r <= RINGS; r++)
        for (const [ux, uy] of DIRS) {
          const c = [ux * reach * r, uy * reach * r] as const;
          if (free(it.x + c[0], it.y + c[1])) {
            off = c;
            break search;
          }
        }
    }
    placed.push({ keys: [it.key], kind: it.kind, x: it.x, y: it.y, dx: off[0], dy: off[1] });
  }
  return placed.map((p) => ({ ...p, count: p.keys.length }));
}
