// ============================================================================
// Ante Three — Personalized 5-Girl Mechanics × Linear-First Engine
// Each rival triggers her own interactive signature trick on the board:
// - Momo:  急眼加料 (desperate bonus rune on Slot 3 when low HP!)
// - Yuu:   催眠枕头 (-4 pts debuff on 1 player hand card, removable via reroll!)
// - Nini:  热血对赌 (dares Double Stake 2-heart showdown from clash 2+!)
// - Meru:  变色药水 (mutates 1 player hand card's suit + grants +12 pts!)
// - Riri:  优雅吸血 (drains +1 Heart when she wins a clash while wounded!)
// ============================================================================

import {
  SUITS,
  SUIT_LIST,
  STARTER_CARDS,
  RUNES,
  RUNE_IDS,
  ITEMS,
  CHARMS,
  CHARM_IDS,
  RIVALS,
  MAX_RUNES_PER_CARD,
  MAX_ITEMS,
  MAX_CHARMS,
  MIN_DECK_SIZE,
  SHOP_COSTS,
  DIFFICULTIES,
  getStageConfig,
} from './data.js';

let _seq = 1;
function uid(prefix = 'c') {
  _seq += 1;
  return `${prefix}_${_seq}`;
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const RUNE_LAYOUTS = [
  { top: '24px', right: '-5px', rot: 6 },
  { bottom: '24px', left: '-5px', rot: -6 },
  { bottom: '24px', right: '-5px', rot: 5 },
];

export function createCard(baseValue, suit, runes = []) {
  const realRunes = runes.filter((r) => r !== 'plus5_applied').slice(0, MAX_RUNES_PER_CARD);
  const rewritten = runes.includes('plus5_applied');
  return {
    uid: uid('card'),
    baseValue: rewritten ? baseValue + 5 : baseValue,
    suit,
    rewritten,
    runes: realRunes,
    runeLayouts: realRunes.map((_, i) => ({ ...RUNE_LAYOUTS[i % 3] })),
  };
}

export function cloneCardData(orig) {
  return {
    uid: uid('clone'),
    baseValue: orig.baseValue,
    suit: orig.suit,
    rewritten: orig.rewritten,
    runes: orig.runes.slice(),
    runeLayouts: orig.runeLayouts.map((l) => ({ ...l })),
  };
}

export function createNewRun(rng = Math.random, opts = {}) {
  const difficultyId = (opts && opts.difficulty && DIFFICULTIES[opts.difficulty])
    ? opts.difficulty
    : 'hard';
  const difficultyConfig = DIFFICULTIES[difficultyId];

  const state = {
    stage: 1,
    clashIndex: 0,
    phase: 'playing',
    stageConfig: getStageConfig(1),
    rival: RIVALS.momo,
    endlessUnlocked: false,
    tutorialMode: Boolean(opts && opts.tutorial),
    difficulty: difficultyId,
    difficultyConfig,
    startDraft: null,

    playerDeck: STARTER_CARDS.map((c) => createCard(c.baseValue, c.suit)),
    rivalDeck: [],

    playerHp: 3,
    playerMaxHp: 3,
    rivalHp: 2,
    rivalMaxHp: 2,

    playerDraw: [],
    playerHand: [],
    playerDiscard: [],
    selectedUids: [],
    rerollsLeft: 2,

    rivalDraw: [],
    rivalHand: [],
    rivalDiscard: [],
    rivalSlots: [],
    rivalSlot3Revealed: false,
    rivalSealedSlots: [],
    rivalBonusSlot3Runes: [], // Momo's desperate bonus rune on Slot 3!

    // Desk Charms & Chip Economy (v2.3 Balatro × StS Roguelike Layer!)
    chips: 0,
    charms: [],
    itemsUsedThisClash: 0,

    // ECO Momentum (tactical fold -> next clash +1.0x mult + +5 chips!)
    ecoBonusMult: 0,
    pendingEcoMult: 0,
    totalEcos: 0,

    // Per-clash temporary hand card effects applied by rivals (Yuu sleepy / Meru potion)
    // { [cardUid]: { kind: 'sleepy', delta: -4 } | { kind: 'potion', delta: 12, tempSuit: 'heart' } }
    handMods: {},
    rivalTraitAlert: null, // Short crisp banner text announcing the girl's signature trick this clash!
    rivalDrainActive: false, // Riri's vampire drain active this clash!

    items: [],
    activeItemUid: null,
    doubleStake: false,
    doubleStakeByRival: false,
    playerSlot3Overclock: false,
    borrowedRunesForSlot3: [],

    pocketRunes: [],
    activePocketRuneIdx: null,

    shop: null,
    reward: null,

    bestScore: 0,
    totalRunesSlapped: 0,
    conqueredThisRun: [],
    rivalMood: 'idle',
    rivalLine: '',
    pokeCount: 0,
  };

  if (!state.tutorialMode && (state.difficultyConfig.startCharmDraft || state.difficultyConfig.startRuneDraft)) {
    const cfg = state.stageConfig;
    const pHp = cfg.playerHp ?? cfg.hp;
    const rHp = cfg.rivalHp ?? cfg.hp;
    state.playerHp = pHp;
    state.playerMaxHp = pHp;
    state.rivalHp = rHp;
    state.rivalMaxHp = rHp;
    state.rivalDeck = cfg.rivalDeckSpec.map((c) => createCard(c.baseValue, c.suit, c.runes));
    state.rivalMood = 'idle';
    state.rivalLine = cfg.introLine;
    openStartDraft(state, rng);
  } else {
    startStage(state, 1, rng);
  }
  return state;
}

export function getCard(deck, cardUid) {
  return deck.find((c) => c.uid === cardUid) || null;
}

export function canSlapRune(card, runeId) {
  if (!card || !RUNES[runeId]) return false;
  if (RUNES[runeId].instantRewrite) return true;
  return card.runes.length < MAX_RUNES_PER_CARD;
}

export function slapRuneOnCard(card, runeId, rng = Math.random) {
  if (!canSlapRune(card, runeId)) return false;
  const r = RUNES[runeId];
  if (r.instantRewrite) {
    card.baseValue += 5;
    card.rewritten = true;
  } else {
    const idx = card.runes.length;
    const base = RUNE_LAYOUTS[idx % RUNE_LAYOUTS.length];
    card.runes.push(runeId);
    card.runeLayouts.push({ ...base, rot: base.rot + Math.round((rng() - 0.5) * 6) });
  }
  return true;
}

export function startStage(state, stageNum, rng = Math.random) {
  const cfg = getStageConfig(stageNum);
  const rival = RIVALS[cfg.rivalId] || RIVALS.momo;

  state.stage = stageNum;
  state.clashIndex = 0;
  state.stageConfig = cfg;
  state.rival = rival;
  state.phase = 'playing';
  state.shop = null;
  state.reward = null;

  const pHp = cfg.playerHp ?? cfg.hp;
  const rHp = cfg.rivalHp ?? cfg.hp;
  state.playerHp = pHp;
  state.playerMaxHp = pHp;
  state.rivalHp = rHp;
  state.rivalMaxHp = rHp;
  state.rerollsLeft = cfg.rerolls;
  state.ecoBonusMult = 0;
  state.pendingEcoMult = 0;

  state.rivalDeck = cfg.rivalDeckSpec.map((c) => createCard(c.baseValue, c.suit, c.runes));

  state.items = [];
  if (state.tutorialMode && stageNum === 1) {
    // Tutorial Stage 1 always starts with 「偷看暗牌」 so players learn scouting + ECO clearly!
    state.items.push({ uid: uid('item'), id: 'peek' });
  } else {
    giveItems(state, cfg.startItems, cfg.itemPool, rng);
  }

  state.playerDraw = shuffle(state.playerDeck.map((c) => c.uid), rng);
  state.playerHand = [];
  state.playerDiscard = [];
  state.rivalDraw = shuffle(state.rivalDeck.map((c) => c.uid), rng);
  state.rivalHand = [];
  state.rivalDiscard = [];

  setupNextClash(state, rng);
  state.rivalMood = 'idle';
  state.rivalLine = cfg.introLine;
}

function giveItems(state, count, pool, rng) {
  const added = [];
  for (let i = 0; i < count; i++) {
    if (state.items.length >= MAX_ITEMS) break;
    const owned = new Set(state.items.map((it) => it.id));
    const fresh = pool.filter((id) => !owned.has(id));
    const id = pick(fresh.length ? fresh : pool, rng);
    const it = { uid: uid('item'), id };
    state.items.push(it);
    added.push(it);
  }
  return added;
}

function drawUpTo(drawPile, hand, discardPile, target = 5, rng = Math.random) {
  while (hand.length < target) {
    if (drawPile.length === 0) {
      if (discardPile.length === 0) break;
      const reshuffled = shuffle(discardPile, rng);
      discardPile.length = 0;
      drawPile.push(...reshuffled);
    }
    const next = drawPile.pop();
    if (next) hand.push(next);
  }
}

// ----------------------------------------------------------------------------
// Per-Clash Setup + Each Girl's Signature Active Trait!
// ----------------------------------------------------------------------------
export function setupNextClash(state, rng = Math.random) {
  state.clashIndex += 1;
  state.selectedUids = [];
  state.activeItemUid = null;
  state.activePocketRuneIdx = null;
  state.doubleStake = false;
  state.doubleStakeByRival = false;
  state.playerSlot3Overclock = false;
  state.borrowedRunesForSlot3 = [];
  state.rivalSealedSlots = [];
  state.rivalBonusSlot3Runes = [];
  state.rivalSlot3Revealed = false;
  state.handMods = {};
  state.rivalTraitAlert = null;
  state.rivalDrainActive = false;
  state.itemsUsedThisClash = 0;
  state.ecoBonusMult = state.pendingEcoMult || 0;
  state.pendingEcoMult = 0;

  drawUpTo(state.playerDraw, state.playerHand, state.playerDiscard, 5, rng);
  drawUpTo(state.rivalDraw, state.rivalHand, state.rivalDiscard, 5, rng);

  state.rivalSlots = chooseRivalOptimalSlots(state, rng);

  // Charm: 透视镜片 (spy_glass) auto-reveals Slot 3 on Clash 1 of every stage!
  if (state.clashIndex === 1 && state.charms.includes('spy_glass')) {
    state.rivalSlot3Revealed = true;
  }

  // Trigger each girl's unique signature board trick!
  applyRivalSignatureTrait(state, rng);
}

function applyRivalSignatureTrait(state, rng) {
  const rid = state.rival.id;
  const isFirstClashOfStage = state.clashIndex === 1;

  // 1) YUU (小幽): 犯困枕头 — puts 1 random player hand card to sleep (-4 pts this clash)!
  if (rid === 'yuu' && state.playerHand.length > 0) {
    const targetUid = pick(state.playerHand, rng);
    state.handMods[targetUid] = { kind: 'sleepy', delta: -4, label: '犯困-4' };
    state.rivalTraitAlert = '让你的 1 张手牌犯困（本轮点数 -4，换牌可洗掉）';
    if (!isFirstClashOfStage) {
      const l = pick(state.rival.lines.traitTrigger, rng);
      state.rivalMood = l.mood;
      state.rivalLine = l.text;
    }
    return;
  }

  // 2) NINI (柠柠): 主动加倍 — dares Double Stake (2-Heart clash!) starting clash 2+!
  if (rid === 'nini' && state.clashIndex >= 2) {
    state.doubleStake = true;
    state.doubleStakeByRival = true;
    state.rivalTraitAlert = '发起主动加倍，本轮胜者扣对方 2 颗心！';
    const l = pick(state.rival.lines.traitTrigger, rng);
    state.rivalMood = l.mood;
    state.rivalLine = l.text;
    return;
  }

  // 3) MERU (梅露): 变色药水 — splashes 1 player hand card: changes suit + grants +12 pts!
  if (rid === 'meru' && state.playerHand.length > 0) {
    const targetUid = pick(state.playerHand, rng);
    const card = getCard(state.playerDeck, targetUid);
    if (card) {
      const otherSuits = SUIT_LIST.filter((s) => s !== card.suit);
      const tempSuit = pick(otherSuits, rng);
      state.handMods[targetUid] = {
        kind: 'potion',
        delta: 12,
        tempSuit,
        label: `变${SUITS[tempSuit].name}+12`,
      };
      state.rivalTraitAlert = `泼出变色药水：1 张手牌本轮变为${SUITS[tempSuit].name}且 +12 点！`;
      if (!isFirstClashOfStage) {
        const l = pick(state.rival.lines.traitTrigger, rng);
        state.rivalMood = l.mood;
        state.rivalLine = l.text;
      }
    }
    return;
  }

  // 4) RIRI (莉莉丝): 残血吸血 — whenever wounded, winning a clash drains +1 Heart back!
  if (rid === 'riri' && state.rivalHp < state.rivalMaxHp) {
    state.rivalDrainActive = true;
    state.rivalTraitAlert = '进入吸血状态，本轮她赢牌将吸回 1 颗心！';
    const l = pick(state.rival.lines.traitTrigger, rng);
    state.rivalMood = l.mood;
    state.rivalLine = l.text;
    return;
  }

  // 5) MOMO (阿桃): 暗牌加料 — when down to 1 HP (or Boss Stage 6 <= 2 HP), sneaks a bonus rune onto Slot 3!
  if (rid === 'momo' && ((state.stage === 1 && state.rivalHp === 1) || (state.stage >= 6 && state.rivalHp <= 2))) {
    const bonusRune = state.stage >= 6 ? 'x_mult' : 'add_mult';
    state.rivalBonusSlot3Runes = [bonusRune];
    state.rivalTraitAlert = `偷偷往 3 号底牌加贴了一枚【${RUNES[bonusRune].name}】！`;
    const l = pick(state.rival.lines.traitTrigger, rng);
    state.rivalMood = l.mood;
    state.rivalLine = l.text;
  }
}

// ----------------------------------------------------------------------------
// Effective Suit & Value Helper (respects Meru's tempSuit & Yuu/Meru delta!)
// ----------------------------------------------------------------------------
export function getEffectiveSuit(card, handMods = {}) {
  const mod = handMods[card.uid];
  return (mod && mod.tempSuit) ? mod.tempSuit : card.suit;
}

export function detectCombo(cards, gimmickId = 'none', handMods = {}) {
  if (!cards || cards.length === 0) {
    return {
      tags: [],
      bonusPts: 0,
      bonusMult: 0,
      isBigCombo: false,
      hasFlush: false,
      hasPairOrTrips: false,
      hasStraight: false,
      isRainbow: false,
      orderKind: null,
      summary: '',
    };
  }
  const tags = [];
  let bonusPts = 0;
  let bonusMult = 0;
  let isBigCombo = false;
  let hasFlush = false;
  let hasPairOrTrips = false;
  let hasStraight = false;
  let isRainbow = false;
  let orderKind = null;

  if (cards.length >= 2) {
    let bestCnt = 0;
    let bestSuit = null;
    for (const s of SUIT_LIST) {
      const cnt = cards.filter((c) => getEffectiveSuit(c, handMods) === s || c.runes.includes('wild')).length;
      if (cnt > bestCnt) {
        bestCnt = cnt;
        bestSuit = s;
      }
    }
    if (bestCnt === 3 && cards.length === 3) {
      tags.push({ label: `${SUITS[bestSuit].name}同花`, addMult: 1.2, color: SUITS[bestSuit].color });
      bonusMult += 1.2;
      isBigCombo = true;
      hasFlush = true;
    } else if (bestCnt >= 2) {
      tags.push({ label: '双花', addMult: 0.5, color: SUITS[bestSuit].color });
      bonusMult += 0.5;
    }

    const counts = new Map();
    for (const c of cards) counts.set(c.baseValue, (counts.get(c.baseValue) || 0) + 1);
    const maxSame = Math.max(...counts.values());
    if (maxSame === 3) {
      tags.push({ label: '三条', addMult: 2.5, color: '#ef476f' });
      bonusMult += 2.5;
      isBigCombo = true;
      hasPairOrTrips = true;
    } else if (maxSame === 2) {
      tags.push({ label: '对子', addMult: 0.8, color: '#ea580c' });
      bonusMult += 0.8;
      hasPairOrTrips = true;
    }
  }

  if (cards.length === 3) {
    // STRICT left-to-right placed order (NEVER sorted!)
    const v0 = cards[0].baseValue;
    const v1 = cards[1].baseValue;
    const v2 = cards[2].baseValue;
    const d1 = v1 - v0;
    const d2 = v2 - v1;

    if (d1 === 1 && d2 === 1) {
      tags.push({ label: '连顺', addMult: 1.6, color: '#7c3aed' });
      bonusMult += 1.6;
      isBigCombo = true;
      hasStraight = true;
      orderKind = 'consecutive';
    } else if (((d1 > 0 && d2 > 0) || (d1 < 0 && d2 < 0)) && d1 === d2 && Math.abs(d1) >= 2) {
      tags.push({ label: '等差', addMult: 1.3, color: '#6d28d9' });
      bonusMult += 1.3;
      isBigCombo = true;
      hasStraight = true;
      orderKind = 'arithmetic';
    } else if (v0 < v1 && v1 < v2) {
      tags.push({ label: '递增', addMult: 0.6, color: '#0284c7' });
      bonusMult += 0.6;
      orderKind = 'asc';
    } else if (v0 > v1 && v1 > v2) {
      tags.push({ label: '递减', addPts: 18, color: '#2563eb' });
      bonusPts += 18;
      orderKind = 'desc';
    } else if (v0 === v2 && v0 !== v1) {
      tags.push({ label: '对称', addMult: 0.8, color: '#0d9488' });
      bonusMult += 0.8;
      isBigCombo = true;
      orderKind = 'symmetry';
    }

    // 3 all-different suits check for 杂色棱镜 (wild cards flexibly fill distinct suits!)
    const nonWildSuits = cards.filter((c) => !c.runes.includes('wild')).map((c) => getEffectiveSuit(c, handMods));
    if (new Set(nonWildSuits).size === nonWildSuits.length) {
      isRainbow = true;
    }
  }

  if (gimmickId === 'big_combo_bonus' && isBigCombo) {
    tags.push({ label: '大牌加成', addMult: 1.0, color: '#f59f00' });
    bonusMult += 1.0;
  }

  bonusMult = Math.round(bonusMult * 10) / 10;
  const summary = tags.length
    ? tags.map((t) => (t.addPts ? `${t.label} +${t.addPts}点` : `${t.label} +${t.addMult}×`)).join(' · ')
    : `${cards.length}张单牌`;
  return { tags, bonusPts, bonusMult, isBigCombo, hasFlush, hasPairOrTrips, hasStraight, isRainbow, orderKind, summary };
}

// ----------------------------------------------------------------------------
// Linear-First (Pts × Mult) Rune & Desk Charm Simulator
// ----------------------------------------------------------------------------
export function simulateLine(cards, opts = {}) {
  const {
    dryRun = false,
    luckyMode = 'random',
    rng = Math.random,
    sealedSlots = [],
    overclockSlot3 = false,
    extraRunesSlot3 = [],
    gimmickId = 'none',
    handMods = {},
    ecoBonusMult = 0,
    charms = [],
    deckSize = 8,
    playerHp = 3,
    chips = 0,
    itemsUsedThisClash = 0,
  } = opts;

  const hasC = (id) => charms.includes(id);

  if (!cards || cards.length === 0) {
    let baseMult = 1.0 + ecoBonusMult;
    if (hasC('thin_deck') && deckSize < 8) baseMult += (8 - deckSize) * 0.6;
    if (hasC('trick_pocket') && itemsUsedThisClash > 0) baseMult += itemsUsedThisClash * 0.8;
    if (hasC('piggy_bank')) baseMult += Math.min(8, Math.floor(chips / 10)) * 0.3;
    baseMult = Math.round(baseMult * 100) / 100;
    return { pts: 0, mult: baseMult, score: 0, steps: [], combo: detectCombo([], gimmickId, handMods) };
  }

  const combo = detectCombo(cards, gimmickId, handMods);
  const steps = [];
  let pts = 0;
  let mult = 1.0;
  let runeTriggerCount = 0;
  const tempVals = cards.map((c) => c.baseValue);

  const effRunes = cards.map((c, idx) => {
    if (sealedSlots.includes(idx)) return [];
    const base = c.runes.slice();
    if (idx === cards.length - 1 && extraRunesSlot3.length > 0) {
      base.push(...extraRunesSlot3);
    }
    return base;
  });

  const runeCardCount = effRunes.filter((arr) => arr.length > 0).length;
  const extraTriggers = cards.map(() => []);
  if ((overclockSlot3 || gimmickId === 'slot3_overclock') && cards.length === 3) {
    extraTriggers[2].push('3号双响');
  } else if (overclockSlot3 && cards.length >= 1) {
    extraTriggers[cards.length - 1].push('双响再触发');
  }

  const snap = () => ({
    pts: Math.round(Math.max(0, pts)),
    mult: Math.round(mult * 100) / 100,
    score: Math.round(Math.max(0, pts) * mult),
  });

  if (combo.bonusMult > 0 || combo.bonusPts > 0) {
    if (combo.bonusPts > 0) pts += combo.bonusPts;
    if (combo.bonusMult > 0) mult = Math.round((mult + combo.bonusMult) * 100) / 100;
    steps.push({ type: 'combo', text: combo.summary, addPts: combo.bonusPts || 0, addMult: combo.bonusMult, ...snap() });
  }

  if (ecoBonusMult > 0) {
    mult = Math.round((mult + ecoBonusMult) * 100) / 100;
    steps.push({ type: 'eco', isBig: true, text: `让手 +${ecoBonusMult}×`, color: '#f59f00', addMult: ecoBonusMult, ...snap() });
  }

  // ---- PRE-CARD DESK CHARM TRIGGERS ----
  if (hasC('straight_gear') && combo.hasStraight && cards.length >= 1) {
    extraTriggers[0].push('顺子发条');
    steps.push({ type: 'charm', charmId: 'straight_gear', text: '顺子发条 →1号双响', color: CHARMS.straight_gear.color, ...snap() });
  }
  if (hasC('flush_ink') && combo.hasFlush) {
    const add = cards.length * 10;
    pts += add;
    steps.push({ type: 'charm', charmId: 'flush_ink', text: `同花墨盒 +${add}`, color: CHARMS.flush_ink.color, ...snap() });
  }
  if (hasC('pair_bell') && combo.hasPairOrTrips) {
    mult = Math.round((mult + 1.0) * 100) / 100;
    steps.push({ type: 'charm', charmId: 'pair_bell', isBig: true, text: '对子铜铃 +1.0倍', color: CHARMS.pair_bell.color, ...snap() });
  }
  if (hasC('rainbow_prism') && combo.isRainbow) {
    mult = Math.round((mult + 1.2) * 100) / 100;
    steps.push({ type: 'charm', charmId: 'rainbow_prism', isBig: true, text: '杂色棱镜 +1.2倍', color: CHARMS.rainbow_prism.color, ...snap() });
  }
  if (hasC('thin_deck') && deckSize < 8) {
    const bonus = Math.round((8 - deckSize) * 0.6 * 10) / 10;
    mult = Math.round((mult + bonus) * 100) / 100;
    steps.push({ type: 'charm', charmId: 'thin_deck', isBig: bonus >= 1.2, text: `精简牌盒 +${bonus}倍`, color: CHARMS.thin_deck.color, ...snap() });
  }
  if (hasC('solo_star') && cards.length >= 1 && cards.length <= 2) {
    mult = Math.round((mult + 1.8) * 100) / 100;
    steps.push({ type: 'charm', charmId: 'solo_star', isBig: true, text: '极简孤星 +1.8倍', color: CHARMS.solo_star.color, ...snap() });
  }
  if (hasC('trick_pocket') && itemsUsedThisClash > 0) {
    const bonus = Math.round(itemsUsedThisClash * 0.8 * 10) / 10;
    mult = Math.round((mult + bonus) * 100) / 100;
    steps.push({ type: 'charm', charmId: 'trick_pocket', text: `道具腰包 +${bonus}倍`, color: CHARMS.trick_pocket.color, ...snap() });
  }
  if (hasC('piggy_bank')) {
    const stacks = Math.min(8, Math.floor(chips / 10));
    if (stacks > 0) {
      const bonus = Math.round(stacks * 0.3 * 10) / 10;
      mult = Math.round((mult + bonus) * 100) / 100;
      steps.push({ type: 'charm', charmId: 'piggy_bank', isBig: bonus >= 1.2, text: `存钱罐 +${bonus}倍`, color: CHARMS.piggy_bank.color, ...snap() });
    }
  }

  const fireRune = (slotIdx, card, runeId, isMirrored = false) => {
    const r = RUNES[runeId];
    if (!r || runeId === 'wild' || runeId === 'encore') return;
    runeTriggerCount += 1;
    const resBonus = gimmickId === 'rune_resonance' ? 5 : 0;

    if (runeId === 'boom') {
      const add = 14 + resBonus;
      pts += add;
      steps.push({ type: 'rune', kind: 'pts', slotIndex: slotIdx, runeId, text: isMirrored ? `镜+${add}点` : `+${add}点`, color: r.color, ...snap() });
    } else if (runeId === 'grow') {
      tempVals[slotIdx] += 5;
      if (!dryRun) card.baseValue += 5;
      const add = 5 + resBonus;
      pts += add;
      steps.push({ type: 'rune', kind: 'pts', slotIndex: slotIdx, runeId, growVal: tempVals[slotIdx], text: `成长+${add}点`, color: r.color, ...snap() });
    } else if (runeId === 'synergy') {
      const add = Math.max(1, runeCardCount) * 10 + resBonus;
      pts += add;
      steps.push({ type: 'rune', kind: 'pts', slotIndex: slotIdx, runeId, text: `连携+${add}点`, color: r.color, ...snap() });
    } else if (runeId === 'add_mult') {
      if (resBonus) pts += resBonus;
      mult = Math.round((mult + 0.8) * 100) / 100;
      steps.push({ type: 'rune', kind: 'mult', slotIndex: slotIdx, runeId, text: isMirrored ? '复+0.8倍' : '+0.8倍', color: r.color, ...snap() });
    } else if (runeId === 'finisher') {
      if (slotIdx === cards.length - 1) {
        if (resBonus) pts += resBonus;
        mult = Math.round((mult + 1.5) * 100) / 100;
        steps.push({ type: 'rune', kind: 'mult', isBig: true, slotIndex: slotIdx, runeId, text: '压轴 +1.5倍', color: r.color, ...snap() });
      } else {
        steps.push({ type: 'rune', kind: 'muted', slotIndex: slotIdx, runeId, muted: true, text: '需放最右', color: '#868e96', ...snap() });
      }
    } else if (runeId === 'lucky') {
      let hit;
      if (luckyMode === 'max' || luckyMode === 'expected') hit = true;
      else if (luckyMode === 'min') hit = false;
      else hit = rng() < 0.5;

      if (hit) {
        if (resBonus) pts += resBonus;
        mult = Math.round((mult + 2.4) * 100) / 100;
        steps.push({ type: 'rune', kind: 'mult', isBig: true, slotIndex: slotIdx, runeId, text: '掷中 +2.4倍', color: r.color, ...snap() });
      } else {
        const add = 14 + resBonus;
        pts += add;
        steps.push({ type: 'rune', kind: 'pts', slotIndex: slotIdx, runeId, text: `保底 +${add}点`, color: '#5c940d', ...snap() });
      }
    } else if (runeId === 'x_mult') {
      if (resBonus) pts += resBonus;
      mult = Math.round((mult * 1.5) * 100) / 100;
      steps.push({ type: 'rune', kind: 'xmult', isBig: true, slotIndex: slotIdx, runeId, text: isMirrored ? '复 ×1.5倍' : '王牌 ×1.5倍', color: r.color, ...snap() });
    } else if (runeId === 'chain') {
      if (resBonus) pts += resBonus;
      if (slotIdx + 1 < cards.length) {
        extraTriggers[slotIdx + 1].push('→ 传递再触发');
        steps.push({ type: 'chain', slotIndex: slotIdx, fromSlot: slotIdx, toSlot: slotIdx + 1, text: '→ 传递右侧', color: r.color, ...snap() });
      } else {
        steps.push({ type: 'rune', kind: 'muted', slotIndex: slotIdx, runeId, muted: true, text: '右侧没牌', color: '#868e96', ...snap() });
      }
    } else if (runeId === 'mirror') {
      if (resBonus) pts += resBonus;
      if (slotIdx > 0) {
        const leftRunes = effRunes[slotIdx - 1].filter((id) => id !== 'mirror');
        steps.push({
          type: 'mirror',
          slotIndex: slotIdx,
          fromSlot: slotIdx - 1,
          muted: leftRunes.length === 0,
          text: leftRunes.length ? '复制左侧' : '左侧无符文',
          color: r.color,
          ...snap(),
        });
        for (const lr of leftRunes) {
          if (lr === 'encore') extraTriggers[slotIdx].push('复制复读');
          else fireRune(slotIdx, card, lr, true);
        }
      } else {
        steps.push({ type: 'rune', kind: 'muted', slotIndex: slotIdx, runeId, muted: true, text: '左侧没牌', color: '#868e96', ...snap() });
      }
    }
  };

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const runesHere = effRunes[i];
    const encoreCnt = runesHere.filter((id) => id === 'encore').length;
    const queue = [{ label: null }];
    for (let e = 0; e < encoreCnt; e++) queue.push({ label: '↻ 再来一次' });

    let pass = 0;
    while ((pass < queue.length || extraTriggers[i].length > 0) && pass < 4) {
      const info = pass < queue.length ? queue[pass] : { label: extraTriggers[i].shift() };
      pass += 1;

      steps.push({ type: 'card_start', slotIndex: i, text: info.label, ...snap() });

      let baseAdd = tempVals[i];
      let tag = `+${baseAdd}点`;
      if (gimmickId === 'slot1_plus10' && i === 0 && pass === 1) {
        baseAdd += 10;
        tag = `+${baseAdd}点(头牌)`;
      } else if (gimmickId === 'slot3_plus16' && i === 2 && pass === 1) {
        baseAdd += 16;
        tag = `+${baseAdd}点(压轴)`;
      }

      // Apply Rival's per-card hand mod (Yuu sleepy -4 or Meru potion +12) on first pass!
      const mod = pass === 1 ? handMods[card.uid] : null;
      if (mod && mod.delta) {
        baseAdd = Math.max(1, baseAdd + mod.delta);
        tag = mod.kind === 'sleepy' ? `+${baseAdd}点(犯困)` : `+${baseAdd}点(染色)`;
      }

      pts += baseAdd;
      const effSuit = getEffectiveSuit(card, handMods);
      steps.push({
        type: 'base',
        slotIndex: i,
        text: tag,
        color: SUITS[effSuit].color,
        ...snap(),
      });

      // ---- PER-CARD DESK CHARMS (Pass 1) ----
      if (pass === 1) {
        if (hasC('tiny_rebel') && card.baseValue <= 5) {
          mult = Math.round((mult + 0.7) * 100) / 100;
          steps.push({ type: 'charm', charmId: 'tiny_rebel', slotIndex: i, text: '小牌逆袭 +0.7倍', color: CHARMS.tiny_rebel.color, ...snap() });
        }
        if (hasC('heavy_crown') && card.baseValue >= 8) {
          pts += 14;
          steps.push({ type: 'charm', charmId: 'heavy_crown', slotIndex: i, text: '大牌重冠 +14点', color: CHARMS.heavy_crown.color, ...snap() });
        }
        if (hasC('odd_badge') && card.baseValue % 2 === 1) {
          pts += 10;
          steps.push({ type: 'charm', charmId: 'odd_badge', slotIndex: i, text: '奇数徽章 +10点', color: CHARMS.odd_badge.color, ...snap() });
        }
      }

      if (sealedSlots.includes(i) && card.runes.length > 0) {
        steps.push({ type: 'sealed', slotIndex: i, text: '已被封印', color: '#8b5cf6', ...snap() });
      } else {
        for (const rid of runesHere) {
          fireRune(i, card, rid, false);
        }
      }
    }
  }

  // ---- POST-CARD DESK CHARM FINISHER TRIGGERS ----
  if (hasC('stamp_pad') && runeTriggerCount > 0) {
    const add = runeTriggerCount * 4;
    pts += add;
    steps.push({ type: 'charm', charmId: 'stamp_pad', text: `印泥盒 +${add}点`, color: CHARMS.stamp_pad.color, ...snap() });
  }
  if (hasC('chain_magnet') && runeTriggerCount >= 5) {
    mult = Math.round(mult * 1.35 * 100) / 100;
    steps.push({ type: 'charm', charmId: 'chain_magnet', isBig: true, kind: 'xmult', text: '连环磁铁 ×1.35倍', color: CHARMS.chain_magnet.color, ...snap() });
  }
  if (hasC('last_stand') && playerHp === 1) {
    mult = Math.round(mult * 1.5 * 100) / 100;
    steps.push({ type: 'charm', charmId: 'last_stand', isBig: true, kind: 'xmult', text: '破釜沉舟 ×1.5倍', color: CHARMS.last_stand.color, ...snap() });
  }

  const final = snap();
  steps.push({ type: 'finalize', text: `${final.pts} × ${final.mult} = ${final.score}`, ...final });
  return { ...final, steps, combo };
}

