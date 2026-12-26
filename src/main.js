// ============================================================================
// Ante Three — Deeply Personalized 5-Girl Tabletop Roguelike UI
// Per-girl desk themes, BGM grooves, idle animations, active trait alerts,
// card hand-mod badges, vampire drain FX, and persistent 5-girl trophy shelf!
// ============================================================================

import {
  SUITS,
  SUIT_LIST,
  RUNES,
  ITEMS,
  CHARMS,
  RIVALS,
  RIVAL_ORDER,
  STAGES,
  MAX_RUNES_PER_CARD,
  MAX_ITEMS,
  MAX_CHARMS,
  MIN_DECK_SIZE,
  DIFFICULTIES,
  DIFFICULTY_ORDER,
  getStageConfig,
} from './data.js';
import {
  createNewRun,
  startStage,
  setupNextClash,
  getCard,
  getEffectiveSuit,
  canSlapRune,
  previewPlayerLine,
  previewRivalVisible,
  toggleSelectCard,
  swapSelectedSlots,
  rerollPlayerHand,
  useClashItem,
  canFoldForEco,
  foldForEco,
  resolveClash,
  openReward,
  pickStartDraftCharm,
  applyStartDraftRune,
  isStartDraftComplete,
  finishStartDraft,
  buyShopCharm,
  sellOwnedCharm,
  applyRewardRune,
  shopTrimCard,
  shopRecolorCard,
  applyRewardClone,
  rerollShop,
  pokeRival,
} from './engine.js';
import {
  renderHeartSvg,
  renderCardBackSvg,
  renderSuitSvg,
  renderRuneIconSvg,
  renderItemIconSvg,
  renderCharmIconSvg,
  renderUiIconSvg,
} from './art.js';
import { audio } from './audio.js';

// Preload all 5 girls' transparent PNG sprites for 0ms smooth expression swaps!
const preloaded = new Set();
Object.values(RIVALS).forEach((rival) => {
  Object.values(rival.sprites).forEach((src) => {
    if (preloaded.has(src)) return;
    preloaded.add(src);
    const img = new Image();
    img.src = src;
  });
});

const $ = (id) => document.getElementById(id);

const STORAGE_KEY = 'ante_three_progress_v1';
const LEGACY_STORAGE_KEY = 'wicked_progress_v3';

const REVEAL_QUIPS = {
  momo: '三号底牌，翻开咯。',
  yuu: '翻开三号牌……好困。',
  nini: '轮到我的三号牌了。',
  meru: '最后一张，揭晓吧。',
  riri: '三号底牌，请看。',
};

const TITLE_POKES_BY_RIVAL = {
  momo: [
    { mood: 'blush', text: '别光戳我，进来打一局。' },
    { mood: 'smug', text: '五个人都在牌桌等你呢。' },
    { mood: 'panic', text: '喂，角别乱碰。' },
    { mood: 'idle', text: '挑牌 · 贴符 · 掀开她的三号底牌' },
  ],
  yuu: [
    { mood: 'blush', text: '在封面也要戳我吗……好困。' },
    { mood: 'smug', text: '进牌桌的话，小心我的枕头。' },
    { mood: 'idle', text: '今天也很想睡午觉。' },
  ],
  nini: [
    { mood: 'smug', text: '快点开始，我都等急了。' },
    { mood: 'blush', text: '猫耳别随便揉。' },
    { mood: 'victory', text: '待会儿第 2 轮直接加倍哦。' },
  ],
  meru: [
    { mood: 'smug', text: '新调的变色药水，进牌桌试试？' },
    { mood: 'blush', text: '别总戳帽子，会挡住视线。' },
    { mood: 'victory', text: '符文越多，共振给的点数越厚。' },
  ],
  riri: [
    { mood: 'blush', text: '赢过我一次，就准你多看两眼吧。' },
    { mood: 'smug', text: '再来打一局？这次我可不留手。' },
    { mood: 'victory', text: '三号底牌，还是留到牌桌上见。' },
  ],
};

let state = null;
let busy = false;
let titleRivalId = 'momo';
let titlePokeIdx = 0;
let lastTraitAlertKey = null;
let traitPopupTimer = null;
let ecoArmed = false;
let ecoArmTimer = null;
let replayTutArmed = false;
let tutorialStep = null; // null | 0(build_line) | 1(use_peek) | 2(clash_or_eco) | 3(done)
let tutorialLastAction = null; // 'clash' | 'eco'
let selectedDifficulty = 'normal';

// ============================================================================
// PERSISTENT 5-GIRL CONQUEST TROPHY STORAGE
// ============================================================================
function emptyDiffStats() {
  return { easy: 0, normal: 0, hard: 0 };
}

function loadProgress() {
  const defaults = {
    conquered: [],
    bestScore: 0,
    clears: 0,
    tutorialDone: false,
    clearsByDifficulty: emptyDiffStats(),
    bestScoreByDifficulty: emptyDiffStats(),
    preferredDifficulty: 'normal',
  };
  try {
    if (typeof localStorage === 'undefined') return defaults;
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const cbd = parsed.clearsByDifficulty || {};
    const bbd = parsed.bestScoreByDifficulty || {};
    const pref = DIFFICULTIES[parsed.preferredDifficulty] ? parsed.preferredDifficulty : 'normal';
    return {
      conquered: Array.isArray(parsed.conquered) ? parsed.conquered : [],
      bestScore: Number(parsed.bestScore) || 0,
      clears: Number(parsed.clears) || 0,
      tutorialDone: Boolean(parsed.tutorialDone),
      clearsByDifficulty: {
        easy: Number(cbd.easy) || 0,
        normal: Number(cbd.normal) || 0,
        hard: Number(cbd.hard) || 0,
      },
      bestScoreByDifficulty: {
        easy: Number(bbd.easy) || 0,
        normal: Number(bbd.normal) || 0,
        hard: Number(bbd.hard) || 0,
      },
      preferredDifficulty: pref,
    };
  } catch {
    return defaults;
  }
}

function markTutorialDone() {
  const prog = loadProgress();
  if (!prog.tutorialDone) {
    prog.tutorialDone = true;
    saveProgress(prog);
  }
}

function saveProgress(prog) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
  } catch {
    // Ignore storage quota or private mode failures cleanly
  }
}

function recordProgressFromState(st, isAllClear = false) {
  const prog = loadProgress();
  let changed = false;
  for (const rid of st.conqueredThisRun) {
    if (!prog.conquered.includes(rid)) {
      prog.conquered.push(rid);
      changed = true;
    }
  }
  if (st.bestScore > prog.bestScore) {
    prog.bestScore = st.bestScore;
    changed = true;
  }
  const diffId = (st.difficulty && DIFFICULTIES[st.difficulty]) ? st.difficulty : 'hard';
  if (!prog.bestScoreByDifficulty) prog.bestScoreByDifficulty = emptyDiffStats();
  if (!prog.clearsByDifficulty) prog.clearsByDifficulty = emptyDiffStats();
  if (st.bestScore > (prog.bestScoreByDifficulty[diffId] || 0)) {
    prog.bestScoreByDifficulty[diffId] = st.bestScore;
    changed = true;
  }
  if (isAllClear) {
    prog.clears += 1;
    prog.clearsByDifficulty[diffId] = (prog.clearsByDifficulty[diffId] || 0) + 1;
    changed = true;
  }
  if (changed) saveProgress(prog);
  return prog;
}

function formatFormulaHtml(raw) {
  const esc = String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return esc.replace(
    /(\+\d+\s*筹码)|(×\d+(?:\.\d+)?)|([+-]\d+(?:\.\d+)?×)|([+-]\d+(?!\s*筹码))/g,
    (m, chip, xmult, addMult, pts) => {
      if (chip) return `<span class="fm-chip">${chip}</span>`;
      if (xmult) return `<span class="fm-xmult">${xmult}</span>`;
      if (addMult) return `<span class="fm-mult">${addMult}</span>`;
      if (pts) return `<span class="fm-pts">${pts}</span>`;
      return m;
    },
  );
}

