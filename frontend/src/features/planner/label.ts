/**
 * Etichetta breve di un indirizzo del geocoder ("32, Piazza Leonardo da Vinci, Città Studi, …,
 * Milano, …, Italia" → "Piazza Leonardo da Vinci 32, Milano"). Il testo completo resta nel nome
 * accessibile e nel dettaglio (`docs/componenti/address-search.md`, Contenuti).
 */
const STREET =
  /^(via|viale|v\.le|piazza|piazzale|p\.le|p\.za|corso|c\.so|largo|vicolo|strada|ripa|alzaia|bastioni|galleria|passaggio|ponte|foro|porta)\b/i;
const HOME_CITY = "Milano";
const NUMBER = /^\d+[a-z]?(\/\d+)?$/i;

export function shortLabel(full: string): string {
  const parts = full
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? full.trim();
  let name: string;
  let rest: string[];
  if (NUMBER.test(parts[0]!)) {
    name = `${parts[1]} ${parts[0]}`;
    rest = parts.slice(2);
  } else if (NUMBER.test(parts[1] ?? "") && parts[2] && STREET.test(parts[2])) {
    // "Locale, 32, Piazza X, …": nome del luogo + via e civico
    name = `${parts[0]}, ${parts[2]} ${parts[1]}`;
    rest = parts.slice(3);
  } else if (!STREET.test(parts[0]!) && parts[1] && STREET.test(parts[1])) {
    name = `${parts[0]}, ${parts[1]}`;
    rest = parts.slice(2);
  } else {
    name = parts[0]!;
    rest = parts.slice(1);
  }
  const city = rest.includes(HOME_CITY) ? HOME_CITY : rest[0];
  return city && city !== name ? `${name}, ${city}` : name;
}
