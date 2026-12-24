// Everyone who moves: Wren the lantern keeper, her red post scooter Moth,
// the villagers, and the valley animals. Drawn big and readable on purpose.

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

// Wren: round glasses, red scarf, teal coat, a lantern pole over one shoulder.
// `walk` is a phase that swings her legs; `face` is -1 or 1.
export function drawWren(ctx, x, y, walk, face, lanternOn, night) {
  const bob = Math.abs(Math.sin(walk)) * 5;
  ellipse(ctx, x + 10, y + 4, 34, 11, 'rgba(40,30,60,0.28)');
  if (lanternOn) ellipse(ctx, x + face * 46, y - 92, 92, 76, `rgba(255,205,100,${0.30 + night * 0.25})`);
  const legSwing = Math.sin(walk) * 17;
  ctx.strokeStyle = '#3a4a6b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y - 42 - bob); ctx.lineTo(x - 8 + legSwing, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, y - 42 - bob); ctx.lineTo(x + 10 - legSwing, y - 2); ctx.stroke();
  ctx.fillStyle = '#5f3a20';
  ellipse(ctx, x - 8 + legSwing + face * 5, y - 2, 12, 7, '#5f3a20');
  ellipse(ctx, x + 10 - legSwing + face * 5, y - 2, 12, 7, '#5f3a20');
  // Teal coat with a cream trim and a satchel of lamp oil.
  ctx.fillStyle = '#1f7a7d';
  ctx.beginPath(); ctx.roundRect(x - 27, y - 104 - bob, 54, 68, 20); ctx.fill();
  ctx.fillStyle = '#2a9699';
  ctx.beginPath(); ctx.roundRect(x - 27, y - 104 - bob, 26, 68, 20); ctx.fill();
  ctx.fillStyle = '#f4e6bc'; ctx.fillRect(x - 27, y - 48 - bob, 54, 9);
  ctx.fillStyle = '#b8722e';
  ctx.beginPath(); ctx.roundRect(x - face * 40 - 15, y - 84 - bob, 32, 38, 8); ctx.fill();
  ctx.fillStyle = '#e8b84b'; ctx.beginPath(); ctx.arc(x - face * 40, y - 66 - bob, 7, 0, Math.PI * 2); ctx.fill();
  // Arms: one swinging, one holding the lantern pole.
  ctx.strokeStyle = '#1f7a7d'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(x - face * 24, y - 94 - bob); ctx.lineTo(x - face * 40, y - 58 - bob + Math.sin(walk) * 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + face * 24, y - 94 - bob); ctx.lineTo(x + face * 44, y - 74 - bob); ctx.stroke();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + face * 44, y - 74 - bob); ctx.lineTo(x + face * 52, y - 138 - bob); ctx.stroke();
  const lx = x + face * 52, ly = y - 118 - bob + Math.sin(walk * 0.5) * 3;
  ctx.fillStyle = lanternOn ? '#ffd76a' : '#e8e0c8';
  ctx.beginPath(); ctx.roundRect(lx - 15, ly - 20, 30, 40, 9); ctx.fill();
  ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 4; ctx.stroke();
  if (lanternOn) { ctx.fillStyle = '#ff8a2e'; ctx.beginPath(); ctx.ellipse(lx, ly + 2, 7, 13, 0, 0, Math.PI * 2); ctx.fill(); }
  // Head, hair bun, glasses, and the famous red scarf streaming behind.
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath();
  ctx.moveTo(x - face * 16, y - 122 - bob);
  ctx.quadraticCurveTo(x - face * 72, y - 116 - bob + Math.sin(walk * 0.7) * 7, x - face * 96, y - 92 - bob + Math.sin(walk * 0.7 + 1) * 9);
  ctx.quadraticCurveTo(x - face * 60, y - 92 - bob, x - face * 14, y - 102 - bob);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y - 132 - bob, 27, 29, '#f2c49b');
  ctx.fillStyle = '#4a2f22';
  ctx.beginPath(); ctx.arc(x, y - 140 - bob, 28, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ellipse(ctx, x - face * 20, y - 162 - bob, 14, 13, '#4a2f22');
  ctx.fillStyle = '#ffd93c'; ctx.beginPath(); ctx.arc(x - face * 20, y - 162 - bob, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x + face * 11, y - 130 - bob, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - face * 12, y - 130 - bob, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2b2038';
  ctx.beginPath(); ctx.arc(x + face * 13, y - 129 - bob, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - face * 10, y - 129 - bob, 3.4, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, x + face * 20, y - 118 - bob, 7, 5, 'rgba(255,120,120,0.55)');
  ctx.strokeStyle = '#a85a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + face * 4, y - 116 - bob, 8, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath(); ctx.roundRect(x - 24, y - 112 - bob, 48, 17, 8); ctx.fill();
}

// Moth, the red post scooter: round body, cream leg shield, mail crate.
export function drawScooter(ctx, x, y, angle, speed, rider) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ellipse(ctx, 6, 16, 62, 17, 'rgba(40,30,60,0.28)');
  const spin = speed * 0.9;
  for (const wx of [-44, 46]) {
    ctx.fillStyle = '#2b2038'; ctx.beginPath(); ctx.arc(wx, 8, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd8e2'; ctx.beginPath(); ctx.arc(wx, 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8fa6ba'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx + Math.cos(spin) * 13, 8 + Math.sin(spin) * 13);
    ctx.lineTo(wx - Math.cos(spin) * 13, 8 - Math.sin(spin) * 13); ctx.stroke();
  }
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath(); ctx.roundRect(-58, -34, 96, 44, 22); ctx.fill();
  ctx.fillStyle = '#f0563e';
  ctx.beginPath(); ctx.roundRect(-58, -34, 96, 20, 20); ctx.fill();
  ctx.fillStyle = '#f4e6bc';
  ctx.beginPath(); ctx.roundRect(30, -58, 30, 68, 14); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(62, -46, 11, 0, Math.PI * 2); ctx.fill();
  if (Math.abs(speed) > 30) ellipse(ctx, 130, -40, 74, 30, 'rgba(255,230,160,0.30)');
  ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(44, -58); ctx.lineTo(30, -82); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -86); ctx.lineTo(46, -78); ctx.stroke();
  ctx.fillStyle = '#5f3a20';
  ctx.beginPath(); ctx.roundRect(-46, -52, 58, 20, 10); ctx.fill();
  // Mail crate with letters poking out.
  ctx.fillStyle = '#8a6238';
  ctx.beginPath(); ctx.roundRect(-96, -62, 42, 44, 6); ctx.fill();
  ctx.strokeStyle = '#5f4023'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.save(); ctx.translate(-82, -64); ctx.rotate(-0.24); ctx.fillRect(-13, -20, 26, 20); ctx.restore();
  ctx.save(); ctx.translate(-64, -66); ctx.rotate(0.2); ctx.fillRect(-13, -20, 26, 20); ctx.restore();
  ctx.fillStyle = '#ffd93c'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('POST', -75, -34);
  ctx.restore();
  if (rider) drawRider(ctx, x, y, angle);
}

