// Everything the player reads at a glance: quest tracker, compass, minimap,
// the parchment map of the whole vale, and the title and ending cards.

import { WORLD, LANDMARKS, ROADS, RIVER, LAKE, FESTIVAL } from './world-data.js';

export const VIEW_W = 1280, VIEW_H = 720;

function panel(ctx, x, y, w, h, r = 18) {
  ctx.fillStyle = 'rgba(38,28,52,0.84)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.95)'; ctx.lineWidth = 3; ctx.stroke();
}

function flame(ctx, x, y, s, lit) {
  ctx.fillStyle = lit ? '#ffb03a' : 'rgba(220,215,200,0.45)';
  ctx.beginPath();
  ctx.moveTo(x, y - 16 * s);
  ctx.quadraticCurveTo(x + 11 * s, y - 2 * s, x + 7 * s, y + 9 * s);
  ctx.quadraticCurveTo(x, y + 15 * s, x - 7 * s, y + 9 * s);
  ctx.quadraticCurveTo(x - 11 * s, y - 2 * s, x, y - 16 * s);
  ctx.fill();
  if (lit) { ctx.fillStyle = '#fff3c9'; ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 4 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill(); }
}

export function drawTracker(ctx, state) {
  panel(ctx, 22, 20, 416, 176);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('\u2605 ' + state.questTitle, 44, 56);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 28px Georgia, serif';
  wrapText(ctx, state.questLine, 44, 94, 374, 33, 2);
  // Five beacon flames, filled as each giant lantern catches.
  for (let i = 0; i < 5; i++) flame(ctx, 62 + i * 48, 172, 1.15, i < state.beaconsLit);
  ctx.fillStyle = '#ffeec2'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(state.beaconsLit + ' / 5 beacons', 292, 180);
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      ctx.fillText(line.trim(), x, y + lines * lineH);
      line = ''; lines++;
      if (lines >= maxLines) return;
    }
    line += word + ' ';
  }
  if (line.trim() && lines < maxLines) ctx.fillText(line.trim(), x, y + lines * lineH);
}

export function drawCompass(ctx, heading, objectiveAngle, objectiveName) {
  const cx = VIEW_W / 2, y = 26, w = 430;
  panel(ctx, cx - w / 2, y, w, 58, 29);
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  ctx.textAlign = 'center';
  for (let i = 0; i < 8; i++) {
    // Heading is a canvas angle (0 = east), so north sits at -PI/2.
    let rel = i * Math.PI / 4 - Math.PI / 2 - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    const x = cx + rel * 165;
    ctx.fillStyle = dirs[i] === 'N' ? '#ff8a7a' : '#fff6dd';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(dirs[i], x, y + 39);
  }
  // Objective diamond riding the compass strip.
  let rel = objectiveAngle - heading;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  const ox = cx + Math.max(-1.25, Math.min(1.25, rel)) * 165;
  ctx.fillStyle = '#ffd93c';
  ctx.beginPath(); ctx.moveTo(ox, y + 44); ctx.lineTo(ox + 11, y + 56); ctx.lineTo(ox, y + 68); ctx.lineTo(ox - 11, y + 56); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffeec2'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(objectiveName, cx, y + 92);
}

export function drawScoreChip(ctx, state) {
  panel(ctx, VIEW_W - 322, 20, 300, 104);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('Score ' + state.score, VIEW_W - 48, 62);
  const mins = Math.floor(state.timeLeft / 60), secs = Math.floor(state.timeLeft % 60);
  ctx.fillStyle = state.timeLeft < 90 ? '#ff9a8a' : '#ffd76a'; ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('\u263E ' + mins + ':' + String(secs).padStart(2, '0') + ' to nightfall', VIEW_W - 48, 102);
}

