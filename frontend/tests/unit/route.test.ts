import { describe, expect, it } from "vitest";
import { parseRoute } from "@/domain/route";
import { fixture } from "./fixtures";

describe("Route: funzione di astrazione dal JSON del ponte", () => {
  it("esempio 5 reale (mezzi): tappe, elementi, profilo", () => {
    const r = parseRoute(fixture("example-5").body);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const route = r.value;
    expect(route.degraded).toBe(false);
    expect(route.legs.length).toBeGreaterThan(0);
    for (const leg of route.legs) {
      expect(leg.geometry!.length).toBeGreaterThanOrEqual(2);
      if (leg.kind === "transit") {
        expect(leg.stops!.every((s) => s.status === "unavailable")).toBe(true);
      }
    }
    expect(route.query.speedKmh).toBe(5);
    expect(route.exampleId).toBe(5);
    for (const el of route.elements) expect(route.legs[el.legIndex]!.kind).toBe("walk");
  });

  it("esempio 3 reale (solo a piedi)", () => {
    const r = parseRoute(fixture("example-3").body);
    expect(r.ok && r.value.legs.every((l) => l.kind === "walk")).toBe(true);
    expect(r.ok && r.value.query.publicTransport).toBe(false);
  });

  it("rifiuta uno stato illegale: non degradato ma tappa senza geometria", () => {
    const body = structuredClone(fixture("example-5").body) as { legs: { geometry?: unknown }[] };
    delete body.legs[0]!.geometry;
    expect(parseRoute(body).ok).toBe(false);
  });

  it("degradato: geometria ed elementi possono mancare, classicHtml resta", () => {
    const body = structuredClone(fixture("example-5").body) as Record<string, unknown> & {
      legs: Record<string, unknown>[];
    };
    body.degraded = true;
    body.elements = [];
    for (const l of body.legs) {
      delete l.geometry;
      delete l.stops;
    }
    const r = parseRoute(body);
    expect(r.ok).toBe(true);
    expect(r.ok && r.value.classicHtml.length).toBeGreaterThan(0);
  });

  it("schema di versione diversa → errore", () => {
    const body = { ...(fixture("example-5").body as object), schema: 2 };
    expect(parseRoute(body).ok).toBe(false);
  });
});
