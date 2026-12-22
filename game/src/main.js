// The Keeper's Study — game logic.
// Three locks: the desk drawer (brass key), the wall safe (rotary dial),
// and the door (keypad code + iron key). Clues hide in plain sight:
// a stopped clock, three leaning books, and the painting's plaque.
// A fourth, optional layer: the keeper's logbook points at the clock's
// pendulum, and winding it opens a secret niche with his medal.

import { roomSvg, ITEM_ART } from './scene.js';
import { sfx, setSound, soundOn } from './audio.js';

const $ = (id) => document.getElementById(id);
const DIAL_CODE = [7, 24, 3];
const KEYPAD_CODE = '1894';

const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm from the fern pot. It smells faintly of soil.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat-head, well used. The keeper fixed everything with this.' },
  note: { name: 'Keeper’s note', blurb: '“Safe: the hour it stopped, the minute it stopped, and the books that lean. Mind the cat.”' },
  fuse: { name: 'Glass fuse', blurb: 'Intact. Something in this room is dead without it.' },
  ironKey: { name: 'Iron key', blurb: 'Heavy and cold. This one means business — it fits the door.' },
  medal: { name: 'Keeper’s medal', short: 'Medal', blurb: 'For thirty years of keeping the light. He hid it where time stopped.' },
};

let s;
function freshState() {
  return {
    tookBrassKey: false, drawerOpen: false, paintingMoved: false,
    safeOpen: false, ventOpen: false, keypadPowered: false,
    keypadDone: false, doorKeyTurned: false, escaped: false,
    logRead: false, clockWound: false, nicheOpen: false, medalTaken: false,
    catPets: 0, justAdded: null,
    inventory: [], selected: null, moves: 0, hintsUsed: 0, hintStep: 0,
    startedAt: Date.now(), finishedAt: null,
  };
}
s = freshState();

const locksOpen = () => (s.drawerOpen ? 1 : 0) + (s.safeOpen ? 1 : 0) + (s.escaped ? 1 : 0);

function say(msg) { $('message').textContent = msg; }
function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2600);
}
function act() { s.moves++; renderStats(); }
function renderStats() {
  $('moves').textContent = s.moves;
  $('locks').textContent = `${locksOpen()} / 3`;
}
setInterval(() => {
  const end = s.finishedAt ?? Date.now();
  const sec = Math.max(0, Math.floor((end - s.startedAt) / 1000));
  $('timer').textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}, 500);

function give(id) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
  s.justAdded = id;
  setTimeout(() => { if (s.justAdded === id) s.justAdded = null; }, 750);
  renderInventory();
  toast(`Picked up: ${ITEMS[id].name}`);
  sfx.pick();
}
function renderInventory() {
  const slots = $('invSlots');
  slots.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const id = s.inventory[i];
    const d = document.createElement('div');
    d.className = 'slot' + (id ? ' filled' : '') + (id && s.selected === id ? ' selected' : '') +
      (id && s.justAdded === id ? ' pop' : '');
    if (id) {
      d.innerHTML = `${ITEM_ART[id]}<small>${ITEMS[id].short ?? ITEMS[id].name}</small>`;
      d.title = ITEMS[id].blurb;
      d.addEventListener('click', () => {
        s.selected = s.selected === id ? null : id;
        sfx.click();
        say(s.selected ? `${ITEMS[id].name} in hand. ${ITEMS[id].blurb}` : 'Back into the satchel it goes.');
        if (id === 'note') openNote();
        renderInventory();
      });
    }
    slots.appendChild(d);
  }
}

function render() {
  $('scene').innerHTML = roomSvg(s);
  bindHotspots();
  renderStats();
}

/* ---------- panels ---------- */
function openPanel(title, html, wide = false) {
  $('panelTitle').textContent = title;
  $('panelBody').innerHTML = html;
  $('panel').classList.toggle('wide', wide);
  $('panel').hidden = false;
}
function closePanel() { $('panel').hidden = true; }
$('panelClose').addEventListener('click', () => { sfx.click(); closePanel(); });

function openNote() {
  openPanel('The keeper’s note', `
    <div class="notePaper">Safe: <b>the hour it stopped</b>, <b>the minute it stopped</b>,
    and <b>the books that lean</b>.<br>Mind the cat. She knows things.</div>
    <p class="dim">The handwriting is steady. The keeper trusted this room more than his memory.</p>`);
}

