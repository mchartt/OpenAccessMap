import { describe, expect, it } from "vitest";
import { parseSpeedKmh, SPEED_MAX, SPEED_MIN, stepSpeed } from "@/domain/speed";
import { makePlace, isInArea, type Area } from "@/domain/place";
import { makeRouteRequest } from "@/domain/routeRequest";
import { formatDuration, formatStopName, utcToRomeTime } from "@/domain/format";
import { toBackendError, ERROR_CODES } from "@/domain/errors";

describe("SpeedKmh (0,5 ≤ v ≤ 10, multiplo di 0,5)", () => {
  it.each([0.5, 1, 5, 9.5, 10])("accetta %s", (v) => expect(parseSpeedKmh(v).ok).toBe(true));
  it.each([0, 0.4, 10.5, 2.3, Number.NaN, -1])("rifiuta %s", (v) =>
    expect(parseSpeedKmh(v).ok).toBe(false),
  );
  it("passo da tastiera ai limiti", () => {
    expect(stepSpeed(SPEED_MIN, -1)).toBe(SPEED_MIN);
    expect(stepSpeed(SPEED_MAX, +1)).toBe(SPEED_MAX);
    expect(stepSpeed(5, +1)).toBe(5.5);
    expect(stepSpeed(5, -1)).toBe(4.5);
  });
});

const MILANO: Area = { south: 45.38, west: 9.04, north: 45.54, east: 9.28 };

describe("Place", () => {
  it("valida le coordinate ai bordi", () => {
    expect(makePlace({ label: "a", lat: 90, lon: 180, source: "search" }).ok).toBe(true);
    expect(makePlace({ label: "a", lat: -90.0001, lon: 0, source: "search" }).ok).toBe(false);
    expect(makePlace({ label: "a", lat: 0, lon: 180.1, source: "search" }).ok).toBe(false);
    expect(makePlace({ label: " ", lat: 45, lon: 9, source: "search" }).ok).toBe(false);
  });
  it("area di servizio: dentro, sul bordo, fuori", () => {
    expect(isInArea({ lat: 45.4642, lon: 9.19 }, MILANO)).toBe(true);
    expect(isInArea({ lat: 45.38, lon: 9.04 }, MILANO)).toBe(true);
    expect(isInArea({ lat: 41.9, lon: 12.49 }, MILANO)).toBe(false);
  });
});

describe("RouteRequest", () => {
  const p = (lat: number, lon: number, label = "x") => {
    const r = makePlace({ label, lat, lon, source: "search" });
    if (!r.ok) throw new Error("place");
    return r.value;
  };
  const profile = { wheelchair: true, publicTransport: true, speedKmh: 5 };
  it("partenza ≠ arrivo", () => {
    const r = makeRouteRequest({ from: p(45.46, 9.19), to: p(45.46, 9.19), profile }, MILANO, []);
    expect(r).toEqual({ ok: false, error: "same_place" });
  });
  it("fuori area", () => {
    const r = makeRouteRequest({ from: p(41.9, 12.49), to: p(45.46, 9.19), profile }, MILANO, []);
    expect(r).toEqual({ ok: false, error: "from_out_of_area" });
  });
  it("etichetta di salvataggio duplicata o vuota", () => {
    const base = { from: p(45.46, 9.19), to: p(45.47, 9.2), profile };
    expect(makeRouteRequest({ ...base, saveTo: "Casa" }, MILANO, ["casa"])).toEqual({
      ok: false,
      error: "to_label_taken",
    });
    expect(makeRouteRequest({ ...base, saveFrom: "  " }, MILANO, [])).toEqual({
      ok: false,
      error: "from_label_empty",
    });
    expect(makeRouteRequest({ ...base, saveTo: "Lavoro" }, MILANO, ["casa"]).ok).toBe(true);
    expect(makeRouteRequest({ ...base, saveFrom: "Casa", saveTo: " casa" }, MILANO, [])).toEqual({
      ok: false,
      error: "labels_equal",
    });
  });
  it("velocità e luoghi invalidi non producono una richiesta", () => {
    const base = { from: p(45.46, 9.19), to: p(45.47, 9.2) };
    expect(makeRouteRequest({ ...base, profile: { ...profile, speedKmh: 0 } }, MILANO, [])).toEqual(
      { ok: false, error: "speed_invalid" },
    );
    expect(
      makeRouteRequest({ ...base, from: { ...base.from, label: " " }, profile }, MILANO, []),
    ).toEqual({ ok: false, error: "from_invalid" });
  });
  it("valori limite dell'area: sul bordo dentro, appena fuori no", () => {
    const edge = makeRouteRequest(
      { from: p(MILANO.south, MILANO.west), to: p(45.47, 9.2), profile },
      MILANO,
      [],
    );
    expect(edge.ok).toBe(true);
    const out = makeRouteRequest(
      { from: p(45.47, 9.2), to: p(MILANO.north + 1e-5, 9.2), profile },
      MILANO,
      [],
    );
    expect(out).toEqual({ ok: false, error: "to_out_of_area" });
  });
  it("etichette ripulite dagli spazi nella richiesta validata", () => {
    const r = makeRouteRequest(
      { from: p(45.46, 9.19), to: p(45.47, 9.2), profile, saveTo: "  Duomo " },
      MILANO,
      [],
    );
    expect(r.ok && r.value.saveTo).toBe("Duomo");
  });
});

describe("formati", () => {
  it.each([
    [0, "meno di 1 min"],
    [59, "1 min"],
    [898, "15 min"],
    [3600, "1 h"],
    [4680, "1 h 18 min"],
  ])("durata %s s → %s", (s, out) => expect(formatDuration(s)).toBe(out));
  it("nomi fermate in maiuscola iniziale, sigle intatte", () => {
    expect(formatStopName("p.za tirana via lorenteggio")).toBe("P.za Tirana Via Lorenteggio");
    expect(formatStopName("CENTRALE FS")).toBe("Centrale FS");
  });
  it("ora UTC → ora di Milano (ora solare e legale)", () => {
    expect(utcToRomeTime("2026-11-30T20:31:49+00:00")).toBe("21:31");
    expect(utcToRomeTime("2026-07-01T10:00:00+00:00")).toBe("12:00");
  });
});

describe("BackendError: elenco chiuso", () => {
  it("codice noto resta, sconosciuto diventa unknown", () => {
    expect(toBackendError({ code: "no_walk_route", retryable: false }).code).toBe("no_walk_route");
    expect(toBackendError({ code: "boh", retryable: false })).toEqual({
      code: "unknown",
      retryable: true,
    });
    expect(ERROR_CODES).toContain("session_expired");
  });
});