export function chooseRivalOptimalSlots(state, rng = Math.random) {
  const handCards = state.rivalHand.map((u) => getCard(state.rivalDeck, u)).filter(Boolean);
  if (handCards.length <= 3) return handCards.map((c) => c.uid);

  const gimmickId = state.stageConfig.gimmickId;
  let bestScore = -1;
  let bestPerm = handCards.slice(0, 3);

  const n = handCards.length;
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      if (b === a) continue;
      for (let c = 0; c < n; c++) {
        if (c === a || c === b) continue;
        const perm = [handCards[a], handCards[b], handCards[c]];
        const res = simulateLine(perm, { dryRun: true, luckyMode: 'expected', gimmickId });
        const trumpBias = perm[2].runes.length * 0.4 + rng() * 0.01;
        if (res.score + trumpBias > bestScore) {
          bestScore = res.score + trumpBias;
          bestPerm = perm;
        }
      }
    }
  }
  return bestPerm.map((c) => c.uid);
}

// ----------------------------------------------------------------------------
// Live Preview Helpers (100% Exact Including Hand Mods & Momo Bonus Rune!)
// ----------------------------------------------------------------------------
export function previewPlayerLine(state) {
  const cards = state.selectedUids.map((u) => getCard(state.playerDeck, u)).filter(Boolean);
  const gimmickId = state.stageConfig.gimmickId;
  const ecoBonusMult = state.ecoBonusMult || 0;
  const charmOpts = {
    charms: state.charms || [],
    deckSize: state.playerDeck.length,
    playerHp: state.playerHp,
    chips: state.chips || 0,
    itemsUsedThisClash: state.itemsUsedThisClash || 0,
  };

  if (!cards.length) {
    const empty = simulateLine([], { dryRun: true, gimmickId, handMods: state.handMods, ecoBonusMult, ...charmOpts });
    return {
      pts: 0,
      mult: empty.mult,
      min: 0,
      max: 0,
      hasRng: false,
      combo: empty.combo,
    };
  }

  const hasLucky = cards.some((c) => c.runes.includes('lucky')) ||
    state.borrowedRunesForSlot3.includes('lucky');
  const commonOpts = {
    dryRun: true,
    overclockSlot3: state.playerSlot3Overclock,
    extraRunesSlot3: state.borrowedRunesForSlot3,
    gimmickId,
    handMods: state.handMods,
    ecoBonusMult,
    ...charmOpts,
  };

  if (!hasLucky) {
    const r = simulateLine(cards, { ...commonOpts, luckyMode: 'max' });
    return { pts: r.pts, mult: r.mult, min: r.score, max: r.score, hasRng: false, combo: r.combo };
  }
  const lo = simulateLine(cards, { ...commonOpts, luckyMode: 'min' });
  const hi = simulateLine(cards, { ...commonOpts, luckyMode: 'max' });
  return { pts: hi.pts, mult: hi.mult, min: lo.score, max: hi.score, hasRng: true, combo: hi.combo };
}

