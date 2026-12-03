// audio.js — tiny offline sound effects via WebAudio. No audio files:
// every sound is a few oscillators, so the game stays self-contained.
(function (global) {
  "use strict";
  var ctx = null;
  var muted = false;

  function ensure() {
    if (!ctx) {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    if (muted || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  var SFX = {
    flip:   function () { tone(520, 0.07, "triangle", 0.05, 0, 760); },
    select: function () { tone(660, 0.05, "sine", 0.06); },
    claim:  function () { tone(523, 0.09, "triangle", 0.10); tone(784, 0.12, "triangle", 0.10, 0.07); },
    steal:  function () { tone(880, 0.16, "sawtooth", 0.05, 0, 220); tone(1046, 0.14, "triangle", 0.11, 0.10); tone(1318, 0.18, "triangle", 0.11, 0.18); },
    denied: function () { tone(160, 0.14, "square", 0.05); tone(140, 0.16, "square", 0.05, 0.09); },
    pass:   function () { tone(392, 0.09, "sine", 0.06); tone(330, 0.11, "sine", 0.06, 0.08); },
    rival:  function () { tone(440, 0.08, "triangle", 0.07); tone(554, 0.10, "triangle", 0.07, 0.06); },
    win:    function () { [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, 0.22, "triangle", 0.11, i * 0.11); }); },
    lose:   function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.24, "triangle", 0.09, i * 0.13); }); },
    setMuted: function (m) { muted = !!m; },
    isMuted: function () { return muted; }
  };

  global.WT_SFX = SFX;
  if (typeof module !== "undefined" && module.exports) module.exports = SFX;
})(typeof window !== "undefined" ? window : globalThis);
