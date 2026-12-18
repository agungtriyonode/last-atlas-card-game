// rules.js — pure campaign rules: win the trick, choose the territory, build the atlas.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};
  var CHARTS = 3;          // three charts to complete the atlas
  var TRICKS_PER_CHART = 8;
  var TARGET_SCORE = 58;   // reach it and the atlas is complete at once (playtest v2: 48 ended most trials early)
  var START_INK = 18;
  var CHALLENGER_INK = 2;  // the challenger's charter grants a little extra ink
  var CHART_INK = 6;       // fresh ink when a new chart is dealt
  var TRICK_INK = 2;       // ink refunded to the trick winner
  var START_FAVOR = 6;     // lose a trick by 4+ and the court loses faith in you

  function other(who) { return who === 'you' ? 'veyr' : 'you'; }

  // newCampaign(seed): a fresh trial against Veyr, the rival cartographer.
  function newCampaign(seed) {
    var state = {
      seed: seed, rand: Atlas.rng.mulberry32(seed),
      chart: 1, trick: 1, leader: 'you', turn: 'you',
      hands: { you: [], veyr: [] }, table: { you: null, veyr: null },
      ink: { you: START_INK + CHALLENGER_INK, veyr: START_INK },
      favor: { you: START_FAVOR, veyr: START_FAVOR },
      atlas: { you: [], veyr: [] },
      discoveries: { you: [], veyr: [] },
      phase: 'title', draft: null, draftFor: null, trickWinner: null,
      winner: null, endReason: '', message: '', callout: '', codexOpen: false,
      tricksWon: { you: 0, veyr: 0 }
    };
    dealChart(state);
    return state;
  }

  // dealChart(state): shuffle the 36-card deck, deal 8 each for this chart; the rest stays undealt.
  function dealChart(state) {
    var deck = Atlas.rng.shuffleInPlace(Atlas.cards.buildDeck(), state.rand);
    state.hands.you = Atlas.cards.sortHand(deck.slice(0, TRICKS_PER_CHART));
    state.hands.veyr = Atlas.cards.sortHand(deck.slice(TRICKS_PER_CHART, TRICKS_PER_CHART * 2));
    state.table = { you: null, veyr: null };
    state.trick = 1;
    if (state.chart > 1) {
      state.ink.you += CHART_INK;
      state.ink.veyr += CHART_INK;
    }
  }

  // scoreOf(state, who): territory points plus named-discovery bonuses.
  function scoreOf(state, who) {
    var total = 0;
    state.atlas[who].forEach(function (t) { total += t.points; });
    Atlas.combos.COMBOS.forEach(function (c) {
      if (state.discoveries[who].indexOf(c.id) !== -1) total += c.bonus;
    });
    return total;
  }

  // legalPlays(state, who): follow the lead suit if you can; never empty on your turn.
  function legalPlays(state, who) {
    var hand = state.hands[who];
    if (hand.length === 0) return [];
    var pool = hand;
    var lead = state.table[other(who)];
    if (lead && state.leader !== who) {
      var follow = hand.filter(function (c) { return c.suit === lead.suit; });
      if (follow.length > 0) pool = follow;
    }
    var affordable = pool.filter(function (c) { return c.cost <= state.ink[who]; });
    if (affordable.length > 0) return affordable;
    // Out of ink: the cheapest legal card is played on credit, so play never deadlocks.
    var cheapest = pool.slice().sort(function (a, b) { return a.cost - b.cost || a.value - b.value; })[0];
    return [cheapest];
  }

  // playCard(state, who, cardId): pay ink, put the card on the table. Returns the card.
  function playCard(state, who, cardId) {
    var idx = -1;
    state.hands[who].forEach(function (c, i) { if (c.id === cardId) idx = i; });
    if (idx === -1) return null;
    var card = state.hands[who].splice(idx, 1)[0];
    state.ink[who] = Math.max(0, state.ink[who] - card.cost);
    state.table[who] = card;
    state.turn = other(who);
    return card;
  }

  // trickWinnerOf(state): highest card of the lead suit takes the trick.
  function trickWinnerOf(state) {
    var leadWho = state.leader;
    var followWho = other(leadWho);
    var lead = state.table[leadWho];
    var follow = state.table[followWho];
    if (!lead || !follow) return null;
    if (follow.suit === lead.suit && follow.value > lead.value) return followWho;
    return leadWho;
  }

  // resolveTrick(state): award the trick, apply Favor, offer the territory draft.
  function resolveTrick(state) {
    var winner = trickWinnerOf(state);
    var loser = other(winner);
    state.trickWinner = winner;
    state.tricksWon[winner]++;
    state.ink[winner] += TRICK_INK;
    var lead = state.table[state.leader];
    var follow = state.table[other(state.leader)];
    // A crushing defeat (followed suit, lost by 4+) costs the loser one Favor.
    if (follow.suit === lead.suit && Math.abs(lead.value - follow.value) >= 4) {
      state.favor[loser] = Math.max(0, state.favor[loser] - 1);
    }
    var taken = {};
    state.atlas.you.concat(state.atlas.veyr).forEach(function (t) { taken[t.name] = true; });
    state.draft = Atlas.territories.draftOffer(state.rand, taken);
    state.draftFor = winner;
    state.phase = 'draft';
    state.message = winner === 'you'
      ? 'You win the trick — choose the territory.'
      : 'Veyr wins the trick and claims new land.';
    return winner;
  }

  // applyDraft(state, index): the winner claims the chosen tile (one territory per trick won); check discoveries and endings.
  function applyDraft(state, index) {
    var who = state.draftFor;
    var tile = state.draft[index];
    state.atlas[who].push(tile);
    state.draft = null;
    state.draftFor = null;
    state.table = { you: null, veyr: null };
    var fresh = Atlas.combos.newDiscoveries(state.atlas[who], state.discoveries[who]);
    state.callout = '';
    fresh.forEach(function (c) {
      state.discoveries[who].push(c.id);
      state.callout = (who === 'you' ? 'DISCOVERY — ' : 'Veyr claims — ') + c.name + ' +' + c.bonus;
    });
    if (checkEnd(state)) return tile;
    advance(state, who);
    return tile;
  }

  // advance(state, trickWinner): next trick (winner leads) or next chart.
  function advance(state, trickWinner) {
    state.leader = trickWinner;
    state.turn = trickWinner;
    state.trickWinner = null;
    if (state.trick >= TRICKS_PER_CHART) {
      state.chart++;
      state.phase = 'chartend';
      state.message = 'Chart ' + (state.chart - 1) + ' complete. A new chart is dealt…';
      dealChart(state);
      // The loser of the last trick leads the new chart, a small catch-up mercy.
      state.leader = other(trickWinner);
      state.turn = state.leader;
    } else {
      state.trick++;
      state.phase = 'play';
      state.message = state.leader === 'you' ? 'Your lead. Win the trick.' : 'Veyr leads. Answer the suit.';
    }
  }

  // checkEnd(state): atlas complete, Favor spent, or the third chart judged.
  function checkEnd(state) {
    var you = scoreOf(state, 'you');
    var veyr = scoreOf(state, 'veyr');
    function finish(winner, reason) {
      state.phase = 'over';
      state.winner = winner;
      state.endReason = reason;
      return true;
    }
    if (you >= TARGET_SCORE && you >= veyr) return finish('you', 'Your atlas reached ' + TARGET_SCORE + ' — the Last Atlas is complete.');
    if (veyr >= TARGET_SCORE && veyr > you) return finish('veyr', 'Veyr completed the atlas first.');
    if (state.favor.you <= 0) return finish('veyr', 'Your Favor is spent — the court withdraws its charter.');
    if (state.favor.veyr <= 0) return finish('you', 'Veyr\'s Favor is spent — the charter is yours.');
    var lastTrick = state.chart >= CHARTS && state.trick >= TRICKS_PER_CHART;
    if (lastTrick) {
      if (you > veyr) return finish('you', 'Three charts judged: your atlas is the greater work.');
      if (veyr > you) return finish('veyr', 'Three charts judged: Veyr\'s atlas outshines yours.');
      if (state.discoveries.you.length > state.discoveries.veyr.length) {
        return finish('you', 'Level scores — your named discoveries break the tie.');
      }
      return finish('veyr', 'Level scores — the court favours the incumbent, Veyr.');
    }
    return false;
  }

  Atlas.rules = {
    CHARTS: CHARTS, TRICKS_PER_CHART: TRICKS_PER_CHART, TARGET_SCORE: TARGET_SCORE,
    START_FAVOR: START_FAVOR, other: other, newCampaign: newCampaign, dealChart: dealChart,
    scoreOf: scoreOf, legalPlays: legalPlays, playCard: playCard,
    trickWinnerOf: trickWinnerOf, resolveTrick: resolveTrick, applyDraft: applyDraft
  };
})(typeof window !== 'undefined' ? window : globalThis);