function openLogbook() {
  const first = !s.logRead;
  s.logRead = true;
  sfx.page();
  openPanel('The keeper’s logbook', `
    <div class="logPaper">
      <p class="logDate">12 November — wind NW, sea moderate</p>
      <p>Lamp trimmed. M. asleep on the charts again. The clock stopped at
      7:24 and I have decided to let it. Some hours are worth keeping.</p>
      <p class="logDate">19 November — first frost</p>
      <p>Thirty years tonight since they pinned the medal on me. I have put it
      <b>where the stopped hour keeps it</b> — behind the pendulum, in the
      little niche. Wind the clock and it swings free. A man should have to
      restart time to earn his honours back.</p>
      <p class="logDate">30 November — gale, lamp lit early</p>
      <p>Ashore tomorrow. Drawer, safe and door all locked the way I like
      them: every clue in plain sight, for anyone patient enough to look.
      Mind the cat. She knows things.</p>
    </div>
    <p class="dim">${s.medalTaken
      ? 'The niche behind the pendulum stands empty now. The medal is yours to carry out.'
      : 'Behind the pendulum… the clock on the wall, the one stopped at 7:24.'}</p>`, true);
  if (first) toast('A secret, in plain sight');
}

function openKeypad(presetEntry = '') {
  if (!s.keypadPowered) {
    if (s.selected === 'fuse' || s.inventory.includes('fuse')) {
      s.keypadPowered = true; act(); sfx.unlock(); render();
      say('The fuse clicks into the slot beside the keypad. The display wakes: four empty digits.');
    } else {
      sfx.locked();
      openPanel('Door keypad', `<p>The display is dark. No power.</p>
        <p class="dim">There is an empty fuse slot on its side, and the faintest smell of burnt wire.</p>`);
      return;
    }
  }
  if (s.keypadDone) {
    openPanel('Door keypad', `<p>The display glows green: <b>OPEN</b>.</p>
      <p class="dim">One lock remains — the iron keyhole below the handle.</p>`);
    return;
  }
  let entry = presetEntry;
  openPanel('Door keypad', `
    <p>Four digits. The keeper would pick a year he could never forget.</p>
    <div class="keypadDisplay" id="kpDisp">${(entry + '····').slice(0, 4)}</div>
    <div class="keypadGrid" id="kpGrid">
      ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
      <button type="button" class="wide" data-k="C">CLEAR</button>
      <button type="button" data-k="0">0</button>
      <button type="button" class="wide" data-k="E">ENTER</button>
    </div>`);
  const disp = $('kpDisp');
  $('kpGrid').addEventListener('click', (e) => {
    const k = e.target.dataset?.k;
    if (!k) return;
    if (k === 'C') { entry = ''; sfx.beep(0); }
    else if (k === 'E') {
      act();
      if (entry === KEYPAD_CODE) {
        s.keypadDone = true; sfx.unlock(); render();
        say('A deep clunk inside the door. The keypad lock is open — now the iron key.');
        toast('Keypad lock open');
        closePanel();
        return;
      }
      sfx.denied();
      disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake');
      say('The keypad buzzes, unimpressed. Wrong year.');
      entry = '';
    } else if (entry.length < 4) {
      entry += k; sfx.beep(Number(k));
    }
    disp.textContent = (entry + '····').slice(0, 4);
  });
}