export function drawMinimap(ctx, state, t) {
  const cx = 128, cy = VIEW_H - 128, r = 104;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#79b657'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const sx = (x) => cx - r + (x / WORLD.w) * r * 2;
  const sy = (y) => cy - r + (y / WORLD.h) * r * 2;
  ctx.fillStyle = '#eef3f6'; ctx.fillRect(cx - r, cy - r, r * 2, 34);
  ctx.fillStyle = '#e8c07a'; ctx.beginPath(); ctx.ellipse(sx(3350), sy(2350), 52, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e86b8'; ctx.fillRect(sx(3940), cy - r, 20, r * 2);
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), 32, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#57b6cf'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx(RIVER[0][0]), sy(RIVER[0][1]));
  for (const p of RIVER) ctx.lineTo(sx(p[0]), sy(p[1]));
  ctx.stroke();
  // The golden roads, the whole network at a glance.
  ctx.strokeStyle = '#ffbe3c'; ctx.lineWidth = 4.5; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(road[0][0]), sy(road[0][1]));
    for (const p of road) ctx.lineTo(sx(p[0]), sy(p[1]));
    ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.beacon ? (state.lit.has(lm.id) ? '#ffd93c' : '#fff6dd') : '#f4e6bc';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), lm.beacon ? 6.5 : 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Objective pulse and the scooter dot.
  const pulse = 10 + Math.sin(t * 4) * 3.5;
  ctx.strokeStyle = '#ff5c8a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(sx(state.objective.x), sy(state.objective.y), pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ff5c8a'; ctx.beginPath(); ctx.arc(sx(state.objective.x), sy(state.objective.y), 5, 0, Math.PI * 2); ctx.fill();
  if (!state.riding) {
    ctx.fillStyle = '#d63c2e'; ctx.beginPath(); ctx.arc(sx(state.scooter.x), sy(state.scooter.y), 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Wren's arrow.
  ctx.save(); ctx.translate(sx(state.player.x), sy(state.player.y)); ctx.rotate(state.heading + Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(9, 9); ctx.lineTo(0, 4); ctx.lineTo(-9, 9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,32,58,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - r - 12);
}

export function drawGauges(ctx, state) {
  const x = VIEW_W - 322, y = VIEW_H - 150;
  panel(ctx, x, y, 300, 128);
  ctx.textAlign = 'left';
  if (state.riding) {
    ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText('\u{1F6F5} MOTH', x + 24, y + 40);
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(Math.round(Math.abs(state.scooter.speed) * 0.16) + '', x + 196, y + 52);
    ctx.font = 'bold 22px Georgia, serif'; ctx.fillText('km/h', x + 272, y + 52);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(state.sprinting ? 'SPRINTING' : 'ON FOOT', x + 24, y + 40);
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText('Shift to sprint', x + 24, y + 72);
  }
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,246,221,0.25)';
  ctx.beginPath(); ctx.roundRect(x + 24, y + 88, 252, 17, 8); ctx.fill();
  ctx.fillStyle = state.stamina > 0.25 ? '#7ed957' : '#ff8a5c';
  ctx.beginPath(); ctx.roundRect(x + 24, y + 88, 252 * Math.max(0, Math.min(1, state.stamina)), 17, 8); ctx.fill();
}

export function drawPrompt(ctx, text) {
  if (!text) return;
  ctx.font = 'bold 30px Georgia, serif';
  const w = ctx.measureText(text).width + 56;
  panel(ctx, VIEW_W / 2 - w / 2, VIEW_H - 96, w, 62, 31);
  ctx.fillStyle = '#fff6dd'; ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_W / 2, VIEW_H - 55);
}

export function drawSideTallies(ctx, state) {
  panel(ctx, 22, 212, 252, 118);
  ctx.textAlign = 'left'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  ctx.fillText('\u2709 Parcels  ' + state.parcels + ' / 3', 44, 252);
  ctx.fillText('\u2726 Fireflies  ' + state.fireflies + ' / 12', 44, 288);
  ctx.fillText('\u{1F4F7} Photos  ' + state.photos + ' / 4', 44, 324);
}

