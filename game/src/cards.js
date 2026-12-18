// cards.js — the four original suits, card values and ink costs.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  // Four suits told apart by colour AND glyph shape, never by text alone.
  var SUITS = [
    { id: 'beacon', name: 'Beacon', tag: 'light & discovery', color: '#f2b33d', dark: '#8a5a10' },
    { id: 'current', name: 'Current', tag: 'flow & tide', color: '#2ec4b6', dark: '#0f6a61' },
    { id: 'ruin', name: 'Ruin', tag: 'relic & stone', color: '#9b5de5', dark: '#552a8a' },
    { id: 'gale', name: 'Gale', tag: 'wind & storm', color: '#ef476f', dark: '#8f1f3f' }
  ];
  var SUIT_BY_ID = {};
  SUITS.forEach(function (s) { SUIT_BY_ID[s.id] = s; });

  // inkCost(value): strong cards are expensive ink — power now, or save for later tricks.
  function inkCost(value) { return Math.ceil(value / 3); }

  // makeCard(suitId, value): one chart-card, values 1-9 in every suit.
  function makeCard(suitId, value) {
    return { suit: suitId, value: value, cost: inkCost(value), id: suitId + '-' + value };
  }

  // buildDeck(): the full 36-card chart deck, unshuffled.
  function buildDeck() {
    var deck = [];
    SUITS.forEach(function (s) {
      for (var v = 1; v <= 9; v++) deck.push(makeCard(s.id, v));
    });
    return deck;
  }

  // sortHand(hand): group by suit, high to low, so a hand reads at a glance.
  function sortHand(hand) {
    var order = { beacon: 0, current: 1, ruin: 2, gale: 3 };
    return hand.slice().sort(function (a, b) {
      return order[a.suit] - order[b.suit] || b.value - a.value;
    });
  }

  Atlas.cards = {
    SUITS: SUITS, SUIT_BY_ID: SUIT_BY_ID,
    inkCost: inkCost, makeCard: makeCard, buildDeck: buildDeck, sortHand: sortHand
  };
})(typeof window !== 'undefined' ? window : globalThis);
