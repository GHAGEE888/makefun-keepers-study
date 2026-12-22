// The room itself: one hand-drawn SVG frame. Every object is a hotspot;
// state changes (drawer open, painting slid aside, door ajar) re-render here.

const BOOK_COLORS = ['#7a3b2e', '#2e5a50', '#8a6d2f', '#3d4a7a', '#6b2d4f', '#27536b', '#94502c', '#4a5d23'];

function books(x, y, count, seed) {
  let out = '';
  let cx = x;
  for (let i = 0; i < count; i++) {
    const w = 13 + ((seed * (i + 3)) % 9);
    const h = 62 + ((seed * (i + 5)) % 22);
    const c = BOOK_COLORS[(seed + i) % BOOK_COLORS.length];
    out += `<g><rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}"/>` +
      `<rect x="${cx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="rgba(242,198,109,.55)"/>` +
      `<rect x="${cx + 2}" y="${y - 12}" width="${w - 4}" height="3" fill="rgba(242,198,109,.4)"/></g>`;
    cx += w + 2.5;
  }
  return out;
}

function leaningBooks(x, y) {
  // Exactly three books lean against the bookend — the dial's third number.
  let out = '';
  for (let i = 0; i < 3; i++) {
    const c = BOOK_COLORS[i + 2];
    out += `<g transform="rotate(${14 + i * 2} ${x + i * 17} ${y})">` +
      `<rect x="${x + i * 17}" y="${y - 74}" width="15" height="74" rx="2" fill="${c}"/>` +
      `<rect x="${x + i * 17 + 2}" y="${y - 66}" width="11" height="3" fill="rgba(242,198,109,.55)"/></g>`;
  }
  out += `<path d="M${x + 62} ${y} v-34 h10 v34 z" fill="#8a6d2f"/>`;
  return out;
}

function stars(n, seed, w, h, x0, y0) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((seed * (i + 7) * 37) % w);
    const y = y0 + ((seed * (i + 3) * 53) % h);
    const r = 1 + ((i * seed) % 3) * 0.7;
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffeec4" opacity="${0.35 + (i % 5) * 0.13}"/>`;
  }
  return out;
}

function hotspot(action, label, x, y, w, h, rx = 12) {
  return `<g class="hotspot" data-action="${action}" data-label="${label}" tabindex="0" role="button" aria-label="${label}">
    <rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="rgba(242,198,109,0.10)" stroke="rgba(242,198,109,0.85)" stroke-width="2" stroke-dasharray="7 5"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>
  </g>`;
}