function openDial(preset = null) {
  if (s.safeOpen) {
    openPanel('Wall safe', `<p>Open and empty, apart from a smell of machine oil and old paper.</p>`);
    return;
  }
  let angle = preset?.angle ?? 0, seq = preset?.seq ? [...preset.seq] : [];
  openPanel('Wall safe — rotary dial', `
    <p>Turn the dial to a number, then press <b>SET</b>. Three numbers, in order.</p>
    <div class="dialWrap">
      <svg id="dialSvg" viewBox="0 0 200 200" aria-label="Safe dial">
        <circle cx="100" cy="100" r="92" fill="#1a2a2d" stroke="#d9a441" stroke-width="3"/>
        <g id="dialFace"></g>
        <polygon points="100,2 90,22 110,22" fill="#f2c66d"/>
        <circle cx="100" cy="100" r="26" fill="#263336" stroke="#d9a441" stroke-width="2.5"/>
        <circle cx="100" cy="100" r="7" fill="#d9a441"/>
      </svg>
      <div class="dialReadout" id="dialRead">0</div>
      <div class="dialSeq" id="dialSeq"><span>·</span><span>·</span><span>·</span></div>
      <div class="dialBtns">
        <button type="button" id="dialMinus">−1</button>
        <button type="button" id="dialPlus">+1</button>
        <button type="button" id="dialSet">SET NUMBER</button>
        <button type="button" id="dialClear">Clear</button>
      </div>
      <p class="dim">Drag the dial, scroll on it, or use ← → keys.</p>
    </div>`);
  const face = $('dialFace');
  let ticks = '';
  for (let n = 0; n < 40; n++) {
    const a = n * 9 * Math.PI / 180, big = n % 5 === 0;
    const r1 = big ? 66 : 74;
    ticks += `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * 84}" y2="${100 - Math.cos(a) * 84}" stroke="#e8cf9a" stroke-width="${big ? 3 : 1.6}"/>`;
    if (big) ticks += `<text x="${100 + Math.sin(a) * 52}" y="${104 - Math.cos(a) * 52}" text-anchor="middle" font-size="15" fill="#f3e9d2" font-family="Courier New">${n}</text>`;
  }
  face.innerHTML = ticks;
  const value = () => ((Math.round(angle / 9) % 40) + 40) % 40;
  face.style.transformOrigin = '100px 100px';
  face.style.transition = 'transform .24s cubic-bezier(.2,.9,.3,1.12)';
  const draw = () => {
    face.style.transform = `rotate(${-angle}deg)`;
    $('dialRead').textContent = value();
    $('dialSeq').innerHTML = [0, 1, 2].map(i =>
      `<span class="${seq[i] !== undefined ? 'filled' : ''}">${seq[i] ?? '·'}</span>`).join('');
  };
  const turn = (steps) => { angle += steps * 9; sfx.dialTick(); draw(); };
  $('dialPlus').addEventListener('click', () => turn(1));
  $('dialMinus').addEventListener('click', () => turn(-1));
  $('dialClear').addEventListener('click', () => { seq = []; sfx.click(); draw(); });
  $('dialSet').addEventListener('click', () => {
    act(); seq.push(value()); sfx.dialSet(); draw();
    if (seq.length === 3) {
      if (seq.every((v, i) => v === DIAL_CODE[i])) {
        s.safeOpen = true; sfx.unlock(); render();
        say('The safe sighs open. Inside: a heavy iron key, and a second note.');
        toast('Safe open — lock 2 of 3');
        give('ironKey');
        openPanel('Inside the safe', `
          <div class="notePaper">If you are reading this, the lamp is lit and I am ashore.<br>
          The door wants <b>the year the light first burned</b> — it is written under the painting,
          where it has always been. Then the iron key. Then home.</div>`);
      } else {
        sfx.denied();
        say('The dial spins free and resets. That was not the keeper’s combination.');
        seq = []; setTimeout(draw, 350);
      }
    }
  });
  const svg = $('dialSvg');
  let dragging = null;
  svg.addEventListener('pointerdown', (e) => {
    dragging = e.clientX; svg.setPointerCapture(e.pointerId);
    face.style.transition = 'none';
  });
  svg.addEventListener('pointermove', (e) => {
    if (dragging === null) return;
    const dx = e.clientX - dragging;
    if (Math.abs(dx) >= 7) { turn(Math.sign(dx)); dragging = e.clientX; }
  });
  const endDrag = () => {
    dragging = null;
    face.style.transition = 'transform .24s cubic-bezier(.2,.9,.3,1.12)';
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); turn(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  draw();
}

/* ---------- room interactions ---------- */
const ACTIONS = {
  window() {
    sfx.click();
    say('Moonlight on black water. The lamp turns, patient as ever. The window is painted shut — of course it is.');
  },
  shelf() {
    sfx.click();
    say('Charts, tide tables, three books leaning against the bookend like tired sailors. Everything else stands to attention.');
  },
  clock() {
    act();
    if (s.medalTaken) {
      sfx.click();
      say('The pendulum swings, the hands creep past 7:24. Time, restarted. The keeper would approve.');
      return;
    }
    if (s.nicheOpen) {
      s.medalTaken = true; render();
      say('You lift the keeper’s medal from its niche — thirty years of light, on a red ribbon.');
      toast('Secret found — the keeper’s medal');
      sfx.secret();
      give('medal');
      return;
    }
    if (s.logRead) {
      s.clockWound = true; s.nicheOpen = true; sfx.wind(); render();
      say('You wind the clock. The pendulum swings — and a little door clicks open beside it. Something gold glints inside.');
      toast('The pendulum swings… a niche opens');
      return;
    }
    sfx.click();
    say('The clock stopped at 7:24 and nobody wound it again. The pendulum hangs perfectly still. The keeper’s logbook might say why.');
  },
  logbook() { act(); openLogbook(); },
  painting() {
    act();
    if (!s.paintingMoved) {
      s.paintingMoved = true; sfx.slide(); render();
      say('The painting slides aside on hidden runners. Behind it: a wall safe with a rotary dial.');
      toast('A safe, hidden in plain sight');
    } else {
      say('“First lit 1894”, says the plaque. The keeper painted his own lighthouse, badly and with love.');
    }
  },
  safe() { sfx.click(); openDial(); },
  desk() {
    sfx.click();
    say('Logbooks, a cold mug of tea, charts weighted with a brass compass. The keeper’s logbook lies open — and the top drawer has a padlock hasp.');
  },
  drawer() {
    act();
    if (s.drawerOpen) { say('The drawer holds logbooks and a smell of cedar. You already took what mattered.'); return; }
    if (s.selected === 'brassKey' || s.inventory.includes('brassKey')) {
      s.drawerOpen = true; sfx.drawer(); render();
      say('The brass key turns sweetly. Inside: a screwdriver, and the keeper’s note.');
      toast('Drawer open — lock 1 of 3');
      give('screwdriver'); give('note');
      openNote();
    } else {
      sfx.locked();
      say('Locked. A small brass padlock, and no key in sight. The keeper kept spares in odd places.');
    }
  },
  plant() {
    act();
    if (!s.tookBrassKey) {
      s.tookBrassKey = true; render();
      say('You part the fern fronds — and there, pressed into the soil, a small brass key.');
      give('brassKey');
    } else {
      say('The fern is thriving. Someone waters it with leftover tea, judging by the smell.');
    }
  },
  vent() {
    act();
    if (s.ventOpen) { say('The vent is empty now, just warm dust and darkness.'); return; }
    if (s.selected === 'screwdriver' || s.inventory.includes('screwdriver')) {
      s.ventOpen = true; sfx.screw(); render();
      say('Four screws out, and the vent cover comes away. Taped inside, in oilcloth: a glass fuse.');
      give('fuse');
    } else {
      sfx.locked();
      say('A floor vent, screwed shut at four corners. Something glints behind the slats.');
    }
  },
  cat() {
    sfx.cat();
    s.catPets++;
    if (s.catPets === 3) {
      say('She rolls over, just once. Her collar tag catches the lamplight: “M. — mind the clock.” Then she is asleep again.');
    } else if (s.medalTaken) {
      say('The cat opens one eye, sees the medal, and purrs like a small engine. Approval, of a sort.');
    } else {
      say('The cat opens one eye, judges you, and goes back to sleep. She knows things. She is not telling.');
    }
  },
  keypad() { sfx.click(); openKeypad(); },
  door() {
    act();
    if (s.escaped) return;
    if (!s.keypadDone) {
      sfx.locked();
      say('Chained, keyed, and keypad-locked. The keeper did not believe in half measures. The keypad first.');
      return;
    }
    if (s.selected === 'ironKey' || s.inventory.includes('ironKey')) {
      s.doorKeyTurned = true; s.escaped = true; s.finishedAt = Date.now();
      sfx.door(); render(); renderStats();
      setTimeout(() => {
        sfx.win();
        const sec = Math.floor((s.finishedAt - s.startedAt) / 1000);
        $('winStats').textContent =
          `Escaped in ${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, '0')}s · ${s.moves} actions · ${s.hintsUsed} hint${s.hintsUsed === 1 ? '' : 's'}` +
          (s.medalTaken ? ' · secret found' : '');
        document.querySelector('.winNote').textContent = s.medalTaken
          ? 'Salt air, gulls, and the keeper’s medal in your pocket. He hid it where time stopped — and you restarted time.'
          : 'Salt air, gulls, and the lamp turning above you. Not a bad way to end the night.';
        $('winScreen').hidden = false;
      }, 900);
      say('The iron key turns like it was oiled yesterday. The chain falls. Night air rushes in.');
    } else {
      sfx.locked();
      say('The keypad glows green, but the iron keyhole below the handle still wants its key.');
    }
  },
};

function bindHotspots() {
  const tip = $('tooltip'), wrap = $('roomWrap');
  document.querySelectorAll('.hotspot').forEach((el) => {
    const go = () => ACTIONS[el.dataset.action]?.();
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    el.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      tip.textContent = el.dataset.label;
      tip.style.left = `${e.clientX - r.left}px`;
      tip.style.top = `${e.clientY - r.top}px`;
      tip.hidden = false;
    });
    el.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
}

/* ---------- hints, chrome, keys ---------- */
const HINTS = [
  'The keeper kept spare keys in odd places. Something in this room is alive and well watered.',
  'A brass key opens a brass padlock. The desk drawer is waiting.',
  'Read the note. Then look at the painting — and what it might be hiding.',
  'The safe wants three numbers: the stopped clock gives two, the bookshelf gives the third.',
  '7, then 24, then count the books that lean. Set each number on the dial.',
  'The keypad is dead. A fuse would wake it — and something glints behind the floor vent.',
  'Screwdriver, vent, fuse, keypad. In that order.',
  'The door code is a year, written where it has always been: under the painting.',
  '1894 on the keypad, then the iron key from the safe. Home.',
  'One secret remains: read the logbook on the desk, then wind the stopped clock.',
];
$('hintBtn').addEventListener('click', () => {
  s.hintsUsed++;
  const hint = HINTS[Math.min(s.hintStep, HINTS.length - 1)];
  s.hintStep++;
  sfx.click();
  openPanel('A nudge from the keeper', `<p>${hint}</p>
    <p class="dim">Hint ${Math.min(s.hintStep, HINTS.length)} of ${HINTS.length}. No shame in it — the cat needed three.</p>`);
});
$('soundBtn').addEventListener('click', (e) => {
  setSound(!soundOn());
  e.currentTarget.textContent = soundOn() ? 'Sound on' : 'Sound off';
  e.currentTarget.setAttribute('aria-pressed', String(soundOn()));
  if (soundOn()) sfx.click();
});
function restart() {
  s = freshState();
  closePanel();
  $('winScreen').hidden = true;
  render(); renderInventory();
  say('Click around the room. Everything you find goes into your satchel.');
}
$('restartBtn').addEventListener('click', restart);
$('againBtn').addEventListener('click', restart);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePanel();
  if (!$('panel').hidden && $('dialSvg')) {
    if (e.key === 'ArrowRight') $('dialPlus')?.click();
    if (e.key === 'ArrowLeft') $('dialMinus')?.click();
  }
  const n = Number(e.key);
  if (n >= 1 && n <= s.inventory.length) {
    const id = s.inventory[n - 1];
    s.selected = s.selected === id ? null : id;
    renderInventory();
  }
});

