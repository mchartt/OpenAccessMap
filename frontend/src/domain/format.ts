/** Durata in parole brevi. Il backend dà secondi (l'app attuale mostrava minuti:secondi come "min"). */
export function formatDuration(seconds: number): string {
  if (seconds < 30) return "meno di 1 min";
  const totalMin = Math.round(seconds / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

const ACRONYM = /^[A-Z0-9]{1,3}$/;
/** Nomi delle fermate: il backend li dà in minuscolo o maiuscolo; maiuscola iniziale, sigle brevi intatte. */
export function formatStopName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w, i) => {
      if (i > 0 && ACRONYM.test(w)) return w;
      const lower = w.toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

const ROME = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
/** `inputQueryVars.dateTime` del backend è UTC: lo mostriamo in ora di Milano. */
export function utcToRomeTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : ROME.format(d);
}

export const formatDistance = (m: number): string =>
  m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`;

export const formatSpeed = (kmh: number): string => `${String(kmh).replace(".", ",")} km/h`;
