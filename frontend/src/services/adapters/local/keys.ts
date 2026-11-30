/** Chiavi dell'archivio del dispositivo, in un solo posto: cambiare versione o schema è una riga. */
export const KEYS = {
  /** sessionStorage: ultimo modulo di Pianifica (memento, M4). */
  memento: "oam.memento.v1",
  /** localStorage: «Come ti muovi» scelto nel Benvenuto o all'ultimo calcolo (M10). */
  profile: "oam.profile.v1",
  /** sessionStorage: predefinito della sedia a rotelle dalla registrazione ("1"/"0"), letto e cancellato dal Benvenuto. */
  wheelchairHint: "oam.account.wheelchair",
  /** sessionStorage: username dopo un accesso automatico fallito, letto e cancellato da Accedi. */
  createdUser: "oam.account.created",
} as const;

/** Lettura una tantum: il valore si cancella appena letto. */
export function takeOnce(key: string): string | null {
  try {
    const v = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    return v;
  } catch {
    return null;
  }
}
export function putOnce(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* archivio bloccato: si perde solo una comodità */
  }
}
