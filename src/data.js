// ============================================================================
// Ante Three — Clean, Natural Tabletop Roguelike Roster & Data
// 5 distinct girls · 12 linear-first runes · 6 tactical items · 6 stages + Endless
// ============================================================================

export const MAX_RUNES_PER_CARD = 3;
export const MAX_ITEMS = 2;
export const MAX_CHARMS = 4;
export const MIN_DECK_SIZE = 5;

export const SHOP_COSTS = {
  charm: { common: 12, rare: 16, legendary: 22 },
  rune:  { common: 7,  rare: 10, legendary: 14 },
  trim: 8,
  recolor: 6,
  clone: 12,
  rerollBase: 4,
  rerollStep: 2,
};

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: '简单',
    color: '#20b486',
    bg: '#e6f9f2',
    startCharmDraft: true,
    startRuneDraft: true,
    desc: '开局三选一挂件 + 三选一符文',
    shortDesc: '三选一挂件 + 三选一符文',
  },
  normal: {
    id: 'normal',
    name: '普通',
    color: '#f59f00',
    bg: '#fff4d6',
    startCharmDraft: false,
    startRuneDraft: true,
    desc: '开局三选一符文',
    shortDesc: '三选一符文',
  },
  hard: {
    id: 'hard',
    name: '困难',
    color: '#ef476f',
    bg: '#ffe5ec',
    startCharmDraft: false,
    startRuneDraft: false,
    desc: '无开局补给（原版挑战）',
    shortDesc: '无开局补给',
  },
};

export const DIFFICULTY_ORDER = ['easy', 'normal', 'hard'];

// ----------------------------------------------------------------------------
// 16 Build-Defining Desk Charms ("桌边挂件" — Balatro Jokers × StS Relics!)
// ----------------------------------------------------------------------------
export const CHARMS = {
  flush_ink: {
    id: 'flush_ink',
    name: '同花墨盒',
    rarity: 'common',
    price: 12,
    color: '#ef476f',
    bg: '#ffe5ec',
    desc: '打出同花时，每张牌额外 +10 点',
  },
  straight_gear: {
    id: 'straight_gear',
    name: '顺子发条',
    rarity: 'rare',
    price: 16,
    color: '#7c3aed',
    bg: '#ede9fe',
    desc: '打出连顺或等差时，1 号位额外触发 1 次',
  },
  pair_bell: {
    id: 'pair_bell',
    name: '对子铜铃',
    rarity: 'common',
    price: 12,
    color: '#ea580c',
    bg: '#ffedd5',
    desc: '打出对子或三条时，总倍率 +1.0×',
  },
  rainbow_prism: {
    id: 'rainbow_prism',
    name: '杂色棱镜',
    rarity: 'common',
    price: 12,
    color: '#0891b2',
    bg: '#cffafe',
    desc: '3 张牌花色全不同时，总倍率 +1.2×',
  },
  tiny_rebel: {
    id: 'tiny_rebel',
    name: '小牌逆袭',
    rarity: 'common',
    price: 12,
    color: '#20b486',
    bg: '#e6f9f2',
    desc: '每打出 1 张点数 ≤ 5 的牌，总倍率 +0.7×',
  },
  heavy_crown: {
    id: 'heavy_crown',
    name: '大牌重冠',
    rarity: 'common',
    price: 12,
    color: '#d97706',
    bg: '#fef3c7',
    desc: '每打出 1 张点数 ≥ 8 的牌，额外 +14 点',
  },
  thin_deck: {
    id: 'thin_deck',
    name: '精简牌盒',
    rarity: 'rare',
    price: 16,
    color: '#2563eb',
    bg: '#dbeafe',
    desc: '牌库每少于 8 张 1 张，总倍率 +0.6×',
  },
  odd_badge: {
    id: 'odd_badge',
    name: '奇数徽章',
    rarity: 'common',
    price: 12,
    color: '#0284c7',
    bg: '#e0f2fe',
    desc: '每打出 1 张奇数牌，额外 +10 点',
  },
  stamp_pad: {
    id: 'stamp_pad',
    name: '印泥盒',
    rarity: 'rare',
    price: 16,
    color: '#e11d48',
    bg: '#ffe4e6',
    desc: '本手每触发 1 枚符文，额外 +4 点',
  },
  chain_magnet: {
    id: 'chain_magnet',
    name: '连环磁铁',
    rarity: 'legendary',
    price: 22,
    color: '#be123c',
    bg: '#ffe4e6',
    desc: '本手触发满 5 次符文时，总倍率 ×1.35',
  },
  solo_star: {
    id: 'solo_star',
    name: '极简孤星',
    rarity: 'rare',
    price: 16,
    color: '#4f46e5',
    bg: '#e0e7ff',
    desc: '只打出 1~2 张牌时，总倍率 +1.8×',
  },
  eco_chip: {
    id: 'eco_chip',
    name: '老千筹码',
    rarity: 'rare',
    price: 16,
    color: '#f59f00',
    bg: '#fff4d6',
    desc: '每次让一手多赚 +6 筹码，下轮再 +0.5×',
  },
  trick_pocket: {
    id: 'trick_pocket',
    name: '道具腰包',
    rarity: 'common',
    price: 12,
    color: '#10b981',
    bg: '#d1fae5',
    desc: '本轮每用 1 件道具，总倍率 +0.8×',
  },
  spy_glass: {
    id: 'spy_glass',
    name: '透视镜片',
    rarity: 'rare',
    price: 16,
    color: '#3b82f6',
    bg: '#e7f1ff',
    desc: '每关首轮自动翻开 3 号底牌；用偷看底牌赚 +4 筹码',
  },
  last_stand: {
    id: 'last_stand',
    name: '破釜沉舟',
    rarity: 'legendary',
    price: 22,
    color: '#dc2626',
    bg: '#fee2e2',
    desc: '只剩 1 颗心时，出牌总倍率 ×1.5',
  },
  piggy_bank: {
    id: 'piggy_bank',
    name: '存钱罐',
    rarity: 'legendary',
    price: 22,
    color: '#b45309',
    bg: '#fef3c7',
    desc: '每存有 10 筹码，总倍率 +0.3×（上限 +2.4×）',
  },
};

