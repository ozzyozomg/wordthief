// ai.js — the Rival's brain. Three personalities:
//   rookie : Rookie Rival  — plays short words, rarely steals, sometimes passes
//   sneaky : Sneaky Rival  — solid claims, steals when the swing is good
//   master : Master Thief  — hunts steals, denies your best targets, near-optimal
// The brain only picks a move; engine.js validates and applies it.
(function (global) {
  "use strict";
  var WT = global.WT || require("./engine.js");

  var LEVELS = {
    rookie: { name: "Rookie Rival", blunder: 0.45, stealBias: 0.25, maxWord: 6,
              thinkMs: [500, 900], blurb: "Learning the ropes. Beat him to unlock the Sneaky Rival." },
    sneaky: { name: "Sneaky Rival", blunder: 0.15, stealBias: 0.85, maxWord: 9,
              thinkMs: [700, 1200], blurb: "Claims well and steals when it hurts. Beat him to unlock the Master Thief." },
    master: { name: "Master Thief", blunder: 0.02, stealBias: 1.25, maxWord: 12,
              thinkMs: [900, 1600], blurb: "Sees every steal on the table. Good luck." }
  };
  var LEVEL_ORDER = ["rookie", "sneaky", "master"];

  function nextLevel(level) {
    var i = LEVEL_ORDER.indexOf(level);
    return i >= 0 && i < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[i + 1] : null;
  }

  // Choose the rival's move. rng is injectable for deterministic tests.
  function chooseMove(state, rng) {
    rng = rng || Math.random;
    var cfg = LEVELS[state.level] || LEVELS.sneaky;
    var steals = WT.findSteals(state, "rival");
    var claims = WT.findClaims(state).filter(function (w) { return w.length <= cfg.maxWord; });

    var options = [];
    steals.forEach(function (s) {
      options.push({ type: "steal", word: s.to, from: s.from, extra: s.extra,
                     gain: s.gain * cfg.stealBias });
    });
    claims.forEach(function (w) {
      options.push({ type: "claim", word: w.toUpperCase(), gain: WT.pointsFor(w) });
    });
    if (!options.length) return { type: "pass" };

    options.sort(function (a, b) { return b.gain - a.gain; });

    // Master Thief extra: prefer steals that remove the word YOU are most
    // likely to grow (long words with many steal paths) — approximated by
    // preferring steals from longer words when gains are close.
    if (state.level === "master" && options.length > 1) {
      var top = options[0].gain;
      var close = options.filter(function (o) { return o.gain >= top * 0.9; });
      var stealClose = close.filter(function (o) { return o.type === "steal"; })
        .sort(function (a, b) { return b.from.length - a.from.length; });
      if (stealClose.length) return strip(stealClose[0]);
    }

    // Blunder: pick a weaker move (or pass) sometimes, by level.
    if (rng() < cfg.blunder) {
      if (rng() < 0.25) return { type: "pass" };
      var weaker = options.slice(1, Math.min(options.length, 6));
      if (weaker.length) return strip(weaker[Math.floor(rng() * weaker.length)]);
    }
    // Small variety among near-best moves so games don't feel scripted.
    // The Master Thief barely varies: near-best means nearly optimal.
    var best = options[0].gain;
    var window_ = state.level === "master" ? 0.96 : 0.85;
    var near = options.filter(function (o) { return o.gain >= best * window_; });
    return strip(near[Math.floor(rng() * near.length)]);
  }

  function strip(o) {
    return o.type === "steal"
      ? { type: "steal", word: o.word, from: o.from, extra: o.extra }
      : { type: "claim", word: o.word };
  }

  function thinkTime(state, rng) {
    var cfg = LEVELS[state.level] || LEVELS.sneaky;
    var r = (rng || Math.random)();
    return Math.round(cfg.thinkMs[0] + r * (cfg.thinkMs[1] - cfg.thinkMs[0]));
  }

  var AI = { LEVELS: LEVELS, LEVEL_ORDER: LEVEL_ORDER, nextLevel: nextLevel,
             chooseMove: chooseMove, thinkTime: thinkTime };
  global.WT_AI = AI;
  if (typeof module !== "undefined" && module.exports) module.exports = AI;
})(typeof window !== "undefined" ? window : globalThis);
