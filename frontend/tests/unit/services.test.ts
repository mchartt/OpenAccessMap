import { describe, expect, it, vi } from "vitest";
import { createBridgeServices } from "@/services/adapters/bridge";
import { createFacade } from "@/services";
import { memoryStore } from "@/services/adapters/local/storage";
import { fetchReturning, fixture } from "./fixtures";
import type { RouteRequest } from "@/domain/routeRequest";

const REQ: RouteRequest = {
  from: { label: "Via Baracca", lat: 45.4667204, lon: 9.1653304, source: "search" },
  to: { label: "Ortomercato", lat: 45.453304, lon: 9.2305929, source: "search" },
  profile: { wheelchair: true, publicTransport: true, speedKmh: 5 },
  saveTo: "Ortomercato",
};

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
    const { saveTo: _drop, ...rest } = REQ;
    await s.routes.plan({
      ...rest,
      from: { label: "Casa", lat: 45.46, lon: 9.19, source: "favourite", favouriteId: 7 },
      profile: { wheelchair: false, publicTransport: false, speedKmh: 3.5 },
    });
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
    const memento = memoryStore<RouteRequest>();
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
});