export function roomSvg(s) {
  const paintingX = s.paintingMoved ? 372 : 478;
  const drawerY = s.drawerOpen ? 26 : 0;
  const doorOpen = s.escaped;
  return `
<svg viewBox="0 0 1280 720" role="img" aria-label="A lamplit study with a locked door">
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1e4a47"/><stop offset=".65" stop-color="#173c3a"/><stop offset="1" stop-color="#102e2e"/>
  </linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a3d24"/><stop offset="1" stop-color="#33200f"/>
  </linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7c5527"/><stop offset="1" stop-color="#4e3312"/>
  </linearGradient>
  <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6b4423"/><stop offset=".5" stop-color="#7d5229"/><stop offset="1" stop-color="#54340f"/>
  </linearGradient>
  <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd98a" stop-opacity=".85"/>
    <stop offset=".45" stop-color="#f2b95c" stop-opacity=".32"/>
    <stop offset="1" stop-color="#f2b95c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#dfeeff" stop-opacity=".8"/>
    <stop offset="1" stop-color="#dfeeff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0d2c46"/><stop offset="1" stop-color="#071a2c"/>
  </linearGradient>
  <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f7b267"/><stop offset=".55" stop-color="#e76f51"/><stop offset="1" stop-color="#264653"/>
  </linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3c4a4e"/><stop offset=".5" stop-color="#263336"/><stop offset="1" stop-color="#182426"/>
  </linearGradient>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>

<!-- walls & floor -->
<rect x="0" y="0" width="1280" height="528" fill="url(#wall)"/>
${[0,1,2,3,4,5,6,7].map(i => `<rect x="${i * 160}" y="0" width="3" height="430" fill="rgba(0,0,0,0.16)"/>`).join('')}
<rect x="0" y="428" width="1280" height="100" fill="#123231"/>
<rect x="0" y="424" width="1280" height="7" fill="#8a6d2f" opacity=".7"/>
${[0,1,2,3,4,5,6,7].map(i => `<rect x="${i * 160 + 18}" y="444" width="124" height="68" rx="4" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="3"/>`).join('')}
<polygon points="0,528 1280,528 1280,720 0,720" fill="url(#floor)"/>
${[0,1,2,3,4,5].map(i => `<line x1="0" y1="${552 + i * 34}" x2="1280" y2="${552 + i * 34}" stroke="rgba(0,0,0,0.35)" stroke-width="3"/>`).join('')}
${[-4,-3,-2,-1,0,1,2,3,4].map(i => `<line x1="${640 + i * 90}" y1="528" x2="${640 + i * 210}" y2="720" stroke="rgba(0,0,0,0.30)" stroke-width="3"/>`).join('')}
<ellipse cx="640" cy="648" rx="330" ry="56" fill="#6e2f2a"/>
<ellipse cx="640" cy="648" rx="300" ry="46" fill="none" stroke="#d9a441" stroke-width="3" opacity=".65"/>
<ellipse cx="640" cy="648" rx="238" ry="33" fill="none" stroke="#e8cf9a" stroke-width="2" opacity=".5"/>
<ellipse cx="640" cy="648" rx="150" ry="19" fill="#7d3830"/>

<!-- window with moon and sea -->
<g>
  <path d="M84 352 V150 a86 86 0 0 1 172 0 V352 Z" fill="url(#sea)"/>
  ${stars(26, 7, 150, 190, 96, 84)}
  <circle cx="212" cy="132" r="46" fill="url(#moonGlow)"/>
  <circle cx="212" cy="132" r="23" fill="#f4ecd2"/>
  <circle cx="204" cy="126" r="4.5" fill="#ddd2ae"/><circle cx="219" cy="140" r="3.4" fill="#ddd2ae"/>
  <path d="M84 288 q28-12 56 0 t56 0 t64 0 V352 H84 Z" fill="#0a2438"/>
  <path d="M96 300 q22-8 44 0 t44 0 t44 0" fill="none" stroke="#9fd4e8" stroke-width="2.4" opacity=".65"/>
  <path d="M104 322 q22-8 44 0 t44 0 t44 0" fill="none" stroke="#9fd4e8" stroke-width="2.2" opacity=".45"/>
  <path d="M196 352 l14-58 14 58 Z" fill="#0b1c26"/>
  <rect x="206" y="282" width="8" height="14" fill="#ffd98a"/>
  <polygon points="214,289 84,262 84,318" fill="#ffd98a" opacity=".16"/>
  <path d="M84 352 V150 a86 86 0 0 1 172 0 V352" fill="none" stroke="#4e3312" stroke-width="13"/>
  <line x1="170" y1="66" x2="170" y2="352" stroke="#4e3312" stroke-width="8"/>
  <line x1="84" y1="212" x2="256" y2="212" stroke="#4e3312" stroke-width="8"/>
  <rect x="66" y="348" width="208" height="14" rx="4" fill="url(#wood)"/>
  <polygon points="110,362 250,362 430,640 210,660" fill="#cfe6ff" opacity=".07"/>
</g>

<!-- bookshelf -->
<g>
  <rect x="292" y="168" width="150" height="360" rx="6" fill="#3d2810"/>
  <rect x="304" y="180" width="126" height="336" fill="#241708"/>
  ${books(310, 268, 7, 3)}
  <rect x="304" y="268" width="126" height="9" fill="url(#wood)"/>
  ${books(310, 356, 5, 5)}
  ${leaningBooks(356, 356)}
  <rect x="304" y="356" width="126" height="9" fill="url(#wood)"/>
  ${books(310, 444, 8, 8)}
  <rect x="304" y="444" width="126" height="9" fill="url(#wood)"/>
  <circle cx="404" cy="492" r="17" fill="#27536b"/><path d="M390 486 q14-10 28 0 M390 498 q14 10 28 0" stroke="#9fd4e8" fill="none" stroke-width="2"/>
  <rect x="316" y="478" width="44" height="30" rx="3" fill="#7a3b2e"/><rect x="316" y="478" width="44" height="7" fill="#d9a441"/>
</g>

<!-- safe, revealed when the painting slides -->
<g opacity="${s.paintingMoved ? 1 : 0}" style="transition:opacity .5s ease">
  <rect x="560" y="128" width="150" height="168" rx="12" fill="url(#steel)" stroke="#0c1618" stroke-width="3"/>
  <rect x="572" y="140" width="126" height="144" rx="9" fill="none" stroke="rgba(217,164,65,.35)" stroke-width="2"/>
  <circle cx="635" cy="198" r="40" fill="#1a2a2d" stroke="#d9a441" stroke-width="3"/>
  ${Array.from({length: 12}, (_, i) => {
    const a = i * Math.PI / 6;
    return `<line x1="${635 + Math.sin(a) * 31}" y1="${198 - Math.cos(a) * 31}" x2="${635 + Math.sin(a) * 37}" y2="${198 - Math.cos(a) * 37}" stroke="#e8cf9a" stroke-width="2.4"/>`;
  }).join('')}
  <circle cx="635" cy="198" r="11" fill="#d9a441"/>
  <polygon points="635,150 628,164 642,164" fill="#f2c66d"/>
  <rect x="596" y="256" width="78" height="13" rx="6" fill="${s.safeOpen ? '#7fe8a8' : '#0c1618'}"/>
  <text x="635" y="266" text-anchor="middle" font-size="10" letter-spacing="2" fill="${s.safeOpen ? '#0a2a18' : '#8fa5a0'}" font-family="Courier New">${s.safeOpen ? 'OPEN' : 'LOCKED'}</text>
  ${s.safeOpen ? '<rect x="574" y="142" width="14" height="140" rx="6" fill="#0a1517" opacity=".85"/>' : ''}
</g>

<!-- painting of the lighthouse at dusk -->
<g style="transition:transform .8s cubic-bezier(.3,1.2,.4,1)" transform="translate(${paintingX - 478} 0)">
  <rect x="470" y="82" width="268" height="252" rx="8" fill="#8a6d2f"/>
  <rect x="480" y="92" width="248" height="232" fill="#5d4718"/>
  <rect x="490" y="102" width="228" height="212" fill="url(#paintSky)"/>
  <circle cx="548" cy="158" r="24" fill="#ffe3ae"/>
  <path d="M490 252 q40-16 76 0 t76 0 t76 0 V314 H490 Z" fill="#1d4356"/>
  <path d="M500 272 q26-9 52 0 t52 0 t52 0" fill="none" stroke="#bfe3f2" stroke-width="2.6" opacity=".8"/>
  <path d="M636 314 l20-118 h26 l20 118 Z" fill="#e8e0cc"/>
  <path d="M645 262 h48 l5 26 h-58 Z M654 208 h30 l4 24 h-38 Z" fill="#b3402f"/>
  <rect x="652" y="176" width="34" height="22" fill="#2b2b2b"/>
  <rect x="660" y="180" width="18" height="14" fill="#ffd98a"/>
  <polygon points="686,187 718,168 718,214" fill="#ffd98a" opacity=".5"/>
  <path d="M606 314 q30-26 62-6 l14 6 Z" fill="#22303a"/>
  ${stars(12, 4, 200, 60, 500, 108)}
  <rect x="556" y="340" width="96" height="20" rx="4" fill="#8a6d2f"/>
  <text x="604" y="354" text-anchor="middle" font-size="12.5" fill="#2e2108" font-style="italic">First lit 1894</text>
</g>

<!-- stopped clock: 7:24 -->
<g>
  <circle cx="818" cy="158" r="58" fill="#3d2810"/>
  <circle cx="818" cy="158" r="49" fill="#f1e5c8"/>
  ${Array.from({length: 12}, (_, i) => {
    const a = i * Math.PI / 6;
    const big = i % 3 === 0;
    return `<line x1="${818 + Math.sin(a) * (big ? 38 : 42)}" y1="${158 - Math.cos(a) * (big ? 38 : 42)}" x2="${818 + Math.sin(a) * 46}" y2="${158 - Math.cos(a) * 46}" stroke="#43351c" stroke-width="${big ? 3.4 : 1.8}"/>`;
  }).join('')}
  <line x1="818" y1="158" x2="842" y2="176" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/>
  <line x1="818" y1="158" x2="850" y2="186" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/>
  <circle cx="818" cy="158" r="5" fill="#8a6d2f"/>
  <path d="M818 216 v26" stroke="#8a6d2f" stroke-width="3"/>
  <circle cx="818" cy="252" r="10" fill="#d9a441"/>
</g>

<!-- desk with lamp, papers, drawer -->
<g>
  <ellipse cx="330" cy="430" rx="230" ry="150" fill="url(#lampGlow)"/>
  <rect x="128" y="452" width="404" height="26" rx="6" fill="url(#wood)"/>
  <rect x="146" y="478" width="368" height="128" fill="#4e3312"/>
  <g style="transition:transform .6s cubic-bezier(.3,1.2,.4,1)" transform="translate(0 ${drawerY})">
    <rect x="168" y="494" width="210" height="62" rx="6" fill="#65431c" stroke="#33200c" stroke-width="3"/>
    <rect x="182" y="506" width="182" height="38" rx="4" fill="none" stroke="rgba(242,198,109,.35)" stroke-width="2"/>
    <circle cx="273" cy="525" r="9" fill="none" stroke="#d9a441" stroke-width="4"/>
    ${s.drawerOpen ? '' : '<rect x="264" y="538" width="18" height="22" rx="4" fill="#d9a441"/><circle cx="273" cy="546" r="4" fill="#43351c"/>'}
    ${s.drawerOpen ? '<rect x="188" y="512" width="70" height="34" rx="3" fill="#f6ead0" transform="rotate(-4 223 529)"/><rect x="286" y="518" width="64" height="9" rx="4" fill="#b3402f" transform="rotate(8 318 522)"/>' : ''}
  </g>
  <rect x="398" y="494" width="96" height="62" rx="6" fill="#65431c" stroke="#33200c" stroke-width="3"/>
  <circle cx="446" cy="525" r="8" fill="none" stroke="#d9a441" stroke-width="4"/>
  <rect x="146" y="606" width="368" height="14" fill="#33200c"/>
  <!-- lamp -->
  <path d="M212 452 l16-78 h14 l16 78 Z" fill="#2e2a26"/>
  <path d="M196 376 h64 l14 34 h-92 Z" fill="#1f5c4d"/>
  <ellipse cx="228" cy="412" rx="42" ry="9" fill="#ffd98a"/>
  <circle cx="228" cy="404" r="52" fill="url(#lampGlow)"/>
  <!-- papers, mug, ink, charts -->
  <rect x="300" y="428" width="104" height="26" rx="3" fill="#f1e5c8" transform="rotate(-3 352 441)"/>
  <path d="M312 438 q30-8 58 0 M312 446 q24-6 44 0" stroke="#8a7a55" fill="none" stroke-width="2"/>
  <rect x="424" y="424" width="30" height="28" rx="5" fill="#27536b"/>
  <path d="M454 430 q18 8 0 16" fill="none" stroke="#27536b" stroke-width="5"/>
  <path d="M430 418 q4-8 0-14 M444 418 q4-8 0-14" stroke="#cfe6ff" fill="none" stroke-width="2.4" opacity=".7"/>
  <circle cx="486" cy="440" r="13" fill="#1c2b3a"/><circle cx="486" cy="436" r="6" fill="#0a1420"/>
  <path d="M486 436 l34-30" stroke="#e8cf9a" stroke-width="3" stroke-linecap="round"/>
</g>

<!-- plant hiding the brass key -->
<g>
  <path d="M586 620 h64 l-9 62 h-46 Z" fill="#8a4a2c"/>
  <rect x="580" y="606" width="76" height="18" rx="5" fill="#a55a34"/>
  ${[-46,-28,-10,10,28,46].map((dx, i) => `<path d="M618 608 q${dx} ${-58 - (i % 3) * 22} ${dx * 1.7} ${-96 - (i % 2) * 30}" fill="none" stroke="${i % 2 ? '#2e7d5b' : '#35936a'}" stroke-width="9" stroke-linecap="round"/>`).join('')}
  ${s.tookBrassKey ? '' : '<circle cx="642" cy="600" r="7" fill="none" stroke="#f2c66d" stroke-width="4"/><path d="M648 606 l14 12 M656 612 l7-2 M660 618 l7-2" stroke="#f2c66d" stroke-width="4" stroke-linecap="round"/>'}
</g>

<!-- floor vent -->
<g>
  <rect x="700" y="566" width="118" height="52" rx="8" fill="#223336" stroke="#0c1618" stroke-width="3"/>
  ${[0,1,2].map(i => `<rect x="712" y="${578 + i * 13}" width="94" height="6" rx="3" fill="#0c1618"/>`).join('')}
  ${[[708,574],[810,574],[708,610],[810,610]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${s.ventOpen ? '#5a6a6e' : '#d9a441'}"/>`).join('')}
  ${s.ventOpen ? '<rect x="700" y="566" width="118" height="52" rx="8" fill="#050d0e" opacity=".55"/>' : ''}
