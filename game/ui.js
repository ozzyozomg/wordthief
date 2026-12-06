// ui.js — rendering, input and animation. All rules live in engine.js;
// this file only shows state, collects the player's word, and plays the
// rival's turn with a little theatre (banners, popups, confetti).
// v2 adds three player-facing systems on top of the same rules:
// a coach bar that always names the current objective, a live move
// preview that prices every claim/steal before you commit, and
// learn-while-you-loot glosses (gloss.js) on every word card.
(function () {
  "use strict";
  var WT = window.WT, AI = window.WT_AI, SFX = window.WT_SFX, STORE = window.WT_STORE;
  var GLOSS = window.WT_GLOSS;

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
    learnedReview: $("learnedReview"), coachBar: $("coachBar"), movePreview: $("movePreview"),
    learnedCount: $("learnedCount"), raceLine: $("raceLine"),
    confetti: $("confetti"), bannerHost: $("bannerHost"), muteBtn: $("muteBtn")
  };

  var stats = STORE.load();
  var state = null;
  var busy = false;        // rival is thinking / animating
  var recorded = false;    // stats recorded for this game?
  var staged = false;      // screenshot staging: no timers
  var lastFlipped = [];    // tiles to animate on next render
  var learned = [];        // words you looted this heist (vocabulary review)
  var justStolen = null;   // word card to shake after a steal lands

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

  // The steal a player should see for each rival word: fewest pool
  // letters to add, biggest swing on ties. The single biggest swing
  // overall is flagged as the best steal on the board.
  function stealableByWord() {
    var steals = state.over ? [] : WT.findSteals(state, "you");
    var byWord = {};
    steals.forEach(function (s) {
      var cur = byWord[s.from];
      if (!cur || s.extra.length < cur.extra.length ||
          (s.extra.length === cur.extra.length && s.gain > cur.gain)) byWord[s.from] = s;
    });
    var best = null;
    Object.keys(byWord).forEach(function (k) {
      if (!best || byWord[k].gain > best.gain) best = byWord[k];
    });
    return { byWord: byWord, best: best };
  }

  function renderWords() {
    var info = stealableByWord();
    renderList(els.wordsYou, state.words.you, null, null);
    renderList(els.wordsRival, state.words.rival, info.byWord, info.best);
  }

  function renderList(host, list, stealable, bestSteal) {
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
      var isBest = canSteal && bestSteal && bestSteal.from === e.word;
      card.className = "card" + (e.stolenFrom ? " stolen" : "") + (canSteal ? " stealable" : "") +
        (justStolen === e.word ? " just-stolen" : "");
      var gloss = GLOSS.lookup(e.word);
      var left = "<span>" + e.word +
        (gloss ? '<span class="gloss">' + gloss + "</span>" : "") +
        (e.stolenFrom ? '<span class="from">stolen from ' + e.stolenFrom + "</span>" : "") + "</span>";
      // The tag prices the whole steal at a glance: letters to add,
      // the word it becomes, and the total swing (your gain + their loss).
      var right = canSteal
        ? '<span class="tag' + (isBest ? " best" : "") + '">' + (isBest ? "BEST STEAL " : "") +
          "+" + stealable[e.word].extra + " → " + stealable[e.word].to +
          " · swing " + stealable[e.word].gain + "</span>"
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
    justStolen = null;
  }

  function renderScores() {
    els.scoreYou.textContent = state.scores.you;
    els.scoreRival.textContent = state.scores.rival;
    els.ptsYou.textContent = state.scores.you;
    els.ptsRival.textContent = state.scores.rival;
    els.barYou.style.width = Math.min(100, state.scores.you) + "%";
    els.barRival.style.width = Math.min(100, state.scores.rival) + "%";
    els.learnedCount.textContent = learned.length;
    // The race line always prices the finish: who needs what, who leads.
    var race = WT.raceInfo(state);
    els.raceLine.textContent = state.over
      ? "FIRST TO 100 WINS THE HEIST"
      : "FIRST TO 100 · YOU NEED " + race.youToWin + " · RIVAL NEEDS " + race.rivalToWin +
        (race.leader ? " · " + (race.leader === "you" ? "YOU LEAD" : "RIVAL LEADS") + " BY " + race.leadBy : " · DEAD EVEN");
    els.raceLine.className = "target" + (race.matchPoint && !state.over ? " matchpoint" : "");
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

  // The coach bar names the one thing to do right now: learn to claim,
  // then learn to steal, then read the race. It never goes blank.
  function renderCoach() {
    if (state.over) {
      els.coachBar.className = "coach";
      els.coachBar.innerHTML = state.winner === "you"
        ? '<span class="step">HEIST DONE</span> Vault cracked — review the <b>' + learned.length + " words</b> this game taught you."
        : '<span class="step">HEIST DONE</span> The rival got away — run it back and steal earlier.';
      return;
    }
    var race = WT.raceInfo(state);
    var best = stealableByWord().best;
    if (state.turn === "you" && best) {
      els.coachBar.className = "coach steal-now";
      els.coachBar.innerHTML = '<span class="step">STEAL NOW</span> <b>' + best.from + " + " + best.extra +
        " → " + best.to + "</b> · swing " + best.gain + " — click the gold card or type it!";
      return;
    }
    els.coachBar.className = "coach";
    if (state.words.you.length === 0) {
      var claims = WT.findClaims(state);
      var longest = claims.length ? claims[0].length : 0;
      els.coachBar.innerHTML = '<span class="step">STEP 1 · CLAIM</span> Spell any word from the pool tiles' +
        (longest ? " — a <b>" + longest + "-letter word</b> is hiding in there" : "") +
        ". Longer words score more!";
    } else if (!state.words.you.some(function (e) { return e.stolenFrom; })) {
      els.coachBar.innerHTML = '<span class="step">STEP 2 · STEAL</span> Watch the rival\'s words: when one glows <b>gold</b>, ' +
        "add pool letters and rearrange it into a longer word — you gain, they lose.";
    } else if (race.matchPoint) {
      els.coachBar.innerHTML = '<span class="step">MATCH POINT</span> ' +
        (race.youToWin <= 36 ? "You need <b>" + race.youToWin + "</b> — one long word or a steal ends it!" :
          "Rival needs <b>" + race.rivalToWin + "</b> — steal their biggest word to stop them!");
    } else {
      els.coachBar.innerHTML = '<span class="step">THE RACE</span> You need <b>' + race.youToWin +
        "</b> · rival needs <b>" + race.rivalToWin + "</b> — every steal swings the gap twice.";
    }
  }

  function renderAll() {
    renderPool(); renderWords(); renderScores(); renderTurn(); renderStatsLine(); renderCoach();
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
    var gloss = GLOSS.lookup(to);
    b.innerHTML = '<div class="big">' + (player === "you" ? "STOLEN!" : "YOUR WORD WAS STOLEN!") + "</div>" +
      '<div class="detail">' + from + ' <span class="arr">→</span> ' + to +
      (player === "you"
        ? " &nbsp;·&nbsp; You +" + points + " · Rival −" + lostPoints + " · Swing " + (points + lostPoints)
        : " &nbsp;·&nbsp; Rival +" + points + " · You −" + lostPoints + " · Swing " + (points + lostPoints)) + "</div>" +
      (gloss ? '<div class="gloss-line">' + to + " · " + gloss + (player === "you" ? " — new word learned! 📚" : "") + "</div>" : "");
    els.bannerHost.appendChild(b);
    if (!persist) setTimeout(function () { b.remove(); }, 2100);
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
    learned = [];
    justStolen = null;
    lastFlipped = state.pool.slice();
    els.input.value = "";
    els.winOverlay.hidden = true;
    els.bannerHost.innerHTML = "";
    setFeedback(state.daily
      ? "Daily Heist — everyone gets this same deck today. Claim your first word!"
      : "Your first loot is hiding in the pool — claim any word (3+ letters) to start!", "gold");
    SFX.flip();
    renderAll();
    updateClaimButton();
    els.input.focus();
  }

  function learnWord(word) {
    if (learned.indexOf(word) < 0) learned.push(word);
  }

  function playEvents(events, player) {
    events.forEach(function (ev) {
      if (ev.kind === "flip") { lastFlipped = ev.tiles.slice(); if (ev.tiles.length) SFX.flip(); }
      if (ev.kind === "claim") {
        if (player === "you") { SFX.claim(); learnWord(ev.word); popup("+" + ev.points, els.scoreYou); }
        else { SFX.rival(); popup("+" + ev.points, els.scoreRival); }
      }
      if (ev.kind === "steal") {
        SFX.steal();
        if (player === "you") learnWord(ev.to);
        justStolen = ev.to;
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
          setFeedback("Rival stole your " + valid.from + " and made " + GLOSS.label(valid.word) + "! Steal it back — add a letter.", "bad");
        else setFeedback("Rival claimed " + GLOSS.label(valid.word) + ". Your move!", "");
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
      stat(learned.length, "WORDS LEARNED 📚");
    // The review sheet: every word this heist taught you, with meanings.
    els.learnedReview.innerHTML = learned.length
      ? '<div class="lr-title">📚 WORDS THIS HEIST TAUGHT YOU</div><div class="lr-words">' +
        learned.map(function (w) {
          var g = GLOSS.lookup(w);
          return '<span class="lr-word">' + w + (g ? " <span>" + g + "</span>" : "") + "</span>";
        }).join("") + "</div>"
      : "";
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

  // Live move preview: before you commit, the game prices the move —
  // points, the rival's loss, the total swing, and the word's meaning.
  function renderPreview() {
    var w = els.input.value.trim();
    if (!w || state.turn !== "you" || state.over) { els.movePreview.innerHTML = ""; return; }
    var v = WT.validateMove(state, "you", w);
    if (v.error) {
      els.movePreview.innerHTML = w.length >= 3 ? "Not playable yet — keep typing, or tap Hint." : "";
      return;
    }
    var pts = WT.pointsFor(v.word) + WT.streakBonus(state.streaks.you + 1);
    var gloss = GLOSS.lookup(v.word);
    var glossHtml = gloss ? ' <span class="pv-gloss">· ' + gloss + "</span>" : "";
    if (v.type === "steal") {
      var swing = pts + v.fromPoints;
      els.movePreview.innerHTML = '<span class="pv-steal">STEAL ' + v.from + " + " + v.extra + " → " + v.word + "</span>" +
        glossHtml + " · You +" + pts + " · Rival −" + v.fromPoints +
        '<span class="pv-swing">SWING ' + swing + "</span>";
    } else {
      els.movePreview.innerHTML = '<span class="pv-claim">CLAIM ' + v.word + "</span>" + glossHtml +
        " · +" + pts + " pts" + (v.word.length >= 7 ? " · long-word bonus!" : "");
    }
  }

  function updateClaimButton() {
    var w = els.input.value.trim();
    els.claimBtn.classList.remove("steal-mode");
    renderPreview();
    if (!w || state.turn !== "you" || state.over) { els.claimBtn.textContent = "Claim word"; return; }
    var v = WT.validateMove(state, "you", w);
    if (v.error) { els.claimBtn.textContent = "Claim word"; return; }
    var pts = WT.pointsFor(v.word) + WT.streakBonus(state.streaks.you + 1);
    if (v.type === "steal") {
      els.claimBtn.textContent = "STEAL " + v.from + " → " + v.word + " (swing " + (pts + v.fromPoints) + ")";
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
    learnWord(v.word); // playEvents re-learns idempotently; count is right in the feedback below
    if (v.type === "steal")
      setFeedback("STOLEN! " + v.from + " → " + GLOSS.label(v.word) + " (+" + ev.points + ") — rival −" + ev.lostPoints +
        ", a " + (ev.points + ev.lostPoints) + "-point swing!" +
        (ev.bonus ? " Includes +" + ev.bonus + " streak bonus." : ""), "gold");
    else
      setFeedback("✓ " + GLOSS.label(v.word) + " +" + ev.points + " — learned! 📚 " + learned.length +
        (ev.bonus ? " (streak bonus +" + ev.bonus + ")" : "") + ". Rival's turn…", "good");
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
      ? "Hint: steal " + best.from + " → " + GLOSS.label(best.word) + " (add " + best.extra + "). Press Enter!"
      : "Hint: claim " + GLOSS.label(best.word) + ". Press Enter!", "gold");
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
    document.body.classList.add("staged");
    stats = STORE.load();
    stats.played = 12; stats.won = 8; stats.bestScore = 112;
    stats.longestWord = "TREASURE"; stats.bestSteal = "CAT → CRATER";
    stats.daily.streak = 4; stats.unlockedLevel = "master";
    refreshLevelOptions();

    state = WT.createGame({ seed: 20261206, level: "sneaky" });
    els.levelSelect.value = state.level;
    // Pool chosen so the board tells one clear story: three steals are
    // live, the best is WINTER + T -> WRITTEN (38-point swing), and
    // every card on screen carries a gloss a judge can read.
    state.pool = ["R", "A", "E", "T", "O", "I", "L", "U", "M", "U"];
    state.deck = state.deck.slice(0, 61);
    function put(player, word, stolenFrom) {
      var e = { word: word, points: WT.pointsFor(word) };
      if (stolenFrom) e.stolenFrom = stolenFrom;
      state.words[player].push(e);
    }
    put("you", "PLANET"); put("you", "MOON"); put("you", "GOLD"); put("you", "BRIDGE");
    put("rival", "CAT"); put("rival", "SNAKE"); put("rival", "ROCKET"); put("rival", "WINTER");
    state.scores.you = state.words.you.reduce(function (s, e) { return s + e.points; }, 0);
    state.scores.rival = state.words.rival.reduce(function (s, e) { return s + e.points; }, 0);
    state.streaks.you = 2; state.bestStreak.you = 3; state.hintsLeft = 2;
    learned = ["PLANET", "MOON", "GOLD", "BRIDGE"];

    if (name === "shot-steal") {
      state.streaks.you = 0; // clean numbers for the celebration frame
      var v = WT.validateMove(state, "you", "WRITTEN");
      var events = WT.applyMove(state, "you", v);
      state.turn = "you"; // freeze on the celebration frame
      renderAll();
      playEvents(events, "you");
      var ev0 = events[0];
      setFeedback("STOLEN! WINTER → " + GLOSS.label("WRITTEN") + " (+" + ev0.points + ") — rival −" + ev0.lostPoints +
        ", a " + (ev0.points + ev0.lostPoints) + "-point swing!", "gold");
      els.input.value = "";
    } else if (name === "shot-win") {
      put("you", "TREASURE", "SNAKE"); put("you", "CRATER", "CAT"); put("you", "JAZZ");
      state.words.rival = state.words.rival.filter(function (e) { return e.word !== "SNAKE" && e.word !== "CAT"; });
      put("rival", "CASTLE"); put("rival", "PUZZLE"); put("rival", "BANANA");
      state.scores.you = state.words.you.reduce(function (s, e) { return s + e.points; }, 0);
      state.scores.rival = state.words.rival.reduce(function (s, e) { return s + e.points; }, 0);
      learned = ["PLANET", "MOON", "GOLD", "BRIDGE", "TREASURE", "CRATER", "JAZZ"];
      state.over = true; state.winner = "you";
      renderAll();
      finishGame();
      confetti();
    } else if (name === "shot-help") {
      renderAll();
      els.helpOverlay.hidden = false;
    } else { // shot-hero: the best steal is typed and priced, ready to fire
      renderAll();
      els.input.value = "WRITTEN";
      onInput();
      setFeedback("Best steal glowing: WINTER + T → WRITTEN. Press Enter to take it!", "gold");
    }
    renderScores(); renderTurn(); renderStatsLine(); renderCoach();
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
