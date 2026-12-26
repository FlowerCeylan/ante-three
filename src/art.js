// ============================================================================
// Ante Three — Minimalist Flat-Color Digital Ink SVGs
// Matches Momo's exact #1f1a1c charcoal ink & matte flat palette!
// ============================================================================

const INK = '#1f1a1c';

export function renderHeartSvg(filled = true, size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 31 C9.5 24.5 4.5 18.8 4.5 12.8 C4.5 8.4 8 5 12.2 5 C14.8 5 16.9 6.5 18 8.7 C19.1 6.5 21.2 5 23.8 5 C28 5 31.5 8.4 31.5 12.8 C31.5 18.8 26.5 24.5 18 31 Z"
      fill="${filled ? '#ef476f' : '#ede7df'}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
  </svg>`;
}

export function renderCardBackSvg(size = 48, rivalId = 'momo') {
  const s = `width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"`;
  switch (rivalId) {
    case 'yuu':
      return `<svg ${s}>
        <path d="M18 48 V28 C18 18 24 12 32 12 C40 12 46 18 46 28 V48 L40 43 L35 48 L32 44 L29 48 L24 43 Z"
          fill="#60a5fa" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="27" cy="27" r="2.6" fill="${INK}"/>
        <circle cx="37" cy="27" r="2.6" fill="${INK}"/>
        <path d="M30 33 Q32 35.5 34 33" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;
    case 'nini':
      return `<svg ${s}>
        <path d="M15 24 L18 11 L27 18 H37 L46 11 L49 24 C51 35 44 48 32 48 C20 48 13 35 15 24 Z"
          fill="#ffd166" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M34 22 L25 33 H32 L30 43 L40 31 H33 Z" fill="#ef476f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>`;
    case 'meru':
      return `<svg ${s}>
        <path d="M26 12 H38 V20 L48 40 C50 45 47 50 41 50 H23 C17 50 14 45 16 40 L26 20 Z"
          fill="#34d399" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M22 12 H42" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="28" cy="39" r="3" fill="#fffdf9"/>
        <circle cx="37" cy="34" r="2.2" fill="#fffdf9"/>
      </svg>`;
    case 'riri':
      return `<svg ${s}>
        <path d="M10 26 C15 20 21 21 25 26 L32 16 L39 26 C43 21 49 20 54 26 C50 36 43 44 32 50 C21 44 14 36 10 26 Z"
          fill="#a78bfa" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M24 27 L27 18 L32 23 L37 18 L40 27 Z" fill="#ffd166" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>`;
    case 'momo':
    default:
      return `<svg ${s}>
        <path d="M32 52 C20 43 13 35 13 26 C13 19 18 14 24 14 C27.8 14 30.6 16.2 32 19 C33.4 16.2 36.2 14 40 14 C46 14 51 19 51 26 C51 35 44 43 32 52 Z"
          fill="#ef476f" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M21 15 L17 7 L25 12" fill="${INK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M43 15 L47 7 L39 12" fill="${INK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>`;
  }
}

// ----------------------------------------------------------------------------
// 4 Minimalist Flat Suit Icons
// ----------------------------------------------------------------------------
export function renderSuitSvg(suitId, size = 28) {
  const s = `width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"`;
  switch (suitId) {
    case 'heart':
      return `<svg ${s}>
        <path d="M22 38 C11 30 6 23 6 15.5 C6 10 10.3 6 15.2 6 C18.4 6 20.8 7.8 22 10.2 C23.2 7.8 25.6 6 28.8 6 C33.7 6 38 10 38 15.5 C38 23 33 30 22 38 Z"
          fill="#ef476f" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      </svg>`;
    case 'bolt':
      return `<svg ${s}>
        <path d="M25 4 L9 24 H20.5 L18 40 L35 19.5 H23.5 L25 4 Z"
          fill="#ffd166" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      </svg>`;
    case 'star':
      return `<svg ${s}>
        <path d="M22 5 L27 15.5 L38.5 17 L30 25 L32 36.5 L22 31 L12 36.5 L14 25 L5.5 17 L17 15.5 Z"
          fill="#60a5fa" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      </svg>`;
    case 'clover':
    default:
      return `<svg ${s}>
        <circle cx="22" cy="14" r="7.5" fill="#34d399" stroke="${INK}" stroke-width="3"/>
        <circle cx="14" cy="24" r="7.5" fill="#34d399" stroke="${INK}" stroke-width="3"/>
        <circle cx="30" cy="24" r="7.5" fill="#34d399" stroke="${INK}" stroke-width="3"/>
        <path d="M22 28 V39" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`;
  }
}

