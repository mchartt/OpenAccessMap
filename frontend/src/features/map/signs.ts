/** Disegno dei segnali (SVG dallo sprite `pittogrammi.svg`). Solo valori del registro, mai dati OSM. */
import type { Sign } from "./markers/registry";

export function signHtml(sign: Sign, size: number, count = 1): string {
  const obstacle = sign.container === "c-obstacle";
  const inner = sign.pictogram
    ? `<svg x="${obstacle ? 13 : 10}" y="${obstacle ? 18 : 10}" width="${obstacle ? 22 : 28}" height="${obstacle ? 22 : 28}" viewBox="0 0 24 24" style="color:${obstacle ? "var(--sign-obstacle-pictogram)" : "var(--sign-pictogram)"}"><use href="#${sign.pictogram}"/></svg>`
    : "";
  const badge = count > 1 ? `<span class="map-sign-count">${count}</span>` : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#${sign.container}"/>${inner}</svg>${badge}`;
}

export const signKind = (s: Sign): string => `${s.container}/${s.pictogram ?? ""}`;