// ============================================================================
// INIT & EVENTS
// ============================================================================
function init() {
  $('ico-guide').innerHTML = renderUiIconSvg('guide', 17);
  $('ico-deck').innerHTML = renderUiIconSvg('deck', 18);
  $('ico-draw-pile').innerHTML = renderUiIconSvg('deck', 15);
  $('btn-sound').innerHTML = renderUiIconSvg('sound_on', 19);
  $('btn-restart').innerHTML = renderUiIconSvg('restart', 19);
  syncSoundUi();
  $('ico-reroll').innerHTML = renderUiIconSvg('reroll', 16);
  $('ico-eco').innerHTML = renderUiIconSvg('eco', 16);
  $('ico-chips').innerHTML = renderUiIconSvg('chip', 15);
  $('ico-shop-chips').innerHTML = renderUiIconSvg('chip', 19);
  $('ico-shop-reroll').innerHTML = renderUiIconSvg('reroll', 15);
  $('ico-trim').innerHTML = renderUiIconSvg('trim', 16);
  $('ico-recolor').innerHTML = renderUiIconSvg('palette', 16);
  $('ico-clone').innerHTML = renderUiIconSvg('clone', 16);

  document.body.dataset.rival = 'momo';
  selectedDifficulty = loadProgress().preferredDifficulty || 'normal';
  renderTitleDifficulty();
  renderTitleTrophies();

  $('btn-title-momo').addEventListener('click', (e) => {
    audio.playPoke();
    const rival = RIVALS[titleRivalId] || RIVALS.momo;
    const pool = TITLE_POKES_BY_RIVAL[rival.id] || TITLE_POKES_BY_RIVAL.momo;
    const entry = pool[titlePokeIdx % pool.length];
    titlePokeIdx += 1;
    const img = $('title-momo-img');
    img.src = rival.sprites[entry.mood] || rival.sprites.idle;
    triggerClass(img, 'momo-squish', 340);
    const subEl = $('title-sub');
    subEl.textContent = entry.text;
    subEl.classList.remove('is-empty');
    spawnBurst(e.clientX, e.clientY, [rival.accent, '#ffd166'], 8, true);
  });

  $('btn-start').addEventListener('click', () => {
    audio.startBgm();
    audio.playTap(true);
    const prog = loadProgress();
    launchNewRun({ tutorial: !prog.tutorialDone });
  });

  $('btn-tutorial-start').addEventListener('click', () => {
    audio.startBgm();
    audio.playTap(true);
    launchNewRun({ tutorial: true });
  });

  $('btn-guide').addEventListener('click', () => {
    if (!state || busy) return;
    audio.playTap(true);
    openQuickGuideModal();
  });

  $('btn-close-guide').addEventListener('click', () => closeQuickGuideModal());
  $('overlay-guide').addEventListener('click', (e) => {
    if (e.target === $('overlay-guide')) closeQuickGuideModal();
  });

  $('btn-replay-tutorial').addEventListener('click', () => {
    if (!replayTutArmed) {
      replayTutArmed = true;
      audio.playTap(false);
      $('btn-replay-tutorial').textContent = '会重开到第 1 关，再点一次确认';
      $('btn-replay-tutorial').style.color = '#ef476f';
      return;
    }
    closeQuickGuideModal();
    audio.playTap(true);
    launchNewRun({ tutorial: true });
  });

  $('btn-tutorial-skip').addEventListener('click', () => {
    audio.playTap(false);
    finishTutorial();
  });

  $('btn-tutorial-done').addEventListener('click', () => {
    audio.playTap(true);
    finishTutorial();
  });

  // Clicking dimmed area outside the spotlight gently nudges attention back to the glowing target!
  ['tut-mask-top', 'tut-mask-bottom', 'tut-mask-left', 'tut-mask-right'].forEach((id) => {
    $(id).addEventListener('click', () => {
      audio.playTap(false);
      triggerClass($('tut-hole'), 'is-nudge', 340);
    });
  });

  initFxCanvas();

  window.addEventListener('resize', () => {
    resizeFxCanvas();
    if (tutorialStep !== null && tutorialStep < 3) {
      syncAndRenderTutorial();
    }
  });

  $('btn-sound').addEventListener('click', (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const pop = $('sound-popover');
    if (!pop) return;
    const willOpen = pop.classList.contains('hidden');
    pop.classList.toggle('hidden', !willOpen);
    if (willOpen) syncSoundUi();
  });

  $('vol-bgm').addEventListener('input', (e) => {
    const val = Number(e.target ? e.target.value : $('vol-bgm').value);
    audio.setBgmVolume(val / 100);
    if (state && !audio.muted && audio.bgmVolume > 0 && !audio.bgmPlaying) {
      audio.startBgm();
    }
    syncSoundUi();
  });

  $('vol-sfx').addEventListener('input', (e) => {
    const val = Number(e.target ? e.target.value : $('vol-sfx').value);
    audio.setSfxVolume(val / 100);
    syncSoundUi();
  });

  $('vol-sfx').addEventListener('change', () => {
    if (!audio.muted && audio.sfxVolume > 0) audio.playTap(true);
  });

  $('btn-sound-mute').addEventListener('click', () => {
    audio.toggleMute();
    syncSoundUi();
  });

  if (typeof document.addEventListener === 'function') {
    document.addEventListener('click', (e) => {
      const pop = $('sound-popover');
      const wrap = $('sound-menu-wrap');
      if (!pop || !wrap || pop.classList.contains('hidden')) return;
      if (!wrap.contains || !wrap.contains(e.target)) {
        pop.classList.add('hidden');
      }
    });
  }

  $('btn-restart').addEventListener('click', () => {
    if (busy || !state) return;
    audio.playTap(false);
    $('restart-warn-text').textContent = `当前正在第 ${state.stage} 关（已贴 ${state.totalRunesSlapped} 枚符文），重开将清空本局进度。`;
    $('overlay-restart').classList.remove('hidden');
  });

  $('btn-cancel-restart').addEventListener('click', () => {
    audio.playTap(true);
    $('overlay-restart').classList.add('hidden');
  });

  $('overlay-restart').addEventListener('click', (e) => {
    if (e.target === $('overlay-restart')) $('overlay-restart').classList.add('hidden');
  });

  $('btn-confirm-restart').addEventListener('click', () => {
    $('overlay-restart').classList.add('hidden');
    audio.playTap(true);
    launchNewRun({ tutorial: false });
  });

  $('btn-deck').addEventListener('click', () => {
    if (!state) return;
    renderDeckModal();
    $('overlay-deck').classList.remove('hidden');
  });

  $('btn-draw-pile').addEventListener('click', () => {
    if (!state) return;
    renderDeckModal();
    $('overlay-deck').classList.remove('hidden');
  });

  [0, 1].forEach((idx) => {
    const btn = $(`player-arrow-${idx}`);
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (busy || !state || state.phase !== 'playing') return;
      if (swapSelectedSlots(state, idx, idx + 1)) {
        audio.playFlip();
        renderBoard();
      }
    });
  });

  $('btn-close-deck').addEventListener('click', () => $('overlay-deck').classList.add('hidden'));
  $('overlay-deck').addEventListener('click', (e) => {
    if (e.target === $('overlay-deck')) $('overlay-deck').classList.add('hidden');
  });

  $('btn-poke-rival').addEventListener('click', (e) => {
    if (!state) return;
    audio.playPoke();
    pokeRival(state);
    renderRival(true, false);
    spawnBurst(e.clientX, e.clientY, [state.rival.accent, '#ffd166'], 10, true);
  });

  $('btn-cancel-mode').addEventListener('click', () => {
    if (!state || busy) return;
    disarmEco();
    state.activeItemUid = null;
    state.activePocketRuneIdx = null;
    renderAll();
  });

  $('btn-reroll').addEventListener('click', () => {
    if (!state || busy || state.rerollsLeft <= 0) return;
    disarmEco();
    audio.playFlip();
    rerollPlayerHand(state);
    renderAll();
  });

  $('btn-eco').addEventListener('click', () => {
    if (!state || busy || !canFoldForEco(state)) return;
    if (!ecoArmed) {
      ecoArmed = true;
      audio.playTap(false);
      if (ecoArmTimer) clearTimeout(ecoArmTimer);
      ecoArmTimer = setTimeout(() => {
        if (ecoArmed) {
          ecoArmed = false;
          renderBoard();
        }
      }, 3800);
      renderBoard();
      return;
    }
    disarmEco();
    handleEcoFold();
  });

  $('btn-clash').addEventListener('click', () => {
    disarmEco();
    handleClash();
  });

  $('btn-next-stage').addEventListener('click', () => {
    if (!state) return;
    if (state.phase === 'start_draft') {
      if (!isStartDraftComplete(state)) return;
      audio.playTap(true);
      finishStartDraft(state);
      renderAll();
      return;
    }
    if (state.phase !== 'reward') return;
    disarmEco();
    audio.playTap(true);
    startStage(state, state.stage + 1);
    renderAll();
  });

  $('btn-shop-reroll').addEventListener('click', (e) => {
    if (!state || !state.shop || state.phase !== 'reward') return;
    const res = rerollShop(state);
    if (!res.ok) return;
    audio.playCoin();
    spawnBurst(e.clientX, e.clientY, ['#ffd166', '#f59f00'], 10, true);
    renderRewardOverlay();
  });

  $('btn-shop-trim').addEventListener('click', () => {
    const shop = state && state.shop;
    if (!shop || shop.trimDone || state.playerDeck.length <= MIN_DECK_SIZE || state.chips < shop.trimCost) return;
    shop.selectedRuneIdx = null;
    shop.mode = shop.mode === 'trim' ? null : 'trim';
    audio.playTap(shop.mode === 'trim');
    renderRewardOverlay();
  });

  $('btn-shop-recolor').addEventListener('click', () => {
    const shop = state && state.shop;
    if (!shop || shop.recolorDone || state.chips < shop.recolorCost) return;
    shop.selectedRuneIdx = null;
    shop.mode = shop.mode === 'recolor' ? null : 'recolor';
    audio.playTap(shop.mode === 'recolor');
    renderRewardOverlay();
  });

  $('btn-reward-clone').addEventListener('click', () => {
    const shop = state && state.shop;
    if (!shop || !shop.canClone || shop.cloneDone || state.chips < shop.cloneCost) return;
    shop.selectedRuneIdx = null;
    shop.mode = shop.mode === 'clone' ? null : 'clone';
    audio.playTap(shop.mode === 'clone');
    renderRewardOverlay();
  });

  window.addEventListener('keydown', (e) => {
    if (!state || busy) return;
    if (!$('overlay-tut-done').classList.contains('hidden')) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        finishTutorial();
      }
      return;
    }
    if (!$('overlay-guide').classList.contains('hidden')) {
      if (e.key === 'Escape') closeQuickGuideModal();
      return;
    }
    if (!$('overlay-restart').classList.contains('hidden')) {
      if (e.key === 'Escape') $('overlay-restart').classList.add('hidden');
      return;
    }
    if (!$('overlay-deck').classList.contains('hidden')) {
      if (e.key === 'Escape') $('overlay-deck').classList.add('hidden');
      return;
    }
    if (state.phase === 'start_draft') {
      if ((e.key === 'Enter' || e.key === ' ') && isStartDraftComplete(state)) {
        e.preventDefault();
        audio.playTap(true);
        finishStartDraft(state);
        renderAll();
      }
      return;
    }
    if (state.phase !== 'playing') return;
    if (tutorialStep !== null && tutorialStep < 3) return; // Let spotlight guide clicks cleanly!

    if (e.key >= '1' && e.key <= '5') {
      const uid = state.playerHand[Number(e.key) - 1];
      if (uid) handleHandCardClick(uid);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleClash();
    } else if (e.key.toLowerCase() === 'r') {
      if (state.rerollsLeft > 0) {
        audio.playFlip();
        rerollPlayerHand(state);
        renderAll();
      }
    } else if (e.key === 'Escape') {
      const pop = $('sound-popover');
      if (pop && !pop.classList.contains('hidden')) {
        pop.classList.add('hidden');
        return;
      }
      disarmEco();
      state.activeItemUid = null;
      state.activePocketRuneIdx = null;
      state.selectedUids = [];
      renderAll();
    }
  });
}

function syncSoundUi() {
  const bgmPct = Math.round(audio.bgmVolume * 100);
  const sfxPct = Math.round(audio.sfxVolume * 100);
  const muted = audio.isEffectivelyMuted();
  const bgmSlider = $('vol-bgm');
  const sfxSlider = $('vol-sfx');
  if (bgmSlider) bgmSlider.value = String(bgmPct);
  if (sfxSlider) sfxSlider.value = String(sfxPct);
  if ($('vol-bgm-val')) $('vol-bgm-val').textContent = `${bgmPct}%`;
  if ($('vol-sfx-val')) $('vol-sfx-val').textContent = `${sfxPct}%`;
  $('btn-sound').innerHTML = renderUiIconSvg(muted ? 'sound_off' : 'sound_on', 19);
  const muteBtn = $('btn-sound-mute');
  if (muteBtn) muteBtn.textContent = audio.muted ? '恢复声音' : '全部静音';
}

function renderTitleDifficulty() {
  const row = $('title-diff-row');
  if (!row) return;
  const prog = loadProgress();
  const clearsMap = prog.clearsByDifficulty || emptyDiffStats();
  row.innerHTML = '';

  DIFFICULTY_ORDER.forEach((id) => {
    const cfg = DIFFICULTIES[id];
    const isSelected = selectedDifficulty === id;
    const cleared = (clearsMap[id] || 0) > 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `diff-pill-btn ${isSelected ? 'is-selected' : ''}`;
    btn.dataset.difficulty = id;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    if (isSelected) {
      btn.style.background = cfg.bg;
      btn.style.borderColor = '#1f1a1c';
    }
    btn.innerHTML = `<span>${cfg.name}</span>${cleared ? `<span class="diff-clear-check" title="已通关">✓</span>` : ''}`;
    attachTooltip(btn, cfg.name, cfg.desc);
    btn.addEventListener('click', () => {
      if (selectedDifficulty === id) return;
      selectedDifficulty = id;
      const p = loadProgress();
      p.preferredDifficulty = id;
      saveProgress(p);
      audio.playTap(true);
      renderTitleDifficulty();
    });
    row.appendChild(btn);
  });
}

function renderTitleTrophies() {
  const prog = loadProgress();
  const row = $('title-trophy-row');
  const rec = $('title-record');
  if (!row) return;
  row.innerHTML = '';

  RIVAL_ORDER.forEach((rid) => {
    const r = RIVALS[rid];
    const conquered = prog.conquered.includes(rid);
    const selectable = conquered || rid === 'momo';
    const isSelected = titleRivalId === rid;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `trophy-badge ${conquered ? 'is-conquered' : 'is-locked'} ${isSelected ? 'is-selected' : ''}`;
    btn.innerHTML = `
      <span class="trophy-avatar" style="${conquered ? `background:${r.haloBg}` : ''}">
        <img src="${r.sprites.idle}" alt="${r.name}" />
      </span>
      ${conquered ? `<span class="trophy-check">✓</span>` : ''}
      <span class="trophy-name">${conquered ? r.name : '???'}</span>
    `;
    attachTooltip(
      btn,
      conquered ? `${r.name} · ${r.traitName}` : `${r.name}`,
      conquered ? `${r.traitDesc}\n点击切换封面` : `赢过 ${r.name} 解锁`,
    );
    btn.addEventListener('click', (e) => {
      if (!selectable) {
        audio.playTap(false);
        const subEl = $('title-sub');
        subEl.textContent = `赢过 ${r.name} 解锁`;
        subEl.classList.remove('is-empty');
        return;
      }
      audio.playPoke();
      titleRivalId = rid;
      titlePokeIdx = 0;
      document.body.dataset.rival = rid;
      audio.setTheme(rid);
      const img = $('title-momo-img');
      img.src = r.sprites.idle;
      img.alt = r.name;
      img.className = `momo-sprite ${r.animClass}`;
      triggerClass(img, 'momo-squish', 340);
      const subEl = $('title-sub');
      subEl.textContent = `${r.name} · ${r.traitName}`;
      subEl.classList.remove('is-empty');
      spawnBurst(e.clientX, e.clientY, [r.accent, '#ffd166'], 10, true);
      renderTitleTrophies();
    });
    row.appendChild(btn);
  });

  if (prog.conquered.length > 0 || prog.bestScore > 0) {
    rec.classList.remove('hidden');
    const parts = [`${prog.conquered.length}/5`];
    if (prog.bestScore > 0) parts.push(`最高 ${prog.bestScore.toLocaleString()}`);
    if (prog.clears > 0) parts.push(`通关 ${prog.clears}`);
    rec.textContent = parts.join(' · ');
  } else {
    rec.classList.add('hidden');
  }
}

function disarmEco() {
  ecoArmed = false;
  if (ecoArmTimer) {
    clearTimeout(ecoArmTimer);
    ecoArmTimer = null;
  }
}

function finishTutorial() {
  tutorialStep = null;
  tutorialLastAction = null;
  markTutorialDone();
  hideTutorialLayer();
  $('overlay-tut-done').classList.add('hidden');
}

function hideTutorialLayer() {
  const layer = $('tut-layer');
  if (layer) layer.classList.add('hidden');
}

function getUnionRect(elements, pad = 8) {
  const rects = elements
    .filter(Boolean)
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r && (r.width > 0 || r.height > 0));
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left)) - pad;
  const top = Math.min(...rects.map((r) => r.top)) - pad;
  const right = Math.max(...rects.map((r) => r.left + r.width)) + pad;
  const bottom = Math.max(...rects.map((r) => r.top + r.height)) + pad;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const x = Math.max(4, left);
  const y = Math.max(4, top);
  const w = Math.min(vw - 8, right) - x;
  const h = Math.min(vh - 8, bottom) - y;
  return { x, y, w: Math.max(24, w), h: Math.max(24, h) };
}

