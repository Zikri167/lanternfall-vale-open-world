// The valley atlas: every place, road and scattered prop of Lanternfall Vale,
// laid out once from a fixed seed so the world is identical on every visit.

export const WORLD = { w: 4200, h: 3000 };

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Eight landmarks, each with its own silhouette in the painter and a beacon
// on five of them. Coordinates are world units, origin at the north-west.
export const LANDMARKS = [
  { id: 'millow', name: 'Millow Windmill', x: 760, y: 980, beacon: true, blurb: 'Grain sails over the flower meadows' },
  { id: 'brambleford', name: 'Brambleford', x: 620, y: 1560, beacon: false, blurb: 'Red roofs and the clock tower' },
  { id: 'starfall', name: 'Starfall Dome', x: 2050, y: 430, beacon: true, blurb: 'The observatory above the snowline' },
  { id: 'kingsbridge', name: 'Kingsbridge', x: 1980, y: 1500, beacon: false, blurb: 'Stone arches over the River Lume' },
  { id: 'veilfall', name: 'Veilfall', x: 2620, y: 820, beacon: true, blurb: 'A waterfall that catches the light' },
  { id: 'ember', name: 'Ember Shrine', x: 3180, y: 1960, beacon: true, blurb: 'The desert shrine of first flame' },
  { id: 'quay', name: 'Lantern Quay', x: 1760, y: 2520, beacon: false, blurb: 'Boats and paper lanterns on Mirror Lake' },
  { id: 'tidewatch', name: 'Tidewatch Light', x: 3820, y: 1180, beacon: true, blurb: 'The striped lighthouse of the east shore' },
];

export const FESTIVAL = { x: 1050, y: 2050, name: 'Festival Plaza' };
export const OIL_DEPOT = { x: 700, y: 1430, name: 'Lamp Oil Depot' };
export const SCOOTER_HOME = { x: 860, y: 1620 };

// The great road: a bright thread tying every landmark together, with two
// spurs. Roads are polylines the painter strokes and the scooter loves.
export const ROADS = [
  [[420, 1560], [620, 1560], [860, 1620], [1050, 2050], [1400, 2280], [1760, 2520], [2300, 2400], [2900, 2180], [3180, 1960], [3560, 1600], [3820, 1180]],
  [[620, 1560], [700, 1240], [760, 980], [1180, 760], [1600, 560], [2050, 430], [2400, 620], [2620, 820], [3000, 980], [3820, 1180]],
  [[1050, 2050], [1350, 1820], [1680, 1620], [1980, 1500], [2380, 1420], [2900, 1500], [3560, 1600]],
  [[1980, 1500], [2020, 1080], [2050, 430]],
  [[1760, 2520], [1980, 2050], [2380, 1420]],
];

// The River Lume, winding from the snow peaks to Mirror Lake.
export const RIVER = [[2280, 60], [2180, 420], [2050, 760], [1960, 1120], [1980, 1500], [1880, 1900], [1760, 2280], [1720, 2520]];
export const LAKE = { x: 1650, y: 2720, rx: 620, ry: 300 };

export const HOUSES = [];
{
  const rng = makeRng(7101);
  // Brambleford village cluster around the clock tower.
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2, r = 130 + rng() * 330;
    const x = 620 + Math.cos(a) * r * 1.25, y = 1560 + Math.sin(a) * r * 0.8;
    if (Math.hypot(x - 620, y - 1560) < 120) continue;
    HOUSES.push({ x, y, w: 74 + rng() * 46, h: 62 + rng() * 34, roof: ['#c8432b', '#b83a26', '#d65336', '#a93420'][i % 4], label: ['Pippa', 'Old Tam', 'Moss', 'Wren\u2019s Hut', 'Baker Jo', ''][i % 6] });
  }
  // Festival plaza stalls and quay cottages.
  for (let i = 0; i < 10; i++) HOUSES.push({ x: 880 + i * 42, y: 1880 + (i % 2) * 300, w: 66, h: 54, roof: ['#e08a2e', '#7a4fa3', '#2e8a7a', '#c8432b'][i % 4], label: '' });
  for (let i = 0; i < 8; i++) HOUSES.push({ x: 1480 + i * 78, y: 2380 + (i % 3) * 40, w: 70, h: 58, roof: '#2e6f8a', label: '' });
}

export const PARCEL_HOUSES = [
  { x: 430, y: 1320, who: 'Pippa' },
  { x: 1560, y: 2380, who: 'Baker Jo' },
  { x: 3520, y: 1480, who: 'Old Tam' },
];

// Scattered dressing: pines in the middle forest, palms by the oasis,
// flowers in the west meadow, cacti in the desert, rocks in the snow.
export const PROPS = [];
{
  const rng = makeRng(4242);
  const scatter = (kind, n, x0, x1, y0, y1) => {
    for (let i = 0; i < n; i++) PROPS.push({ kind, x: x0 + rng() * (x1 - x0), y: y0 + rng() * (y1 - y0), s: 0.7 + rng() * 0.8, v: rng() });
  };
  scatter('pine', 340, 1150, 2900, 350, 2100);
  scatter('pine', 90, 300, 1100, 500, 1200);
  scatter('oak', 130, 150, 1500, 900, 2600);
  scatter('flower', 420, 120, 1400, 800, 2500);
  scatter('cactus', 90, 2700, 3950, 1750, 2850);
  scatter('palm', 46, 2950, 3650, 2150, 2700);
  scatter('rock', 130, 900, 3300, 80, 700);
  scatter('rock', 70, 2600, 4000, 1700, 2900);
  scatter('tuft', 380, 100, 4100, 200, 2900);
  PROPS.sort((a, b) => a.y - b.y);
}

// Roadside lanterns and wooden signposts where the roads fork.
export const LAMPS = [];
for (const road of ROADS) {
  for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 300);
    for (let k = 1; k <= steps; k++) {
      const t = k / (steps + 1);
      LAMPS.push({ x: ax + (bx - ax) * t + 46, y: ay + (by - ay) * t - 30 });
    }
  }
}
export const SIGNS = [
  { x: 930, y: 1700, lines: ['Festival Plaza \u2193', 'Kingsbridge \u2192'] },
  { x: 1900, y: 1380, lines: ['Starfall Dome \u2191', 'Tidewatch \u2192'] },
  { x: 3420, y: 2260, lines: ['Ember Shrine \u2196', 'Lantern Quay \u2190'] },
  { x: 720, y: 1120, lines: ['Millow \u2191', 'Brambleford \u2193'] },
];

export function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}

export function distToRiver(x, y) {
  let best = 1e9;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}

// What the ground under a point feels like: drives speed on foot and wheels.
export function groundKind(x, y) {
  if (x > 3980) return 'sea';
  const lakeD = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (lakeD < 1) return 'water';
  if (distToRiver(x, y) < 62 && Math.hypot(x - 1980, y - 1500) > 150) return 'water';
  if (distToRoads(x, y) < 58) return 'road';
  if (y < 620) return 'snow';
  if (x > 2650 && y > 1700) return 'sand';
  if (x > 3850) return 'beach';
  return 'grass';
}
