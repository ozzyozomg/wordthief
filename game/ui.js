// ui.js — rendering, input and animation. All rules live in engine.js;
// this file only shows state, collects the player's word, and plays the
// rival's turn with a little theatre (banners, popups, confetti).
(function () {
  "use strict";
  var WT = window.WT, AI = window.WT_AI, SFX = window.WT_SFX, STORE = window.WT_STORE;

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    pool: $("pool"), input: $("wordInput"), claimBtn: $("claimBtn"), passBtn: $("passBtn"),
    hintBtn: $("hintBtn"), feedback: $("feedback"), turnLine: $("turnLine"), streakLine: $("streakLine"),
    wordsYou: $("wordsYou"), wordsRival: $("wordsRival"),
    scoreYou: $("scoreYou"), scoreRival: $("scoreRival"), ptsYou: $("ptsYou"), ptsRival: $("ptsRival"),
    barYou: $("barYou"), barRival: $("barRival"), deckCount: $("deckCount"),
    levelBadge: $("levelBadge"), modeBadge: $("modeBadge"), dailyStreak: $("dailyStreak"),
    levelSelect: $("levelSelect"), statsLine: $("statsLine"),
    helpOverlay: $("helpOverlay"), winOverlay: $("winOverlay"),
    winTitle: $("winTitle"), winScore: $("winScore"), winStats: $("winStats"), winNote: $("winNote"),
    confetti: $("confetti"), bannerHost: $("bannerHost"), muteBtn: $("muteBtn")
  };

  var stats = STORE.load();
  var state = null;
  var busy = false;        // rival is thinking / animating
  var recorded = false;    // stats recorded for this game?
  var staged = false;      // screenshot staging: no timers
  var lastFlipped = [];    // tiles to animate on next render

  SFX.setMuted(!!stats.muted);
  els.muteBtn.textContent = "Sound: " + (stats.muted ? "off" : "on");

  // ---------- rendering -------------------------------------------------
  function tileUsedFlags() {
    // Greedily match input letters against pool tiles, left to right.
    var need = {};
    var w = els.input.value.toUpperCase();
    for (var i = 0; i < w.length; i++) need[w[i]] = (need[w[i]] || 0) + 1;
    return state.pool.map(function (ch) {
      if (need[ch] > 0) { need[ch]--; return true; }
      return false;
    });
  }

  function renderPool() {
    els.pool.innerHTML = "";
    if (!state.pool.length) {
      els.pool.innerHTML = '<div class="pool-empty">The pool is empty — pass to flip more tiles.</div>';
      return;
    }
    var used = tileUsedFlags();
    var flipSet = {};
    lastFlipped.forEach(function (ch) { flipSet[ch] = (flipSet[ch] || 0) + 1; });
    state.pool.forEach(function (ch, i) {
      var t = document.createElement("div");
      t.className = "tile" + (used[i] ? " used" : "");
      if (flipSet[ch] > 0) { t.classList.add("flip"); flipSet[ch]--; }
      t.innerHTML = ch + "<small>" + WT.TILE_VALUES[ch] + "</small>";
      t.title = "Click to use " + ch;
      t.addEventListener("click", function () { onTileClick(i); });
      els.pool.appendChild(t);
    });
    lastFlipped = [];
    els.deckCount.textContent = state.deck.length;
  }

  function renderWords() {
    var steals = state.over ? [] : WT.findSteals(state, "you");
    var stealable = {};
    // Tag each stealable word with its easiest steal (fewest pool letters
    // to add, best gain on ties) — the one a player can spot at a glance.
    steals.forEach(function (s) {
      var cur = stealable[s.from];
      if (!cur || s.extra.length < cur.extra.length ||
          (s.extra.length === cur.extra.length && s.gain > cur.gain)) stealable[s.from] = s;
    });
    renderList(els.wordsYou, state.words.you, null);
    renderList(els.wordsRival, state.words.rival, stealable);
  }

  function renderList(host, list, stealable) {
    host.innerHTML = "";
    if (!list.length) {
      host.innerHTML = '<div class="empty-note">' +
        (stealable ? "No rival words yet.<br>Claim fast — then guard your loot." :
                     "No words yet.<br>Claim one from the pool!") + "</div>";
      return;
    }
    list.slice().sort(function (a, b) { return b.points - a.points; }).forEach(function (e) {
      var card = document.createElement("div");
      var canSteal = stealable && stealable[e.word];
      card.className = "card" + (e.stolenFrom ? " stolen" : "") + (canSteal ? " stealable" : "");
      var left = "<span>" + e.word +
        (e.stolenFrom ? '<span class="from">stolen from ' + e.stolenFrom + "</span>" : "") + "</span>";
      var right = canSteal
        ? '<span class="tag">STEAL? +' + stealable[e.word].extra + "</span>"
        : '<span class="p">+' + e.points + "</span>";
      card.innerHTML = left + right;
      if (canSteal) {
        card.title = "Steal it: " + e.word + " + " + stealable[e.word].extra + " → " + stealable[e.word].to;
        card.addEventListener("click", function () {
          els.input.value = stealable[e.word].to;
          onInput();
          els.input.focus();
        });
      }
      host.appendChild(card);
    });
  }

  function renderScores() {
    els.scoreYou.textContent = state.scores.you;
    els.scoreRival.textContent = state.scores.rival;
    els.ptsYou.textContent = state.scores.you;
    els.ptsRival.textContent = state.scores.rival;
    els.barYou.style.width = Math.min(100, state.scores.you) + "%";
    els.barRival.style.width = Math.min(100, state.scores.rival) + "%";
    els.levelBadge.textContent = AI.LEVELS[state.level].name;
    els.modeBadge.hidden = !state.daily;
    els.dailyStreak.textContent = stats.daily.streak;
    var streak = state.streaks.you;
    els.streakLine.textContent = streak >= 2
      ? "🔥 Streak ×" + streak + " (+" + WT.streakBonus(streak + 1) + " next word)" : "";
    els.hintBtn.textContent = "Hint (" + state.hintsLeft + ")";
    els.hintBtn.disabled = state.hintsLeft <= 0 || busy || state.over || state.turn !== "you";
    els.passBtn.disabled = busy || state.over || state.turn !== "you";
    els.claimBtn.disabled = busy || state.over || state.turn !== "you";
    els.input.disabled = busy || state.over || state.turn !== "you";
  }

  function renderTurn() {
    if (state.over) {
      els.turnLine.textContent = state.winner === "you" ? "🏆 You win the heist!" :
        state.winner === "draw" ? "🤝 A draw — honours even." : "💀 The rival takes the vault.";
      els.turnLine.className = "turn " + (state.winner === "rival" ? "rival" : "you");
    } else if (state.turn === "you") {
      els.turnLine.textContent = "Your move — claim or steal";
      els.turnLine.className = "turn you";
    } else {
      els.turnLine.textContent = "Rival is scheming…";
      els.turnLine.className = "turn rival";
    }
  }

  function renderStatsLine() {
    var parts = ["Games " + stats.played, "Wins " + stats.won, "Best score " + stats.bestScore];
    if (stats.longestWord) parts.push("Longest word: " + stats.longestWord);
    if (stats.bestSteal) parts.push("Best steal: " + stats.bestSteal);
    els.statsLine.textContent = parts.join(" · ");
  }

  function renderAll() {
    renderPool(); renderWords(); renderScores(); renderTurn(); renderStatsLine();
  }

  function setFeedback(text, kind) {
    els.feedback.textContent = text || "";
    els.feedback.className = "feedback" + (kind ? " " + kind : "");
  }

  // ---------- effects ---------------------------------------------------
  function popup(text, anchorEl, neg) {
    var r = anchorEl.getBoundingClientRect();
    var p = document.createElement("div");
    p.className = "popup" + (neg ? " neg" : "");
    p.textContent = text;
    p.style.left = (r.left + r.width / 2 - 20) + "px";
    p.style.top = (r.top + 22) + "px"; // start below the score so the float-up stays on screen
    document.body.appendChild(p);
    setTimeout(function () { p.remove(); }, 1450);
  }

  function showStealBanner(player, from, to, points, lostPoints, persist) {
    els.bannerHost.innerHTML = "";
    var b = document.createElement("div");
    b.className = "steal-banner";
    b.innerHTML = '<div class="big">' + (player === "you" ? "STOLEN!" : "YOUR WORD WAS STOLEN!") + "</div>" +
      '<div class="detail">' + from + ' <span class="arr">→</span> ' + to +
      (player === "you"
        ? " &nbsp;·&nbsp; You +" + points + " · Rival −" + lostPoints
        : " &nbsp;·&nbsp; Rival +" + points + " · You −" + lostPoints) + "</div>";
    els.bannerHost.appendChild(b);
    if (!persist) setTimeout(function () { b.remove(); }, 1900);
  }

  function confetti() {
    els.confetti.hidden = false;
    els.confetti.innerHTML = "";
    var colors = ["#f5c542", "#2dd4bf", "#fb7185", "#f4ecd8", "#818cf8"];
    for (var i = 0; i < 90; i++) {
      var piece = document.createElement("i");
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = (2.2 + Math.random() * 2.4) + "s";
      piece.style.animationDelay = (Math.random() * 0.7) + "s";
      piece.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      els.confetti.appendChild(piece);
    }
    setTimeout(function () { els.confetti.hidden = true; }, 5200);
  }

  // ---------- game flow -------------------------------------------------
  function startGame(opts) {
    state = WT.createGame(opts || {});
    els.levelSelect.value = state.level;
    recorded = false;
    busy = false;
    lastFlipped = state.pool.slice();
    els.input.value = "";
    els.winOverlay.hidden = true;
    els.bannerHost.innerHTML = "";
    setFeedback(state.daily
      ? "Daily Heist — everyone gets this same deck today. Good hunting!"
      : "Tiles flipped! Claim a word from the pool to start looting.", "gold");
    SFX.flip();
    renderAll();
    updateClaimButton();
    els.input.focus();
  }

  function playEvents(events, player) {
    events.forEach(function (ev) {
      if (ev.kind === "flip") { lastFlipped = ev.tiles.slice(); if (ev.tiles.length) SFX.flip(); }
      if (ev.kind === "claim") {
        if (player === "you") { SFX.claim(); popup("+" + ev.points, els.scoreYou); }
        else { SFX.rival(); popup("+" + ev.points, els.scoreRival); }
      }
      if (ev.kind === "steal") {
        SFX.steal();
        showStealBanner(player, ev.from, ev.to, ev.points, ev.lostPoints, staged);
        popup("+" + ev.points, player === "you" ? els.scoreYou : els.scoreRival);
        popup("−" + ev.lostPoints, player === "you" ? els.scoreRival : els.scoreYou, true);
      }
      if (ev.kind === "pass") SFX.pass();
    });
  }

  function afterMove(events, player) {
    playEvents(events, player);
    renderAll();
    updateClaimButton();
    if (state.over) { finishGame(); return; }
    if (state.turn === "rival" && !staged) {
      busy = true;
      renderScores(); renderTurn();
      setTimeout(rivalTurn, AI.thinkTime(state));
    }
  }

  function rivalTurn() {
    if (state.over) { busy = false; return; }
    var move = AI.chooseMove(state);
    var events;
    if (move.type === "pass") {
      events = WT.applyPass(state, "rival");
      setFeedback("Rival passes and flips more tiles. Your move!", "");
    } else {
      var valid = WT.validateMove(state, "rival", move.word);
      if (valid.error) { events = WT.applyPass(state, "rival"); }
      else {
        events = WT.applyMove(state, "rival", valid);
        if (valid.type === "steal")
          setFeedback("Rival stole your " + valid.from + " and made " + valid.word + "! Steal it back — add a letter.", "bad");
        else setFeedback("Rival claimed " + valid.word + ". Your move!", "");
      }
    }
    busy = false;
    afterMove(events, "rival");
  }

  function finishGame() {
    renderAll();
    var unlock = null;
    if (!recorded) {
      recorded = true;
      unlock = STORE.recordGame(stats, state, AI).newUnlock;
      refreshLevelOptions();
    }
    var you = state.winner === "you";
    if (you) { SFX.win(); confetti(); } else if (state.winner === "rival") SFX.lose();
    els.winTitle.innerHTML = you ? 'HEIST <span class="gold">COMPLETE!</span>' :
      state.winner === "draw" ? 'HONOURS <span class="gold">EVEN</span>' : 'VAULT <span class="gold">LOST</span>';
    els.winScore.innerHTML = '<span class="you">You ' + state.scores.you + '</span> — <span class="rival">' + state.scores.rival + " Rival</span>";
    var longest = state.words.you.reduce(function (m, e) { return e.word.length > m.length ? e.word : m; }, "—");
    var steals = state.words.you.filter(function (e) { return e.stolenFrom; }).length;
    els.winStats.innerHTML =
      stat(state.words.you.length, "WORDS LOOTED") +
      stat(steals, "STEALS") +
      stat(longest, "LONGEST WORD") +
      stat("×" + state.bestStreak.you, "BEST STREAK");
    els.winNote.textContent = unlock
      ? "🏆 New rival unlocked: " + AI.LEVELS[unlock].name + "! " + AI.LEVELS[unlock].blurb
      : you ? "The vault is yours. Fancy a harder rival?"
      : state.winner === "draw" ? "Dead heat. One more heist?"
      : "The rival slipped away with the loot. Rematch?";
    setTimeout(function () { els.winOverlay.hidden = false; renderStatsLine(); }, staged ? 0 : 900);
  }
  function stat(v, label) { return '<div class="stat"><b>' + v + "</b><span>" + label + "</span></div>"; }

  // ---------- input -----------------------------------------------------
  function onTileClick(i) {
    if (busy || state.over || state.turn !== "you") return;
    var used = tileUsedFlags();
    var ch = state.pool[i];
    var w = els.input.value.toUpperCase();
    if (used[i]) {
      var idx = w.lastIndexOf(ch);
      if (idx >= 0) w = w.slice(0, idx) + w.slice(idx + 1);
    } else {
      w += ch;
    }
    els.input.value = w;
    SFX.select();
    onInput();
    els.input.focus();
  }

  function onInput() {
    els.input.value = els.input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 12);
    renderPool();
    updateClaimButton();
  }

  function updateClaimButton() {
    var w = els.input.value.trim();
    els.claimBtn.classList.remove("steal-mode");
    if (!w || state.turn !== "you" || state.over) { els.claimBtn.textContent = "Claim word"; return; }
    var v = WT.validateMove(state, "you", w);
    if (v.error) { els.claimBtn.textContent = "Claim word"; return; }
    var pts = WT.pointsFor(v.word) + WT.streakBonus(state.streaks.you + 1);
    if (v.type === "steal") {
      els.claimBtn.textContent = "STEAL " + v.from + " → " + v.word + " (+" + pts + ")";
      els.claimBtn.classList.add("steal-mode");
    } else {
      els.claimBtn.textContent = "Claim " + v.word + " (+" + pts + ")";
    }
  }

  function submitWord() {
    if (busy || state.over || state.turn !== "you") return;
    var v = WT.validateMove(state, "you", els.input.value);
    if (v.error) {
      SFX.denied();
      els.input.classList.remove("shake"); void els.input.offsetWidth;
      els.input.classList.add("shake");
      setFeedback(v.error, "bad");
      return;
    }
    els.input.value = "";
    var events = WT.applyMove(state, "you", v);
    var ev = events[0];
    if (v.type === "steal")
      setFeedback("Stolen! " + v.from + " → " + v.word + " (+" + ev.points + ")" +
        (ev.bonus ? " — includes +" + ev.bonus + " streak bonus" : ""), "gold");
    else
      setFeedback("Claimed " + v.word + " (+" + ev.points + ")" +
        (ev.bonus ? " — streak bonus +" + ev.bonus : "") + ". Rival's turn…", "good");
    afterMove(events, "you");
  }

  function doPass() {
    if (busy || state.over || state.turn !== "you") return;
    els.input.value = "";
    var events = WT.applyPass(state, "you");
    setFeedback("You pass and flip extra tiles. Rival's turn…", "");
    afterMove(events, "you");
  }

  function doHint() {
    if (busy || state.over || state.turn !== "you" || state.hintsLeft <= 0) return;
    var best = WT.bestMove(state, "you");
    if (!best) { setFeedback("No move on the table — pass to flip more tiles.", "bad"); return; }
    state.hintsLeft -= 1;
    els.input.value = best.word;
    SFX.select();
    onInput();
    setFeedback(best.type === "steal"
      ? "Hint: steal " + best.from + " → " + best.word + " (add " + best.extra + "). Press Enter!"
      : "Hint: claim " + best.word + ". Press Enter!", "gold");
    renderScores();
  }

  // ---------- menu / levels ---------------------------------------------
  function refreshLevelOptions() {
    var order = AI.LEVEL_ORDER;
    var unlockedIdx = order.indexOf(stats.unlockedLevel);
    Array.prototype.forEach.call(els.levelSelect.options, function (opt) {
      var locked = order.indexOf(opt.value) > unlockedIdx;
      opt.disabled = locked;
      opt.textContent = AI.LEVELS[opt.value].name + (locked ? " 🔒" : "");
    });
  }

  function startDaily() {
    var seed = WT.hashString("wordthief-daily-" + STORE.todayKey());
    startGame({ seed: seed, level: "sneaky", daily: true });
  }

  // ---------- screenshot staging (deterministic demo states) ------------
  function stage(name) {
    staged = true;
    stats = STORE.load();
    stats.played = 12; stats.won = 8; stats.bestScore = 112;
    stats.longestWord = "TREASURE"; stats.bestSteal = "CAT → CRATER";
    stats.daily.streak = 4; stats.unlockedLevel = "master";
    refreshLevelOptions();

    state = WT.createGame({ seed: 20261206, level: "sneaky" });
    els.levelSelect.value = state.level;
    state.pool = ["R", "A", "E", "S", "T", "O", "N", "I", "L", "P"];
    state.deck = state.deck.slice(0, 61);
    function put(player, word, stolenFrom) {
      var e = { word: word, points: WT.pointsFor(word) };
      if (stolenFrom) e.stolenFrom = stolenFrom;
      state.words[player].push(e);
    }
    put("you", "PLANET"); put("you", "GOLD"); put("you", "WINTER"); put("you", "MOON");
    put("rival", "CAT"); put("rival", "BRIDGE"); put("rival", "SNAKE"); put("rival", "ROCKET");
    state.scores.you = state.words.you.reduce(function (s, e) { return s + e.points; }, 0);
    state.scores.rival = state.words.rival.reduce(function (s, e) { return s + e.points; }, 0);
    state.streaks.you = 2; state.bestStreak.you = 3; state.hintsLeft = 2;

    if (name === "shot-steal") {
      state.streaks.you = 0; // clean numbers for the celebration frame
      var v = WT.validateMove(state, "you", "CART");
      var events = WT.applyMove(state, "you", v);
      state.turn = "you"; // freeze on the celebration frame
      renderAll();
      playEvents(events, "you");
      var ev0 = events[0];
      setFeedback("Stolen! CAT → CART (+" + ev0.points + "). The rival loses " + ev0.lostPoints +
        " — an " + (ev0.points + ev0.lostPoints) + "-point swing!", "gold");
      els.input.value = "";
    } else if (name === "shot-win") {
      put("you", "TREASURE", "SNAKE"); put("you", "CRATER", "CAT"); put("you", "JAZZ");
      state.words.rival = state.words.rival.filter(function (e) { return e.word !== "SNAKE" && e.word !== "CAT"; });
      put("rival", "CASTLE"); put("rival", "PUZZLE"); put("rival", "BANANA");
      state.scores.you = state.words.you.reduce(function (s, e) { return s + e.points; }, 0);   // 104
      state.scores.rival = state.words.rival.reduce(function (s, e) { return s + e.points; }, 0); // 88
      state.over = true; state.winner = "you";
      renderAll();
      finishGame();
      confetti();
    } else if (name === "shot-help") {
      renderAll();
      els.helpOverlay.hidden = false;
    } else { // shot-hero
      renderAll();
      els.input.value = "CART";
      onInput();
      setFeedback("A steal is glowing gold — CART takes the rival's CAT. Press Enter!", "gold");
    }
    renderScores(); renderTurn(); renderStatsLine();
  }

  // ---------- wiring ------------------------------------------------------
  els.input.addEventListener("input", onInput);
  els.input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") submitWord();
    if (e.key === "Escape") { els.input.value = ""; onInput(); }
  });
  els.claimBtn.addEventListener("click", submitWord);
  els.passBtn.addEventListener("click", doPass);
  els.hintBtn.addEventListener("click", doHint);
  $("newBtn").addEventListener("click", function () {
    startGame({ level: els.levelSelect.value });
  });
  $("dailyBtn").addEventListener("click", startDaily);
  $("winDailyBtn").addEventListener("click", startDaily);
  $("againBtn").addEventListener("click", function () {
    startGame({ level: state.daily ? "sneaky" : els.levelSelect.value, daily: false });
  });
  $("winClose").addEventListener("click", function () { els.winOverlay.hidden = true; });
  els.levelSelect.addEventListener("change", function () {
    startGame({ level: els.levelSelect.value });
  });
  $("helpBtn").addEventListener("click", function () { els.helpOverlay.hidden = false; });
  $("helpClose").addEventListener("click", function () { els.helpOverlay.hidden = true; els.input.focus(); });
  els.muteBtn.addEventListener("click", function () {
    stats.muted = !stats.muted;
    SFX.setMuted(stats.muted);
    STORE.save(stats);
    els.muteBtn.textContent = "Sound: " + (stats.muted ? "off" : "on");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { els.helpOverlay.hidden = true; els.winOverlay.hidden = true; }
  });

  // ---------- boot ---------------------------------------------------------
  refreshLevelOptions();
  els.levelSelect.value = stats.unlockedLevel === "rookie" ? "rookie" : "sneaky";
  var hash = (location.hash || "").replace("#", "");
  if (hash.indexOf("shot-") === 0) stage(hash);
  else startGame({ level: els.levelSelect.value });

  window.WORDTHIEF_DEBUG = { getState: function () { return state; }, stage: stage, WT: WT, AI: AI };
})();
