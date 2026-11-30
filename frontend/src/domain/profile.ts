import { z } from "zod";
import { parseSpeedKmh, SPEED_DEFAULT, type SpeedKmh } from "./speed";
import { err, ok, type Result } from "./result";

/** Come si muove la persona. `publicTransport` = negazione di `on_foot` del backend. */
export interface TravelProfile {
  readonly wheelchair: boolean;
  readonly publicTransport: boolean;
  readonly speedKmh: SpeedKmh;
}
/** Bozza del profilo (modulo, archivio del dispositivo): la velocità non è ancora validata. */
export interface TravelProfileDraft {
  readonly wheelchair: boolean;
  readonly publicTransport: boolean;
  readonly speedKmh: number;
}
export const travelProfileDraftSchema = z.object({
  wheelchair: z.boolean(),
  publicTransport: z.boolean(),
  speedKmh: z.number(),
});

export const DEFAULT_PROFILE: TravelProfile = {
  wheelchair: true,
  publicTransport: true,
  speedKmh: SPEED_DEFAULT,
};

export function makeProfile(d: TravelProfileDraft): Result<TravelProfile, "speed_invalid"> {
  const s = parseSpeedKmh(d.speedKmh);
  return s.ok ? ok({ ...d, speedKmh: s.value }) : err("speed_invalid");
}