/* ---------- screenshot states (?shot=…) ---------- */
function applyShot(name) {
  if (name === 'start') return;
  s.tookBrassKey = true; s.drawerOpen = true; s.logRead = true;
  s.inventory = ['brassKey', 'screwdriver', 'note'];
  s.moves = 6;
  s.startedAt = Date.now() - 134000;
  if (name === 'cover') {
    render(); renderInventory();
    say('The drawer is open, the note read. The painting, though — paintings in this room slide.');
    return;
  }
  if (name === 'drawer') { render(); renderInventory(); openNote(); return; }
  s.paintingMoved = true; s.ventOpen = true;
  s.inventory.push('fuse'); s.moves = 14;
  s.startedAt = Date.now() - 286000;
  if (name === 'safe') {
    render(); renderInventory();
    say('The hour it stopped, the minute it stopped, and the books that lean…');
    openDial({ seq: [7, 24], angle: 27 });
    return;
  }
  s.safeOpen = true; s.keypadPowered = true;
  s.inventory.push('ironKey'); s.moves = 21;
  s.startedAt = Date.now() - 431000;
  if (name === 'keypad') {
    render(); renderInventory();
    say('The year the light first burned. It is written under the painting.');
    openKeypad('189');
    return;
  }
  s.clockWound = true; s.nicheOpen = true; s.medalTaken = true;
  s.inventory.push('medal'); s.moves = 26;
  s.startedAt = Date.now() - 512000;
  if (name === 'logbook') {
    render(); renderInventory();
    say('Secret found: the keeper’s medal, hidden where time stopped.');
    openLogbook();
    return;
  }
  if (name === 'win') {
    s.keypadDone = true; s.doorKeyTurned = true; s.escaped = true;
    s.finishedAt = s.startedAt + 8 * 60 * 1000 + 42000; s.moves = 29;
    render(); renderInventory();
    $('winStats').textContent = 'Escaped in 8m 42s · 29 actions · 1 hint · secret found';
    document.querySelector('.winNote').textContent =
      'Salt air, gulls, and the keeper’s medal in your pocket. He hid it where time stopped — and you restarted time.';
    $('winScreen').hidden = false;
    return;
  }
  render(); renderInventory();
}

render();
renderInventory();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
