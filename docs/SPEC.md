# Winkwave: istruzioni per gli agenti

Sei un gruppo di agenti che sviluppa Winkwave. Leggi tutto prima di scrivere codice.
Salva questo file nel repo come `docs/SPEC.md`: è la fonte di verità.

## 1. Il prodotto

Strumento musicale: si sceglie con lo sguardo (webcam), si suona dal telefono (Pixel 11), i suoni escono da una pagina web su PC Windows 11. Collegamento: cavo USB-C in modalità MIDI.
Deve funzionare per chi fa musica sul serio (modalità Studio) e per chi preme a caso (modalità Gioco).
Interfaccia in italiano. Codice, nomi e commit in inglese.

Regola di design: ogni input ha un solo compito.

| Input | Compito |
|---|---|
| Sguardo | scegliere strumento o parametro |
| Tocco | suonare e confermare |
| Occhi chiusi 500-2000 ms | un solo sì/no (avvia/ferma loop) |
| Inclinazione su/giù | quantità (filtro) |
| Rotazione (giroscopio, con "Centra") | posizione stereo |
| Scuotimento | evento casuale |
| Gesti mani (webcam) | comandi senza telefono |

I movimenti agiscono solo tenendo premuto "Muovi". Quando il telefono viene guardato (sguardo fuori schermo o viso perso), la selezione resta quella precedente.

## 2. Stack e versioni

Versioni fisse. Se una non si installa o non compila, fermati e scrivilo in `docs/STATUS.md` con l'errore. Non cambiarla di tua iniziativa.

- **PC:** Python 3.11, `eyetrax==0.4.0`, `mediapipe==0.10.21`, `numpy<2`, `aiohttp` (file statici + WebSocket), `pytest`. Ambiente con `uv`, `uv.lock` nel repo.
  - mediapipe è fissato per avere build riproducibili. EyeTrax 0.4.0 usa MediaPipe Tasks (FaceLandmarker), non `mp.solutions`.
- **Web:** HTML, CSS, JavaScript a moduli ES, senza framework né build. Tone.js 15.1.22 copiato in `web/vendor/`. Browser: Chrome o Edge (Web MIDI). Test con `node --test`.
- **Android:** Kotlin, View native, niente Compose. Android Gradle Plugin 9.1.0 (Kotlin integrato: non aggiungere `org.jetbrains.kotlin.android`), Gradle 9.3.1, JDK 17, compileSdk e targetSdk 36, minSdk 29.
- **CI:** GitHub Actions con test Python, test JS, test unitari Android e APK debug come artefatto.

Prima di usare una libreria, leggi la sua API nella versione installata. Non inventare funzioni.

## 2b. L'eye tracker: va costruito

Non esiste ancora nessun codice di eye tracking: lo scrivete voi, usando la libreria open source **EyeTrax** (licenza MIT), https://github.com/ck-zhang/EyeTrax . Stima il punto guardato sullo schermo con una normale webcam. Non è un programma finito e non serve hardware speciale.

Prima di scrivere codice, leggete il README e il sorgente della versione installata (`eyetrax==0.4.0`). Uso di base dal README (può riferirsi a una versione diversa, verificatelo):

```python
from eyetrax import GazeEstimator, run_9_point_calibration
import cv2

estimator = GazeEstimator()
run_9_point_calibration(estimator)        # calibrazione a 9 punti
estimator.save_model("gaze_model.pkl")    # poi: load_model
cap = cv2.VideoCapture(0)
while True:
    ok, frame = cap.read()
    if not ok:
        continue
    features, blink = estimator.extract_features(frame)
    if features is not None and not blink:
        x, y = estimator.predict([features])[0]   # pixel dello schermo
```

`gaze.py` deve fare: scelta della webcam, calibrazione, salvataggio e caricamento del modello, filtro `kalman_ema` (cercate nel sorgente come si usa da libreria), coordinate da 0 a 1, stato del viso e degli occhi, invio secondo la sezione 4.

## 3. Struttura

```
winkwave/
  README.md            installazione e avvio su Windows, passo per passo
  docs/SPEC.md  docs/STATUS.md  docs/PROTOCOL.md  docs/TEST_MANUALI.md
  pc/
    pyproject.toml  uv.lock
    winkwave/__main__.py   avvia server e apre il browser
    winkwave/server.py     static + WebSocket
    winkwave/gaze.py       webcam, calibrazione, EyeTrax
    winkwave/hands.py      (M6)
    tests/
  web/
    index.html  style.css  vendor/
    js/main.js  js/midi.js  js/gaze.js  js/audio.js  js/history.js
    js/midifile.js  js/instruments.js  js/modes.js
    instruments.json
    tests/
  android/
    app/src/main/java/.../MainActivity.kt  MidiLink.kt  PadView.kt
    app/src/main/java/.../Layouts.kt  Sensors.kt  Protocol.kt
  .github/workflows/ci.yml
  .gitignore           esclude modelli di calibrazione, immagini webcam, build
```

## 4. Protocollo (copialo in docs/PROTOCOL.md)

**WebSocket** `ws://127.0.0.1:8765/ws`, dal server alla pagina:

```json
{"t":"gaze","x":0.42,"y":0.71,"face":true,"blink":false,"ts":123456}
```

