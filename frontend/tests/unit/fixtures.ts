import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Risposte REALI del ponte registrate da ops/record_fixtures.py (ADR-006). */
export interface Fixture {
  recordedAt: string;
  note: string;
  status: number;
  body: unknown;
}
export function fixture(name: string): Fixture {
  const path = fileURLToPath(new URL(`../fixtures/${name}.json`, import.meta.url));
  return JSON.parse(readFileSync(path, "utf8")) as Fixture;
}

/** fetch finto che restituisce una fixture reale e registra la richiesta. */
export function fetchReturning(f: Fixture) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const impl = async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    return new Response(JSON.stringify(f.body), {
      status: f.status,
      headers: { "Content-Type": "application/json" },
    });
  };
  return { impl: impl as typeof fetch, calls };
}
