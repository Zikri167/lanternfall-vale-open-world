// Lanternfall Vale — the keeper's long road. One continuous valley to cross
// on foot and by post scooter, five giant beacons to light before nightfall,
// and a festival waiting at the end of the golden road.

import { WORLD, LANDMARKS, ROADS, FESTIVAL, OIL_DEPOT, SCOOTER_HOME, PARCEL_HOUSES, groundKind, makeRng } from './world-data.js';
import { paintGround, paintProps, paintHouses, paintAllLandmarks, paintRouteGlow } from './terrain-painter.js';
import { drawWren, drawScooter, drawVillager, drawSpeechBubble, drawSheep, drawRabbit, drawBird } from './actors.js';
import { VIEW_W, VIEW_H, drawTracker, drawCompass, drawScoreChip, drawMinimap, drawGauges, drawPrompt, drawSideTallies, drawParchmentMap, drawTitleCard, drawEndCard, drawHelpCard } from './hud.js';
import { wakeAudio, sfx, setEngine } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const BEACONS = LANDMARKS.filter((l) => l.beacon);

function freshState() {
  return {
    mode: 'title', // title | play | won | lost
    t: 0, elapsed: 0, timeLeft: 720, dayPhase: 0.16,
    player: { x: 780, y: 1640, vx: 0, vy: 0, face: 1, walk: 0, moving: false },
    scooter: { x: SCOOTER_HOME.x, y: SCOOTER_HOME.y, angle: -0.4, speed: 0 },
    riding: false, stamina: 1, sprinting: false, lanternOn: true,
    hasOil: false, lit: new Set(), beaconsLit: 0,
    parcels: 0, carryingParcel: false, fireflies: 0, photos: 0, photographed: new Set(),
    score: 0, heading: -Math.PI / 2, prompt: '', dialog: null,
    mapOpen: false, journalOpen: false, helpOpen: false, paused: false,
    beaconHold: 0, holdTarget: null, toast: '', toastT: 0, flashT: 0,
    questTitle: 'THE LONG ROAD', questLine: '', objective: { x: OIL_DEPOT.x, y: OIL_DEPOT.y, name: OIL_DEPOT.name },
    cam: { x: 780, y: 1560, zoom: 0.66 },
  };
}
let S = freshState();

// Villagers with somewhere to be and something to say.
const NPC_DEFS = [
  { name: 'Pippa', x: 520, y: 1420, home: [520, 1420], look: 0, line: 'The beacons, Wren! Light them all!' },
  { name: 'Baker Jo', x: 760, y: 1720, home: [760, 1720], look: 1, line: 'Roads are fastest, love. Trust Moth.' },
  { name: 'Old Tam', x: 1980, y: 1360, home: [1980, 1360], look: 2, line: 'Kingsbridge has stood a hundred years.' },
  { name: 'Moss', x: 1080, y: 1980, home: [1080, 1980], look: 3, line: 'The festival lanterns are ready for you!' },
  { name: 'Sister Ember', x: 3060, y: 2060, home: [3060, 2060], look: 4, line: 'First flame remembers every keeper.' },
  { name: 'Captain Rue', x: 1700, y: 2420, home: [1700, 2420], look: 5, line: 'Mirror Lake is calm tonight, keeper.' },
  { name: 'Astronomer Vale', x: 1920, y: 560, home: [1920, 560], look: 1, line: 'The dome sees the whole valley glow.' },
  { name: 'Fisher Nan', x: 3720, y: 1320, home: [3720, 1320], look: 0, line: 'Tidewatch first, or last? Your road.' },
];
let npcs = NPC_DEFS.map((d, i) => ({ ...d, tx: d.x, ty: d.y, wait: i * 1.7, moving: false, phase: i * 2.3 }));

const sheep = [];
const rabbits = [];
{
  const rng = makeRng(99);
  for (let i = 0; i < 9; i++) sheep.push({ x: 300 + rng() * 900, y: 1900 + rng() * 500, phase: rng() * 9 });
  for (let i = 0; i < 7; i++) rabbits.push({ x: 400 + rng() * 1600, y: 1100 + rng() * 1100, phase: rng() * 9 });
}
const fireflySpots = [
  [900, 1200], [1300, 900], [1700, 1900], [2300, 1100], [2700, 1600], [3100, 900],
  [3500, 2100], [1200, 2400], [2100, 2300], [600, 2100], [3400, 1400], [2400, 600],
].map(([x, y], i) => ({ x, y, got: false, phase: i * 1.37 }));

