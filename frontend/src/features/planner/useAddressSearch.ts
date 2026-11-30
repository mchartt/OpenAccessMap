/** Logica della ricerca indirizzo: richieste distanziate ≥ 1 s, annullabili, ultima vince. */
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { isInArea, type Area, type Place } from "@/domain/place";
import type { BackendError } from "@/domain/errors";
import type { Result } from "@/domain/result";
import { GEOCODE_MIN_CHARS, GEOCODE_MIN_GAP_MS } from "@/services";
import { shortLabel } from "./label";
import { nextActive, statusText, type Search } from "./combobox";

export interface SearchDeps {
  value: Place | null;
  onSelect: (p: Place | null) => void;
  search: (text: string, signal: AbortSignal) => Promise<Result<Place[], BackendError>>;
  area: Area;
  readOnly: boolean;
  input: RefObject<HTMLInputElement | null>;
}

export function useAddressSearch(d: SearchDeps) {
  const [text, setText] = useState(d.value ? shortLabel(d.value.label) : "");
  const [state, setState] = useState<Search>({ s: "idle" });
  const [active, setActive] = useState(-1);
  const [editing, setEditing] = useState(d.value === null);
  const last = useRef(0);
  const ctrl = useRef<AbortController | null>(null);

  // Un valore arrivato da fuori (preferito, ripristino del modulo) chiude la ricerca.
  useEffect(() => {
    if (!d.value) return;
    setEditing(false);
    setText(shortLabel(d.value.label));
    setState({ s: "idle" });
  }, [d.value]);
  useEffect(() => () => ctrl.current?.abort(), []);

  const selectable = (pl: Place) => isInArea(pl, d.area);
  const places = state.s === "results" ? state.places : [];
  const tooShort = text.trim().length < GEOCODE_MIN_CHARS;
  const busy = state.s === "loading";
  const open = places.length > 0;

  async function run() {
    if (tooShort || busy || d.readOnly) return;
    const wait = last.current + GEOCODE_MIN_GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    last.current = Date.now();
    setState({ s: "loading" });
    setActive(-1);
    const r = await d.search(text, c.signal);
    if (ctrl.current !== c) return;
    if (!r.ok) return setState(r.error.code === "cancelled" ? { s: "idle" } : { s: "error" });
    setState({ s: "results", places: r.value });
    setActive(r.value.findIndex(selectable));
  }

  function choose(i: number) {
    const pl = places[i];
    if (!pl || !selectable(pl)) return;
    d.onSelect(pl);
    setText(shortLabel(pl.label));
    setState({ s: "idle" });
    setEditing(false);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    const arrow = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (arrow) {
      e.preventDefault();
      if (open) setActive(nextActive(places, active, arrow, selectable));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0) choose(active);
      else void run();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setState({ s: "idle" });
    }
  }

  function change(v: string) {
    setText(v);
    if (state.s !== "idle") setState({ s: "idle" });
  }

  function reopen() {
    setEditing(true);
    d.onSelect(null);
    queueMicrotask(() => d.input.current?.focus());
  }

  return {
    text,
    state,
    active,
    editing,
    places,
    open,
    tooShort,
    busy,
    selectable,
    status: statusText(state, selectable),
    run,
    choose,
    onKey,
    change,
    reopen,
  };
}