function drawRider(ctx, x, y, angle) {
  const face = Math.cos(angle) >= 0 ? 1 : -1;
  const lean = Math.sin(angle) * 10;
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath();
  ctx.moveTo(x - face * 14, y - 118);
  ctx.quadraticCurveTo(x - face * 86, y - 112 + Math.sin(performance.now() * 0.012) * 6, x - face * 118, y - 86);
  ctx.quadraticCurveTo(x - face * 70, y - 84, x - face * 12, y - 98);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a4a6b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y - 56); ctx.lineTo(x + face * 30, y - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 56); ctx.lineTo(x + face * 40, y - 34); ctx.stroke();
  ctx.fillStyle = '#1f7a7d';
  ctx.beginPath(); ctx.roundRect(x - 26 + lean, y - 122, 52, 72, 20); ctx.fill();
  ctx.strokeStyle = '#1f7a7d'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(x + face * 20 + lean, y - 110); ctx.lineTo(x + face * 44, y - 80); ctx.stroke();
  ellipse(ctx, x + lean, y - 148, 27, 29, '#f2c49b');
  ctx.fillStyle = '#4a2f22';
  ctx.beginPath(); ctx.arc(x + lean, y - 156, 28, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ellipse(ctx, x - face * 20 + lean, y - 178, 14, 13, '#4a2f22');
  ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x + face * 11 + lean, y - 146, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - face * 12 + lean, y - 146, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath(); ctx.roundRect(x - 24 + lean, y - 128, 48, 17, 8); ctx.fill();
  // Riding goggles pushed up, ready for the long road.
  ctx.fillStyle = '#e8b84b'; ctx.fillRect(x - 26 + lean, y - 176, 52, 9);
}

const VILLAGER_LOOKS = [
  { coat: '#7a4fa3', hat: '#ffd93c', skin: '#c98a5e' },
  { coat: '#2e8a7a', hat: '#c8432b', skin: '#f2c49b' },
  { coat: '#e08a2e', hat: '#2e6f8a', skin: '#8a5a3a' },
  { coat: '#c8432b', hat: '#f4e6bc', skin: '#f2c49b' },
  { coat: '#3e7fa8', hat: '#7a4fa3', skin: '#c98a5e' },
  { coat: '#5aa854', hat: '#e08a2e', skin: '#f2c49b' },
];

