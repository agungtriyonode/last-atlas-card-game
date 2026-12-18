// ai.js — Veyr, the rival cartographer: readable heuristics you can plan against.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  function byValue(a, b) { return a.value - b.value; }

  // chooseCard(state): Veyr wins as cheaply as possible, or sheds his weakest card.
  function chooseCard(state) {
    var legal = Atlas.rules.legalPlays(state, 'veyr');
    var lead = state.table.you;
    if (state.leader === 'veyr' || !lead) return leadCard(state, legal);
    // Following: cheapest card that still takes the trick, if the trick is worth ink.
    var winners = legal.filter(function (c) {
      return c.suit === lead.suit && c.value > lead.value;
    }).sort(byValue);
    var worthFighting = lead.value >= 5 || state.ink.veyr >= 12 || winners.length > 0 && winners[0].cost <= 1;
    if (winners.length > 0 && worthFighting) return winners[0];
    // Otherwise discard: lowest off-suit card first, saving strength and ink.
    var discards = legal.slice().sort(function (a, b) {
      var aOff = a.suit !== lead.suit ? 0 : 1;
      var bOff = b.suit !== lead.suit ? 0 : 1;
      return aOff - bOff || a.value - b.value;
    });
    return discards[0];
  }

  // leadCard(state, legal): Veyr leads from his longest suit, probing before he strikes.
  function leadCard(state, legal) {
    var counts = {};
    state.hands.veyr.forEach(function (c) { counts[c.suit] = (counts[c.suit] || 0) + 1; });
    var sorted = legal.slice().sort(function (a, b) {
      return (counts[b.suit] - counts[a.suit]) || (b.value - a.value);
    });
    var strongest = sorted[0];
    // Early in a chart he probes with a mid card; late, or rich in ink, he strikes.
    if (state.trick <= 3 && state.ink.veyr < 12) {
      var mids = legal.filter(function (c) { return c.value >= 4 && c.value <= 6; }).sort(byValue);
      if (mids.length > 0) return mids[mids.length - 1];
    }
    return strongest;
  }

  // chooseDraft(state): Veyr charts the tile that feeds his nearest discovery.
  function chooseDraft(state) {
    var counts = Atlas.combos.suitCounts(state.atlas.veyr);
    var best = 0, bestScore = -1;
    state.draft.forEach(function (tile, i) {
      var trial = Object.assign({}, counts);
      trial[tile.suit]++;
      var score = tile.points;
      Atlas.combos.COMBOS.forEach(function (c) {
        if (state.discoveries.veyr.indexOf(c.id) !== -1) return;
        var before = Atlas.combos.comboProgress(c, counts);
        var after = Atlas.combos.comboProgress(c, trial);
        score += (after - before) * c.bonus;
        if (after >= 1 && before < 1) score += c.bonus;
      });
      if (score > bestScore) { bestScore = score; best = i; }
    });
    return best;
  }

  Atlas.ai = { chooseCard: chooseCard, leadCard: leadCard, chooseDraft: chooseDraft };
})(typeof window !== 'undefined' ? window : globalThis);
