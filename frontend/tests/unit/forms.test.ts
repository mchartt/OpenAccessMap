/**
 * Prima che il JavaScript sia pronto (server lento) un modulo si invia da solo con il metodo
 * predefinito GET: la password finirebbe nell'indirizzo. Difetto trovato sul sito pubblicato.
 * I moduli di account inviano in POST all'interfaccia originale del backend, che funziona.
 */
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SignInForm from "@/features/account/SignInForm";
import SignUpForm from "@/features/account/SignUpForm";

describe("moduli di account senza JavaScript (miglioramento progressivo)", () => {
  it.each([
    ["accesso", SignInForm, "/classic/login"],
    ["registrazione", SignUpForm, "/classic/signup"],
  ])("%s: POST verso %s, mai GET", (_n, C, action) => {
    const html = renderToStaticMarkup(createElement(C));
    expect(html).toMatch(/<form[^>]*method="post"/);
    expect(html).toContain(`action="${action}"`);
    expect(html).toMatch(/name="password"/);
  });
});
