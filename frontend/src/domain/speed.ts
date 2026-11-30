import { err, ok, type Result } from "./result";

/** Velocità in km/h. Invariante: 0,5 ≤ v ≤ 10, multiplo di 0,5 (il backend accetta 0-10, 0 non è calcolabile). */
export type SpeedKmh = number & { readonly __brand: "SpeedKmh" };

export const SPEED_MIN = 0.5;
export const SPEED_MAX = 10;
export const SPEED_STEP = 0.5;
export const SPEED_DEFAULT = 5 as SpeedKmh;

export function parseSpeedKmh(v: number): Result<SpeedKmh, "speed_invalid"> {
  if (!Number.isFinite(v) || v < SPEED_MIN || v > SPEED_MAX) return err("speed_invalid");
  if (Math.abs(v / SPEED_STEP - Math.round(v / SPEED_STEP)) > 1e-9) return err("speed_invalid");
  return ok(v as SpeedKmh);
}

/** Passo da tastiera (frecce), fermo ai limiti. */
export function stepSpeed(v: number, direction: 1 | -1): SpeedKmh {
  const next = Math.round((v + direction * SPEED_STEP) / SPEED_STEP) * SPEED_STEP;
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, next)) as SpeedKmh;
}

/** Valore qualunque → velocità valida più vicina (passi da 0,5, fermi ai limiti). */
export function clampSpeed(v: number): SpeedKmh {
  const stepped = Math.round((Number.isFinite(v) ? v : SPEED_MIN) / SPEED_STEP) * SPEED_STEP;
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, stepped)) as SpeedKmh;
}
