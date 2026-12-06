// engine.js — WORDTHIEF core rules. Pure logic, no DOM.
// Deck, dictionary index, move validation, steal detection, scoring,
// turn flow and win checks live here so the UI (ui.js) and the rival
// brain (ai.js) share exactly one source of truth.
(function (global) {
  "use strict";

  var WORDS = (typeof WORDTHIEF_WORDS !== "undefined")
    ? WORDTHIEF_WORDS
    : require("./words.js").WORDS;

  // ---- constants -------------------------------------------------------
  var TARGET_SCORE = 100;
  var MIN_WORD = 3;
  var MAX_WORD = 12;
  var START_FLIP = 8;      // tiles flipped before the first turn
  var OPENING_MAX_POOL = 12; // keep flipping until the first move is playable
  var TURN_FLIP = 1;       // tiles flipped at the start of each turn
  var PASS_FLIP = 1;       // extra tiles flipped when a player passes

  // Scrabble-style tile distribution (98 tiles, no blanks) and face values.
  var TILE_COUNTS = { A:9,B:2,C:2,D:4,E:12,F:2,G:3,H:2,I:9,J:1,K:1,L:4,M:2,
                      N:6,O:8,P:2,Q:1,R:6,S:4,T:6,U:4,V:2,W:2,X:1,Y:2,Z:1 };
  var TILE_VALUES = { A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,
                      N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10 };

  // Points by word length, plus a small bonus for rare letters.
  var LENGTH_POINTS = { 3:3, 4:6, 5:10, 6:15, 7:21, 8:28, 9:36, 10:45, 11:55, 12:66 };
  var RARE_BONUS = { J:3, Q:3, X:3, Z:3, K:2, V:2, B:1, C:1, F:1, H:1, M:1, P:1, W:1, Y:1 };

  // ---- seeded RNG (mulberry32) ----------------------------------------
  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // ---- dictionary ------------------------------------------------------
  // words.js ships 34,781 accepted forms: common base words plus their
  // regular inflections (cats, tried, running, stopped...), each form
  // verified offline against a full English dictionary. The engine just
  // indexes them: a Set for validity, a signature map, and a longest-first
  // list for move search.
  var DICT = new Set();
  var BY_SIGNATURE = new Map(); // sorted letters -> [words]
  var WORD_LIST = [];           // every accepted word, longest first
  (function buildDictionary() {
    WORDS.forEach(function (w) {
      if (w.length >= MIN_WORD && w.length <= MAX_WORD && !DICT.has(w)) {
        DICT.add(w);
        var sig = w.split("").sort().join("");
        if (!BY_SIGNATURE.has(sig)) BY_SIGNATURE.set(sig, []);
        BY_SIGNATURE.get(sig).push(w);
      }
    });
    WORD_LIST = Array.from(DICT).sort(function (a, b) {
      return b.length - a.length || (a < b ? -1 : 1);
    });
  })();

  function isWord(word) { return DICT.has(String(word || "").toLowerCase()); }

  // ---- letter helpers --------------------------------------------------
  function countsOf(str) {
    var c = {};
    var s = String(str).toLowerCase();
    for (var i = 0; i < s.length; i++) c[s[i]] = (c[s[i]] || 0) + 1;
    return c;
  }
  function canForm(word, poolCounts) {
    var need = countsOf(word);
    for (var ch in need) if ((poolCounts[ch] || 0) < need[ch]) return false;
    return true;
  }
  // multiset(a) subset of multiset(b)?
  function isSubset(a, b) {
    var ca = countsOf(a), cb = countsOf(b);
    for (var ch in ca) if ((cb[ch] || 0) < ca[ch]) return false;
    return true;
  }
  // letters of `big` not covered by `small` (multiset difference), "" if none
  function difference(big, small) {
    var cb = countsOf(big), cs = countsOf(small), out = "";
    for (var ch in cb) {
      var n = cb[ch] - (cs[ch] || 0);
      if (n < 0) return null;
      for (var i = 0; i < n; i++) out += ch;
    }
    return out;
  }

  // ---- scoring ---------------------------------------------------------
  function pointsFor(word) {
    var w = String(word).toUpperCase();
    var pts = LENGTH_POINTS[w.length] || 0;
    for (var i = 0; i < w.length; i++) pts += RARE_BONUS[w[i]] || 0;
    return pts;
  }
  // Consecutive scoring turns build a streak bonus: +2, +4, ... capped +10.
  function streakBonus(streak) { return Math.min(10, Math.max(0, streak - 1) * 2); }

  // ---- deck ------------------------------------------------------------
  function buildDeck(rng) {
    var deck = [];
    Object.keys(TILE_COUNTS).forEach(function (ch) {
      for (var i = 0; i < TILE_COUNTS[ch]; i++) deck.push(ch);
    });
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }

  // ---- game state ------------------------------------------------------
  // state = { deck:[], pool:[], words:{you:[{word,points}], rival:[...]},
  //           scores:{you,rival}, streaks:{you,rival}, turn:"you"|"rival",
  //           passes:0, over:false, winner:null, level, daily, seed, log:[] }
  function createGame(options) {
    options = options || {};
    var seed = (options.seed != null) ? options.seed : Math.floor(Math.random() * 1e9);
    var rng = makeRng(seed);
    var state = {
      seed: seed,
      level: options.level || "sneaky",
      daily: !!options.daily,
      deck: buildDeck(rng),
      pool: [],
      words: { you: [], rival: [] },
      scores: { you: 0, rival: 0 },
      streaks: { you: 0, rival: 0 },
      bestStreak: { you: 0, rival: 0 },
      turn: "you",
      passes: 0,
      over: false,
      winner: null,
      hintsLeft: 3,
      log: []
    };
    flipTiles(state, START_FLIP);
    // First-ten-seconds rule: the opening pool must offer a real first
    // move (a claimable word of 4+ letters), so a new player scores on
    // turn one instead of staring at unusable letters. Deterministic:
    // extra flips come from the same seeded deck.
    while (state.pool.length < OPENING_MAX_POOL && state.deck.length > 0 &&
           !findClaims(state).some(function (w) { return w.length >= 4; })) {
      flipTiles(state, 1);
    }
    return state;
  }

  // Race state for the scoreboard: points still needed, who leads, and
  // whether the next big word can end the heist (match point at 80+).
  function raceInfo(state) {
    var youToWin = Math.max(0, TARGET_SCORE - state.scores.you);
    var rivalToWin = Math.max(0, TARGET_SCORE - state.scores.rival);
    var leader = state.scores.you === state.scores.rival ? null
      : (state.scores.you > state.scores.rival ? "you" : "rival");
    return {
      youToWin: youToWin,
      rivalToWin: rivalToWin,
      leader: leader,
      leadBy: Math.abs(state.scores.you - state.scores.rival),
      matchPoint: state.scores.you >= 80 || state.scores.rival >= 80
    };
  }

  function flipTiles(state, n) {
    var flipped = [];
    for (var i = 0; i < n && state.deck.length > 0; i++) {
      var ch = state.deck.pop();
      state.pool.push(ch);
      flipped.push(ch);
    }
    return flipped;
  }

  function poolCounts(state) { return countsOf(state.pool.join("")); }
  function opponentOf(player) { return player === "you" ? "rival" : "you"; }

  function removeFromPool(state, letters) {
    var need = countsOf(letters);
    state.pool = state.pool.filter(function (ch) {
      var k = ch.toLowerCase();
      if (need[k] > 0) { need[k]--; return false; }
      return true;
    });
  }

  // ---- move search -----------------------------------------------------
  // Every dictionary word formable from the pool alone.
  function findClaims(state) {
    var pc = poolCounts(state);
    var poolSize = state.pool.length;
    var out = [];
    for (var i = 0; i < WORD_LIST.length; i++) {
      var w = WORD_LIST[i];
      if (w.length <= poolSize && canForm(w, pc)) out.push(w);
    }
    return out;
  }

  // Every steal available to `player`: take an opponent word, add >=1 pool
  // letter, rearrange into a strictly longer real word.
  function findSteals(state, player) {
    var pc = poolCounts(state);
    var opp = opponentOf(player);
    var out = [];
    state.words[opp].forEach(function (entry) {
      var target = entry.word.toLowerCase();
      var combined = countsOf(target);
      for (var ch in pc) combined[ch] = (combined[ch] || 0) + pc[ch];
      for (var i = 0; i < WORD_LIST.length; i++) {
        var w = WORD_LIST[i];
        if (w.length <= target.length) break; // WORD_LIST is longest-first
        if (!isSubset(target, w)) continue;
        var extra = difference(w, target);
        if (!extra) continue;
        if (canForm(extra, pc)) {
          out.push({ from: entry.word, to: w.toUpperCase(), extra: extra.toUpperCase(),
                     gain: pointsFor(w) + entry.points });
        }
      }
    });
    out.sort(function (a, b) { return b.gain - a.gain; });
    return out;
  }

  // Validate a typed word for `player`. Returns a move descriptor or {error}.
  // A word that both claims and steals resolves as a steal (the fun play).
  function validateMove(state, player, rawWord) {
    var word = String(rawWord || "").trim().toLowerCase();
    if (state.over) return { error: "The game is over." };
    if (word.length < MIN_WORD) return { error: "Words need at least " + MIN_WORD + " letters." };
    if (!/^[a-z]+$/.test(word)) return { error: "Letters only, please." };
    if (!isWord(word)) return { error: "\u201C" + word.toUpperCase() + "\u201D is not in the dictionary." };

    var pc = poolCounts(state);
    var opp = opponentOf(player);
    // steal?
    for (var i = 0; i < state.words[opp].length; i++) {
      var entry = state.words[opp][i];
      var target = entry.word.toLowerCase();
      if (word.length > target.length && isSubset(target, word)) {
        var extra = difference(word, target);
        if (extra && canForm(extra, pc)) {
          return { type: "steal", word: word.toUpperCase(), from: entry.word,
                   extra: extra.toUpperCase(), fromPoints: entry.points };
        }
      }
    }
    // claim?
    if (canForm(word, pc)) return { type: "claim", word: word.toUpperCase() };
    // helpful errors
    for (var j = 0; j < state.words[opp].length; j++) {
      var t2 = state.words[opp][j].word.toLowerCase();
      if (isSubset(t2, word) && word.length > t2.length)
        return { error: "To steal " + t2.toUpperCase() + " you still need pool letters: " +
                 String(difference(word, t2) || "").toUpperCase() + "." };
    }
    return { error: "The pool does not hold those letters yet." };
  }

  // ---- applying moves --------------------------------------------------
  function recomputeScore(state, player) {
    state.scores[player] = state.words[player].reduce(function (s, e) { return s + e.points; }, 0);
  }

  function checkWin(state) {
    ["you", "rival"].forEach(function (p) {
      if (!state.over && state.scores[p] >= TARGET_SCORE) {
        state.over = true; state.winner = p;
      }
    });
  }

  function endByDeck(state) {
    state.over = true;
    if (state.scores.you !== state.scores.rival)
      state.winner = state.scores.you > state.scores.rival ? "you" : "rival";
    else if (state.words.you.length !== state.words.rival.length)
      state.winner = state.words.you.length > state.words.rival.length ? "you" : "rival";
    else {
      var longest = function (list) { return list.reduce(function (m, e) { return Math.max(m, e.word.length); }, 0); };
      var ly = longest(state.words.you), lr = longest(state.words.rival);
      state.winner = ly === lr ? "draw" : (ly > lr ? "you" : "rival");
    }
  }

  // Apply a validated move. Returns an events array for the UI to animate.
  function applyMove(state, player, move) {
    var events = [];
    var opp = opponentOf(player);
    state.streaks[player] += 1;
    state.bestStreak[player] = Math.max(state.bestStreak[player], state.streaks[player]);
    var bonus = streakBonus(state.streaks[player]);
    var pts = pointsFor(move.word) + bonus;

    if (move.type === "steal") {
      var idx = state.words[opp].findIndex(function (e) { return e.word === move.from; });
      var stolen = state.words[opp].splice(idx, 1)[0];
      removeFromPool(state, move.extra);
      state.words[player].push({ word: move.word, points: pts, stolenFrom: move.from });
      events.push({ kind: "steal", player: player, from: move.from, to: move.word,
                    extra: move.extra, points: pts, lostPoints: stolen.points, bonus: bonus });
    } else {
      removeFromPool(state, move.word);
      state.words[player].push({ word: move.word, points: pts });
      events.push({ kind: "claim", player: player, word: move.word, points: pts, bonus: bonus });
    }
    recomputeScore(state, player);
    recomputeScore(state, opp);
    state.passes = 0;
    state.log.push({ player: player, move: move, points: pts });
    checkWin(state);
    if (!state.over) {
      state.turn = opp;
      events.push({ kind: "flip", tiles: flipTiles(state, TURN_FLIP) });
      maybeEndByDeck(state, events);
    }
    return events;
  }

  function applyPass(state, player) {
    var events = [{ kind: "pass", player: player }];
    state.streaks[player] = 0;
    state.passes += 1;
    state.log.push({ player: player, move: { type: "pass" } });
    state.turn = opponentOf(player);
    events.push({ kind: "flip", tiles: flipTiles(state, TURN_FLIP + PASS_FLIP) });
    maybeEndByDeck(state, events);
    return events;
  }

  function hasAnyMove(state, player) {
    return findClaims(state).length > 0 || findSteals(state, player).length > 0;
  }

  function maybeEndByDeck(state, events) {
    if (state.over) return;
    if (state.deck.length === 0 && state.passes >= 2 &&
        !hasAnyMove(state, "you") && !hasAnyMove(state, "rival")) {
      endByDeck(state);
      events.push({ kind: "end", winner: state.winner });
    }
  }

  // Best available move for a player (used by Hint and the rival brain).
  function bestMove(state, player) {
    var steals = findSteals(state, player);
    var claims = findClaims(state);
    var bestClaim = claims.length ? claims[0] : null;
    var claimGain = bestClaim ? pointsFor(bestClaim) : -1;
    if (steals.length && steals[0].gain >= claimGain)
      return { type: "steal", word: steals[0].to, from: steals[0].from, extra: steals[0].extra, gain: steals[0].gain };
    if (bestClaim) return { type: "claim", word: bestClaim.toUpperCase(), gain: claimGain };
    return null;
  }

  var WT = {
    TARGET_SCORE: TARGET_SCORE,
    TILE_VALUES: TILE_VALUES,
    LENGTH_POINTS: LENGTH_POINTS,
    makeRng: makeRng,
    hashString: hashString,
    isWord: isWord,
    pointsFor: pointsFor,
    streakBonus: streakBonus,
    createGame: createGame,
    flipTiles: flipTiles,
    poolCounts: poolCounts,
    opponentOf: opponentOf,
    findClaims: findClaims,
    findSteals: findSteals,
    validateMove: validateMove,
    applyMove: applyMove,
    applyPass: applyPass,
    hasAnyMove: hasAnyMove,
    bestMove: bestMove,
    raceInfo: raceInfo,
    dictionarySize: DICT.size
  };

  global.WT = WT;
  if (typeof module !== "undefined" && module.exports) module.exports = WT;
})(typeof window !== "undefined" ? window : globalThis);
