/** Chi è collegato e i suoi preferiti, letti una volta all'apertura di Pianifica. */
import { useCallback, useEffect, useState } from "react";
import type { Favourite, User } from "@/domain/user";
import { services } from "@/services/client";

export type SessionState =
  { s: "checking" } | { s: "anonymous" } | { s: "unavailable" } | { s: "user"; user: User };

export function useSession() {
  const [session, setSession] = useState<SessionState>({ s: "checking" });
  const [favourites, setFavourites] = useState<Favourite[]>([]);

  const reloadFavourites = useCallback(async () => {
    const r = await services().listFavourites();
    if (r.ok) setFavourites(r.value);
    return r;
  }, []);

  useEffect(() => {
    let live = true;
    void services()
      .currentUser()
      .then((r) => {
        if (!live) return;
        if (!r.ok) return setSession({ s: "unavailable" });
        if (!r.value) return setSession({ s: "anonymous" });
        setSession({ s: "user", user: r.value });
        void reloadFavourites();
      });
    return () => {
      live = false;
    };
  }, [reloadFavourites]);

  return { session, favourites, setFavourites, reloadFavourites };
}
