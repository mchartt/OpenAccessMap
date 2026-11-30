import type { SpeedKmh } from "./speed";

/** Come si muove la persona. `publicTransport` = negazione di `on_foot` del backend. */
export interface TravelProfile {
  readonly wheelchair: boolean;
  readonly publicTransport: boolean;
  readonly speedKmh: SpeedKmh | number;
}
export const DEFAULT_PROFILE: TravelProfile = {
  wheelchair: true,
  publicTransport: true,
  speedKmh: 5,
};