export function previewRivalVisible(state) {
  const cards = state.rivalSlots.map((u) => getCard(state.rivalDeck, u)).filter(Boolean);
  const gimmickId = state.stageConfig.gimmickId;
  if (!cards.length) return { pts: 0, mult: 1.0, visibleScore: 0, fullRevealed: true };

  if (state.rivalSlot3Revealed) {
    const full = simulateLine(cards, {
      dryRun: true,
      luckyMode: 'expected',
      sealedSlots: state.rivalSealedSlots,
      extraRunesSlot3: state.rivalBonusSlot3Runes,
      gimmickId,
    });
    return { pts: full.pts, mult: full.mult, visibleScore: full.score, fullRevealed: true, combo: full.combo };
  }

  const visible = cards.slice(0, 2);
  const res = simulateLine(visible, {
    dryRun: true,
    luckyMode: 'expected',
    sealedSlots: state.rivalSealedSlots,
    gimmickId,
  });
  return { pts: res.pts, mult: res.mult, visibleScore: res.score, fullRevealed: false, combo: res.combo };
}

// ----------------------------------------------------------------------------
// Player Controls (Including Slot Swap for Snappy Combo Ordering!)
// ----------------------------------------------------------------------------
export function toggleSelectCard(state, cardUid) {
  if (state.phase !== 'playing' || !state.playerHand.includes(cardUid)) return false;
  const idx = state.selectedUids.indexOf(cardUid);
  if (idx >= 0) {
    state.selectedUids.splice(idx, 1);
    return true;
  }
  if (state.selectedUids.length >= 3) return false;
  state.selectedUids.push(cardUid);
  return true;
}

