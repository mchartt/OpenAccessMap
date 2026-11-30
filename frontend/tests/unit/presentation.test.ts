import { describe, expect, it } from "vitest";
import { distanceAlongM, haversineM } from "@/domain/geo";
import { describeLegs, totalMinutes } from "@/features/result/legs";
import { signFor } from "@/features/map/markers/registry";
import { parseRoute } from "@/domain/route";
import { fixture } from "./fixtures";

describe("geo", () => {
  it("haversine ~111 km per grado di latitudine", () => {
    expect(Math.round(haversineM({ lat: 45, lon: 9 }, { lat: 46, lon: 9 }) / 1000)).toBe(111);
  });
  it("distanza lungo la linea fino al punto più vicino", () => {
    const line: [number, number][] = [
      [45, 9],
      [45.001, 9],
      [45.002, 9],
    ];
    expect(distanceAlongM(line, { lat: 45.0015, lon: 9.0001 })).toBeGreaterThan(160);
    expect(distanceAlongM(line, { lat: 45.0015, lon: 9.0001 })).toBeLessThan(175);
    expect(distanceAlongM(line, { lat: 44.99, lon: 9 })).toBe(0);
  });
});

describe("tappe dell'esempio 5 reale", () => {
  const r = parseRoute(fixture("example-5").body);
  if (!r.ok) throw new Error("fixture");
  const rows = describeLegs(r.value);
  it("partenza, mezzi, discesa, arrivo", () => {
    expect(rows.map((x) => x.kind)).toEqual(["walk", "transit", "walk", "end"]);
    expect(rows[0]!.title).toBe("Partenza, in carrozzina");
    expect(rows[1]!.title).toBe("Sali a C.so Magenta Via Nirone");
    expect(rows[1]!.badge).toEqual({ mode: "TRAM", label: "Tram 16" });
    expect(rows[1]!.meta).toContain("Accessibilità della fermata non disponibile");
    expect(rows[2]!.title).toBe("Scendi a V.le Molise");
    expect(rows[3]!.title).toBe("Arrivo");
    expect(rows[3]!.time).toBe(r.value.legs.at(-1)!.endTime);
  });
  it("elementi in ordine lungo il tratto, con distanza", () => {
    const d = rows[0]!.elements.map((e) => e.distanceM);
    expect([...d].sort((a, b) => a - b)).toEqual(d);
  });
  it("tratto senza elementi lo dice", () => {
    const last = rows[2]!;
    if (last.elements.length === 0) expect(last.meta).toContain("Nessun ostacolo segnalato");
  });
  it("durata totale dagli orari, anche a cavallo della mezzanotte", () => {
    expect(totalMinutes("23:50", "00:20")).toBe(30);
    expect(totalMinutes("21:24", "22:22")).toBe(58);
  });
});

describe("registro dei segnali (Factory Method)", () => {
  it.each([
    ["obstacle", "Bordo Marciapiede", "c-obstacle", "p-curb"],
    ["facilitator", "Bordo marciapiede", "c-facilitator", "p-ramp"],
    ["facilitator", "Attraversamento pedonale", "c-facilitator", "p-crossing-sound"],
    ["obstacle", "Attraversamento pedonale", "c-obstacle", "p-crossing-silent"],
    ["facilitator", "Ascensore", "c-facilitator", "p-elevator"],
    ["service", "Panchina", "c-service", "p-bench"],
    ["service", "Fontana", "c-service", "p-water"],
    ["service", "Bar", "c-service", "p-cafe"],
    ["service", "Bagno", "c-service", "p-wc"],
  ] as const)("%s %s → %s %s", (kind, name, container, pict) => {
    expect(signFor(kind, name)).toMatchObject({ container, pictogram: pict });
  });
  it("categoria sconosciuta: forma del tipo, nessun pittogramma inventato", () => {
    expect(signFor("service", "Novità")).toMatchObject({ container: "c-service", pictogram: null });
  });
});
