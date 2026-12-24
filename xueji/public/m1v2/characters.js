const NS = 'http://www.w3.org/2000/svg';

export function tuantuanSVG(cls = 'tuantuan-bust') {
  return `<svg class="char ${cls}" viewBox="0 0 180 230" role="img" aria-label="团团">
    <defs>
      <radialGradient id="ttFace" cx="42%" cy="34%" r="70%">
        <stop offset="0" stop-color="#f4dcc6"/><stop offset=".65" stop-color="#c9a58c"/><stop offset="1" stop-color="#79584a"/>
      </radialGradient>
      <linearGradient id="ttHood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2b5b57"/><stop offset=".55" stop-color="#153b3b"/><stop offset="1" stop-color="#082222"/>
      </linearGradient>
      <linearGradient id="ttGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8ef0d7"/><stop offset="1" stop-color="#3f9d92"/>
      </linearGradient>
    </defs>
    <path d="M22 230c3-45 26-65 68-65s65 20 68 65" fill="url(#ttHood)" opacity=".96"/>
    <path d="M48 176c8-19 22-29 42-29s34 10 42 29c-18 10-30 14-42 14s-24-4-42-14Z" fill="#071c1c" opacity=".8"/>
    <ellipse cx="90" cy="100" rx="48" ry="58" fill="url(#ttFace)"/>
    <path d="M43 95c-3-37 18-59 47-59 30 0 49 21 47 55-10-14-27-22-47-22-19 0-36 8-47 26Z" fill="#132726"/>
    <path d="M50 77c13-22 31-31 54-30 18 1 30 9 38 24-16-5-30-7-43-5-18 3-32 9-49 26Z" fill="#21423d" opacity=".8"/>
    <path d="M60 102c5-3 10-3 15 0M105 102c5-3 10-3 15 0" stroke="#3c2a22" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="68" cy="112" rx="3.2" ry="4" fill="#24312d"/><ellipse cx="112" cy="112" rx="3.2" ry="4" fill="#24312d"/>
    <path d="M82 128c5 4 11 4 16 0" stroke="#8d5d4f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M55 93c8-9 19-11 28-7" stroke="#453027" stroke-width="2.2" fill="none" opacity=".6"/>
    <g opacity=".9">
      <path d="M62 51c-8-20 2-33 15-33 0-13 24-15 27 1 14-4 22 9 17 22 8 9 1 22-11 23-3 10-16 13-24 5-10 6-22-2-24-18Z" fill="none" stroke="url(#ttGlow)" stroke-width="1.1" opacity=".55"/>
      <path d="M72 39c8-7 17-6 22 1 7-4 15 2 12 10-2 7-12 9-18 4-5 5-15 3-18-4-2-5 0-8 2-11Z" fill="rgba(111,230,205,.12)" stroke="url(#ttGlow)" stroke-width=".9"/>
      <circle cx="91" cy="43" r="2" fill="#bffced"><animate attributeName="opacity" values=".2;1;.2" dur="2.4s" repeatCount="indefinite"/></circle>
    </g>
    <path d="M47 174c13 7 27 10 43 10s31-3 43-10" stroke="rgba(142,240,215,.3)" stroke-width="1" fill="none"/>
  </svg>`;
}

export function teacherSVG() {
  return `<svg class="char teacher" viewBox="0 0 80 120" role="img" aria-label="老师">
    <defs><linearGradient id="teachCoat" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4a6f68"/><stop offset="1" stop-color="#1d3533"/></linearGradient></defs>
    <path d="M14 120c2-34 12-49 26-49s24 15 26 49Z" fill="url(#teachCoat)"/>
    <circle cx="40" cy="47" r="21" fill="#b99277"/>
    <path d="M20 42c0-17 11-26 21-26 13 0 21 9 21 25-7-7-14-10-22-10-8 0-14 3-20 11Z" fill="#1b2b29"/>
    <circle cx="32" cy="49" r="2" fill="#201b18"/><circle cx="48" cy="49" r="2" fill="#201b18"/>
    <path d="M35 58c3 2 7 2 10 0" stroke="#6e493c" stroke-width="1.5" fill="none"/>
    <path d="M35 66v22M45 66v22" stroke="rgba(157,230,213,.18)" stroke-width="1"/>
    <path d="M56 84 72 73" stroke="#9ed8c9" stroke-width="1.2" opacity=".5"/>
    <circle cx="75" cy="70" r="2" fill="#ffd479" opacity=".8"/>
  </svg>`;
}

export function monsterSVG() {
  return `<svg class="char monster" viewBox="0 0 130 150" role="img" aria-label="噪音怪物">
    <defs><linearGradient id="monG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2c2536"/><stop offset=".6" stop-color="#17131f"/><stop offset="1" stop-color="#08070c"/></linearGradient></defs>
    <path d="M12 145c4-32 14-48 33-53 9-2 14-7 16-15 4-16 14-24 27-22 16 3 25 17 25 35 0 18-10 31-27 38l-4 17Z" fill="url(#monG)" stroke="rgba(159,129,206,.25)"/>
    <path d="M36 82c14 4 29 3 42-3" stroke="#75668d" stroke-width="2" opacity=".35"/>
    <path d="M88 48c9-13 23-16 34-8" stroke="#9a7fd0" stroke-width="1" opacity=".45"/>
    <circle cx="98" cy="58" r="4" fill="#c49cff" opacity=".8"><animate attributeName="opacity" values=".25;.9;.25" dur="2s" repeatCount="indefinite"/></circle>
    <path d="M25 96c-8 9-12 19-12 31M44 106c-6 10-9 21-9 32" stroke="rgba(140,120,165,.3)" stroke-width="1"/>
  </svg>`;
}

export function brainSVG(cls = 'brain') {
  return `<svg class="char ${cls}" viewBox="0 0 180 150" role="img" aria-label="大脑">
    <defs><radialGradient id="brG" cx="45%" cy="35%" r="60%"><stop stop-color="#d6a7bb"/><stop offset=".55" stop-color="#a86581"/><stop offset="1" stop-color="#5d334c"/></radialGradient></defs>
    <path d="M39 99c-19-1-29-14-25-29 3-10 11-17 21-21-5-16 9-29 24-26 4-16 26-17 33-3 16-3 28 10 26 25 12 4 19 15 17 27-2 14-14 22-28 21-5 9-15 14-25 14Z" fill="url(#brG)" stroke="rgba(255,227,193,.18)"/>
    <path d="M51 34c9 8 12 16 9 28M83 27c-6 10-6 22 1 32M112 36c-7 9-9 18-5 28M40 72c17-1 31 5 42 18M120 63c12 1 22 8 28 18" stroke="rgba(255,221,218,.35)" stroke-width="1" fill="none"/>
    <ellipse cx="90" cy="93" rx="8" ry="19" fill="#0a1c1c" opacity=".65"/>
    <circle cx="90" cy="98" r="3" fill="#ffd479" opacity=".8"/>
  </svg>`;
}

export function orbHTML(label, type = 'white', extra = '') {
  return `<div class="orb ${type} ${extra}"><span>${label}</span></div>`;
}

export function miniDoor(label, side) {
  return `<div class="gate ${side}"><div><div class="gate-icon">${side === 'left' ? '△' : '∿'}</div><div>${label}</div></div></div>`;
}