let particles = [];
const birds = Array.from({ length: 9 }, (_, i) => ({ x: (i * 613) % WORLD.w, y: 300 + (i * 271) % 1600, phase: i * 1.9, speed: 46 + (i % 4) * 14 }));

const keys = new Set();
let mouse = { x: VIEW_W / 2, y: VIEW_H / 2, down: false };

addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  wakeAudio();
  if (S.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) startGame();
  else if ((S.mode === 'won' || S.mode === 'lost') && e.code === 'KeyR') { S = freshState(); resetActors(); startGame(); }
  else if (S.mode === 'play') {
    if (e.code === 'KeyM') { S.mapOpen = !S.mapOpen; S.journalOpen = false; }
    if (e.code === 'Tab') { S.journalOpen = !S.journalOpen; S.mapOpen = false; }
    if (e.code === 'Escape') { S.mapOpen = false; S.journalOpen = false; S.helpOpen = false; }
    if (e.code === 'KeyH') S.helpOpen = !S.helpOpen;
    if (e.code === 'KeyP') S.paused = !S.paused;
    if (e.code === 'KeyF') S.lanternOn = !S.lanternOn;
    if (e.code === 'KeyR') { S.player.x = 780; S.player.y = 1640; if (S.riding) dismount(); toast('Back at Brambleford lane'); }
    if (e.code === 'KeyC') takePhoto();
    if (e.code === 'KeyE') interactTap();
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) / r.width * VIEW_W;
  mouse.y = (e.clientY - r.top) / r.height * VIEW_H;
});
canvas.addEventListener('pointerdown', () => { mouse.down = true; wakeAudio(); if (S.mode === 'title') startGame(); });
addEventListener('pointerup', () => { mouse.down = false; });

function resetActors() {
  npcs = NPC_DEFS.map((d, i) => ({ ...d, tx: d.x, ty: d.y, wait: i * 1.7, moving: false, phase: i * 2.3 }));
  for (const f of fireflySpots) f.got = false;
  particles = [];
}
function startGame() { S.mode = 'play'; toast('Fetch lamp oil at the depot, keeper'); }
function toast(msg) { S.toast = msg; S.toastT = 3.4; statusEl.textContent = msg; }

function nightFactor() {
  const p = S.dayPhase;
  if (p < 0.62) return 0;
  if (p > 0.92) return 1;
  return (p - 0.62) / 0.3;
}
function duskFactor() {
  const p = S.dayPhase;
  return Math.max(0, 1 - Math.abs(p - 0.74) / 0.22);
}

// --- Route finding over the road graph, for the golden thread. ---
const graphNodes = [];
const graphEdges = new Map();
{
  const seen = new Map();
  const nodeFor = (x, y) => {
    const key = Math.round(x / 60) + ',' + Math.round(y / 60);
    if (seen.has(key)) return seen.get(key);
    const id = graphNodes.length;
    graphNodes.push({ x, y }); seen.set(key, id); graphEdges.set(id, []);
    return id;
  };
  for (const road of ROADS) {
    let prev = null;
    for (const [x, y] of road) {
      const id = nodeFor(x, y);
      if (prev !== null && prev !== id) {
        const w = Math.hypot(graphNodes[id].x - graphNodes[prev].x, graphNodes[id].y - graphNodes[prev].y);
        graphEdges.get(prev).push([id, w]); graphEdges.get(id).push([prev, w]);
      }
      prev = id;
    }
  }
  // Stitch near junctions the polylines only pass close to.
  for (let i = 0; i < graphNodes.length; i++) for (let j = i + 1; j < graphNodes.length; j++) {
    const d = Math.hypot(graphNodes[i].x - graphNodes[j].x, graphNodes[i].y - graphNodes[j].y);
    if (d < 460) { graphEdges.get(i).push([j, d]); graphEdges.get(j).push([i, d]); }
  }
}
function nearestNode(x, y) {
  let best = 0, bd = 1e18;
  graphNodes.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}
