/** Preferenza «Riduci effetti» (`docs/componenti/reduce-motion-toggle.md`): scrive
 *  `data-motion` sulla radice e `oam-motion` nel dispositivo (letto da Base.astro all'avvio). */
export const MOTION_KEY = "oam-motion";

export const systemRequestsReduce = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function motionReduced(): boolean {
  const d = document.documentElement.dataset.motion;
  return d === "reduce" || (d !== "full" && systemRequestsReduce());
}

/** Variante «nav»: si può solo ridurre in più; se lo chiede il sistema resta ridotto. */
export function setReduced(on: boolean): void {
  const root = document.documentElement;
  try {
    if (on) localStorage.setItem(MOTION_KEY, "reduce");
    else localStorage.removeItem(MOTION_KEY);
  } catch {
    /* archivio bloccato: vale per questa pagina */
  }
  if (on) root.dataset.motion = "reduce";
  else delete root.dataset.motion;
}