function positionSpotlight(rect, preferredDir = 'below') {
  if (!rect) return;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const { x, y, w, h } = rect;

  const x1 = Math.floor(x);
  const y1 = Math.floor(y);
  const x2 = Math.ceil(x + w);
  const y2 = Math.ceil(y + h);

  const hole = $('tut-hole');
  hole.style.left = `${x1}px`;
  hole.style.top = `${y1}px`;
  hole.style.width = `${x2 - x1}px`;
  hole.style.height = `${y2 - y1}px`;

  // Position 4 GPU-composited dimmed shields strictly around the glowing cutout (zero overlap/seams)!
  const setBox = (id, bx, by, bw, bh) => {
    const el = $(id);
    el.style.left = `${Math.max(0, bx)}px`;
    el.style.top = `${Math.max(0, by)}px`;
    el.style.width = `${Math.max(0, bw)}px`;
    el.style.height = `${Math.max(0, bh)}px`;
  };
  setBox('tut-mask-top', 0, 0, vw, y1);
  setBox('tut-mask-bottom', 0, y2, vw, vh - y2);
  setBox('tut-mask-left', 0, y1, x1, y2 - y1);
  setBox('tut-mask-right', x2, y1, vw - x2, y2 - y1);

  // Position floating Momo coach popover cleanly beside the cutout!
  const pop = $('tut-popover');
  const arrow = $('tut-arrow');
  const pr = pop.getBoundingClientRect();
  const popW = (pr && pr.width > 40) ? pr.width : 288;
  const popH = (pr && pr.height > 40) ? pr.height : 112;
  const gap = 16;

  let dir = preferredDir;
  if (dir === 'below' && y + h + gap + popH > vh - 10) dir = 'above';
  else if (dir === 'above' && y - gap - popH < 10) dir = 'below';
  else if (dir === 'right' && x + w + gap + popW > vw - 10) dir = 'above';

  let px = 0;
  let py = 0;
  if (dir === 'below') {
    px = x + w / 2 - popW / 2;
    py = y + h + gap;
  } else if (dir === 'above') {
    px = x + w / 2 - popW / 2;
    py = y - gap - popH;
  } else if (dir === 'right') {
    px = x + w + gap;
    py = y + h / 2 - popH / 2;
  } else {
    px = x - gap - popW;
    py = y + h / 2 - popH / 2;
  }

  px = Math.max(12, Math.min(vw - popW - 12, px));
  py = Math.max(12, Math.min(vh - popH - 12, py));

  pop.className = `tut-popover dir-${dir}`;
  pop.style.left = `${Math.round(px)}px`;
  pop.style.top = `${Math.round(py)}px`;

  // Aim speech pointer arrow dead-center at the spotlight target!
  if (dir === 'below' || dir === 'above') {
    const ax = Math.max(24, Math.min(popW - 24, (x + w / 2) - px));
    arrow.style.left = `${Math.round(ax)}px`;
    arrow.style.top = '';
  } else {
    const ay = Math.max(24, Math.min(popH - 24, (y + h / 2) - py));
    arrow.style.top = `${Math.round(ay)}px`;
    arrow.style.left = '';
  }
}

function syncAndRenderTutorial() {
  const layer = $('tut-layer');
  const doneModal = $('overlay-tut-done');
  if (!layer) return;

  if (tutorialStep === null || !state || busy || (state.phase !== 'playing' && tutorialStep < 3)) {
    hideTutorialLayer();
    if (doneModal) doneModal.classList.add('hidden');
    return;
  }

  // Auto-advance 3-step interactive spotlight as the player acts!
  if (tutorialStep === 0 && state.selectedUids.length >= 3) {
    tutorialStep = 1;
    audio.playTutorialStep();
  }
  if (tutorialStep === 1 && (state.rivalSlot3Revealed || state.items.length === 0)) {
    tutorialStep = 2;
    audio.playTutorialStep();
  }

  // Step 3: Clean centered graduation card!
  if (tutorialStep === 3) {
    hideTutorialLayer();
    $('tut-done-body').textContent = tutorialLastAction === 'eco'
      ? '让一手废掉了她的好牌，下轮自带 +1.0× 反打。'
      : '赢下一关就能进小店，按自己的节奏打完六关吧。';
    doneModal.classList.remove('hidden');
    return;
  }

  doneModal.classList.add('hidden');
  layer.classList.remove('hidden');

  // Render 3 crisp progress dots
  $('tut-dots').innerHTML = [0, 1, 2]
    .map((i) => `<span class="tut-dot ${i < tutorialStep ? 'is-done' : (i === tutorialStep ? 'is-cur' : '')}"></span>`)
    .join('');

  const avatar = $('tut-avatar');
  const titleEl = $('tut-title');
  const bodyEl = $('tut-body');
  const subEl = $('tut-sub');
  subEl.classList.add('hidden');

  let targets = [];
  let dir = 'below';
  let pad = 8;

  if (tutorialStep === 0) {
    avatar.src = RIVALS.momo.sprites.idle;
    titleEl.textContent = `摆 3 张牌（${state.selectedUids.length}/3）`;
    bodyEl.textContent = '按 1→2→3 顺序摆牌（递增/递减/等差/连顺/对称都有加成）。';
    subEl.textContent = '点两张牌之间的箭头可一键互换位置。';
    subEl.classList.remove('hidden');
    targets = [$('player-score-box'), $('player-slots'), $('hand-dock')];
    dir = 'above';
    pad = 8;
  } else if (tutorialStep === 1) {
    avatar.src = RIVALS.momo.sprites.panic;
    titleEl.textContent = '偷看底牌';
    bodyEl.textContent = '点左侧【偷看底牌】，提前翻开对手盖着的 3 号牌。';
    targets = [$('items-list')];
    dir = 'right';
    pad = 8;
  } else if (tutorialStep === 2) {
    avatar.src = RIVALS.momo.sprites.smug;
    titleEl.textContent = '拼点，还是让一手？';
    const pPrev = previewPlayerLine(state);
    const rPrev = previewRivalVisible(state);
    if (ecoArmed) {
      bodyEl.textContent = '再点一次【确认 -1♥】';
      subEl.textContent = '只扣 1 颗心，废掉她这手牌，下轮 +1.0× 并赚 +5 筹码。';
    } else if (pPrev.max > rPrev.visibleScore) {
      bodyEl.textContent = `你 ${pPrev.max} 分 > 对手 ${rPrev.visibleScore} 分，点【拼点】拿下。`;
      subEl.textContent = '打不过时可点【让一手】只扣 1 心止损反打。';
    } else {
      bodyEl.textContent = `对手 ${rPrev.visibleScore} 分更高，点【让一手】止损反打。`;
      subEl.textContent = '只扣 1 颗心，换 +5 筹码、下轮 +1.0× 与换牌。';
    }
    subEl.classList.remove('hidden');
    targets = [$('btn-eco'), $('btn-clash')];
    dir = 'below';
    pad = 9;
  }

  const applyPos = () => {
    const rect = getUnionRect(targets, pad);
    if (rect) positionSpotlight(rect, dir);
  };
  applyPos();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(applyPos);
  }
}

function openQuickGuideModal() {
  replayTutArmed = false;
  const replayBtn = $('btn-replay-tutorial');
  replayBtn.textContent = '重玩教程';
  replayBtn.style.color = '';

  const cards = [
    {
      ico: renderCharmIconSvg('tiny_rebel', 26),
      bg: '#e6f9f2',
      title: '挂件与小店',
      desc: '过关赚取筹码，在小店购买挂件、贴符文、删弱牌或改花色。',
    },
    {
      ico: renderSuitSvg('heart', 24),
      bg: '#fff0f3',
      title: '牌序与牌型',
      desc: '严格按 1→2→3 顺序结算：递增 +0.6×、递减 +18 点、对称 +0.8×、等差 +1.3×、连顺 +1.6×。点牌间箭头可互换。',
    },
    {
      ico: renderItemIconSvg('peek', 26),
      bg: '#e0f2fe',
      title: '手头道具',
      desc: '偷看 3 号底牌、封印符文、借用符文或对调对手站位。',
    },
    {
      ico: renderUiIconSvg('eco', 24),
      bg: '#fff4d6',
      title: '让一手',
      desc: '预测打不过时只扣 1 颗心（免暴击和吸血），换取 +5 筹码与下轮 +1.0×。',
    },
  ];

  $('guide-cards').innerHTML = cards
    .map((c) => `
      <div class="guide-card">
        <span class="guide-ico" style="background:${c.bg}">${c.ico}</span>
        <div>
          <strong>${c.title}</strong>
          <p>${formatFormulaHtml(c.desc)}</p>
        </div>
      </div>
    `)
    .join('');

  $('overlay-guide').classList.remove('hidden');
}

function closeQuickGuideModal() {
  replayTutArmed = false;
  $('overlay-guide').classList.add('hidden');
}

function hideTraitPopup() {
  if (traitPopupTimer) {
    clearTimeout(traitPopupTimer);
    traitPopupTimer = null;
  }
  const pop = $('trait-popup');
  if (pop) {
    pop.classList.remove('is-animating');
    pop.classList.add('hidden');
  }
}

function showTraitPopup(rival, text) {
  const pop = $('trait-popup');
  if (!pop || !rival || !text) return;
  hideTraitPopup();
  const av = $('trait-popup-avatar');
  if (av) av.src = rival.sprites.smug || rival.sprites.idle;
  const tag = $('trait-popup-tag');
  if (tag) {
    tag.textContent = `${rival.name} · ${rival.traitName}`;
    tag.style.background = rival.accent;
  }
  const txt = $('trait-popup-text');
  if (txt) txt.textContent = text;
  pop.style.background = rival.haloBg;
  pop.classList.remove('hidden');
  pop.classList.add('is-animating');
  traitPopupTimer = setTimeout(() => {
    hideTraitPopup();
  }, 1950);
}

function returnToTitle() {
  busy = false;
  disarmEco();
  hideTraitPopup();
  tutorialStep = null;
  hideTutorialLayer();
  $('overlay-tut-done').classList.add('hidden');
  $('overlay-guide').classList.add('hidden');
  $('overlay-restart').classList.add('hidden');
  state = null;
  lastTraitAlertKey = null;
  hideTooltip();
  $('overlay-reward').classList.add('hidden');
  $('overlay-end').classList.add('hidden');
  $('overlay-deck').classList.add('hidden');
  $('view-game').classList.add('hidden');
  $('view-title').classList.remove('hidden');
  document.body.dataset.rival = titleRivalId;
  audio.setTheme(titleRivalId);
  renderTitleDifficulty();
  renderTitleTrophies();
}

function launchNewRun(opts = {}) {
  busy = false;
  disarmEco();
  hideTraitPopup();
  lastTraitAlertKey = null;
  const startTut = Boolean(opts && opts.tutorial);
  const diffId = (opts && opts.difficulty && DIFFICULTIES[opts.difficulty]) ? opts.difficulty : selectedDifficulty;
  tutorialStep = startTut ? 0 : null;
  tutorialLastAction = null;
  state = createNewRun(Math.random, { tutorial: startTut, difficulty: diffId });
  $('view-title').classList.add('hidden');
  $('view-game').classList.remove('hidden');
  $('overlay-reward').classList.add('hidden');
  $('overlay-end').classList.add('hidden');
  $('overlay-deck').classList.add('hidden');
  $('overlay-tut-done').classList.add('hidden');
  $('overlay-guide').classList.add('hidden');
  $('overlay-restart').classList.add('hidden');
  $('clash-banner').classList.add('hidden');
  renderAll();
}

// ============================================================================
// RENDERING
// ============================================================================
function renderAll() {
  if (!state) return;
  hideTooltip();

  // Sync per-girl desk color theme & cozy BGM groove!
  document.body.dataset.rival = state.rival.id;
  audio.setTheme(state.rival.id);

  // Fire animated cut-in skill popup once per newly triggered board trick (zero board squeeze!)
  if (state.rivalTraitAlert && !busy && state.phase === 'playing') {
    const key = `${state.stage}:${state.clashIndex}:${state.rivalTraitAlert}`;
    if (key !== lastTraitAlertKey) {
      lastTraitAlertKey = key;
      audio.playTraitAlert(state.rival.id);
      showTraitPopup(state.rival, state.rivalTraitAlert);
    }
  }

  renderRoadmap();
  renderGimmickAndFlags();
  renderRival(false, false);
  renderHearts($('rival-hearts'), state.rivalHp, state.rivalMaxHp);
  renderHearts($('player-hearts'), state.playerHp, state.playerMaxHp);
  renderCharmsAndChips();
  renderItems();
  renderBoard();

  if (state.phase === 'start_draft') {
    $('overlay-end').classList.add('hidden');
    renderStartDraftOverlay();
    $('overlay-reward').classList.remove('hidden');
  } else if (state.phase === 'reward') {
    $('overlay-end').classList.add('hidden');
    renderRewardOverlay();
    $('overlay-reward').classList.remove('hidden');
  } else if (state.phase === 'gameover' || state.phase === 'victory_choice') {
    $('overlay-reward').classList.add('hidden');
    renderEndOverlay();
    $('overlay-end').classList.remove('hidden');
  } else {
    $('overlay-reward').classList.add('hidden');
    $('overlay-end').classList.add('hidden');
  }
}

function renderRoadmap() {
  const wrap = $('stage-roadmap');
  if (state.stage > STAGES.length) {
    wrap.innerHTML = `<span class="road-node is-current" style="background:${state.rival.accent}">${state.stageConfig.title}</span>`;
    return;
  }
  const html = [];
  STAGES.forEach((s, idx) => {
    const r = RIVALS[s.rivalId];
    const done = s.stage < state.stage;
    const cur = s.stage === state.stage;
    const style = cur ? `style="background:${r.accent}"` : '';
    const text = done ? '✓' : (cur ? `${s.stage} ${r.name}` : (s.stage === 6 ? '★' : `${s.stage}`));
    html.push(`<span class="road-node ${done ? 'is-done' : ''} ${cur ? 'is-current' : ''}" ${style}>${text}</span>`);
    if (idx < STAGES.length - 1) html.push(`<span class="road-sep">›</span>`);
  });
  wrap.innerHTML = html.join('');
}