export function swapSelectedSlots(state, idxA, idxB) {
  if (!state || state.phase !== 'playing') return false;
  if (idxA === idxB) return false;
  const len = state.selectedUids.length;
  if (idxA < 0 || idxB < 0 || idxA >= len || idxB >= len) return false;
  const tmp = state.selectedUids[idxA];
  state.selectedUids[idxA] = state.selectedUids[idxB];
  state.selectedUids[idxB] = tmp;
  return true;
}

export function rerollPlayerHand(state, rng = Math.random) {
  if (state.phase !== 'playing' || state.rerollsLeft <= 0) return false;
  state.rerollsLeft -= 1;
  const toDrop = state.selectedUids.length > 0 ? state.selectedUids.slice() : state.playerHand.slice();
  for (const u of toDrop) {
    delete state.handMods[u]; // Rerolling cleanly shakes off Yuu's sleepy pillow or Meru's potion!
    const idx = state.playerHand.indexOf(u);
    if (idx >= 0) {
      state.playerHand.splice(idx, 1);
      state.playerDiscard.push(u);
    }
  }
  state.selectedUids = [];
  drawUpTo(state.playerDraw, state.playerHand, state.playerDiscard, 5, rng);

  const l = pick(state.rival.lines.reroll, rng);
  state.rivalMood = l.mood;
  state.rivalLine = l.text;
  return true;
}