// ----------------------------------------------------------------------------
// 12 Crisp Minimalist Flat Rune Emblems
// ----------------------------------------------------------------------------
export function renderRuneIconSvg(runeId, size = 28) {
  const s = `width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"`;
  switch (runeId) {
    case 'plus5':
      return `<svg ${s}>
        <rect x="5" y="10" width="34" height="24" rx="7" fill="#60a5fa" stroke="${INK}" stroke-width="3"/>
        <text x="22" y="27.5" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="900" font-size="16">+5</text>
      </svg>`;
    case 'add_mult':
      return `<svg ${s}>
        <circle cx="22" cy="22" r="16" fill="#ef476f" stroke="${INK}" stroke-width="3"/>
        <text x="22" y="26.5" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5">+0.8</text>
      </svg>`;
    case 'x_mult':
      return `<svg ${s}>
        <path d="M9 13 L5 4 L16 9 L22 5 L28 9 L39 4 L35 13 C39 19 39 30 31 36 C25 40 19 40 13 36 C5 30 5 19 9 13 Z"
          fill="#be123c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <text x="22" y="28.5" text-anchor="middle" fill="#ffd166" font-family="system-ui, sans-serif" font-weight="900" font-size="12.5">×1.5</text>
      </svg>`;
    case 'boom':
      return `<svg ${s}>
        <path d="M22 4 L27 13 L38 10 L32 20 L40 28 L29 29 L31 39 L22 33 L13 39 L15 29 L4 28 L12 20 L6 10 L17 13 Z"
          fill="#ffd166" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
        <text x="22" y="26.5" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif" font-weight="900" font-size="12">+14</text>
      </svg>`;
    case 'synergy':
      return `<svg ${s}>
        <circle cx="15" cy="22" r="9.5" fill="#38bdf8" stroke="${INK}" stroke-width="3"/>
        <circle cx="29" cy="22" r="9.5" fill="#7dd3fc" stroke="${INK}" stroke-width="3"/>
        <path d="M19 22 H25 M22 19 V25" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    case 'grow':
      return `<svg ${s}>
        <circle cx="22" cy="23" r="15" fill="#34d399" stroke="${INK}" stroke-width="3"/>
        <path d="M22 31 V14 M15 20 L22 13 L29 20" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'wild':
      return `<svg ${s}>
        <circle cx="22" cy="22" r="16" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
        <path d="M22 6 A16 16 0 0 1 38 22 L22 22 Z" fill="#ef476f"/>
        <path d="M38 22 A16 16 0 0 1 22 38 L22 22 Z" fill="#ffd166"/>
        <path d="M22 38 A16 16 0 0 1 6 22 L22 22 Z" fill="#60a5fa"/>
        <path d="M6 22 A16 16 0 0 1 22 6 L22 22 Z" fill="#34d399"/>
        <circle cx="22" cy="22" r="16" stroke="${INK}" stroke-width="3"/>
      </svg>`;
    case 'encore':
      return `<svg ${s}>
        <circle cx="22" cy="22" r="16" fill="#a78bfa" stroke="${INK}" stroke-width="3"/>
        <path d="M30 22 A8 8 0 1 1 25.5 14.8" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M24 9.5 L31.5 14.5 L23.5 18 Z" fill="#ffd166" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
    case 'chain':
      return `<svg ${s}>
        <rect x="4" y="10" width="36" height="24" rx="12" fill="#fb923c" stroke="${INK}" stroke-width="3"/>
        <path d="M12 22 H30 M23 15 L31 22 L23 29" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'finisher':
      return `<svg ${s}>
        <path d="M22 5 C29 12 35 18 35 27 C35 34.5 29.5 39 22 39 C14.5 39 9 34.5 9 27 C9 20 13 15 16 12 C16 17 19 18 20 15 C20.5 11 21 8 22 5 Z"
          fill="#ef4444" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M22 20 C25.5 23.5 27.5 27 27.5 30.5 C27.5 34 25 36 22 36 C19 36 16.5 34 16.5 30.5 C16.5 27 19 23.5 22 20 Z" fill="#ffd166"/>
      </svg>`;
    case 'lucky':
      return `<svg ${s}>
        <rect x="7" y="7" width="30" height="30" rx="7" fill="#4ade80" stroke="${INK}" stroke-width="3"/>
        <circle cx="15.5" cy="15.5" r="2.8" fill="${INK}"/>
        <circle cx="28.5" cy="15.5" r="2.8" fill="${INK}"/>
        <circle cx="15.5" cy="28.5" r="2.8" fill="${INK}"/>
        <circle cx="28.5" cy="28.5" r="2.8" fill="${INK}"/>
      </svg>`;
    case 'mirror':
      return `<svg ${s}>
        <ellipse cx="22" cy="22" rx="13.5" ry="17" fill="#67e8f9" stroke="${INK}" stroke-width="3.2"/>
        <path d="M15 15 L22 9.5 M14.5 24 L27 13" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`;
    case 'overload':
    default:
      return `<svg ${s}>
        <path d="M22 4 L26.5 16 L39 17.5 L29 25.5 L32 38 L22 31 L12 38 L15 25.5 L5 17.5 L17.5 16 Z"
          fill="#f472b6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="22" cy="22" r="5" fill="#ffd166" stroke="${INK}" stroke-width="2.4"/>
      </svg>`;
  }
}

