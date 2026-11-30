/** Logica della ricerca indirizzo: richieste distanziate ≥ 1 s, annullabili, ultima vince. */
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { isInArea, type Area, type Place } from "@/domain/place";
import type { BackendError } from "@/domain/errors";
import type { Result } from "@/domain/result";
import { GEOCODE_MIN_CHARS } from "@/services";
import { shortLabel } from "./label";
import { keyToAction, nextActive, statusText, type Search } from "./combobox";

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

  /** La distanza di 1 s tra richieste la garantisce la facciata per tutta la pagina. */
  async function run() {
    if (tooShort || busy || d.readOnly) return;
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setState({ s: "loading" }); // subito: un secondo Invio non parte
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
    const action = keyToAction(e.key, open, active);
    if (!action) return;
    e.preventDefault();
    if (action === "next" || action === "prev")
      setActive(nextActive(places, active, action === "next" ? 1 : -1, selectable));
    else if (action === "choose") choose(active);
    else if (action === "search") void run();
    else setState({ s: "idle" });
  }

  function change(v: string) {
    setText(v);
    ctrl.current?.abort(); // i risultati del testo vecchio non arrivano più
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
