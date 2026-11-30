import type { Route } from "@/domain/route";
import { formatDistanceRange, sentenceCase } from "@/domain/format";
import { Pict, Sign } from "@/components/Sign";
import { END_SIGN, START_SIGN, signFor, transitMode } from "@/features/map/markers/registry";
import { RESULT_TEXT as T } from "@/content/result";
import { describeLegs } from "./legs";

const streetView = (lat: number, lon: number) =>
  `https://www.google.com/maps?layer=c&cbll=${lat},${lon}`;

/** Linea del percorso verticale: un solo `<ol>` letto nell'ordine del viaggio (M6, M7). */
export function LegList({
  route,
  arrivalName,
}: {
  route: Route;
  arrivalName?: string | undefined;
}) {
  const rows = describeLegs(route, arrivalName);
  return (
    <section aria-labelledby="tappe-title">
      <h2 id="tappe-title" className="visually-hidden">
        {T.legsTitle}
      </h2>
      <ol className="vline">
        {rows.map((row, i) => (
          <li key={i} className={row.kind}>
            <span className="t">{row.time}</span>
            <span className="rail">
              {row.first ? (
                <Sign sign={START_SIGN} className="terminal" />
              ) : row.kind === "end" ? (
                <Sign sign={END_SIGN} className="terminal" />
              ) : (
                <span className="stop" aria-hidden="true" />
              )}
            </span>
            <div className="body">
              {row.badge && (
                <span className="badge">
                  <Pict id={transitMode(row.badge.mode).pictogram} />
                  {row.badge.label}
                </span>
              )}
              <strong>{row.title}</strong>
              {row.meta && <span className="meta">{row.meta}</span>}
              {row.elements.length > 0 && (
                <ul className="elements" aria-label={T.alongLeg}>
                  {row.elements.map(({ element: e, distanceM, count, lastDistanceM }) => {
                    const sign = signFor(e.kind, e.name);
                    return (
                      <li key={`${e.id}-${distanceM}`}>
                        <Sign sign={sign} />
                        <div>
                          <span className="el-head">
                            <strong>
                              {sentenceCase(e.name)}
                              {count > 1 && (
                                <span className="el-count" aria-hidden="true">
                                  {" "}
                                  ×{count}
                                </span>
                              )}
                              <span className="visually-hidden">
                                , {sign.kindLabel.toLowerCase()}
                                {count > 1 ? T.sameNearby(count) : ""}
                              </span>
                            </strong>
                            <span className="dist">
                              {formatDistanceRange(distanceM, lastDistanceM)}
                              <span className="visually-hidden"> dalla partenza del tratto</span>
                            </span>
                          </span>
                          <p>
                            {e.description}{" "}
                            <a
                              href={streetView(e.lat, e.lon)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {T.streetView}
                              <span className="visually-hidden">
                                {" "}
                                (si apre in una nuova scheda)
                              </span>
                            </a>
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="src">{T.source}</p>
    </section>
  );
}