// The full parchment map: the entire valley, every road and label.
export function drawParchmentMap(ctx, state, t) {
  ctx.fillStyle = 'rgba(30,22,44,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const mx = 92, my = 52, mw = 820, mh = 616;
  ctx.fillStyle = '#f2e3ba';
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 26); ctx.fill();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,98,56,0.45)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(mx + 16, my + 16, mw - 32, mh - 32, 18); ctx.stroke();
  const sx = (x) => mx + 36 + (x / WORLD.w) * (mw - 72);
  const sy = (y) => my + 74 + (y / WORLD.h) * (mh - 130);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx + 20, my + 20, mw - 40, mh - 40, 20); ctx.clip();
  ctx.fillStyle = '#a8cc8a'; ctx.fillRect(mx, my, mw, mh);
  ctx.fillStyle = '#eef3f6'; ctx.fillRect(mx, my, mw, 118);
  ctx.fillStyle = '#e8c07a'; ctx.beginPath(); ctx.ellipse(sx(3350), sy(2350), 150, 104, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5da354'; ctx.beginPath(); ctx.ellipse(sx(2050), sy(1250), 190, 140, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4fb3c9'; ctx.fillRect(sx(3940), my, 90, mh);
  ctx.fillStyle = '#2e86b8';
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), 104, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#57b6cf'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(sx(RIVER[0][0]), sy(RIVER[0][1]));
  for (const p of RIVER) ctx.lineTo(sx(p[0]), sy(p[1]));
  ctx.stroke();
  // Snow peaks along the top of the parchment.
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9db8c9'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 9; i++) {
    const px = mx + 70 + i * 92;
    ctx.beginPath(); ctx.moveTo(px - 44, my + 122); ctx.lineTo(px, my + 52); ctx.lineTo(px + 44, my + 122); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = '#c98a2e'; ctx.lineWidth = 8; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(road[0][0]), sy(road[0][1]));
    for (const p of road) ctx.lineTo(sx(p[0]), sy(p[1]));
    ctx.stroke();
  }
  ctx.strokeStyle = '#ffbe3c'; ctx.lineWidth = 4;
  for (const road of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(road[0][0]), sy(road[0][1]));
    for (const p of road) ctx.lineTo(sx(p[0]), sy(p[1]));
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#5f4023'; ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('LANTERNFALL VALE', mx + mw / 2, my + 52);
  ctx.font = 'italic bold 21px Georgia, serif'; ctx.fillStyle = '#8a6238';
  ctx.fillText('one valley \u00B7 eight landmarks \u00B7 five beacons to light', mx + mw / 2, mh + my - 22);
  for (const lm of LANDMARKS) {
    const x = sx(lm.x), y = sy(lm.y);
    ctx.fillStyle = lm.beacon ? (state.lit.has(lm.id) ? '#ffb03a' : '#fff6dd') : '#f4e6bc';
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 3.5; ctx.stroke();
    if (lm.beacon) flame(ctx, x, y + 1, 0.8, state.lit.has(lm.id));
    ctx.font = 'bold 23px Georgia, serif';
    const w = ctx.measureText(lm.name).width + 22;
    // A few labels step aside so neighbours never collide on the parchment.
    const nudge = { quay: [58, 6], kingsbridge: [0, -6], ember: [0, -4] }[lm.id] || [0, 0];
    const lx2 = x + nudge[0], ly = y - 34 + nudge[1];
    ctx.fillStyle = 'rgba(58,38,22,0.88)';
    ctx.beginPath(); ctx.roundRect(lx2 - w / 2, ly - 22, w, 34, 9); ctx.fill();
    ctx.fillStyle = '#ffeec2'; ctx.fillText(lm.name, lx2, ly + 3);
  }
  // Festival star, scooter dot, objective ring, and Wren herself.
  const fx = sx(FESTIVAL.x), fy = sy(FESTIVAL.y);
  ctx.fillStyle = '#b388ff'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('\u2605', fx, fy + 12);
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillStyle = 'rgba(58,38,22,0.88)';
  const fw = ctx.measureText('Festival Plaza').width + 20;
  ctx.beginPath(); ctx.roundRect(fx - fw / 2 - 34, fy + 16, fw, 32, 9); ctx.fill();
  ctx.fillStyle = '#ffeec2'; ctx.fillText('Festival Plaza', fx - 34, fy + 39);
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath(); ctx.arc(sx(state.scooter.x), sy(state.scooter.y), 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#ff5c8a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(sx(state.objective.x), sy(state.objective.y), 22 + Math.sin(t * 4) * 5, 0, Math.PI * 2); ctx.stroke();
  const px = sx(state.player.x), py = sy(state.player.y);
  ctx.fillStyle = '#1f7a7d'; ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#d63c2e'; ctx.beginPath(); ctx.arc(px, py - 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = 'rgba(255,246,221,0.92)';
  ctx.beginPath(); ctx.roundRect(px - 66, py - 16, 52, 30, 9); ctx.fill();
  ctx.fillStyle = '#33261a';
  ctx.fillText('YOU', px - 40, py + 6);
  // Legend and quest panel on the right.
  const lx = 940, ly2 = 52;
  panel(ctx, lx, ly2, 318, 616);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('QUEST LOG', lx + 28, ly2 + 52);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 25px Georgia, serif';
  wrapText(ctx, state.questLine, lx + 28, ly2 + 96, 262, 32, 3);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#ffeec2';
  const rows = [
    ['Beacons lit', state.beaconsLit + ' / 5'],
    ['Parcels delivered', state.parcels + ' / 3'],
    ['Glass fireflies', state.fireflies + ' / 12'],
    ['Landmark photos', state.photos + ' / 4'],
    ['Score', String(state.score)],
  ];
  rows.forEach(([k, v], i) => {
    ctx.fillStyle = '#ffeec2'; ctx.fillText(k, lx + 28, ly2 + 232 + i * 46);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd76a'; ctx.fillText(v, lx + 290, ly2 + 232 + i * 46);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('Legend', lx + 28, ly2 + 470);
  ctx.font = '22px Georgia, serif'; ctx.fillStyle = '#ffeec2';
  ctx.fillText('\u2014 golden road', lx + 28, ly2 + 502);
  ctx.fillText('\u25CB beacon lantern', lx + 28, ly2 + 532);
  ctx.fillText('\u2605 festival plaza', lx + 28, ly2 + 562);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('M / Esc to close', lx + 28, ly2 + 596);
}

export function drawTitleCard(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, 'rgba(43,32,74,0.25)'); g.addColorStop(1, 'rgba(43,32,74,0.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('\u2726  THE KEEPER\u2019S LONG ROAD  \u2726', VIEW_W / 2, 128);
  ctx.font = 'bold 104px Georgia, serif';
  ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(43,32,58,0.9)';
  ctx.strokeText('LANTERNFALL VALE', VIEW_W / 2, 236);
  const tg = ctx.createLinearGradient(0, 150, 0, 240);
  tg.addColorStop(0, '#fff3c9'); tg.addColorStop(1, '#ffb03a');
  ctx.fillStyle = tg; ctx.fillText('LANTERNFALL VALE', VIEW_W / 2, 236);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('Cross one wide valley. Light five giant beacons.', VIEW_W / 2, 296);
  ctx.fillText('Ride Moth the post scooter home before the longest night.', VIEW_W / 2, 338);
  const pulse = 1 + Math.sin(t * 3.4) * 0.03;
  ctx.save(); ctx.translate(VIEW_W / 2, 452); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath(); ctx.roundRect(-230, -42, 460, 84, 42); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('PRESS ENTER TO RIDE', 0, 14);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,246,221,0.92)'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('WASD walk \u00B7 Shift sprint \u00B7 E interact / ride \u00B7 M map \u00B7 F lantern \u00B7 H help', VIEW_W / 2, 560);
  ctx.fillText('Roads are fast. Sand, snow and shallow water are slow. Choose your route.', VIEW_W / 2, 598);
}

export function drawEndCard(ctx, state, won) {
  ctx.fillStyle = 'rgba(30,22,52,0.68)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 380, 120, 760, 480, 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText(won ? 'THE VALLEY GLOWS!' : 'NIGHT FELL FIRST', VIEW_W / 2, 222);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(won ? 'Every beacon burns and the festival begins.' : 'The beacons wait for another evening, keeper.', VIEW_W / 2, 276);
  for (let i = 0; i < 5; i++) flame(ctx, VIEW_W / 2 - 104 + i * 52, 336, 1.7, i < state.beaconsLit);
  ctx.font = 'bold 32px Georgia, serif'; ctx.fillStyle = '#ffeec2';
  ctx.fillText('Beacons ' + state.beaconsLit + '/5   \u00B7   Parcels ' + state.parcels + '/3   \u00B7   Fireflies ' + state.fireflies + '/12', VIEW_W / 2, 410);
  ctx.fillText('Photos ' + state.photos + '/4   \u00B7   Time ' + Math.floor(state.elapsed / 60) + ':' + String(Math.floor(state.elapsed % 60)).padStart(2, '0'), VIEW_W / 2, 458);
  ctx.fillStyle = '#ffd93c'; ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('SCORE ' + state.score, VIEW_W / 2, 532);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Press R to walk the long road again', VIEW_W / 2, 578);
}

export function drawHelpCard(ctx) {
  ctx.fillStyle = 'rgba(30,22,52,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 400, 84, 800, 552, 28);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('KEEPER\u2019S HANDBOOK', VIEW_W / 2, 156);
  ctx.textAlign = 'left'; ctx.font = 'bold 27px Georgia, serif'; ctx.fillStyle = '#fff6dd';
  const lines = [
    'WASD / Arrows \u2014 walk the valley',
    'Shift \u2014 sprint (watch stamina)',
    'E \u2014 pick up oil, ride Moth, hold to light a beacon',
    'F \u2014 hand lantern on / off',
    'M \u2014 parchment map of the whole vale',
    'Tab \u2014 quest journal      C \u2014 photograph a landmark',
    'P \u2014 pause      H \u2014 this handbook      R \u2014 restart',
    '',
    'Golden roads are fast on wheels. Sand, snow and',
    'shallow water drag. Follow the gold route, or cut',
    'across country and discover what the road misses.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2 - 350, 214 + i * 40));
}