</g>

<!-- sleeping cat on the rug -->
<g opacity=".92">
  <ellipse cx="512" cy="664" rx="52" ry="20" fill="#2b2b30"/>
  <circle cx="466" cy="654" r="17" fill="#2b2b30"/>
  <path d="M454 642 l-4-12 12 6 M474 640 l3-12 9 9" fill="#2b2b30"/>
  <path d="M560 662 q34 4 30-16" fill="none" stroke="#2b2b30" stroke-width="9" stroke-linecap="round"/>
  <path d="M458 656 q5 3 10 0" stroke="#c9b992" fill="none" stroke-width="2"/>
</g>

<!-- the door, its keypad, and the light beyond -->
<g>
  ${doorOpen ? '<polygon points="952,118 1124,118 1230,700 860,700" fill="#ffd98a" opacity=".34"/>' : ''}
  <rect x="940" y="104" width="196" height="524" rx="10" fill="#33200c"/>
  <g style="transition:transform 1.1s cubic-bezier(.3,1.1,.4,1); transform-origin:952px 366px" transform="${doorOpen ? 'skewY(-4) scaleX(.32)' : ''}">
    <rect x="952" y="116" width="172" height="500" rx="8" fill="url(#doorWood)"/>
    ${[0,1,2].map(i => `<rect x="976" y="${146 + i * 158}" width="124" height="128" rx="8" fill="none" stroke="rgba(0,0,0,0.38)" stroke-width="5"/><rect x="988" y="${158 + i * 158}" width="100" height="104" rx="6" fill="none" stroke="rgba(242,198,109,0.20)" stroke-width="2"/>`).join('')}
    <circle cx="1096" cy="376" r="15" fill="#d9a441"/>
    <circle cx="1096" cy="376" r="8" fill="#f2c66d"/>
    <rect x="1084" y="398" width="24" height="40" rx="6" fill="#8a6d2f"/>
    <circle cx="1096" cy="412" r="5.5" fill="#241708"/>
    <path d="M1096 412 l0 13" stroke="#241708" stroke-width="5" stroke-linecap="round"/>
    ${s.doorKeyTurned ? '' : '<path d="M952 300 q60 26 120 6" fill="none" stroke="#9aa7ab" stroke-width="7" stroke-dasharray="11 6"/>'}
  </g>
  <!-- keypad -->
  <g>
    <rect x="1152" y="300" width="74" height="128" rx="12" fill="#1a2a2d" stroke="#0c1618" stroke-width="3"/>
    <rect x="1162" y="312" width="54" height="24" rx="5" fill="${s.keypadPowered ? '#0a1a12' : '#10181a'}"/>
    <text x="1189" y="330" text-anchor="middle" font-size="15" font-family="Courier New" fill="${s.keypadPowered ? '#7fe8a8' : '#46565a'}">${s.keypadDone ? 'OPEN' : s.keypadPowered ? '····' : '----'}</text>
    ${[0,1,2].map(r => [0,1,2].map(c => `<circle cx="${1172 + c * 17}" cy="${356 + r * 19}" r="6.5" fill="#31484c" stroke="rgba(242,198,109,.4)"/>`).join('')).join('')}
    <circle cx="1189" cy="414" r="4.5" fill="${s.keypadDone ? '#7fe8a8' : s.keypadPowered ? '#f2c66d' : '#5a3a3a'}"/>
  </g>
  <rect x="930" y="620" width="216" height="16" rx="5" fill="#241708"/>
