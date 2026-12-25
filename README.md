# Páka

Tréninkový deník pro iPhone místo Hevy. Navíc má záložku Learning s pákami svalů a cviky, které Hevy nezná (Keenan flaps, Toosa curl, TNF press).

**Spuštění na počítači:** `node test/serve.mjs` a otevřít `http://localhost:5180`.
**Na iPhonu:** otevřít v Safari https://kulamartin-source.github.io/sbl/, pak Sdílet a Přidat na plochu. Import z Hevy dělat až v aplikaci na ploše, má jiné úložiště než Safari.

Data jsou jen v telefonu (IndexedDB). Záloha a obnovení jsou v Progresu.

## Co umí
- **Trénink:** rutiny, zápis sérií s RIR, minulé váhy předvyplněné, zahřívací série, pauza se zvukem. Při zamčeném telefonu pauza nepípne, webová aplikace to bez serveru neumí.
- **Learning:** 15 svalů po vláknech, 72 cviků se setupem, grafy pák, verdikt a co z něj je změřené a co odhad.
- **Progres:** týdenní série podle vláken (přímá 1, nepřímá 0,5), odhad maxima, import z Hevy, záloha.

## Soubory
- `js/levers.js` naměřené páky a výpočty z nich, `js/muscles.js` stránky svalů a zdroje, `js/exercises.js` knihovna cviků, `js/draw.js` nákresy
- `js/hevy.js` import CSV, `js/stats.js` objem a odhad maxima, `js/store.js` ukládání
- `js/v-train.js`, `js/v-learn.js`, `js/v-progress.js` obrazovky, `js/ui.js` dialogy a hledání, `js/app.js` směrování
- Testy: `node --test test/`
- Nasazení: `node test/stamp.mjs`, commit a push do `main`, zbytek udělá GitHub Pages. Stamp přepíše v `sw.js` verzi a seznam souborů, bez toho telefon novou verzi nestáhne.