`x` e `y` vanno da 0 a 1 rispetto al monitor principale (attenzione alla scala di Windows). Con `blink` o senza viso, `x` e `y` sono `null`. Il server ascolta solo su 127.0.0.1.

**MIDI telefono → PC**

- Note on/off: canale 1; batteria sul canale 10.
- CC 20 Prendi, CC 21 Modifica (premuto), CC 22 Muovi (premuto), CC 23 Centra: 127 giù, 0 su.
- CC 24 cursore, CC 74 inclinazione, CC 10 rotazione, CC 25 scuotimento.

**MIDI PC → telefono:** SysEx `F0 7D <tipo> <JSON ASCII> F7`.

- tipo `01` = layout: `{"v":1,"id":"drums","kind":"pads","rows":3,"cols":3,"notes":[36,38,42,46,45,48,50,49,51],"labels":[...]}`
- I caratteri non ASCII vanno scritti come `\uXXXX`. Massimo 4 KB.
- I messaggi possono arrivare spezzati: accumula fino a `F7`.

**Android:** il telefono è una periferica. Con `MidiManager` trova la porta USB peripheral; `openInputPort` per inviare al PC, `openOutputPort` per ricevere. Gestisci scollegamento e ricollegamento. L'utente deve scegliere "MIDI" nella notifica USB: l'app lo spiega a schermo se non trova la porta.

## 5. Regole di comportamento

- **Selezione:** la pagina tiene 1 secondo di storia dello sguardo. Una conferma usa la zona guardata (mediana) nei 300 ms precedenti.
- **Occhi chiusi:** si usa la zona di 200 ms prima della chiusura. Soglie regolabili. Un suono conferma. Viso perso non è un battito. Verifica che il `blink` di EyeTrax resti vero per tutta la chiusura; se no, scrivilo in STATUS e calcola l'apertura degli occhi in `gaze.py`.
- **Audio:** pulsante "Avvia" (il browser lo richiede). Latenza minima (`latencyHint: "interactive"`).
- **Cronologia:** registra eventi nota, non audio. Ultimi 30 minuti (regolabili), in IndexedDB. Un frammento finisce dopo 4 s di silenzio. Riascolta, stella (non si cancella), esporta `.mid` (file MIDI standard, tipo 1, una traccia per strumento).
- **Gioco:** scala pentatonica, note quantizzate, pad grandi, "Sorprendimi", "Annulla".
- **Studio:** note cromatiche, quantizzazione opzionale, parametri, editor, mappatura movimenti.
- Cambiare modalità non ferma i loop e non perde nulla.

## 6. Milestone

Una alla volta. Alla fine di ognuna: CI verde, STATUS aggiornato, poi FERMATI e aspetta la revisione.

**M0 · Scheletro.** Struttura, CI, README, PROTOCOL, app vuota che compila.

**M1a · Eye tracker da solo.** `gaze.py` avviabile da terminale: calibra, salva il modello e mostra in una finestra il punto guardato. Niente pagina web né musica.
Accettazione: il punto segue lo sguardo e il modello salvato si ricarica.

**M1b · Test dello sguardo.** `python -m winkwave` apre la pagina: calibrazione (salvabile), filtro `kalman_ema`, 6 riquadri, puntatore. Modalità test: 30 bersagli casuali, percentuale corretta e tempo medio. Test occhi chiusi: 20 chiusure richieste, conta riuscite e falsi positivi.
Accettazione: l'utente ottiene i numeri. Obiettivo indicativo: almeno 90% di zone giuste.

**M2 · Pad e cronologia.** APK con un pad 3x3 via USB MIDI, batteria nella pagina, cronologia con esportazione `.mid`.
Accettazione: ogni tocco suona, nessuna nota bloccata scollegando il cavo, il file esportato si apre in un lettore MIDI.

**M3 · Guarda + tocca e modalità Gioco.** Batteria e synth, "Prendi", layout inviato via SysEx.

**M4 · Sensori e looper.**

**M5 · Studio ed editor** degli strumenti (`instruments.json`, importa/esporta).

**M6 · Gesti delle mani.** Stessa webcam e stesso frame dello sguardo (una sola cattura). Palmo = stop, pollice su = tieni il loop. Mano davanti al viso = sguardo sospeso.

Per ora sviluppa M0, M1a, M1b e M2. M2 non dipende dall'eye tracker.

## 7. Git

- Un branch per milestone (`m1-gaze`), poi pull request verso `main`. Non fare il merge: aspetta la revisione.
- Un commit per ogni compito, piccolo e funzionante, formato Conventional Commits: `feat(pc): ...`, `fix(android): ...`, `test(web): ...`, `docs: ...`, `ci: ...`.
- Mai nel repo: modelli di calibrazione, immagini o video della webcam, chiavi.

## 8. Lavoro tra agenti

- Prima di iniziare una milestone, dividila in compiti in STATUS, ognuno con file coinvolti e criterio di fine.
- Un solo agente per file alla volta. Le interfacce della sezione 4 cambiano solo aggiornando PROTOCOL nello stesso commit.
- Un compito è finito quando i test passano davvero. Non scrivere che qualcosa funziona se non l'hai eseguito.
- Ciò che richiede webcam, telefono o casse va in TEST_MANUALI come passi numerati con risultato atteso.
- STATUS deve dire: fatto, non fatto, non verificato, problemi, decisioni prese.
