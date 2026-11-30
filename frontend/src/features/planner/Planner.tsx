/**
 * Isola della pagina Pianifica (incremento 4: M2, M3, M4, M11, M14, M15). Solo composizione:
 * stato e azioni in `usePlanner`, validità nel dominio (`makeRouteRequest`), messaggi in `errors.ts`.
 */
import { formatSpeed } from "@/domain/format";
import { PLANNER_TEXT as T } from "@/content/planner";
import { RESULT_TEXT as R } from "@/content/result";
import { PreviewMap } from "@/features/map/PreviewMap";
import { CalculateAction } from "./CalculateAction";
import { PlanErrorNotice, SessionNotice } from "./PlannerNotice";
import { PlannerResult } from "./PlannerResult";
import { PointFields } from "./PointFields";
import { TravelProfileControls } from "./TravelProfileControls";
import { usePlanner } from "./usePlanner";
import { useSession } from "./useSession";

export default function Planner() {
  const { session, favourites, setFavourites, reloadFavourites } = useSession();
  const pl = usePlanner(favourites, setFavourites, reloadFavourites);
  const { form, dispatch, remote, check } = pl;
  const loading = remote.state.s === "loading";

  if (pl.view === "result" && remote.state.s === "ok")
    return <PlannerResult route={remote.state.value} form={form} onEdit={pl.editSearch} />;

  if (session.s !== "user")
    return (
      <div className="page">
        <h1 id="plan-title">{T.title}</h1>
        <SessionNotice session={session} />
      </div>
    );

  return (
    <div className="planner">
      <header className="planner-head">
        <h1 id="plan-title" tabIndex={-1}>
          {T.title}
        </h1>
        <p className="lede">{T.lede}</p>
      </header>
      {remote.state.s === "error" && (
        <PlanErrorNotice
          error={remote.state.error}
          onRetry={() => void pl.calculate()}
          onEdit={(side) => pl.refs[side ?? "from"].current?.focus()}
          onReloadFavourites={() => void reloadFavourites()}
        />
      )}
      {form.savedNotice.length > 0 && (
        <p className="notice notice-success" role="status">
          {form.savedNotice.map(T.saved).join(" ")}
        </p>
      )}
      <form className="planner-form" method="post" onSubmit={(e) => e.preventDefault()} noValidate>
        <div className="planner-points">
          {(["from", "to"] as const).map((side) => (
            <PointFields
              key={side}
              side={side}
              endpoint={form[side]}
              favourites={favourites}
              error={pl.fieldErrors[side]}
              readOnly={loading}
              search={pl.search}
              dispatch={dispatch}
              inputRef={pl.refs[side]}
              nameRef={pl.refs[`${side}Name`]}
            />
          ))}
          {favourites.length === 0 && <p className="field-help">{T.favouritesEmpty}</p>}
        </div>
        <div className="planner-preview">
          <PreviewMap from={form.from.place} to={form.to.place} />
        </div>
        <div className="planner-how">
          <TravelProfileControls
            value={form.profile}
            readOnly={loading}
            collapsed={pl.hasProfile}
            speedRef={pl.refs.speed}
            summary={R.params({
              wheelchair: form.profile.wheelchair,
              publicTransport: form.profile.publicTransport,
              speed: formatSpeed(form.profile.speedKmh),
            })}
            onWheelchair={(on) => dispatch({ type: "wheelchair", on })}
            onTransit={(on) => dispatch({ type: "transit", on })}
            onSpeed={(value) => dispatch({ type: "speed", value })}
          />
          <CalculateAction
            missing={check.ok ? null : (check.missing ?? null)}
            state={remote.state}
            onCalculate={() => void pl.calculate()}
            onCancel={remote.cancel}
          />
        </div>
      </form>
    </div>
  );
}
