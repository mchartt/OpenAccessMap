import { describe, expect, it } from "vitest";
import { shortLabel } from "@/features/planner/label";
import { errorView } from "@/features/planner/errors";
import { ERROR_CODES } from "@/domain/errors";
import { initialForm, plannerReducer, validate, type PlannerForm } from "@/features/planner/state";
import { SERVICE_AREA } from "@/content/serviceArea";
import type { Place } from "@/domain/place";

const P = (label: string, lat = 45.47, lon = 9.2): Place => ({ label, lat, lon, source: "search" });

describe("etichette brevi degli indirizzi (Nominatim)", () => {
  it.each([
    [
      "32, Piazza Leonardo da Vinci, Città Studi, Municipio 3, Milano, Rodano, Milano, Lombardia, 20133, Italia",
      "Piazza Leonardo da Vinci 32, Milano",
    ],
    [
      "Piazza del Duomo, Duomo, Municipio 1, Milano, Lombardia, 20122, Italia",
      "Piazza del Duomo, Milano",
    ],
    [
      "Stazione Centrale, Piazza Duca d'Aosta, Milano, Lombardia, Italia",
      "Stazione Centrale, Piazza Duca d'Aosta, Milano",
    ],
    ["Via Roma, Pistoia, Toscana, Italia", "Via Roma, Pistoia"],
    [
      "L'Angolo della Cicala, 32, Piazza Leonardo da Vinci, La Vergine, Lo Sperone, Pistoia, Toscana, 51100, Italia",
      "L'Angolo della Cicala, Piazza Leonardo da Vinci 32, La Vergine",
    ],
    ["Milano", "Milano"],
  ])("%s → %s", (full, short) => expect(shortLabel(full)).toBe(short));
});

describe("messaggi d'errore (ux §8)", () => {
  it("ogni codice ha un messaggio umano, senza nomi di servizi interni né inglese", () => {
    for (const code of ERROR_CODES) {
      const v = errorView({ code, retryable: true });
      expect(v.message.length).toBeGreaterThan(10);
      expect(v.message).not.toMatch(/\b(OTP|ORS|Nominatim|error|Ops)\b/);
    }
  });
  it("sessione scaduta → Accedi; servizio a piedi mal configurato → Esempi", () => {
    expect(errorView({ code: "session_expired", retryable: false }).actions).toContain("signin");
    expect(errorView({ code: "walk_service_config", retryable: false }).actions).toContain(
      "examples",
    );
    expect(errorView({ code: "no_transit_route", retryable: false }).actions).toContain("edit");
    expect(errorView({ code: "cancelled", retryable: true }).message).toBe(
      "Calcolo annullato. I dati sono ancora nel modulo.",
    );
  });
});

