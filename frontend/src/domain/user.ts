import { z } from "zod";

export const userSchema = z.object({ id: z.number().int(), username: z.string() });
export type User = z.infer<typeof userSchema>;

export const favouriteSchema = z.object({
  id: z.number().int(),
  label: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});
export type Favourite = z.infer<typeof favouriteSchema>;

/** Tipi di difficoltà del backend (`ProblemiMobilità`), finiscono in `mobility_problem`. */
export const MOBILITY_PROBLEMS = ["Motoria", "Visiva", "Uditiva", "Multiple", "Altre"] as const;
export type MobilityProblem = (typeof MOBILITY_PROBLEMS)[number];

export interface Credentials {
  readonly username: string;
  readonly password: string;
}
export interface SignUpData extends Credentials {
  readonly email: string;
  readonly mobilityProblem?: MobilityProblem;
}
