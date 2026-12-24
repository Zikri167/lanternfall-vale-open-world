// Painting the vale: biomes first, then water and roads, then everything
// that stands up. All shapes are drawn fresh each frame from the atlas, so
// the valley needs no image assets at all.

import { WORLD, LANDMARKS, ROADS, RIVER, LAKE, HOUSES, PROPS, LAMPS, SIGNS, FESTIVAL, OIL_DEPOT } from './world-data.js';

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function strokePath(ctx, pts, width, color, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke(); ctx.setLineDash([]);
}

export function paintGround(ctx, view, t) {
  // Meadow base, then biome washes that overlap into one continuous valley.
  ctx.fillStyle = '#79b657'; ctx.fillRect(view.x, view.y, view.w, view.h);
  blob(ctx, 650, 1650, 1050, 1150, '#86c25e');            // west flower meadow
  blob(ctx, 2050, 1250, 1150, 950, '#5da354');            // central pine forest floor
  blob(ctx, 3350, 2350, 1050, 820, '#e8c07a');            // south-east desert
  blob(ctx, 3350, 2350, 760, 560, '#f0cd8a');
  blob(ctx, 2100, 260, 2300, 560, '#eef3f6');             // northern snowfield
  blob(ctx, 2100, 480, 2100, 380, '#dde8ee');
  blob(ctx, 3980, 1500, 420, 1700, '#f2dcab');            // east beach
  blob(ctx, 1050, 2050, 430, 330, '#93c96a');             // festival green
  blob(ctx, 3300, 2380, 300, 190, '#7fc7b8');             // oasis pool rim
  // Soft mottling so no biome reads as a flat sticker.
  for (let i = 0; i < 46; i++) {
    const x = ((i * 733) % WORLD.w), y = ((i * 389) % WORLD.h);
    if (x < view.x - 300 || x > view.x + view.w + 300 || y < view.y - 300 || y > view.y + view.h + 300) continue;
    blob(ctx, x, y, 190 + (i % 5) * 60, 110 + (i % 3) * 50, i % 2 ? 'rgba(255,255,240,0.07)' : 'rgba(30,80,30,0.07)');
  }
  paintSnowPeaks(ctx, view);
  paintWater(ctx, view, t);
  paintRoads(ctx, t);
}

function paintSnowPeaks(ctx, view) {
  // A wall of white peaks along the north edge: the horizon you navigate by.
  for (let i = 0; i < 14; i++) {
    const x = 120 + i * 310, peak = 60 + (i % 4) * 46, base = 470;
    if (x < view.x - 340 || x > view.x + view.w + 340) continue;
    ctx.fillStyle = '#b9cdd9';
    ctx.beginPath(); ctx.moveTo(x - 260, base); ctx.lineTo(x, peak); ctx.lineTo(x + 260, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - 92, peak + 128); ctx.lineTo(x, peak); ctx.lineTo(x + 92, peak + 128);
    ctx.lineTo(x + 38, peak + 96); ctx.lineTo(x, peak + 140); ctx.lineTo(x - 42, peak + 98); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(90,120,150,0.35)';
    ctx.beginPath(); ctx.moveTo(x, peak); ctx.lineTo(x + 260, base); ctx.lineTo(x + 60, base); ctx.closePath(); ctx.fill();
  }
}

function paintWater(ctx, view, t) {
  // The sea down the east edge, with a foam line that breathes.
  const grad = ctx.createLinearGradient(3920, 0, 4200, 0);
  grad.addColorStop(0, '#4fb3c9'); grad.addColorStop(1, '#1d6f9e');
  ctx.fillStyle = grad; ctx.fillRect(3940, 0, 260, WORLD.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 7;
  ctx.beginPath();
  for (let y = 0; y <= WORLD.h; y += 60) ctx.lineTo(3946 + Math.sin(y * 0.012 + t * 1.4) * 14, y);
  ctx.stroke();
  // Mirror Lake and the River Lume.
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx + 26, LAKE.ry + 22, '#c9e2c0');
  const lg = ctx.createRadialGradient(LAKE.x, LAKE.y - 60, 80, LAKE.x, LAKE.y, LAKE.rx);
  lg.addColorStop(0, '#8fd4e0'); lg.addColorStop(1, '#2e86b8');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); ctx.fill();
  strokePath(ctx, RIVER, 150, '#c9e2c0');
  strokePath(ctx, RIVER, 122, '#57b6cf');
  strokePath(ctx, RIVER, 84, '#79c9dd');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.setLineDash([26, 34]); ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.moveTo(RIVER[0][0], RIVER[0][1]);
  for (const p of RIVER) ctx.lineTo(p[0], p[1]);
  ctx.stroke(); ctx.setLineDash([]);
  // Oasis sparkle.
  blob(ctx, 3300, 2380, 240, 140, '#5fc4c9');
  blob(ctx, 3260, 2350, 150, 80, '#93dde2');
}