// ----------------------------------------------------------------------------
// 6 Framed Ante Three Clash Item Icons (Crisp & Instant-Read!)
// ----------------------------------------------------------------------------
export function renderItemIconSvg(itemId, size = 30) {
  const s = `width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"`;
  switch (itemId) {
    case 'peek':
      return `<svg ${s}>
        <path d="M5 22 C10 12 16 9 22 9 C28 9 34 12 39 22 C34 32 28 35 22 35 C16 35 10 32 5 22 Z" fill="#ffffff" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="22" cy="22" r="7.5" fill="#3b82f6" stroke="${INK}" stroke-width="3"/>
        <circle cx="22" cy="22" r="3.2" fill="${INK}"/>
        <circle cx="24.5" cy="19" r="1.8" fill="#ffffff"/>
      </svg>`;
    case 'seal':
      return `<svg ${s}>
        <rect x="8" y="8" width="28" height="28" rx="6" fill="#c4b5fd" stroke="${INK}" stroke-width="3.2"/>
        <path d="M13 13 L31 31 M31 13 L13 31" stroke="#ef476f" stroke-width="4.2" stroke-linecap="round"/>
      </svg>`;
    case 'copy_rune':
      return `<svg ${s}>
        <rect x="19" y="6" width="17" height="22" rx="4" fill="#ffd166" stroke="${INK}" stroke-width="2.8" transform="rotate(8 27 17)"/>
        <path d="M9 32 V21 C9 19 11.5 18 13 20 V15 C13 13 16 13 16.5 15 V14 C16.5 12 19.5 12 20 14 V17 C20.5 15.5 23.5 15.5 24 18 V26 L28 24 C30 23 31.5 25.5 29.5 27.5 L22 36 C19 38.5 9 37.5 9 32 Z"
          fill="#34d399" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      </svg>`;
    case 'double_stake':
      return `<svg ${s}>
        <path d="M22 38 C11 30 6 23 6 15.5 C6 10 10.3 6 15.2 6 C18.4 6 20.8 7.8 22 10.2 C23.2 7.8 25.6 6 28.8 6 C33.7 6 38 10 38 15.5 C38 23 33 30 22 38 Z"
          fill="#ef476f" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <text x="22" y="25" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="900" font-size="13">×2</text>
      </svg>`;
    case 'jam_swap':
      return `<svg ${s}>
        <circle cx="22" cy="22" r="16.5" fill="#ffd166" stroke="${INK}" stroke-width="3.2"/>
        <path d="M12 17 H30 L25.5 12.5 M32 27 H14 L18.5 31.5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'overclock':
    default:
      return `<svg ${s}>
        <circle cx="22" cy="22" r="16.5" fill="#fbcfe8" stroke="${INK}" stroke-width="3.2"/>
        <path d="M24 9 L13 24 H21 L19 35 L31 20 H23 L24 9 Z" fill="#ef476f" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      </svg>`;
  }
}

export function renderUiIconSvg(name, size = 19) {
  const s = `width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg"`;
  switch (name) {
    case 'sound_on':
      return `<svg ${s}><path d="M4 10 H9 L16 5 V23 L9 18 H4 Z" fill="${INK}"/><path d="M19 10 C22 12 22 16 19 18 M22 7 C26 10 26 18 22 21" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    case 'sound_off':
      return `<svg ${s}><path d="M4 10 H9 L16 5 V23 L9 18 H4 Z" fill="#a89f9a"/><path d="M19 10 L25 18 M25 10 L19 18" stroke="#ef476f" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    case 'deck':
      return `<svg ${s}><rect x="8" y="3" width="14" height="18" rx="3" fill="#ffe0e8" stroke="${INK}" stroke-width="2.4"/><rect x="5" y="7" width="14" height="18" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/></svg>`;
    case 'reroll':
      return `<svg ${s}><path d="M21 13 A7.5 7.5 0 1 1 18 7.5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M17 4 L22.5 8 L16.5 10.5 Z" fill="${INK}"/></svg>`;
    case 'clone':
      return `<svg ${s}><rect x="10" y="4" width="13" height="17" rx="3" fill="#dbeafe" stroke="${INK}" stroke-width="2.4"/><rect x="5" y="8" width="13" height="17" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/><path d="M11.5 13 V20 M8 16.5 H15" stroke="#ef476f" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    case 'eco':
      return `<svg ${s}><path d="M14 3 L23 6.5 V14 C23 19.5 19 23.5 14 25.5 C9 23.5 5 19.5 5 14 V6.5 L14 3 Z" fill="#ffd166" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 19 V10 M10.5 13.5 L14 9.5 L17.5 13.5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    case 'guide':
      return `<svg ${s}><circle cx="14" cy="14" r="10.5" fill="#fff4d6" stroke="${INK}" stroke-width="2.4"/><path d="M11 11.2 C11 9.2 12.3 8 14.2 8 C16.1 8 17.3 9.1 17.3 10.7 C17.3 12.1 16.3 12.8 15.1 13.5 C14.3 14 14 14.6 14 15.6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="19.5" r="1.4" fill="${INK}"/></svg>`;
    case 'chip':
      return `<svg ${s}><circle cx="14" cy="14" r="10.5" fill="#ffd166" stroke="${INK}" stroke-width="2.4"/><circle cx="14" cy="14" r="6.2" fill="#fff4d6" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="14" cy="14" r="2.2" fill="#ef476f"/></svg>`;
    case 'trim':
      return `<svg ${s}><path d="M7 9 H21 M10 9 V6.5 H18 V9 M9 9 L10.2 22 H17.8 L19 9" fill="#ffe5ec" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M12.5 13 V18.5 M15.5 13 V18.5" stroke="#ef476f" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    case 'palette':
      return `<svg ${s}><circle cx="14" cy="14" r="10" fill="#fffdf9" stroke="${INK}" stroke-width="2.3"/><circle cx="10.5" cy="11" r="2.3" fill="#ef476f"/><circle cx="17.5" cy="11" r="2.3" fill="#f59f00"/><circle cx="10.5" cy="17.5" r="2.3" fill="#3b82f6"/><circle cx="17.5" cy="17.5" r="2.3" fill="#20b486"/></svg>`;
    default:
      return `<svg ${s}><path d="M21 13 A7.5 7.5 0 1 1 18 7.5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M17 4 L22.5 8 L16.5 10.5 Z" fill="${INK}"/></svg>`;
  }
}

// ----------------------------------------------------------------------------
// 16 Minimalist Flat-Art Desk Charm Emblems ("桌边挂件")
// ----------------------------------------------------------------------------
export function renderCharmIconSvg(charmId, size = 28) {
  const s = `width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"`;
  switch (charmId) {
    case 'flush_ink':
      return `<svg ${s}><path d="M22 6 C22 6 10 19 10 27 A12 12 0 0 0 34 27 C34 19 22 6 22 6 Z" fill="#ef476f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="27" r="2.5" fill="#fffdf9"/></svg>`;
    case 'straight_gear':
      return `<svg ${s}><circle cx="22" cy="22" r="12" fill="#a78bfa" stroke="${INK}" stroke-width="3"/><circle cx="22" cy="22" r="4.5" fill="#fffdf9" stroke="${INK}" stroke-width="2.6"/><path d="M22 5 V10 M22 34 V39 M5 22 H10 M34 22 H39 M10 10 L14 14 M30 30 L34 34 M34 10 L30 14 M14 30 L10 34" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/></svg>`;
    case 'pair_bell':
      return `<svg ${s}><path d="M12 28 C12 17 15 10 22 10 C29 10 32 17 32 28 L35 32 H9 L12 28 Z" fill="#fb923c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="35" r="3.2" fill="#ffd166" stroke="${INK}" stroke-width="2.4"/></svg>`;
    case 'rainbow_prism':
      return `<svg ${s}><path d="M22 7 L37 35 H7 Z" fill="#67e8f9" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M22 7 L29.5 35 H14.5 Z" fill="#ffd166" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
    case 'tiny_rebel':
      return `<svg ${s}><rect x="9" y="8" width="26" height="28" rx="6" fill="#34d399" stroke="${INK}" stroke-width="3"/><text x="22" y="27.5" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif" font-weight="900" font-size="14">≤5</text></svg>`;
    case 'heavy_crown':
      return `<svg ${s}><path d="M7 32 L10 13 L18 21 L22 10 L26 21 L34 13 L37 32 Z" fill="#ffd166" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="25" r="2.6" fill="#ef476f"/></svg>`;
    case 'thin_deck':
      return `<svg ${s}><rect x="11" y="7" width="22" height="30" rx="5" fill="#60a5fa" stroke="${INK}" stroke-width="3"/><path d="M16 17 H28 M16 23 H24" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>`;
    case 'odd_badge':
      return `<svg ${s}><polygon points="22,5 37,14 37,30 22,39 7,30 7,14" fill="#38bdf8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><text x="22" y="27" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-weight="900" font-size="14">奇</text></svg>`;
    case 'stamp_pad':
      return `<svg ${s}><rect x="7" y="20" width="30" height="15" rx="5" fill="#ef476f" stroke="${INK}" stroke-width="3"/><rect x="12" y="13" width="20" height="8" rx="3" fill="#ffe0e8" stroke="${INK}" stroke-width="2.6"/><path d="M19 13 V8 H25 V13" fill="#ffd166" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
    case 'chain_magnet':
      return `<svg ${s}><path d="M11 10 V24 A11 11 0 0 0 33 24 V10 H26 V24 A4 4 0 0 1 18 24 V10 Z" fill="#ef476f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="11" y="10" width="7" height="6" fill="#e2e8f0" stroke="${INK}" stroke-width="2.4"/><rect x="26" y="10" width="7" height="6" fill="#e2e8f0" stroke="${INK}" stroke-width="2.4"/></svg>`;
    case 'solo_star':
      return `<svg ${s}><path d="M22 6 L26.5 16.5 L38 18 L29.5 26 L31.5 37.5 L22 32 L12.5 37.5 L14.5 26 L6 18 L17.5 16.5 Z" fill="#818cf8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="23" r="3.5" fill="#ffd166"/></svg>`;
    case 'eco_chip':
      return `<svg ${s}><circle cx="22" cy="22" r="15.5" fill="#ffd166" stroke="${INK}" stroke-width="3"/><circle cx="22" cy="22" r="9.5" fill="#fff4d6" stroke="${INK}" stroke-width="2.4" stroke-dasharray="4 2.5"/><text x="22" y="26.5" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif" font-weight="900" font-size="11">ECO</text></svg>`;
    case 'trick_pocket':
      return `<svg ${s}><rect x="8" y="13" width="28" height="23" rx="7" fill="#34d399" stroke="${INK}" stroke-width="3"/><path d="M8 20 L22 27 L36 20" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="22" cy="26" r="2.6" fill="#ffd166" stroke="${INK}" stroke-width="2"/></svg>`;
    case 'spy_glass':
      return `<svg ${s}><circle cx="19" cy="19" r="11" fill="#93c5fd" stroke="${INK}" stroke-width="3"/><circle cx="19" cy="19" r="5" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/><path d="M27.5 27.5 L36.5 36.5" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/></svg>`;
    case 'last_stand':
      return `<svg ${s}><path d="M22 36 C12 29 8 23 8 16 C8 11 11.8 7.5 16.2 7.5 C19 7.5 21 9.2 22 11.2 C23 9.2 25 7.5 27.8 7.5 C32.2 7.5 36 11 36 16 C36 23 32 29 22 36 Z" fill="#ef4444" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M24 12 L18 22 H23 L20 31 L27 20 H22 Z" fill="#ffd166" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
    case 'piggy_bank':
    default:
      return `<svg ${s}><ellipse cx="22" cy="24" rx="14" ry="11" fill="#fbbf24" stroke="${INK}" stroke-width="3"/><path d="M16 14 H28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="22" r="2" fill="${INK}"/><circle cx="12" cy="24" r="3" fill="#fde68a" stroke="${INK}" stroke-width="2.4"/></svg>`;
  }
}