</g>

<!-- dust motes in the lamplight -->
<g fill="#ffe9bb">
  ${Array.from({length: 22}, (_, i) => {
    const x = 180 + ((i * 173) % 880), y = 140 + ((i * 97) % 420);
    return `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3)}" opacity="${0.14 + (i % 4) * 0.09}"><animate attributeName="cy" values="${y};${y - 16};${y}" dur="${5 + (i % 5)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.08;0.4;0.08" dur="${4 + (i % 4)}s" repeatCount="indefinite"/></circle>`;
  }).join('')}
</g>
<rect x="0" y="0" width="1280" height="720" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="26" opacity=".35" filter="url(#soft)"/>

<!-- hotspots -->
${hotspot('window', 'Window — the sea, the moon, the light', 78, 60, 186, 300, 90)}
${hotspot('shelf', 'Bookshelf', 292, 168, 150, 360)}
${hotspot('painting', s.paintingMoved ? 'The painting, slid aside' : 'Painting — “First lit 1894”', paintingX - 8, 82, 268, 278)}
${s.paintingMoved ? hotspot('safe', s.safeOpen ? 'The open safe' : 'Wall safe — a rotary dial', 556, 124, 158, 176) : ''}
${hotspot('clock', 'Stopped clock', 756, 96, 124, 168, 60)}
${hotspot('desk', 'The keeper’s desk', 128, 360, 404, 150)}
${hotspot('drawer', s.drawerOpen ? 'Open drawer' : 'Locked desk drawer', 164, 490, 218, 70)}
${hotspot('plant', 'A very healthy fern', 548, 478, 150, 206)}
${hotspot('vent', s.ventOpen ? 'Open floor vent' : 'Floor vent, screwed shut', 696, 562, 126, 60)}
${hotspot('cat', 'The keeper’s cat, asleep', 438, 626, 160, 62, 30)}
${hotspot('keypad', 'Door keypad', 1148, 296, 82, 136)}
${hotspot('door', 'The door — chained, keyed, keypad-locked', 946, 110, 184, 512)}
</svg>`;
}

export const ITEM_ART = {
  brassKey: `<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="8" fill="none" stroke="#f2c66d" stroke-width="4"/><path d="M21 21 L38 38 M31 31 l7-2 M36 36 l7-2" stroke="#f2c66d" stroke-width="4" stroke-linecap="round"/></svg>`,
  screwdriver: `<svg viewBox="0 0 48 48"><rect x="8" y="8" width="16" height="10" rx="5" transform="rotate(45 16 13)" fill="#b3402f"/><path d="M22 22 L38 38" stroke="#c8d4d8" stroke-width="5" stroke-linecap="round"/><path d="M38 38 l4 4" stroke="#8fa5a0" stroke-width="4" stroke-linecap="round"/></svg>`,
  fuse: `<svg viewBox="0 0 48 48"><rect x="14" y="18" width="20" height="12" rx="6" fill="#9fd4e8" opacity=".85"/><rect x="8" y="20" width="7" height="8" fill="#d9a441"/><rect x="33" y="20" width="7" height="8" fill="#d9a441"/><path d="M17 24 h14" stroke="#43351c" stroke-width="2.4"/></svg>`,
  ironKey: `<svg viewBox="0 0 48 48"><circle cx="14" cy="14" r="8" fill="none" stroke="#c8d4d8" stroke-width="4.5"/><path d="M20 20 L39 39 M32 32 l8-2 M37 37 l7-2" stroke="#c8d4d8" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  note: `<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="3" fill="#f6ead0" transform="rotate(-4 24 24)"/><path d="M17 17 h15 M17 24 h15 M17 31 h9" stroke="#8a7a55" stroke-width="2.4"/></svg>`,
};