function routePoints(fromX, fromY, toX, toY) {
  const start = nearestNode(fromX, fromY), goal = nearestNode(toX, toY);
  const dist = new Array(graphNodes.length).fill(Infinity);
  const prev = new Array(graphNodes.length).fill(-1);
  dist[start] = 0;
  const open = [start];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    const u = open.splice(bi, 1)[0];
    if (u === goal) break;
    for (const [v, w] of graphEdges.get(u)) {
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; open.push(v); }
    }
  }
  const pts = [[fromX, fromY]];
  const chain = [];
  let cur = goal;
  while (cur !== -1) { chain.unshift(graphNodes[cur]); cur = prev[cur]; }
  for (const n of chain) pts.push([n.x, n.y]);
  pts.push([toX, toY]);
  return pts;
}

// --- Quest logic. ---
function updateQuest() {
  if (!S.hasOil) {
    S.questTitle = 'THE LONG ROAD';
    S.questLine = 'Fetch lamp oil at the depot in Brambleford';
    S.objective = { x: OIL_DEPOT.x, y: OIL_DEPOT.y, name: OIL_DEPOT.name };
  } else if (S.beaconsLit < 5) {
    let best = null, bd = 1e18;
    for (const b of BEACONS) {
      if (S.lit.has(b.id)) continue;
      const d = Math.hypot(b.x - S.player.x, b.y - S.player.y);
      if (d < bd) { bd = d; best = b; }
    }
    S.questTitle = 'LIGHT THE BEACONS';
    S.questLine = 'Light the beacon at ' + best.name + ' (' + S.beaconsLit + '/5)';
    S.objective = { x: best.x, y: best.y, name: best.name };
  } else {
    S.questTitle = 'HOME BEFORE DARK';
    S.questLine = 'Return to Festival Plaza \u2014 the valley glows!';
    S.objective = { x: FESTIVAL.x, y: FESTIVAL.y, name: FESTIVAL.name };
  }
}

function nearestBeacon() {
  let best = null, bd = 1e18;
  for (const b of BEACONS) {
    const d = Math.hypot(b.x - S.player.x, b.y - S.player.y);
    if (d < bd) { bd = d; best = b; }
  }
  return { beacon: best, dist: bd };
}

function interactTap() {
  const p = S.player;
  if (S.riding) { dismount(); return; }
  if (!S.hasOil && Math.hypot(p.x - OIL_DEPOT.x, p.y - OIL_DEPOT.y) < 190) {
    S.hasOil = true; S.score += 50; sfx.pickup();
    toast('Lamp oil aboard! Now the five beacons.');
    burst(p.x, p.y - 80, '#ffd76a', 22);
    return;
  }
  if (Math.hypot(p.x - S.scooter.x, p.y - S.scooter.y) < 150) { mount(); return; }
  if (S.carryingParcel) {
    const house = PARCEL_HOUSES[S.parcels];
    if (house && Math.hypot(p.x - house.x, p.y - house.y) < 200) {
      S.carryingParcel = false; S.parcels++; S.score += 150; sfx.parcel();
      toast('Parcel delivered to ' + house.who + ' (' + S.parcels + '/3)');
      burst(p.x, p.y - 80, '#ff9ecb', 20);
      return;
    }
  } else if (S.parcels < 3 && Math.hypot(p.x - 620, p.y - 1560) < 230) {
    S.carryingParcel = true; sfx.pickup();
    toast('Parcel for ' + PARCEL_HOUSES[S.parcels].who + ' \u2014 follow the pink ring on the map');
    return;
  }
}

function mount() {
  S.riding = true; sfx.mount();
  toast('Riding Moth \u2014 W to roll, A/D to steer, E to hop off');
}
function dismount() {
  S.riding = false; setEngine(false, 0);
  S.player.x = S.scooter.x - Math.sin(S.scooter.angle) * 70;
  S.player.y = S.scooter.y + Math.cos(S.scooter.angle) * 70 + 30;
  S.scooter.speed = 0;
}

function takePhoto() {
  let best = null, bd = 1e18;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - S.player.x, lm.y - S.player.y);
    if (d < bd) { bd = d; best = lm; }
  }
  if (best && bd < 560 && !S.photographed.has(best.id)) {
    S.photographed.add(best.id); S.photos++; S.score += 100;
    S.flashT = 0.28; sfx.photo();
    toast('Photographed ' + best.name + ' (' + S.photos + '/4)');
  } else if (best && S.photographed.has(best.id)) toast('Already in the album: ' + best.name);
  else toast('Move closer to a landmark to photograph it');
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 220;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90, life: 0.9 + Math.random() * 0.7, color, r: 3 + Math.random() * 5 });
  }
}