export function slapPocketRune(state, cardUid, rng = Math.random) {
  if (state.activePocketRuneIdx === null) return { ok: false };
  const runeId = state.pocketRunes[state.activePocketRuneIdx];
  const card = getCard(state.playerDeck, cardUid);
  if (!runeId || !card || !canSlapRune(card, runeId)) return { ok: false };
  slapRuneOnCard(card, runeId, rng);
  state.pocketRunes.splice(state.activePocketRuneIdx, 1);
  state.activePocketRuneIdx = null;
  state.totalRunesSlapped += 1;

  const l = pick(state.rival.lines.slapRune, rng);
  state.rivalMood = l.mood;
  state.rivalLine = l.text;
  return { ok: true, rune: RUNES[runeId], card };
}

export function useClashItem(state, itemUid, targetSlotIdx = null) {
  if (state.phase !== 'playing') return { ok: false };
  const idx = state.items.findIndex((it) => it.uid === itemUid);
  if (idx < 0) return { ok: false };
  const item = state.items[idx];
  const def = ITEMS[item.id];
  if (!def) return { ok: false };

  if (item.id === 'peek') {
    if (state.rivalSlot3Revealed) return { ok: false };
    state.items.splice(idx, 1);
    state.rivalSlot3Revealed = true;
    state.activeItemUid = null;
  } else if (item.id === 'double_stake') {
    if (state.doubleStake) return { ok: false };
    state.items.splice(idx, 1);
    state.doubleStake = true;
    state.activeItemUid = null;
  } else if (item.id === 'jam_swap') {
    if (state.rivalSlots.length < 3) return { ok: false };
    state.items.splice(idx, 1);
    [state.rivalSlots[0], state.rivalSlots[2]] = [state.rivalSlots[2], state.rivalSlots[0]];
    state.rivalSealedSlots = state.rivalSealedSlots.map((s) => (s === 0 ? 2 : (s === 2 ? 0 : s)));
    state.activeItemUid = null;
  } else if (item.id === 'overclock') {
    if (state.playerSlot3Overclock) return { ok: false };
    state.items.splice(idx, 1);
    state.playerSlot3Overclock = true;
    state.activeItemUid = null;
  } else if (item.id === 'seal') {
    if (targetSlotIdx === null || targetSlotIdx < 0 || targetSlotIdx >= state.rivalSlots.length) return { ok: false };
    if (state.rivalSealedSlots.includes(targetSlotIdx)) return { ok: false };
    state.items.splice(idx, 1);
    state.rivalSealedSlots.push(targetSlotIdx);
    state.activeItemUid = null;
  } else if (item.id === 'copy_rune') {
    if (targetSlotIdx === null || targetSlotIdx < 0 || targetSlotIdx >= state.rivalSlots.length) return { ok: false };
    if (targetSlotIdx === 2 && !state.rivalSlot3Revealed) return { ok: false };
    const rc = getCard(state.rivalDeck, state.rivalSlots[targetSlotIdx]);
    const pool = [...(rc ? rc.runes : []), ...(targetSlotIdx === 2 ? state.rivalBonusSlot3Runes : [])];
    if (pool.length === 0) return { ok: false };
    state.items.splice(idx, 1);
    state.borrowedRunesForSlot3.push(...pool);
    state.activeItemUid = null;
  } else {
    return { ok: false };
  }

  state.itemsUsedThisClash = (state.itemsUsedThisClash || 0) + 1;

  // Charm: 透视镜片 (spy_glass) awards +4 chips whenever using 偷看底牌!
  let bonusChips = 0;
  if (item.id === 'peek' && state.charms.includes('spy_glass')) {
    bonusChips = 4;
    state.chips += bonusChips;
  }

  // Per-girl personalized reaction to EVERY item!!
  const react = state.rival.lines.items[item.id];
  if (react) {
    state.rivalMood = react.mood;
    state.rivalLine = react.text;
  }
  return { ok: true, itemId: item.id, bonusChips };
}