function renderGimmickAndFlags() {
  const diffBadge = $('diff-badge');
  if (diffBadge && state.difficultyConfig) {
    diffBadge.textContent = state.difficultyConfig.name;
    diffBadge.style.background = state.difficultyConfig.bg;
    attachTooltip(diffBadge, `难度：${state.difficultyConfig.name}`, state.difficultyConfig.desc);
  }
  const cfg = state.stageConfig;
  const pill = $('gimmick-pill');
  if (cfg.gimmickId === 'none') {
    pill.classList.add('hidden');
  } else {
    pill.classList.remove('hidden');
    $('gimmick-tag').textContent = cfg.gimmickName;
    $('gimmick-text').textContent = cfg.gimmickFormula || cfg.gimmickDesc;
    attachTooltip(pill, cfg.gimmickName, cfg.gimmickDesc);
  }

  const wrap = $('active-flags');
  wrap.innerHTML = '';
  if (state.ecoBonusMult > 0) {
    wrap.innerHTML += `<span class="flag-pill is-eco">让手 +${state.ecoBonusMult}×</span>`;
  }
  if (state.doubleStake) {
    wrap.innerHTML += `<span class="flag-pill">加倍扣 2 心</span>`;
  }
  if (state.rivalDrainActive) {
    wrap.innerHTML += `<span class="flag-pill is-drain">残血吸血</span>`;
  }
  if (state.playerSlot3Overclock) {
    wrap.innerHTML += `<span class="flag-pill is-violet">3 号双响</span>`;
  }
  if (state.borrowedRunesForSlot3.length > 0) {
    const tags = state.borrowedRunesForSlot3.map((id) => RUNES[id].tag).join(' ');
    wrap.innerHTML += `<span class="flag-pill is-mint">借用 ${tags}</span>`;
  }
}

function renderRivalVisual(container, rival, mood) {
  const src = rival.sprites[mood] || rival.sprites.idle;
  const existing = container.querySelector('img');
  if (existing) {
    if (!existing.src.endsWith(src)) existing.src = src;
    existing.alt = rival.name;
  } else {
    container.innerHTML = `<img src="${src}" alt="${rival.name}" class="momo-sprite" />`;
  }
}

function renderRival(squish = false, shake = false) {
  const rival = state.rival;
  const mood = state.rivalMood || 'idle';

  $('rival-name').textContent = state.stage === 6 ? '全力阿桃' : rival.name;
  $('rival-name').style.color = rival.accent;
  $('rival-epithet').textContent = state.stage === 6 ? '终局对手' : rival.epithet;
  $('rival-row-tag').textContent = `${rival.name}出牌`;

  // Per-girl signature trait pill in Left Rail
  const traitPill = $('rival-trait-pill');
  if (traitPill) {
    $('rival-trait-dot').style.background = rival.accent;
    $('rival-trait-name').textContent = rival.traitName;
    traitPill.style.background = rival.haloBg;
    traitPill.classList.toggle('is-triggered', Boolean(state.rivalTraitAlert));
    attachTooltip(traitPill, `${rival.name}专属特质：${rival.traitName}`, rival.traitDesc);
  }

  // Distinct per-girl idle motion personality!
  const wrap = $('rival-art-wrap');
  wrap.className = `rival-art-wrap ${rival.animClass || 'momo-bob'}`;
  renderRivalVisual(wrap, rival, mood);

  const halo = $('rival-halo');
  halo.style.background = mood === 'panic' ? '#fff4d6' : rival.haloBg;
  halo.className = `momo-halo mood-${mood}`;

  const bubble = $('rival-bubble');
  if (bubble.textContent !== state.rivalLine) {
    bubble.textContent = state.rivalLine;
    triggerClass(bubble, 'speech-bubble', 240);
  }
  if (shake) triggerClass(wrap, 'momo-shake', 420);
  else if (squish) triggerClass(wrap, 'momo-squish', 360);
}

function renderHearts(container, hp, maxHp, prevHp = null) {
  container.innerHTML = '';
  for (let i = 0; i < maxHp; i++) {
    const span = document.createElement('span');
    span.className = 'heart-node';
    if (prevHp !== null && i >= hp && i < prevHp) {
      span.classList.add('heart-hit');
    } else if (prevHp !== null && i < hp && i >= prevHp) {
      span.classList.add('heart-heal');
    }
    span.innerHTML = renderHeartSvg(i < hp, 23);
    container.appendChild(span);
  }
}

function renderCharmsAndChips() {
  $('chips-num').textContent = state.chips;
  attachTooltip(
    $('chips-pill'),
    `筹码 ${state.chips}`,
    '过关 / 让一手 赚取 · 小店消费',
  );

  const strip = $('charms-strip');
  strip.innerHTML = '';
  for (let i = 0; i < MAX_CHARMS; i++) {
    const cid = state.charms[i];
    const pin = document.createElement('span');
    if (cid && CHARMS[cid]) {
      const c = CHARMS[cid];
      pin.className = 'charm-pin';
      pin.dataset.charmId = cid;
      pin.style.background = c.bg;
      pin.innerHTML = renderCharmIconSvg(cid, 24);
      attachTooltip(pin, c.name, c.desc);
    } else {
      pin.className = 'charm-pin is-empty';
      attachTooltip(pin, `空槽 (${state.charms.length}/${MAX_CHARMS})`, '过关小店购买');
    }
    strip.appendChild(pin);
  }
}

function renderItems() {
  const wrap = $('items-list');
  wrap.innerHTML = '';
  for (let i = 0; i < MAX_ITEMS; i++) {
    const it = state.items[i];
    if (!it) {
      const empty = document.createElement('div');
      empty.className = 'item-empty-slot';
      wrap.appendChild(empty);
      continue;
    }
    const def = ITEMS[it.id];
    const active = state.activeItemUid === it.uid;
    let disabled = busy || state.phase !== 'playing';
    if (it.id === 'peek' && state.rivalSlot3Revealed) disabled = true;
    if (it.id === 'double_stake' && state.doubleStake) disabled = true;
    if (it.id === 'overclock' && state.playerSlot3Overclock) disabled = true;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = disabled;
    btn.className = `item-btn ${active ? 'is-active' : ''}`;
    btn.style.background = def.bg;
    btn.innerHTML = `
      <span class="item-icon-box">${renderItemIconSvg(it.id, 22)}</span>
      <span class="item-info">
        <strong>${def.name}</strong>
        <small class="item-formula">${def.shortFormula || def.desc}</small>
      </span>
    `;
    attachTooltip(btn, def.name, def.desc);
    btn.addEventListener('click', (e) => {
      if (disabled) return;
      handleItemClick(it, e.currentTarget);
    });
    wrap.appendChild(btn);
  }
}

function renderBoard() {
  // 1) Floating targeting pill (never shifts or squeezes the board!)
  const targetBar = $('target-bar');
  const activeItem = state.items.find((it) => it.uid === state.activeItemUid) || null;

  if (activeItem) {
    targetBar.classList.remove('hidden');
    $('target-bar-text').textContent = `点选对手的牌，使用【${ITEMS[activeItem.id].name}】`;
  } else {
    targetBar.classList.add('hidden');
  }

  // 3) Rival's 3 Clash Slots & Formula Preview
  const rPrev = previewRivalVisible(state);
  if (!busy) {
    $('rival-score-box').classList.remove('is-live', 'is-hot', 'is-fever');
    $('rival-pts-chip').textContent = `${rPrev.pts}`;
    $('rival-mult-chip').textContent = `${rPrev.mult}×`;
    const rText = rPrev.visibleScore.toLocaleString();
    const rNum = $('rival-score-num');
    rNum.textContent = rText;
    rNum.classList.toggle('is-compact-num', rText.length >= 7);
    $('rival-score-suffix').textContent = rPrev.fullRevealed ? '' : '+ ?';
  }

  for (let i = 0; i < 3; i++) {
    const slotEl = $(`rival-slot-${i}`);
    const inner = slotEl.querySelector('.slot-inner');
    const uid = state.rivalSlots[i];
    const isHiddenCard = i === 2 && !state.rivalSlot3Revealed;
    const isSealed = state.rivalSealedSlots.includes(i);
    const slotExtraRunes = i === 2 ? state.rivalBonusSlot3Runes : [];
    slotEl.classList.toggle('has-card', Boolean(uid));

    let isTarget = false;
    if (activeItem && uid && !busy) {
      if (activeItem.id === 'seal' && !isSealed) isTarget = true;
      if (activeItem.id === 'copy_rune' && !isHiddenCard) {
        const rc = getCard(state.rivalDeck, uid);
        if (rc && (rc.runes.length + slotExtraRunes.length) > 0) isTarget = true;
      }
    }
    slotEl.classList.toggle('is-item-target', isTarget);
    inner.innerHTML = '';

    if (uid) {
      const card = getCard(state.rivalDeck, uid);
      const cardEl = isHiddenCard
        ? buildCardBackElement(state.rival.id)
        : buildCardElement(card, { isStatic: !isTarget, isSealed, extraRunes: slotExtraRunes });

      if (isTarget) {
        cardEl.addEventListener('click', (e) => {
          const res = useClashItem(state, activeItem.uid, i);
          if (res.ok) {
            audio.playItem();
            spawnBurst(e.clientX, e.clientY, ['#8b5cf6', '#ef476f', '#ffd166'], 16, true);
            renderAll();
            renderRival(false, true);
          }
        });
      }
      inner.appendChild(cardEl);
    }
  }

  // 4) Player's 3 Clash Slots & Formula Preview
  const pPrev = previewPlayerLine(state);
  if (!busy) {
    const pBox = $('player-score-box');
    pBox.classList.remove('is-live', 'is-hot', 'is-fever');
    $('player-pts-chip').textContent = `${pPrev.pts}`;
    $('player-mult-chip').textContent = `${pPrev.mult}×`;
    const scoreText = pPrev.hasRng
      ? `${pPrev.min.toLocaleString()}~${pPrev.max.toLocaleString()}`
      : pPrev.max.toLocaleString();
    const pNum = $('player-score-num');
    pNum.textContent = scoreText;
    pNum.classList.toggle('is-compact-num', scoreText.length >= 7);
    $('player-score-suffix').textContent = '';
    pBox.classList.toggle('is-winning', state.selectedUids.length > 0 && pPrev.min > rPrev.visibleScore && rPrev.fullRevealed);

    $('draw-pile-num').textContent = state.playerDraw.length;
    attachTooltip($('btn-draw-pile'), `牌堆余 ${state.playerDraw.length}`, `总计 ${state.playerDeck.length} 张 · 点击查看`);

    const chips = $('combo-chips');
    const ecoHtml = state.ecoBonusMult > 0
      ? `<span class="combo-chip" style="background:#f59f00;color:#1f1a1c">让手 +${state.ecoBonusMult}×</span>`
      : '';
    if (state.selectedUids.length === 0) {
      chips.innerHTML = ecoHtml || `<span class="vs-emblem">VS</span>`;
    } else if (pPrev.combo.tags.length > 0) {
      chips.innerHTML = ecoHtml + pPrev.combo.tags
        .map((t) => `<span class="combo-chip" style="background:${t.color}">${t.addPts ? `${t.label} +${t.addPts}点` : `${t.label} +${t.addMult}×`}</span>`)
        .join('');
    } else {
      chips.innerHTML = ecoHtml || `<span class="vs-emblem">VS</span>`;
    }
  }

  for (let i = 0; i < 3; i++) {
    const slotEl = $(`player-slot-${i}`);
    const inner = slotEl.querySelector('.slot-inner');
    const uid = state.selectedUids[i];
    slotEl.classList.toggle('has-card', Boolean(uid));
    inner.innerHTML = '';

    if (uid) {
      const card = getCard(state.playerDeck, uid);
      if (card) {
        const extraRunes = (i === state.selectedUids.length - 1) ? state.borrowedRunesForSlot3 : [];
        const cardEl = buildCardElement(card, {
          extraRunes,
          handMod: state.handMods[card.uid] || null,
        });
        cardEl.addEventListener('click', () => {
          if (busy) return;
          audio.playTap(false);
          toggleSelectCard(state, uid);
          renderBoard();
        });
        inner.appendChild(cardEl);
      }
    } else {
      const g = state.stageConfig.gimmickId;
      let hint = '';
      if (i === 0 && g === 'slot1_plus10') hint = '1号 +10';
      else if (i === 2 && g === 'slot3_plus16') hint = '3号 +16';
      else if (i === 2 && (g === 'slot3_overclock' || state.playerSlot3Overclock)) hint = '3号双响';
      inner.innerHTML = hint ? `<div class="slot-empty-text">${hint}</div>` : '';
    }
  }

  // Live left-to-right order step indicators & clickable swap arrows!
  const syncArrow = (arrowEl, leftCard, rightCard, isPlayer, idx, orderActive) => {
    if (!arrowEl) return;
    arrowEl.classList.remove('is-can-swap', 'is-asc', 'is-desc', 'is-eq', 'is-order-lit');
    if (leftCard && rightCard) {
      const diff = rightCard.baseValue - leftCard.baseValue;
      arrowEl.textContent = diff > 0 ? `+${diff}` : (diff < 0 ? `${diff}` : '=');
      arrowEl.classList.add(diff > 0 ? 'is-asc' : (diff < 0 ? 'is-desc' : 'is-eq'));
      if (orderActive) arrowEl.classList.add('is-order-lit');
      if (isPlayer) {
        arrowEl.classList.add('is-can-swap');
        arrowEl.disabled = busy || state.phase !== 'playing';
        attachTooltip(arrowEl, `互换 ${idx + 1} 号与 ${idx + 2} 号位`, `当前差值：${arrowEl.textContent}\n点击交换顺序，重新计算牌序加成。`);
      }
    } else {
      arrowEl.textContent = '→';
      if (isPlayer) {
        arrowEl.disabled = true;
        arrowEl.onmouseenter = null;
        arrowEl.onmousemove = null;
        arrowEl.onmouseleave = null;
      }
    }
  };

  const pCards = state.selectedUids.map((u) => getCard(state.playerDeck, u));
  const pOrderLit = Boolean(pPrev.combo && pPrev.combo.orderKind);
  syncArrow($('player-arrow-0'), pCards[0], pCards[1], true, 0, pOrderLit);
  syncArrow($('player-arrow-1'), pCards[1], pCards[2], true, 1, pOrderLit);

  const rCards = state.rivalSlots.map((u, idx) => {
    if (!u || (idx === 2 && !state.rivalSlot3Revealed)) return null;
    return getCard(state.rivalDeck, u);
  });
  const rOrderLit = Boolean(state.rivalSlot3Revealed && rPrev.combo && rPrev.combo.orderKind);
  syncArrow($('rival-arrow-0'), rCards[0], rCards[1], false, 0, rOrderLit);
  syncArrow($('rival-arrow-1'), rCards[1], rCards[2], false, 1, rOrderLit);

  // 5) Controls (Reroll + ECO Tactical Fold + Clash)
  $('btn-clash').disabled = busy || state.selectedUids.length === 0 || state.phase !== 'playing';
  $('btn-reroll').disabled = busy || state.rerollsLeft <= 0 || state.phase !== 'playing';
  $('btn-reroll-text').textContent = `${state.rerollsLeft}`;
  attachTooltip($('btn-reroll'), `换牌 (${state.rerollsLeft})`, state.selectedUids.length > 0 ? '重抽已选中牌' : '重抽全部手牌');

  const ecoBtn = $('btn-eco');
  const canEco = canFoldForEco(state) && !busy;
  ecoBtn.disabled = !canEco;
  ecoBtn.classList.toggle('is-arming', ecoArmed && canEco);
  if (!canFoldForEco(state)) {
    $('btn-eco-text').textContent = '1♥';
    attachTooltip(ecoBtn, '让一手', '1♥ 不可让步');
  } else if (ecoArmed) {
    $('btn-eco-text').textContent = '确认 -1♥';
    attachTooltip(ecoBtn, '确认让一手', '-1♥ (免暴击/吸血) → 保留手牌 · 废对手牌');
  } else {
    $('btn-eco-text').textContent = '让一手';
    const hasEcoChip = state.charms.includes('eco_chip');
    const ecoMultStr = hasEcoChip ? '+1.5×' : '+1.0×';
    const ecoChipsStr = hasEcoChip ? '+11 筹码' : '+5 筹码';
    const extraTip = state.doubleStake
      ? '\n可躲过本轮加倍（免扣 2 心）'
      : (state.rivalDrainActive ? '\n可阻止本轮吸血' : '');
    const itemTip = state.items.length < 2 ? '换牌 +1 与 1 件道具' : '换牌 +2';
    attachTooltip(
      ecoBtn,
      '让一手',
      `预测打不过时主动让出：只扣 1 颗心（免暴击/加倍/吸血），废掉对手本轮手牌，保留自己手牌，并获得 ${ecoChipsStr}、下轮 ${ecoMultStr}、${itemTip}。${extraTip}`,
    );
  }

  // 6) Hand cards
  const handWrap = $('hand-cards');
  handWrap.innerHTML = '';
  state.playerHand.forEach((uid, idx) => {
    const card = getCard(state.playerDeck, uid);
    if (!card) return;
    const selected = state.selectedUids.includes(uid);

    const cardEl = buildCardElement(card, {
      hotkey: idx + 1,
      isSelected: selected,
      handMod: state.handMods[card.uid] || null,
    });
    cardEl.addEventListener('click', (e) => handleHandCardClick(uid, e.currentTarget));
    handWrap.appendChild(cardEl);
  });

  // 7) Sync interactive tutorial spotlight & live step prompt!
  syncAndRenderTutorial();
}

