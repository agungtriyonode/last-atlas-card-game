// shots.js — deterministic screenshot staging (?shot=cover|codex|victory|defeat).
// Staging invariant (the real rule): one territory is claimed per trick won,
// so territories claimed == tricks won for both sides — except a pending
// draft, where the trick winner is about to claim, so claimed == won - 1.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};
  var C = Atlas.cards.makeCard;
  var T = Atlas.territories.makeTile;

  // midGameState(): chart 2 trick 5 (13 tricks played: 8 + 5), you won the
  // trick and are about to claim your 8th territory (7 claimed, 8 won);
  // Veyr has 5 claimed for 5 won. A discovery banner is lit.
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
      T('gale', 4, 4)];
    s.discoveries.you = ['golden-passage', 'four-corners'];
    s.discoveries.veyr = [];
    s.ink = { you: 11, veyr: 9 };
    s.favor = { you: 5, veyr: 4 };
    s.tricksWon = { you: 8, veyr: 5 };
    s.message = 'You win the trick — choose the territory.';
    s.callout = 'DISCOVERY — Golden Passage +6';
    return s;
  }

  // codexState(): a different moment — chart 3 trick 4, Veyr leads the trick
  // and the game (56 to 54), three of your discoveries are lit in the codex.
  // 20 tricks played (16 + 4): you 9 claimed / 9 won, Veyr 11 / 11.
  function codexState() {
    var s = Atlas.rules.newCampaign(20261218);
    s.phase = 'play';
    s.chart = 3; s.trick = 4; s.leader = 'veyr'; s.turn = 'you';
    s.hands.you = [C('gale', 9), C('beacon', 7), C('current', 8), C('ruin', 6), C('current', 3)];
    s.hands.veyr = [C('beacon', 8), C('ruin', 7), C('current', 5), C('gale', 4)];
    s.table = { you: null, veyr: C('gale', 8) };
    s.trickWinner = null;
    s.draft = null; s.draftFor = null; s.callout = '';
    s.atlas.you = [T('beacon', 4, 0), T('beacon', 3, 1), T('beacon', 5, 2),
      T('current', 4, 2), T('current', 3, 4), T('current', 4, 3),
      T('gale', 4, 3), T('gale', 3, 0), T('ruin', 3, 0)];
    s.atlas.veyr = [T('ruin', 4, 1), T('ruin', 3, 2), T('ruin', 2, 3),
      T('gale', 4, 4), T('gale', 3, 2), T('gale', 2, 5),
      T('current', 3, 1), T('current', 2, 0), T('current', 2, 5),
      T('beacon', 2, 3), T('beacon', 2, 5)];
    s.discoveries.you = ['golden-passage', 'stormglass-route', 'four-corners'];
    s.discoveries.veyr = ['lost-kingdom', 'windward-crown', 'stormglass-route', 'four-corners'];
    s.ink = { you: 8, veyr: 12 };
    s.favor = { you: 3, veyr: 5 };
    s.tricksWon = { you: 9, veyr: 11 };
    s.message = 'Veyr leads Gale — answer the suit.';
    s.codexOpen = true;
    return s;
  }

  // victoryState(): chart 3 trick 6, the last claim unlocked Windward Crown
  // and carried your atlas past 58 (63 to 57). 22 tricks: 12/12 and 10/10.
  function victoryState() {
    var s = midGameState();
    s.phase = 'over'; s.winner = 'you'; s.chart = 3; s.trick = 6;
    s.draft = null; s.draftFor = null; s.callout = '';
    s.table = { you: null, veyr: null };
    s.hands = { you: [C('current', 2), C('ruin', 4)], veyr: [C('beacon', 5), C('gale', 6)] };
    s.atlas.you = s.atlas.you.concat([T('gale', 2, 1), T('current', 2, 0), T('ruin', 2, 4),
      T('beacon', 2, 4), T('gale', 2, 2)]);
    s.atlas.veyr = s.atlas.veyr.concat([T('beacon', 2, 3), T('ruin', 2, 3), T('gale', 2, 5),
      T('current', 2, 3), T('beacon', 2, 5)]);
    s.discoveries.you = ['golden-passage', 'four-corners', 'stormglass-route', 'windward-crown'];
    s.discoveries.veyr = ['lost-kingdom', 'windward-crown', 'stormglass-route', 'four-corners'];
    s.tricksWon = { you: 12, veyr: 10 };
    s.endReason = 'Your atlas reached ' + Atlas.rules.TARGET_SCORE + ' — the Last Atlas is complete.';
    s.message = '';
    return s;
  }

  // defeatState(): chart 3 trick 3, Favor spent at 53 to 49.
  // 19 tricks played (16 + 3): you 8 claimed / 8 won, Veyr 11 / 11.
  function defeatState() {
    var s = midGameState();
    s.phase = 'over'; s.winner = 'veyr'; s.chart = 3; s.trick = 3;
    s.draft = null; s.draftFor = null; s.callout = '';
    s.table = { you: null, veyr: null };
    s.hands = { you: [C('current', 2), C('gale', 3), C('beacon', 6), C('ruin', 5), C('current', 7)],
      veyr: [C('ruin', 9), C('beacon', 8), C('gale', 6), C('current', 4), C('ruin', 3)] };
    s.atlas.you = s.atlas.you.concat([T('gale', 2, 1)]);
    s.atlas.veyr = s.atlas.veyr.concat([T('beacon', 2, 3), T('ruin', 2, 3), T('current', 2, 0),
      T('beacon', 2, 5), T('current', 2, 5), T('ruin', 2, 5)]);
    s.discoveries.you = ['golden-passage', 'four-corners', 'stormglass-route'];
    s.discoveries.veyr = ['lost-kingdom', 'stormglass-route', 'four-corners'];
    s.favor = { you: 0, veyr: 3 };
    s.tricksWon = { you: 8, veyr: 11 };
    s.endReason = 'Your Favor is spent — the court withdraws its charter.';
    s.message = '';
    return s;
  }

  // stageShot(name): build the scripted state for a screenshot, or null for normal play.
  function stageShot(name) {
    if (name === 'cover') return midGameState();
    if (name === 'codex') return codexState();
    if (name === 'victory') return victoryState();
    if (name === 'defeat') return defeatState();
    return null;
  }

  Atlas.shots = { stageShot: stageShot, midGameState: midGameState };
})(typeof window !== 'undefined' ? window : globalThis);
