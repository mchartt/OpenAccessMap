import { z } from "zod";

/** I 6 percorsi dimostrativi del backend (`/debug-route?path_id=1..6`). I nomi descrivono partenza,
 *  arrivo e parametri, MAI l'esito: OTP calcola sull'ora corrente (`docs/memoria/esempi-reali.md`). */
const exampleSchema = z.object({
  id: z.number().int().min(1).max(6),
  name: z.string().min(3),
  publicTransport: z.boolean(),
  speedKmh: z.number(),
});
export type ExampleInfo = z.infer<typeof exampleSchema>;

export const EXAMPLES: readonly ExampleInfo[] = z
  .array(exampleSchema)
  .length(6)
  .parse([
    { id: 1, name: "Da Centrale a Lima", publicTransport: true, speedKmh: 5 },
    { id: 2, name: "Da Centrale a Lima, passo lento", publicTransport: true, speedKmh: 1 },
    { id: 3, name: "Breve tragitto tra Duomo e Cordusio", publicTransport: false, speedKmh: 5 },
    { id: 4, name: "Da Brera e Cairoli al Duomo", publicTransport: true, speedKmh: 5 },
    { id: 5, name: "Da piazzale Baracca all'Ortomercato", publicTransport: true, speedKmh: 5 },
    { id: 6, name: "Da piazzale Baracca all'Ortomercato", publicTransport: false, speedKmh: 5 },
  ]);

export const EXAMPLES_TEXT = {
  title: "Esempi reali, senza account",
  intro:
    "Tutti in sedia a rotelle. Il risultato si calcola quando lo apri, sull'ora di adesso: può cambiare da un giorno all'altro.",
  params: (e: ExampleInfo) =>
    `${e.publicTransport ? "mezzi ammessi" : "senza mezzi"}, ${String(e.speedKmh).replace(".", ",")} km/h`,
} as const;
