# ElementMarker (registro per tipo)

**Scopo**: disegnare un elemento del percorso con la sua forma semantica, sulla mappa e nella Linea
del percorso. **Non usarlo** per partenza/arrivo (marcatore con lettera) né come decorazione.

## Registro per tipo (Factory Method)
Una tabella unica collega il tipo del backend alla forma; i renderer (MapLibre 2D/3D, SVG della
Linea, elenchi) chiedono il marcatore al registro e non conoscono i colori.

| Tipo (backend) | Nome nell'interfaccia | Forma | Token |
|---|---|---|---|
| `Barriera` | Ostacolo | **triangolo Grafite con anello Rosso freno** | `--marker-obstacle-shape`, `--marker-obstacle-ring` |
| `Facilitatore` | Facilitatore | **cerchio Verde varco** | `--marker-facilitator` |
| `Infrastruttura` | Servizio [ASSUNZIONE: nome da validare] | **quadrato Blu sosta** | `--marker-service` |
| sconosciuto | valore grezzo come etichetta [ASSUNZIONE] | nessuna forma semantica: solo etichetta testuale nell'elenco e punto Grafite 12 px sulla mappa [derivato; da confermare] | `--color-text` |
Aggiungere un tipo = una riga nel registro, nessun cambio ai renderer.

**Anatomia**: alone Bianco 2 px · (solo ostacolo) anello Rosso freno 3 px · forma 28 px ·
pittogramma Bianco su misura (stesso tratto delle icone, 2 px) · bersaglio invisibile 44 × 44 px.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `type` | chiave del registro | obbligatorio |
| `category` | `string` (es. «Bordo marciapiede»; sceglie il pittogramma) | — |
| `name` | `string` (nome accessibile) | categoria |
| `selected` | `boolean` | `false` |
| `onSelect` | funzione | — |

## Stati
| Stato | Aspetto |
|---|---|
| riposo | forma con alone |
| passaggio | contorno Grafite 2 px **in più, fuori dall'alone Bianco** (l'alone resta: la forma non tocca mai il Grafite) |
| fuoco | anello di fuoco (sulla mappa: elemento DOM focalizzabile o elenco gemello) |
| premuto / selezionato | contorno Grafite 3 px fuori dall'alone, `aria-pressed`/`aria-current`; scheda aperta. Nessun cambio di dimensione |
| disabilitato | n/a (filtrato: non disegnato) |

## Contrasto
La forma si misura contro l'alone Bianco (5,32-16,23:1). L'anello dell'ostacolo porta contrasto
sul bordo esterno (anello/alone 5,97:1), non contro il triangolo (2,72:1). Senza alone le forme
non reggono su Cartone (2,52-2,83:1): l'alone è obbligatorio.

## Tastiera e lettore di schermo
Nella Linea e negli elenchi: pulsante con nome «Ostacolo: bordo marciapiede». Sulla mappa: i
marcatori non sono l'unica via, gli stessi elementi sono in ElementList.

## Esempio
```ts
const marker = markerRegistry.create({ type: "Barriera", category: "Bordo marciapiede" });
```
