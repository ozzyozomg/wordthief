# WORDTHIEF — steal words, win the heist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ozzyozomg/wordthief/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ozzyozomg/wordthief/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Race a rival thief to 100 points. Claim words from flipping letter tiles — or steal your rival's words out from under them. Every word you loot teaches you what it means.**

WORDTHIEF takes the oldest thrill in word games — spotting a word before anyone else — and adds a heist twist: every word on the table can be *stolen*. Take a rival word, add at least one letter from the pool, and rearrange the whole thing into a longer word. Their 16-point WINTER becomes your 22-point WRITTEN: you gain the new word's points *and* they lose the old ones, a 38-point swing from one added letter. No word is ever safe, which means every tile flip can change everything — that's the hook that makes you play one more round. And because every looted word shows its Chinese meaning (PLANET · 行星, WRITTEN · 已写的), a heist doubles as vocabulary practice: the win screen reviews every word the game taught you.

## How to play

1. **Tiles flip** into a shared letter pool (98-tile deck, Scrabble-style distribution). The opening deal always contains a claimable 4+ letter word, so your first move scores.
2. **Claim** — type a word (or click pool tiles) of 3+ letters using only pool letters. It moves to your loot, scores, and shows its meaning.
3. **Steal** — the twist. Pick a word in the rival's loot, add ≥1 pool letter, rearrange into a strictly longer real word. Stealable words glow gold with the full priced tag ("+T → WRITTEN · swing 38"); the best steal is flagged, and one click loads it.
4. **Score** — length pays steeply (3 letters = 3 pts … 7 = 21, 9 = 36, 10+ = 45+), rare letters (J/Q/X/Z/K/V…) add bonuses, and scoring on consecutive turns builds a streak bonus (+2 per streak level, up to +10). The race line always shows how many points each side still needs; at 80+ it pulses MATCH POINT.
5. **Pass** flips extra tiles but gives the rival first pick. **Hints** (3 per game) reveal one possible move, meaning included.
6. **Win** — first to 100 points takes the vault. If the deck runs out, the higher score wins (ties broken by word count, then longest word). The win screen lists every word you learned this heist.

## Why it keeps you playing

- **Stealing creates comebacks.** A 30-point deficit is one good steal away from a lead, so games stay tense to the last tile. The live move preview prices every steal before you commit ("STEAL WINTER + T → WRITTEN · You +26 · Rival −16 · SWING 42").
- **You always know the objective.** A coach bar walks you through the game: Step 1 claim your first word (it even tells you how long the hidden word is), Step 2 watch for gold steals, then live race callouts and match-point warnings. No dead first ten seconds.
- **Learn while you loot.** 1,000+ common words carry Chinese glosses on their loot cards, in steal banners, and in the end-of-game review list; a 📚 counter tracks words learned this heist. English practice with a scoreboard — a reason to play daily that pure anagram games don't have.
- **Three rival personalities.** The *Rookie Rival* plays short words and rarely steals; the *Sneaky Rival* claims well and steals when it hurts; the *Master Thief* hunts steals and denies your best targets. Beat one to unlock the next.
- **Daily Heist.** A date-seeded deck deals everyone the same game each day, with a persistent streak counter — a reason to come back tomorrow.
- **Readable feedback for every move.** Point popups, a steal banner showing the exact swing and the new word's meaning, streak indicators, and specific error messages that teach the rules ("To steal CAT you still need pool letters: R").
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
| `game/gloss.js` | Learn-while-you-loot: Chinese glosses for 1,000+ common words with inflection fallback (cats → CAT, running → RUN), shown on loot cards, steal banners and the win-screen review list |
| `game/engine.js` | Pure rules: seeded deck with a guaranteed playable opening, dictionary index + inflections, validation, steal detection, scoring, race state (points-to-win, match point), turn flow, win checks |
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
