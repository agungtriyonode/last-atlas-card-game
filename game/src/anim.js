// anim.js — card motion helpers and synthesized WebAudio sounds (no audio files).
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};
  var audioCtx = null;

  // ensureAudio(): create the context on the first user gesture, as browsers require.
  function ensureAudio() {
    if (!audioCtx && typeof window !== 'undefined' && window.AudioContext) {
      audioCtx = new window.AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // tone(freq, start, dur, type, gain): one soft synthesized note.
  function tone(freq, start, dur, type, gain) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var osc = ctx.createOscillator();
    var amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur);
  }

  // sounds: play = card snap, win = rising fifth, lose = low fall, draft = parchment tick.
  var sounds = {
    play: function () { tone(520, 0, 0.09, 'triangle', 0.06); },
    win: function () { tone(523, 0, 0.16, 'sine', 0.09); tone(784, 0.1, 0.22, 'sine', 0.09); },
    lose: function () { tone(330, 0, 0.18, 'sine', 0.07); tone(220, 0.12, 0.26, 'sine', 0.07); },
    draft: function () { tone(880, 0, 0.1, 'triangle', 0.06); tone(1175, 0.07, 0.14, 'triangle', 0.05); },
    discovery: function () { [659, 784, 988, 1319].forEach(function (f, i) { tone(f, i * 0.09, 0.24, 'sine', 0.08); }); },
    fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.13, 0.4, 'triangle', 0.1); }); }
  };

  // popScore(who): pulse a score number when it changes.
  function popScore(who) {
    var el = document.getElementById('score-' + who);
    if (!el) return;
    el.classList.remove('pop');
    void el.offsetWidth; // restart the animation
    el.classList.add('pop');
  }

  // sweepTrick(winner): slide the won trick toward the winner's atlas.
  function sweepTrick(winner) {
    var row = document.querySelector('.trick-row');
    if (row) row.classList.add(winner === 'you' ? 'sweep-you' : 'sweep-veyr');
  }

  Atlas.anim = { ensureAudio: ensureAudio, sounds: sounds, popScore: popScore, sweepTrick: sweepTrick };
})(typeof window !== 'undefined' ? window : globalThis);
