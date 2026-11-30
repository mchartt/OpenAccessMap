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
    expect(rows[3]!.title).toMatch(/^Arrivo/);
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

describe("elementi raggruppati (critica metà fase 7, M3) e formati", () => {
  const el = (id: string, name = "Panchina") => ({
    id,
    kind: "service" as const,
    name,
    description: "Panchina per sedersi.",
    lat: 45.46,
    lon: 9.19,
    legIndex: 0,
  });
  it("uguali e vicini si fondono; diversi o lontani no", async () => {
    const { groupElements, GROUP_WITHIN_M } = await import("@/features/result/legs");
    const g = groupElements([
      { element: el("a"), distanceM: 590 },
      { element: el("b"), distanceM: 600 },
      { element: el("c"), distanceM: 590 + GROUP_WITHIN_M },
      { element: el("d"), distanceM: 591 + GROUP_WITHIN_M * 2 },
      { element: el("e", "Fontana"), distanceM: 800 },
    ] as never);
    expect(g.map((x) => [x.count, x.distanceM, x.lastDistanceM])).toEqual([
      [3, 590, 690],
      [1, 791, 791],
      [1, 800, 800],
    ]);
  });
  it("distanze senza a capo e intervalli", async () => {
    const { formatDistance, formatDistanceRange, sentenceCase } = await import("@/domain/format");
    expect(formatDistance(410)).toBe("410 m");
    expect(formatDistanceRange(590, 640)).toBe("590–640 m");
    expect(formatDistanceRange(950, 1040)).toBe("950 m–1,0 km");
    expect(formatDistanceRange(500, 500)).toBe("500 m");
    expect(sentenceCase("Bordo Marciapiede")).toBe("Bordo marciapiede");
  });
});

describe("disposizione dei segnali sulla mappa (M2)", () => {
  it("uguali vicini → uno con conteggio; diversi vicini → ventaglio; lontani → al loro posto", async () => {
    const { layoutSigns } = await import("@/features/map/layout");
    const out = layoutSigns(
      [
        { key: 1, kind: "bench", priority: 2, x: 100, y: 100 },
        { key: 2, kind: "bench", priority: 2, x: 110, y: 100 },
        { key: 3, kind: "curb", priority: 4, x: 105, y: 102 },
        { key: 4, kind: "bench", priority: 2, x: 400, y: 400 },
      ],
      32,
      4,
    );
    expect(out).toHaveLength(3);
    const bench = out.find((p) => p.kind === "bench" && p.count === 2)!;
    const curb = out.find((p) => p.kind === "curb")!;
    expect(bench.keys).toEqual([1, 2]);
    expect(curb).toMatchObject({ dx: 0, dy: 0 }); // priorità più alta: resta sul suo punto
    const gapX = Math.abs(bench.x + bench.dx - (curb.x + curb.dx));
    const gapY = Math.abs(bench.y + bench.dy - (curb.y + curb.dy));
    expect(Math.max(gapX, gapY)).toBeGreaterThanOrEqual(36);
    expect(out.find((p) => p.keys.includes(4))).toMatchObject({ dx: 0, dy: 0, count: 1 });
    expect(out.flatMap((p) => p.keys).sort()).toEqual([1, 2, 3, 4]);
  });
  it("cinque segnali diversi sullo stesso punto: nessuna sovrapposizione", async () => {
    const { layoutSigns } = await import("@/features/map/layout");
    const out = layoutSigns(
      ["a", "b", "c", "d", "e"].map((k, i) => ({ key: i, kind: k, priority: 1, x: 0, y: 0 })),
      32,
      4,
    );
    for (const p of out)
      for (const q of out)
        if (p !== q)
          expect(Math.max(Math.abs(p.dx - q.dx), Math.abs(p.dy - q.dy))).toBeGreaterThanOrEqual(36);
  });
});