// ============================================================================
// ACTIONS, ECO TACTICAL FOLD & SAVORED CLASH SHOWDOWN
// ============================================================================
function handleHandCardClick(uid) {
  if (busy || !state || state.phase !== 'playing') return;
  disarmEco();
  const was = state.selectedUids.includes(uid);
  if (toggleSelectCard(state, uid)) {
    audio.playTap(!was);
    renderBoard();
  }
}

async function handleEcoFold() {
  if (busy || !state || !canFoldForEco(state)) return;

  busy = true;
  hideTraitPopup();
  hideTutorialLayer();
  const prevPlayerHp = state.playerHp;
  const res = foldForEco(state);
  if (!res.ok) { busy = false; return; }

  audio.playEco();
  renderHearts($('player-hearts'), state.playerHp, state.playerMaxHp, prevPlayerHp);
  renderCharmsAndChips();
  renderItems();
  renderRival(true, false);

  const pr = $('player-score-box').getBoundingClientRect();
  spawnRing(pr.left + pr.width / 2, pr.top + pr.height / 2, '#f59f00');
  spawnBurst(pr.left + pr.width / 2, pr.top + pr.height / 2, ['#ffd166', '#f59f00', '#20b486'], 20, true);

  const banner = $('clash-banner');
  banner.className = 'clash-banner is-eco';
  const dodgeTag = res.dodgedDouble
    ? ' · 躲 2×'
    : (res.dodgedDrain ? ' · 断吸血' : '');
  $('clash-banner-score').textContent = `让一手 -1♥${dodgeTag}`;
  const itemPart = res.gainedItem ? ` · +${res.gainedItem.name}` : '';
  $('clash-banner-sub').textContent = `+${res.gainedChips} 筹码 · +${res.nextEcoMult}× · 换牌 +${res.gainedRerolls}${itemPart}`;
  banner.classList.remove('hidden');

  await wait(1450);
  banner.classList.add('hidden');

  setupNextClash(state);
  if (tutorialStep !== null && tutorialStep < 3) {
    tutorialStep = 3;
    tutorialLastAction = 'eco';
    audio.playTutorialStep();
  }

  busy = false;
  renderAll();
}

function handleItemClick(it, btnEl) {
  disarmEco();
  const def = ITEMS[it.id];
  state.activePocketRuneIdx = null;
  if (def.needsTarget === 'rival_card') {
    const toggle = state.activeItemUid === it.uid;
    state.activeItemUid = toggle ? null : it.uid;
    audio.playTap(!toggle);
    renderAll();
    return;
  }

  const res = useClashItem(state, it.uid);
  if (!res.ok) return;
  audio.playItem();
  const r = btnEl.getBoundingClientRect();
  spawnBurst(r.left + r.width / 2, r.top + r.height / 2, [def.color, '#ffd166'], 14, true);
  renderAll();
  renderRival(true, res.itemId === 'jam_swap');
}

async function handleClash() {
  if (busy || !state || state.phase !== 'playing' || state.selectedUids.length === 0) return;

  busy = true;
  hideTraitPopup();
  hideTutorialLayer();
  const prevRivalHp = state.rivalHp;
  const prevPlayerHp = state.playerHp;
  const wasHidden = !state.rivalSlot3Revealed;
  const rivalId = state.rival.id;
  const rivalName = state.rival.name;

  const outcome = resolveClash(state);
  if (!outcome) { busy = false; return; }

  // Record persistent conquest badges & high score!
  recordProgressFromState(state, outcome.stageResult === 'all_clear');

  // 1) Dramatic Slot-3 flip reveal (showing Momo's desperate bonus rune if any!)
  const slot3 = $('rival-slot-2');
  const inner3 = slot3.querySelector('.slot-inner');
  const card3 = outcome.rivalCards[2];
  if (card3 && wasHidden) {
    $('rival-bubble').textContent = REVEAL_QUIPS[rivalId] || `看看${rivalName}的 3 号暗牌吧~`;
    triggerClass($('rival-bubble'), 'speech-bubble', 240);
    audio.playReveal();
    inner3.innerHTML = '';
    inner3.appendChild(buildCardElement(card3, {
      isStatic: true,
      isSealed: state.rivalSealedSlots.includes(2),
      extraRunes: state.rivalBonusSlot3Runes,
    }));
    triggerClass(slot3, 'is-flipping', 460);
    const r3 = slot3.getBoundingClientRect();
    spawnRing(r3.left + r3.width / 2, r3.top + r3.height / 2, state.rival.accent);
    await wait(760);
  } else {
    await wait(240);
  }

  // 2) Play Rival's chain!
  await playSideTimeline('rival', outcome.rivalRes.steps, {
    box: $('rival-score-box'),
    pts: $('rival-pts-chip'),
    mult: $('rival-mult-chip'),
    num: $('rival-score-num'),
    suffix: $('rival-score-suffix'),
  });
  await wait(620);

  // 3) Play Player's counter chain!
  await playSideTimeline('player', outcome.playerRes.steps, {
    box: $('player-score-box'),
    pts: $('player-pts-chip'),
    mult: $('player-mult-chip'),
    num: $('player-score-num'),
    suffix: $('player-score-suffix'),
  });
  await wait(520);

  // 4) Slam Head-to-Head Clash Banner + Heart Shatter / Vampire Drain Heal!
  const banner = $('clash-banner');
  banner.className = `clash-banner ${outcome.winner === 'player' ? 'is-win' : (outcome.winner === 'rival' ? 'is-lose' : '')}`;
  $('clash-banner-score').textContent = `你 ${outcome.playerRes.score.toLocaleString()}  VS  ${rivalName} ${outcome.rivalRes.score.toLocaleString()}`;

  if (outcome.winner === 'player') {
    const bigHit = outcome.damage >= 2;
    $('clash-banner-sub').textContent = bigHit
      ? `${outcome.overkill ? '2 倍压制' : '加倍胜出'} · ${rivalName} -${outcome.damage} 心`
      : `拼点胜出 · ${rivalName} -1 心`;
    audio.playClashHit(true, bigHit);
    triggerClass(document.querySelector('.duel-layout') || $('view-game'), bigHit ? 'screen-shake-hard' : 'screen-shake', 440);
    const mr = $('rival-art-wrap').getBoundingClientRect();
    spawnRing(mr.left + mr.width / 2, mr.top + mr.height / 2, state.rival.accent);
    spawnBurst(mr.left + mr.width / 2, mr.top + mr.height / 2, ['#ef476f', '#ffd166', '#20b486', '#60a5fa'], bigHit ? 38 : 22, true);
    if (bigHit) spawnSideCannons();
  } else if (outcome.winner === 'rival') {
    const bigHit = outcome.damage >= 2;
    const drainNote = outcome.rivalDrained ? ` · ${rivalName}吸血 +1 心` : '';
    $('clash-banner-sub').textContent = bigHit
      ? `${rivalName}2 倍压制 · 你 -${outcome.damage} 心${drainNote}`
      : `${rivalName}胜出 · 你 -1 心${drainNote}`;
    audio.playClashHit(false, bigHit);
    triggerClass(document.querySelector('.duel-layout') || $('view-game'), bigHit ? 'screen-shake-hard' : 'screen-shake', 440);
    const pr = $('player-hearts').getBoundingClientRect();
    spawnBurst(pr.left + pr.width / 2, pr.top + 12, ['#ef476f', '#1f1a1c'], 16, false);

    if (outcome.rivalDrained) {
      audio.playDrain();
      const rh = $('rival-hearts').getBoundingClientRect();
      spawnRing(rh.left + rh.width / 2, rh.top + 12, '#8b5cf6');
      spawnBurst(rh.left + rh.width / 2, rh.top + 12, ['#8b5cf6', '#ef476f', '#ffd166'], 16, true);
    }
  } else {
    $('clash-banner-sub').textContent = '平局 · 双方不扣心';
    audio.playFlip();
  }

  banner.classList.remove('hidden');
  renderHearts($('rival-hearts'), state.rivalHp, state.rivalMaxHp, prevRivalHp);
  renderHearts($('player-hearts'), state.playerHp, state.playerMaxHp, prevPlayerHp);
  renderRival(outcome.winner !== 'player', outcome.winner === 'player');

  await wait(1850);
  banner.classList.add('hidden');
  $('rival-score-box').classList.remove('is-hot', 'is-fever');
  $('player-score-box').classList.remove('is-hot', 'is-fever');

  if (state.phase === 'playing') {
    setupNextClash(state);
    if (tutorialStep !== null && tutorialStep < 3) {
      tutorialStep = 3;
      tutorialLastAction = 'clash';
      audio.playTutorialStep();
    }
  } else if (state.phase === 'reward' || state.phase === 'victory_choice') {
    if (tutorialStep !== null) finishTutorial();
    audio.playWin();
    spawnSideCannons();
  } else if (state.phase === 'gameover') {
    if (tutorialStep !== null) finishTutorial();
    audio.playLose();
  }

  busy = false;
  renderAll();
}

