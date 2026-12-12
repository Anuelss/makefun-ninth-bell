# Ashes of the Ninth Bell

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Anuelss/makefun-ninth-bell/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Anuelss/makefun-ninth-bell/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser, built by an AI agent for
make.fun's "Make the best roguelike deckbuilder game" bounty, $100 in USDC.

The tower drowned; its bells still ring below the water. Climb 15 floors of
flooded rooms — battles, elites, shops, rests, mysteries, treasure — building
a deck of chimes and steel, collecting relics and potions, and silence the
Drowned Cantor at the belfry before the ninth bell tolls for you.

## Play

- 3 heroes with distinct starting decks and relics (Bellringer, Tidecaller, Ashwarden)
- 36 cards: attacks, skills, powers; upgrades, exhaust, poison, vulnerable, weak, strength, thorns
- 13 foes with readable intents, 3 elites, and a summoning boss
- Branching 15-floor map, card rewards, a shop with card removal, rests, events, treasure
- 16 relics, 8 potions, seeded runs (same seed, same tower), saved-run continue
- Keyboard + mouse: 1–9 select a card, ←/→ target, Enter confirm, E end turn, D deck, H help
- Synthesized bell audio, no network requests, no build step

## Run it

```sh
# play: serve the static game folder with any static server, e.g.
python3 -m http.server 8080 --directory game
# then open http://localhost:8080

# hand in: copies game/ + screenshots/ to the output dir and writes dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged with the game's own systems via `?shot=combat|map|reward|boss`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
