// rng.js — seeded mulberry32, the only source of randomness in the game.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  // mulberry32: tiny deterministic PRNG; same seed, same campaign, every time.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // shuffleInPlace(list, rand): Fisher-Yates driven by the seeded rand.
  function shuffleInPlace(list, rand) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    return list;
  }

  Atlas.rng = { mulberry32: mulberry32, shuffleInPlace: shuffleInPlace };
})(typeof window !== 'undefined' ? window : globalThis);
