# Winkwave: visione e piano

Questo file prevale su `SPEC.md` quando si contraddicono.

Uno studio musicale proprio, modificabile, bello, preciso, usabile sia da chi non sa nulla sia da un professionista, con qualsiasi oggetto come controllo.

## Principi
- Lo studio è una **web app** che funziona da sola su PC o telefono (touch). Pixel, sguardo e accessori sono aggiunte facoltative.
- Due livelli sullo stesso progetto: **Facile** (scala bloccata, a tempo, pochi comandi) e **Studio** (tutto aperto).
- Ogni input passa da adattatore -> router -> azione.
- I campioni si caricano dal web quando servono, non si salvano nel repo.

## Cosa significa "fare musica" (riferimento: BandLab)
| Area | Contenuto | Fase |
|---|---|---|
| Strumenti | synth, strumenti campionati, batteria | 1 |
| Suonare | pad, tastiera, scale, accordi, arpeggiatore, metronomo | 1 |
| Cronologia | ultime note suonate, stella, export MIDI | 1 |
| Looper | tracce a tempo, sovraincisione, annulla | 2 |
| Sampler | registra, taglia, assegna ai pad | 3 |
| Sequencer | step sequencer, piano roll | 3 |
| Mixer ed effetti | volume, pan, EQ, compressore, riverbero, delay | 3 |
| Arrangiamento | tracce audio e MIDI su timeline, salvataggio, export WAV | 4 |
| Extra | accordatore, intonazione voce, automazioni, mastering | 5 |

## Cosa può avere in più di BandLab
Cronologia retroattiva, mappature libere, qualsiasi input, uso offline delle parti proprie, plugin di strumenti e dispositivi scritti da chiunque.

Fuori piano per ora: social, cloud, distribuzione, collaborazione online, funzioni IA (separazione tracce, voci).

## Input
Previsti: tastiera, macropad, touch, Pixel (MIDI, inclinazione, scuotimento), sguardo, battito, testa, occhiale IR, mani da webcam, torri "Jarvis", tappetino a settori, guanti a falangi, sensori sulle dita, voce, neural band.

Proposte nuove: gamepad, tastiere MIDI vere, beatbox o canticchiare nel microfono (diventa note), mouse come theremin, oggetti colorati davanti alla webcam, schede ESP32/Arduino (base comune per guanti e sensori).

## Riuso
| Progetto | Licenza | Uso |
|---|---|---|
| [Tone.js](https://github.com/Tonejs/Tone.js) | MIT | motore audio, synth, effetti (già incluso) |
| [smplr](https://github.com/danigb/smplr) | MIT | strumenti e batterie campionate, caricati online |
| [openDAW](https://github.com/andremichelle/openDAW) | AGPL v3 o commerciale | solo da studiare: non copiare codice, è incompatibile con la nostra licenza |

## Suoni (link, non scaricati)
- [Campioni usati da smplr](https://github.com/smpldsnds): controllare la licenza di ogni raccolta.
- [VCSL](https://github.com/sgossner/VCSL): strumenti, CC0.
- [Freesound](https://freesound.org): licenza diversa per ogni suono.
