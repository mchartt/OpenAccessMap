/** Risultato di un calcolo da Pianifica (M15): titolo dai due indirizzi, ora della richiesta,
 *  «Modifica ricerca», avvisi di preferiti non salvati. */
import type { Route } from "@/domain/route";
import { utcToRomeTime } from "@/domain/format";
import { PLANNER_TEXT as T } from "@/content/planner";
import { ResultView } from "@/features/result/ResultView";
import { shortLabel } from "./label";
import type { PlannerForm } from "./state";

const firstPart = (label: string) => shortLabel(label).split(",")[0]!;

export function PlannerResult(p: { route: Route; form: PlannerForm; onEdit: () => void }) {
  const { route, form } = p;
  const notSaved = route.warnings.flatMap((w) => {
    const side = w.endsWith("_from") ? "from" : w.endsWith("_to") ? "to" : null;
    return side && form[side].saveName ? [T.labelNotSaved(form[side].saveName.trim())] : [];
  });
  return (
    <>
      {notSaved.map((m) => (
        <p key={m} className="notice notice-info" role="status">
          {m}
        </p>
      ))}
      <ResultView
        route={route}
        title={T.resultTitle(
          firstPart(form.from.place?.label ?? ""),
          firstPart(form.to.place?.label ?? ""),
        )}
        arrivalName={form.to.place ? shortLabel(form.to.place.label) : undefined}
        note={T.requestedAt(utcToRomeTime(route.query.requestedAtUtc))}
        actions={
          <button type="button" className="btn btn-secondary" onClick={p.onEdit}>
            {T.editSearch}
          </button>
        }
      />
    </>
  );
}
