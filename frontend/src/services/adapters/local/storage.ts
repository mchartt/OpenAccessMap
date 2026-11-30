import type { z } from "zod";
import type { LocalStore } from "../../ports";

/** Archivio in memoria (test, e ripiego se il browser blocca lo storage). */
export function memoryStore<T>(initial: T | null = null): LocalStore<T> {
  let v = initial;
  return { get: () => v, set: (x) => void (v = x), clear: () => void (v = null) };
}

/** Archivio del browser validato da uno schema: un dato corrotto o vecchio vale "assente". */
export function browserStore<T>(
  key: string,
  schema: z.ZodType<T>,
  storage: () => Storage = () => window.localStorage,
): LocalStore<T> {
  const s = (() => {
    try {
      return storage();
    } catch {
      return null;
    }
  })();
  if (!s) return memoryStore<T>();
  return {
    get() {
      try {
        const raw = s.getItem(key);
        if (raw === null) return null;
        const p = schema.safeParse(JSON.parse(raw));
        return p.success ? p.data : null;
      } catch {
        return null;
      }
    },
    set(v) {
      try {
        s.setItem(key, JSON.stringify(v));
      } catch {
        /* quota o archivio bloccato: si perde solo una comodità */
      }
    },
    clear() {
      try {
        s.removeItem(key);
      } catch {
        /* idem */
      }
    },
  };
}
