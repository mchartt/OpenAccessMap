# ElementMarker (segnali degli elementi, registro per tipo)

**Scopo**: disegnare un elemento del percorso come **segnale** comprensibile da tutti, sulla mappa,
nella Linea del percorso e negli elenchi. **Non usarlo** come decorazione. Partenza e Arrivo hanno
un segnale proprio (sotto), mai lettere.

Grammatica (decisione della persona del 2026-11-30, `docs/decisioni.md`): forme e colori della
segnaletica pubblica, pittogrammi disegnati da noi nello stile dei simboli pubblici (AIGA/DOT,
ISO 7001). **Nessun cartello ufficiale copiato, nessun marchio ATM.**

## Registro per tipo (Factory Method)
Una tabella unica collega il tipo del backend al segnale; i renderer (MapLibre 2D/3D, SVG della
Linea, elenchi) chiedono il segnale al registro e non conoscono i colori.

| Tipo (backend) | Nome nell'interfaccia | Segnale | Fonte della forma | Token |
|---|---|---|---|---|
| `Barriera` | Ostacolo | **triangolo con fondo Bianco, bordo Rosso freno, pittogramma Grafite** | segnale stradale di pericolo (Convenzione di Vienna / Codice della strada) | `--sign-obstacle-fill`, `--sign-obstacle-border`, `--sign-obstacle-pictogram`, `--sign-obstacle-border-width` |
| `Facilitatore` | Facilitatore | **CERCHIO Verde varco, pittogramma Bianco** | verde = condizione sicura (ISO 7010) | `--sign-facilitator`, `--sign-pictogram` |
| `Infrastruttura` | Servizio [ASSUNZIONE: nome da validare] | **QUADRATO Blu sosta, angoli 5/48 del lato, pittogramma Bianco** | blu = indicazione e servizi | `--sign-service`, `--sign-pictogram`, `--sign-service-radius` |
| sconosciuto | valore grezzo come etichetta [ASSUNZIONE] | nessun segnale: solo etichetta testuale nell'elenco e punto Grafite 12 px sulla mappa [derivato; da confermare] | — | `--color-text` |

Facilitatore e servizio hanno **forme diverse** perché Verde varco e Blu sosta fra loro hanno solo
1,24:1: non si distinguono col colore. Aggiungere un tipo = una riga nel registro, nessun cambio ai
renderer.

### Partenza e Arrivo
**Cerchio Grafite con pittogramma Bianco**: **bersaglio** per Partenza, **bandiera** per Arrivo
(`--sign-terminal-fill`, `--sign-terminal-pictogram`). Mai le lettere «P» / «A»: «P» si legge
come parcheggio. Nome accessibile «Partenza: …» / «Arrivo: …». Non vengono mai coperti da altri
segnali.

## Anatomia
Alone Bianco esterno 2 px (`--sign-halo`, `--sign-halo-width`) · forma · (solo ostacolo) bordo
Rosso freno 3 px a 32 px [derivato] · pittogramma su misura (tratto coerente con le icone) ·
bersaglio invisibile ≥ 44 × 44 px (`--sign-target`).

Misure: **32 px visibili** al minimo su mappa ed elenchi (`--sign-size`), **44 px** nella Linea del
percorso orizzontale (`--sign-size-line`). Il quadrato ha angoli arrotondati a 5/48 del lato
(`--sign-service-radius`, in percentuale: scala con la dimensione).

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `type` | chiave del registro (`Barriera`, `Facilitatore`, `Infrastruttura`, `start`, `end`) | obbligatorio |
| `category` | `string` (es. «Bordo marciapiede»; sceglie il pittogramma) | — |
| `name` | `string` (nome accessibile) | categoria |
| `size` | `"map" \| "line"` (32 o 44 px) | `"map"` |
| `selected` | `boolean` | `false` |
| `onSelect` | funzione | — |

## Stati
| Stato | Aspetto |
|---|---|
| riposo | segnale con alone |
| passaggio | contorno Grafite 2 px **in più, fuori dall'alone Bianco** (la forma non tocca mai il Grafite: Blu su Grafite 2,45:1) |
| fuoco | anello di fuoco (sulla mappa: elemento DOM focalizzabile o elenco gemello) |
| premuto / selezionato | contorno Grafite 3 px fuori dall'alone, `aria-pressed`/`aria-current`; scheda aperta. Nessun cambio di dimensione |
| disabilitato | n/a (filtrato: non disegnato) |

## Sovrapposizioni sulla mappa
Quando i segnali si sovrappongono: priorità **ostacoli > facilitatori > servizi**; quelli spostati
si richiamano al punto con una linea Grafite 1 px; Partenza e Arrivo non sono mai coperti
(correzione 3 della revisione di fase 5b). Regola di raggruppamento oltre una soglia: da decidere
in costruzione.

## Contrasto (verificato, DESIGN.md §13)
- Bordo Rosso freno contro alone e contro fondo Bianco 5,97:1; pittogramma Grafite sul Bianco 16,23:1.
- Cerchio Verde varco contro alone 5,32:1; quadrato Blu sosta contro alone 6,62:1; pittogrammi Bianchi 5,32 e 6,62:1.
- Alone Bianco sul Filo 3,83:1 e sul bordo Grafite 16,23:1.
- L'alone su Cartone ha 2,11:1: il contorno esterno non porta contrasto, lo portano bordo rosso, cerchio e quadrato contro l'alone. Per questo l'alone è obbligatorio.
- Partenza/Arrivo: pittogramma Bianco su Grafite 16,23:1; cerchio Grafite su Cartone 7,70:1, sul Filo 4,24:1.

## Tastiera e lettore di schermo
Nella Linea e negli elenchi: pulsante con nome «Ostacolo: bordo marciapiede». Sulla mappa i
segnali non sono l'unica via: gli stessi elementi sono in ElementList. Accanto al segnale c'è
sempre l'etichetta in testo negli elenchi.

## Esempio
```ts
const sign = signRegistry.create({ type: "Barriera", category: "Bordo marciapiede", size: "map" });
```