// --- Movement with ground feel: roads sing, sand and snow drag. ---
function groundSpeedFactor(x, y, riding) {
  const kind = groundKind(x, y);
  if (kind === 'road') return riding ? 1.25 : 1.12;
  if (kind === 'sand') return riding ? 0.42 : 0.68;
  if (kind === 'snow') return riding ? 0.5 : 0.72;
  if (kind === 'water') return riding ? 0.3 : 0.45;
  if (kind === 'sea') return 0.22;
  if (kind === 'beach') return riding ? 0.55 : 0.8;
  return riding ? 0.78 : 1;
}

function update(dt) {
  S.t += dt;
  if (S.toastT > 0) S.toastT -= dt;
  if (S.flashT > 0) S.flashT -= dt;
  updateNpcs(dt);
  updateParticles(dt);
  for (const b of birds) { b.x += b.speed * dt; b.y += Math.sin(S.t * 0.7 + b.phase) * 12 * dt; if (b.x > WORLD.w + 80) b.x = -80; }
  if (S.mode === 'title') {
    S.cam.x = 1500 + Math.sin(S.t * 0.07) * 850;
    S.cam.y = 1380 + Math.cos(S.t * 0.05) * 380;
    S.cam.zoom = 0.52;
    S.dayPhase = 0.7;
    updateQuest();
    return;
  }
  if (S.mode !== 'play' || S.paused || S.mapOpen || S.journalOpen || S.helpOpen) { setEngine(false, 0); return; }

  S.elapsed += dt;
  S.timeLeft -= dt;
  S.dayPhase = 0.16 + (1 - S.timeLeft / 720) * 0.84;
  if (S.timeLeft <= 0) { S.timeLeft = 0; S.mode = 'lost'; setEngine(false, 0); return; }

  const p = S.player;
  if (S.riding) {
    const sc = S.scooter;
    const throttle = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 0.55 : 0);
    const steer = (keys.has('KeyA') || keys.has('ArrowLeft') ? -1 : 0) + (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
    const factor = groundSpeedFactor(sc.x, sc.y, true);
    const maxSpeed = 620 * factor;
    if (throttle > 0) sc.speed += 430 * dt * (1 - sc.speed / (maxSpeed + 1));
    else if (throttle < 0) sc.speed += 560 * throttle * dt;
    else sc.speed -= sc.speed * 0.55 * dt;
    sc.speed = Math.max(-170, Math.min(760, sc.speed));
    if (Math.abs(sc.speed) > maxSpeed + 40) sc.speed -= (Math.abs(sc.speed) - maxSpeed) * 1.6 * dt * Math.sign(sc.speed);
    sc.angle += steer * dt * (1.55 * Math.min(1, Math.abs(sc.speed) / 260 + 0.12)) * (sc.speed < 0 ? -1 : 1);
    sc.x += Math.cos(sc.angle) * sc.speed * dt;
    sc.y += Math.sin(sc.angle) * sc.speed * dt;
    sc.x = Math.max(70, Math.min(WORLD.w - 70, sc.x));
    sc.y = Math.max(90, Math.min(WORLD.h - 60, sc.y));
    p.x = sc.x; p.y = sc.y;
    S.heading = sc.angle;
    if (Math.cos(sc.angle) !== 0) p.face = Math.cos(sc.angle) >= 0 ? 1 : -1;
    setEngine(true, sc.speed / 700);
    if (Math.abs(sc.speed) > 240 && Math.random() < 0.65) {
      particles.push({ x: sc.x - Math.cos(sc.angle) * 60, y: sc.y - Math.sin(sc.angle) * 60 + 14, vx: -Math.cos(sc.angle) * 70 + (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, life: 0.7, color: 'rgba(232,210,170,0.8)', r: 6 + Math.random() * 9 });
    }
    S.stamina = Math.min(1, S.stamina + dt * 0.14);
  } else {
    let dx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    let dy = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    if (mouse.down) {
      const wx = S.cam.x + (mouse.x - VIEW_W / 2) / S.cam.zoom;
      const wy = S.cam.y + (mouse.y - VIEW_H / 2) / S.cam.zoom;
      const d = Math.hypot(wx - p.x, wy - p.y);
      if (d > 60) { dx = (wx - p.x) / d; dy = (wy - p.y) / d; }
    }
    const len = Math.hypot(dx, dy);
    p.moving = len > 0;
    S.sprinting = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && p.moving && S.stamina > 0.02;
    if (S.sprinting) S.stamina = Math.max(0, S.stamina - dt * 0.24);
    else S.stamina = Math.min(1, S.stamina + dt * 0.16);
    if (p.moving) {
      dx /= len; dy /= len;
      const speed = (S.sprinting ? 430 : 252) * groundSpeedFactor(p.x, p.y, false);
      p.vx += (dx * speed - p.vx) * Math.min(1, dt * 9);
      p.vy += (dy * speed - p.vy) * Math.min(1, dt * 9);
      S.heading = Math.atan2(dy, dx);
      if (dx !== 0) p.face = dx > 0 ? 1 : -1;
      p.walk += dt * (S.sprinting ? 13.5 : 9.5);
      if (Math.random() < dt * 2.2) sfx.step();
    } else {
      p.vx -= p.vx * Math.min(1, dt * 10);
      p.vy -= p.vy * Math.min(1, dt * 10);
    }
    p.x = Math.max(60, Math.min(WORLD.w - 60, p.x + p.vx * dt));
    p.y = Math.max(80, Math.min(WORLD.h - 50, p.y + p.vy * dt));
  }

  // Holding E beside an unlit beacon pours the oil and catches the flame.
  const { beacon, dist } = nearestBeacon();
  S.holdTarget = null;
  if (S.hasOil && beacon && !S.lit.has(beacon.id) && dist < 230 && !S.riding) {
    S.holdTarget = beacon;
    if (keys.has('KeyE')) {
      S.beaconHold += dt;
      if (Math.random() < 0.5) particles.push({ x: beacon.x + (Math.random() - 0.5) * 60, y: beacon.y - 60, vx: 0, vy: -140 - Math.random() * 90, life: 0.8, color: '#ffb03a', r: 5 + Math.random() * 6 });
      if (S.beaconHold >= 1.5) {
        S.lit.add(beacon.id); S.beaconsLit++; S.beaconHold = 0;
        S.score += 400; sfx.beacon();
        toast(beacon.name + ' beacon lit! (' + S.beaconsLit + '/5)');
        burst(beacon.x, beacon.y - 160, '#ffd76a', 46);
        burst(beacon.x, beacon.y - 160, '#ff8a5c', 30);
      }
    } else S.beaconHold = Math.max(0, S.beaconHold - dt * 2);
  } else S.beaconHold = 0;

  // Glass fireflies drift to the lantern.
  for (const f of fireflySpots) {
    if (f.got) continue;
    if (Math.hypot(f.x - p.x, f.y - p.y) < 95) {
      f.got = true; S.fireflies++; S.score += 60; sfx.firefly();
      toast('Glass firefly caught (' + S.fireflies + '/12)');
      burst(f.x, f.y - 40, '#b8ff9e', 14);
    }
  }

  // The festival finish.
  if (S.beaconsLit >= 5 && Math.hypot(p.x - FESTIVAL.x, p.y - FESTIVAL.y) < 240) {
    S.score += Math.round(S.timeLeft) * 2;
    S.mode = 'won'; sfx.win(); setEngine(false, 0);
    for (let i = 0; i < 5; i++) burst(FESTIVAL.x + (i - 2) * 150, FESTIVAL.y - 180, ['#ffd76a', '#ff6b9d', '#4fc3c9', '#b388ff', '#7ed957'][i], 40);
  }

  updateQuest();
  updatePromptAndDialog();
  // Camera with lookahead toward the direction of travel.
  const look = S.riding ? 190 : 90;
  const tx = p.x + Math.cos(S.heading) * look * (p.moving || S.riding ? 1 : 0.35);
  const ty = p.y + Math.sin(S.heading) * look * (p.moving || S.riding ? 1 : 0.35) - 40;
  S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 4.2);
  S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 4.2);
  S.cam.zoom += ((S.riding ? 0.58 : 0.66) - S.cam.zoom) * Math.min(1, dt * 2.4);
  clampCamera();
}

