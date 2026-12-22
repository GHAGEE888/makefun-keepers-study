// The room itself: one hand-drawn SVG frame, lit by a banker's lamp on the
// left and moonlight through the arched window. Every object is a hotspot;
// state changes (drawer open, painting slid aside, pendulum swinging, the
// clock's secret niche, door ajar) re-render here. Atmosphere is layered:
// damask wallpaper, volumetric light shafts, dust motes, a turning lighthouse
// beam outside the window, and a vignette to pull it together like a film still.

const BOOK_COLORS = ['#7a3b2e', '#2e5a50', '#8a6d2f', '#3d4a7a', '#6b2d4f', '#27536b', '#94502c', '#4a5d23'];

function books(x, y, count, seed) {
  let out = '';
  let cx = x;
  for (let i = 0; i < count; i++) {
    const w = 13 + ((seed * (i + 3)) % 9);
    const h = 62 + ((seed * (i + 5)) % 22);
    const c = BOOK_COLORS[(seed + i) % BOOK_COLORS.length];
    out += `<g><rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}"/>` +
      `<rect x="${cx}" y="${y - h}" width="3" height="${h}" fill="rgba(255,240,200,.14)"/>` +
      `<rect x="${cx + w - 3}" y="${y - h}" width="3" height="${h}" fill="rgba(0,0,0,.28)"/>` +
      `<rect x="${cx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="rgba(242,198,109,.6)"/>` +
      `<rect x="${cx + 2}" y="${y - h + 14}" width="${w - 4}" height="1.6" fill="rgba(242,198,109,.35)"/>` +
      `<rect x="${cx + 2}" y="${y - 12}" width="${w - 4}" height="3" fill="rgba(242,198,109,.45)"/></g>`;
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
      `<rect x="${x + i * 17}" y="${y - 74}" width="3" height="74" fill="rgba(255,240,200,.16)"/>` +
      `<rect x="${x + i * 17 + 2}" y="${y - 66}" width="11" height="3" fill="rgba(242,198,109,.6)"/>` +
      `<rect x="${x + i * 17 + 2}" y="${y - 12}" width="11" height="3" fill="rgba(242,198,109,.45)"/></g>`;
  }
  out += `<path d="M${x + 62} ${y} v-34 h10 v34 z" fill="url(#brass)"/>`;
  return out;
}

function stars(n, seed, w, h, x0, y0) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((seed * (i + 7) * 37) % w);
    const y = y0 + ((seed * (i + 3) * 53) % h);
    const r = 0.9 + ((i * seed) % 3) * 0.6;
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffeec4" opacity="${0.35 + (i % 5) * 0.13}">` +
      (i % 4 === 0 ? `<animate attributeName="opacity" values="0.25;0.9;0.25" dur="${2.6 + (i % 3)}s" repeatCount="indefinite"/>` : '') +
      `</circle>`;
  }
  return out;
}

// Wavy wood-grain lines inside a box.
function grain(x, y, w, h, n, tone = 'rgba(0,0,0,0.20)') {
  let out = '';
  for (let i = 0; i < n; i++) {
    const gy = y + (h / (n + 1)) * (i + 1);
    out += `<path d="M${x} ${gy} q${w * 0.3} ${((i % 3) - 1) * 3} ${w * 0.55} 0 t${w * 0.45} 0" fill="none" stroke="${tone}" stroke-width="1.6"/>`;
  }
  return out;
}

function sparkle(x, y, s = 7, delay = 0) {
  return `<path d="M${x} ${y - s} L${x + s * 0.22} ${y - s * 0.22} L${x + s} ${y} L${x + s * 0.22} ${y + s * 0.22} L${x} ${y + s} L${x - s * 0.22} ${y + s * 0.22} L${x - s} ${y} L${x - s * 0.22} ${y - s * 0.22} Z" fill="#ffe9bb">` +
    `<animate attributeName="opacity" values="0;1;0" dur="2.8s" begin="${delay}s" repeatCount="indefinite"/></path>`;
}

function fernFrond(dx, lift, tone) {
  // One arching frond with leaflets, rooted at the pot (618, 608).
  const tipX = 618 + dx * 1.9, tipY = 608 - lift;
  const midX = 618 + dx * 1.15, midY = 608 - lift * 0.72;
  let leaflets = '';
  for (let t = 0.25; t < 1; t += 0.13) {
    const px = (1 - t) * (1 - t) * 618 + 2 * (1 - t) * t * midX + t * t * tipX;
    const py = (1 - t) * (1 - t) * 608 + 2 * (1 - t) * t * midY + t * t * tipY;
    const len = 17 * (1 - t * 0.55);
    leaflets += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} l${(-len).toFixed(1)} ${(-len * 0.42).toFixed(1)} M${px.toFixed(1)} ${py.toFixed(1)} l${len.toFixed(1)} ${(-len * 0.42).toFixed(1)}" stroke="${tone}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
  }
  return `<path d="M618 608 Q${midX} ${midY} ${tipX} ${tipY}" fill="none" stroke="${tone}" stroke-width="4.5" stroke-linecap="round"/>${leaflets}`;
}

function hotspot(action, label, x, y, w, h, rx = 12) {
  return `<g class="hotspot" data-action="${action}" data-label="${label}" tabindex="0" role="button" aria-label="${label}">
    <rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="rgba(242,198,109,0.10)" stroke="rgba(242,198,109,0.9)" stroke-width="2" stroke-dasharray="7 5"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>
  </g>`;
}

