/** Un punto del percorso (Partenza o Arrivo): indirizzo, preferito, «Salva come preferito». */
import type { BackendError } from "@/domain/errors";
import type { Place } from "@/domain/place";
import type { Result } from "@/domain/result";
import type { Favourite } from "@/domain/user";
import { SERVICE_AREA } from "@/content/serviceArea";
import { PLANNER_TEXT as T } from "@/content/planner";
import { AddressSearch } from "./AddressSearch";
import { FavouriteSelect, SaveAsFavourite } from "./FavouritePicker";
import type { FieldError, PlannerAction, Endpoint, Side } from "./state";
import { isNameError } from "./usePlanner";

function fieldText(e: FieldError | undefined, name: string): string | undefined {
  if (!e) return undefined;
  const t = T.fieldErrors[e];
  return typeof t === "function" ? t(name) : t;
}

export function PointFields(p: {
  side: Side;
  endpoint: Endpoint;
  favourites: readonly Favourite[];
  error: FieldError | undefined;
  readOnly: boolean;
  search: (text: string, signal: AbortSignal) => Promise<Result<Place[], BackendError>>;
  dispatch: (a: PlannerAction) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  nameRef: React.RefObject<HTMLInputElement | null>;
}) {
  const { side, endpoint, dispatch } = p;
  const text = fieldText(p.error, endpoint.saveName.trim());
  const choose = (place: Place | null) => dispatch({ type: "choose", side, place });
  return (
    <fieldset className="point">
      <legend className="visually-hidden">{T.sideLabel[side]}</legend>
      <AddressSearch
        side={side}
        value={endpoint.place}
        onSelect={choose}
        search={p.search}
        area={SERVICE_AREA}
        readOnly={p.readOnly}
        inputRef={p.inputRef}
        error={isNameError(p.error) ? undefined : text}
      />
      <FavouriteSelect
        side={side}
        favourites={p.favourites}
        value={endpoint.place}
        onSelect={choose}
        readOnly={p.readOnly}
      />
      <SaveAsFavourite
        side={side}
        endpoint={endpoint}
        readOnly={p.readOnly}
        nameRef={p.nameRef}
        onSave={(on) => dispatch({ type: "save", side, on })}
        onName={(name) => dispatch({ type: "saveName", side, name })}
        error={isNameError(p.error) ? text : undefined}
      />
    </fieldset>
  );
}