function paintRoads(ctx, t) {
  for (const road of ROADS) {
    strokePath(ctx, road, 104, '#c9a86a');
    strokePath(ctx, road, 88, '#ecd29a');
    strokePath(ctx, road, 74, '#f4e0ae');
  }
  // A golden thread of waymarks down the middle of every road.
  for (const road of ROADS) strokePath(ctx, road, 7, 'rgba(212,150,40,0.85)', [4, 42]);
  void t;
}

// The highlighted route to the current objective, drawn over the road.
export function paintRouteGlow(ctx, pts, t) {
  if (!pts || pts.length < 2) return;
  strokePath(ctx, pts, 26, 'rgba(255,190,60,0.35)');
  ctx.strokeStyle = '#ffbe3c'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash([30, 22]); ctx.lineDashOffset = -t * 90;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) ctx.lineTo(p[0], p[1]);
  ctx.stroke(); ctx.setLineDash([]);
}

function shadow(ctx, x, y, rx, ry, lean = 0.35) {
  ctx.fillStyle = 'rgba(40,30,60,0.22)';
  ctx.beginPath(); ctx.ellipse(x + rx * lean, y + ry * 0.4, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function paintProps(ctx, view, t, night) {
  for (const p of PROPS) {
    if (p.x < view.x - 90 || p.x > view.x + view.w + 90 || p.y < view.y - 160 || p.y > view.y + view.h + 90) continue;
    if (p.kind === 'pine') {
      shadow(ctx, p.x, p.y, 34 * p.s, 12 * p.s);
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(p.x - 5 * p.s, p.y - 26 * p.s, 10 * p.s, 28 * p.s);
      for (let k = 0; k < 3; k++) {
        const w = (56 - k * 13) * p.s, yy = p.y - (30 + k * 34) * p.s;
        ctx.fillStyle = ['#2e6b3e', '#357a46', '#3f8a50'][k];
        ctx.beginPath(); ctx.moveTo(p.x - w / 2, yy); ctx.lineTo(p.x, yy - 52 * p.s); ctx.lineTo(p.x + w / 2, yy); ctx.closePath(); ctx.fill();
      }
      if (p.y < 640) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(p.x - 12 * p.s, p.y - 118 * p.s); ctx.lineTo(p.x, p.y - 142 * p.s); ctx.lineTo(p.x + 12 * p.s, p.y - 118 * p.s); ctx.closePath(); ctx.fill(); }
    } else if (p.kind === 'oak') {
      shadow(ctx, p.x, p.y, 44 * p.s, 15 * p.s);
      ctx.fillStyle = '#7a5535'; ctx.fillRect(p.x - 7 * p.s, p.y - 34 * p.s, 14 * p.s, 36 * p.s);
      blob(ctx, p.x, p.y - 72 * p.s, 52 * p.s, 44 * p.s, '#4c9448');
      blob(ctx, p.x - 30 * p.s, p.y - 52 * p.s, 34 * p.s, 28 * p.s, '#5aa854');
      blob(ctx, p.x + 28 * p.s, p.y - 56 * p.s, 36 * p.s, 30 * p.s, '#67b95c');
      blob(ctx, p.x - 12 * p.s, p.y - 88 * p.s, 20 * p.s, 15 * p.s, 'rgba(255,240,170,0.5)');
    } else if (p.kind === 'flower') {
      const cols = ['#ff6b9d', '#ffd93c', '#ffffff', '#b388ff', '#ff8a5c'];
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = cols[(k + Math.floor(p.v * 5)) % 5];
        ctx.beginPath(); ctx.arc(p.x + Math.sin(k * 2.4 + p.v * 9) * 20, p.y + Math.cos(k * 1.7) * 12, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (p.kind === 'cactus') {
      shadow(ctx, p.x, p.y, 26 * p.s, 10 * p.s);
      ctx.fillStyle = '#3e8a5a';
      ctx.beginPath(); ctx.roundRect(p.x - 11 * p.s, p.y - 78 * p.s, 22 * p.s, 80 * p.s, 11 * p.s); ctx.fill();
      ctx.beginPath(); ctx.roundRect(p.x - 34 * p.s, p.y - 56 * p.s, 16 * p.s, 34 * p.s, 8 * p.s); ctx.fill();
      ctx.beginPath(); ctx.roundRect(p.x + 18 * p.s, p.y - 66 * p.s, 16 * p.s, 40 * p.s, 8 * p.s); ctx.fill();
      ctx.fillStyle = '#ff6b9d'; ctx.beginPath(); ctx.arc(p.x, p.y - 82 * p.s, 7 * p.s, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'palm') {
      shadow(ctx, p.x, p.y, 40 * p.s, 13 * p.s);
      ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 11 * p.s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + 16 * p.s, p.y - 60 * p.s, p.x + 34 * p.s, p.y - 104 * p.s); ctx.stroke();
      ctx.strokeStyle = '#3f9e57'; ctx.lineWidth = 8 * p.s;
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * Math.PI * 2 + Math.sin(t * 0.8 + p.v * 8) * 0.05;
        ctx.beginPath(); ctx.moveTo(p.x + 34 * p.s, p.y - 104 * p.s);
        ctx.quadraticCurveTo(p.x + 34 * p.s + Math.cos(a) * 52 * p.s, p.y - 104 * p.s + Math.sin(a) * 30 * p.s - 18 * p.s,
          p.x + 34 * p.s + Math.cos(a) * 84 * p.s, p.y - 104 * p.s + Math.sin(a) * 44 * p.s + 16 * p.s);
        ctx.stroke();
      }
    } else if (p.kind === 'rock') {
      shadow(ctx, p.x, p.y, 30 * p.s, 11 * p.s);
      ctx.fillStyle = p.y < 640 ? '#aebfcc' : '#b09a7e';
      ctx.beginPath();
      ctx.moveTo(p.x - 32 * p.s, p.y); ctx.lineTo(p.x - 14 * p.s, p.y - 34 * p.s); ctx.lineTo(p.x + 12 * p.s, p.y - 44 * p.s);
      ctx.lineTo(p.x + 34 * p.s, p.y - 8 * p.s); ctx.lineTo(p.x + 26 * p.s, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.moveTo(p.x - 14 * p.s, p.y - 34 * p.s); ctx.lineTo(p.x + 12 * p.s, p.y - 44 * p.s); ctx.lineTo(p.x + 6 * p.s, p.y - 16 * p.s); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(46,110,52,0.7)'; ctx.lineWidth = 3;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath(); ctx.moveTo(p.x + k * 7, p.y);
        ctx.quadraticCurveTo(p.x + k * 10, p.y - 16, p.x + k * 14 + Math.sin(t * 2 + p.v * 20) * 3, p.y - 26); ctx.stroke();
      }
    }
  }
  // Roadside lanterns: small by day, pools of gold by night.
  for (const l of LAMPS) {
    if (l.x < view.x - 80 || l.x > view.x + view.w + 80 || l.y < view.y - 80 || l.y > view.y + view.h + 80) continue;
    if (night > 0.15) blob(ctx, l.x, l.y - 44, 74, 54, `rgba(255,190,80,${0.30 * night})`);
    ctx.fillStyle = '#5a4632'; ctx.fillRect(l.x - 3, l.y - 46, 6, 48);
    ctx.fillStyle = night > 0.15 ? '#ffd76a' : '#fff3c9';
    ctx.beginPath(); ctx.roundRect(l.x - 11, l.y - 66, 22, 26, 6); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const s of SIGNS) {
    if (s.x < view.x - 160 || s.x > view.x + view.w + 160 || s.y < view.y - 160 || s.y > view.y + view.h + 160) continue;
    shadow(ctx, s.x, s.y, 40, 12);
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(s.x - 5, s.y - 92, 10, 94);
    ctx.fillStyle = '#8a6238';
    ctx.beginPath(); ctx.roundRect(s.x - 126, s.y - 148, 252, 62, 9); ctx.fill();
    ctx.strokeStyle = '#5f4023'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s.lines[0], s.x, s.y - 120);
    ctx.fillText(s.lines[1], s.x, s.y - 94);
  }
}

export function paintHouses(ctx, view, night) {
  for (const h of HOUSES) {
    if (h.x < view.x - 160 || h.x > view.x + view.w + 160 || h.y < view.y - 200 || h.y > view.y + view.h + 160) continue;
    shadow(ctx, h.x, h.y + h.h / 2, h.w * 0.62, 16, 0.5);
    ctx.fillStyle = '#f7ecd4';
    ctx.beginPath(); ctx.roundRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(120,85,50,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = h.roof;
    ctx.beginPath();
    ctx.moveTo(h.x - h.w / 2 - 13, h.y - h.h / 2 + 8); ctx.lineTo(h.x, h.y - h.h / 2 - 46); ctx.lineTo(h.x + h.w / 2 + 13, h.y - h.h / 2 + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(h.x, h.y - h.h / 2 - 46); ctx.lineTo(h.x + h.w / 2 + 13, h.y - h.h / 2 + 8); ctx.lineTo(h.x + 8, h.y - h.h / 2 + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a28'; ctx.fillRect(h.x - 11, h.y + h.h / 2 - 36, 22, 36);
    ctx.fillStyle = night > 0.2 ? '#ffd76a' : '#a8d4e6';
    ctx.fillRect(h.x - h.w / 2 + 13, h.y - 8, 19, 19);
    ctx.fillRect(h.x + h.w / 2 - 32, h.y - 8, 19, 19);
    if (night > 0.2) blob(ctx, h.x, h.y, h.w * 0.8, h.h * 0.7, `rgba(255,190,80,${0.13 * night})`);
    if (h.label) {
      ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(h.label).width + 22;
      ctx.fillStyle = 'rgba(58,38,22,0.82)';
      ctx.beginPath(); ctx.roundRect(h.x - w / 2, h.y - h.h / 2 - 82, w, 32, 9); ctx.fill();
      ctx.fillStyle = '#ffeec2'; ctx.fillText(h.label, h.x, h.y - h.h / 2 - 59);
    }
  }
  // The lamp-oil depot: barrels and a striped awning.
  const d = OIL_DEPOT;
  if (d.x > view.x - 220 && d.x < view.x + view.w + 220 && d.y > view.y - 220 && d.y < view.y + view.h + 220) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#8a6238'; blob(ctx, d.x - 60 + i * 40, d.y + 34, 19, 15, '#8a6238');
      ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(d.x - 60 + i * 40, d.y + 26, 19, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    nameplate(ctx, d.x, d.y - 96, d.name, '#7a4a16');
  }
  // Festival plaza: bunting ring and the great unlit lantern tree.
  const f = FESTIVAL;
  if (f.x > view.x - 520 && f.x < view.x + view.w + 520 && f.y > view.y - 520 && f.y < view.y + view.h + 520) {
    blob(ctx, f.x, f.y, 300, 210, '#e9d8a8');
    blob(ctx, f.x, f.y, 262, 180, '#f4e6bc');
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(f.x, f.y, 262, 180, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, x = f.x + Math.cos(a) * 250, y = f.y + Math.sin(a) * 168;
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x - 4, y - 74, 8, 76);
      ctx.fillStyle = ['#ff6b9d', '#ffd93c', '#4fc3c9', '#b388ff'][i % 4];
      ctx.beginPath(); ctx.roundRect(x - 15, y - 104, 30, 36, 10); ctx.fill();
      if (night > 0.2) blob(ctx, x, y - 86, 56, 44, `rgba(255,200,90,${0.32 * night})`);
    }
    nameplate(ctx, f.x, f.y - 238, f.name, '#7a4a16');
  }
}

export function nameplate(ctx, x, y, text, bg = 'rgba(43,32,58,0.85)') {
  ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 24, w, 46, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.9)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.fillText(text, x, y + 10);
}

// Each landmark is a small building portrait with its own motion.
export function paintLandmark(ctx, lm, t, lit, night) {
  const { x, y } = lm;
  shadow(ctx, x, y + 60, 120, 30, 0.55);
  if (lm.id === 'tidewatch') {
    if (night > 0.1 || lit) {
      const a = t * 0.55;
      const g = ctx.createRadialGradient(x, y - 300, 10, x, y - 300, 560);
      g.addColorStop(0, 'rgba(255,240,180,0.5)'); g.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, y - 300);
      ctx.lineTo(x + Math.cos(a - 0.16) * 580, y - 300 + Math.sin(a - 0.16) * 580);
      ctx.lineTo(x + Math.cos(a + 0.16) * 580, y - 300 + Math.sin(a + 0.16) * 580);
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4f0e6' : '#d63c2e';
      const w0 = 96 - i * 9, w1 = 96 - (i + 1) * 9, y0 = y + 60 - i * 66, y1 = y + 60 - (i + 1) * 66;
      ctx.beginPath(); ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x - w1 / 2, y1); ctx.lineTo(x + w1 / 2, y1); ctx.lineTo(x + w0 / 2, y0); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2b2038'; ctx.fillRect(x - 34, y - 306, 68, 40);
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(x, y - 286, 19 + Math.sin(t * 3) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2038';
    ctx.beginPath(); ctx.moveTo(x - 46, y - 306); ctx.lineTo(x, y - 356); ctx.lineTo(x + 46, y - 306); ctx.closePath(); ctx.fill();
  } else if (lm.id === 'millow') {
    ctx.fillStyle = '#f2e4c4';
    ctx.beginPath(); ctx.moveTo(x - 62, y + 70); ctx.lineTo(x - 40, y - 150); ctx.lineTo(x + 40, y - 150); ctx.lineTo(x + 62, y + 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b83a26';
    ctx.beginPath(); ctx.moveTo(x - 54, y - 148); ctx.lineTo(x, y - 222); ctx.lineTo(x + 54, y - 148); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a28'; ctx.fillRect(x - 17, y + 22, 34, 48);
    ctx.fillStyle = night > 0.2 ? '#ffd76a' : '#a8d4e6'; ctx.fillRect(x - 14, y - 96, 28, 34);
    ctx.save(); ctx.translate(x, y - 168); ctx.rotate(t * 0.5);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fff6dd'; ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(14, -17, 148, 34, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(138,98,56,0.6)'; ctx.lineWidth = 3;
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(14 + k * 37, -17); ctx.lineTo(14 + k * 37, 17); ctx.stroke(); }
    }
    ctx.restore();
    ctx.fillStyle = '#5f4023'; ctx.beginPath(); ctx.arc(x, y - 168, 15, 0, Math.PI * 2); ctx.fill();
  } else if (lm.id === 'brambleford') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 46, y - 210, 92, 280);
    ctx.strokeStyle = 'rgba(120,85,50,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(x - 46, y - 210, 92, 280);
    ctx.fillStyle = '#7a4fa3';
    ctx.beginPath(); ctx.moveTo(x - 62, y - 208); ctx.lineTo(x, y - 322); ctx.lineTo(x + 62, y - 208); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd93c'; ctx.beginPath(); ctx.arc(x, y - 334, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.arc(x, y - 150, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5f4023'; ctx.lineWidth = 6; ctx.stroke();
    const mins = t * 0.6;
    ctx.strokeStyle = '#2b2038'; ctx.lineCap = 'round';
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y - 150); ctx.lineTo(x + Math.cos(mins - Math.PI / 2) * 30, y - 150 + Math.sin(mins - Math.PI / 2) * 30); ctx.stroke();
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y - 150); ctx.lineTo(x + Math.cos(mins / 12 - Math.PI / 2) * 20, y - 150 + Math.sin(mins / 12 - Math.PI / 2) * 20); ctx.stroke();
    ctx.fillStyle = '#7a4a28'; ctx.beginPath(); ctx.roundRect(x - 20, y + 8, 40, 62, 16); ctx.fill();
    ctx.fillStyle = night > 0.2 ? '#ffd76a' : '#a8d4e6'; ctx.fillRect(x - 15, y - 74, 30, 40);
  } else if (lm.id === 'starfall') {
    blob(ctx, x, y + 66, 170, 44, '#dfe9ef');
    ctx.fillStyle = '#cfd8e2'; ctx.fillRect(x - 108, y - 66, 216, 134);
    ctx.fillStyle = '#8fa6ba';
    for (let i = 0; i < 5; i++) ctx.fillRect(x - 88 + i * 40, y - 34, 24, 66);
    const dg = ctx.createLinearGradient(x - 120, y - 220, x + 120, y - 60);
    dg.addColorStop(0, '#7fc7d9'); dg.addColorStop(0.55, '#3e7fa8'); dg.addColorStop(1, '#274b73');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.arc(x, y - 64, 122, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(x, y - 64, 122, Math.PI + (i + 2.5) * 0.42, Math.PI + (i + 2.5) * 0.42 + 0.3); ctx.stroke(); }
    ctx.save(); ctx.translate(x + 40, y - 150); ctx.rotate(-0.62 + Math.sin(t * 0.22) * 0.1);
    ctx.fillStyle = '#e8b84b'; ctx.beginPath(); ctx.roundRect(-16, -128, 32, 150, 12); ctx.fill();
    ctx.fillStyle = '#2b2038'; ctx.beginPath(); ctx.arc(0, -128, 17, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe98a';
    for (let i = 0; i < 7; i++) { const sx = x - 150 + i * 48, sy = y - 250 - (i % 3) * 36; ctx.beginPath(); ctx.arc(sx, sy, 4 + Math.sin(t * 2.4 + i) * 1.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (lm.id === 'kingsbridge') {
    ctx.fillStyle = '#b8a88e';
    ctx.beginPath(); ctx.roundRect(x - 300, y - 52, 600, 104, 20); ctx.fill();
    ctx.fillStyle = '#9c8a6e';
    for (const ax of [-190, 0, 190]) { ctx.beginPath(); ctx.arc(x + ax, y + 52, 72, Math.PI, 0); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#57b6cf';
    for (const ax of [-190, 0, 190]) { ctx.beginPath(); ctx.arc(x + ax, y + 56, 56, Math.PI, 0); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 300, y - 86, 600, 30);
    for (let i = 0; i < 13; i++) { ctx.fillStyle = '#8a7a5e'; ctx.fillRect(x - 292 + i * 48, y - 116, 12, 34); }
    ctx.fillStyle = '#8a7a5e'; ctx.fillRect(x - 300, y - 122, 600, 12);
    for (const lx of [-260, 260]) {
      ctx.fillStyle = '#5a4632'; ctx.fillRect(x + lx - 4, y - 190, 8, 76);
      ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.roundRect(x + lx - 15, y - 222, 30, 36, 8); ctx.fill();
      if (night > 0.1) blob(ctx, x + lx, y - 204, 84, 62, `rgba(255,200,90,${0.35 * Math.max(night, 0.4)})`);
    }
    // Towers at both ends of the crossing.
    for (const tx of [-318, 318]) {
      ctx.fillStyle = '#cfc0a4'; ctx.fillRect(x + tx - 38, y - 196, 76, 248);
      ctx.fillStyle = '#c8432b';
      ctx.beginPath(); ctx.moveTo(x + tx - 52, y - 194); ctx.lineTo(x + tx, y - 274); ctx.lineTo(x + tx + 52, y - 194); ctx.closePath(); ctx.fill();
      ctx.fillStyle = night > 0.2 ? '#ffd76a' : '#5a7a94'; ctx.fillRect(x + tx - 13, y - 150, 26, 40);
    }
  } else if (lm.id === 'veilfall') {
    ctx.fillStyle = '#8d9aa8';
    ctx.beginPath(); ctx.moveTo(x - 230, y + 90); ctx.lineTo(x - 150, y - 280); ctx.lineTo(x + 60, y - 330); ctx.lineTo(x + 220, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a7b6c4';
    ctx.beginPath(); ctx.moveTo(x - 150, y - 280); ctx.lineTo(x + 60, y - 330); ctx.lineTo(x + 130, y - 120); ctx.lineTo(x - 60, y - 90); ctx.closePath(); ctx.fill();
    const wg = ctx.createLinearGradient(x, y - 300, x, y + 90);
    wg.addColorStop(0, '#cfeef7'); wg.addColorStop(1, '#4fa8c9');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(x - 46, y - 296, 92, 380, 30); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.setLineDash([30, 26]); ctx.lineDashOffset = -t * 190;
    for (const off of [-26, 0, 26]) { ctx.beginPath(); ctx.moveTo(x + off, y - 280); ctx.lineTo(x + off, y + 70); ctx.stroke(); }
    ctx.setLineDash([]);
    blob(ctx, x, y + 96, 150, 44, '#8fd4e0');
    for (let i = 0; i < 9; i++) blob(ctx, x - 90 + i * 22, y + 66 - Math.abs(Math.sin(t * 2 + i)) * 26, 20, 13, 'rgba(255,255,255,0.75)');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - 90, y - 288); ctx.lineTo(x - 20, y - 348); ctx.lineTo(x + 70, y - 300); ctx.lineTo(x + 20, y - 272); ctx.closePath(); ctx.fill();
  } else if (lm.id === 'ember') {
    blob(ctx, x, y + 70, 230, 60, '#dcb06e');
    for (const [ox, hh] of [[-150, 190], [150, 190], [-92, 260], [92, 260]]) {
      ctx.fillStyle = '#c98a4e'; ctx.fillRect(x + ox - 24, y + 60 - hh, 48, hh);
      ctx.fillStyle = '#e8b84b'; ctx.beginPath(); ctx.arc(x + ox, y + 52 - hh, 17, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e0a35c'; ctx.fillRect(x - 176, y - 218, 352, 34);
    ctx.fillStyle = '#b83a26';
    ctx.beginPath(); ctx.moveTo(x - 200, y - 216); ctx.lineTo(x, y - 320); ctx.lineTo(x + 200, y - 216); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a2c1c';
    ctx.beginPath(); ctx.moveTo(x, y - 320); ctx.lineTo(x + 200, y - 216); ctx.lineTo(x + 30, y - 216); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5f3a20'; ctx.beginPath(); ctx.roundRect(x - 52, y - 96, 104, 156, 40); ctx.fill();
    // The great shrine lantern, breathing with flame.
    const fl = 1 + Math.sin(t * 5.2) * 0.07;
    if (lit || night > 0.1) blob(ctx, x, y - 40, 210 * fl, 170 * fl, `rgba(255,170,60,${lit ? 0.4 : 0.22})`);
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.roundRect(x - 34, y - 92, 68, 92, 18); ctx.fill();
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#ff8a2e';
    ctx.beginPath(); ctx.ellipse(x, y - 44, 17 * fl, 30 * fl, Math.sin(t * 4) * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath(); ctx.ellipse(x, y - 36, 8, 16 * fl, 0, 0, Math.PI * 2); ctx.fill();
  } else if (lm.id === 'quay') {
    ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 280, y + 30, 560, 34);
    for (let i = 0; i < 12; i++) ctx.fillRect(x - 268 + i * 48, y + 30, 12, 78);
    for (const [bx, col] of [[-190, '#c8432b'], [-40, '#2e8a7a'], [130, '#e08a2e']]) {
      const bob = Math.sin(t * 1.6 + bx) * 6;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(x + bx - 74, y + 96 + bob); ctx.lineTo(x + bx + 74, y + 96 + bob); ctx.lineTo(x + bx + 46, y + 140 + bob); ctx.lineTo(x + bx - 46, y + 140 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x + bx - 4, y - 26 + bob, 8, 124);
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.moveTo(x + bx + 6, y - 22 + bob); ctx.lineTo(x + bx + 62, y + 82 + bob); ctx.lineTo(x + bx + 6, y + 82 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x + bx, y - 40 + bob, 12, 0, Math.PI * 2); ctx.fill();
      if (night > 0.1) blob(ctx, x + bx, y - 40 + bob, 62, 48, `rgba(255,200,90,${0.3 * night})`);
    }
    for (let i = 0; i < 7; i++) {
      const lx = x - 240 + i * 80, ly = y - 46 + Math.sin(i * 1.3) * 12;
      ctx.strokeStyle = 'rgba(90,70,50,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx - 40, ly - 34); ctx.quadraticCurveTo(lx, ly - 8, lx + 40, ly - 34); ctx.stroke();
      ctx.fillStyle = ['#ff6b9d', '#ffd93c', '#4fc3c9'][i % 3];
      ctx.beginPath(); ctx.roundRect(lx - 14, ly - 16, 28, 34, 10); ctx.fill();
    }
  }
  // Beacon flame above the five beacon landmarks once lit.
  if (lm.beacon && lit) {
    const by = lm.id === 'tidewatch' ? y - 286 : lm.id === 'millow' ? y - 240 : lm.id === 'starfall' ? y - 210 : lm.id === 'veilfall' ? y - 330 : y - 340;
    blob(ctx, x, by, 120, 96, 'rgba(255,200,90,0.4)');
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x, by, 20 + Math.sin(t * 4) * 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,140,0.8)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, by, 44 + Math.sin(t * 2.2) * 7, 0, Math.PI * 2); ctx.stroke();
  }
  nameplate(ctx, x, y + 128, lm.name);
}

export function paintAllLandmarks(ctx, view, t, litSet, night) {
  for (const lm of LANDMARKS) {
    if (lm.x < view.x - 700 || lm.x > view.x + view.w + 700 || lm.y < view.y - 700 || lm.y > view.y + view.h + 700) continue;
    paintLandmark(ctx, lm, t, litSet.has(lm.id), night);
  }
}