// ----------------------------------------------------------------------------
// ECO Tactical Fold (21-Point Surrender / Counter-Tempo System!)
// Concede a bad clash for AT MOST 1 Heart (ignores Overkill, Double Stake,
// and Riri's Drain!), burn the rival's strong 3 cards, keep your own hand,
// and bank +1.0x Mult next clash + +1 Reroll + +1 Item (or +2 Rerolls if full)!
// ----------------------------------------------------------------------------
export function canFoldForEco(state) {
  return Boolean(state && state.phase === 'playing' && state.playerHp > 1);
}

export function foldForEco(state, rng = Math.random) {
  if (!canFoldForEco(state)) return { ok: false };

  const dodgedDouble = Boolean(state.doubleStake);
  const dodgedDrain = Boolean(state.rivalDrainActive);

  // 1) Controlled stop-loss: ONLY 1 Heart, immune to Overkill/Double/Drain!
  state.playerHp = Math.max(1, state.playerHp - 1);
  state.activeItemUid = null;
  state.activePocketRuneIdx = null;
  state.selectedUids = [];

  // 2) Force rival to burn the strong 3 cards she already committed!
  for (const u of state.rivalSlots) {
    const i = state.rivalHand.indexOf(u);
    if (i >= 0) {
      state.rivalHand.splice(i, 1);
      state.rivalDiscard.push(u);
    }
  }

  // 3) Bank juicy next-clash ECO compensation + ECO Chip Interest!
  const hasEcoChip = state.charms.includes('eco_chip');
  const multAdd = hasEcoChip ? 1.5 : 1.0;
  const multCap = hasEcoChip ? 3.0 : 2.0;
  state.pendingEcoMult = Math.min(multCap, Math.round(((state.ecoBonusMult || 0) + multAdd) * 10) / 10);

  const gainedChips = hasEcoChip ? 11 : 5;
  state.chips += gainedChips;

  const added = giveItems(state, 1, state.stageConfig.itemPool, rng);
  const gainedItem = added.length > 0 ? ITEMS[added[0].id] : null;
  const gainedRerolls = gainedItem ? 1 : 2;
  state.rerollsLeft += gainedRerolls;
  state.totalEcos += 1;

  // 4) Personalized rival reaction!
  const ecoLines = state.rival.lines.eco || state.rival.lines.clashLose;
  const l = pick(ecoLines, rng);
  state.rivalMood = l.mood;
  state.rivalLine = l.text;

  return {
    ok: true,
    nextEcoMult: state.pendingEcoMult,
    gainedChips,
    gainedItem,
    gainedRerolls,
    dodgedDouble,
    dodgedDrain,
  };
}

