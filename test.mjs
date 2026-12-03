// test.mjs — WORDTHIEF engine self-test. Run: node test.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const WT = require("./game/engine.js");
const AI = require("./game/ai.js");

let passed = 0, failed = 0;
function check(name, cond, extra = "") {
  if (cond) { passed++; console.log("  PASS", name); }
  else { failed++; console.log("  FAIL", name, extra); }
}
function freshState(pool, youWords = [], rivalWords = []) {
  const s = WT.createGame({ seed: 42, level: "sneaky" });
  s.pool = pool.slice();
  s.deck = [];
  const put = (p, w) => s.words[p].push({ word: w, points: WT.pointsFor(w) });
  youWords.forEach(w => put("you", w));
  rivalWords.forEach(w => put("rival", w));
  s.scores.you = s.words.you.reduce((a, e) => a + e.points, 0);
  s.scores.rival = s.words.rival.reduce((a, e) => a + e.points, 0);
  return s;
}

console.log("== dictionary ==");
check("dictionary has 30k+ accepted forms", WT.dictionarySize > 30000, "size=" + WT.dictionarySize);
check("overgenerated forms rejected (takens/liberateding/napkinses)",
  !WT.isWord("takens") && !WT.isWord("liberateding") && !WT.isWord("napkinses"));
check("children (irregular) accepted", WT.isWord("children"));
check("brands/places/abbreviations filtered (adidas/beijing/www)",
  !WT.isWord("adidas") && !WT.isWord("beijing") && !WT.isWord("www"));
check("modern vocabulary kept (blog/podcast/bluetooth)",
  WT.isWord("blog") && WT.isWord("podcast") && WT.isWord("bluetooth"));
check("cat is a word", WT.isWord("cat"));
check("cats (plural) accepted", WT.isWord("cats"));
check("running (doubled -ing) accepted", WT.isWord("running"));
check("tried (y->ied) accepted", WT.isWord("tried"));
check("boxes (es plural) accepted", WT.isWord("boxes"));
check("xqz rejected", !WT.isWord("xqz"));
check("zzqq rejected", !WT.isWord("zzqq"));
check("crater accepted", WT.isWord("crater"));

console.log("== scoring ==");
check("CAT = 4 (3 + C bonus)", WT.pointsFor("CAT") === 4, "got " + WT.pointsFor("CAT"));
check("CART = 7", WT.pointsFor("CART") === 7, "got " + WT.pointsFor("CART"));
check("CRATE = 11", WT.pointsFor("CRATE") === 11, "got " + WT.pointsFor("CRATE"));
check("CRATER = 16", WT.pointsFor("CRATER") === 16, "got " + WT.pointsFor("CRATER"));
check("JAZZ = 15 (rare bonuses)", WT.pointsFor("JAZZ") === 15, "got " + WT.pointsFor("JAZZ"));
check("TREASURE = 28", WT.pointsFor("TREASURE") === 28, "got " + WT.pointsFor("TREASURE"));
check("streak bonus: 1->0, 2->2, 3->4, 9->10 cap",
  WT.streakBonus(1) === 0 && WT.streakBonus(2) === 2 && WT.streakBonus(3) === 4 && WT.streakBonus(9) === 10);

console.log("== claim validation ==");
let s = freshState(["C", "A", "T", "S"]);
check("CAT claimable", WT.validateMove(s, "you", "cat").type === "claim");
check("CATS claimable", WT.validateMove(s, "you", "CATS").type === "claim");
check("DOG not formable -> error", !!WT.validateMove(s, "you", "dog").error);
check("non-word -> error", !!WT.validateMove(s, "you", "cta").error);
check("2 letters -> error", !!WT.validateMove(s, "you", "ca").error);
check("digits -> error", !!WT.validateMove(s, "you", "c4t").error);

console.log("== steal validation ==");
s = freshState(["R"], [], ["CAT"]);
let v = WT.validateMove(s, "you", "CART");
check("CAT+R -> CART is a steal", v.type === "steal" && v.from === "CAT" && v.extra === "R", JSON.stringify(v));
check("same-length ACT is not a steal", !!WT.validateMove(s, "you", "ACT").error);
s = freshState([], [], ["CAT"]);
v = WT.validateMove(s, "you", "CART");
check("steal without pool letter -> helpful error", !!v.error && /need pool letters/.test(v.error), v.error);
s = freshState(["R", "E"], [], ["CAT"]);
check("CARE (drops T) is not a steal", WT.validateMove(s, "you", "CARE").type !== "steal");
v = WT.validateMove(s, "you", "CRATE");
check("CAT+RE -> CRATE steal", v.type === "steal" && v.extra === "RE", JSON.stringify(v));
s = freshState(["S"], [], ["CAT"]);
v = WT.validateMove(s, "you", "CATS");
check("CAT+S -> CATS steal", v.type === "steal", JSON.stringify(v));

console.log("== apply steal ==");
s = freshState(["R", "E", "Z"], [], ["CAT"]);
const rivalBefore = s.scores.rival;
const ev = WT.applyMove(s, "you", WT.validateMove(s, "you", "CRATE"));
check("steal event fired", ev[0].kind === "steal" && ev[0].from === "CAT" && ev[0].to === "CRATE");
check("you gained CRATE points (11)", s.scores.you === 11, "got " + s.scores.you);
check("rival lost CAT points (4)", s.scores.rival === rivalBefore - 4 && s.scores.rival === 0);
check("CAT left rival loot", s.words.rival.length === 0);
check("CRATE in your loot with stolenFrom", s.words.you[0].word === "CRATE" && s.words.you[0].stolenFrom === "CAT");
check("pool kept only Z", s.pool.join("") === "Z", "pool=" + s.pool.join(""));
check("turn passed to rival", s.turn === "rival");

