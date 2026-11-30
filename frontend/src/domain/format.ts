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

/** Spazio non divisibile tra numero e unità: "410 m" non va mai a capo. */
const NBSP = "\u00A0";
export const formatDistance = (m: number): string =>
  m < 1000
    ? `${Math.round(m / 10) * 10}${NBSP}m`
    : `${(m / 1000).toFixed(1).replace(".", ",")}${NBSP}km`;

/** Intervallo di distanze: unità scritta una volta se è la stessa ("590–640 m"). */
export function formatDistanceRange(a: number, b: number): string {
  const [x, y] = [formatDistance(a), formatDistance(b)];
  if (x === y) return x;
  const [xn, xu] = x.split(NBSP);
  const [yn, yu] = y.split(NBSP);
  return xu === yu ? `${xn}–${yn}${NBSP}${yu}` : `${x}–${y}`;
}

/** Nomi di categoria dai dati OSM ("Bordo Marciapiede") in forma di frase ("Bordo marciapiede"). */
export const sentenceCase = (s: string): string => {
  const t = s.trim();
  return t ? t[0]!.toUpperCase() + t.slice(1).toLowerCase() : t;
};

export const formatSpeed = (kmh: number): string => `${String(kmh).replace(".", ",")} km/h`;