export const CHARM_IDS = Object.keys(CHARMS);

export const SUITS = {
  heart:  { id: 'heart',  name: '红心', color: '#ef476f', dark: '#c02348', tint: '#fff0f3' },
  bolt:   { id: 'bolt',   name: '闪电', color: '#f59f00', dark: '#b36b00', tint: '#fff9e6' },
  star:   { id: 'star',   name: '星星', color: '#3b82f6', dark: '#1d5bbf', tint: '#eef5ff' },
  clover: { id: 'clover', name: '草花', color: '#20b486', dark: '#117a59', tint: '#eafaf4' },
};

export const SUIT_LIST = ['heart', 'bolt', 'star', 'clover'];

export const STARTER_CARDS = [
  { baseValue: 4, suit: 'heart' },
  { baseValue: 7, suit: 'heart' },
  { baseValue: 3, suit: 'bolt' },
  { baseValue: 6, suit: 'bolt' },
  { baseValue: 5, suit: 'star' },
  { baseValue: 8, suit: 'star' },
  { baseValue: 2, suit: 'clover' },
  { baseValue: 9, suit: 'clover' },
];

// ----------------------------------------------------------------------------
// 12 Balanced Runes (Linear-First Pts × Mult + Controlled ×1.5 Legendary)
// ----------------------------------------------------------------------------
export const RUNES = {
  plus5: {
    id: 'plus5',
    name: '涂改 +5',
    tag: '+5',
    rarity: 'common',
    instantRewrite: true,
    color: '#2563eb',
    bg: '#dbeafe',
    desc: '基础点数永久 +5，不占用符文位',
    shortDesc: '点数永久 +5（不占格）',
  },
  boom: {
    id: 'boom',
    name: '加点 +14',
    tag: '+14',
    rarity: 'common',
    color: '#d97706',
    bg: '#fef3c7',
    desc: '触发时直接追加 +14 点',
    shortDesc: '触发时 +14 点',
  },
  grow: {
    id: 'grow',
    name: '成长 +5',
    tag: '长+5',
    rarity: 'common',
    color: '#059669',
    bg: '#d1fae5',
    desc: '每次触发，该牌基础点数永久 +5',
    shortDesc: '触发永久 +5 点',
  },
  wild: {
    id: 'wild',
    name: '万能花色',
    tag: '万能',
    rarity: 'common',
    color: '#7c3aed',
    bg: '#ede9fe',
    desc: '视为全部 4 种花色，更容易凑同花',
    shortDesc: '视为任意花色',
  },
  add_mult: {
    id: 'add_mult',
    name: '红章 +0.8倍',
    tag: '+0.8×',
    rarity: 'common',
    color: '#ef476f',
    bg: '#ffe0e8',
    desc: '触发时，总倍率 +0.8×',
    shortDesc: '总倍率 +0.8×',
  },
  synergy: {
    id: 'synergy',
    name: '连携 +10',
    tag: '连携+10',
    rarity: 'common',
    color: '#0284c7',
    bg: '#e0f2fe',
    desc: '本手每有 1 张带符文的牌，额外 +10 点',
    shortDesc: '每张符文牌 +10 点',
  },
  encore: {
    id: 'encore',
    name: '再来一次',
    tag: '再响',
    rarity: 'rare',
    color: '#7c3aed',
    bg: '#ede9fe',
    desc: '这张牌连同身上的符文额外触发 1 次',
    shortDesc: '本牌再触发 1 次',
  },
  chain: {
    id: 'chain',
    name: '传递右侧',
    tag: '→右',
    rarity: 'rare',
    color: '#ea580c',
    bg: '#ffedd5',
    desc: '让右边相邻的牌额外再触发 1 次',
    shortDesc: '右侧牌多触发 1 次',
  },
  finisher: {
    id: 'finisher',
    name: '压轴 +1.5倍',
    tag: '尾+1.5×',
    rarity: 'rare',
    color: '#dc2626',
    bg: '#fee2e2',
    desc: '摆在 3 号位（最右）时，总倍率 +1.5×',
    shortDesc: '放 3 号位 +1.5×',
  },
  lucky: {
    id: 'lucky',
    name: '掷币 +2.4倍',
    tag: '赌+2.4×',
    rarity: 'rare',
    color: '#16a34a',
    bg: '#dcfce7',
    desc: '50% 概率总倍率 +2.4×；没中则保底 +14 点',
    shortDesc: '50% +2.4× / 保底 +14 点',
  },
  mirror: {
    id: 'mirror',
    name: '复制左侧',
    tag: '←复',
    rarity: 'legendary',
    color: '#0891b2',
    bg: '#cffafe',
    desc: '复制并触发左边那张牌的全部符文',
    shortDesc: '复制左侧全部符文',
  },
  x_mult: {
    id: 'x_mult',
    name: '王牌 ×1.5',
    tag: '×1.5',
    rarity: 'legendary',
    color: '#be123c',
    bg: '#ffe4e6',
    desc: '稀有乘算：将当前总倍率直接 ×1.5',
    shortDesc: '总倍率 ×1.5',
  },
};