console.log("== streak bonus in play ==");
s = freshState(["C", "A", "T", "D", "O", "G", "E"]);
WT.applyMove(s, "you", WT.validateMove(s, "you", "CAT"));      // +4, streak 1
s.turn = "you";
const ev2 = WT.applyMove(s, "you", WT.validateMove(s, "you", "DOG")); // +4 +2 streak
check("second consecutive score includes +2 streak bonus", ev2[0].bonus === 2 && ev2[0].points === WT.pointsFor("DOG") + 2,
  JSON.stringify(ev2[0]));

console.log("== pass & deck end ==");
s = freshState(["Q", "Z"], ["GOLD"], ["CAT"]);
s.deck = ["E", "A"];
const poolBefore = s.pool.length;
WT.applyPass(s, "you");
check("pass flips tiles", s.pool.length > poolBefore);
check("pass resets streak", s.streaks.you === 0);
check("pass switches turn", s.turn === "rival");
s = freshState(["Q", "Z", "X"], ["PLANET"], ["CAT"]); // no moves possible, deck empty
s.deck = [];
WT.applyPass(s, "you");
WT.applyPass(s, "rival");
check("deck exhausted + no moves -> game over", s.over === true);
check("higher score wins (PLANET 16 > CAT 4)", s.winner === "you", "winner=" + s.winner);

console.log("== win at 100 ==");
s = freshState(["T", "R", "E", "A", "S", "U", "R", "E"], ["PLANET", "WINTER", "GOLD"], ["CAT"]);
s.words.you.push({ word: "BRIDGE", points: 70 }); // push score near target
s.scores.you = s.words.you.reduce((a, e) => a + e.points, 0);
WT.applyMove(s, "you", WT.validateMove(s, "you", "TREASURE"));
check("reaching 100 ends the game", s.over === true && s.winner === "you", "score=" + s.scores.you);

console.log("== move search ==");
s = freshState(["R", "A", "E", "S", "T", "O", "N"], [], ["CAT"]);
const steals = WT.findSteals(s, "you");
check("findSteals finds CART", steals.some(x => x.to === "CART"));
check("findSteals finds CRATER? (needs C,R,A,T,E,R: pool has one R) -> no",
  !steals.some(x => x.to === "CRATER"));
check("steal gain = new + old points", steals.find(x => x.to === "CART").gain === 7 + 4);
const claims = WT.findClaims(s);
check("findClaims finds STAR / TONE / NOTE", claims.includes("star") && claims.includes("tone"));
const best = WT.bestMove(s, "you");
check("bestMove returns a real move", !!best && (best.type === "claim" || best.type === "steal"));

console.log("== AI ==");
s = freshState(["R"], ["CAT"], []);
s.level = "master";
const aiMove = AI.chooseMove(s, () => 0.5);
check("master thief steals CAT -> CART", aiMove.type === "steal" && aiMove.word === "CART", JSON.stringify(aiMove));
s = freshState(["Q", "Z"], ["CAT"], []);
s.level = "rookie";
const aiPass = AI.chooseMove(s, () => 0.99);
check("AI passes when no move exists", aiPass.type === "pass", JSON.stringify(aiPass));
s = freshState(["C", "A", "T", "S", "E"], [], []);
s.level = "sneaky";
const aiClaim = AI.chooseMove(s, () => 0.5);
check("AI claims a formable word", aiClaim.type === "claim" && WT.isWord(aiClaim.word.toLowerCase()), JSON.stringify(aiClaim));
check("level unlock chain rookie->sneaky->master->null",
  AI.nextLevel("rookie") === "sneaky" && AI.nextLevel("sneaky") === "master" && AI.nextLevel("master") === null);

console.log("== determinism (daily seed) ==");
const g1 = WT.createGame({ seed: WT.hashString("wordthief-daily-2026-12-06") });
const g2 = WT.createGame({ seed: WT.hashString("wordthief-daily-2026-12-06") });
check("same seed -> same deck & pool", JSON.stringify(g1.deck) === JSON.stringify(g2.deck) && JSON.stringify(g1.pool) === JSON.stringify(g2.pool));
check("deck has 98-6=92 tiles after opening flip", g1.deck.length === 92 && g1.pool.length === 6);
const g3 = WT.createGame({ seed: 12345 });
check("different seed -> different deck", JSON.stringify(g1.deck) !== JSON.stringify(g3.deck));

console.log("== full AI-vs-AI game simulation ==");
{
  const sim = WT.createGame({ seed: 777, level: "master" });
  let guard = 0;
  while (!sim.over && guard++ < 400) {
    const player = sim.turn;
    const move = player === "rival"
      ? AI.chooseMove(sim)
      : (() => { const b = WT.bestMove(sim, "you"); return b || { type: "pass" }; })();
    if (move.type === "pass") WT.applyPass(sim, player);
    else {
      const valid = WT.validateMove(sim, player, move.word);
      if (valid.error) WT.applyPass(sim, player);
      else WT.applyMove(sim, player, valid);
    }
  }
  check("simulated game terminates", sim.over === true, "guard=" + guard);
  check("winner decided", ["you", "rival", "draw"].includes(sim.winner), "winner=" + sim.winner);
  check("scores consistent with loot", sim.scores.you === sim.words.you.reduce((a, e) => a + e.points, 0) &&
    sim.scores.rival === sim.words.rival.reduce((a, e) => a + e.points, 0));
  console.log("   sim result: you " + sim.scores.you + " (" + sim.words.you.length + " words) vs rival " +
    sim.scores.rival + " (" + sim.words.rival.length + " words), winner=" + sim.winner + ", turns=" + guard);
}

console.log("\n" + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