export function drawVillager(ctx, npc, t) {
  const look = VILLAGER_LOOKS[npc.look % VILLAGER_LOOKS.length];
  const walk = npc.moving ? t * 7 + npc.phase : npc.phase;
  const bob = npc.moving ? Math.abs(Math.sin(walk)) * 4 : Math.sin(t * 1.6 + npc.phase) * 1.6;
  ellipse(ctx, npc.x + 8, npc.y + 3, 27, 9, 'rgba(40,30,60,0.25)');
  ctx.strokeStyle = '#4a3a52'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const swing = npc.moving ? Math.sin(walk) * 13 : 0;
  ctx.beginPath(); ctx.moveTo(npc.x - 7, npc.y - 34 - bob); ctx.lineTo(npc.x - 7 + swing, npc.y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(npc.x + 8, npc.y - 34 - bob); ctx.lineTo(npc.x + 8 - swing, npc.y - 2); ctx.stroke();
  ctx.fillStyle = look.coat;
  ctx.beginPath(); ctx.roundRect(npc.x - 23, npc.y - 88 - bob, 46, 60, 17); ctx.fill();
  ctx.strokeStyle = look.coat; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(npc.x - 20, npc.y - 78 - bob); ctx.lineTo(npc.x - 32, npc.y - 48 - bob + swing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(npc.x + 20, npc.y - 78 - bob); ctx.lineTo(npc.x + 32, npc.y - 48 - bob - swing * 0.5); ctx.stroke();
  ellipse(ctx, npc.x, npc.y - 110 - bob, 23, 25, look.skin);
  ctx.fillStyle = look.hat;
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y - 128 - bob, 32, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(npc.x - 17, npc.y - 152 - bob, 34, 28, 9); ctx.fill();
  ctx.fillStyle = '#2b2038';
  ctx.beginPath(); ctx.arc(npc.x - 8, npc.y - 108 - bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(npc.x + 8, npc.y - 108 - bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a85a3a'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 100 - bob, 7, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
}

export function drawSpeechBubble(ctx, x, y, name, line) {
  ctx.font = 'bold 25px Georgia, serif';
  const w = Math.max(ctx.measureText(line).width, ctx.measureText(name).width) + 44;
  const bx = x - w / 2, by = y - 92;
  ctx.fillStyle = 'rgba(255,250,238,0.97)';
  ctx.beginPath(); ctx.roundRect(bx, by, w, 76, 16); ctx.fill();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 13, by + 74); ctx.lineTo(x + 4, by + 102); ctx.lineTo(x + 18, by + 74); ctx.closePath();
  ctx.fillStyle = 'rgba(255,250,238,0.97)'; ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b83a26'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(name, x, by + 28);
  ctx.fillStyle = '#33261a'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(line, x, by + 60);
}

export function drawSheep(ctx, x, y, t, phase) {
  const graze = Math.sin(t * 0.7 + phase) > 0.2;
  ellipse(ctx, x + 8, y + 8, 40, 12, 'rgba(40,30,60,0.22)');
  ctx.strokeStyle = '#6b5a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const lx of [-24, -8, 16, 30]) { ctx.beginPath(); ctx.moveTo(x + lx, y - 14); ctx.lineTo(x + lx, y + 8); ctx.stroke(); }
  for (let i = 0; i < 9; i++) ellipse(ctx, x - 34 + (i % 5) * 17, y - 34 + Math.floor(i / 5) * 20, 20, 17, i % 2 ? '#ffffff' : '#f0e8da');
  const hy = graze ? y - 8 : y - 36, hx = x + 52;
  ellipse(ctx, hx, hy, 15, 12, '#5a4a42');
  ellipse(ctx, hx - 6, hy - 12, 13, 10, '#ffffff');
  ctx.fillStyle = '#2b2038'; ctx.beginPath(); ctx.arc(hx + 6, hy - 2, 3, 0, Math.PI * 2); ctx.fill();
}

export function drawRabbit(ctx, x, y, t, phase) {
  const hop = Math.abs(Math.sin(t * 3.2 + phase)) * 16;
  ellipse(ctx, x, y + 6, 24, 8, 'rgba(40,30,60,0.22)');
  ellipse(ctx, x, y - 16 - hop, 27, 20, '#e8ddcf');
  ellipse(ctx, x + 24, y - 30 - hop, 16, 14, '#f2e9dc');
  ctx.fillStyle = '#e8ddcf';
  ctx.beginPath(); ctx.ellipse(x + 18, y - 58 - hop, 7, 22, -0.24, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 32, y - 58 - hop, 7, 22, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb3c9';
  ctx.beginPath(); ctx.ellipse(x + 18, y - 58 - hop, 3.4, 15, -0.24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2038'; ctx.beginPath(); ctx.arc(x + 30, y - 32 - hop, 3.2, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, x - 28, y - 22 - hop, 10, 9, '#ffffff');
}

export function drawBird(ctx, x, y, t, phase, color) {
  const flap = Math.sin(t * 9 + phase) * 13;
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 24, y - flap); ctx.quadraticCurveTo(x - 8, y + 5, x, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 24, y - flap); ctx.quadraticCurveTo(x + 8, y + 5, x, y); ctx.stroke();
  ellipse(ctx, x, y + 2, 11, 7, color);
}