// ----------------------------------------------------------------------------
// Resolve Head-to-Head Clash (Including Riri's Vampire Drain & ECO Bonus!)
// ----------------------------------------------------------------------------
export function resolveClash(state, rng = Math.random) {
  if (state.phase !== 'playing' || state.selectedUids.length === 0) return null;

  const gimmickId = state.stageConfig.gimmickId;
  const rivalCards = state.rivalSlots.map((u) => getCard(state.rivalDeck, u)).filter(Boolean);
  const playerCards = state.selectedUids.map((u) => getCard(state.playerDeck, u)).filter(Boolean);

  state.rivalSlot3Revealed = true;
  state.activeItemUid = null;
  state.activePocketRuneIdx = null;

  const rivalRes = simulateLine(rivalCards, {
    dryRun: false,
    luckyMode: 'random',
    rng,
    sealedSlots: state.rivalSealedSlots,
    extraRunesSlot3: state.rivalBonusSlot3Runes,
    gimmickId,
  });

  const playerRes = simulateLine(playerCards, {
    dryRun: false,
    luckyMode: 'random',
    rng,
    overclockSlot3: state.playerSlot3Overclock,
    extraRunesSlot3: state.borrowedRunesForSlot3,
    gimmickId,
    handMods: state.handMods,
    ecoBonusMult: state.ecoBonusMult || 0,
    charms: state.charms || [],
    deckSize: state.playerDeck.length,
    playerHp: state.playerHp,
    chips: state.chips || 0,
    itemsUsedThisClash: state.itemsUsedThisClash || 0,
  });

  if (playerRes.score > state.bestScore) state.bestScore = playerRes.score;

  for (const u of state.selectedUids) {
    const i = state.playerHand.indexOf(u);
    if (i >= 0) { state.playerHand.splice(i, 1); state.playerDiscard.push(u); }
  }
  for (const u of state.rivalSlots) {
    const i = state.rivalHand.indexOf(u);
    if (i >= 0) { state.rivalHand.splice(i, 1); state.rivalDiscard.push(u); }
  }

  const lines = state.rival.lines;
  let winner = 'tie';
  let damage = 0;
  let overkill = false;
  let rivalDrained = false;

  if (playerRes.score > rivalRes.score) {
    winner = 'player';
    overkill = playerRes.score >= Math.max(1, rivalRes.score) * 2;
    damage = (overkill || state.doubleStake) ? 2 : 1;
    state.rivalHp = Math.max(0, state.rivalHp - damage);
    const l = pick(damage >= 2 ? lines.clashOverkill : lines.clashWin, rng);
    state.rivalMood = l.mood;
    state.rivalLine = l.text;
  } else if (rivalRes.score > playerRes.score) {
    winner = 'rival';
    overkill = rivalRes.score >= Math.max(1, playerRes.score) * 2;
    damage = (overkill || state.doubleStake) ? 2 : 1;
    state.playerHp = Math.max(0, state.playerHp - damage);

    // RIRI's Signature Vampire Drain! Heals +1 Heart when she wins while wounded!
    if (state.rivalDrainActive && state.rivalHp < state.rivalMaxHp) {
      state.rivalHp += 1;
      rivalDrained = true;
      const dl = pick(lines.clashLoseDrain || lines.clashLose, rng);
      state.rivalMood = dl.mood;
      state.rivalLine = dl.text;
    } else {
      const l = pick(lines.clashLose, rng);
      state.rivalMood = l.mood;
      state.rivalLine = l.text;
    }
  } else {
    const l = pick(lines.clashTie, rng);
    state.rivalMood = l.mood;
    state.rivalLine = l.text;
  }

  let stageResult = 'continue';
  if (state.rivalHp <= 0) {
    if (!state.conqueredThisRun.includes(state.rival.id)) {
      state.conqueredThisRun.push(state.rival.id);
    }
    if (state.stage === 6 && !state.endlessUnlocked) {
      state.endlessUnlocked = true;
      state.phase = 'victory_choice';
      stageResult = 'all_clear';
      const l = (lines.allClear || RIVALS.momo.lines.allClear)[0];
      state.rivalMood = l.mood;
      state.rivalLine = l.text;
    } else {
      openReward(state, damage >= 2, rng);
      stageResult = 'stage_win';
      const l = pick(lines.stageWin, rng);
      state.rivalMood = l.mood;
      state.rivalLine = l.text;
    }
  } else if (state.playerHp <= 0) {
    state.phase = 'gameover';
    stageResult = 'stage_lose';
    const l = pick(lines.stageLose, rng);
    state.rivalMood = l.mood;
    state.rivalLine = l.text;
  }

  return {
    rivalRes,
    playerRes,
    rivalCards,
    playerCards,
    winner,
    damage,
    overkill,
    wasDoubled: state.doubleStake,
    rivalDrained,
    stageResult,
  };
}

// ----------------------------------------------------------------------------
// Post-Stage Chip Shop & Desk Charms Workshop ("牌桌小店" v2.3)
// ----------------------------------------------------------------------------
function rollRuneChoices(count, stage, rng) {
  const commons = RUNE_IDS.filter((id) => RUNES[id].rarity === 'common');
  const rares = RUNE_IDS.filter((id) => RUNES[id].rarity === 'rare');
  const legendaries = RUNE_IDS.filter((id) => RUNES[id].rarity === 'legendary');
  const impactRunes = ['add_mult', 'finisher', 'encore', 'chain', 'lucky', 'mirror', 'x_mult'];

  const out = [];
  for (let i = 0; i < count; i++) {
    const roll = rng();
    let pool;
    if (stage >= 4 && i === 0) pool = legendaries;
    else if (stage >= 3 && roll < 0.25) pool = legendaries;
    else if (stage >= 2 && roll < 0.60) pool = rares;
    else if (roll < 0.30) pool = rares;
    else pool = commons;

    const avail = pool.filter((id) => !out.includes(id));
    out.push(pick(avail.length ? avail : pool, rng));
  }

  // Anti-frustration guarantee: every shop roll offers at least 1 multiplier/chain powerhouse!
  if (!out.some((id) => impactRunes.includes(id))) {
    const fallbackPool = stage >= 3 ? ['finisher', 'encore', 'chain', 'lucky', 'x_mult'] : ['add_mult', 'finisher', 'encore', 'chain'];
    out[out.length - 1] = pick(fallbackPool.filter((id) => !out.includes(id)), rng) || 'add_mult';
  }
  return out;
}

function rollCharmOffers(count, stage, ownedCharms, rng) {
  const available = CHARM_IDS.filter((id) => !ownedCharms.includes(id));
  const commons = available.filter((id) => CHARMS[id].rarity === 'common');
  const rares = available.filter((id) => CHARMS[id].rarity === 'rare');
  const legendaries = available.filter((id) => CHARMS[id].rarity === 'legendary');

  const picked = [];
  for (let i = 0; i < count; i++) {
    const remAll = available.filter((id) => !picked.includes(id));
    if (remAll.length === 0) break;

    const roll = rng();
    let pool = remAll;
    if (stage >= 3 && i === 0 && legendaries.length && roll < 0.38) {
      pool = legendaries.filter((id) => !picked.includes(id));
    } else if (stage >= 2 && rares.length && roll < 0.62) {
      pool = rares.filter((id) => !picked.includes(id));
    } else if (commons.length && roll < 0.72) {
      pool = commons.filter((id) => !picked.includes(id));
    }

    const chosen = pick(pool.length ? pool : remAll, rng);
    picked.push(chosen);
  }
  return picked.map((id) => ({ id, price: CHARMS[id].price, sold: false }));
}

function buildRuneOffers(stage, rng) {
  return rollRuneChoices(3, stage, rng).map((id) => ({
    id,
    price: SHOP_COSTS.rune[RUNES[id].rarity] || 7,
    sold: false,
  }));
}

export function openStartDraft(state, rng = Math.random) {
  const cfg = state.difficultyConfig || DIFFICULTIES.normal;
  state.phase = 'start_draft';
  state.shop = null;
  state.reward = null;

  const charmOffers = cfg.startCharmDraft
    ? rollCharmOffers(3, 1, state.charms, rng).map((o) => ({ ...o, price: 0, free: true, picked: false }))
    : [];
  const runeOffers = cfg.startRuneDraft
    ? rollRuneChoices(3, 1, rng).map((id) => ({ id, price: 0, free: true, picked: false }))
    : [];

  state.startDraft = {
    allowCharm: Boolean(cfg.startCharmDraft),
    allowRune: Boolean(cfg.startRuneDraft),
    charmOffers,
    runeOffers,
    charmPicked: !cfg.startCharmDraft,
    charmPickedIdx: null,
    runePicked: !cfg.startRuneDraft,
    runePickedIdx: null,
    mode: null,
    selectedRuneIdx: null,
  };
  return state.startDraft;
}

