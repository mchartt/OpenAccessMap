import { z } from "zod";
import { err, ok, type Result } from "./result";

/** Schema = invariante di rappresentazione del percorso; `parseRoute` = funzione di astrazione. */
const coord = z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]);
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);

const stop = z.object({
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  role: z.enum(["board", "alight"]),
  // Stato per stazione non osservabile oggi (bug n. 6): mai "verificato".
  status: z.literal("unavailable"),
});

const legBase = {
  from: z.string(),
  to: z.string(),
  startTime: hhmm,
  endTime: hhmm,
  durationS: z.number().int().nonnegative().nullable(),
  distanceM: z.number().int().nonnegative().nullable(),
  geometry: z.array(coord).min(2).optional(),
};
const walkLeg = z.object({ kind: z.literal("walk"), ...legBase });
const transitLeg = z.object({
  kind: z.literal("transit"),
  ...legBase,
  mode: z.string().min(1),
  line: z.string().min(1),
  stops: z.array(stop).length(2).optional(),
});
const leg = z.discriminatedUnion("kind", [walkLeg, transitLeg]);

const element = z.object({
  id: z.string(),
  kind: z.enum(["obstacle", "facilitator", "service"]),
  name: z.string(),
  description: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  legIndex: z.number().int().nonnegative(),
  obstacleFor: z.array(z.string()),
  facilitatorFor: z.array(z.string()),
  serviceFor: z.array(z.string()),
});

const point = z.object({ lat: z.number(), lon: z.number() });
const query = z.object({
  from: point,
  to: point,
  wheelchair: z.boolean(),
  publicTransport: z.boolean(),
  speedKmh: z.number().min(0).max(10),
  requestedAtUtc: z.string(),
});

export const routeSchema = z
  .object({
    schema: z.literal(1),
    legs: z.array(leg).min(1),
    elements: z.array(element),
    query,
    degraded: z.boolean(),
    warnings: z.array(z.string()),
    classicHtml: z.string(),
    exampleId: z.number().int().min(1).max(6).optional(),
  })
  .superRefine((r, ctx) => {
    if (r.degraded) return;
    r.legs.forEach((l, i) => {
      if (!l.geometry)
        ctx.addIssue({ code: "custom", message: `tappa ${i} senza geometria`, path: ["legs", i] });
      if (l.kind === "transit" && !l.stops)
        ctx.addIssue({ code: "custom", message: `tappa ${i} senza fermate`, path: ["legs", i] });
    });
    r.elements.forEach((e, i) => {
      if (r.legs[e.legIndex]?.kind !== "walk")
        ctx.addIssue({
          code: "custom",
          message: `elemento ${i} fuori da un tratto a piedi`,
          path: ["elements", i],
        });
    });
  });

export type Route = z.infer<typeof routeSchema>;
export type Leg = Route["legs"][number];
export type WalkLeg = Extract<Leg, { kind: "walk" }>;
export type TransitLeg = Extract<Leg, { kind: "transit" }>;
export type MapElement = Route["elements"][number];
export type ElementKind = MapElement["kind"];

export function parseRoute(json: unknown): Result<Route, "invalid_route"> {
  const r = routeSchema.safeParse(json);
  return r.success ? ok(r.data) : err("invalid_route");
}