function clampCamera() {
  const vw = VIEW_W / S.cam.zoom, vh = VIEW_H / S.cam.zoom;
  S.cam.x = Math.max(vw / 2 - 160, Math.min(WORLD.w - vw / 2 + 160, S.cam.x));
  S.cam.y = Math.max(vh / 2 - 220, Math.min(WORLD.h - vh / 2 + 120, S.cam.y));
}

function updatePromptAndDialog() {
  const p = S.player;
  S.prompt = ''; S.dialog = null;
  if (S.riding) S.prompt = 'E \u2014 hop off Moth';
  else if (!S.hasOil && Math.hypot(p.x - OIL_DEPOT.x, p.y - OIL_DEPOT.y) < 190) S.prompt = 'E \u2014 take the lamp oil';
  else if (S.holdTarget) S.prompt = 'Hold E \u2014 light the ' + S.holdTarget.name + ' beacon';
  else if (Math.hypot(p.x - S.scooter.x, p.y - S.scooter.y) < 150) S.prompt = 'E \u2014 ride Moth the post scooter';
  else if (S.carryingParcel && PARCEL_HOUSES[S.parcels] && Math.hypot(p.x - PARCEL_HOUSES[S.parcels].x, p.y - PARCEL_HOUSES[S.parcels].y) < 200) S.prompt = 'E \u2014 deliver the parcel';
  else if (!S.carryingParcel && S.parcels < 3 && Math.hypot(p.x - 620, p.y - 1560) < 230) S.prompt = 'E \u2014 take a parcel for ' + PARCEL_HOUSES[S.parcels].who;
  let bd = 300;
  for (const npc of npcs) {
    const d = Math.hypot(npc.x - p.x, npc.y - p.y);
    if (d < bd) { bd = d; S.dialog = npc; }
  }
}

