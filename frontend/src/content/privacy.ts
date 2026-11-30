/**
 * Informativa privacy e crediti (ux §2.3 «Privacy e crediti», modalità Leggere). Solo fatti
 * verificati nel codice del backend e del frontend; ciò che spetta al titolare resta
 * `[DA FORNIRE: …]` (il controllo dei testi lo blocca prima della pubblicazione definitiva).
 */
export const PRIVACY = {
  title: "Privacy e crediti",
  updated: "Ultimo aggiornamento: 30 novembre 2026.",
  draft:
    "Bozza da validare con il titolare del trattamento: le parti tra parentesi quadre vanno completate.",
  sections: [
    {
      h: "Chi tratta i dati",
      p: [
        "Titolare del trattamento: [DA FORNIRE: nome del titolare, es. il gruppo di progetto o il docente responsabile].",
        "Per qualunque richiesta sui tuoi dati scrivi a [DA FORNIRE: indirizzo email di contatto].",
      ],
    },
    {
      h: "Quali dati raccogliamo con l'account",
      p: [
        "Username, email e password. La password non viene mai salvata in chiaro: si conserva solo un'impronta cifrata (bcrypt).",
        "I preferiti che salvi: un nome e le coordinate del luogo.",
        "Tipo di difficoltà (facoltativo): Motoria, Visiva, Uditiva, Multiple o Altre. È un dato relativo alla salute (art. 9 del GDPR): lo salviamo solo se lo scegli E spunti la casella di consenso dedicata, che non è mai preselezionata. «Nessuna» e «Preferisco non indicarlo» non vengono inviati.",
      ],
    },
    {
      h: "Perché",
      p: [
        "Account e preferiti servono a calcolare percorsi con i tuoi indirizzi e a ritrovarli. Base giuridica: esecuzione del servizio che chiedi.",
        "Il tipo di difficoltà, oggi, non cambia il calcolo del percorso. Finalità per cui il progetto lo conserva: [DA FORNIRE: finalità dichiarata dal team, es. statistiche anonime per la ricerca]. Base giuridica: il tuo consenso esplicito (art. 9, par. 2, lett. a del GDPR), che puoi revocare in qualunque momento.",
      ],
    },
    {
      h: "Per quanto tempo e dove",
      p: [
        "I dati dell'account restano finché l'account esiste. Periodo massimo di conservazione: [DA FORNIRE].",
        "Il database del servizio e la sua copia di sicurezza sono conservati su: [DA FORNIRE: fornitori e regione, es. Oracle Cloud e Supabase, regione UE].",
      ],
    },
    {
      h: "Correggere, cancellare, revocare il consenso",
      p: [
        "Oggi l'interfaccia non permette di modificare o cancellare l'account né il tipo di difficoltà. Per farlo, o per revocare il consenso, scrivi all'indirizzo indicato sopra: la richiesta va evasa entro un mese (art. 12 del GDPR).",
        "Puoi anche proporre reclamo al Garante per la protezione dei dati personali.",
      ],
    },
    {
      h: "Dati nel tuo dispositivo e cookie",
      p: [
        "Usiamo un solo cookie, tecnico, per tenerti collegato. Nessun cookie di profilazione o di statistica, quindi nessun banner.",
        "Nel tuo browser restano: le impostazioni «Come ti muovi» e «Riduci effetti» (finché non le cancelli dalle impostazioni del browser) e l'ultima ricerca (solo fino alla chiusura della scheda; si cancella anche quando esci).",
      ],
    },
    {
      h: "Servizi esterni usati durante una ricerca",
      p: [
        "Il testo che cerchi va al servizio di ricerca indirizzi di OpenStreetMap (Nominatim). Le coordinate di partenza e arrivo vanno a OpenRouteService (HeiGIT) per i tratti a piedi. Le mappe vengono scaricate da OpenFreeMap e, per la vista satellite, da Esri: questi servizi vedono il tuo indirizzo IP.",
      ],
    },
    {
      h: "Crediti e licenze",
      p: [
        "Dati cartografici © OpenStreetMap contributors (ODbL). Mappe: OpenMapTiles, OpenFreeMap. Satellite © Esri. Orari: OpenTripPlanner su dati GTFS. Percorsi a piedi: OpenRouteService.",
        "Progetto universitario del Politecnico di Milano. Codice aperto su GitHub.",
      ],
    },
  ],
} as const;
