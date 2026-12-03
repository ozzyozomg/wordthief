// storage.js — persistent stats and the Daily Heist streak (localStorage).
// Everything is local; the game never touches the network.
(function (global) {
  "use strict";
  var KEY = "wordthief.stats.v1";

  function defaults() {
    return {
      played: 0, won: 0, lost: 0, drawn: 0,
      bestScore: 0, longestWord: "", bestSteal: "", bestStreak: 0,
      unlockedLevel: "rookie",
      daily: { lastDate: "", streak: 0, bestStreak: 0, playedToday: false, wonToday: false },
      muted: false
    };
  }

  function load() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(KEY);
      if (!raw) return defaults();
      var data = JSON.parse(raw);
      var d = defaults();
      for (var k in d) if (data[k] !== undefined) d[k] = data[k];
      return d;
    } catch (e) { return defaults(); }
  }

  function save(stats) {
    try {
      if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(stats));
    } catch (e) { /* private mode etc. — stats just won't persist */ }
  }

  function todayKey(date) {
    var d = date || new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  // Record a finished game. Returns { newUnlock } when a rival level opens.
  function recordGame(stats, state, AI) {
    stats.played += 1;
    var youWon = state.winner === "you";
    if (youWon) stats.won += 1;
    else if (state.winner === "draw") stats.drawn += 1;
    else stats.lost += 1;
    stats.bestScore = Math.max(stats.bestScore, state.scores.you);
    stats.bestStreak = Math.max(stats.bestStreak, state.bestStreak.you);
    state.words.you.forEach(function (e) {
      if (e.word.length > stats.longestWord.length) stats.longestWord = e.word;
      if (e.stolenFrom && e.word.length > stats.bestSteal.length)
        stats.bestSteal = e.stolenFrom + " \u2192 " + e.word;
    });
    var newUnlock = null;
    if (youWon && AI) {
      var next = AI.nextLevel(state.level);
      var order = AI.LEVEL_ORDER;
      if (next && order.indexOf(next) > order.indexOf(stats.unlockedLevel)) {
        stats.unlockedLevel = next;
        newUnlock = next;
      }
    }
    if (state.daily) {
      var today = todayKey();
      if (stats.daily.lastDate !== today) {
        var yesterday = todayKey(new Date(Date.now() - 86400000));
        stats.daily.streak = (stats.daily.lastDate === yesterday) ? stats.daily.streak + 1 : 1;
        stats.daily.bestStreak = Math.max(stats.daily.bestStreak, stats.daily.streak);
        stats.daily.lastDate = today;
      }
      stats.daily.playedToday = true;
      if (youWon) stats.daily.wonToday = true;
    }
    save(stats);
    return { newUnlock: newUnlock };
  }

  var STORE = { load: load, save: save, recordGame: recordGame, todayKey: todayKey };
  global.WT_STORE = STORE;
  if (typeof module !== "undefined" && module.exports) module.exports = STORE;
})(typeof window !== "undefined" ? window : globalThis);
