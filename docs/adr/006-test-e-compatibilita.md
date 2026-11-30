# ADR-006: Strategia di test: dominio prima del codice, contratto del ponte contro il backend reale

- **Stato**: proposta
- **Data**: 2026-11-30
- **Chi decide**: la persona, su proposta di Claude

## Contesto
Requisiti: compatibilità continua con upstream (`ops/compat-check.sh` verde), WCAG 2.2 AA con 0
violazioni axe serie, Lighthouse, storie Must come criterio di chiusura, nessun dato fittizio.

## Decisione
| Livello | Strumento | Cosa verifica | Quando |
|---|---|---|---|
| Dominio e servizi (TypeScript) | Vitest | tipi con invarianti, classificazione degli errori, adattatori con risposte del ponte **registrate da esecuzioni reali** (fixture salvate, non inventate) | prima del codice (test che fallisce → codice) |
| Ponte (Python) | `unittest` della libreria standard (nessuna dipendenza nuova) | ogni rotta `/api/v1`, ogni ramo d'errore di `dashboard`, registrazione non vuota sugli esempi | contro il backend reale avviato da `ops/dev-up.sh` |
| Contratto statico | `ops/contract_snapshot.py` | rotte, campi, funzioni, template, variabili | a ogni sessione e integrazione |
| Percorsi utente | Playwright (Chromium, WebKit, Firefox) | storie Must e scenari A-D, a 390 e 1440 px, con e senza movimento ridotto | fine di ogni incremento |
| Accessibilità | axe-core in Playwright + prova da tastiera | 0 violazioni serie/critiche | fine di ogni incremento |
| Prestazioni | Lighthouse CLI | soglie di `docs/obiettivi.md` | fine incremento e fase 8 |

`ops/compat-check.sh` si estende con i test del ponte e i percorsi Playwright.

## Alternative considerate
| Alternativa | Pro | Contro | Perché no |
|---|---|---|---|
| Mock del backend per tutti i test | Veloci | Nascondono le rotture vere | Vietato usare dati fittizi come verità |
| pytest | Comodo | Nuova dipendenza nel progetto Python | `unittest` basta |
| CI remota | Automatica | Infrastruttura in più, OTP richiede 6 GB | Locale + hook di sessione bastano ora |

## Conseguenze
- **Positive**: le rotture del backend emergono come test rossi, non come bug in produzione.
- **Negative**: i test del ponte richiedono lo stack avviato (≈2 minuti la prima volta).
- **Modi di guasto**: servizi esterni (ORS, Nominatim) instabili → ripetizione e segnalazione
  separata "servizio esterno non disponibile", non "test fallito del frontend".
- **Costi operativi**: 0 €.

## Compromesso accettato
Test più lenti ma veri.

## Come verificarla
`ops/compat-check.sh` verde a fine di ogni incremento; copertura delle decisioni nel dominio ≥ 90%.
