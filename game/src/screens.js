// screens.js — title screen with how-to-play, and the victory / defeat screens.
(function (g) {
  'use strict';
  var Atlas = g.Atlas = g.Atlas || {};

  function suitLegend() {
    return Atlas.cards.SUITS.map(function (s) {
      return '<span class="legend-suit" style="--suit:' + s.color + '">' +
        Atlas.render.suitGlyph(s.id, 30) + '<b>' + s.name + '</b><small>' + s.tag + '</small></span>';
    }).join('');
  }

  // titleHTML(): the Cartographer's Trial — premise, signature mechanic, how to play.
  function titleHTML() {
    return '<div class="screen title-screen">' +
      '<div class="title-kicker">THE CARTOGRAPHER\'S TRIAL</div>' +
      '<h1 class="game-title">THE LAST ATLAS</h1>' +
      '<div class="title-rule">WIN THE TRICK. &nbsp;CHOOSE THE TERRITORY. &nbsp;BUILD THE ATLAS.</div>' +
      '<p class="title-story">One uncharted sea, two rival cartographers. Outplay <b>Veyr</b> trick by trick: ' +
      'every trick you win, you draft new land into your atlas. Complete named discoveries, ' +
      'reach <b>' + Atlas.rules.TARGET_SCORE + ' atlas points</b> across three charts — or watch Veyr claim the world without you.</p>' +
      '<div class="legend">' + suitLegend() + '</div>' +
      '<div class="howto">' +
      '<span><b>1 · Follow suit</b> if you can. Highest card of the lead suit wins the trick.</span>' +
      '<span><b>2 · Ink</b> pays for power: a 9 costs 3 ink, a 2 costs 1. Winners regain ink.</span>' +
      '<span><b>3 · Claim land</b> — one territory per trick won; suit combos unlock discoveries.</span>' +
      '<span><b>4 · Favor</b> falls when you lose a trick by 4+. At zero, your charter is revoked.</span>' +
      '</div>' +
      '<button class="btn big-btn" data-action="begin">BEGIN THE TRIAL</button>' +
      '<div class="title-foot">Mouse or keys 1-8 to play a card · C for the Combo Codex · Enter to begin</div></div>';
  }

  // endHTML(state): victory or defeat over the finished atlas, with the margin.
  function endHTML(state) {
    var won = state.winner === 'you';
    var you = Atlas.rules.scoreOf(state, 'you');
    var veyr = Atlas.rules.scoreOf(state, 'veyr');
    var margin = Math.abs(you - veyr);
    var found = Atlas.combos.COMBOS.filter(function (c) {
      return state.discoveries.you.indexOf(c.id) !== -1;
    }).map(function (c) { return '<span class="end-discovery">✦ ' + c.name + ' +' + c.bonus + '</span>'; }).join(' ');
    return '<div class="screen end-screen ' + (won ? 'victory' : 'defeat') + '">' +
      '<div class="title-kicker">' + (won ? 'THE ATLAS IS COMPLETE' : 'THE SEA KEEPS ITS SECRET') + '</div>' +
      '<h1 class="game-title end-title">' + (won ? 'VICTORY' : 'DEFEAT') + '</h1>' +
      '<p class="title-story">' + state.endReason + '</p>' +
      '<div class="end-scores">' +
      '<div class="end-score you"><span>YOUR ATLAS</span><b>' + you + '</b><small>' + state.atlas.you.length + ' territories claimed · ' + state.tricksWon.you + ' tricks won</small></div>' +
      '<div class="end-margin">margin<br><b>' + margin + '</b></div>' +
      '<div class="end-score veyr"><span>VEYR</span><b>' + veyr + '</b><small>' + state.atlas.veyr.length + ' territories claimed · ' + state.tricksWon.veyr + ' tricks won</small></div></div>' +
      (found ? '<div class="end-discoveries">Named discoveries: ' + found + '</div>' : '') +
      '<button class="btn big-btn" data-action="again">' + (won ? 'PLAY AGAIN' : 'RETRY THE TRIAL') + '</button>' +
      '<div class="title-foot">Enter to play again</div></div>';
  }

  // showScreen(html) / hideScreen(): overlay management.
  function showScreen(html) {
    var slot = document.getElementById('screen-slot');
    slot.innerHTML = html;
    slot.classList.add('visible');
  }
  function hideScreen() {
    var slot = document.getElementById('screen-slot');
    slot.innerHTML = '';
    slot.classList.remove('visible');
  }

  Atlas.screens = { titleHTML: titleHTML, endHTML: endHTML, showScreen: showScreen, hideScreen: hideScreen };
})(typeof window !== 'undefined' ? window : globalThis);