describe("stato del modulo di Pianifica", () => {
  const filled = (): PlannerForm => {
    let f = initialForm(null, null);
    f = plannerReducer(f, { type: "choose", side: "from", place: P("Via A", 45.46, 9.19) });
    f = plannerReducer(f, { type: "choose", side: "to", place: P("Via B", 45.47, 9.2) });
    return f;
  };
  it("senza partenza o arrivo dice cosa manca, in ordine", () => {
    const f = initialForm(null, null);
    expect(validate(f, SERVICE_AREA, [])).toMatchObject({ ok: false, missing: "from" });
    const g = plannerReducer(f, { type: "choose", side: "from", place: P("Via A") });
    expect(validate(g, SERVICE_AREA, [])).toMatchObject({ ok: false, missing: "to" });
  });
  it("modulo completo → richiesta valida", () => {
    expect(validate(filled(), SERVICE_AREA, []).ok).toBe(true);
  });
  it("salva come preferito: nome obbligatorio e non duplicato (maiuscole comprese)", () => {
    let f = plannerReducer(filled(), { type: "save", side: "to", on: true });
    expect(validate(f, SERVICE_AREA, [])).toMatchObject({
      ok: false,
      field: { to: "label_empty" },
    });
    f = plannerReducer(f, { type: "saveName", side: "to", name: "casa" });
    expect(validate(f, SERVICE_AREA, ["Casa"])).toMatchObject({
      ok: false,
      field: { to: "label_taken" },
    });
    f = plannerReducer(f, { type: "saveName", side: "to", name: "Duomo" });
    expect(validate(f, SERVICE_AREA, ["Casa"]).ok).toBe(true);
  });
  it("un preferito come punto toglie la casella di salvataggio", () => {
    let f = plannerReducer(filled(), { type: "save", side: "from", on: true });
    f = plannerReducer(f, {
      type: "choose",
      side: "from",
      place: { label: "Casa", lat: 45.46, lon: 9.18, source: "favourite", favouriteId: 3 },
    });
    expect(f.from.save).toBe(false);
  });
  it("velocità: passi da 0,5, fermi ai limiti", () => {
    let f = initialForm(null, null);
    f = plannerReducer(f, { type: "speed", value: 10.2 });
    expect(f.profile.speedKmh).toBe(10);
    f = plannerReducer(f, { type: "speed", value: 0 });
    expect(f.profile.speedKmh).toBe(0.5);
    f = plannerReducer(f, { type: "speed", value: 3.3 });
    expect(f.profile.speedKmh).toBe(3.5);
  });
  it("ripristino dal memento (dopo errore, annullamento o nuovo accesso)", () => {
    const memento = {
      from: P("Via A", 45.46, 9.19),
      to: P("Via B", 45.47, 9.2),
      profile: { wheelchair: false, publicTransport: false, speedKmh: 3.5 },
      saveTo: "Ufficio",
    };
    const f = initialForm(memento, null);
    expect(f.from.place?.label).toBe("Via A");
    expect(f.to).toMatchObject({ save: true, saveName: "Ufficio" });
    expect(f.profile).toEqual(memento.profile);
  });
  it("preferito salvato nonostante l'errore: la casella si toglie", () => {
    let f = plannerReducer(filled(), { type: "save", side: "to", on: true });
    f = plannerReducer(f, { type: "saveName", side: "to", name: "Duomo" });
    f = plannerReducer(f, { type: "favouritesSaved", labels: ["duomo"] });
    expect(f.to.save).toBe(false);
    expect(f.savedNotice).toEqual(["Duomo"]);
  });
  it("area di servizio dai dati del backend", () => {
    expect(SERVICE_AREA.south).toBeLessThan(SERVICE_AREA.north);
    expect(SERVICE_AREA.west).toBeLessThan(SERVICE_AREA.east);
  });
});

describe("combobox degli indirizzi", () => {
  it("le frecce saltano le opzioni fuori area e girano in tondo", async () => {
    const { nextActive } = await import("@/features/planner/combobox");
    const places = [P("a"), P("b", 41.9, 12.5), P("c")];
    const ok = (p: Place) => p.lat > 45;
    expect(nextActive(places, 0, 1, ok)).toBe(2);
    expect(nextActive(places, 2, 1, ok)).toBe(0);
    expect(nextActive(places, 0, -1, ok)).toBe(2);
    expect(nextActive([P("x", 41, 12)], -1, 1, ok)).toBe(-1);
  });
  it("testi di stato per ogni esito", async () => {
    const { statusText } = await import("@/features/planner/combobox");
    const ok = (p: Place) => p.lat > 45;
    expect(statusText({ s: "results", places: [] }, ok)).toMatch(/^Nessun indirizzo/);
    expect(statusText({ s: "results", places: [P("x", 41, 12)] }, ok)).toMatch(/fuori dall'area/);
    expect(statusText({ s: "results", places: [P("a"), P("b")] }, ok)).toBe("2 indirizzi trovati");
    expect(statusText({ s: "error" }, ok)).toBe("Ricerca non disponibile, riprova tra poco");
  });
});

describe("tasti del combobox", () => {
  it.each([
    ["ArrowDown", true, 0, "next"],
    ["ArrowDown", false, -1, null],
    ["Enter", true, 2, "choose"],
    ["Enter", true, -1, "search"],
    ["Enter", false, -1, "search"],
    ["Escape", true, 0, "close"],
    ["Escape", false, 0, null],
    ["a", true, 0, null],
  ])("%s (aperto %s, attiva %s) → %s", async (key, open, active, out) => {
    const { keyToAction } = await import("@/features/planner/combobox");
    expect(keyToAction(key as string, open as boolean, active as number)).toBe(out);
  });
});