export const RUNE_IDS = Object.keys(RUNES);

// ----------------------------------------------------------------------------
// 6 Tactical Clash Items
// ----------------------------------------------------------------------------
export const ITEMS = {
  peek: {
    id: 'peek',
    name: '偷看底牌',
    needsTarget: 'instant',
    shortFormula: '看 3 号牌',
    color: '#3b82f6',
    bg: '#e7f1ff',
    desc: '提前翻开对手盖着的 3 号底牌',
  },
  seal: {
    id: 'seal',
    name: '封印符文',
    needsTarget: 'rival_card',
    shortFormula: '封掉符文',
    color: '#8b5cf6',
    bg: '#efe8ff',
    desc: '选对手 1 张牌，本轮封掉它的全部符文',
  },
  copy_rune: {
    id: 'copy_rune',
    name: '借用符文',
    needsTarget: 'rival_card',
    shortFormula: '借给 3 号位',
    color: '#10b981',
    bg: '#e3faef',
    desc: '选对手 1 张明牌，借用它的符文给你的 3 号位',
  },
  double_stake: {
    id: 'double_stake',
    name: '加倍赌注',
    needsTarget: 'instant',
    shortFormula: '本轮扣 2 心',
    color: '#ef476f',
    bg: '#ffe3ea',
    desc: '加倍本轮赌注，赢家直接扣对方 2 颗心',
  },
  jam_swap: {
    id: 'jam_swap',
    name: '对调站位',
    needsTarget: 'instant',
    shortFormula: '换 1/3 位',
    color: '#f59f00',
    bg: '#fff4d6',
    desc: '对调对手 1 号位与 3 号位，打乱触发顺序',
  },
  overclock: {
    id: 'overclock',
    name: '三号双响',
    needsTarget: 'instant',
    shortFormula: '3 号再触发',
    color: '#ec4899',
    bg: '#ffe3f1',
    desc: '本轮你摆在 3 号位的牌额外再触发 1 次',
  },
};

export const ITEM_IDS = Object.keys(ITEMS);