export function roomSvg(s) {
  const paintingX = s.paintingMoved ? 372 : 478;
  const drawerY = s.drawerOpen ? 26 : 0;
  const doorOpen = s.escaped;
  const pendulum = s.clockWound
    ? `<g><animateTransform attributeName="transform" type="rotate" values="-15 818 222;15 818 222;-15 818 222" dur="2s" repeatCount="indefinite"/>
       <path d="M818 222 v58" stroke="#8a6d2f" stroke-width="3.5"/><circle cx="818" cy="290" r="13" fill="url(#brass)"/><circle cx="813" cy="285" r="4" fill="#ffe9bb" opacity=".8"/></g>`
    : `<g transform="rotate(9 818 222)"><path d="M818 222 v58" stroke="#8a6d2f" stroke-width="3.5"/><circle cx="818" cy="290" r="13" fill="url(#brass)"/><circle cx="813" cy="285" r="4" fill="#ffe9bb" opacity=".55"/></g>`;
  return `
<svg viewBox="0 0 1280 720" role="img" aria-label="A lamplit study with a locked door">
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#23524c"/><stop offset=".55" stop-color="#173f3c"/><stop offset="1" stop-color="#0e2c2c"/>
  </linearGradient>
  <pattern id="damask" width="56" height="56" patternUnits="userSpaceOnUse">
    <path d="M28 6 L40 28 L28 50 L16 28 Z" fill="none" stroke="rgba(242,214,150,0.07)" stroke-width="2"/>
    <circle cx="28" cy="28" r="3" fill="rgba(242,214,150,0.06)"/>
    <circle cx="0" cy="0" r="2.4" fill="rgba(242,214,150,0.05)"/><circle cx="56" cy="0" r="2.4" fill="rgba(242,214,150,0.05)"/>
    <circle cx="0" cy="56" r="2.4" fill="rgba(242,214,150,0.05)"/><circle cx="56" cy="56" r="2.4" fill="rgba(242,214,150,0.05)"/>
  </pattern>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#654626"/><stop offset=".5" stop-color="#4a3016"/><stop offset="1" stop-color="#2c1b0a"/>
  </linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8a5f2c"/><stop offset=".5" stop-color="#6e4a1e"/><stop offset="1" stop-color="#4e3312"/>
  </linearGradient>
  <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#543a18"/><stop offset="1" stop-color="#33200c"/>
  </linearGradient>
  <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#5d3c1c"/><stop offset=".45" stop-color="#7d5229"/><stop offset=".72" stop-color="#6b4423"/><stop offset="1" stop-color="#452b0e"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f6d488"/><stop offset=".45" stop-color="#d9a441"/><stop offset=".75" stop-color="#a8781f"/><stop offset="1" stop-color="#e8c268"/>
  </linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#46565a"/><stop offset=".5" stop-color="#2a3a3d"/><stop offset="1" stop-color="#162325"/>
  </linearGradient>
  <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffdf9e" stop-opacity=".9"/>
    <stop offset=".4" stop-color="#f2b95c" stop-opacity=".34"/>
    <stop offset="1" stop-color="#f2b95c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="warmWash" cx=".24" cy=".55" r=".75">
    <stop offset="0" stop-color="#ffb45c" stop-opacity=".20"/>
    <stop offset=".6" stop-color="#ffb45c" stop-opacity=".05"/>
    <stop offset="1" stop-color="#ffb45c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#e6f2ff" stop-opacity=".85"/>
    <stop offset="1" stop-color="#dfeeff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#11334f"/><stop offset="1" stop-color="#06182a"/>
  </linearGradient>
  <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f9c784"/><stop offset=".5" stop-color="#e76f51"/><stop offset=".78" stop-color="#9c4a4a"/><stop offset="1" stop-color="#264653"/>
  </linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".16"/>
    <stop offset=".45" stop-color="#ffffff" stop-opacity=".03"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="rug" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#7d3830"/><stop offset=".8" stop-color="#66291f"/><stop offset="1" stop-color="#4e1e18"/>
  </radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".46" r=".78">
    <stop offset=".58" stop-color="#000000" stop-opacity="0"/>
    <stop offset="1" stop-color="#02090a" stop-opacity=".52"/>
  </radialGradient>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="softer" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
  <clipPath id="windowClip"><path d="M84 352 V150 a86 86 0 0 1 172 0 V352 Z"/></clipPath>
</defs>

<!-- walls: damask paper, wainscot, chair rail -->
<rect x="0" y="0" width="1280" height="528" fill="url(#wall)"/>
<rect x="0" y="0" width="1280" height="428" fill="url(#damask)"/>
<rect x="0" y="0" width="1280" height="46" fill="rgba(0,0,0,0.30)"/>
<rect x="0" y="42" width="1280" height="6" fill="rgba(217,164,65,0.28)"/>
${[0,1,2,3,4,5,6,7].map(i => `<rect x="${i * 160}" y="48" width="3" height="380" fill="rgba(0,0,0,0.15)"/>`).join('')}
<rect x="0" y="428" width="1280" height="100" fill="#102e2d"/>
<rect x="0" y="424" width="1280" height="7" fill="url(#brass)" opacity=".55"/>
${[0,1,2,3,4,5,6,7].map(i => `<rect x="${i * 160 + 18}" y="444" width="124" height="68" rx="4" fill="rgba(255,240,200,0.02)" stroke="rgba(0,0,0,0.32)" stroke-width="3"/><rect x="${i * 160 + 24}" y="450" width="112" height="56" rx="3" fill="none" stroke="rgba(242,214,150,0.07)" stroke-width="1.6"/>`).join('')}
<rect x="0" y="516" width="1280" height="12" fill="#0a2222"/>

<!-- floor: planks, light pools, rug -->
<polygon points="0,528 1280,528 1280,720 0,720" fill="url(#floor)"/>
${[0,1,2,3,4,5].map(i => `<line x1="0" y1="${552 + i * 34}" x2="1280" y2="${552 + i * 34}" stroke="rgba(0,0,0,0.38)" stroke-width="3"/><line x1="0" y1="${555 + i * 34}" x2="1280" y2="${555 + i * 34}" stroke="rgba(255,220,160,0.06)" stroke-width="1.6"/>`).join('')}
${[-4,-3,-2,-1,0,1,2,3,4].map(i => `<line x1="${640 + i * 90}" y1="528" x2="${640 + i * 210}" y2="720" stroke="rgba(0,0,0,0.32)" stroke-width="3"/>`).join('')}
<ellipse cx="300" cy="640" rx="270" ry="62" fill="#ffb45c" opacity=".13" filter="url(#softer)"/>
<polygon points="130,560 270,560 470,700 240,712" fill="#bfe0ff" opacity=".08" filter="url(#soft)"/>
<g>
  <ellipse cx="640" cy="652" rx="336" ry="58" fill="url(#rug)"/>
  <ellipse cx="640" cy="652" rx="336" ry="58" fill="none" stroke="#3d1712" stroke-width="3"/>
  <ellipse cx="640" cy="652" rx="306" ry="48" fill="none" stroke="#d9a441" stroke-width="3" opacity=".7"/>
  ${Array.from({length: 15}, (_, i) => {
    const a = i / 15 * Math.PI * 2;
    const x = 640 + Math.cos(a) * 272, y = 652 + Math.sin(a) * 41;
    return `<path d="M${x.toFixed(0)} ${(y - 6).toFixed(0)} l6 6 l-6 6 l-6 -6 Z" fill="#e8cf9a" opacity=".55"/>`;
  }).join('')}
  <ellipse cx="640" cy="652" rx="228" ry="32" fill="none" stroke="#e8cf9a" stroke-width="2" opacity=".5"/>
  <ellipse cx="640" cy="652" rx="140" ry="18" fill="#7d3830" opacity=".8"/>
</g>

<!-- window: moon, sea, turning lighthouse beam, rain on glass, curtains -->
<g>
  <ellipse cx="170" cy="366" rx="130" ry="16" fill="rgba(0,0,0,0.4)" filter="url(#soft)"/>
  <g clip-path="url(#windowClip)">
    <rect x="84" y="60" width="172" height="292" fill="url(#sea)"/>
    ${stars(30, 7, 150, 190, 96, 84)}
    <circle cx="212" cy="132" r="58" fill="url(#moonGlow)"/>
    <circle cx="212" cy="132" r="23" fill="#f6eed6"/>
    <circle cx="204" cy="126" r="4.5" fill="#ddd2ae"/><circle cx="219" cy="140" r="3.4" fill="#ddd2ae"/><circle cx="216" cy="120" r="2.6" fill="#e2d6b4"/>
    <path d="M84 288 q28-12 56 0 t56 0 t64 0 V352 H84 Z" fill="#0a2438"/>
    <g stroke="#9fd4e8" fill="none" stroke-width="2.4">
      <path d="M92 302 q22-8 44 0 t44 0 t44 0 t44 0" opacity=".65">
        <animateTransform attributeName="transform" type="translate" values="0 0;-16 0;0 0" dur="6s" repeatCount="indefinite"/></path>
      <path d="M100 324 q22-8 44 0 t44 0 t44 0 t44 0" opacity=".42" stroke-width="2.2">
        <animateTransform attributeName="transform" type="translate" values="-14 0;0 0;-14 0" dur="7.5s" repeatCount="indefinite"/></path>
    </g>
    ${[0,1,2,3,4].map(i => `<rect x="${196 + (i % 2) * 22 - 6}" y="${296 + i * 12}" width="${16 + (i % 3) * 7}" height="2.6" rx="1.3" fill="#ffeec4" opacity="${0.5 - i * 0.08}"/>`).join('')}
    <path d="M188 352 l10-34 12-24 12 24 10 34 Z" fill="#0b1c26"/>
    <path d="M196 352 l13-58 13 58 Z" fill="#10222e"/>
    <rect x="204" y="280" width="10" height="15" fill="#ffd98a"/>
    <g opacity=".5">
      <animateTransform attributeName="transform" type="rotate" from="-24 209 287" to="336 209 287" dur="26s" repeatCount="indefinite"/>
      <polygon points="209,287 60,244 60,330" fill="#ffd98a" opacity=".34"/>
      <polygon points="209,287 358,244 358,330" fill="#ffd98a" opacity=".20"/>
    </g>
    <circle cx="209" cy="287" r="17" fill="url(#lampGlow)"/>
    ${Array.from({length: 16}, (_, i) => {
      const x = 96 + ((i * 47) % 148), y = 96 + ((i * 61) % 220);
      return `<path d="M${x} ${y} q-2 14 1 26" stroke="rgba(200,228,255,0.35)" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="${x + 1}" cy="${y + 30}" r="2" fill="rgba(200,228,255,0.45)"/>`;
    }).join('')}
    <polygon points="96,352 190,84 236,84 150,352" fill="url(#sheen)"/>
  </g>
  <path d="M84 352 V150 a86 86 0 0 1 172 0 V352" fill="none" stroke="#3d2810" stroke-width="15"/>
  <path d="M84 352 V150 a86 86 0 0 1 172 0 V352" fill="none" stroke="rgba(242,214,150,0.18)" stroke-width="3"/>
  <line x1="170" y1="66" x2="170" y2="352" stroke="#3d2810" stroke-width="8"/>
  <line x1="84" y1="212" x2="256" y2="212" stroke="#3d2810" stroke-width="8"/>
  <rect x="64" y="348" width="212" height="15" rx="4" fill="url(#wood)"/>
  <rect x="64" y="348" width="212" height="4" rx="2" fill="rgba(255,230,180,0.22)"/>
  <!-- curtains -->
  <path d="M58 58 q34 10 40 66 q4 84 -14 168 q-8 44 4 78 l-34 0 q-14-150 4-312Z" fill="#4a2330"/>
  <path d="M70 66 q20 120 6 292" stroke="rgba(0,0,0,0.4)" stroke-width="7" fill="none"/>
  <path d="M86 70 q14 110 2 280" stroke="rgba(255,200,170,0.13)" stroke-width="5" fill="none"/>
  <path d="M282 58 q-34 10 -40 66 q-4 84 14 168 q8 44 -4 78 l34 0 q14-150 -4-312Z" fill="#4a2330"/>
  <path d="M270 66 q-20 120 -6 292" stroke="rgba(0,0,0,0.4)" stroke-width="7" fill="none"/>
  <path d="M254 70 q-14 110 -2 280" stroke="rgba(255,200,170,0.13)" stroke-width="5" fill="none"/>
  <rect x="46" y="46" width="248" height="9" rx="4.5" fill="url(#brass)"/>
  <circle cx="44" cy="50" r="9" fill="url(#brass)"/><circle cx="296" cy="50" r="9" fill="url(#brass)"/>
  <path d="M62 292 q26 10 34-4" stroke="#d9a441" stroke-width="5" fill="none"/>
  <path d="M278 292 q-26 10 -34-4" stroke="#d9a441" stroke-width="5" fill="none"/>
</g>

<!-- bookshelf -->
<g>
  <rect x="300" y="176" width="150" height="360" rx="6" fill="rgba(0,0,0,0.42)" filter="url(#soft)"/>
  <rect x="292" y="168" width="150" height="360" rx="6" fill="url(#woodDark)"/>
  <rect x="292" y="168" width="150" height="14" rx="6" fill="url(#wood)"/>
  <rect x="304" y="186" width="126" height="330" fill="#1d1206"/>
  ${books(310, 268, 7, 3)}
  <rect x="304" y="268" width="126" height="9" fill="url(#wood)"/><rect x="304" y="268" width="126" height="2.4" fill="rgba(255,230,180,0.20)"/>
  ${books(310, 356, 5, 5)}
  ${leaningBooks(356, 356)}
  <rect x="304" y="356" width="126" height="9" fill="url(#wood)"/><rect x="304" y="356" width="126" height="2.4" fill="rgba(255,230,180,0.20)"/>
  ${books(310, 444, 6, 8)}
  <g><rect x="392" y="430" width="36" height="9" rx="2" fill="#3d4a7a"/><rect x="395" y="421" width="31" height="9" rx="2" fill="#7a3b2e"/><rect x="398" y="412" width="26" height="9" rx="2" fill="#2e5a50"/></g>
  <rect x="304" y="444" width="126" height="9" fill="url(#wood)"/><rect x="304" y="444" width="126" height="2.4" fill="rgba(255,230,180,0.20)"/>
  <g>
    <circle cx="404" cy="488" r="18" fill="#27536b"/>
    <path d="M389 481 q15-10 30 0 M389 495 q15 10 30 0 M404 470 v36" stroke="#9fd4e8" fill="none" stroke-width="1.8" opacity=".8"/>
    <ellipse cx="404" cy="488" rx="18" ry="18" fill="none" stroke="#d9a441" stroke-width="2" transform="rotate(-18 404 488)"/>
    <path d="M392 510 h24 l4 8 h-32 Z" fill="url(#brass)"/>
  </g>
  <rect x="314" y="476" width="46" height="32" rx="3" fill="#7a3b2e"/><rect x="314" y="476" width="46" height="8" fill="url(#brass)"/>
  <circle cx="337" cy="496" r="4" fill="#d9a441"/>
</g>

<!-- safe, revealed when the painting slides -->
<g opacity="${s.paintingMoved ? 1 : 0}" style="transition:opacity .5s ease">
  <rect x="566" y="134" width="150" height="168" rx="12" fill="rgba(0,0,0,0.5)" filter="url(#soft)"/>
  <rect x="560" y="128" width="150" height="168" rx="12" fill="url(#steel)" stroke="#0c1618" stroke-width="3"/>
  ${[0,1,2,3,4,5].map(i => `<line x1="566" y1="${146 + i * 26}" x2="704" y2="${146 + i * 26}" stroke="rgba(255,255,255,0.045)" stroke-width="5"/>`).join('')}
  <rect x="572" y="140" width="126" height="144" rx="9" fill="none" stroke="rgba(217,164,65,.4)" stroke-width="2"/>
  ${[[578,146],[692,146],[578,278],[692,278]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#0c1618"/><circle cx="${x - 1}" cy="${y - 1}" r="1.4" fill="#8fa5a0"/>`).join('')}
  <circle cx="635" cy="198" r="43" fill="#101d1f" stroke="url(#brass)" stroke-width="3.5"/>
  <circle cx="635" cy="198" r="36" fill="#1a2a2d"/>
  ${Array.from({length: 40}, (_, i) => {
    const a = i * Math.PI / 20, big = i % 5 === 0;
    return `<line x1="${(635 + Math.sin(a) * (big ? 27 : 31)).toFixed(1)}" y1="${(198 - Math.cos(a) * (big ? 27 : 31)).toFixed(1)}" x2="${(635 + Math.sin(a) * 35).toFixed(1)}" y2="${(198 - Math.cos(a) * 35).toFixed(1)}" stroke="#e8cf9a" stroke-width="${big ? 2.6 : 1.3}"/>`;
  }).join('')}
  <text x="635" y="176" text-anchor="middle" font-size="11" fill="#f3e9d2" font-family="Courier New">0</text>
  <text x="659" y="202" text-anchor="middle" font-size="11" fill="#f3e9d2" font-family="Courier New">10</text>
  <text x="635" y="228" text-anchor="middle" font-size="11" fill="#f3e9d2" font-family="Courier New">20</text>
  <text x="611" y="202" text-anchor="middle" font-size="11" fill="#f3e9d2" font-family="Courier New">30</text>
  <circle cx="635" cy="198" r="12" fill="url(#brass)"/>
  <circle cx="631" cy="194" r="3.6" fill="#fff3d0" opacity=".85"/>
  <polygon points="635,146 627,162 643,162" fill="#f2c66d"/>
  <rect x="594" y="254" width="82" height="15" rx="7" fill="${s.safeOpen ? '#7fe8a8' : '#0c1618'}"/>
  <text x="635" y="265" text-anchor="middle" font-size="10.5" letter-spacing="2.5" fill="${s.safeOpen ? '#0a2a18' : '#8fa5a0'}" font-family="Courier New">${s.safeOpen ? 'OPEN' : 'LOCKED'}</text>
  ${s.safeOpen ? '<rect x="572" y="140" width="16" height="144" rx="7" fill="#060f10" opacity=".9"/><rect x="572" y="140" width="4" height="144" fill="rgba(255,233,187,0.25)"/>' : ''}
