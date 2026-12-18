// render.js — draws the map table, hands, atlases and codex from campaign state.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  // suitGlyph(suitId, size): each suit's own shape — star, waves, arch, spiral.
  function suitGlyph(suitId, size) {
    var c = Atlas.cards.SUIT_BY_ID[suitId].color;
    var paths = {
      beacon: '<polygon points="24,3 29,18 45,18 32,28 37,44 24,34 11,44 16,28 3,18 19,18" fill="' + c + '"/>',
      current: '<path d="M4 14 Q14 6 24 14 T44 14" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>' +
               '<path d="M4 26 Q14 18 24 26 T44 26" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>' +
               '<path d="M4 38 Q14 30 24 38 T44 38" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>',
      ruin: '<polygon points="24,4 44,16 4,16" fill="' + c + '"/>' +
            '<rect x="8" y="20" width="6" height="18" fill="' + c + '"/><rect x="21" y="20" width="6" height="18" fill="' + c + '"/>' +
            '<rect x="34" y="20" width="6" height="18" fill="' + c + '"/><rect x="4" y="40" width="40" height="5" fill="' + c + '"/>',
      gale: '<path d="M40 14 H18 a8 8 0 1 0 8 8" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>' +
            '<path d="M44 28 H14 a7 7 0 1 1 7 7" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>'
    };
    return '<svg class="glyph" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true">' + paths[suitId] + '</svg>';
  }

  function inkPips(cost) {
    var pips = '';
    for (var i = 0; i < 3; i++) pips += '<span class="pip' + (i < cost ? ' on' : '') + '"></span>';
    return '<span class="inkpips" title="Ink cost ' + cost + '">' + pips + '</span>';
  }

  // cardHTML(card, opts): a big readable card — value, glyph, suit, ink cost.
  function cardHTML(card, opts) {
    opts = opts || {};
    var suit = Atlas.cards.SUIT_BY_ID[card.suit];
    var cls = 'card suit-' + card.suit + (opts.small ? ' small' : '') +
      (opts.playable ? ' playable' : '') + (opts.dim ? ' dim' : '') +
      (opts.winner ? ' trick-winner' : '') + (opts.enter ? ' enter-' + opts.enter : '');
    var action = opts.playable ? ' data-action="play" data-card="' + card.id + '" tabindex="0" role="button"' : '';
    return '<div class="' + cls + '"' + action + ' style="--suit:' + suit.color + ';--suit-dark:' + suit.dark + '">' +
      '<div class="card-top"><span class="card-value">' + card.value + '</span>' + suitGlyph(card.suit, opts.small ? 20 : 26) + '</div>' +
      '<div class="card-mid">' + suitGlyph(card.suit, opts.small ? 34 : 52) + '</div>' +
      '<div class="card-name">' + suit.name.toUpperCase() + '</div>' +
      '<div class="card-ink">INK <b>' + card.cost + '</b>' + inkPips(card.cost) + '</div></div>';
  }

  // tileHTML(tile, opts): a territory tile claimed into an atlas, or offered in a draft.
  function tileHTML(tile, opts) {
    opts = opts || {};
    var suit = Atlas.cards.SUIT_BY_ID[tile.suit];
    var cls = 'tile suit-' + tile.suit + (opts.offer ? ' offer' : '') + (opts.fresh ? ' fresh' : '');
    var action = opts.offer ? ' data-action="draft" data-index="' + opts.index + '" tabindex="0" role="button"' : '';
    return '<div class="' + cls + '"' + action + ' style="--suit:' + suit.color + ';--suit-dark:' + suit.dark + '">' +
      suitGlyph(tile.suit, opts.offer ? 40 : 22) +
      '<div class="tile-name">' + tile.name + '</div>' +
      '<div class="tile-meta">' + suit.name + ' · +' + tile.points + '</div></div>';
  }

  function favorHearts(favor) {
    var out = '';
    for (var i = 0; i < Atlas.rules.START_FAVOR; i++) {
      out += '<span class="heart' + (i < favor ? ' on' : '') + '">◆</span>';
    }
    return out;
  }

  // atlasPanelHTML(state, who): score, ink, favor, claimed tiles, discoveries.
  function atlasPanelHTML(state, who) {
    var isYou = who === 'you';
    var tiles = state.atlas[who].map(function (t, i) {
      return tileHTML(t, { fresh: i === state.atlas[who].length - 1 && state.phase !== 'over' });
    }).join('');
    if (!tiles) tiles = '<div class="atlas-empty">No land claimed yet.<br>Win a trick to claim territory.</div>';
    var found = Atlas.combos.COMBOS.filter(function (c) {
      return state.discoveries[who].indexOf(c.id) !== -1;
    }).map(function (c) { return '<div class="discovery">✦ ' + c.name + ' <b>+' + c.bonus + '</b></div>'; }).join('');
    return '<div class="panel-head ' + (isYou ? 'you' : 'veyr') + '">' +
      '<div class="panel-name">' + (isYou ? 'YOUR ATLAS' : 'VEYR · RIVAL') + '</div>' +
      '<div class="panel-score"><span class="score-num" id="score-' + who + '">' + Atlas.rules.scoreOf(state, who) + '</span>' +
      '<span class="score-goal">/ ' + Atlas.rules.TARGET_SCORE + ' atlas · ' + state.atlas[who].length + ' claimed</span></div></div>' +
      '<div class="vitals"><span class="vital">INK <b>' + state.ink[who] + '</b></span>' +
      '<span class="vital">FAVOR ' + favorHearts(state.favor[who]) + '</span>' +
      '<span class="vital">TRICKS WON <b>' + state.tricksWon[who] + '</b></span></div>' +
      '<div class="atlas-grid">' + tiles + '</div>' +
      (found ? '<div class="discoveries">' + found + '</div>' : '');
  }

  // tableHTML(state): the trick in the middle, the draft choice, or the message.
  function tableHTML(state) {
    var html = '';
    if (state.callout) html += '<div class="callout">' + state.callout + '</div>';
    html += '<div class="trick-row">';
    ['veyr', 'you'].forEach(function (who) {
      var card = state.table[who];
      html += '<div class="trick-slot"><div class="trick-label">' + (who === 'you' ? 'YOU' : 'VEYR') +
        (state.leader === who && card ? ' · LEADS' : '') + '</div>' +
        (card ? cardHTML(card, { winner: state.trickWinner === who, enter: who }) : '<div class="card ghost"></div>') +
        '</div>';
    });
    html += '</div>';
    if (state.phase === 'draft' && state.draft) {
      if (state.draftFor === 'you') {
        html += '<div class="draft-box"><div class="draft-title">TRICK WON — CLAIM 1 TERRITORY</div>' +
          '<div class="draft-row">' + state.draft.map(function (t, i) { return tileHTML(t, { offer: true, index: i }); }).join('') + '</div></div>';
      } else {
        html += '<div class="draft-box"><div class="draft-title">VEYR WON — CLAIMING 1 TERRITORY…</div>' +
          '<div class="draft-row">' + state.draft.map(function (t) { return tileHTML(t, {}); }).join('') + '</div></div>';
      }
    } else if (state.message) {
      html += '<div class="table-message">' + state.message + '</div>';
    }
    return html;
  }

  // codexHTML(state): the Combo Codex — every named discovery and its requirement.
  function codexHTML(state) {
    var counts = Atlas.combos.suitCounts(state.atlas.you);
    var rows = Atlas.combos.COMBOS.map(function (c) {
      var unlocked = state.discoveries.you.indexOf(c.id) !== -1;
      var needs = Object.keys(c.need).map(function (suit) {
        return suitGlyph(suit, 16) + '<span>' + Math.min(counts[suit], c.need[suit]) + '/' + c.need[suit] + '</span>';
      }).join(' ');
      return '<div class="codex-row' + (unlocked ? ' unlocked' : '') + '">' +
        '<div class="codex-name">' + (unlocked ? '✦ ' : '◇ ') + c.name + ' <b>+' + c.bonus + '</b></div>' +
        '<div class="codex-need">' + c.text + '</div><div class="codex-progress">' + needs + '</div></div>';
    }).join('');
    return '<div class="codex"><div class="codex-title">COMBO CODEX — NAMED DISCOVERIES</div>' +
      '<div class="codex-sub">One territory claimed per trick won. Claim suits to unlock discoveries.</div>' + rows +
      '<button class="btn small-btn" data-action="codex">Close codex (C)</button></div>';
  }

  // render(state): paint every region of the table from state.
  function render(state) {
    document.getElementById('stage').classList.toggle('codex-open', !!state.codexOpen);
    document.getElementById('chart-label').textContent =
      'CHART ' + state.chart + ' OF ' + Atlas.rules.CHARTS + ' · TRICK ' + state.trick + ' OF ' + Atlas.rules.TRICKS_PER_CHART;
    document.getElementById('panel-you').innerHTML = atlasPanelHTML(state, 'you');
    document.getElementById('panel-veyr').innerHTML = atlasPanelHTML(state, 'veyr');
    document.getElementById('veyr-hand').innerHTML =
      '<div class="hand-label">VEYR\'S HAND</div><div class="hand-row">' +
      state.hands.veyr.map(function (c) { return cardHTML(c, { small: true }); }).join('') + '</div>';
    var legal = state.phase === 'play' && state.turn === 'you'
      ? Atlas.rules.legalPlays(state, 'you').map(function (c) { return c.id; }) : [];
    document.getElementById('your-hand').innerHTML =
      '<div class="hand-label">YOUR HAND — ' + (legal.length ? 'play a glowing card (keys 1-' + state.hands.you.length + ')' : 'ink ' + state.ink.you) + '</div>' +
      '<div class="hand-row">' + state.hands.you.map(function (c) {
        var playable = legal.indexOf(c.id) !== -1;
        return cardHTML(c, { playable: playable, dim: legal.length > 0 && !playable });
      }).join('') + '</div>';
    document.getElementById('table').innerHTML = tableHTML(state);
    var codex = document.getElementById('codex-slot');
    codex.innerHTML = state.codexOpen ? codexHTML(state) : '';
    document.getElementById('status').textContent = state.message || '';
  }

  Atlas.render = {
    suitGlyph: suitGlyph, cardHTML: cardHTML, tileHTML: tileHTML,
    atlasPanelHTML: atlasPanelHTML, tableHTML: tableHTML, codexHTML: codexHTML, render: render
  };
})(typeof window !== 'undefined' ? window : globalThis);