// ----------------------------------------------------------------------------
// 5 Distinct Girls — Natural, Witty Tabletop Personalities
// ----------------------------------------------------------------------------
export const RIVALS = {
  momo: {
    id: 'momo',
    name: '阿桃',
    epithet: '小恶魔',
    accent: '#ef476f',
    haloBg: '#ffe5ec',
    animClass: 'anim-momo',
    traitName: '暗牌加料',
    traitDesc: '只剩 1 颗心时，偷偷往 3 号底牌加贴一枚 +0.8× 符文（终局关改为 ×1.5）',
    sprites: {
      idle: 'assets/momo_idle.png',
      smug: 'assets/momo_smug.png',
      panic: 'assets/momo_panic.png',
      blush: 'assets/momo_blush.png',
      victory: 'assets/momo_victory.png',
    },
    lines: {
      poke: [
        { mood: 'blush', text: '别戳了，快摆你的三张牌。' },
        { mood: 'blush', text: '角别乱碰，等下拼点我可不让着你。' },
        { mood: 'smug', text: '盯我脸没用，三号底牌藏得好好的。' },
        { mood: 'panic', text: '再戳就把手里的符文全贴满咯。' },
      ],
      reroll: [{ mood: 'smug', text: '手牌不顺？换吧，我等你。' }],
      slapRune: [{ mood: 'blush', text: '贴得挺顺手嘛，来比点数吧。' }],
      traitTrigger: [
        { mood: 'panic', text: '行，逼我认真了。三号底牌偷偷加贴了一枚符文。' },
      ],
      items: {
        peek: { mood: 'blush', text: '喂，不准偷掀我三号牌。' },
        seal: { mood: 'panic', text: '行啊，居然把我符文封了。' },
        copy_rune: { mood: 'panic', text: '现学现卖，连符文都顺走？' },
        double_stake: { mood: 'smug', text: '加倍？正好，省得磨蹭。' },
        jam_swap: { mood: 'panic', text: '别乱动我摆好的顺序啊。' },
        overclock: { mood: 'blush', text: '三号双响……你最右边藏了什么？' },
      },
      clashWin: [
        { mood: 'blush', text: '啧，真让你压过去了。' },
        { mood: 'panic', text: '这分怎么涨这么快，下轮抢回来。' },
      ],
      clashOverkill: [
        { mood: 'panic', text: '差出一倍直接两颗心，下手真重。' },
      ],
      clashLose: [
        { mood: 'smug', text: '这手算我拿下了，扣你一颗心。' },
        { mood: 'smug', text: '三号底牌，好用吧？' },
      ],
      clashTie: [{ mood: 'idle', text: '一分不差打平了，再来一轮。' }],
      eco: [
        { mood: 'blush', text: '这就撤了？……等下，你顺手攒的倍率是怎么回事。' },
        { mood: 'panic', text: '耗掉我一手好牌就跑路蓄力，挺狡猾嘛。' },
      ],
      stageWin: [{ mood: 'blush', text: '行，这关算你赢。后面还有四个难缠的。' }],
      stageLose: [{ mood: 'victory', text: '这局我赢咯，再来一把？' }],
      allClear: [{ mood: 'victory', text: '六关全打穿了，这张牌桌算你赢。' }],
    },
  },

  yuu: {
    id: 'yuu',
    name: '小幽',
    epithet: '贪睡幽灵',
    accent: '#3b82f6',
    haloBg: '#e7f1ff',
    animClass: 'anim-yuu',
    traitName: '犯困枕头',
    traitDesc: '每轮让你的 1 张手牌犯困（点数 -4），换掉这张牌即可解除',
    sprites: {
      idle: 'assets/yuu_idle.png',
      smug: 'assets/yuu_smug.png',
      panic: 'assets/yuu_panic.png',
      blush: 'assets/yuu_blush.png',
      victory: 'assets/yuu_victory.png',
    },
    lines: {
      poke: [
        { mood: 'blush', text: '唔……别戳了，好困。' },
        { mood: 'panic', text: '突然戳一下，会吓到人的。' },
        { mood: 'idle', text: '快出牌吧，打完我想回去睡了。' },
      ],
      reroll: [{ mood: 'blush', text: '把枕头洗掉了啊……真可惜。' }],
      slapRune: [{ mood: 'idle', text: '贴得好认真，我看着都困了。' }],
      traitTrigger: [
        { mood: 'smug', text: '往你手牌里塞了个枕头，那张会犯困 -4 点。' },
      ],
      items: {
        peek: { mood: 'idle', text: '想看就看吧，反正我也快忘了。' },
        seal: { mood: 'panic', text: '别封符文嘛，打太久没法午睡了。' },
        copy_rune: { mood: 'blush', text: '借走用一轮吗……记得还。' },
        double_stake: { mood: 'idle', text: '加倍挺好的，能早点打完。' },
        jam_swap: { mood: 'panic', text: '欸，我的牌怎么自己换位置了……' },
        overclock: { mood: 'blush', text: '三号位双响，听着好吵。' },
      },
      clashWin: [
        { mood: 'blush', text: '唔，扣心了，清醒了一点。' },
        { mood: 'panic', text: '下手轻点嘛……' },
      ],
      clashOverkill: [
        { mood: 'panic', text: '一下两颗心，彻底被吵醒了。' },
      ],
      clashLose: [
        { mood: 'smug', text: '好像是我点数大一点。' },
        { mood: 'smug', text: '慢慢叠起来，其实挺高的。' },
      ],
      clashTie: [{ mood: 'idle', text: '平局啊……那我先眯一秒。' }],
      eco: [
        { mood: 'idle', text: '让给我了吗……可你下轮气势有点吓人。' },
        { mood: 'blush', text: '虽然拿了颗心，但我刚才那手好牌白出了。' },
      ],
      stageWin: [{ mood: 'blush', text: '输了啊……正好回被窝睡觉。下一位是柠柠。' }],
      stageLose: [{ mood: 'victory', text: '居然赢了，要不要歇会儿再来？' }],
    },
  },

  nini: {
    id: 'nini',
    name: '柠柠',
    epithet: '急性子猫耳',
    accent: '#f59f00',
    haloBg: '#fff4d6',
    animClass: 'anim-nini',
    traitName: '主动加倍',
    traitDesc: '从第 2 轮起自动加倍赌注，本轮胜者扣对方 2 颗心',
    sprites: {
      idle: 'assets/nini_idle.png',
      smug: 'assets/nini_smug.png',
      panic: 'assets/nini_panic.png',
      blush: 'assets/nini_blush.png',
      victory: 'assets/nini_victory.png',
    },
    lines: {
      poke: [
        { mood: 'smug', text: '耳朵别乱碰。' },
        { mood: 'panic', text: '别戳创可贴那边啊。' },
        { mood: 'idle', text: '这关凑出同花、顺子或三条额外 +1.0 倍。' },
      ],
      reroll: [{ mood: 'smug', text: '随便换，换完快比。' }],
      slapRune: [{ mood: 'idle', text: '贴新符文了？放马过来。' }],
      traitTrigger: [
        { mood: 'smug', text: '磨磨蹭蹭没意思，这轮我直接加倍——输了扣两心。' },
      ],
      items: {
        peek: { mood: 'panic', text: '偷看算什么，有本事直接拼。' },
        seal: { mood: 'panic', text: '拿封条阴人，算你狠。' },
        copy_rune: { mood: 'panic', text: '连我的符文也借，学得挺快。' },
        double_stake: { mood: 'victory', text: '加倍？求之不得，来吧。' },
        jam_swap: { mood: 'panic', text: '喂，把我排好的顺序全打乱了。' },
        overclock: { mood: 'smug', text: '三号双响而已，谁赢还不一定。' },
      },
      clashWin: [
        { mood: 'panic', text: '啧，刚才摆错位置了。' },
        { mood: 'blush', text: '下轮一定压回来。' },
      ],
      clashOverkill: [
        { mood: 'panic', text: '一次扣两心？太不客气了吧。' },
      ],
      clashLose: [
        { mood: 'smug', text: '这手连动帅吧？' },
        { mood: 'victory', text: '速度跟不上咯。' },
      ],
      clashTie: [{ mood: 'idle', text: '居然打平了，再来。' }],
      eco: [
        { mood: 'panic', text: '这就躲开加倍了？算你会算账。' },
        { mood: 'blush', text: '白耗掉我一手好牌，下轮别跑。' },
      ],
      stageWin: [{ mood: 'blush', text: '行吧，算我输。前面梅露可比我狡猾多了。' }],
      stageLose: [{ mood: 'victory', text: '这局我拿下了，不服马上再来。' }],
    },
  },

  meru: {
    id: 'meru',
    name: '梅露',
    epithet: '炼金术士',
    accent: '#20b486',
    haloBg: '#e6f9f2',
    animClass: 'anim-meru',
    traitName: '变色药水',
    traitDesc: '每轮给你的 1 张手牌临时改花色，并额外 +12 点',
    sprites: {
      idle: 'assets/meru_idle.png',
      smug: 'assets/meru_smug.png',
      panic: 'assets/meru_panic.png',
      blush: 'assets/meru_blush.png',
      victory: 'assets/meru_victory.png',
    },
    lines: {
      poke: [
        { mood: 'idle', text: '帽子别碰，会挡视线。' },
        { mood: 'panic', text: '眼镜差点歪了，别偷袭。' },
        { mood: 'idle', text: '这关每触发一枚符文额外 +5 点，算清楚再出。' },
      ],
      reroll: [{ mood: 'idle', text: '把变色的那张洗走了？挺果断。' }],
      slapRune: [{ mood: 'idle', text: '有意思的搭配，我记一下。' }],
      traitTrigger: [
        { mood: 'smug', text: '滴了点变色药水——花色变了，不过多送你 12 点。' },
      ],
      items: {
        peek: { mood: 'idle', text: '看吧，看懂了也未必算得过。' },
        seal: { mood: 'panic', text: '直接封掉核心符文，眼光挺准。' },
        copy_rune: { mood: 'panic', text: '拿我的配方来打我，有意思。' },
        double_stake: { mood: 'smug', text: '赌注翻倍？期望值不错，接了。' },
        jam_swap: { mood: 'panic', text: '顺序全对调了……这下麻烦了。' },
        overclock: { mood: 'idle', text: '三号双响，让我看看能叠多高。' },
      },
      clashWin: [
        { mood: 'panic', text: '咦，结果比算出来的高不少。' },
        { mood: 'panic', text: '失算了，下轮重来。' },
      ],
      clashOverkill: [
        { mood: 'panic', text: '差出一倍？这组牌有点超纲。' },
      ],
      clashLose: [
        { mood: 'smug', text: '都在计算之内。' },
        { mood: 'smug', text: '同花加共振，挺稳的吧。' },
      ],
      clashTie: [{ mood: 'idle', text: '分毫不差？再来一轮。' }],
      eco: [
        { mood: 'idle', text: '果断止损，顺便废掉我一手好牌。' },
        { mood: 'panic', text: '下轮你倍率涨上来了，得小心点。' },
      ],
      stageWin: [{ mood: 'blush', text: '确实算不过你。后面莉莉丝残血会吸血，别拖太久。' }],
      stageLose: [{ mood: 'victory', text: '这局公式占优，随时可以再来。' }],
    },
  },

  riri: {
    id: 'riri',
    name: '莉莉丝',
    epithet: '吸血鬼',
    accent: '#8b5cf6',
    haloBg: '#efe8ff',
    animClass: 'anim-riri',
    traitName: '残血吸血',
    traitDesc: '未满血时，每赢下一轮都会吸回 1 颗心',
    sprites: {
      idle: 'assets/riri_idle.png',
      smug: 'assets/riri_smug.png',
      panic: 'assets/riri_panic.png',
      blush: 'assets/riri_blush.png',
      victory: 'assets/riri_victory.png',
    },
    lines: {
      poke: [
        { mood: 'idle', text: '盯着我看也没用，底牌不会给你看的。' },
        { mood: 'panic', text: '发卡别乱碰。' },
        { mood: 'idle', text: '三号牌当然要留到最后揭晓。' },
      ],
      reroll: [{ mood: 'idle', text: '急着换牌？我可以等一会儿。' }],
      slapRune: [{ mood: 'idle', text: '临时加贴符文，能赶上吗？' }],
      traitTrigger: [
        { mood: 'smug', text: '受伤了呢。这轮只要我赢，顺便吸回一颗心。' },
      ],
      items: {
        peek: { mood: 'panic', text: '随便掀别人的底牌，很没礼貌。' },
        seal: { mood: 'panic', text: '居然把我的压轴符文封住了……' },
        copy_rune: { mood: 'panic', text: '偷学别人的符文，真是狡猾。' },
        double_stake: { mood: 'smug', text: '赌注翻倍？正好一局解决。' },
        jam_swap: { mood: 'panic', text: '别乱动我排好的顺序。' },
        overclock: { mood: 'panic', text: '三号双响……哼，我才不虚。' },
      },
      clashWin: [
        { mood: 'panic', text: '……这次是你运气好。' },
        { mood: 'panic', text: '别得意，下轮还回去。' },
      ],
      clashOverkill: [
        { mood: 'panic', text: '一口气打掉两颗心，太失礼了。' },
      ],
      clashLose: [
        { mood: 'smug', text: '三号压轴牌，还满意吗？' },
        { mood: 'smug', text: '这轮我收下了。' },
      ],
      clashLoseDrain: [
        { mood: 'smug', text: '承让，顺便借你一颗心回回血。' },
      ],
      clashTie: [{ mood: 'idle', text: '打平了啊，姑且算你不错。' }],
      eco: [
        { mood: 'panic', text: '主动退让，连吸血的机会都不给……算你聪明。' },
        { mood: 'idle', text: '避开锋芒了吗，下轮不会这么轻松。' },
      ],
      stageWin: [{ mood: 'panic', text: '勉强承认你有点本事。不过终局的阿桃没这么好赢。' }],
      stageLose: [{ mood: 'victory', text: '还是我赢了，不服的话再来一局。' }],
    },
  },
};

