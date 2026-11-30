/** Testi comuni: navigazione, piè di pagina, metadati. */
export const SITE = {
  name: "OpenAccessMap",
  tagline: "Vedi prima di uscire il percorso che puoi fare davvero.",
  description:
    "Percorsi accessibili a Milano: ostacoli sui tratti a piedi, mezzi e fermate accessibili, orari sulla tua velocità.",
  nav: [
    { id: "progetto", label: "Il progetto", href: "/progetto/" },
    { id: "esempi", label: "Esempi", href: "/esempi/" },
    { id: "accessibilita", label: "Accessibilità", href: "/accessibilita/" },
  ],
  primaryAction: { label: "Calcola un percorso", href: "/pianifica/" },
  /** Nelle pagine dell'app l'azione dell'intestazione è una voce (critica inc. 4-5, M1). */
  planLink: { label: "Pianifica", href: "/pianifica/" },
  signIn: { label: "Accedi", href: "/accedi/" },
  signOut: "Esci",
  skip: "Salta al contenuto",
  menu: "Menu",
  footerNote: "Progetto universitario del Politecnico di Milano. Dati aperti, codice aperto.",
  attributions:
    "Mappe © OpenStreetMap contributors, OpenMapTiles, OpenFreeMap. Satellite © Esri. Orari: OpenTripPlanner su dati GTFS. Percorsi a piedi: OpenRouteService.",
  classic: { label: "Interfaccia originale", href: "/classic/" },
  privacy: { label: "Privacy e crediti", href: "/privacy/" },
} as const;
