# Deck Lab

A Magic: The Gathering deck analyzer. Paste a decklist and see:

- **Mana curve**: creatures vs. other spells at each mana value, with the average
- **Lands in opening hand**: exact odds of drawing 0–7 lands (hypergeometric)
- **Colors**: colored mana symbols across all casting costs
- **Card types**: lands, creatures, instants and so on
- **Sample hand**: shuffle, deal 7, and draw cards with real card images
- **Mulligan simulator**: play thousands of hands to see how often you keep 7 (in progress)

Card data and images come from the [Scryfall API](https://scryfall.com/docs/api).

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Decklist format

Accepts the common formats, including Arena and MTGO exports:

```
Deck
4 Lightning Bolt
4x Goblin Guide
1 Sol Ring (CMR) 263

Sideboard
2 Rest in Peace
```

Sideboard cards are left out of the stats and sample hands.

## Project layout

```
src/
  lib/
    parseDeck.ts   text → card counts
    scryfall.ts    card lookups (batched, rate-limited)
    stats.ts       curve, colors, types, land odds, shuffle
    mulligan.ts    mulligan simulator logic
  components/      React views
  App.tsx          page layout
```

Built with React, TypeScript and Vite.
