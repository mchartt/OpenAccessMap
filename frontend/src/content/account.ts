/** Testi di Accedi, Registrati, Benvenuto (ux §6, §7.10, §8.2). Solo testi. */
/** Interruttori dei moduli di account. `askMobility`: il tipo di difficoltà (dato sulla salute),
 *  con consenso dedicato e informativa in /privacy/ (decisione della persona, fase 9). */
export const ACCOUNT_FEATURES = { askMobility: true } as const;

export const ACCOUNT_TEXT = {
  signInTitle: "Accedi",
  signInLede: "Serve un account per calcolare con i tuoi indirizzi e salvare i preferiti.",
  signUpTitle: "Registrati",
  signUpLede: "Crea un account: poi entri subito, senza riscrivere i dati.",
  username: "Username",
  usernameHelp: "Da 3 a 30 caratteri.",
  email: "Email",
  password: "Password",
  passwordHelp: "Almeno 8 caratteri.",
  showPassword: "Mostra password",
  submitSignIn: "Accedi",
  submitSignUp: "Crea l'account",
  busySignIn: "Accesso in corso…",
  busySignUp: "Creo l'account…",
  noAccount: "Non hai un account?",
  haveAccount: "Hai già un account?",
  orExample: "Oppure guarda un esempio reale, senza account.",
  seeExample: "Guarda un esempio",
  summaryTitle: "Correggi questi campi:",
  created: "Account creato. Accedi con i tuoi dati: lo username è già scritto.",
  problems: {
    username: {
      required: "Scrivi uno username.",
      too_short: "Lo username deve avere almeno 3 caratteri.",
      too_long: "Lo username può avere al massimo 30 caratteri.",
      invalid: "Username non valido.",
    },
    email: {
      required: "Scrivi la tua email.",
      too_short: "Email non valida.",
      too_long: "Email non valida.",
      invalid: "Scrivi un'email valida, es. nome@esempio.it.",
    },
    password: {
      required: "Scrivi la password.",
      too_short: "La password deve avere almeno 8 caratteri.",
      too_long: "Password non valida.",
      invalid: "Password non valida.",
    },
  },
  mobility: "Tipo di difficoltà (facoltativo)",
  mobilityHelp:
    "È un dato sulla tua salute: lo salviamo solo se lo scegli. Oggi non cambia il calcolo del percorso e dopo la registrazione non si può modificare da qui.",
  mobilityOptions: [
    { value: "", label: "Preferisco non indicarlo" },
    { value: "Motoria", label: "Motoria" },
    { value: "Visiva", label: "Visiva" },
    { value: "Uditiva", label: "Uditiva" },
    { value: "Multiple", label: "Multiple" },
    { value: "Altre", label: "Altre" },
    { value: "nessuna", label: "Nessuna" },
  ],
  consent: "Acconsento a salvare questo dato sulla salute nel mio account.",
  consentLink: "Leggi l'informativa",
  consentMissing: "Senza consenso il tipo di difficoltà non viene salvato (l'account sì).",
  signOut: "Esci",
  signOutFailed: "Non sono riuscito a farti uscire: la sessione è ancora attiva. Riprova tra poco.",
  signedAs: (u: string) => `Collegato come ${u}`,
} as const;

export const WELCOME_TEXT = {
  step: (n: number, of: number) => `Passo ${n} di ${of}`,
  back: "Indietro",
  next: "Avanti",
  skip: "Salta",
  finish: "Pianifica un percorso",
  edit: "Modifica",
  steps: [
    {
      title: "Ti sposti in sedia a rotelle?",
      help: "Con «Sì» evitiamo mezzi e fermate non accessibili e ti mostriamo gli ostacoli lungo i tratti a piedi.",
    },
    {
      title: "Vuoi usare i mezzi pubblici?",
      help: "Senza mezzi il percorso è tutto a piedi o in carrozzina.",
    },
    {
      title: "A che velocità ti muovi?",
      help: "Serve a calcolare orari e durata. Se non la conosci, lascia 5 km/h: puoi cambiarla a ogni ricerca.",
    },
    {
      title: "Ecco le tue impostazioni",
      help: "Sono salvate in questo dispositivo. Su un altro dispositivo le ritroverai da impostare.",
    },
  ],
  yesTransit: "Sì, anche i mezzi",
  noTransit: "No, solo senza mezzi",
  wheelchair: "Sedia a rotelle",
  transit: "Mezzi pubblici",
  speed: "Velocità",
  reduce: "Riduci effetti",
  reduceOn: "attivo",
  reduceOff: "non attivo",
  reduceBySystem: "Il tuo sistema chiede meno animazioni: restano ridotte.",
} as const;
