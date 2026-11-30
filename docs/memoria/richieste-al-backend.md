# Bisogni del frontend non coperti dal backend

Proposte da discutere con il team. Non si implementano nel backend da questo fork.
Finché non esistono, il frontend usa il contratto attuale senza dati fittizi.

| # | Bisogno | Perché | Stato |
|---|---|---|---|
| 1 | Endpoint JSON del percorso (es. `POST /api/route`) con geometrie dei tratti (polyline), mezzi, fermate con accessibilità, ostacoli/facilitatori/infrastrutture (id, tipo, nome, descrizione, coordinate, `per`), riepilogo e parametri | Mappa personalizzata/3D, stati di caricamento, UI coerente col design system. Oggi tutto è solo dentro l'HTML folium | proposta, non inviata |
| 2 | Errori strutturati (codice + messaggio per l'utente) invece di flash con traceback | Messaggi comprensibili e accessibili | proposta |
| 3 | Rotte per modificare/cancellare preferiti (funzioni DB già esistenti) | Gestione preferiti in UI | proposta |
| 4 | Uso di `mobility_problem` nel routing o nei filtri degli elementi | Personalizzazione reale dopo l'onboarding | proposta |
| 5 | Orari in ISO con fuso, durata in secondi già presente | Formattazione corretta lato frontend | proposta |
| 6 | **Bug**: in `maps.aggiungiMezzoPubblico` il controllo delle stazioni diventate inaccessibili confronta `tipologia_mezzo == "metro"`, ma `router.extractTransitLegData` passa il tipo in maiuscolo (`"METRO"`): il controllo non scatta mai e ogni fermata riceve "Stazione accessibile!". Inoltre i nomi scritti da `hourlyMonitor.py` (es. `LORETO`) non coincidono con quelli di OTP (es. `LORETO M2`) | Senza correzione l'etichetta per stazione non è affidabile; il frontend non la presenta come garanzia | **bug verificato 2026-11-30**, da segnalare al team |

## Opzione ponte: approvata dalla persona il 2026-11-30 (dettagli e ADR in fase Architettura)
Un modulo **nuovo e separato** nel fork (non un file del backend) che importa `router.route` e
legge l'oggetto `maps.Map` restituito (elementi folium: PolyLine, Marker con tooltip/popup) per
servirli in JSON al nuovo frontend. Pro: nessuna modifica ai file del backend, dati reali.
Contro: dipende da dettagli interni (`maps.Map`, struttura folium), quindi va coperto da test di
contratto dedicati e ricontrollato a ogni sync. Strategia approvata: adattatore subito + richiesta dell'endpoint #1 al team; quando l'endpoint esiste, l'adattatore si rimuove.
