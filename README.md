# WORDTHIEF — steal words, win the heist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ozzyozomg/wordthief/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ozzyozomg/wordthief/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Race a rival thief to 100 points. Claim words from flipping letter tiles — or steal your rival's words out from under them.**

WORDTHIEF takes the oldest thrill in word games — spotting a word before anyone else — and adds a heist twist: every word on the table can be *stolen*. Take a rival word, add at least one letter from the pool, and rearrange the whole thing into a longer word. Their 4-point CAT becomes your 7-point CART (or 11-point CRATE, or 16-point CRATER). You gain the new word's points *and* they lose the old ones, so a single steal can swing the race by 20 points. No word is ever safe, which means every tile flip can change everything — that's the hook that makes you play one more round.

## How to play

1. **Tiles flip** into a shared letter pool, one at the start of each turn (98-tile deck, Scrabble-style distribution).
2. **Claim** — type a word (or click pool tiles) of 3+ letters using only pool letters. It moves to your loot and scores.
3. **Steal** — the twist. Pick a word in the rival's loot, add ≥1 pool letter, rearrange into a strictly longer real word. Stealable words glow gold with the letter they need, and the claim button turns red to preview the steal and its points.
4. **Score** — length pays steeply (3 letters = 3 pts … 7 = 21, 9 = 36, 10+ = 45+), rare letters (J/Q/X/Z/K/V…) add bonuses, and scoring on consecutive turns builds a streak bonus (+2 per streak level, up to +10).
5. **Pass** flips extra tiles but gives the rival first pick. **Hints** (3 per game) reveal one possible move.
6. **Win** — first to 100 points takes the vault. If the deck runs out, the higher score wins (ties broken by word count, then longest word).

## Why it keeps you playing

- **Stealing creates comebacks.** A 30-point deficit is two good steals away from a lead, so games stay tense to the last tile.
- **Three rival personalities.** The *Rookie Rival* plays short words and rarely steals; the *Sneaky Rival* claims well and steals when it hurts; the *Master Thief* hunts steals and denies your best targets. Beat one to unlock the next.
- **Daily Heist.** A date-seeded deck deals everyone the same game each day, with a persistent streak counter — a reason to come back tomorrow.
- **Readable feedback for every move.** Point popups, a steal banner showing the exact swing ("You +28 · Rival −12" for SNAKE → TREASURE), streak indicators, and specific error messages that teach the rules ("To steal CAT you still need pool letters: R").
- **A generous dictionary.** 34,781 accepted word forms — common words plus their inflections (cats, tried, running, stopped…) — every form verified against a full English dictionary, with proper nouns, brands and abbreviations filtered out, so real words are almost never rejected and fake ones never slip through.

## Controls

- Type letters + **Enter** to claim/steal, or click pool tiles to build a word (click again to remove).
- **Esc** clears the input. Click a glowing rival word to load its steal.
- Buttons: Claim/Steal (live preview), Pass + flip, Hint, New game, Daily Heist, rival level, How to play, sound toggle.

## Architecture (one job per file)

| File | Job |
| --- | --- |
| `game/index.html` | Page structure: score race, rules strip, pool, loot columns, overlays |
| `game/styles.css` | Heist-vault theme, tile flip / steal pulse / confetti animation, responsive layout |
| `game/words.js` | The dictionary: 34,781 verified word forms (frequency-built bases + inflections, cross-checked against a full English dictionary, proper nouns/brands filtered out) |
| `game/engine.js` | Pure rules: seeded deck, dictionary index + inflections, validation, steal detection, scoring, turn flow, win checks |
| `game/ai.js` | The rival brain: three difficulty personalities over the engine's move search |
| `game/audio.js` | Offline WebAudio sound effects (no audio files) |
| `game/storage.js` | localStorage stats, level unlocks, Daily Heist streak |
| `game/ui.js` | Rendering, input, animation, rival-turn theatre, screenshot staging |
| `main.ts` | Grader entry: deterministically copies `game/` + `screenshots/` to the output dir and writes `dossier.json` |

Everything is offline and self-contained: no network, no web fonts, no images, no dependencies. Classic scripts (not modules) so the game runs from `file://` as well as over HTTP.

## Run it

Open `game/index.html` in any desktop browser. That's it.

## Self-test

`node test.mjs` (from this folder) runs the engine test suite: dictionary sanity, claim/steal validation, scoring math, streak bonuses, AI move quality, win-at-100, deck-exhaustion endings, and daily-seed determinism. The grader build is verified by running `main.ts` twice and comparing output hashes (byte-identical).

## Screenshots

`screenshots/` holds real renders of the game at 1280×480: the steal decision moment, the steal celebration, the win screen, and the how-to-play overlay.