</g>

<!-- painting of the lighthouse at dusk, ornate frame, glass sheen -->
<g style="transition:transform .8s cubic-bezier(.3,1.2,.4,1)" transform="translate(${paintingX - 478} 0)">
  <rect x="480" y="92" width="268" height="252" rx="8" fill="rgba(0,0,0,0.45)" filter="url(#soft)"/>
  <rect x="470" y="82" width="268" height="252" rx="8" fill="url(#brass)"/>
  <rect x="478" y="90" width="252" height="236" fill="#5d4718"/>
  ${[[486,98],[722,98],[486,310],[722,310]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#f2c66d" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="2.4" fill="#f2c66d"/>`).join('')}
  <rect x="490" y="102" width="228" height="212" fill="url(#paintSky)"/>
  ${stars(14, 4, 200, 56, 500, 106)}
  <circle cx="548" cy="160" r="34" fill="url(#lampGlow)"/>
  <circle cx="548" cy="160" r="23" fill="#ffe3ae"/>
  <path d="M500 138 q22-12 44 0 M640 124 q18-10 36 0" stroke="rgba(60,30,40,0.55)" fill="none" stroke-width="3" stroke-linecap="round"/>
  <path d="M566 146 q6-6 12 0 q6-6 12 0 M596 128 q5-5 10 0 q5-5 10 0" stroke="#2b2b2b" fill="none" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M490 252 q40-16 76 0 t76 0 t76 0 V314 H490 Z" fill="#1d4356"/>
  <path d="M500 272 q26-9 52 0 t52 0 t52 0 M512 292 q26-9 52 0 t52 0" fill="none" stroke="#bfe3f2" stroke-width="2.6" opacity=".8"/>
  ${[0,1,2].map(i => `<rect x="${534 + (i % 2) * 16}" y="${262 + i * 16}" width="${22 - i * 4}" height="3" rx="1.5" fill="#ffe3ae" opacity="${0.65 - i * 0.16}"/>`).join('')}
  <path d="M636 314 l20-118 h26 l20 118 Z" fill="#e8e0cc"/>
  <path d="M645 262 h48 l5 26 h-58 Z M654 208 h30 l4 24 h-38 Z" fill="#b3402f"/>
  <path d="M656 196 h26 l3 12 h-32 Z" fill="#8a3325"/>
  <rect x="652" y="176" width="34" height="22" fill="#2b2b2b"/>
  <rect x="660" y="180" width="18" height="14" fill="#ffd98a"/>
  <polygon points="686,187 718,166 718,216" fill="#ffd98a" opacity=".5"/>
  <polygon points="652,187 622,172 622,206" fill="#ffd98a" opacity=".28"/>
  <path d="M600 314 q34-30 70-8 l16 8 Z" fill="#22303a"/>
  <path d="M614 306 q10-8 22-4" stroke="#e8f4f8" fill="none" stroke-width="2.6" opacity=".8"/>
  <polygon points="490,314 590,102 648,102 548,314" fill="url(#sheen)"/>
  <rect x="552" y="338" width="104" height="22" rx="4" fill="url(#brass)"/>
  <circle cx="560" cy="349" r="2.2" fill="#5d4718"/><circle cx="648" cy="349" r="2.2" fill="#5d4718"/>
  <text x="604" y="353" text-anchor="middle" font-size="13" fill="#2e2108" font-style="italic" font-family="Georgia">First lit 1894</text>
</g>

<!-- stopped clock 7:24, pendulum case, secret niche -->
<g>
  <rect x="764" y="104" width="112" height="222" rx="16" fill="rgba(0,0,0,0.42)" filter="url(#soft)"/>
  <path d="M758 326 V158 a60 60 0 0 1 120 0 V326 q0 12 -12 12 h-96 q-12 0 -12 -12Z" fill="url(#woodDark)"/>
  <path d="M758 326 V158 a60 60 0 0 1 120 0 V326" fill="none" stroke="rgba(242,214,150,0.16)" stroke-width="3"/>
  <circle cx="818" cy="158" r="52" fill="url(#brass)"/>
  <circle cx="818" cy="158" r="46" fill="#f1e5c8"/>
  <circle cx="818" cy="158" r="46" fill="none" stroke="rgba(67,53,28,0.35)" stroke-width="2"/>
  ${Array.from({length: 60}, (_, i) => {
    const a = i * Math.PI / 30, big = i % 5 === 0;
    return `<line x1="${(818 + Math.sin(a) * (big ? 36 : 40)).toFixed(1)}" y1="${(158 - Math.cos(a) * (big ? 36 : 40)).toFixed(1)}" x2="${(818 + Math.sin(a) * 44).toFixed(1)}" y2="${(158 - Math.cos(a) * 44).toFixed(1)}" stroke="#43351c" stroke-width="${big ? 3 : 1.2}"/>`;
  }).join('')}
  <text x="818" y="130" text-anchor="middle" font-size="15" fill="#43351c" font-family="Georgia">12</text>
  <text x="850" y="164" text-anchor="middle" font-size="15" fill="#43351c" font-family="Georgia">3</text>
  <text x="818" y="198" text-anchor="middle" font-size="15" fill="#43351c" font-family="Georgia">6</text>
  <text x="786" y="164" text-anchor="middle" font-size="15" fill="#43351c" font-family="Georgia">9</text>
  <line x1="818" y1="158" x2="798" y2="181" stroke="#2b2b2b" stroke-width="6.5" stroke-linecap="round"/>
  <line x1="818" y1="158" x2="843" y2="192" stroke="#2b2b2b" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="818" cy="158" r="5.5" fill="url(#brass)"/>
  <polygon points="782,196 826,116 846,116 802,196" fill="url(#sheen)"/>
  <rect x="780" y="216" width="76" height="104" rx="8" fill="#140d05"/>
  <rect x="780" y="216" width="76" height="104" rx="8" fill="none" stroke="rgba(217,164,65,0.4)" stroke-width="2"/>
  ${pendulum}
  <polygon points="784,316 818,220 834,220 800,316" fill="url(#sheen)" opacity=".7"/>
  ${s.nicheOpen ? `
  <g>
    <rect x="856" y="232" width="34" height="72" rx="6" fill="#0a0703" stroke="rgba(217,164,65,0.55)" stroke-width="2"/>
    <path d="M890 232 l20 10 v62 l-20 -8 Z" fill="url(#woodDark)" stroke="rgba(242,214,150,0.25)"/>
    ${s.medalTaken ? '' : `
    <path d="M864 240 l9 20 l9 -20" fill="none" stroke="#b3402f" stroke-width="6"/>
    <circle cx="873" cy="276" r="14" fill="url(#brass)"/>
    <circle cx="873" cy="276" r="9.5" fill="none" stroke="#7a5510" stroke-width="1.8"/>
    <path d="M873 268 l2.4 5 5.4.7 -3.9 3.8 1 5.4 -4.9 -2.6 -4.9 2.6 1 -5.4 -3.9 -3.8 5.4 -.7 Z" fill="#7a5510"/>
    ${sparkle(892, 258, 8)}${sparkle(856, 292, 6, 1.2)}`}
  </g>` : ''}
</g>

<!-- desk: banker's lamp, open logbook, compass, drawer -->
<g>
  <ellipse cx="330" cy="636" rx="250" ry="26" fill="rgba(0,0,0,0.45)" filter="url(#soft)"/>
  <ellipse cx="320" cy="430" rx="300" ry="200" fill="url(#lampGlow)" opacity=".8">
    <animate attributeName="opacity" values="0.74;0.86;0.78;0.88;0.74" dur="4.6s" repeatCount="indefinite"/>
  </ellipse>
  <rect x="146" y="478" width="368" height="128" fill="url(#woodDark)"/>
  ${grain(156, 560, 348, 36, 3)}
  <rect x="128" y="452" width="404" height="26" rx="6" fill="url(#wood)"/>
  <rect x="128" y="452" width="404" height="5" rx="2.5" fill="rgba(255,230,180,0.28)"/>
  ${grain(140, 458, 380, 14, 2, 'rgba(0,0,0,0.16)')}
  <g style="transition:transform .6s cubic-bezier(.3,1.2,.4,1)" transform="translate(0 ${drawerY})">
    ${s.drawerOpen ? '<polygon points="176,494 370,494 388,462 194,462" fill="#1d1206"/><polygon points="194,462 388,462 388,470 194,470" fill="#3d2810"/><polygon points="176,494 194,462 194,470 176,502" fill="#543a18"/><polygon points="370,494 388,462 388,470 370,502" fill="#543a18"/><rect x="220" y="470" width="56" height="16" rx="3" fill="#d9c9a0" transform="rotate(-3 248 478)"/><path d="M228 476 q18-4 36 0" stroke="#8a7a55" stroke-width="1.8" fill="none"/><rect x="300" y="471" width="52" height="13" rx="3" fill="#2e5a50"/><rect x="300" y="471" width="52" height="4" fill="#d9a441" opacity=".7"/>' : ''}
    <rect x="168" y="494" width="210" height="62" rx="6" fill="#65431c" stroke="#33200c" stroke-width="3"/>
    ${grain(178, 502, 190, 46, 3, 'rgba(0,0,0,0.14)')}
    <rect x="182" y="506" width="182" height="38" rx="4" fill="none" stroke="rgba(242,198,109,.35)" stroke-width="2"/>
    <circle cx="273" cy="522" r="9" fill="none" stroke="url(#brass)" stroke-width="4.5"/>
    ${s.drawerOpen ? '' : '<path d="M264 540 v-8 a9 9 0 0 1 18 0 v8" fill="none" stroke="#c8d4d8" stroke-width="4.5"/><rect x="260" y="538" width="26" height="24" rx="5" fill="url(#brass)"/><circle cx="273" cy="547" r="4.2" fill="#43351c"/><path d="M273 547 v7" stroke="#43351c" stroke-width="3.4" stroke-linecap="round"/>'}
  </g>
  <rect x="398" y="494" width="96" height="62" rx="6" fill="#65431c" stroke="#33200c" stroke-width="3"/>
  <rect x="408" y="504" width="76" height="42" rx="4" fill="none" stroke="rgba(242,198,109,.3)" stroke-width="2"/>
  <circle cx="446" cy="525" r="8" fill="none" stroke="url(#brass)" stroke-width="4"/>
  <rect x="146" y="606" width="368" height="14" fill="#241708"/>
  <!-- banker's lamp -->
  <ellipse cx="228" cy="454" rx="34" ry="7" fill="#8a6d2f"/>
  <ellipse cx="228" cy="451" rx="26" ry="5" fill="url(#brass)"/>
  <path d="M228 452 v-44" stroke="#5d4718" stroke-width="9"/>
  <path d="M228 452 v-44" stroke="url(#brass)" stroke-width="5"/>
  <path d="M228 408 q-4-26 14-34" fill="none" stroke="#5d4718" stroke-width="8"/>
  <path d="M228 408 q-4-26 14-34" fill="none" stroke="url(#brass)" stroke-width="4.5"/>
  <path d="M196 376 h78 l16 36 h-110 Z" fill="#1f5c4d"/>
  <path d="M196 376 h78 l6 14 h-92 Z" fill="#2e7d68"/>
  <path d="M210 380 q26-6 52 0" stroke="rgba(200,255,230,0.5)" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="235" cy="413" rx="52" ry="9" fill="#ffe2a0"/>
  <circle cx="235" cy="406" r="58" fill="url(#lampGlow)">
    <animate attributeName="opacity" values="0.85;1;0.9;1;0.85" dur="3.8s" repeatCount="indefinite"/>
  </circle>
  <!-- open logbook with ribbon -->
  <g>
    <path d="M300 452 q52-14 104 0 v-30 q-52-14-104 0 Z" fill="#5d2f24"/>
    <path d="M306 448 q22-9 46-3 v-26 q-24-6-46 3 Z" fill="#f6ead0"/>
    <path d="M352 445 q24-6 46 3 v-26 q-22-9-46-3 Z" fill="#efe0bc"/>
    ${[0,1,2,3].map(i => `<path d="M314 ${430 + i * 5} q16-4 30-1 M360 ${429 + i * 5} q15-3 30 1" stroke="#8a7a55" stroke-width="1.7" fill="none"/>`).join('')}
    <path d="M352 445 l0 22 l6-6 l6 6 v-24" fill="#b3402f"/>
    <path d="M404 448 l36-34" stroke="#e8cf9a" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M440 414 q14-16 6-30 q-16 8-14 26 q1 8 8 4Z" fill="#e8e0cc" opacity=".92"/>
  </g>
  <!-- mug, inkwell, compass, scrolls -->
  <rect x="424" y="424" width="30" height="28" rx="5" fill="#27536b"/>
  <rect x="424" y="424" width="30" height="7" rx="3" fill="#9fd4e8" opacity=".5"/>
  <path d="M454 430 q18 8 0 16" fill="none" stroke="#27536b" stroke-width="5"/>
  <path d="M432 416 q5-9 0-16 M445 416 q5-9 0-16" stroke="#cfe6ff" fill="none" stroke-width="2.4" opacity=".75">
    <animate attributeName="opacity" values="0.35;0.85;0.35" dur="3.2s" repeatCount="indefinite"/>
  </path>
  <circle cx="492" cy="442" r="15" fill="url(#brass)"/>
  <circle cx="492" cy="442" r="11" fill="#f1e5c8"/>
  <path d="M492 442 l7-8 M492 442 l-6 7" stroke="#b3402f" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="492" cy="442" r="2.4" fill="#43351c"/>
  <g transform="rotate(-6 500 420)"><rect x="468" y="412" width="66" height="13" rx="6.5" fill="#e8d9b0"/><ellipse cx="468" cy="418" rx="5" ry="6.5" fill="#c9b37e"/></g>
</g>

<!-- fern hiding the brass key -->
<g>
  <ellipse cx="618" cy="690" rx="64" ry="12" fill="rgba(0,0,0,0.45)" filter="url(#soft)"/>
  ${fernFrond(-52, 128, '#256b4c')}${fernFrond(-34, 152, '#2c7a55')}${fernFrond(-14, 168, '#256b4c')}
  ${fernFrond(8, 162, '#31915f')}${fernFrond(30, 146, '#256b4c')}${fernFrond(50, 122, '#2c7a55')}
  <path d="M586 620 h64 l-9 62 h-46 Z" fill="#8a4a2c"/>
  <path d="M586 620 h64 l-3 20 h-58 Z" fill="#a55a34"/>
  <path d="M600 646 q18 8 36 0" stroke="rgba(0,0,0,0.3)" stroke-width="3" fill="none"/>
  <rect x="580" y="604" width="76" height="19" rx="5" fill="#a55a34"/>
  <rect x="580" y="604" width="76" height="5" rx="2.5" fill="rgba(255,220,180,0.3)"/>
  <ellipse cx="618" cy="606" rx="34" ry="6" fill="#2c1b0a"/>
  ${s.tookBrassKey ? '' : `<circle cx="644" cy="598" r="7.5" fill="none" stroke="#f2c66d" stroke-width="4.2"/><path d="M650 604 l15 13 M659 611 l8-2 M663 617 l8-2" stroke="#f2c66d" stroke-width="4.2" stroke-linecap="round"/>${sparkle(668, 592, 7)}`}
</g>

<!-- floor vent -->
<g>
  <rect x="700" y="566" width="118" height="52" rx="8" fill="#223336" stroke="#0c1618" stroke-width="3"/>
  <rect x="700" y="566" width="118" height="5" rx="2.5" fill="rgba(200,230,240,0.14)"/>
  ${[0,1,2].map(i => `<rect x="712" y="${578 + i * 13}" width="94" height="6" rx="3" fill="#0c1618"/><rect x="712" y="${578 + i * 13}" width="94" height="2" rx="1" fill="rgba(200,230,240,0.18)"/>`).join('')}
  ${[[708,574],[810,574],[708,610],[810,610]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${s.ventOpen ? '#5a6a6e' : 'url(#brass)'}"/><path d="M${x - 3} ${y} h6" stroke="#43351c" stroke-width="1.6"/>`).join('')}
  ${s.ventOpen ? '<rect x="700" y="566" width="118" height="52" rx="8" fill="#040b0c" opacity=".6"/><path d="M724 606 q20-10 44-2 l-4 10 q-22 6-40-2Z" fill="#6b5a34" opacity=".8"/>' : ''}
</g>

<!-- sleeping cat on the rug, breathing, tail flicking -->
<g class="catBreathe">
  <ellipse cx="512" cy="682" rx="66" ry="13" fill="rgba(0,0,0,0.4)" filter="url(#soft)"/>
  <path d="M556 664 q40 6 38-20 q-1-12-12-14" fill="none" stroke="#232328" stroke-width="11" stroke-linecap="round">
    <animate attributeName="d" values="M556 664 q40 6 38-20 q-1-12-12-14;M556 664 q42 2 40-24 q-1-13-13-15;M556 664 q40 6 38-20 q-1-12-12-14" dur="5s" repeatCount="indefinite"/>
  </path>
  <ellipse cx="512" cy="662" rx="56" ry="23" fill="#2b2b30"/>
  <path d="M482 646 q8 14 4 30 M506 642 q9 16 5 36 M532 646 q8 13 4 29" stroke="#1b1b20" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M470 648 q40-14 84 2" stroke="rgba(255,230,190,0.16)" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="464" cy="652" r="19" fill="#2b2b30"/>
  <path d="M450 640 l-5-15 14 7 M476 638 l4-15 10 11" fill="#2b2b30"/>
  <path d="M451 637 l-2-8 7 4 M477 635 l2-8 5 6" fill="#7a4a52"/>
  <path d="M452 654 q6 4 12 0" stroke="#c9b992" fill="none" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M446 662 l-16 3 M448 668 l-14 7" stroke="rgba(230,220,200,0.5)" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="492" cy="680" rx="17" ry="7" fill="#232328"/>
  <path d="M484 676 v7 M494 675 v8" stroke="#15151a" stroke-width="2.4"/>
  <circle cx="478" cy="668" r="4.6" fill="url(#brass)"/>
  <text x="440" y="622" font-size="17" fill="#cfe6ff" font-style="italic" font-family="Georgia" opacity=".8">z
    <animate attributeName="opacity" values="0;0.85;0" dur="3.6s" repeatCount="indefinite"/>
    <animate attributeName="y" values="626;606" dur="3.6s" repeatCount="indefinite"/></text>
  <text x="426" y="606" font-size="23" fill="#cfe6ff" font-style="italic" font-family="Georgia" opacity=".6">z
    <animate attributeName="opacity" values="0;0.7;0" dur="3.6s" begin="1.2s" repeatCount="indefinite"/>
    <animate attributeName="y" values="610;586" dur="3.6s" begin="1.2s" repeatCount="indefinite"/></text>
</g>

<!-- the door, its keypad, and the light beyond -->
<g>
  ${doorOpen ? '<polygon points="952,118 1124,118 1240,706 850,706" fill="#ffd98a" opacity=".36"><animate attributeName="opacity" values="0.2;0.42;0.34" dur="1.6s" repeatCount="indefinite"/></polygon><polygon points="990,140 1080,140 1160,690 940,690" fill="#fff3d0" opacity=".30" filter="url(#soft)"/>' : ''}
  <rect x="932" y="96" width="212" height="540" rx="12" fill="url(#woodDark)"/>
  <rect x="932" y="96" width="212" height="540" rx="12" fill="none" stroke="rgba(242,214,150,0.14)" stroke-width="3"/>
  <rect x="940" y="104" width="196" height="524" rx="10" fill="${doorOpen ? '#4a3416' : '#1d1206'}"/>
  ${doorOpen ? '<rect x="952" y="116" width="172" height="500" rx="8" fill="#ffd98a" opacity=".38"/><rect x="1000" y="116" width="124" height="500" fill="#fff3d0" opacity=".30" filter="url(#soft)"/>' : ''}
  <g class="doorLeaf" style="transform: ${doorOpen ? 'skewY(-4deg) scaleX(.32)' : 'none'}">
    <rect x="952" y="116" width="172" height="500" rx="8" fill="url(#doorWood)"/>
    ${[0,1,2,3].map(i => `<line x1="${986 + i * 36}" y1="120" x2="${986 + i * 36}" y2="612" stroke="rgba(0,0,0,0.20)" stroke-width="2.4"/>`).join('')}
    ${[0,1,2].map(i => `<rect x="976" y="${146 + i * 158}" width="124" height="128" rx="8" fill="rgba(0,0,0,0.16)" stroke="rgba(0,0,0,0.42)" stroke-width="5"/><rect x="988" y="${158 + i * 158}" width="100" height="104" rx="6" fill="rgba(255,230,180,0.04)" stroke="rgba(242,198,109,0.22)" stroke-width="2"/>`).join('')}
    <rect x="956" y="180" width="10" height="44" rx="4" fill="#2a2a2e"/><rect x="956" y="500" width="10" height="44" rx="4" fill="#2a2a2e"/>
    <circle cx="1096" cy="376" r="16" fill="url(#brass)"/>
    <circle cx="1090" cy="370" r="5" fill="#fff3d0" opacity=".9"/>
    <rect x="1083" y="398" width="26" height="42" rx="7" fill="url(#brass)"/>
    <circle cx="1096" cy="412" r="5.5" fill="#241708"/>
    <path d="M1096 412 l0 13" stroke="#241708" stroke-width="5" stroke-linecap="round"/>
    ${s.doorKeyTurned ? '' : `<path d="M952 296 q62 30 124 8" fill="none" stroke="#7d8a8e" stroke-width="8" stroke-dasharray="12 6" stroke-linecap="round"/>
    <path d="M952 296 q62 30 124 8" fill="none" stroke="#c8d4d8" stroke-width="3" stroke-dasharray="12 6" stroke-linecap="round" opacity=".7"/>
    <rect x="1066" y="292" width="22" height="26" rx="5" fill="url(#brass)"/><circle cx="1077" cy="303" r="4" fill="#43351c"/>`}
  </g>
  <rect x="952" y="612" width="172" height="5" fill="#ffd98a" opacity="${doorOpen ? 0 : 0.5}"/>
  <!-- keypad -->
  <g>
    <rect x="1152" y="300" width="74" height="128" rx="12" fill="#1a2a2d" stroke="#0c1618" stroke-width="3"/>
    <rect x="1152" y="300" width="74" height="6" rx="3" fill="rgba(200,230,240,0.14)"/>
    <rect x="1162" y="312" width="54" height="24" rx="5" fill="${s.keypadPowered ? '#0a1a12' : '#10181a'}"/>
    ${s.keypadPowered ? '<rect x="1162" y="312" width="54" height="24" rx="5" fill="#7fe8a8" opacity=".14"/>' : ''}
    <text x="1189" y="330" text-anchor="middle" font-size="15" font-family="Courier New" fill="${s.keypadPowered ? '#7fe8a8' : '#46565a'}">${s.keypadDone ? 'OPEN' : s.keypadPowered ? '····' : '----'}</text>
    ${[0,1,2].map(r => [0,1,2].map(c => `<circle cx="${1172 + c * 17}" cy="${356 + r * 19}" r="6.5" fill="#31484c" stroke="rgba(242,198,109,.4)"/><circle cx="${1170 + c * 17}" cy="${354 + r * 19}" r="2" fill="rgba(255,240,200,0.35)"/>`).join('')).join('')}
    <circle cx="1189" cy="414" r="4.5" fill="${s.keypadDone ? '#7fe8a8' : s.keypadPowered ? '#f2c66d' : '#5a3a3a'}">
      ${s.keypadPowered && !s.keypadDone ? '<animate attributeName="opacity" values="1;0.35;1" dur="1.6s" repeatCount="indefinite"/>' : ''}
    </circle>
  </g>
  <rect x="930" y="620" width="216" height="16" rx="5" fill="#241708"/>
</g>

<!-- cobweb in the top corner -->
<g stroke="rgba(220,235,240,0.30)" stroke-width="1.4" fill="none">
  <path d="M1280 52 L1218 0 M1280 88 L1184 0 M1280 124 L1150 0"/>
  <path d="M1246 26 q14 8 20 22 M1222 10 q22 12 30 34 M1198 2 q30 16 40 46"/>
</g>

<!-- atmosphere: warm wash, moon shaft, lamp cone, dust, vignette -->
<rect x="0" y="0" width="1280" height="720" fill="url(#warmWash)"/>
<polygon points="110,362 256,362 500,676 268,700" fill="#bfe0ff" opacity=".07" filter="url(#softer)"/>
<polygon points="196,414 274,414 420,640 90,640" fill="#ffd98a" opacity=".08" filter="url(#softer)"/>
<g fill="#ffe9bb">
  ${Array.from({length: 30}, (_, i) => {
    const x = 150 + ((i * 173) % 940), y = 120 + ((i * 97) % 460);
    return `<circle cx="${x}" cy="${y}" r="${1.2 + (i % 3) * 0.9}" opacity="${0.12 + (i % 4) * 0.09}"><animate attributeName="cy" values="${y};${y - 18};${y}" dur="${5 + (i % 5)}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x + 10};${x}" dur="${7 + (i % 4)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.06;0.42;0.06" dur="${4 + (i % 4)}s" repeatCount="indefinite"/></circle>`;
  }).join('')}
</g>
<rect x="0" y="0" width="1280" height="720" fill="url(#vignette)"/>

<!-- hotspots -->
${hotspot('window', 'Window — the sea, the moon, the light', 78, 60, 186, 300, 90)}
${hotspot('shelf', 'Bookshelf', 292, 168, 150, 360)}
${hotspot('painting', s.paintingMoved ? 'The painting, slid aside' : 'Painting — “First lit 1894”', paintingX - 8, 82, 268, 278)}
${s.paintingMoved ? hotspot('safe', s.safeOpen ? 'The open safe' : 'Wall safe — a rotary dial', 556, 124, 158, 176) : ''}
${hotspot('clock', s.medalTaken ? 'The clock, ticking again' : s.nicheOpen ? 'A niche behind the pendulum' : 'Stopped clock', 750, 92, 168, 252, 60)}
${hotspot('desk', 'The keeper’s desk', 128, 360, 404, 150)}
${hotspot('logbook', 'The keeper’s logbook, open', 294, 404, 150, 56, 10)}
${hotspot('drawer', s.drawerOpen ? 'Open drawer' : 'Locked desk drawer', 164, 490, 218, 70)}
${hotspot('plant', 'A very healthy fern', 548, 478, 150, 206)}
${hotspot('vent', s.ventOpen ? 'Open floor vent' : 'Floor vent, screwed shut', 696, 562, 126, 60)}
${hotspot('cat', 'The keeper’s cat, asleep', 438, 618, 168, 70, 30)}
${hotspot('keypad', 'Door keypad', 1148, 296, 82, 136)}
${hotspot('door', 'The door — chained, keyed, keypad-locked', 946, 110, 184, 512)}
</svg>`;
}

export const ITEM_ART = {
  brassKey: `<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="8" fill="none" stroke="#f2c66d" stroke-width="4"/><path d="M21 21 L38 38 M31 31 l7-2 M36 36 l7-2" stroke="#f2c66d" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#fff3d0"/></svg>`,
  screwdriver: `<svg viewBox="0 0 48 48"><rect x="8" y="8" width="16" height="10" rx="5" transform="rotate(45 16 13)" fill="#b3402f"/><path d="M22 22 L38 38" stroke="#c8d4d8" stroke-width="5" stroke-linecap="round"/><path d="M38 38 l4 4" stroke="#8fa5a0" stroke-width="4" stroke-linecap="round"/></svg>`,
  fuse: `<svg viewBox="0 0 48 48"><rect x="14" y="18" width="20" height="12" rx="6" fill="#9fd4e8" opacity=".85"/><rect x="8" y="20" width="7" height="8" fill="#d9a441"/><rect x="33" y="20" width="7" height="8" fill="#d9a441"/><path d="M17 24 h14" stroke="#43351c" stroke-width="2.4"/><path d="M18 20 q6-2 12 0" stroke="#ffffff" stroke-width="2" fill="none" opacity=".7"/></svg>`,
  ironKey: `<svg viewBox="0 0 48 48"><circle cx="14" cy="14" r="8" fill="none" stroke="#c8d4d8" stroke-width="4.5"/><path d="M20 20 L39 39 M32 32 l8-2 M37 37 l7-2" stroke="#c8d4d8" stroke-width="4.5" stroke-linecap="round"/><circle cx="11" cy="11" r="2" fill="#ffffff" opacity=".8"/></svg>`,
  note: `<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="3" fill="#f6ead0" transform="rotate(-4 24 24)"/><path d="M17 17 h15 M17 24 h15 M17 31 h9" stroke="#8a7a55" stroke-width="2.4"/></svg>`,
  medal: `<svg viewBox="0 0 48 48"><path d="M17 4 l7 14 l7-14" fill="none" stroke="#b3402f" stroke-width="6"/><circle cx="24" cy="30" r="13" fill="#d9a441"/><circle cx="24" cy="30" r="9" fill="none" stroke="#7a5510" stroke-width="1.8"/><path d="M24 23 l2.1 4.4 4.8.6 -3.5 3.3 .9 4.8 -4.3-2.3 -4.3 2.3 .9-4.8 -3.5-3.3 4.8-.6 Z" fill="#7a5510"/><circle cx="19" cy="25" r="2.4" fill="#fff3d0" opacity=".9"/></svg>`,
};