export const RIVAL_ORDER = ['momo', 'yuu', 'nini', 'meru', 'riri'];

// ----------------------------------------------------------------------------
// 6 Escalating Stages + Endless Mode
// ----------------------------------------------------------------------------
export const STAGES = [
  {
    stage: 1,
    rivalId: 'momo',
    title: '第 1 关 · 阿桃',
    hp: 2,
    playerHp: 3,
    rivalHp: 2,
    rerolls: 2,
    startItems: 1,
    itemPool: ['peek', 'overclock', 'double_stake'],
    gimmickId: 'none',
    gimmickName: '标准规则',
    gimmickFormula: '',
    gimmickDesc: '',
    introLine: '坐下吧，第一关是我。先挑三张牌摆上去试试手感。',
    rivalDeckSpec: [
      { baseValue: 4, suit: 'heart', runes: [] },
      { baseValue: 7, suit: 'heart', runes: ['add_mult'] },
      { baseValue: 3, suit: 'bolt', runes: [] },
      { baseValue: 6, suit: 'bolt', runes: ['boom'] },
      { baseValue: 5, suit: 'star', runes: [] },
      { baseValue: 8, suit: 'star', runes: [] },
      { baseValue: 2, suit: 'clover', runes: [] },
      { baseValue: 9, suit: 'clover', runes: [] },
    ],
  },
  {
    stage: 2,
    rivalId: 'yuu',
    title: '第 2 关 · 小幽',
    hp: 3,
    playerHp: 4,
    rivalHp: 3,
    rerolls: 2,
    startItems: 1,
    itemPool: ['peek', 'seal', 'jam_swap', 'overclock', 'double_stake'],
    gimmickId: 'slot1_plus10',
    gimmickName: '头牌加成',
    gimmickFormula: '1 号位 +10 点',
    gimmickDesc: '双方摆在 1 号位的牌额外 +10 点',
    introLine: '唔……第二关是我。1 号位会多加 10 点，小心别被枕头弄困了。',
    rivalDeckSpec: [
      { baseValue: 6, suit: 'star', runes: ['grow'] },
      { baseValue: 8, suit: 'star', runes: ['boom', 'add_mult'] },
      { baseValue: 7, suit: 'heart', runes: ['boom'] },
      { baseValue: 9, suit: 'heart', runes: ['grow'] },
      { baseValue: 5, suit: 'bolt', runes: ['add_mult'] },
      { baseValue: 7, suit: 'bolt', runes: [] },
      { baseValue: 6, suit: 'clover', runes: ['synergy'] },
      { baseValue: 9, suit: 'clover', runes: ['plus5_applied'] },
    ],
  },
  {
    stage: 3,
    rivalId: 'nini',
    title: '第 3 关 · 柠柠',
    hp: 3,
    playerHp: 4,
    rivalHp: 3,
    rerolls: 2,
    startItems: 2,
    itemPool: ITEM_IDS,
    gimmickId: 'big_combo_bonus',
    gimmickName: '大牌加成',
    gimmickFormula: '大牌型 +1.0×',
    gimmickDesc: '打出同花、三条、连顺、等差或对称时，总倍率 +1.0×',
    introLine: '第三关到我了！凑大牌型多加 1.0 倍，第 2 轮起我会直接加倍。',
    rivalDeckSpec: [
      { baseValue: 7, suit: 'bolt', runes: ['chain'] },
      { baseValue: 8, suit: 'bolt', runes: ['encore', 'add_mult'] },
      { baseValue: 9, suit: 'bolt', runes: ['boom', 'synergy'] },
      { baseValue: 6, suit: 'heart', runes: ['chain'] },
      { baseValue: 7, suit: 'heart', runes: ['add_mult'] },
      { baseValue: 8, suit: 'star', runes: ['encore'] },
      { baseValue: 9, suit: 'star', runes: ['finisher'] },
      { baseValue: 7, suit: 'clover', runes: ['wild', 'boom'] },
    ],
  },
  {
    stage: 4,
    rivalId: 'meru',
    title: '第 4 关 · 梅露',
    hp: 4,
    rerolls: 2,
    startItems: 2,
    itemPool: ITEM_IDS,
    gimmickId: 'rune_resonance',
    gimmickName: '符文共振',
    gimmickFormula: '每符文 +5 点',
    gimmickDesc: '每触发 1 枚符文，额外 +5 点',
    introLine: '第四关梅露。这局每触发一枚符文多加 5 点，顺便试试变色药水。',
    rivalDeckSpec: [
      { baseValue: 9, suit: 'clover', runes: ['wild', 'synergy', 'add_mult'] },
      { baseValue: 10, suit: 'clover', runes: ['encore', 'boom'] },
      { baseValue: 8, suit: 'clover', runes: ['chain', 'synergy'] },
      { baseValue: 9, suit: 'star', runes: ['add_mult', 'boom'] },
      { baseValue: 11, suit: 'star', runes: ['finisher', 'synergy'] },
      { baseValue: 8, suit: 'heart', runes: ['wild', 'add_mult'] },
      { baseValue: 10, suit: 'heart', runes: ['encore', 'grow'] },
      { baseValue: 9, suit: 'bolt', runes: ['lucky', 'boom'] },
    ],
  },
  {
    stage: 5,
    rivalId: 'riri',
    title: '第 5 关 · 莉莉丝',
    hp: 4,
    playerHp: 5,
    rivalHp: 4,
    rerolls: 3,
    startItems: 2,
    itemPool: ITEM_IDS,
    gimmickId: 'slot3_plus16',
    gimmickName: '压轴加成',
    gimmickFormula: '3 号位 +16 点',
    gimmickDesc: '双方摆在 3 号位的牌额外 +16 点',
    introLine: '能走到第五关还算不错。记得，打伤我之后，我赢一轮会吸回一颗心。',
    rivalDeckSpec: [
      { baseValue: 10, suit: 'heart', runes: ['chain', 'synergy'] },
      { baseValue: 11, suit: 'heart', runes: ['add_mult', 'boom'] },
      { baseValue: 12, suit: 'heart', runes: ['finisher', 'x_mult'] },
      { baseValue: 9, suit: 'star', runes: ['chain', 'add_mult'] },
      { baseValue: 11, suit: 'star', runes: ['add_mult', 'synergy'] },
      { baseValue: 12, suit: 'star', runes: ['finisher', 'boom'] },
      { baseValue: 10, suit: 'clover', runes: ['wild', 'encore'] },
      { baseValue: 11, suit: 'bolt', runes: ['mirror', 'add_mult'] },
    ],
  },
  {
    stage: 6,
    rivalId: 'momo',
    title: '终局 · 全力阿桃',
    hp: 5,
    rerolls: 3,
    startItems: 2,
    itemPool: ITEM_IDS,
    gimmickId: 'slot3_overclock',
    gimmickName: '三号双响',
    gimmickFormula: '3 号位双响',
    gimmickDesc: '双方 3 号位自动额外触发 1 次',
    introLine: '四个人都赢过了？最后一关由我来收尾，双方三号位自动双响。',
    rivalDeckSpec: [
      { baseValue: 12, suit: 'heart', runes: ['chain', 'synergy', 'add_mult'] },
      { baseValue: 13, suit: 'heart', runes: ['encore', 'add_mult', 'boom'] },
      { baseValue: 14, suit: 'heart', runes: ['mirror', 'finisher'] },
      { baseValue: 12, suit: 'star', runes: ['wild', 'chain', 'boom'] },
      { baseValue: 13, suit: 'star', runes: ['encore', 'add_mult'] },
      { baseValue: 14, suit: 'star', runes: ['finisher', 'x_mult'] },
      { baseValue: 11, suit: 'bolt', runes: ['wild', 'synergy', 'add_mult'] },
      { baseValue: 13, suit: 'clover', runes: ['lucky', 'encore', 'boom'] },
    ],
  },
];

