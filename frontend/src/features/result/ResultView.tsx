import type { Route } from "@/domain/route";
import { formatSpeed, utcToRomeTime } from "@/domain/format";
import { MapView } from "@/features/map/MapView";
import { RESULT_TEXT as T } from "@/content/result";
import { LegList } from "./LegList";
import { totalMinutes } from "./legs";
import { formatDuration } from "@/domain/format";

export interface ResultViewProps {
  route: Route;
  title: string;
  /** Riga di contesto (es. "Esempio reale, calcolato alle 21:31.") */
  note: string;
  actions?: React.ReactNode;
  /** Nome del luogo d'arrivo, quando il frontend lo conosce (il backend dice "Destination"). */
  arrivalName?: string | undefined;
}

/** Pagina Risultato (M5, M6, M7, M15, M16): riepilogo, mappa, Linea del percorso. */
export function ResultView({ route, title, note, actions, arrivalName }: ResultViewProps) {
  const start = route.legs[0]!.startTime;
  const end = route.legs.at(-1)!.endTime;
  const hasTransit = route.legs.some((l) => l.kind === "transit");
  const params = T.params({
    wheelchair: route.query.wheelchair,
    publicTransport: route.query.publicTransport,
    speed: formatSpeed(route.query.speedKmh),
  });
  return (
    <>
      <section className="res-head" aria-labelledby="res-title">
        <h1 id="res-title" tabIndex={-1}>
          {title}
        </h1>
        <p className="res-total">
          <span className="big">{formatDuration(totalMinutes(start, end) * 60)}</span>
          <span className="text-tabular">{T.from(start, end)}</span>
        </p>
        <div className="res-params">
          <span>
            {note} {params}
          </span>
          {actions}
        </div>
      </section>
      <div className="res-grid">
        <div className="map-stack">
          <MapView route={route} label={`${T.mapLabel}: ${title}`} />
          {hasTransit && (
            <div className="notice" role="note">
              <p>{T.stopNotice}</p>
            </div>
          )}
        </div>
        <LegList route={route} arrivalName={arrivalName} />
      </div>
    </>
  );
}

export const requestedAt = (route: Route) => utcToRomeTime(route.query.requestedAtUtc);
