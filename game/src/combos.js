// combos.js — named discoveries: suit combinations charted in an atlas earn bonus points.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  // The Combo Codex. Each discovery unlocks once per cartographer.
  var COMBOS = [
    { id: 'golden-passage', name: 'Golden Passage', bonus: 6, need: { beacon: 3 },
      text: 'Chart 3 Beacon territories' },
    { id: 'lost-kingdom', name: 'Lost Kingdom', bonus: 6, need: { ruin: 3 },
      text: 'Chart 3 Ruin territories' },
    { id: 'windward-crown', name: 'Windward Crown', bonus: 6, need: { gale: 3 },
      text: 'Chart 3 Gale territories' },
    { id: 'stormglass-route', name: 'Stormglass Route', bonus: 7, need: { current: 2, gale: 2 },
      text: 'Chart 2 Current + 2 Gale' },
    { id: 'four-corners', name: 'Four Corners', bonus: 8, need: { beacon: 1, current: 1, ruin: 1, gale: 1 },
      text: 'Chart 1 territory of every suit' },
    { id: 'inkwell-deep', name: 'Inkwell Deep', bonus: 9, need: { current: 4 },
      text: 'Chart 4 Current territories' }
  ];

  // suitCounts(atlas): how many tiles of each suit an atlas holds.
  function suitCounts(atlas) {
    var counts = { beacon: 0, current: 0, ruin: 0, gale: 0 };
    atlas.forEach(function (t) { counts[t.suit]++; });
    return counts;
  }

  // comboSatisfied(combo, counts): every requirement met?
  function comboSatisfied(combo, counts) {
    return Object.keys(combo.need).every(function (suit) {
      return counts[suit] >= combo.need[suit];
    });
  }

  // newDiscoveries(atlas, unlockedIds): combos this atlas just completed.
  function newDiscoveries(atlas, unlockedIds) {
    var counts = suitCounts(atlas);
    return COMBOS.filter(function (c) {
      return unlockedIds.indexOf(c.id) === -1 && comboSatisfied(c, counts);
    });
  }

  // comboProgress(combo, counts): 0..1, how close an atlas is — the AI drafts by this.
  function comboProgress(combo, counts) {
    var have = 0, want = 0;
    Object.keys(combo.need).forEach(function (suit) {
      want += combo.need[suit];
      have += Math.min(counts[suit], combo.need[suit]);
    });
    return want === 0 ? 1 : have / want;
  }

  Atlas.combos = {
    COMBOS: COMBOS, suitCounts: suitCounts, comboSatisfied: comboSatisfied,
    newDiscoveries: newDiscoveries, comboProgress: comboProgress
  };
})(typeof window !== 'undefined' ? window : globalThis);
