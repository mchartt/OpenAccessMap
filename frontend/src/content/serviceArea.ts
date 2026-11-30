/** Confine dell'area di servizio ("fuori area", M2), generato da `ops/service_area.py` dai dati
 *  del backend. Validato in build: un file malformato ferma la compilazione. */
import { z } from "zod";
import type { Area } from "@/domain/place";
import raw from "./service-area.json";

const areaSchema = z
  .object({ south: z.number(), north: z.number(), west: z.number(), east: z.number() })
  .refine((a) => a.south < a.north && a.west < a.east, "riquadro vuoto");

export const SERVICE_AREA: Area = areaSchema.parse(raw.area);
