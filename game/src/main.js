// main.js — wires input, turn flow and screens together; the trial itself.
(function (g) {
  'use strict';
  var Atlas = g.Atlas;
  var state = null;
  var busy = false;
  var campaignSeed = 20261218;

  function render() { Atlas.render.render(state); }

  // startCampaign(seed): deal chart one and show the title over the table.
  function startCampaign(seed) {
    state = Atlas.rules.newCampaign(seed);
    busy = false;
    render();
    Atlas.screens.showScreen(Atlas.screens.titleHTML());
  }

  function beginPlay() {
    Atlas.anim.ensureAudio();
    Atlas.screens.hideScreen();
    state.phase = 'play';
    state.message = 'Your lead. Win the trick, choose the territory.';
    render();
    maybeVeyrTurn();
  }

  // playYourCard(cardId): the player's move, then Veyr answers.
  function playYourCard(cardId) {
    if (busy || state.phase !== 'play' || state.turn !== 'you') return;
    var legal = Atlas.rules.legalPlays(state, 'you');
    if (!legal.some(function (c) { return c.id === cardId; })) return;
    Atlas.anim.ensureAudio();
    Atlas.rules.playCard(state, 'you', cardId);
    Atlas.anim.sounds.play();
    state.callout = '';
    render();
    afterCardPlayed();
  }

  // afterCardPlayed(): if both cards are down, resolve; else hand the turn over.
  function afterCardPlayed() {
    if (state.table.you && state.table.veyr) {
      busy = true;
      setTimeout(resolveAndDraft, 850);
    } else {
      maybeVeyrTurn();
    }
  }

  // maybeVeyrTurn(): Veyr plays after a readable beat.
  function maybeVeyrTurn() {
    if (state.phase !== 'play' || state.turn !== 'veyr' || busy) return;
    busy = true;
    setTimeout(function () {
      var card = Atlas.ai.chooseCard(state);
      Atlas.rules.playCard(state, 'veyr', card.id);
      Atlas.anim.sounds.play();
      busy = false;
      render();
      afterCardPlayed();
    }, 700);
  }

  // resolveAndDraft(): award the trick, sweep it to the winner, open the draft.
  function resolveAndDraft() {
    var winner = Atlas.rules.resolveTrick(state);
    render();
    Atlas.anim.sweepTrick(winner);
    if (winner === 'you') Atlas.anim.sounds.win(); else Atlas.anim.sounds.lose();
    busy = false;
    if (state.draftFor === 'veyr') {
      busy = true;
      setTimeout(function () {
        chooseDraft(Atlas.ai.chooseDraft(state));
        busy = false;
      }, 1100);
    }
  }

  // chooseDraft(index): chart the territory, then next trick, chart or ending.
  function chooseDraft(index) {
    if (state.phase !== 'draft' || !state.draft) return;
    var who = state.draftFor;
    Atlas.rules.applyDraft(state, index);
    Atlas.anim.sounds.draft();
    if (state.callout) Atlas.anim.sounds.discovery();
    render();
    Atlas.anim.popScore(who);
    if (state.phase === 'over') {
      if (state.winner === 'you') Atlas.anim.sounds.fanfare();
      setTimeout(function () { Atlas.screens.showScreen(Atlas.screens.endHTML(state)); }, 650);
      return;
    }
    if (state.phase === 'chartend') {
      busy = true;
      setTimeout(function () {
        state.phase = 'play';
        state.message = state.leader === 'you' ? 'New chart. Your lead.' : 'New chart. Veyr leads.';
        busy = false;
        render();
        maybeVeyrTurn();
      }, 1500);
      return;
    }
    maybeVeyrTurn();
  }

  // onAction(action, el): every clickable thing on the table.
  function onAction(action, el) {
    if (action === 'begin') beginPlay();
    else if (action === 'again') { campaignSeed += 7919; startCampaign(campaignSeed); beginPlay(); }
    else if (action === 'play') playYourCard(el.getAttribute('data-card'));
    else if (action === 'draft') { if (!busy && state.draftFor === 'you') chooseDraft(Number(el.getAttribute('data-index'))); }
    else if (action === 'codex') { state.codexOpen = !state.codexOpen; render(); }
  }

  // onKey(event): 1-8 play a card, C toggles the codex, Enter begins / retries.
  function onKey(event) {
    var key = event.key.toLowerCase();
    if (key === 'c') { state.codexOpen = !state.codexOpen; render(); return; }
    if (key === 'enter') {
      if (state.phase === 'title') beginPlay();
      else if (state.phase === 'over') onAction('again', null);
      return;
    }
    var n = parseInt(key, 10);
    if (n >= 1 && n <= state.hands.you.length && state.phase === 'play') {
      playYourCard(state.hands.you[n - 1].id);
    }
  }

  // fitStage(): scale the fixed 1280x720 chart table to the window.
  function fitStage() {
    var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    document.getElementById('stage').style.transform = 'translate(-50%,-50%) scale(' + scale + ')';
  }

  // boot(): screenshot staging when asked, otherwise a fresh trial at the title.
  function boot() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (el) onAction(el.getAttribute('data-action'), el);
    });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', fitStage);
    fitStage();
    var shot = new URLSearchParams(window.location.search).get('shot');
    var staged = shot ? Atlas.shots.stageShot(shot) : null;
    if (staged) {
      document.body.classList.add('shot');
      state = staged;
      render();
      if (state.phase === 'over') Atlas.screens.showScreen(Atlas.screens.endHTML(state));
      return;
    }
    startCampaign(campaignSeed);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
  Atlas.main = { boot: boot, startCampaign: startCampaign };
})(typeof window !== 'undefined' ? window : globalThis);