function updateNpcs(dt) {
  for (const npc of npcs) {
    const d = Math.hypot(npc.tx - npc.x, npc.ty - npc.y);
    if (npc.wait > 0) { npc.wait -= dt; npc.moving = false; }
    else if (d < 14) {
      npc.wait = 2 + Math.random() * 3.5;
      npc.tx = npc.home[0] + (Math.random() - 0.5) * 420;
      npc.ty = npc.home[1] + (Math.random() - 0.5) * 300;
    } else {
      npc.moving = true;
      npc.x += (npc.tx - npc.x) / d * 74 * dt;
      npc.y += (npc.ty - npc.y) / d * 74 * dt;
    }
  }
}

function updateParticles(dt) {
  for (const pt of particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += 130 * dt; pt.life -= dt;
  }
  particles = particles.filter((pt) => pt.life > 0);
}

// --- Rendering. ---
function render() {
  const night = nightFactor(), dusk = duskFactor();
  const vw = VIEW_W / S.cam.zoom, vh = VIEW_H / S.cam.zoom;
  const view = { x: S.cam.x - vw / 2, y: S.cam.y - vh / 2, w: vw, h: vh };
  ctx.save();
  ctx.scale(S.cam.zoom, S.cam.zoom);
  ctx.translate(-view.x, -view.y);
  paintGround(ctx, view, S.t);
  if (S.mode === 'play') {
    paintRouteGlow(ctx, routePoints(S.player.x, S.player.y, S.objective.x, S.objective.y), S.t);
  }
  paintProps(ctx, view, S.t, night);
  paintHouses(ctx, view, night);
  paintAllLandmarks(ctx, view, S.t, S.lit, night);
  // Objective beacon of light, visible across the valley.
  if (S.mode === 'play') {
    const o = S.objective;
    const g = ctx.createLinearGradient(o.x, o.y - 560, o.x, o.y);
    g.addColorStop(0, 'rgba(255,210,90,0)');
    g.addColorStop(1, 'rgba(255,210,90,0.4)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(o.x - 26, o.y); ctx.lineTo(o.x - 90, o.y - 560); ctx.lineTo(o.x + 90, o.y - 560); ctx.lineTo(o.x + 26, o.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ff5c8a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(o.x, o.y + 26, 92 + Math.sin(S.t * 3.4) * 12, 34 + Math.sin(S.t * 3.4) * 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const f of fireflySpots) {
    if (f.got) continue;
    const fy = f.y - 46 + Math.sin(S.t * 2.2 + f.phase) * 16;
    const fx = f.x + Math.cos(S.t * 1.4 + f.phase) * 22;
    ctx.fillStyle = 'rgba(184,255,158,0.35)';
    ctx.beginPath(); ctx.arc(fx, fy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8ffb0';
    ctx.beginPath(); ctx.arc(fx, fy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a8a3a'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const s of sheep) if (s.x > view.x - 90 && s.x < view.x + view.w + 90 && s.y > view.y - 90 && s.y < view.y + view.h + 90) drawSheep(ctx, s.x, s.y, S.t, s.phase);
  for (const r of rabbits) if (r.x > view.x - 90 && r.x < view.x + view.w + 90 && r.y > view.y - 90 && r.y < view.y + view.h + 90) drawRabbit(ctx, r.x, r.y, S.t, r.phase);
  for (const npc of npcs) drawVillager(ctx, npc, S.t);
  if (!S.riding) drawScooter(ctx, S.scooter.x, S.scooter.y, S.scooter.angle, 0, false);
  else drawScooter(ctx, S.scooter.x, S.scooter.y, S.scooter.angle, S.scooter.speed, true);
  if (!S.riding && S.mode !== 'title') drawWren(ctx, S.player.x, S.player.y, S.player.moving ? S.player.walk : S.t * 1.4, S.player.face, S.lanternOn, night);
  if (S.dialog && S.mode === 'play') drawSpeechBubble(ctx, S.dialog.x, S.dialog.y - 150, S.dialog.name, S.dialog.line);
  // Beacon-lighting progress ring.
  if (S.holdTarget && S.beaconHold > 0) {
    ctx.strokeStyle = 'rgba(43,32,58,0.7)'; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.arc(S.player.x, S.player.y - 120, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(S.player.x, S.player.y - 120, 56, -Math.PI / 2, -Math.PI / 2 + (S.beaconHold / 1.5) * Math.PI * 2); ctx.stroke();
  }
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Drifting cloud shadows and birds overhead.
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 977 + S.t * 26) % (WORLD.w + 900)) - 450;
    const cy = 260 + (i * 431) % 2400;
    ctx.fillStyle = 'rgba(50,60,90,0.13)';
    ctx.beginPath(); ctx.ellipse(cx, cy, 330, 120, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 190, cy + 40, 220, 90, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of birds) if (b.x > view.x - 60 && b.x < view.x + view.w + 60 && b.y > view.y - 60 && b.y < view.y + view.h + 60) drawBird(ctx, b.x, b.y, S.t, b.phase, night > 0.5 ? '#2b3050' : '#3a5a7a');
  ctx.restore();

  // Time-of-day wash: golden dusk, then the blue of the longest night.
  if (dusk > 0.02) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, `rgba(255,130,70,${0.13 * dusk})`);
    g.addColorStop(1, `rgba(150,60,110,${0.09 * dusk})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (night > 0.02) {
    ctx.fillStyle = `rgba(16,22,62,${0.52 * night})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Stars prick through as the dark deepens.
    ctx.fillStyle = `rgba(255,246,221,${0.9 * night})`;
    const rng = makeRng(7);
    for (let i = 0; i < 110; i++) {
      const sx = rng() * VIEW_W, sy = rng() * VIEW_H * 0.55;
      ctx.beginPath(); ctx.arc(sx, sy, 1.4 + rng() * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    // Wren's lantern carves a warm pool out of the dark.
    const px = (S.player.x - view.x) * S.cam.zoom, py = (S.player.y - 90 - view.y) * S.cam.zoom;
    const lg = ctx.createRadialGradient(px, py, 30, px, py, 330);
    lg.addColorStop(0, `rgba(255,205,110,${0.34 * night})`);
    lg.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // Gentle vignette to seat the scene.
  const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.52, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.98);
  vg.addColorStop(0, 'rgba(30,20,50,0)'); vg.addColorStop(1, 'rgba(30,20,50,0.30)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (S.flashT > 0) { ctx.fillStyle = `rgba(255,255,255,${S.flashT * 2.4})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }

  if (S.mode === 'title') { drawTitleCard(ctx, S.t); return; }
  drawTracker(ctx, S);
  drawSideTallies(ctx, S);
  const objAngle = Math.atan2(S.objective.y - S.player.y, S.objective.x - S.player.x);
  drawCompass(ctx, S.heading, objAngle, '\u25C6 ' + S.objective.name + ' \u00B7 ' + Math.round(Math.hypot(S.objective.x - S.player.x, S.objective.y - S.player.y) / 10) + 'm');
  drawScoreChip(ctx, S);
  drawMinimap(ctx, S, S.t);
  drawGauges(ctx, S);
  drawPrompt(ctx, S.prompt);
  if (S.toastT > 0 && S.toast) {
    ctx.font = 'bold 29px Georgia, serif';
    const w = ctx.measureText(S.toast).width + 52;
    ctx.fillStyle = 'rgba(58,38,22,0.9)';
    ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - w / 2, 138, w, 56, 28); ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffeec2'; ctx.textAlign = 'center';
    ctx.fillText(S.toast, VIEW_W / 2, 176);
  }
  if (S.paused) {
    ctx.fillStyle = 'rgba(30,22,52,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 58px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED \u2014 P to continue', VIEW_W / 2, VIEW_H / 2);
  }
  if (S.mapOpen || S.journalOpen) drawParchmentMap(ctx, S, S.t);
  if (S.helpOpen) drawHelpCard(ctx);
  if (S.mode === 'won') drawEndCard(ctx, S, true);
  if (S.mode === 'lost') drawEndCard(ctx, S, false);
}

// --- Deterministic screenshot staging: fixed seed moments of the journey. ---
function stageShot(name) {
  S = freshState();
  resetActors();
  S.mode = 'play';
  S.t = 14.25;
  if (name === 'cover') {
    S.hasOil = true; S.lit = new Set(['millow', 'veilfall']); S.beaconsLit = 2;
    S.parcels = 1; S.fireflies = 5; S.photos = 2; S.score = 1240;
    S.dayPhase = 0.74; S.timeLeft = 372; S.elapsed = 348;
    S.player.x = 3020; S.player.y = 1064; S.player.face = 1; S.player.moving = true; S.player.walk = 2.2;
    S.scooter.x = 2910; S.scooter.y = 1130; S.scooter.angle = 0.18;
    S.heading = 0.12;
    S.cam = { x: 3080, y: 980, zoom: 0.55 };
    S.toast = ''; S.toastT = 0;
  } else if (name === 'map') {
    S.hasOil = true; S.lit = new Set(['millow', 'starfall']); S.beaconsLit = 2;
    S.parcels = 1; S.fireflies = 4; S.photos = 2; S.score = 1180;
    S.dayPhase = 0.55; S.timeLeft = 468; S.elapsed = 252;
    S.player.x = 1980; S.player.y = 1500; S.player.face = 1;
    S.scooter.x = 2060; S.scooter.y = 1580; S.scooter.angle = 0.4;
    S.heading = 0.3;
    S.cam = { x: 1980, y: 1440, zoom: 0.6 };
    S.mapOpen = true;
  } else if (name === 'ride') {
    S.hasOil = true; S.lit = new Set(['millow']); S.beaconsLit = 1;
    S.parcels = 2; S.fireflies = 7; S.photos = 1; S.score = 860;
    S.dayPhase = 0.78; S.timeLeft = 316; S.elapsed = 404;
    S.riding = true;
    S.scooter.x = 2020; S.scooter.y = 1496; S.scooter.angle = 0.06; S.scooter.speed = 512;
    S.player.x = 2020; S.player.y = 1496; S.player.face = 1;
    S.heading = 0.06; S.stamina = 0.82;
    S.cam = { x: 2120, y: 1400, zoom: 0.62 };
    S.prompt = '';
    // Old Tam watches from the far bank, clear of the rider's line.
    const tam = npcs.find((n) => n.name === 'Old Tam');
    tam.x = 2280; tam.y = 1330; tam.moving = false;
    burst(1930, 1540, 'rgba(232,210,170,0.9)', 16);
  } else if (name === 'night') {
    S.hasOil = true;
    S.lit = new Set(['millow', 'starfall', 'veilfall', 'ember', 'tidewatch']);
    S.beaconsLit = 5;
    S.parcels = 3; S.fireflies = 11; S.photos = 4; S.score = 3180;
    S.dayPhase = 0.96; S.timeLeft = 132; S.elapsed = 588;
    S.player.x = 3010; S.player.y = 2120; S.player.face = 1; S.player.moving = false;
    S.scooter.x = 2900; S.scooter.y = 2200; S.scooter.angle = -0.5;
    S.heading = -0.4;
    S.cam = { x: 3100, y: 1980, zoom: 0.62 };
    const ember = npcs.find((n) => n.name === 'Sister Ember');
    ember.x = 3330; ember.y = 2120; ember.moving = false;
    S.dialog = ember;
    burst(3180, 1780, '#ffd76a', 26);
  }
  updateQuest();
  if (name !== 'night') updatePromptAndDialog();
  if (name === 'ride') S.prompt = 'E \u2014 hop off Moth';
  render();
}

if (shotMode) {
  stageShot(shotMode);
  window.__shotReady = true;
} else {
  updateQuest();
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

window.__game = { get state() { return S; }, stageShot, startGame };
