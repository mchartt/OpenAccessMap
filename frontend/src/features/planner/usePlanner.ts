/** Stato e azioni di Pianifica: modulo (riduttore), calcolo (useRemote), vista modulo/risultato. */
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { Route } from "@/domain/route";
import { travelProfileDraftSchema } from "@/domain/profile";
import type { Favourite } from "@/domain/user";
import { services } from "@/services/client";
import { browserStore } from "@/services/adapters/local/storage";
import { SERVICE_AREA } from "@/content/serviceArea";
import { useRemote } from "@/features/remote/useRemote";
import { initialForm, plannerReducer, validate, type Side } from "./state";

export const PROFILE_KEY = "oam.profile.v1";
const profileStore = () => browserStore(PROFILE_KEY, travelProfileDraftSchema);
const NAME_ERRORS = new Set(["label_empty", "label_taken", "labels_equal"]);

export function usePlanner(
  favourites: readonly Favourite[],
  setFavourites: (f: Favourite[]) => void,
  reloadFavourites: () => Promise<{ ok: boolean; value?: Favourite[] }>,
) {
  const [form, dispatch] = useReducer(plannerReducer, null, () =>
    initialForm(services().lastRequest(), profileStore().get()),
  );
  const [showErrors, setShowErrors] = useState(false);
  // Profilo già scelto in questo dispositivo: «Come ti muovi» parte dal riepilogo (critica M3).
  const [hasProfile] = useState(() => profileStore().get() !== null);
  const [view, setView] = useState<"form" | "result">("form");
  const remote = useRemote<Route>();
  const refs = {
    from: useRef<HTMLInputElement>(null),
    to: useRef<HTMLInputElement>(null),
    fromName: useRef<HTMLInputElement>(null),
    toName: useRef<HTMLInputElement>(null),
  };
  const check = validate(
    form,
    SERVICE_AREA,
    favourites.map((f) => f.label),
  );
  const search = useCallback(
    (text: string, signal: AbortSignal) => services().searchPlaces(text, signal),
    [],
  );

  // Indietro nel browser dal risultato torna al modulo compilato.
  useEffect(() => {
    const onPop = () => setView("form");
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (view === "result") document.getElementById("res-title")?.focus();
  }, [view]);
  useEffect(() => {
    if (remote.state.s === "error") document.getElementById("plan-error")?.focus();
  }, [remote.state]);

  function focusFirstProblem() {
    if (check.ok) return;
    const side = check.missing ?? (Object.keys(check.field ?? {})[0] as Side | undefined);
    if (!side) return;
    const e = check.field?.[side];
    (e && NAME_ERRORS.has(e) ? refs[`${side}Name`] : refs[side]).current?.focus();
  }

  async function calculate() {
    setShowErrors(true);
    if (!check.ok) return focusFirstProblem();
    profileStore().set(form.profile);
    const r = await remote.run((signal) => services().planRoute(check.request, signal));
    if (r.ok) {
      setView("result");
      setShowErrors(false);
      history.pushState({ oam: "result" }, "");
      // I preferiti spuntati ora esistono: tornando al modulo la casella non va riproposta.
      const favs = await reloadFavourites();
      if (favs.ok && favs.value)
        dispatch({ type: "favouritesSaved", labels: favs.value.map((f) => f.label) });
      return;
    }
    const after = services().favouritesAfterPlan();
    if (after) {
      setFavourites(after);
      dispatch({ type: "favouritesSaved", labels: after.map((f) => f.label) });
    }
  }

  function editSearch() {
    setView("form");
    queueMicrotask(() => document.getElementById("plan-title")?.focus());
  }

  const fieldErrors = showErrors && !check.ok ? (check.field ?? {}) : {};
  return {
    form,
    dispatch,
    check,
    remote,
    refs,
    view,
    search,
    calculate,
    editSearch,
    fieldErrors,
    hasProfile,
  };
}

export const isNameError = (e: string | undefined): boolean => !!e && NAME_ERRORS.has(e);
