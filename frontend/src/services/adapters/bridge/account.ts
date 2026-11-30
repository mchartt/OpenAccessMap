import { z } from "zod";
import type { BackendError } from "@/domain/errors";
import { err, ok, type Result } from "@/domain/result";
import { favouriteSchema, userSchema, type User } from "@/domain/user";
import type { Auth, Favourites } from "../../ports";
import { API, type Http } from "./http";
import { INVALID } from "./parse";

function user(r: Result<unknown, BackendError>): Result<User, BackendError> {
  if (!r.ok) return r;
  const p = z.object({ user: userSchema }).safeParse(r.value);
  return p.success ? ok(p.data.user) : err(INVALID);
}

export const bridgeAuth = (http: Http): Auth => ({
  signUp: async (d) =>
    user(
      await http.post(`${API}/signup`, {
        username: d.username,
        email: d.email,
        password: d.password,
        ...(d.mobilityProblem ? { mobility_problem: d.mobilityProblem } : {}),
      }),
    ),
  signIn: async (c) =>
    user(await http.post(`${API}/login`, { username: c.username, password: c.password })),
  signOut: async () => {
    const r = await http.post(`${API}/logout`);
    return r.ok ? ok(undefined) : r;
  },
  current: async () => {
    const r = await http.get(`${API}/session`);
    if (!r.ok) return r;
    const p = z.object({ user: userSchema.nullable() }).safeParse(r.value);
    return p.success ? ok(p.data.user) : err(INVALID);
  },
});

export const bridgeFavourites = (http: Http): Favourites => ({
  list: async (signal) => {
    const r = await http.get(`${API}/favourites`, signal);
    if (!r.ok) return r;
    const p = z.object({ favourites: z.array(favouriteSchema) }).safeParse(r.value);
    return p.success ? ok(p.data.favourites) : err(INVALID);
  },
});