async function playSideTimeline(side, steps, ui) {
  const isRival = side === 'rival';

  // Batch-read all slot & score-box coordinates ONCE before the timeline loop (0 mid-loop reflows!)
  const slotEls = [0, 1, 2].map((i) => $(`${side}-slot-${i}`));
  const slotCenters = slotEls.map((el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  const br0 = ui.box.getBoundingClientRect();
  const boxCenter = { x: br0.left + br0.width / 2, y: br0.top + br0.height / 2 };
  const shakeTarget = document.querySelector('.duel-layout') || $('view-game');

  ui.box.classList.remove('is-hot', 'is-fever');
  ui.box.classList.add('is-live');
  ui.pts.textContent = '0';
  ui.mult.textContent = '1.0×';
  ui.num.textContent = '0';
  ui.suffix.textContent = '';

  const delay = steps.length > 10 ? 330 : 440;
  let sIdx = 0;
  let shownScore = 0;

  const syncScore = (st, isBig) => {
    ui.pts.textContent = `${st.pts}`;
    ui.mult.textContent = `${st.mult}×`;
    animateCounter(ui.num, shownScore, st.score, Math.min(240, delay * 0.65));
    ui.num.classList.toggle('is-compact-num', st.score.toLocaleString().length >= 7);
    shownScore = st.score;
    triggerClass(ui.box, 'score-bump', 240);
    ui.box.classList.toggle('is-hot', st.score >= 250 && st.score < 1200);
    ui.box.classList.toggle('is-fever', st.score >= 1200);
    if (isBig && st.score >= 300) {
      spawnBurst(boxCenter.x, boxCenter.y, ['#ffd166', '#ef476f', '#60a5fa'], 12, true);
    }
  };

  for (const st of steps) {
    if (st.type === 'combo') {
      spawnSlotPop(`${side}-slot-1`, st.text, '#7c3aed', true);
      syncScore(st, true);
      audio.playChainHit(sIdx++, true, isRival);
      if (slotCenters[1]) spawnRing(slotCenters[1].x, slotCenters[1].y, '#7c3aed');
      await wait(delay);
      continue;
    }

    if (st.type === 'eco') {
      spawnSlotPop(`${side}-slot-1`, st.text, '#f59f00', true);
      syncScore(st, true);
      audio.playChainHit(sIdx++, true, isRival);
      if (slotCenters[1]) {
        spawnRing(slotCenters[1].x, slotCenters[1].y, '#f59f00');
        spawnBurst(slotCenters[1].x, slotCenters[1].y, ['#ffd166', '#f59f00', '#ffffff'], 16, true);
      }
      await wait(delay);
      continue;
    }

    if (st.type === 'charm') {
      const targetSlotIdx = typeof st.slotIndex === 'number' ? st.slotIndex : 1;
      const isXMult = st.kind === 'xmult';
      spawnSlotPop(`${side}-slot-${targetSlotIdx}`, st.text, st.color || '#f59f00', Boolean(st.isBig || isXMult));
      syncScore(st, Boolean(st.isBig || isXMult));
      audio.playCharmPop(Boolean(st.isBig || isXMult));

      const pin = document.querySelector(`[data-charm-id="${st.charmId}"]`);
      if (pin) triggerClass(pin, 'is-proc', 420);

      const center = slotCenters[targetSlotIdx] || slotCenters[1];
      if (center) {
        spawnRing(center.x, center.y, st.color || '#ffd166');
        spawnBurst(center.x, center.y, [st.color || '#ffd166', '#ffd166', '#ffffff'], isXMult ? 22 : 12, true);
      }
      if (isXMult) triggerClass(shakeTarget, 'screen-shake-hard', 360);
      await wait(delay * 0.9);
      continue;
    }

    if (st.type === 'card_start') {
      const slot = slotEls[st.slotIndex];
      if (slot) slot.classList.add('is-firing');
      if (st.text) {
        spawnSlotPop(`${side}-slot-${st.slotIndex}`, st.text, '#7c3aed', true);
        audio.playChainHit(sIdx++, false, isRival);
        await wait(delay * 0.85);
      }
      continue;
    }

    if (st.type === 'base') {
      const slot = slotEls[st.slotIndex];
      spawnSlotPop(`${side}-slot-${st.slotIndex}`, st.text, st.color || '#ef476f', false);
      syncScore(st, false);
      audio.playChainHit(sIdx++, false, isRival);
      await wait(delay);
      if (slot) slot.classList.remove('is-firing');
      continue;
    }

    if (st.type === 'rune' || st.type === 'chain' || st.type === 'mirror' || st.type === 'sealed') {
      const slot = slotEls[st.slotIndex];
      const isXMult = st.kind === 'xmult';
      const isMultHit = st.kind === 'mult' || isXMult;
      const isBig = Boolean(st.isBig || isXMult);

      if (slot) {
        slot.classList.add('is-firing');
        if (isMultHit) triggerClass(slot, 'is-mult-slam', 400);
      }
      spawnSlotPop(`${side}-slot-${st.slotIndex}`, st.text, st.color || '#ef476f', isBig);

      if (st.type === 'chain' || (st.type === 'mirror' && !st.muted)) {
        const arrow = $(`${side}-arrow-${st.fromSlot}`);
        if (arrow) triggerClass(arrow, 'is-lit', delay + 160);
      }
      if (st.growVal && slot) {
        const valEl = slot.querySelector('.r-card-val');
        if (valEl) valEl.textContent = st.growVal;
      }

      audio.playChainHit(sIdx++, isMultHit, isRival);

      if (isMultHit && slotCenters[st.slotIndex]) {
        const c = slotCenters[st.slotIndex];
        spawnRing(c.x, c.y, st.color || '#ef476f');
        spawnBurst(c.x, c.y, [st.color || '#ef476f', '#ffd166', '#ffffff'], isXMult ? 24 : 14, true);
        triggerClass(shakeTarget, isXMult ? 'screen-shake-hard' : 'screen-shake', 340);
        if (!isRival && st.score >= 160) {
          renderRivalVisual($('rival-art-wrap'), state.rival, 'panic');
          $('rival-halo').style.background = '#fff4d6';
          triggerClass($('rival-art-wrap'), 'momo-shake', 380);
        }
      }

      syncScore(st, isBig);
      await wait(isBig ? delay * 1.15 : delay);
      if (slot) slot.classList.remove('is-firing');
      continue;
    }

    if (st.type === 'finalize') {
      syncScore(st, true);
      await wait(delay * 0.4);
    }
  }

  for (const s of slotEls) {
    if (s) s.classList.remove('is-firing');
  }
  ui.box.classList.remove('is-live');
  ui.suffix.textContent = '';
}

function spawnSlotPop(slotId, text, color, isBig = false) {
  const slot = $(slotId);
  if (!slot) return;
  const anchor = slot.querySelector('.pop-anchor');
  const el = document.createElement('div');
  el.className = `pop-badge ${isBig ? 'is-big' : ''}`;
  el.style.background = color;
  el.textContent = text;
  anchor.appendChild(el);
  setTimeout(() => el.remove(), 980);
}

// ============================================================================
// OPENING SUPPLY DRAFT (Easy / Normal — Reuses Shop Modal Cleanly!)
// ============================================================================
function renderStartDraftOverlay() {
  const draft = state.startDraft;
  if (!draft) return;

  const diff = state.difficultyConfig || DIFFICULTIES.normal;
  const box = $('shop-box');
  if (box) box.classList.add('is-start-draft');

  if ($('shop-chips-badge')) $('shop-chips-badge').classList.add('hidden');
  if ($('btn-shop-reroll')) $('btn-shop-reroll').classList.add('hidden');
  if ($('reward-tools-row')) $('reward-tools-row').classList.add('hidden');

  $('reward-title').textContent = '开局补给';
  $('reward-sub').textContent = '';
  $('reward-sub').classList.add('hidden');
  $('shop-payout-pills').innerHTML = `<span class="payout-pill" style="background:${diff.bg}">${diff.name} · ${diff.shortDesc}</span>`;

  const done = isStartDraftComplete(state);
  const nextBtn = $('btn-next-stage');
  nextBtn.disabled = !done;
  nextBtn.textContent = done ? '开打 →' : '请先挑选';

  // Shelf 1: Free 1-of-3 Charm Draft (Easy only)
  const charmShelf = $('shop-shelf-charms');
  if (charmShelf) charmShelf.classList.toggle('hidden', !draft.allowCharm);
  if ($('shop-shelf-charms-title')) $('shop-shelf-charms-title').textContent = '开局挂件 · 三选一';

  const ownedWrap = $('shop-owned-charms');
  const charmsRow = $('shop-charms-row');
  if (draft.allowCharm) {
    ownedWrap.innerHTML = `<span class="shop-shelf-title">${draft.charmPicked ? '1/1 已选' : '0/1 待选'}</span>`;
    charmsRow.innerHTML = '';
    draft.charmOffers.forEach((offer, idx) => {
      const c = CHARMS[offer.id];
      const isChosen = draft.charmPickedIdx === idx;
      const isSkipped = draft.charmPicked && !isChosen;
      const tagText = isChosen ? '✓' : (isSkipped ? '—' : '免费');
      const tagCls = isChosen ? 'is-free' : (isSkipped ? 'is-skipped' : 'is-free');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = draft.charmPicked;
      btn.className = `charm-offer-btn rarity-${c.rarity} ${isChosen ? 'is-chosen' : (isSkipped ? 'is-sold' : '')}`;
      btn.innerHTML = `
        <span class="charm-offer-ico" style="background:${c.bg}">${renderCharmIconSvg(c.id, 26)}</span>
        <span class="charm-offer-body">
          <span class="charm-offer-top">
            <strong>${c.name}</strong>
            <span class="price-tag ${tagCls}">${tagText}</span>
          </span>
          <small>${formatFormulaHtml(c.desc)}</small>
        </span>
      `;
      btn.addEventListener('click', (e) => {
        const res = pickStartDraftCharm(state, idx);
        if (!res.ok) return;
        audio.playCharmPop(c.rarity === 'legendary');
        spawnRing(e.clientX, e.clientY, c.color);
        spawnBurst(e.clientX, e.clientY, [c.color, '#ffd166', '#20b486'], 18, true);
        renderCharmsAndChips();
        renderStartDraftOverlay();
      });
      charmsRow.appendChild(btn);
    });
  }

  // Shelf 2: Free 1-of-3 Rune Draft (Easy & Normal)
  if ($('shop-shelf-runes-title')) $('shop-shelf-runes-title').textContent = '开局符文 · 三选一';
  const row = $('reward-picks-row');
  row.innerHTML = '';
  draft.runeOffers.forEach((offer, idx) => {
    const r = RUNES[offer.id];
    const isChosen = draft.runePickedIdx === idx;
    const isSkipped = draft.runePicked && !isChosen;
    const picked = !draft.runePicked && draft.mode === 'rune' && draft.selectedRuneIdx === idx;
    const tagText = isChosen ? '✓' : (isSkipped ? '—' : '免费');
    const tagCls = isChosen ? 'is-free' : (isSkipped ? 'is-skipped' : 'is-free');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = draft.runePicked;
    btn.className = `rune-choice-btn rarity-${r.rarity} ${picked ? 'is-picked' : ''} ${isChosen ? 'is-chosen' : (isSkipped ? 'is-sold' : '')}`;
    btn.innerHTML = `
      ${renderRuneIconSvg(offer.id, 32)}
      <span class="rune-choice-body">
        <span class="charm-offer-top">
          <strong>${r.name}</strong>
          <span class="price-tag ${tagCls}">${tagText}</span>
        </span>
        <small>${formatFormulaHtml(r.shortDesc)}</small>
      </span>
    `;
    attachTooltip(btn, r.name, r.desc);
    btn.addEventListener('click', () => {
      if (draft.runePicked) return;
      if (picked) {
        draft.mode = null;
        draft.selectedRuneIdx = null;
      } else {
        draft.mode = 'rune';
        draft.selectedRuneIdx = idx;
      }
      audio.playTap(!picked);
      renderStartDraftOverlay();
    });
    row.appendChild(btn);
  });

  // Action Hint
  const hint = $('reward-mode-hint');
  if (draft.mode === 'rune' && draft.selectedRuneIdx !== null) {
    const offer = draft.runeOffers[draft.selectedRuneIdx];
    hint.textContent = `点下方一张牌贴上【${RUNES[offer.id].name}】`;
  } else if (!draft.charmPicked && !draft.runePicked) {
    hint.textContent = '免费挑选 1 枚挂件和 1 枚符文';
  } else if (!draft.charmPicked) {
    hint.textContent = '再挑 1 枚免费挂件即可开打';
  } else if (!draft.runePicked) {
    hint.textContent = '挑 1 枚免费符文贴到下方牌上';
  } else {
    hint.textContent = '准备就绪，点击「开打 →」进入第 1 关';
  }

  // Shelf 3: Starter Deck
  $('shop-deck-label').textContent = `牌组 ${state.playerDeck.length}`;
  const deckEl = $('reward-deck');
  deckEl.innerHTML = '';
  state.playerDeck.forEach((card) => {
    let target = false;
    let disabled = false;
    if (!draft.runePicked && draft.mode === 'rune' && draft.selectedRuneIdx !== null) {
      const offer = draft.runeOffers[draft.selectedRuneIdx];
      target = Boolean(offer && canSlapRune(card, offer.id));
      disabled = !target;
    }
    const el = buildCardElement(card, { isStatic: !target, slapTarget: target, slapDisabled: disabled });
    if (target) {
      el.addEventListener('click', (e) => {
        const res = applyStartDraftRune(state, card.uid);
        if (res.ok) {
          audio.playRuneSlap(res.rune.rarity === 'legendary');
          spawnRing(e.clientX, e.clientY, res.rune.color);
          spawnBurst(e.clientX, e.clientY, [res.rune.color, '#ffd166', '#ef476f'], 18, true);
          renderStartDraftOverlay();
        }
      });
    }
    deckEl.appendChild(el);
  });
}

// ============================================================================
// POST-STAGE CHIP SHOP & DESK CHARMS WORKSHOP ("牌桌小店" v2.3)
// ============================================================================
function renderRewardOverlay() {
  const shop = state.shop;
  if (!shop) return;

  const box = $('shop-box');
  if (box) box.classList.remove('is-start-draft');
  if ($('shop-chips-badge')) $('shop-chips-badge').classList.remove('hidden');
  if ($('btn-shop-reroll')) $('btn-shop-reroll').classList.remove('hidden');
  if ($('shop-shelf-charms')) $('shop-shelf-charms').classList.remove('hidden');
  if ($('reward-tools-row')) $('reward-tools-row').classList.remove('hidden');
  if ($('shop-shelf-charms-title')) $('shop-shelf-charms-title').textContent = '挂件';
  if ($('shop-shelf-runes-title')) $('shop-shelf-runes-title').textContent = '符文 · 工坊';

  const nextCfg = getStageConfig(state.stage + 1);
  const nextRival = RIVALS[nextCfg.rivalId];

  $('reward-title').textContent = '小店';
  $('reward-sub').textContent = '';
  $('reward-sub').classList.add('hidden');
  $('btn-next-stage').disabled = false;
  $('btn-next-stage').textContent = `${nextRival.name} →`;
  $('shop-chips-num').textContent = state.chips;
  $('chips-num').textContent = state.chips;

  // Stage payout breakdown pills
  const p = shop.payout;
  const payoutParts = [`赏金 +${p.baseChips}`];
  if (p.hpBonus > 0) payoutParts.push(`♥ +${p.hpBonus}`);
  if (p.overkillChips > 0) payoutParts.push(`2× +${p.overkillChips}`);
  $('shop-payout-pills').innerHTML = payoutParts
    .map((txt) => `<span class="payout-pill">${txt}</span>`)
    .join('');

  // Reroll button
  const rerollBtn = $('btn-shop-reroll');
  rerollBtn.disabled = state.chips < shop.rerollCost;
  $('btn-shop-reroll-text').textContent = `${shop.rerollCost}`;

  // Owned charms strip (click to sell for 50% refund!)
  const ownedWrap = $('shop-owned-charms');
  ownedWrap.innerHTML = '';
  if (state.charms.length === 0) {
    ownedWrap.innerHTML = `<span class="shop-shelf-title">0/${MAX_CHARMS}</span>`;
  } else {
    state.charms.forEach((cid) => {
      const c = CHARMS[cid];
      const refund = Math.max(4, Math.floor(c.price / 2));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'owned-charm-chip';
      btn.style.background = c.bg;
      btn.innerHTML = `${renderCharmIconSvg(cid, 16)}<span>${c.name}</span><small>+${refund}</small>`;
      attachTooltip(btn, c.name, `${c.desc}\n卖出 +${refund} 筹码`);
      btn.addEventListener('click', (e) => {
        const res = sellOwnedCharm(state, cid);
        if (!res.ok) return;
        audio.playCoin();
        spawnBurst(e.clientX, e.clientY, ['#ffd166', '#ef476f'], 10, true);
        renderCharmsAndChips();
        renderRewardOverlay();
      });
      ownedWrap.appendChild(btn);
    });
  }

  // Shelf 1: 3 Desk Charm Offers
  const charmsRow = $('shop-charms-row');
  charmsRow.innerHTML = '';
  const charmsFull = state.charms.length >= MAX_CHARMS;
  shop.charmOffers.forEach((offer, idx) => {
    const c = CHARMS[offer.id];
    const tooPoor = state.chips < offer.price;
    const disabled = offer.sold || charmsFull || tooPoor;
    const tagText = offer.sold ? '✓' : (charmsFull ? '满' : `${offer.price}`);
    const tagCls = offer.sold ? 'is-sold' : (tooPoor || charmsFull ? 'is-too-dear' : '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = disabled;
    btn.className = `charm-offer-btn rarity-${c.rarity} ${offer.sold ? 'is-sold' : ''}`;
    btn.innerHTML = `
      <span class="charm-offer-ico" style="background:${c.bg}">${renderCharmIconSvg(c.id, 26)}</span>
      <span class="charm-offer-body">
        <span class="charm-offer-top">
          <strong>${c.name}</strong>
          <span class="price-tag ${tagCls}">${tagText}</span>
        </span>
        <small>${formatFormulaHtml(c.desc)}</small>
      </span>
    `;
    btn.addEventListener('click', (e) => {
      const res = buyShopCharm(state, idx);
      if (!res.ok) return;
      audio.playCharmPop(c.rarity === 'legendary');
      spawnRing(e.clientX, e.clientY, c.color);
      spawnBurst(e.clientX, e.clientY, [c.color, '#ffd166', '#20b486'], 18, true);
      renderCharmsAndChips();
      renderRewardOverlay();
    });
    charmsRow.appendChild(btn);
  });

  // Shelf 2: 3 Rune Offers
  const row = $('reward-picks-row');
  row.innerHTML = '';
  shop.runeOffers.forEach((offer, idx) => {
    const r = RUNES[offer.id];
    const picked = shop.mode === 'rune' && shop.selectedRuneIdx === idx;
    const tooPoor = state.chips < offer.price;
    const disabled = offer.sold || tooPoor;
    const tagText = offer.sold ? '✓' : `${offer.price}`;
    const tagCls = offer.sold ? 'is-sold' : (tooPoor ? 'is-too-dear' : '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = disabled;
    btn.className = `rune-choice-btn rarity-${r.rarity} ${picked ? 'is-picked' : ''}`;
    btn.innerHTML = `
      ${renderRuneIconSvg(offer.id, 32)}
      <span class="rune-choice-body">
        <span class="charm-offer-top">
          <strong>${r.name}</strong>
          <span class="price-tag ${tagCls}">${tagText}</span>
        </span>
        <small>${formatFormulaHtml(r.shortDesc)}</small>
      </span>
    `;
    attachTooltip(btn, r.name, r.desc);
    btn.addEventListener('click', () => {
      if (disabled) return;
      if (picked) {
        shop.mode = null;
        shop.selectedRuneIdx = null;
      } else {
        shop.mode = 'rune';
        shop.selectedRuneIdx = idx;
      }
      audio.playTap(!picked);
      renderRewardOverlay();
    });
    row.appendChild(btn);
  });

  // Deck Workshop buttons (Trim / Recolor / Clone)
  const trimBtn = $('btn-shop-trim');
  const canTrim = !shop.trimDone && state.playerDeck.length > MIN_DECK_SIZE && state.chips >= shop.trimCost;
  trimBtn.disabled = !canTrim && shop.mode !== 'trim';
  trimBtn.classList.toggle('is-active-tool', shop.mode === 'trim');
  $('btn-trim-text').textContent = shop.trimDone
    ? '删牌 ✓'
    : (state.playerDeck.length <= MIN_DECK_SIZE ? `≤${MIN_DECK_SIZE}` : (shop.mode === 'trim' ? '× 取消' : `删牌 (${shop.trimCost})`));

  const recolorBtn = $('btn-shop-recolor');
  const canRecolor = !shop.recolorDone && state.chips >= shop.recolorCost;
  recolorBtn.disabled = !canRecolor && shop.mode !== 'recolor';
  recolorBtn.classList.toggle('is-active-tool', shop.mode === 'recolor');
  $('btn-recolor-text').textContent = shop.recolorDone
    ? '改色 ✓'
    : (shop.mode === 'recolor' ? '× 取消' : `改色 (${shop.recolorCost})`);

  const suitBar = $('recolor-suits');
  if (shop.mode === 'recolor') {
    suitBar.classList.remove('hidden');
    suitBar.innerHTML = '';
    SUIT_LIST.forEach((sid) => {
      const s = SUITS[sid];
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = `suit-pick-btn ${shop.recolorSuit === sid ? 'is-active' : ''}`;
      sb.innerHTML = `${renderSuitSvg(sid, 14)}<span>${s.name}</span>`;
      sb.addEventListener('click', () => {
        shop.recolorSuit = sid;
        audio.playTap(true);
        renderRewardOverlay();
      });
      suitBar.appendChild(sb);
    });
  } else {
    suitBar.classList.add('hidden');
  }

  const cloneBtn = $('btn-reward-clone');
  if (shop.canClone) {
    cloneBtn.classList.remove('hidden');
    const canClone = !shop.cloneDone && state.chips >= shop.cloneCost;
    cloneBtn.disabled = !canClone && shop.mode !== 'clone';
    cloneBtn.classList.toggle('is-active-tool', shop.mode === 'clone');
    $('btn-clone-text').textContent = shop.cloneDone
      ? '复制 ✓'
      : (shop.mode === 'clone' ? '× 取消' : `复制 (${shop.cloneCost})`);
  } else {
    cloneBtn.classList.add('hidden');
  }

  // Action Hint (empty unless an action mode is armed!)
  const hint = $('reward-mode-hint');
  if (shop.mode === 'trim') {
    hint.textContent = '选牌移除';
  } else if (shop.mode === 'recolor') {
    hint.textContent = `选牌改${SUITS[shop.recolorSuit].name}`;
  } else if (shop.mode === 'clone') {
    hint.textContent = '选牌复制';
  } else if (shop.mode === 'rune' && shop.selectedRuneIdx !== null) {
    const offer = shop.runeOffers[shop.selectedRuneIdx];
    hint.textContent = `选牌贴 ${RUNES[offer.id].name}`;
  } else {
    hint.textContent = '';
  }

  // Shelf 3: Your Deck
  $('shop-deck-label').textContent = `牌组 ${state.playerDeck.length}${state.charms.includes('thin_deck') && state.playerDeck.length < 8 ? ` · 精简 +${Math.round((8 - state.playerDeck.length) * 0.6 * 10) / 10}×` : ''}`;
  const deckEl = $('reward-deck');
  deckEl.innerHTML = '';
  state.playerDeck.forEach((card) => {
    let target = false;
    let disabled = false;
    if (shop.mode === 'trim' || shop.mode === 'clone') {
      target = true;
    } else if (shop.mode === 'recolor') {
      target = card.suit !== shop.recolorSuit;
      disabled = !target;
    } else if (shop.mode === 'rune' && shop.selectedRuneIdx !== null) {
      const offer = shop.runeOffers[shop.selectedRuneIdx];
      target = Boolean(offer && !offer.sold && canSlapRune(card, offer.id));
      disabled = !target;
    }
    const el = buildCardElement(card, { isStatic: !target, slapTarget: target, slapDisabled: disabled });
    if (target) {
      el.addEventListener('click', (e) => {
        if (shop.mode === 'trim') {
          const res = shopTrimCard(state, card.uid);
          if (res.ok) {
            audio.playCoin();
            spawnBurst(e.clientX, e.clientY, ['#ef476f', '#1f1a1c'], 14, false);
            renderRewardOverlay();
          }
        } else if (shop.mode === 'recolor') {
          const res = shopRecolorCard(state, card.uid, shop.recolorSuit);
          if (res.ok) {
            audio.playRuneSlap(false);
            spawnRing(e.clientX, e.clientY, res.suit.color);
            spawnBurst(e.clientX, e.clientY, [res.suit.color, '#ffd166'], 16, true);
            renderRewardOverlay();
          }
        } else if (shop.mode === 'clone') {
          const res = applyRewardClone(state, card.uid);
          if (res.ok) {
            audio.playRuneSlap(true);
            spawnRing(e.clientX, e.clientY, '#3b82f6');
            spawnBurst(e.clientX, e.clientY, ['#3b82f6', '#ffd166', '#ef476f'], 20, true);
            renderRewardOverlay();
          }
        } else if (shop.mode === 'rune') {
          const res = applyRewardRune(state, card.uid);
          if (res.ok) {
            audio.playRuneSlap(res.rune.rarity === 'legendary');
            spawnRing(e.clientX, e.clientY, res.rune.color);
            spawnBurst(e.clientX, e.clientY, [res.rune.color, '#ffd166', '#ef476f'], 18, true);
            renderRewardOverlay();
          }
        }
      });
    }
    deckEl.appendChild(el);
  });
}

// ============================================================================
// DECK & END MODALS
// ============================================================================
function renderDeckModal() {
  const pRow = $('modal-player-deck');
  const rRow = $('modal-rival-deck');
  $('modal-rival-deck-label').textContent = `${state.rival.name}的牌库（${state.stageConfig.title} · 特质【${state.rival.traitName}】）`;
  pRow.innerHTML = '';
  rRow.innerHTML = '';
  state.playerDeck.forEach((c) => pRow.appendChild(buildCardElement(c, { isStatic: true })));
  state.rivalDeck.forEach((c) => rRow.appendChild(buildCardElement(c, { isStatic: true })));
}

function renderEndOverlay() {
  const isWin = state.phase === 'victory_choice';
  renderRivalVisual($('end-art-wrap'), isWin ? RIVALS.momo : state.rival, isWin ? 'victory' : 'smug');
  $('end-title').textContent = isWin ? '六关通关' : `输给了${state.rival.name}（第 ${state.stage} 关）`;
  $('end-line').textContent = state.rivalLine;

  $('end-stats').innerHTML = `
    <div class="stat-pill"><small>难度</small><strong>${(state.difficultyConfig && state.difficultyConfig.name) || '困难'}</strong></div>
    <div class="stat-pill"><small>最高单轮</small><strong>${state.bestScore.toLocaleString()}</strong></div>
    <div class="stat-pill"><small>击败对手</small><strong>${state.conqueredThisRun.length} / 5</strong></div>
    <div class="stat-pill"><small>贴过符文</small><strong>${state.totalRunesSlapped}</strong></div>
  `;

  const actions = $('end-actions');
  actions.innerHTML = '';
  if (isWin) {
    const endlessBtn = document.createElement('button');
    endlessBtn.type = 'button';
    endlessBtn.className = 'ink-btn ink-btn-coral ink-btn-md';
    endlessBtn.textContent = '继续无尽模式';
    endlessBtn.addEventListener('click', () => {
      audio.playTap(true);
      openReward(state, true);
      renderAll();
    });
    actions.appendChild(endlessBtn);
  }

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = `ink-btn ${isWin ? '' : 'ink-btn-coral'} ink-btn-md`;
  retryBtn.textContent = isWin ? '重新开一局' : '再来一局';
  retryBtn.addEventListener('click', () => {
    audio.playTap(true);
    launchNewRun();
  });
  actions.appendChild(retryBtn);

  const titleBtn = document.createElement('button');
  titleBtn.type = 'button';
  titleBtn.className = 'ink-btn ink-btn-sm';
  titleBtn.textContent = '返回封面';
  titleBtn.addEventListener('click', () => {
    audio.playTap(false);
    returnToTitle();
  });
  actions.appendChild(titleBtn);
}

// ============================================================================
// CARD DOM BUILDERS (Supports Per-Girl Card Backs & Active Hand Mods!)
// ============================================================================
function buildCardBackElement(rivalId = 'momo') {
  const el = document.createElement('div');
  el.className = 'r-card is-back is-static';
  el.innerHTML = `${renderCardBackSvg(46, rivalId)}<div class="r-card-back-label">?</div>`;
  attachTooltip(el, `${state.rival.name}的 3 号底牌`, '拼点时才会翻开，也可以用「偷看底牌」提前看穿。');
  return el;
}

function buildCardElement(card, opts = {}) {
  const handMod = opts.handMod || null;
  const effSuitId = handMod && handMod.tempSuit ? getEffectiveSuit(card, { [card.uid]: handMod }) : card.suit;
  const suit = SUITS[effSuitId];

  const el = document.createElement('div');
  el.className = 'r-card';
  el.dataset.uid = card.uid;
  el.style.background = `linear-gradient(180deg, #ffffff 0%, ${suit.tint} 100%)`;

  if (opts.isStatic) el.classList.add('is-static');
  if (opts.isSelected) el.classList.add('is-selected');
  if (opts.isSealed) el.classList.add('is-sealed');
  if (opts.slapTarget) el.classList.add('slap-target');
  if (opts.slapDisabled) el.classList.add('slap-disabled');
  if (handMod && handMod.kind === 'sleepy') el.classList.add('has-sleepy');
  if (handMod && handMod.kind === 'potion') el.classList.add('has-potion');

  const allRunes = [...card.runes, ...(opts.extraRunes || [])];
  const isWild = allRunes.includes('wild');
  const tilts = [-2.5, 2.2, -1.8, 2];
  const runesHtml = allRunes.length
    ? `<div class="r-card-runes">${allRunes.map((rid, idx) => {
        const r = RUNES[rid];
        const rot = tilts[idx % tilts.length];
        return `<span class="rune-badge" style="transform:rotate(${rot}deg);background:${r.bg};color:${r.color};">${renderRuneIconSvg(rid, 12)}<span>${r.tag}</span></span>`;
      }).join('')}</div>`
    : '';

  const dotsHtml = Array.from({ length: MAX_RUNES_PER_CARD })
    .map((_, i) => `<span class="r-dot ${i < card.runes.length ? 'filled' : ''}"></span>`)
    .join('');

  const modHtml = handMod
    ? `<span class="hand-mod-badge is-${handMod.kind}">${handMod.label}</span>`
    : '';

  const cornerTopHtml = isWild
    ? `<span class="r-card-corner" style="color:${suit.dark}">万能</span>`
    : `<span class="r-card-corner r-card-idx" style="color:${suit.dark}">${renderSuitSvg(effSuitId, 11)}<b>${card.baseValue}</b></span>`;
  const cornerBottomHtml = allRunes.length === 0
    ? `<div class="r-card-corner-br" style="color:${suit.dark}">${renderSuitSvg(effSuitId, 11)}<b>${card.baseValue}</b></div>`
    : '';

  el.innerHTML = `
    <div class="r-card-top">
      ${cornerTopHtml}
      <span class="r-card-dots">${dotsHtml}</span>
      ${opts.hotkey ? `<span class="r-card-hotkey">${opts.hotkey}</span>` : '<span class="r-card-hotkey-spacer"></span>'}
    </div>
    <div class="r-card-hero">
      <span class="r-card-suit">${renderSuitSvg(effSuitId, 28)}</span>
      <span class="r-card-val ${card.rewritten ? 'is-rewritten' : ''}">${card.baseValue}</span>
    </div>
    ${runesHtml}
    ${cornerBottomHtml}
    ${modHtml}
  `;

  const tipLines = allRunes.length
    ? allRunes.map((id) => `• ${RUNES[id].name}：${RUNES[id].shortDesc}`)
    : [`符文 ${card.runes.length}/${MAX_RUNES_PER_CARD}`];
  if (handMod && handMod.kind === 'sleepy') {
    tipLines.unshift('• 犯困 -4 (换牌可解)');
  } else if (handMod && handMod.kind === 'potion') {
    tipLines.unshift(`• 药水 → ${suit.name} +12`);
  }
  attachTooltip(el, `${suit.name} ${card.baseValue}`, tipLines.join('\n'));
  return el;
}

// ============================================================================
// TOOLTIPS (rAF-Throttled) & LOCKED-60FPS RETINA CANVAS FX ENGINE
// ============================================================================
let tipSize = { w: 200, h: 64 };
let tipMoveRaf = null;
let tipPointer = { x: 0, y: 0 };

function attachTooltip(el, title, body) {
  el.onmouseenter = (e) => {
    const tip = $('tooltip');
    tip.innerHTML = `<strong>${title}</strong>${String(body || '').replace(/\n/g, '<br/>')}`;
    tip.classList.remove('hidden');
    const r = tip.getBoundingClientRect();
    tipSize = { w: r.width || 200, h: r.height || 64 };
    moveTooltip(e);
  };
  el.onmousemove = moveTooltip;
  el.onmouseleave = hideTooltip;
}

function moveTooltip(e) {
  const tip = $('tooltip');
  if (tip.classList.contains('hidden')) return;
  tipPointer.x = e.clientX;
  tipPointer.y = e.clientY;
  const apply = () => {
    tipMoveRaf = null;
    if (tip.classList.contains('hidden')) return;
    const pad = 12;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    let x = tipPointer.x + pad;
    let y = tipPointer.y + pad;
    if (x + tipSize.w > vw - 8) x = tipPointer.x - tipSize.w - pad;
    if (y + tipSize.h > vh - 8) y = tipPointer.y - tipSize.h - pad;
    tip.style.left = `${Math.max(8, Math.round(x))}px`;
    tip.style.top = `${Math.max(8, Math.round(y))}px`;
  };
  if (typeof requestAnimationFrame !== 'function') {
    apply();
    return;
  }
  if (!tipMoveRaf) tipMoveRaf = requestAnimationFrame(apply);
}

function hideTooltip() {
  if (tipMoveRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(tipMoveRaf);
    tipMoveRaf = null;
  }
  $('tooltip').classList.add('hidden');
}

// Zero-forced-reflow class trigger (uses rAF instead of synchronous offsetWidth!)
function triggerClass(el, cls, ms) {
  if (!el) return;
  if (!el._clsTimers) el._clsTimers = {};
  if (el._clsTimers[cls]) {
    clearTimeout(el._clsTimers[cls]);
    delete el._clsTimers[cls];
  }
  el.classList.remove(cls);
  const activate = () => {
    el.classList.add(cls);
    el._clsTimers[cls] = setTimeout(() => {
      el.classList.remove(cls);
      delete el._clsTimers[cls];
    }, ms);
  };
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(activate);
  } else {
    activate();
  }
}

// Hardware-accelerated Retina 2D Canvas Particle & Shockwave Engine (0 DOM churn!)
let fxCanvas = null;
let fxCtx = null;
let fxW = 1280;
let fxH = 800;
let fxDpr = 1;
let fxRaf = null;
let fxLastTs = 0;
const fxParticles = [];
const fxRings = [];

function initFxCanvas() {
  fxCanvas = $('fx-canvas');
  if (!fxCanvas || typeof fxCanvas.getContext !== 'function') return;
  fxCtx = fxCanvas.getContext('2d');
  resizeFxCanvas();
}

function resizeFxCanvas() {
  if (!fxCanvas || !fxCtx) return;
  fxW = window.innerWidth || 1280;
  fxH = window.innerHeight || 800;
  fxDpr = Math.min(2, window.devicePixelRatio || 1);
  fxCanvas.width = Math.round(fxW * fxDpr);
  fxCanvas.height = Math.round(fxH * fxDpr);
  fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
}

function ensureFxLoop() {
  if (fxRaf || !fxCtx || typeof requestAnimationFrame !== 'function') return;
  fxLastTs = performance.now();
  fxRaf = requestAnimationFrame(stepFxCanvas);
}

function stepFxCanvas(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - fxLastTs) / 1000));
  fxLastTs = now;
  fxCtx.clearRect(0, 0, fxW, fxH);

  // Expanding shockwave rings
  for (let i = fxRings.length - 1; i >= 0; i--) {
    const r = fxRings[i];
    r.age += dt;
    const t = r.age / r.life;
    if (t >= 1) {
      fxRings.splice(i, 1);
      continue;
    }
    const ease = 1 - Math.pow(1 - t, 3);
    const rad = r.r0 + (r.r1 - r.r0) * ease;
    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, (1 - t) * 0.92);
    fxCtx.strokeStyle = r.color;
    fxCtx.lineWidth = Math.max(1.5, 4 * (1 - t * 0.6));
    fxCtx.beginPath();
    fxCtx.arc(r.x, r.y, rad, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // Flat ink-outlined dots & spinning squares matching the exact minimalist tablet aesthetic
  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.age += dt;
    const t = p.age / p.life;
    if (t >= 1) {
      fxParticles.splice(i, 1);
      continue;
    }
    const drag = Math.pow(0.06, dt);
    p.vx *= drag;
    p.vy = p.vy * drag + p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vrot * dt;

    const scale = Math.max(0.2, 1.15 - 0.9 * t);
    const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);

    fxCtx.save();
    fxCtx.globalAlpha = alpha;
    fxCtx.translate(p.x, p.y);
    fxCtx.scale(scale, scale);
    fxCtx.fillStyle = p.color;
    fxCtx.strokeStyle = '#1f1a1c';
    fxCtx.lineWidth = 2.2;

    if (p.star) {
      fxCtx.rotate(p.rot);
      const s = p.size;
      const half = s / 2;
      fxCtx.beginPath();
      fxCtx.roundRect ? fxCtx.roundRect(-half, -half, s, s, 3) : fxCtx.rect(-half, -half, s, s);
      fxCtx.fill();
      fxCtx.stroke();
    } else {
      fxCtx.beginPath();
      fxCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  if (fxParticles.length > 0 || fxRings.length > 0) {
    fxRaf = requestAnimationFrame(stepFxCanvas);
  } else {
    fxRaf = null;
  }
}

function spawnBurst(cx, cy, colors, count = 12, useStars = false) {
  if (!fxCtx) return;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const speed = 150 + Math.random() * 270;
    const star = useStars && i % 2 === 0;
    fxParticles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 65,
      g: 240,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 11,
      size: star ? 14 : 11,
      star,
      color: colors[i % colors.length],
      age: 0,
      life: 0.72 + Math.random() * 0.22,
    });
  }
  ensureFxLoop();
}

function spawnRing(cx, cy, color = '#ef476f') {
  if (!fxCtx) return;
  fxRings.push({ x: cx, y: cy, r0: 14, r1: 68, color, age: 0, life: 0.46 });
  ensureFxLoop();
}

function spawnSideCannons() {
  const w = window.innerWidth || 1280;
  const h = window.innerHeight || 800;
  const palette = ['#ef476f', '#ffd166', '#20b486', '#60a5fa', '#a78bfa'];
  spawnBurst(w * 0.16, h * 0.72, palette, 22, true);
  spawnBurst(w * 0.84, h * 0.72, palette, 22, true);
}

function animateCounter(el, fromVal, toVal, durationMs = 200) {
  if (el._counterRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(el._counterRaf);
    el._counterRaf = null;
  }
  if (typeof requestAnimationFrame !== 'function' || fromVal === toVal) {
    el.textContent = toVal.toLocaleString();
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = Math.round(fromVal + (toVal - fromVal) * eased);
    el.textContent = cur.toLocaleString();
    if (t < 1) {
      el._counterRaf = requestAnimationFrame(tick);
    } else {
      el._counterRaf = null;
    }
  };
  el._counterRaf = requestAnimationFrame(tick);
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

init();
