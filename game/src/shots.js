// shots.js — deterministic screenshot staging (?shot=cover|codex|victory|defeat).
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};
  var C = Atlas.cards.makeCard;
  var T = Atlas.territories.makeTile;

  // midGameState(): chart 2, a won trick, a discovery lit, territory to choose.
  function midGameState() {
    var s = Atlas.rules.newCampaign(20261218);
    s.phase = 'draft';
    s.chart = 2; s.trick = 5; s.leader = 'veyr'; s.turn = 'you';
    s.hands.you = [C('beacon', 7), C('current', 8), C('current', 3), C('ruin', 6), C('gale', 9), C('gale', 2)];
    s.hands.veyr = [C('beacon', 4), C('current', 6), C('ruin', 8), C('ruin', 2), C('gale', 5), C('gale', 7)];
    s.table = { you: C('beacon', 9), veyr: C('beacon', 6) };
    s.trickWinner = 'you';
    s.draftFor = 'you';
    s.draft = [T('current', 5, 0), T('gale', 4, 1)];
    s.atlas.you = [T('beacon', 4, 0), T('beacon', 3, 1), T('beacon', 5, 2), T('current', 4, 2),
      T('ruin', 3, 0), T('gale', 4, 3), T('current', 3, 4)];
    s.atlas.veyr = [T('ruin', 5, 1), T('ruin', 4, 2), T('gale', 3, 0), T('current', 4, 1),
      T('beacon', 3, 3), T('gale', 5, 4)];
    s.discoveries.you = ['golden-passage', 'four-corners'];
    s.discoveries.veyr = [];
    s.ink = { you: 11, veyr: 9 };
    s.favor = { you: 5, veyr: 4 };
    s.tricksWon = { you: 8, veyr: 5 };
    s.message = 'You win the trick — choose the territory.';
    s.callout = 'DISCOVERY — Golden Passage +6';
    return s;
  }

  // victoryState(): a completed atlas, discoveries named, Veyr beaten.
  function victoryState() {
    var s = midGameState();
    s.phase = 'over'; s.winner = 'you'; s.chart = 3; s.trick = 8;
    s.draft = null; s.draftFor = null; s.callout = '';
    s.table = { you: null, veyr: null };
    s.hands = { you: [], veyr: [] };
    s.atlas.you = s.atlas.you.concat([T('current', 5, 0), T('gale', 4, 1), T('ruin', 3, 3)]);
    s.atlas.veyr = s.atlas.veyr.concat([T('ruin', 5, 4), T('current', 4, 3), T('gale', 4, 2), T('beacon', 4, 5)]);
    s.discoveries.you = ['golden-passage', 'four-corners', 'stormglass-route'];
    s.discoveries.veyr = ['lost-kingdom'];
    s.tricksWon = { you: 14, veyr: 10 };
    s.endReason = 'Your atlas reached ' + Atlas.rules.TARGET_SCORE + ' — the Last Atlas is complete.';
    s.message = '';
    return s;
  }

  // defeatState(): Favor spent, atlas unfinished, Veyr ahead.
  function defeatState() {
    var s = midGameState();
    s.phase = 'over'; s.winner = 'veyr'; s.chart = 3; s.trick = 6;
    s.draft = null; s.draftFor = null; s.callout = '';
    s.table = { you: null, veyr: null };
    s.hands = { you: [C('current', 2), C('gale', 3)], veyr: [C('ruin', 9), C('beacon', 8)] };
    s.atlas.veyr = s.atlas.veyr.concat([T('ruin', 5, 5), T('gale', 5, 2), T('current', 4, 0), T('beacon', 4, 5)]);
    s.favor = { you: 0, veyr: 3 };
    s.tricksWon = { you: 9, veyr: 13 };
    s.endReason = 'Your Favor is spent — the court withdraws its charter.';
    s.message = '';
    return s;
  }

  // stageShot(name): build the scripted state for a screenshot, or null for normal play.
  function stageShot(name) {
    if (name === 'cover') return midGameState();
    if (name === 'codex') { var s = midGameState(); s.codexOpen = true; return s; }
    if (name === 'victory') return victoryState();
    if (name === 'defeat') return defeatState();
    return null;
  }

  Atlas.shots = { stageShot: stageShot, midGameState: midGameState };
})(typeof window !== 'undefined' ? window : globalThis);
