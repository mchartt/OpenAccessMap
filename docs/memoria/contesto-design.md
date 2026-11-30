# Contesto per il frontend design di OpenAccessMap (autosufficiente)

Documento da dare in ingresso a strumenti e agenti di design (design-sito, Superdesign, Impeccable,
critico-design). Descrive COSA deve fare l'interfaccia e CON QUALI DATI REALI. Non contiene scelte
di palette, tipografia, layout o stile: quelle si prendono in fase Design con la persona.

## 1. Il prodotto in una frase
OpenAccessMap trova, a Milano, il percorso migliore per chi ha esigenze di mobilità (in primo
luogo sedia a rotelle), combinando mezzi pubblici accessibili e tratti a piedi, e mostra prima di
partire ostacoli, facilitatori e stato reale delle stazioni.

## 2. Per chi [ASSUNZIONE da confermare in fase Obiettivi]
- Persona in sedia a rotelle che pianifica uno spostamento non abituale (casa → visita medica).
- Accompagnatore/caregiver che pianifica per un'altra persona.
- Persona con disabilità visiva (dati già previsti: attraversamenti per non vedenti), anziani,
  genitori con passeggino.
- Docenti/valutatori e curiosi che vogliono vedere il prodotto senza registrarsi (percorsi demo).
Conseguenza: l'interfaccia stessa deve essere esemplare in accessibilità (WCAG 2.2 AA minimo).

## 3. Funzionalità da preservare (tutte presenti oggi)
1. Registrazione (username, email, password, problema di mobilità opzionale) e login/logout.
2. Ricerca indirizzo con suggerimenti (max 5, Italia) per origine e destinazione.
3. Uso di un preferito come origine/destinazione; salvataggio di un nuovo preferito con nome.
4. Parametri: sedia a rotelle (sì/no, default sì), solo a piedi (sì/no), velocità 0-10 km/h.
5. Anteprima dei punti scelti su mappa prima del calcolo.
6. Calcolo del percorso (attesa reale 3-6 s, può superare il minuto se OTP non è pronto).
7. Risultato: mappa con tratti a piedi e in mezzo (colore e tratteggio per tipo mezzo), fermate di
   salita/discesa con "stazione accessibile" o avviso, ostacoli/facilitatori/infrastrutture con
   nome, descrizione e link Street View, livelli mappa stradale/satellite.
8. Elenco tappe: tipo, orario inizio-fine, durata, da, a, linea.
9. Riepilogo dei parametri usati.
10. Sei percorsi dimostrativi senza account (velocità normale/lenta, camminata con ostacoli,
    centro storico con molti ostacoli, con/senza mezzi).

## 4. Pagine richieste dalla persona per il redesign (da strutturare in fase Tipologia/UX)
- **Landing / copertina**: solo presentazione del progetto, con hero e **effetti 3D**; idea: un
  **omino che si muove** nella scena per far capire subito il prodotto.
- **Home** (dopo l'ingresso).
- **Login / Registrazione** con un **percorso guidato (onboarding)** dopo la registrazione.
- **Mappa**: idealmente **render 3D** della città per "vedere dal vivo" dove si va.
- Priorità dichiarata: **prima la UX, poi la UI**. Anche le animazioni allo scroll dei siti di
  riferimento sono di interesse (vedi `riferimenti-design.md`).

## 5. Cosa il backend permette oggi, schermata per schermata
| Bisogno UI | Disponibile oggi | Note |
|---|---|---|
| Registrazione con dati di mobilità | `POST /signup`: 4 campi, `mobility_problem` testo libero | Le scelte dell'onboarding si possono salvare solo come testo in quel campo; non influenzano il routing |
| Preferenze di viaggio persistenti | no | Oggi si scelgono a ogni ricerca |
| Suggerimenti indirizzo | `GET /api/geocode?q=` JSON | Ritentare su 500 transitori |
| Preferiti | lettura (in pagina dashboard) + creazione durante una ricerca | Niente modifica/cancellazione, niente endpoint JSON dedicato |
| Calcolo percorso | `POST /dashboard` (form) → pagina HTML | Nessun JSON, nessuna geometria separata, nessun avanzamento |
| Mappa risultato | HTML folium completo (Leaflet 2D) | Personalizzabile solo come iframe; per 2D/3D propri servono i dati (vedi `richieste-al-backend.md`) |
| Elenco tappe | `resultData` nel template | Forma in `backend.md` |
| Demo senza account | `GET /debug-route?path_id=1..6` | Percorsi reali |

## 6. Vincoli tecnici per il design
- Area geografica: solo Milano. Lingua dei contenuti: italiano (oggi testi misti IT/EN).
- Tutto ciò che appare deve venire dal backend reale: niente percorsi o ostacoli inventati.
- **3D della città**: servono dati di altezza edifici e strade. Fonti aperte compatibili
  [ASSUNZIONE da verificare in Architettura]: tile vettoriali OpenStreetMap con altezze edifici
  (es. OpenFreeMap), oppure modelli dai dati OSM. Il percorso in 3D richiede la geometria del
  percorso in forma di dati (oggi assente: vedi richiesta n. 1).
- Movimento: obbligatorio rispettare `prefers-reduced-motion`; il 3D deve avere alternativa 2D e
  testuale (elenco tappe) navigabile da tastiera e lettore di schermo.
- Prestazioni: uso anche da telefono in mobilità.

## 7. Elementi di contenuto reali disponibili
- Tipi di elemento: Barriera, Facilitatore, Infrastruttura; per problemi Motoria, Visiva, Uditiva,
  Multiple, Altre. Categorie: Panchina, Bordo marciapiede, Bar, Attraversamento pedonale, Fontana,
  Bagno (accessibile/non), Ascensore. Icone SVG esistenti: barriera, facilitatore, infrastruttura,
  salire, scendere (`app/templates/icons/`).
- Mezzi: METRO, BUS, TRAM, treno/RAIL, FOOT.
- Stato stazioni metro: accessibile / non garantita (aggiornato dallo scraper ATM ogni ora solo in produzione; l'interfaccia non riceve l'ora dell'ultimo aggiornamento).
- Screenshot dello stato attuale: `docs/context/screenshots-current/` (login, signup, dashboard
  desktop e telefono, risultati geocoding, risultato percorso, percorsi demo 3 e 5, mappa).