const ENDLESS_RIVALS = ['yuu', 'nini', 'meru', 'riri', 'momo'];
const ENDLESS_GIMMICKS = [
  { gimmickId: 'slot1_plus10', gimmickName: '头牌加成', gimmickFormula: '1 号位 +10 点', gimmickDesc: '双方摆在 1 号位的牌额外 +10 点' },
  { gimmickId: 'big_combo_bonus', gimmickName: '大牌加成', gimmickFormula: '大牌型 +1.0×', gimmickDesc: '打出同花、三条、连顺、等差或对称时，总倍率 +1.0×' },
  { gimmickId: 'rune_resonance', gimmickName: '符文共振', gimmickFormula: '每符文 +5 点', gimmickDesc: '每触发 1 枚符文，额外 +5 点' },
  { gimmickId: 'slot3_overclock', gimmickName: '三号双响', gimmickFormula: '3 号位双响', gimmickDesc: '双方 3 号位自动额外触发 1 次' },
];

export function getStageConfig(stageNum) {
  if (stageNum <= STAGES.length) return STAGES[stageNum - 1];
  const extra = stageNum - STAGES.length;
  const rivalId = ENDLESS_RIVALS[(extra - 1) % ENDLESS_RIVALS.length];
  const rival = RIVALS[rivalId];
  const gim = ENDLESS_GIMMICKS[(extra - 1) % ENDLESS_GIMMICKS.length];
  const boost = extra * 4;
  return {
    stage: stageNum,
    rivalId,
    title: `无尽第 ${stageNum} 关 · ${rival.name}`,
    hp: 5,
    rerolls: 3,
    startItems: 2,
    itemPool: ITEM_IDS,
    ...gim,
    introLine: `无尽第 ${stageNum} 关，${rival.name}带着强化卡组回来了。`,
    rivalDeckSpec: STAGES[5].rivalDeckSpec.map((c) => ({
      ...c,
      baseValue: c.baseValue + boost,
      runes: c.runes.slice(),
    })),
  };
}
