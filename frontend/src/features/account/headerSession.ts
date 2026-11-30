/**
 * Intestazione e sessione (M9: uscita raggiungibile da ogni pagina). Con una sessione attiva
 * «Accedi» diventa «Esci (username)». L'uscita passa dalla facciata, che svuota il memento del
 * modulo; se fallisce lo dice (su un computer condiviso la persona deve saperlo).
 * I link «Registrati»/«Accedi» con `data-keep-next` conservano `?dopo=`.
 */
import { services } from "@/services/client";
import { safeNext } from "@/domain/account";
import { ACCOUNT_TEXT as T } from "@/content/account";

export function initHeaderSession(doc: Document = document): void {
  const signIn = doc.querySelector<HTMLAnchorElement>('[data-auth="signin"]');
  const signOut = doc.querySelector<HTMLButtonElement>('[data-auth="signout"]');
  void services()
    .currentUser()
    .then((r) => {
      if (!r.ok || !r.value || !signIn || !signOut) return;
      signIn.hidden = true;
      signOut.hidden = false;
      const who = signOut.querySelector(".nav-user");
      if (who) who.textContent = ` (${r.value.username})`;
    });
  signOut?.addEventListener("click", () => {
    void services()
      .signOut()
      .then((r) => {
        if (r.ok) return location.assign("/");
        const note = doc.getElementById("signout-error");
        if (note) {
          note.hidden = false;
          note.textContent = T.signOutFailed;
          note.focus();
        }
      });
  });
  const raw = new URLSearchParams(location.search).get("dopo");
  if (raw) {
    const next = safeNext(raw);
    doc.querySelectorAll<HTMLAnchorElement>("a[data-keep-next]").forEach((a) => {
      a.href = `${a.pathname}?dopo=${encodeURIComponent(next)}`;
    });
  }
}
