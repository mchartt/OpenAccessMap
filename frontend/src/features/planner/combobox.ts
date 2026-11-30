/** Regole pure del combobox degli indirizzi (testabili senza browser). */
import type { Place } from "@/domain/place";
import { PLANNER_TEXT as T } from "@/content/planner";

export type Search =
  { s: "idle" } | { s: "loading" } | { s: "results"; places: Place[] } | { s: "error" };

/** Prossima opzione SCEGLIBILE nella direzione data, ciclica; -1 se nessuna. */
export function nextActive(
  places: readonly Place[],
  active: number,
  delta: 1 | -1,
  selectable: (p: Place) => boolean,
): number {
  const n = places.length;
  for (let k = 1; k <= n; k++) {
    const i = (((active + delta * k) % n) + n) % n;
    if (selectable(places[i]!)) return i;
  }
  return -1;
}

/** Testo della regione di stato (annunciato dal lettore di schermo). */
export function statusText(state: Search, selectable: (p: Place) => boolean): string {
  switch (state.s) {
    case "idle":
      return "";
    case "loading":
      return T.searching;
    case "error":
      return T.searchFailed;
    case "results":
      if (state.places.length === 0) return T.noResults;
      return state.places.some(selectable) ? T.found(state.places.length) : T.allOutOfArea;
  }
}