export function pickStartDraftCharm(state, offerIdx) {
  const draft = state && state.startDraft;
  if (!draft || state.phase !== 'start_draft') return { ok: false, reason: 'no_draft' };
  if (!draft.allowCharm || draft.charmPicked) return { ok: false, reason: 'already_picked' };
  const offer = draft.charmOffers[offerIdx];
  if (!offer || offer.picked) return { ok: false, reason: 'invalid' };
  if (state.charms.length >= MAX_CHARMS) return { ok: false, reason: 'full' };

  state.charms.push(offer.id);
  offer.picked = true;
  draft.charmPicked = true;
  draft.charmPickedIdx = offerIdx;
  return { ok: true, charm: CHARMS[offer.id] };
}

export function applyStartDraftRune(state, cardUid, rng = Math.random) {
  const draft = state && state.startDraft;
  if (!draft || state.phase !== 'start_draft') return { ok: false, reason: 'no_draft' };
  if (!draft.allowRune || draft.runePicked) return { ok: false, reason: 'already_picked' };
  if (draft.mode !== 'rune' || draft.selectedRuneIdx === null) return { ok: false, reason: 'no_rune' };

  const offer = draft.runeOffers[draft.selectedRuneIdx];
  const card = getCard(state.playerDeck, cardUid);
  if (!offer || offer.picked || !card || !canSlapRune(card, offer.id)) return { ok: false, reason: 'invalid' };

  slapRuneOnCard(card, offer.id, rng);
  state.totalRunesSlapped += 1;
  offer.picked = true;
  draft.runePicked = true;
  draft.runePickedIdx = draft.selectedRuneIdx;
  draft.mode = null;
  draft.selectedRuneIdx = null;
  return { ok: true, rune: RUNES[offer.id], card };
}

export function isStartDraftComplete(state) {
  return Boolean(state && state.startDraft && state.startDraft.charmPicked && state.startDraft.runePicked);
}

export function finishStartDraft(state, rng = Math.random) {
  if (!state || state.phase !== 'start_draft' || !isStartDraftComplete(state)) {
    return { ok: false, reason: 'incomplete' };
  }
  state.startDraft = null;
  startStage(state, 1, rng);
  return { ok: true };
}

export function openReward(state, overkillBonus = false, rng = Math.random) {
  state.phase = 'reward';

  const baseChips = 15 + state.stage * 2;
  const hpBonus = state.playerHp * 2;
  const overkillChips = overkillBonus ? 6 : 0;
  const totalEarned = baseChips + hpBonus + overkillChips;
  state.chips += totalEarned;

  const runeOffers = buildRuneOffers(state.stage, rng);
  const charmOffers = rollCharmOffers(3, state.stage, state.charms, rng);

  state.shop = {
    overkillBonus,
    payout: { baseChips, hpBonus, overkillChips, totalEarned },
    charmOffers,
    runeOffers,
    // Keep runeChoices mirrored for seamless compatibility with older checks
    runeChoices: runeOffers.map((o) => o.id),
    rerollCost: SHOP_COSTS.rerollBase,
    trimCost: SHOP_COSTS.trim,
    trimDone: false,
    recolorCost: SHOP_COSTS.recolor,
    recolorDone: false,
    cloneCost: SHOP_COSTS.clone,
    canClone: state.stage >= 2,
    cloneDone: false,
    mode: null, // null | 'rune' | 'trim' | 'recolor' | 'clone'
    selectedRuneIdx: null,
    recolorSuit: 'heart',
  };
  state.reward = state.shop;
}

export function buyShopCharm(state, offerIdx) {
  const shop = state.shop;
  if (!shop || state.phase !== 'reward') return { ok: false, reason: 'no_shop' };
  const offer = shop.charmOffers[offerIdx];
  if (!offer || offer.sold) return { ok: false, reason: 'sold' };
  if (state.charms.length >= MAX_CHARMS) return { ok: false, reason: 'full' };
  if (state.chips < offer.price) return { ok: false, reason: 'poor' };

  state.chips -= offer.price;
  state.charms.push(offer.id);
  offer.sold = true;
  return { ok: true, charm: CHARMS[offer.id] };
}

export function sellOwnedCharm(state, charmId) {
  if (state.phase !== 'reward') return { ok: false };
  const idx = state.charms.indexOf(charmId);
  if (idx < 0) return { ok: false };
  const refund = Math.max(4, Math.floor((CHARMS[charmId]?.price || 12) / 2));
  state.charms.splice(idx, 1);
  state.chips += refund;
  return { ok: true, refund, charm: CHARMS[charmId] };
}

export function applyRewardRune(state, cardUid, rng = Math.random) {
  const shop = state.shop;
  if (!shop || shop.mode !== 'rune' || shop.selectedRuneIdx === null) return { ok: false };
  const offer = shop.runeOffers[shop.selectedRuneIdx];
  const card = getCard(state.playerDeck, cardUid);
  if (!offer || offer.sold || !card || !canSlapRune(card, offer.id)) return { ok: false };
  if (state.chips < offer.price) return { ok: false, reason: 'poor' };

  state.chips -= offer.price;
  slapRuneOnCard(card, offer.id, rng);
  state.totalRunesSlapped += 1;
  offer.sold = true;
  shop.mode = null;
  shop.selectedRuneIdx = null;
  return { ok: true, rune: RUNES[offer.id], card };
}

export function shopTrimCard(state, cardUid) {
  const shop = state.shop;
  if (!shop || shop.trimDone) return { ok: false };
  if (state.playerDeck.length <= MIN_DECK_SIZE) return { ok: false, reason: 'min_deck' };
  if (state.chips < shop.trimCost) return { ok: false, reason: 'poor' };
  const idx = state.playerDeck.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return { ok: false };

  state.chips -= shop.trimCost;
  const [removed] = state.playerDeck.splice(idx, 1);
  shop.trimDone = true;
  shop.mode = null;
  return { ok: true, removed };
}

export function shopRecolorCard(state, cardUid, newSuit) {
  const shop = state.shop;
  if (!shop || shop.recolorDone || !SUITS[newSuit]) return { ok: false };
  if (state.chips < shop.recolorCost) return { ok: false, reason: 'poor' };
  const card = getCard(state.playerDeck, cardUid);
  if (!card || card.suit === newSuit) return { ok: false };

  state.chips -= shop.recolorCost;
  card.suit = newSuit;
  shop.recolorDone = true;
  shop.mode = null;
  return { ok: true, card, suit: SUITS[newSuit] };
}

export function applyRewardClone(state, cardUid) {
  const shop = state.shop;
  if (!shop || !shop.canClone || shop.cloneDone) return { ok: false };
  if (state.chips < shop.cloneCost) return { ok: false, reason: 'poor' };
  const orig = getCard(state.playerDeck, cardUid);
  if (!orig) return { ok: false };

  state.chips -= shop.cloneCost;
  const copy = cloneCardData(orig);
  state.playerDeck.push(copy);
  shop.cloneDone = true;
  shop.mode = null;
  return { ok: true, copy };
}

export function rerollShop(state, rng = Math.random) {
  const shop = state.shop;
  if (!shop || state.phase !== 'reward') return { ok: false };
  if (state.chips < shop.rerollCost) return { ok: false, reason: 'poor' };

  state.chips -= shop.rerollCost;
  shop.rerollCost += SHOP_COSTS.rerollStep;
  shop.charmOffers = rollCharmOffers(3, state.stage, state.charms, rng);
  shop.runeOffers = buildRuneOffers(state.stage, rng);
  shop.runeChoices = shop.runeOffers.map((o) => o.id);
  shop.mode = null;
  shop.selectedRuneIdx = null;
  return { ok: true };
}

export function pokeRival(state) {
  const pool = state.rival.lines.poke;
  const entry = pool[state.pokeCount % pool.length];
  state.pokeCount += 1;
  state.rivalMood = entry.mood;
  state.rivalLine = entry.text;
  return entry;
}
