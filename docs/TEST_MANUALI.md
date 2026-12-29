# Test manuali

## M1a
1. `uv run python -m winkwave.gaze`: completa la calibrazione. Atteso: il pallino segue lo sguardo.
2. Chiudi e riavvia. Atteso: nessuna nuova calibrazione.
3. Chiudi gli occhi per 2 secondi. Atteso: "Occhi chiusi" per tutta la durata.

## M1b
1. `uv run python -m winkwave`, poi "Test sguardo" (F11 per schermo intero). Atteso: percentuale e tempo.
2. "Test occhi chiusi". Atteso: riuscite su 20 e falsi positivi.
