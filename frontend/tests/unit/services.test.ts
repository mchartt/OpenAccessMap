import { describe, expect, it, vi } from "vitest";
import { createBridgeServices } from "@/services/adapters/bridge";
import { createFacade } from "@/services";
import { memoryStore } from "@/services/adapters/local/storage";
import { fetchReturning, fixture } from "./fixtures";
import { browserStore, memoryStore as mem } from "@/services/adapters/local/storage";
import {
  makeRouteRequest,
  routeDraftSchema,
  type RouteDraft,
  type RouteRequest,
} from "@/domain/routeRequest";
import type { Area } from "@/domain/place";

const AREA: Area = { south: 45.436, west: 9.111, north: 45.508, east: 9.255 };
function valid(d: RouteDraft): RouteRequest {
  const r = makeRouteRequest(d, AREA, []);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}
const DRAFT: RouteDraft = {
  from: { label: "Via Baracca", lat: 45.4667204, lon: 9.1653304, source: "search" },
  to: { label: "Ortomercato", lat: 45.453304, lon: 9.2305929, source: "search" },
  profile: { wheelchair: true, publicTransport: true, speedKmh: 5 },
  saveTo: "Ortomercato",
};
const REQ = valid(DRAFT);

describe("adattatori del ponte (stesso contratto delle porte)", () => {
  it("POST form-encoded con X-OAM-Client e campi del contratto del backend", async () => {
    const f = fetchReturning(fixture("example-5"));
    const s = createBridgeServices(f.impl);
    const r = await s.routes.plan(REQ);
    expect(r.ok).toBe(true);
    const { url, init } = f.calls[0]!;
    expect(url).toBe("/api/v1/route");
    expect(new Headers(init!.headers).get("X-OAM-Client")).toBe("1");
    const body = init!.body as URLSearchParams;
    expect(body).toBeInstanceOf(URLSearchParams);
    expect(Object.fromEntries(body)).toEqual({
      from_mode: "manual",
      from_lat: "45.4667204",
      from_lon: "9.1653304",
      to_mode: "manual",
      to_lat: "45.453304",
      to_lon: "9.2305929",
      wheelchair: "on",
      speed: "5",
      save_to: "on",
      to_label: "Ortomercato",
    });
  });

  it("solo a piedi e preferito: on_foot e *_favourite", async () => {
    const f = fetchReturning(fixture("example-3"));
    const s = createBridgeServices(f.impl);
    const { saveTo: _drop, ...rest } = DRAFT;
    await s.routes.plan(
      valid({
        ...rest,
        from: { label: "Casa", lat: 45.46, lon: 9.19, source: "favourite", favouriteId: 7 },
        profile: { wheelchair: false, publicTransport: false, speedKmh: 3.5 },
      }),
    );
    const body = Object.fromEntries(f.calls[0]!.init!.body as URLSearchParams);
    expect(body).toMatchObject({
      from_mode: "favourite",
      from_favourite: "7",
      on_foot: "on",
      speed: "3.5",
    });
    expect(body).not.toHaveProperty("wheelchair");
    expect(body).not.toHaveProperty("from_lat");
  });

  it.each([
    ["route-session-expired", "session_expired"],
    ["route-from-missing", "from_missing"],
    ["example-not-found", "example_not_found"],
    ["signup-username-taken", "username_taken"],
    ["login-invalid", "invalid_credentials"],
  ])("errore reale %s → %s", async (name, code) => {
    const s = createBridgeServices(fetchReturning(fixture(name)).impl);
    const r = await s.routes.plan(REQ);
    expect(r).toMatchObject({ ok: false, error: { code } });
  });

  it("rete assente → network, ritentabile", async () => {
    const s = createBridgeServices((async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch);
    expect(await s.examples.open(1)).toEqual({
      ok: false,
      error: { code: "network", retryable: true },
    });
  });

  it("annullamento → cancelled", async () => {
    const ctrl = new AbortController();
    const s = createBridgeServices(
      ((_u: unknown, init?: RequestInit) =>
        new Promise((_res, rej) =>
          init!.signal!.addEventListener("abort", () => rej(new DOMException("x", "AbortError"))),
        )) as typeof fetch,
    );
    const p = s.routes.plan(REQ, ctrl.signal);
    ctrl.abort();
    expect(await p).toMatchObject({ ok: false, error: { code: "cancelled" } });
  });

  it("annullamento durante la lettura del corpo → cancelled, non unknown", async () => {
    const ctrl = new AbortController();
    const s = createBridgeServices((async () => {
      const body = new ReadableStream({
        start(c) {
          c.enqueue(new TextEncoder().encode('{"legs": ['));
          ctrl.abort();
          c.error(new DOMException("x", "AbortError"));
        },
      });
      return new Response(body, { status: 200 });
    }) as typeof fetch);
    expect(await s.examples.open(1, ctrl.signal)).toMatchObject({
      ok: false,
      error: { code: "cancelled" },
    });
  });

  it("geocoder scarta le righe non valide (coordinate fuori scala, etichetta vuota)", async () => {
    const body = [
      { label: "", lat: 45.4, lon: 9.1 },
      { label: "Via X", lat: 145, lon: 9.1 },
      { label: "Via Y", lat: 45.4, lon: 9.1 },
    ];
    const s = createBridgeServices(
      (async () => new Response(JSON.stringify(body), { status: 200 })) as typeof fetch,
    );
    const r = await s.geocoder.search("via");
    expect(r.ok && r.value.map((p) => p.label)).toEqual(["Via Y"]);
  });

  it("geocoder: max 5 risultati validi", async () => {
    const body = Array.from({ length: 7 }, (_, i) => ({
      label: `Via ${i}`,
      lat: 45.4 + i / 100,
      lon: 9.1,
    }));
    const s = createBridgeServices(
      (async () => new Response(JSON.stringify(body), { status: 200 })) as typeof fetch,
    );
    const r = await s.geocoder.search("via roma");
    expect(r.ok && r.value.length).toBe(5);
    expect(r.ok && r.value[0]!.source).toBe("search");
  });

  it("favourites e signup reali", async () => {
    const s = createBridgeServices(fetchReturning(fixture("favourites-empty")).impl);
    expect(await s.favourites.list()).toEqual({ ok: true, value: [] });
    const a = createBridgeServices(fetchReturning(fixture("signup-created")).impl);
    const r = await a.auth.signUp({
      username: "utente",
      email: "u@example.org",
      password: "Fixture-1234",
    });
    expect(r.ok && r.value.username).toBe("utente");
  });
});

describe("facciata", () => {
  it("planRoute salva il memento prima e rilegge i preferiti dopo un errore", async () => {
    const memento = memoryStore<RouteDraft>();
    const services = createBridgeServices(fetchReturning(fixture("route-from-missing")).impl);
    const list = vi.spyOn(services.favourites, "list");
    const facade = createFacade({ ...services, memento });
    const r = await facade.planRoute(REQ);
    expect(r.ok).toBe(false);
    expect(memento.get()).toEqual(REQ);
    expect(list).toHaveBeenCalledOnce();
  });

  it("searchPlaces: testo < 3 caratteri non chiama il servizio; ritenta 2 volte gli errori", async () => {
    let n = 0;
    const services = createBridgeServices((async () => {
      n++;
      return new Response(JSON.stringify({ error: "x" }), { status: 500 });
    }) as typeof fetch);
    const facade = createFacade({ ...services, memento: memoryStore(), retryDelayMs: 0 });
    expect(await facade.searchPlaces("vi")).toMatchObject({
      ok: false,
      error: { code: "geocode_failed" },
    });
    expect(n).toBe(0);
    expect(await facade.searchPlaces("via roma")).toMatchObject({
      ok: false,
      error: { code: "geocode_failed" },
    });
    expect(n).toBe(3);
  });

  it("searchPlaces: un annullamento durante l'attesa tra i tentativi non aspetta", async () => {
    const services = createBridgeServices(
      (async () => new Response("{}", { status: 500 })) as typeof fetch,
    );
    const facade = createFacade({ ...services, memento: memoryStore(), retryDelayMs: 60_000 });
    const ctrl = new AbortController();
    const p = facade.searchPlaces("via roma", ctrl.signal);
    setTimeout(() => ctrl.abort(), 10);
    const t0 = Date.now();
    expect(await p).toMatchObject({ ok: false, error: { code: "cancelled" } });
    expect(Date.now() - t0).toBeLessThan(1000);
  });

  it("preferiti riletti: vince il calcolo più recente", async () => {
    let call = 0;
    const services = createBridgeServices(fetchReturning(fixture("route-from-missing")).impl);
    services.favourites.list = async () => {
      call++;
      const mine = call;
      await new Promise((r) => setTimeout(r, mine === 1 ? 30 : 0));
      return { ok: true, value: [{ id: mine, label: `F${mine}`, lat: 45.46, lon: 9.19 }] };
    };
    const facade = createFacade({ ...services, memento: memoryStore() });
    await Promise.all([facade.planRoute(REQ), facade.planRoute(REQ)]);
    expect(facade.favouritesAfterPlan()?.[0]?.label).toBe("F2");
  });
});

describe("memento del modulo (sessionStorage)", () => {
  function fakeStorage(): Storage {
    const m = new Map<string, string>();
    return {
      get length() {
        return m.size;
      },
      clear: () => m.clear(),
      getItem: (k) => m.get(k) ?? null,
      key: (i) => [...m.keys()][i] ?? null,
      removeItem: (k) => void m.delete(k),
      setItem: (k, v) => void m.set(k, v),
    };
  }
  it("sopravvive a un nuovo archivio sulla stessa sessione", () => {
    const st = fakeStorage();
    browserStore("k", routeDraftSchema, () => st).set(DRAFT);
    expect(browserStore("k", routeDraftSchema, () => st).get()).toEqual(DRAFT);
  });
  it("un dato corrotto o di forma vecchia vale assente", () => {
    const st = fakeStorage();
    st.setItem("k", "{non json");
    expect(browserStore("k", routeDraftSchema, () => st).get()).toBeNull();
    st.setItem("k", JSON.stringify({ from: 1 }));
    expect(browserStore("k", routeDraftSchema, () => st).get()).toBeNull();
  });
  it("archivio bloccato: ripiego in memoria", () => {
    const s = browserStore("k", routeDraftSchema, () => {
      throw new Error("SecurityError");
    });
    s.set(DRAFT);
    expect(s.get()).toEqual(DRAFT);
    expect(mem<number>(1).get()).toBe(1);
  });
});

describe("geocoder: una richiesta al secondo per tutta la pagina (revisione inc. 4-5, M1)", () => {
  it("due ricerche contemporanee (Partenza e Arrivo) partono a distanza ≥ 1 s", async () => {
    vi.useFakeTimers();
    try {
      const at: number[] = [];
      const services = createBridgeServices((async () => {
        at.push(Date.now());
        return new Response("[]", { status: 200 });
      }) as typeof fetch);
      const facade = createFacade({ ...services, memento: memoryStore() });
      const a = facade.searchPlaces("via roma");
      const b = facade.searchPlaces("via milano");
      await vi.advanceTimersByTimeAsync(2500);
      await Promise.all([a, b]);
      expect(at).toHaveLength(2);
      expect(at[1]! - at[0]!).toBeGreaterThanOrEqual(1000);
    } finally {
      vi.useRealTimers();
    }
  });
  it("una ricerca annullata mentre aspetta il suo turno non parte", async () => {
    vi.useFakeTimers();
    try {
      let n = 0;
      const services = createBridgeServices((async () => {
        n++;
        return new Response("[]", { status: 200 });
      }) as typeof fetch);
      const facade = createFacade({ ...services, memento: memoryStore() });
      await facade.searchPlaces("via roma");
      const ctrl = new AbortController();
      const p = facade.searchPlaces("via milano", ctrl.signal);
      ctrl.abort();
      await vi.advanceTimersByTimeAsync(1500);
      expect(await p).toMatchObject({ ok: false, error: { code: "cancelled" } });
      expect(n).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
  it("signOut svuota il memento del modulo (computer condiviso)", async () => {
    const memento = memoryStore<RouteDraft>(DRAFT);
    const services = createBridgeServices((async () => new Response(null, { status: 204 })) as typeof fetch);
    const facade = createFacade({ ...services, memento });
    expect((await facade.signOut()).ok).toBe(true);
    expect(memento.get()).toBeNull();
  });
});
