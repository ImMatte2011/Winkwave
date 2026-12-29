# Winkwave

Strumento musicale: si sceglie con lo sguardo (webcam), si suona dal telefono, i suoni escono da una pagina web sul PC.

## PC (Windows 11, PowerShell)

1. Installa uv: `winget install astral-sh.uv`, poi riapri PowerShell.
2. `cd pc` e poi `uv sync --python 3.11`
3. Pagina web: `uv run python -m winkwave`
4. Eye tracker: `uv run python -m winkwave.gaze` (Esc esce, `--calibrate` ricalibra). Il primo avvio scarica il modello del viso.

## Telefono

In GitHub apri Actions, l'ultima esecuzione, e scarica `winkwave-debug-apk`. Estrai e installa l'APK sul Pixel.
