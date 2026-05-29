# Stavenisko – hra pre deti (4+)

Jednoduchá stavebná hra v prehliadači v slovenčine. Dieťa vyberie projekt (budova, cesta, metro), tapká na **Pracovať!**, plní míľniky, rieši prekážky správnym vozidlom a v obchode kupuje nové stroje za mince.

## Spustenie

```bash
cd "/Users/martinvasko/Library/Mobile Documents/com~apple~CloudDocs/learning-ai/cursor"
npm install
npm run dev
```

Otvor adresu, ktorú vypíše Vite (zvyčajne `http://localhost:5173`), na tablete alebo počítači.

## Build na nasadenie

```bash
npm run build
```

Statické súbory budú v priečinku `dist/` – nahraj ich na ľubovoľný hosting (GitHub Pages, Netlify, …).

## Ako hrať (pre rodiča)

1. **Vyber projekt** – Budova, Cesta alebo Metro.
2. Na stavenisku tapkaj **Pracovať!** – každý tap pridá mince a posunie progress.
3. Pri prekážke vyber správne vozidlo (emoji). Zlé vozidlo nič nestratí – len skús znova.
4. V **Obchode** kúp buldozér, bager, nákladné auto alebo žeriav, keď máš dosť mincí.
5. Po troch krokoch je projekt hotový.

Tlačidlo 🔊/🔇 vpravo hore vypne reč a zvuky.

## Vzdelávacie prvky

- Poradie prác: najprv upratovanie, potom kopanie, potom stavba (podľa projektu).
- Názvy vozidiel a činností sa prečítajú nahlas (Web Speech API, jazyk sk-SK).
- Krátke rady pri každom kroku (napr. „Najprv musíme uklizať pozemok.“).

## Technológie

- Vite + TypeScript
- Canvas 2D (scéna) + HTML (veľké tlačidlá)
- Web Speech API + Web Audio (bez externých súborov zvuku)

## Uložený postup

Mince, vlastnené vozidlá a dokončené projekty sa ukladajú do `localStorage` v prehliadači.
