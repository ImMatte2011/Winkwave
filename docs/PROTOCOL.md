# Protocollo di Comunicazione Winkwave

Definizione ufficiale dei protocolli di comunicazione tra PC, Web e Android (copiato dalla sezione 4 di `docs/SPEC.md`).

## WebSocket `ws://127.0.0.1:8765/ws` (Server PC → Pagina Web)

```json
{"t":"gaze","x":0.42,"y":0.71,"face":true,"blink":false,"ts":123456}
```

- `x` e `y` vanno da 0 a 1 rispetto al monitor principale (attenzione alla scala di Windows).
- Con `blink` o senza viso, `x` e `y` sono `null`.
- Il server ascolta solo su `127.0.0.1`.

## MIDI Telefono → PC

- Note on/off: canale 1; batteria sul canale 10.
- CC 20 Prendi, CC 21 Modifica (premuto), CC 22 Muovi (premuto), CC 23 Centra: 127 giù, 0 su.
- CC 24 cursore, CC 74 inclinazione, CC 10 rotazione, CC 25 scuotimento.

## MIDI PC → Telefono

SysEx `F0 7D <tipo> <JSON ASCII> F7`.
- Tipo `01` = layout: `{"v":1,"id":"drums","kind":"pads","rows":3,"cols":3,"notes":[36,38,42,46,45,48,50,49,51],"labels":[...]}`
- I caratteri non ASCII vanno scritti come `\uXXXX`. Massimo 4 KB.
- I messaggi possono arrivare spezzati: accumula fino a `F7`.
