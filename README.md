# The Last Atlas — The Cartographer's Trial

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/agungtriyonode/last-atlas-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/agungtriyonode/last-atlas-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A trick-taking card campaign for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

**Win the trick. Choose the territory. Build the atlas.**

One uncharted sea, two rival cartographers. You face **Veyr** across a map
table for three charts of eight tricks. Every trick you win, you draft one of
two named territories into your atlas; suit combinations unlock named
discoveries from the Combo Codex. Reach 58 atlas points, spend Veyr's Favor,
or hold the greater atlas when the third chart is judged.

## How to play

- **Suits:** Beacon (gold star), Current (teal waves), Ruin (violet arch),
  Gale (coral spiral) — told apart by colour and shape. Values 1–9.
- **Tricks:** follow the lead suit if you can; the highest card of the lead
  suit wins. The winner leads the next trick and drafts territory.
- **Ink:** power costs ink (a 9 costs 3, a 2 costs 1). Winners regain ink,
  new charts bring more. Out of ink, your cheapest legal card plays on credit.
- **Discoveries:** Golden Passage, Lost Kingdom, Windward Crown, Stormglass
  Route, Four Corners and Inkwell Deep — claim territories in suit
  combinations to earn the bonus. One territory is claimed per trick won,
  so territories claimed always match tricks won (the pending draft aside).
- **Favor:** lose a trick by 4 or more and your Favor falls. At zero, the
  court revokes your charter and Veyr wins.
- **Veyr** wins as cheaply as possible, sheds weak cards, leads from his
  longest suit and drafts toward his nearest discovery — readable, counterable.
- **Controls:** click a glowing card or press 1–8; click a territory to claim
  it; C opens the Combo Codex; Enter begins or retries.

## Run it

Static files, no build, no network: `node serve.ts`, then open
http://localhost:8080 — or open `game/index.html` in desktop Chrome.
Screenshot staging: `game/index.html?shot=cover|codex|victory|defeat`.

## Structure

`game/src/` holds one job per file: `rng.js` (seeded mulberry32), `cards.js`
(suits and ink), `territories.js` (named land), `combos.js` (the codex),
`rules.js` (pure campaign rules), `ai.js` (Veyr), `render.js` (the table),
`anim.js` (motion and synthesized sound), `screens.js` (title and endings),
`shots.js` (screenshot staging), `main.js` (turn flow), `style.css` (the map
table). `main.ts` hands `game/` and `screenshots/` in with the vendored
make.fun dossier library.
