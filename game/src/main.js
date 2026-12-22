// The Keeper's Study — game logic.
// Three locks: the desk drawer (brass key), the wall safe (rotary dial),
// and the door (keypad code + iron key). Clues hide in plain sight:
// a stopped clock, three leaning books, and the painting's plaque.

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
};

let s;
function freshState() {
  return {
    tookBrassKey: false, drawerOpen: false, paintingMoved: false,
    safeOpen: false, ventOpen: false, keypadPowered: false,
    keypadDone: false, doorKeyTurned: false, escaped: false,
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
  renderInventory();
  toast(`Picked up: ${ITEMS[id].name}`);
  sfx.pick();
}
function renderInventory() {
  const slots = $('invSlots');
  slots.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const id = s.inventory[i];
    const d = document.createElement('div');
    d.className = 'slot' + (id ? ' filled' : '') + (id && s.selected === id ? ' selected' : '');
    if (id) {
      d.innerHTML = `${ITEM_ART[id]}<small>${ITEMS[id].name}</small>`;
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
function openPanel(title, html) {
  $('panelTitle').textContent = title;
  $('panelBody').innerHTML = html;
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

function openKeypad() {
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
  let entry = '';
  openPanel('Door keypad', `
    <p>Four digits. The keeper would pick a year he could never forget.</p>
    <div class="keypadDisplay" id="kpDisp">····</div>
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

function openDial() {
  if (s.safeOpen) {
    openPanel('Wall safe', `<p>Open and empty, apart from a smell of machine oil and old paper.</p>`);
    return;
  }
  let angle = 0, seq = [];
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
  const draw = () => {
    face.setAttribute('transform', `rotate(${-angle} 100 100)`);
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
  svg.addEventListener('pointerdown', (e) => { dragging = e.clientX; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => {
    if (dragging === null) return;
    const dx = e.clientX - dragging;
    if (Math.abs(dx) >= 7) { turn(Math.sign(dx)); dragging = e.clientX; }
  });
  svg.addEventListener('pointerup', () => { dragging = null; });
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
    sfx.click();
    say('The clock stopped at 7:24 and nobody wound it again. The pendulum hangs perfectly still.');
  },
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
    say('Logbooks, a cold mug of tea, charts weighted with a brass compass. The top drawer has a padlock hasp.');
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
    say('The cat opens one eye, judges you, and goes back to sleep. She knows things. She is not telling.');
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
          `Escaped in ${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, '0')}s · ${s.moves} actions · ${s.hintsUsed} hint${s.hintsUsed === 1 ? '' : 's'}`;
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
  s.tookBrassKey = true; s.drawerOpen = true;
  s.inventory = ['brassKey', 'screwdriver', 'note'];
  s.moves = 6;
  if (name === 'drawer') { render(); renderInventory(); openNote(); return; }
  s.paintingMoved = true; s.ventOpen = true;
  s.inventory.push('fuse'); s.moves = 14;
  if (name === 'safe') { render(); renderInventory(); openDial(); return; }
  s.safeOpen = true; s.keypadPowered = true;
  s.inventory.push('ironKey'); s.moves = 21;
  if (name === 'keypad') { render(); renderInventory(); openKeypad(); return; }
  if (name === 'win') {
    s.keypadDone = true; s.doorKeyTurned = true; s.escaped = true;
    s.finishedAt = s.startedAt + 8 * 60 * 1000 + 42000; s.moves = 24;
    render(); renderInventory();
    $('winStats').textContent = 'Escaped in 8m 42s · 24 actions · 1 hint';
    $('winScreen').hidden = false;
    return;
  }
  render(); renderInventory();
}

render();
renderInventory();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
