import { describe, expect, it } from "vitest";
import {
  mobilityToSend,
  safeNext,
  validateSignIn,
  validateSignUp,
  wheelchairDefault,
  USERNAME_MAX,
  USERNAME_MIN,
  PASSWORD_MIN,
} from "@/domain/account";
import { signInErrorView, signUpErrorView } from "@/features/account/errors";

describe("validazione della registrazione (M9: classi di equivalenza e valori limite)", () => {
  const ok = { username: "giulia", email: "g@example.org", password: "12345678" };
  it("valida", () => expect(validateSignUp(ok)).toEqual({}));
  it.each([
    ["a".repeat(USERNAME_MIN - 1), "username"],
    ["a".repeat(USERNAME_MAX + 1), "username"],
    ["   ", "username"],
  ])("username %j non valido", (username, field) =>
    expect(validateSignUp({ ...ok, username })).toHaveProperty(field),
  );
  it.each(["a".repeat(USERNAME_MIN), "a".repeat(USERNAME_MAX)])(
    "username ai bordi %j valido",
    (u) => expect(validateSignUp({ ...ok, username: u })).toEqual({}),
  );
  it.each(["", "g@", "@example.org", "g example@x.it", "g@x"])("email %j non valida", (email) =>
    expect(validateSignUp({ ...ok, email })).toHaveProperty("email"),
  );
  it("password: 7 no, 8 sì", () => {
    expect(validateSignUp({ ...ok, password: "1".repeat(PASSWORD_MIN - 1) })).toHaveProperty(
      "password",
    );
    expect(validateSignUp({ ...ok, password: "1".repeat(PASSWORD_MIN) })).toEqual({});
  });
  it("più errori insieme, nell'ordine dei campi", () => {
    expect(Object.keys(validateSignUp({ username: "", email: "", password: "" }))).toEqual([
      "username",
      "email",
      "password",
    ]);
  });
});

describe("validazione dell'accesso", () => {
  it("campi obbligatori", () => {
    expect(validateSignIn({ username: "", password: "" })).toEqual({
      username: "required",
      password: "required",
    });
    expect(validateSignIn({ username: "x", password: "y" })).toEqual({});
  });
});

describe("destinazione dopo l'accesso (?dopo=)", () => {
  it.each([
    ["/pianifica/", "/pianifica/"],
    ["/esempi/3/", "/esempi/3/"],
    [null, "/pianifica/"],
    ["", "/pianifica/"],
    ["//evil.example/x", "/pianifica/"],
    ["https://evil.example", "/pianifica/"],
    ["/\\evil.example", "/pianifica/"],
    ["javascript:alert(1)", "/pianifica/"],
    ["/accedi/", "/pianifica/"],
    ["/accedi", "/pianifica/"],
    ["/accedi?x=1", "/pianifica/"],
    // revisione inc. 4-5, B1: i browser tolgono tab e a capo dagli URL
    ["/\t/evil.example", "/pianifica/"],
    ["/\n/evil.example", "/pianifica/"],
    ["/%09/evil.example", "/%09/evil.example"], // resta un percorso di questo sito
    ["/%2F%2Fevil.example", "/%2F%2Fevil.example"],
    ["/esempi/?x=1#a", "/esempi/?x=1#a"],
  ])("%j → %j", (raw, out) => expect(safeNext(raw, "https://oam.example")).toBe(out));
});

describe("tipo di difficoltà (dato sulla salute, decisioni fase 3)", () => {
  it("si invia solo con consenso e solo un valore del backend", () => {
    expect(mobilityToSend("Motoria", true)).toBe("Motoria");
    expect(mobilityToSend("Motoria", false)).toBeUndefined();
    expect(mobilityToSend("nessuna", true)).toBeUndefined();
    expect(mobilityToSend("", true)).toBeUndefined();
  });
  it("sedia a rotelle predefinita: No con «Nessuna», Sì altrimenti", () => {
    expect(wheelchairDefault("nessuna")).toBe(false);
    expect(wheelchairDefault("Visiva")).toBe(true);
    expect(wheelchairDefault("")).toBe(true);
  });
});

describe("errori dell'account → campo e testo (ux §8.2)", () => {
  it("credenziali errate: un solo messaggio per utente o password", () => {
    expect(signInErrorView({ code: "invalid_credentials", retryable: false })).toEqual({
      summary: "Username o password non corretti.",
    });
  });
  it("username o email già usati: accanto al campo", () => {
    expect(signUpErrorView({ code: "username_taken", retryable: false }).field).toEqual({
      username: "Questo username è già usato. Scegline un altro.",
    });
    expect(signUpErrorView({ code: "email_taken", retryable: false }).field).toHaveProperty(
      "email",
    );
  });
  it("servizio assente: messaggio generico, mai testo tecnico", () => {
    expect(signUpErrorView({ code: "network", retryable: true }).summary).toMatch(/Riprova/);
    expect(signInErrorView({ code: "unknown", retryable: true }).summary).toMatch(
      /non disponibile/,
    );
  });
});
