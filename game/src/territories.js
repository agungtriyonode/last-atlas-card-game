// territories.js — the named land tiles the trick winner drafts into their atlas.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  // Every territory has a name on the map, so an atlas reads like a journey.
  var NAMES = {
    beacon: ['Lantern Shoal', 'First Light Cape', 'Signal Rock', 'Dawnwatch Isle', 'Ember Beacon', 'Halo Reef'],
    current: ['Glasswater Run', 'The Long Tide', 'Salt Ribbon', 'Driftmouth', 'Undertow Bay', 'Silver Current'],
    ruin: ['Fallen Court', 'The Sunken Stair', 'Old King\'s Gate', 'Broken Amphitheatre', 'Vault of Bells', 'Ashen Forum'],
    gale: ['Howling Pass', 'Stormglass Heights', 'The Windward Shelf', 'Kitefall Ridge', 'Tempest Hollow', 'Zephyr Steps']
  };

  // makeTile(suitId, points, nameIndex): one territory tile for an atlas.
  function makeTile(suitId, points, nameIndex) {
    var pool = NAMES[suitId];
    return { suit: suitId, points: points, name: pool[nameIndex % pool.length] };
  }

  // draftOffer(rand, takenNames): two different tiles to choose between after a trick.
  function draftOffer(rand, takenNames) {
    var suits = Atlas.cards.SUITS;
    var first = Math.floor(rand() * 4);
    var second = (first + 1 + Math.floor(rand() * 3)) % 4;
    function roll(suitIdx) {
      var suit = suits[suitIdx].id;
      var points = 2 + Math.floor(rand() * 4); // 2-5 atlas points
      var start = Math.floor(rand() * NAMES[suit].length);
      for (var k = 0; k < NAMES[suit].length; k++) {
        var tile = makeTile(suit, points, start + k);
        if (!takenNames[tile.name]) return tile;
      }
      return makeTile(suit, points, start);
    }
    return [roll(first), roll(second)];
  }

  Atlas.territories = { NAMES: NAMES, makeTile: makeTile, draftOffer: draftOffer };
})(typeof window !== 'undefined' ? window : globalThis);
