# Contribuire a Winkwave

Winkwave è source-available: puoi usarlo, modificarlo e condividerlo per scopi non commerciali, mantenendo la riga `Required Notice` di `LICENSE.md` (autore e link al progetto originale). Le librerie incluse mantengono le loro licenze.

## Come proporre modifiche

1. Apri una issue per le modifiche grandi.
2. Fai un fork, un branch per argomento e una pull request.
3. Commit in inglese, formato Conventional Commits.
4. Esegui i test: `uv run pytest` in `pc/` e `node --test web/tests/*.test.mjs`.

## Aggiungere un dispositivo

Crea un adattatore in `web/js/input/` che invia eventi `{ id, type, value }`, come `keyboard.js`. Non deve sapere cosa farà l'evento: lo decide la mappa.

Non aggiungere immagini della webcam, modelli di calibrazione o chiavi.

## Licenza dei contributi

Inviando un contributo confermi di poterlo fare e accetti che sia distribuito con la licenza del progetto, e che l'autore del progetto possa anche concederlo con altre licenze.
