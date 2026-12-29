# Winkwave: visione e piano

Questo file prevale su `SPEC.md` quando si contraddicono.

Uno studio musicale proprio, modificabile, bello, preciso, usabile sia da chi non sa nulla sia da un professionista, con qualsiasi oggetto come controllo.

## Principi
- Lo studio è una **web app** che funziona da sola su PC o telefono (touch). Pixel, sguardo e accessori sono aggiunte facoltative.
- Due livelli sullo stesso progetto: **Facile** (scala bloccata, a tempo, pochi comandi) e **Studio** (tutto aperto).
- Ogni input passa da adattatore -> router -> azione, e qualsiasi input può fare qualsiasi azione.
- **Più dispositivi e più persone insieme**: ogni controller ha il suo strumento. Anche da soli serve per cambiare suono al volo.
- I campioni si caricano dal web quando servono, non si salvano nel repo.

## Cosa significa "fare musica" (riferimento: BandLab)
| Area | Contenuto | Fase |
|---|---|---|
| Strumenti | synth, strumenti campionati, batteria | 1 |
| Suonare | pad, tastiera, controller, scale, accordi, arpeggiatore, metronomo | 1 |
| Cronologia | ultime note suonate, stella, export MIDI | 1 |
| Looper | tracce a tempo, sovraincisione, annulla | 2 |
| Sampler | registra, taglia, assegna ai pad | 3 |
| Sequencer | step sequencer, piano roll | 3 |
| Mixer ed effetti | volume, pan, EQ, compressore, riverbero, delay | 3 |
| Voce e canto | registrazione, intonazione, cambio di tono, armonie, effetti voce, da canto a note, esercizi vocali | 3-4 |
| Arrangiamento | tracce audio e MIDI su timeline, export WAV | 4 |
| Salvataggio | locale, poi facoltativo su Google Drive | 4 |
| Extra | accordatore, automazioni, mastering | 5 |

## Conversione dei formati
WAV e MIDI si scrivono direttamente. Per importare l'audio si usa la decodifica del browser. `ffmpeg.wasm` solo se servirà un formato che il browser non gestisce (attenzione a licenza e peso).

## Cosa può avere in più di BandLab
Cronologia retroattiva, mappature libere, qualsiasi input, più musicisti sullo stesso PC, plugin di strumenti e dispositivi scritti da chiunque.

Fuori piano per ora: social, distribuzione, collaborazione online, funzioni IA (separazione tracce, voci artificiali).

## Input
Previsti: tastiera, macropad, touch, controller (PS5), Pixel (MIDI, inclinazione, scuotimento), sguardo, battito, testa, occhiale IR, mani da webcam, torri "Jarvis", tappetino a settori, guanti a falangi, sensori sulle dita, voce, neural band.

Proposte: tastiere MIDI vere, beatbox o canticchiare nel microfono, mouse come theremin, oggetti colorati davanti alla webcam, schede ESP32/Arduino (base comune per guanti e sensori).

## Riuso
| Progetto | Licenza | Uso |
|---|---|---|
| [Tone.js](https://github.com/Tonejs/Tone.js) | MIT | motore audio, synth, effetti (incluso) |
| [smplr](https://github.com/danigb/smplr) | MIT | strumenti campionati, caricati online |
| [openDAW](https://github.com/andremichelle/openDAW) | AGPL v3 o commerciale | solo da studiare: non copiare codice |

## Suoni (link, non scaricati)
- [Campioni usati da smplr](https://github.com/smpldsnds): controllare la licenza di ogni raccolta.
- [VCSL](https://github.com/sgossner/VCSL): strumenti, CC0.
- [Freesound](https://freesound.org): licenza diversa per ogni suono.
