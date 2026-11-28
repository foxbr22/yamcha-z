'use strict';
// =====================================================================
//  WORLD — mapa explorável (andar, voar, Ki, encontros, NPCs)
// =====================================================================
const TS = 32;
const T_ = { DEEP: 0, SHAL: 1, GRASS: 2, FOREST: 3, MOUNT: 4, DESERT: 5, ROCK: 6, SNOW: 7, BEACH: 8, CITY: 9, LAVA: 10, TILE: 11, VOID: 12, NGRASS: 13, NWATER: 14, NMESA: 15, SFLOOR: 16, SWALL: 17, DEAD: 18, RUBBLE: 19, LAB: 20 };
const WALK_BLOCK = new Set([T_.DEEP, T_.SHAL, T_.MOUNT, T_.LAVA, T_.VOID, T_.NWATER, T_.NMESA, T_.SWALL]);
const FLY_BLOCK = new Set([T_.VOID, T_.SWALL]);
const BIOME = { 2: 'plains', 3: 'forest', 4: 'mountain', 5: 'desert', 6: 'wasteland', 7: 'snow', 8: 'plains', 0: 'sea', 1: 'sea', 10: 'volcano', 13: 'namek', 14: 'namek', 15: 'namek', 18: 'ruins', 19: 'ruins' };
const BIOME_BG = { plains: 'plains', forest: 'forest', mountain: 'mountain', desert: 'desert', wasteland: 'wasteland', snow: 'snow', sea: 'ocean', volcano: 'volcano', namek: 'namek', ruins: 'ruins' };

// ---------------------------------------------------------------- geração dos mapas
const EARTH_COARSE = [
  '~~~~~~~sssssss~~~~~~',
  '~~~~ssssmmmmss~mm~~~',
  '~~~....ssmmm..fmmm~~',
  '~~...cc..mm..ffmmm~~',
  '~~..ccc....f..f.mm~~',
  '~~~..cc...fff...rr~~',
  '~~..........ff.rrrr~',
  '~v~..dd....fff..rrr~',
  '~~~.ddddd..ff...rrr~',
  '~~~ddddddd...cc.rr~~',
  '~~~~dddd.....cc.~~~~',
  '~~~~~~~b..bb~~~~~b~~',
  '~~~~~~~~~~~~~~~~bb~~',
  '~~~~~~~~~~~~~~~~~~~~',
];
const COARSE_T = { '~': T_.DEEP, '.': T_.GRASS, 'f': T_.FOREST, 'm': T_.MOUNT, 'd': T_.DESERT, 'r': T_.ROCK, 's': T_.SNOW, 'b': T_.BEACH, 'c': T_.CITY, 'v': T_.LAVA };

function valueNoise(seed) {
  const rnd = seeded(seed); const g = []; for (let i = 0; i < 64 * 64; i++) g.push(rnd());
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const at = (a, b) => g[((b & 63) * 64 + (a & 63))]; const s = t => t * t * (3 - 2 * t); const a = lerp(at(xi, yi), at(xi + 1, yi), s(xf)), b = lerp(at(xi, yi + 1), at(xi + 1, yi + 1), s(xf)); return lerp(a, b, s(yf)); };
}
function genFromCoarse(coarse, k, map, seed) {
  const cw = coarse[0].length, ch = coarse.length, w = cw * k, h = ch * k;
  const n1 = valueNoise(seed), n2 = valueNoise(seed + 9);
  const t = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const jx = (n1(x * .18, y * .18) - .5) * k * 1.3, jy = (n2(x * .18, y * .18) - .5) * k * 1.3;
    const cx = clamp(Math.floor((x + jx) / k), 0, cw - 1), cy = clamp(Math.floor((y + jy) / k), 0, ch - 1);
    t[y * w + x] = map[coarse[cy][cx]];
  }
  // praias e águas rasas
  const out = t.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = t[y * w + x];
    let nearW = false, nearL = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = t[clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1)]; if (q === T_.DEEP) nearW = true; else nearL = true; }
    if (v === T_.DEEP && nearL) out[y * w + x] = T_.SHAL;
    else if (v === T_.GRASS && nearW) out[y * w + x] = T_.BEACH;
  }
  return { w, h, t: out };
}
function stamp(m, cx, cy, r, type, onlyIf) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
    if ((x - cx) ** 2 + (y - cy) ** 2 > r * r + r) continue;
    if (onlyIf && !onlyIf(m.t[y * m.w + x])) continue;
    m.t[y * m.w + x] = type;
  }
}
const MAPS = {};
function buildMaps() {
  // Terra
  const e = genFromCoarse(EARTH_COARSE, 4, COARSE_T, 1337);
  stamp(e, 22, 17, 5, T_.CITY); stamp(e, 54, 38, 4, T_.CITY);
  stamp(e, 60, 13, 3, T_.GRASS); stamp(e, 69, 29, 4, T_.ROCK); stamp(e, 70, 48, 2, T_.BEACH);
  stamp(e, 46, 25, 3, T_.GRASS); stamp(e, 48, 6, 2, T_.GRASS); stamp(e, 25, 34, 2, T_.DESERT); stamp(e, 34, 9, 3, T_.GRASS);
  stamp(e, 38, 3, 3, T_.SNOW); stamp(e, 6, 29, 2, T_.ROCK); stamp(e, 63, 33, 4, T_.ROCK);
  MAPS.earth = Object.assign(e, { id: 'earth', name: 'Terra', palette: 'earth' });
  // Terra devastada (futuro)
  const r = { w: e.w, h: e.h, t: e.t.map(v => v === T_.GRASS ? T_.DEAD : v === T_.CITY ? T_.RUBBLE : v === T_.FOREST ? (Math.random() < .6 ? T_.DEAD : T_.FOREST) : v) };
  MAPS.ruins = Object.assign(r, { id: 'ruins', name: 'Terra — anos depois', palette: 'ruins' });
  // Templo de Kami
  const L = { w: 30, h: 22, t: new Uint8Array(30 * 22).fill(T_.VOID) };
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const dx = (x - 14.5) / 12.5, dy = (y - 10.5) / 9; if (dx * dx + dy * dy < 1) L.t[y * L.w + x] = T_.TILE; }
  MAPS.lookout = Object.assign(L, { id: 'lookout', name: 'Templo de Kami-Sama', palette: 'lookout' });
  // Namek
  const NC = [
    '~~~~~~~~~~~~~~~~~~',
    '~~nnn~~~~~NNnn~~~~',
    '~nnnnn~~~nnnnnn~~~',
    '~~nnn~~~~~nnnn~~n~',
    '~~~~~~nnn~~~~~nnn~',
    '~~nn~nnNnn~~~nnnn~',
    '~nnnn~nnnn~~~~nn~~',
    '~~nn~~~nn~~nnn~~~~',
    '~~~~~~~~~~nnnnn~~~',
    '~~~nnnn~~~~nnn~~~~',
    '~~nnnnnn~~~~~~~nn~',
    '~~~~~~~~~~~~~~~~~~',
  ];
  const nm = genFromCoarse(NC, 4, { '~': T_.NWATER, 'n': T_.NGRASS, 'N': T_.NMESA }, 77);
  for (let i = 0; i < nm.t.length; i++) { if (nm.t[i] === T_.SHAL || nm.t[i] === T_.DEEP) nm.t[i] = T_.NWATER; if (nm.t[i] === T_.BEACH) nm.t[i] = T_.NGRASS; }
  MAPS.namek = Object.assign(nm, { id: 'namek', name: 'Namekusei', palette: 'namek' });
  // Nave
  const sh = { w: 20, h: 14, t: new Uint8Array(20 * 14).fill(T_.SWALL) };
  for (let y = 0; y < sh.h; y++) for (let x = 0; x < sh.w; x++) { const dx = (x - 9.5) / 8.6, dy = (y - 6.5) / 5.6; if (dx * dx + dy * dy < 1) sh.t[y * sh.w + x] = T_.SFLOOR; }
  MAPS.ship = Object.assign(sh, { id: 'ship', name: 'Nave', palette: 'ship' });
  // Laboratório de Gero
  const lb = { w: 26, h: 16, t: new Uint8Array(26 * 16).fill(T_.SWALL) };
  for (let y = 1; y < lb.h - 1; y++) for (let x = 1; x < lb.w - 1; x++) lb.t[y * lb.w + x] = T_.LAB;
  for (let x = 8; x < 18; x++) lb.t[7 * lb.w + x] = T_.SWALL;
  MAPS.gerolab = Object.assign(lb, { id: 'gerolab', name: 'Laboratório secreto', palette: 'lab' });
}

// ---------------------------------------------------------------- desenho de tiles
const TILE_COL = {
  [T_.DEEP]: '#1f6fc0', [T_.SHAL]: '#3a9ae0', [T_.GRASS]: '#6cbf4f', [T_.FOREST]: '#4f9a3a', [T_.MOUNT]: '#8a9a6a', [T_.DESERT]: '#e8cc8a',
  [T_.ROCK]: '#c8996a', [T_.SNOW]: '#eef4fa', [T_.BEACH]: '#f2dc9a', [T_.CITY]: '#b8bcc6', [T_.LAVA]: '#4a2a2a', [T_.TILE]: '#f2efe6', [T_.VOID]: '#bfe0ff',
  [T_.NGRASS]: '#4ab89a', [T_.NWATER]: '#4cb8c8', [T_.NMESA]: '#6a9a8a', [T_.SFLOOR]: '#c8ccd8', [T_.SWALL]: '#5a6070', [T_.DEAD]: '#8a8a6a', [T_.RUBBLE]: '#7a7470', [T_.LAB]: '#3a4048',
};
function drawMountainPeak(c, m, tx, ty, x, y) {
  const rnd = seeded(tx * 7919 + ty * 104729 + 4 * 13);
  const px = x + 2 + rnd() * 8, h = 28 + rnd() * 16, w = 30 + rnd() * 8;
  const base = m.palette === 'ruins' ? '#6a6460' : '#9a8a7a';
  poly(c, [[px - 4, y + TS + 2], [px + w * .45, y + TS - h], [px + w, y + TS + 2]], base, OUT, 1.4);
  poly(c, [[px + w * .45, y + TS - h], [px + w * .45 + 3, y + TS + 2], [px + w, y + TS + 2]], shade(base, -.2));
  poly(c, [[px + w * .45, y + TS - h], [px + w * .3, y + TS - h + 10], [px + w * .4, y + TS - h + 8], [px + w * .5, y + TS - h + 12], [px + w * .62, y + TS - h + 9]], '#f4f6fa');
}
function drawTile(c, m, tx, ty, x, y, noBase) {
  const v = m.t[ty * m.w + tx];
  const rnd = seeded(tx * 7919 + ty * 104729 + v * 13);
  let col = TILE_COL[v];
  if (m.palette === 'ruins' && (v === T_.DEEP || v === T_.SHAL)) col = v === T_.DEEP ? '#2a4a6a' : '#3a5a7a';
  if (!noBase) { c.fillStyle = col; c.fillRect(x, y, TS + .5, TS + .5); }
  switch (v) {
    case T_.GRASS: case T_.DEAD: case T_.NGRASS:
      for (let i = 0; i < 3; i++) { const gx = x + rnd() * TS, gy = y + rnd() * TS; c.strokeStyle = shade(col, -.25); c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 2, gy - 5); c.moveTo(gx, gy); c.lineTo(gx + 2, gy - 5); c.stroke(); }
      if (rnd() < .05) dot(c, x + rnd() * TS, y + rnd() * TS, 2, v === T_.NGRASS ? '#c8f0ff' : '#fff2a0');
      break;
    case T_.FOREST:
      for (let i = 0; i < 2; i++) { const gx = x + 6 + rnd() * 20, gy = y + 10 + rnd() * 18; dot(c, gx, gy + 3, 9, 'rgba(0,0,0,.18)'); dot(c, gx, gy, 9 + rnd() * 3, m.palette === 'ruins' ? '#5a5a3a' : '#2f7a32', OUT, 1.2); dot(c, gx - 3, gy - 3, 4, m.palette === 'ruins' ? '#6a6a4a' : '#4f9a42'); }
      break;
    case T_.MOUNT: break;
    case T_.DESERT: case T_.BEACH:
      c.strokeStyle = shade(col, -.12); c.lineWidth = 1.2; c.beginPath(); const dy = y + 8 + rnd() * 16; c.moveTo(x, dy); c.quadraticCurveTo(x + 16, dy - 5, x + TS, dy); c.stroke();
      if (v === T_.DESERT && rnd() < .06) { c.fillStyle = '#4a9a3a'; c.fillRect(x + 14, y + 8, 4, 16); c.fillRect(x + 10, y + 12, 4, 3); c.fillRect(x + 18, y + 10, 4, 3); }
      break;
    case T_.ROCK:
      if (rnd() < .5) { const rx = x + rnd() * 24 + 4, ry = y + rnd() * 24 + 4; ell(c, rx, ry, 5, 3, 0, '#a87444', OUT, 1); }
      break;
    case T_.SNOW:
      if (rnd() < .3) dot(c, x + rnd() * TS, y + rnd() * TS, 3, '#d8e6f2');
      break;
    case T_.DEEP: case T_.SHAL: case T_.NWATER:
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.beginPath(); const wy = y + 8 + rnd() * 16, wx = x + rnd() * 10; c.moveTo(wx, wy); c.quadraticCurveTo(wx + 6, wy - 3, wx + 12, wy); c.stroke();
      break;
    case T_.CITY: {
      const inner = [[0, -1], [1, 0], [0, 1], [-1, 0]].every(([dx, dy]) => { const q = m.t[(ty + dy) * m.w + tx + dx]; return q === T_.CITY; });
      if (inner) { c.strokeStyle = 'rgba(80,80,100,.22)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, TS - 1, TS - 1); }
      break;
    }
    case T_.RUBBLE:
      for (let i = 0; i < 2; i++) { c.fillStyle = '#5a5450'; c.fillRect(x + rnd() * 24, y + rnd() * 24, 4 + rnd() * 6, 3 + rnd() * 4); }
      break;
    case T_.LAVA:
      c.strokeStyle = '#ff6a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + rnd() * TS, y); c.lineTo(x + rnd() * TS, y + TS); c.stroke();
      break;
    case T_.TILE: {
      const inner = [[0, -1], [1, 0], [0, 1], [-1, 0]].every(([dx, dy]) => m.t[(ty + dy) * m.w + tx + dx] === T_.TILE);
      if (inner) { c.strokeStyle = '#d8d2c2'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, TS - 1, TS - 1); }
      break;
    }
    case T_.VOID:
      if (rnd() < .25) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 3; k++) dot(c, x + rnd() * TS, y + rnd() * TS, 6 + rnd() * 8, 'rgba(255,255,255,.85)'); }
      break;
    case T_.NMESA:
      if (rnd() < .4) { const tx2 = x + 8 + rnd() * 16; seg(c, [tx2, y + TS - 4], [tx2, y + 8], 2, '#2a6a5a'); dot(c, tx2, y + 8, 7, '#3fb8a0', '#1f6a5a', 1.2); }
      break;
    case T_.SFLOOR: case T_.LAB:
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, TS - 1, TS - 1);
      if (rnd() < .1) dot(c, x + 4, y + 4, 1.5, 'rgba(0,0,0,.3)');
      break;
  }
}

// ---------------------------------------------------------------- objetos do mapa
const OBJ_DRAW = {
  none() { },
  shop(c, o) {
    building(c, o.px - 24, o.py + 10, 48, 46, '#f2d8a8', 'rgba(90,140,200,.7)');
    c.fillStyle = '#d8402a'; c.fillRect(o.px - 26, o.py - 40, 52, 12); c.strokeStyle = OUT; c.lineWidth = 1.5; c.strokeRect(o.px - 26, o.py - 40, 52, 12);
    outlinedText(c, 'LOJA', o.px, o.py - 30, 11, '#fff', OUT, FONT_D, 'center', 2);
  },
  building(c, o, t) { building(c, o.px - 22, o.py + 10, 44, 54 + (o.h || 0), o.col || '#c8d4e0', 'rgba(90,120,170,.6)'); },
  apartment(c, o, t) { building(c, o.px - 26, o.py + 12, 52, 70, '#e2c89a', 'rgba(255,240,180,.8)'); c.fillStyle = '#5a3a20'; c.fillRect(o.px - 6, o.py - 4, 12, 16); },
  capsule(c, o, t) {
    c.beginPath(); c.ellipse(o.px, o.py + 10, 46, 42, 0, Math.PI, TAU); c.fillStyle = '#f4f6fa'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#e8eef6'; c.fillRect(o.px - 46, o.py + 8, 92, 8); c.strokeRect(o.px - 46, o.py + 8, 92, 8);
    outlinedText(c, 'CAPSULE', o.px, o.py - 8, 13, '#2a55c9', '#fff', FONT_D, 'center', 3);
  },
  kamehouse(c, o, t) { c.fillStyle = '#f2a0b8'; c.fillRect(o.px - 18, o.py - 10, 36, 24); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 18, o.py - 10, 36, 24); poly(c, [[o.px - 22, o.py - 10], [o.px, o.py - 28], [o.px + 22, o.py - 10]], '#d84a4a', OUT, 2); palmAt(c, o.px + 30, o.py + 14, .45); },
  tower(c, o, t) {
    c.fillStyle = '#d8c8a8'; c.fillRect(o.px - 7, o.py - 260, 14, 270); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 7, o.py - 260, 14, 270);
    for (let y = o.py - 250; y < o.py; y += 22) { c.strokeStyle = '#a89a7a'; c.beginPath(); c.moveTo(o.px - 7, y); c.lineTo(o.px + 7, y + 8); c.stroke(); }
    c.save(); c.globalAlpha = .9; for (let i = 0; i < 4; i++) dot(c, o.px - 20 + i * 14, o.py - 250, 14, '#fff'); c.restore();
    ell(c, o.px, o.py + 10, 20, 7, 0, '#8a7a5a', OUT, 2);
  },
  dome(c, o, t) { c.beginPath(); c.ellipse(o.px, o.py + 8, 24, 22, 0, Math.PI, TAU); c.fillStyle = o.col || '#f2ecda'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(o.px, o.py - 12, 20, 7, 0, Math.PI, TAU); c.fillStyle = o.roof || '#d84a3a'; c.fill(); c.stroke(); c.fillStyle = '#5a3a20'; c.fillRect(o.px - 5, o.py - 4, 10, 12); },
  cave(c, o, t) { c.beginPath(); c.ellipse(o.px, o.py + 6, 30, 24, 0, Math.PI, TAU); c.fillStyle = o.col || '#8a6a4a'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(o.px, o.py + 8, 14, 14, 0, Math.PI, TAU); c.fillStyle = '#1a1018'; c.fill(); },
  castle(c, o, t) { c.fillStyle = '#9a9488'; c.fillRect(o.px - 30, o.py - 24, 60, 36); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 30, o.py - 24, 60, 36); for (const sx of [-30, 30]) { c.fillStyle = '#8a8478'; c.fillRect(o.px + sx - 7, o.py - 40, 14, 52); c.strokeRect(o.px + sx - 7, o.py - 40, 14, 52); poly(c, [[o.px + sx - 10, o.py - 40], [o.px + sx, o.py - 56], [o.px + sx + 10, o.py - 40]], '#c8302a', OUT, 2); } },
  rrbase(c, o, t) { c.fillStyle = '#6a6a72'; c.fillRect(o.px - 34, o.py - 22, 68, 34); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 34, o.py - 22, 68, 34); outlinedText(c, 'RR', o.px, o.py + 2, 20, '#c51d1d', '#fff', FONT_D, 'center', 3); },
  volcano(c, o, t) { poly(c, [[o.px - 40, o.py + 12], [o.px - 10, o.py - 34], [o.px + 10, o.py - 34], [o.px + 40, o.py + 12]], '#4a3a3a', OUT, 2); poly(c, [[o.px - 10, o.py - 34], [o.px + 10, o.py - 34], [o.px + 4, o.py - 24], [o.px - 6, o.py - 22]], '#ff6a1a'); for (let i = 0; i < 3; i++) dot(c, o.px + Math.sin(t + i) * 8, o.py - 44 - ((t * 20 + i * 12) % 30), 5, 'rgba(90,80,80,.5)'); },
  stadium(c, o, t) { c.beginPath(); c.ellipse(o.px, o.py, 44, 26, 0, 0, TAU); c.fillStyle = '#d8d8e0'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(o.px, o.py, 30, 16, 0, 0, TAU); c.fillStyle = '#4aa84a'; c.fill(); },
  ship(c, o, t) { drawShip(c, o.px, o.py - 10, .45, o.kind, t); },
  pod(c, o, t) { ell(c, o.px, o.py + 8, 30, 10, 0, 'rgba(90,55,25,.5)'); drawPod(c, o.px, o.py - 4, .7, o.open); },
  dragonball(c, o, t) { drawDragonBall(c, o.px, o.py - 6 + Math.sin(t * 3) * 3, 9, o.stars || 1); },
  namekhouse(c, o, t) { domeHouse(c, o.px, o.py + 10, .7, '#f2f2f2'); },
  freezaship(c, o, t) { c.beginPath(); c.ellipse(o.px, o.py, 60, 18, 0, 0, TAU); c.fillStyle = '#e8e4f0'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(o.px, o.py - 8, 40, 14, 0, Math.PI, TAU); c.fill(); c.stroke(); for (let i = -2; i <= 2; i++) dot(c, o.px + i * 20, o.py, 4, '#ff6a8a'); },
  pillar(c, o, t) { c.fillStyle = '#6a9a8a'; c.fillRect(o.px - 10, o.py - 70, 20, 80); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 10, o.py - 70, 20, 80); domeHouse(c, o.px, o.py - 66, .6, '#f2f2f2'); },
  palace(c, o, t) { c.fillStyle = '#f4f0e6'; c.fillRect(o.px - 50, o.py - 30, 100, 44); c.strokeStyle = '#8a7a5a'; c.lineWidth = 2; c.strokeRect(o.px - 50, o.py - 30, 100, 44); c.beginPath(); c.ellipse(o.px, o.py - 30, 50, 36, 0, Math.PI, TAU); c.fillStyle = '#f8f6ee'; c.fill(); c.stroke(); c.fillStyle = '#2a2a3a'; c.fillRect(o.px - 9, o.py - 8, 18, 22); },
  palm(c, o) { palmAt(c, o.px, o.py + 10, .5); },
  tree(c, o) { treeAt(c, o.px, o.py + 10, .7, o.col || '#3f8a42'); },
  crater(c, o) { ell(c, o.px, o.py, o.r || 40, (o.r || 40) * .4, 0, 'rgba(90,55,25,.5)', 'rgba(60,35,15,.7)', 2); },
  machine(c, o, t) { c.fillStyle = '#7a8090'; c.fillRect(o.px - 18, o.py - 40, 36, 52); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 18, o.py - 40, 36, 52); c.fillStyle = '#2a2e3a'; c.fillRect(o.px - 12, o.py - 30, 24, 18); outlinedText(c, (S.gravity || 1) + 'G', o.px, o.py - 16, 13, '#ff5a4a', '#000', FONT_D, 'center', 2); },
  bed(c, o) { c.fillStyle = '#f2f2f2'; c.fillRect(o.px - 18, o.py - 10, 36, 22); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(o.px - 18, o.py - 10, 36, 22); c.fillStyle = '#5a7ad8'; c.fillRect(o.px - 18, o.py, 36, 12); },
  table(c, o) { ell(c, o.px, o.py, 22, 12, 0, '#a8784a', OUT, 2); },
  tube(c, o, t) { c.fillStyle = 'rgba(90,255,160,.3)'; c.fillRect(o.px - 14, o.py - 44, 28, 56); c.strokeStyle = '#8a9ab0'; c.lineWidth = 3; c.strokeRect(o.px - 14, o.py - 44, 28, 56); if (o.inside) drawFighter(c, spec(o.inside), poseRad(POSES.slump), o.px, o.py + 8, .4, 1, { t }); },
  door(c, o) { c.fillStyle = '#2a2e36'; c.fillRect(o.px - 16, o.py - 30, 32, 42); c.strokeStyle = '#8a9ab0'; c.lineWidth = 2; c.strokeRect(o.px - 16, o.py - 30, 32, 42); },
  sign(c, o) { c.fillStyle = '#8a6036'; c.fillRect(o.px - 2, o.py - 16, 4, 26); c.fillStyle = '#c8985a'; c.fillRect(o.px - 14, o.py - 22, 28, 14); c.strokeStyle = OUT; c.lineWidth = 1.5; c.strokeRect(o.px - 14, o.py - 22, 28, 14); },
  npc(c, o, t) {
    const sp = spec(o.spec);
    const pn = o.pose || (sp.monster ? 'idle' : 'stand');
    drawFighter(c, sp, poseRad(poseObj(pn, t + (o.tOff || 0))), o.px, o.py + 10 - (o.alt || 0), o.sc || .4, o.face || 1, { t: t + (o.tOff || 0), pname: pn });
  },
};

// ---------------------------------------------------------------- cena do mundo
const World = {
  map: null, objs: [], px: 0, py: 0, face: 1, flying: false, kiUp: false, alt: 0, t: 0, cam: { x: 0, y: 0 },
  stepAcc: 0, grace: 6, moving: false, busy: false, chunks: new Map(), prompt: null, near: null, markers: [], enc: null, zones: [],
  kiSources: [], noEnc: false, walkT: 0, auraSnd: 0, hint: null,
  load(id, tx, ty, o) {
    o = o || {};
    this.map = MAPS[id]; this.chunks.clear();
    this.px = (tx + .5) * TS; this.py = (ty + .5) * TS;
    this.flying = !!o.flying || (WALK_BLOCK.has(this.tileAt(this.px, this.py))); this.kiUp = false;
    this.objs = []; this.zones = []; this.markers = []; this.kiSources = [];
    this.cam.x = this.px - W / 2; this.cam.y = this.py - H / 2; this.clampCam();
    this.grace = 6; this.stepAcc = 0; this.zoneInit = false;
    if (o.music !== false) Music.play(o.music || (id === 'namek' ? 'namek' : id === 'lookout' || id === 'ship' ? 'calm' : id === 'ruins' || id === 'gerolab' ? 'tension' : 'field'));
    S.map = { id, x: tx, y: ty };
  },
  enter(id, tx, ty, o) { this.load(id, tx, ty, o); G.scene = this; },
  snapshot() {
    return { map: this.map, px: this.px, py: this.py, flying: this.flying, alt: this.alt, objs: this.objs.slice(), zones: this.zones.slice(), markers: this.markers.slice(),
      kiSources: this.kiSources.slice(), enc: this.enc, noEnc: this.noEnc, hint: this.hint };
  },
  restore(w) {
    Object.assign(this, { map: w.map, px: w.px, py: w.py, flying: w.flying, alt: w.alt, objs: w.objs, zones: w.zones, markers: w.markers, kiSources: w.kiSources, enc: w.enc, noEnc: w.noEnc, hint: w.hint });
    this.chunks.clear(); this.zoneInit = false; this.grace = 6;
    this.cam.x = this.px - W / 2; this.cam.y = this.py - H / 2; this.clampCam();
  },
  tileAt(x, y) { const m = this.map; const tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return T_.VOID; return m.t[ty * m.w + tx]; },
  blocked(x, y) {
    const t = this.tileAt(x, y);
    if (this.flying ? FLY_BLOCK.has(t) : WALK_BLOCK.has(t)) return true;
    for (const o of this.objs) if (o.solid && this.vis(o) && Math.abs(o.px - x) < (o.sw || 14) && Math.abs(o.py - y) < (o.sh || 10)) return true;
    return false;
  },
  vis(o) { return !o.visible || o.visible(); },
  add(o) {
    o.px = (o.x + .5) * TS; o.py = (o.y + .5) * TS;
    this.objs.push(o); return o;
  },
  npc(id, x, y, talk, o) { return this.add(Object.assign({ type: 'npc', spec: id, x, y, talk, solid: true, name: spec(id).name, face: -1 }, o || {})); },
  remove(key) { this.objs = this.objs.filter(o => o.key !== key && o !== key); },
  get(key) { return this.objs.find(o => o.key === key); },
  marker(x, y, label) { this.markers = [{ px: (x + .5) * TS, py: (y + .5) * TS, label }]; },
  clearMarker() { this.markers = []; },
  clampCam() { const m = this.map; this.cam.x = clamp(this.cam.x, 0, Math.max(0, m.w * TS - W)); this.cam.y = clamp(this.cam.y, 0, Math.max(0, m.h * TS - H)); if (m.w * TS < W) this.cam.x = (m.w * TS - W) / 2; if (m.h * TS < H) this.cam.y = (m.h * TS - H) / 2; },

  update(dt) {
    this.t += dt;
    if (UI.blocking() || this.busy) { this.moving = false; return; }
    // entrada
    if (Input.hit.menu) { fieldMenu(); return; }
    if (Input.hit.fly) this.toggleFly();
    this.kiUp = this.flying && (Input.held.ki || this.kiLock);
    let dx = 0, dy = 0;
    if (Input.held.left) dx -= 1; if (Input.held.right) dx += 1; if (Input.held.up) dy -= 1; if (Input.held.down) dy += 1;
    if (Input.mouse.down && !Hit.prev.some(r => Input.mouse.x >= r.x && Input.mouse.x <= r.x + r.w && Input.mouse.y >= r.y && Input.mouse.y <= r.y + r.h)) {
      const wx = Input.mouse.x + this.cam.x, wy = Input.mouse.y + this.cam.y;
      const ddx = wx - this.px, ddy = wy - (this.py - this.alt);
      if (Math.hypot(ddx, ddy) > 20) { dx = ddx; dy = ddy; }
    }
    const len = Math.hypot(dx, dy);
    this.moving = len > 0;
    if (this.moving) {
      dx /= len; dy /= len;
      if (Math.abs(dx) > .01) this.face = dx > 0 ? 1 : -1;
      this.dir = Math.abs(dy) > Math.abs(dx) * 1.1 ? (dy < 0 ? 'up' : 'down') : 'side';
      const sp = this.flying ? (this.kiUp ? 470 : 240) : 150;
      const nx = this.px + dx * sp * dt, ny = this.py + dy * sp * dt;
      let moved = 0;
      if (!this.blocked(nx, this.py)) { moved += Math.abs(nx - this.px); this.px = nx; }
      if (!this.blocked(this.px, ny)) { moved += Math.abs(ny - this.py); this.py = ny; }
      this.walkT += dt;
      if (!this.flying && moved > 0 && Math.floor(this.walkT * 6) !== Math.floor((this.walkT - dt) * 6)) Sfx.play('step');
      this.stepAcc += moved;
      if (this.stepAcc >= TS) { this.stepAcc -= TS; this.onStep(); }
    }
    if (this.kiUp && this.moving) { this.auraSnd -= dt; if (this.auraSnd <= 0) { Sfx.play('aura'); this.auraSnd = .55; } }
    this.alt = lerp(this.alt, this.flying ? 26 : 0, Math.min(1, dt * 8));
    // câmera
    this.cam.x = lerp(this.cam.x, this.px - W / 2, Math.min(1, dt * 6));
    this.cam.y = lerp(this.cam.y, this.py - H / 2, Math.min(1, dt * 6));
    this.clampCam();
    // proximidade
    this.near = null; let best = 56;
    for (const o of this.objs) {
      if (!o.talk || !this.vis(o)) continue;
      const d = Math.hypot(o.px - this.px, o.py - this.py) - (o.reach || 0);
      if (d < best) { best = d; this.near = o; }
    }
    if (this.near && (Input.hit.ok)) this.interact(this.near);
    const first = !this.zoneInit; this.zoneInit = true;
    for (const z of this.zones) {
      if (z.done || (z.visible && !z.visible())) continue;
      const inside = Math.hypot((z.x + .5) * TS - this.px, (z.y + .5) * TS - this.py) < (z.r || 1.5) * TS;
      if (first) { z.inside = inside; continue; }
      if (inside && !z.inside) { z.inside = true; if (z.once) z.done = true; Checkpoint.take(); this.runAsync(z.fn); break; }
      if (!inside) z.inside = false;
    }
    S.map = { id: this.map.id, x: Math.floor(this.px / TS), y: Math.floor(this.py / TS) };
  },
  toggleFly() {
    if (this.flying) {
      if (WALK_BLOCK.has(this.tileAt(this.px, this.py))) { UI.toast('Não dá para pousar aqui.', { col: PAL.dim, dur: 1.4 }); Sfx.play('deny'); return; }
      this.flying = false; Sfx.play('back');
    } else {
      if (this.map.id === 'ship' || this.map.id === 'gerolab') { UI.toast('Aqui dentro não dá para voar.', { col: PAL.dim, dur: 1.4 }); return; }
      this.flying = true; Sfx.play('whoosh');
    }
  },
  async runAsync(fn) {
    this.busy = true;
    try { await fn(); } catch (e) { console.error(e); }
    this.busy = false;
    if (G.scene !== this && !Story.leaving) { }
  },
  interact(o) { Sfx.play('ok'); Checkpoint.take(); this.runAsync(() => o.talk(o)); },
  onStep() {
    if (this.grace > 0) { this.grace--; return; }
    if (this.noEnc || !this.enc) return;
    const t = this.tileAt(this.px, this.py);
    const biome = BIOME[t];
    if (!biome || t === T_.CITY) return;
    let p = .045;
    if (this.flying) p *= .9;
    if (this.kiUp) p *= 1.2;
    if (Math.random() < p) {
      const group = this.enc(biome, this);
      if (group && group.length) this.runAsync(() => randomBattle(group, biome));
    }
  },

  // ------------------------------------------------ desenho
  chunk(cx, cy) {
    const key = cx + ',' + cy + '@' + VS.toFixed(2);
    let cnv = this.chunks.get(key);
    if (cnv) { this.chunks.delete(key); this.chunks.set(key, cnv); return cnv; }
    const CS = 16 * TS;
    cnv = document.createElement('canvas'); cnv.width = Math.ceil(CS * VS); cnv.height = Math.ceil(CS * VS);
    const c = cnv.getContext('2d'); c.scale(VS, VS); c.translate(-cx * CS, -cy * CS);
    const m = this.map;
    const tx0 = Math.max(0, cx * 16 - 1), ty0 = Math.max(0, cy * 16 - 1), tx1 = Math.min(m.w - 1, cx * 16 + 16), ty1 = Math.min(m.h - 1, cy * 16 + 17);
    const at = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h) ? -1 : m.t[y * m.w + x];
    const wet = v => v === T_.DEEP || v === T_.SHAL || v === T_.NWATER || v === T_.VOID || v === -1;
    const X0 = Math.max(0, cx * 16 - 2), Y0 = Math.max(0, cy * 16 - 2), X1 = Math.min(m.w - 1, cx * 16 + 17), Y1 = Math.min(m.h - 1, cy * 16 + 18);
    if (m.palette === 'ship' || m.palette === 'lab') {
      for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) drawTile(c, m, tx, ty, tx * TS, ty * TS);
      const fp = artMapOn() && artPat(c, m.palette === 'ship' ? 'tile' : 'city', .5);
      if (fp) for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) {
        const v = at(tx, ty);
        if (v === T_.SFLOOR || v === T_.LAB) { c.fillStyle = fp; c.fillRect(tx * TS, ty * TS, TS + .5, TS + .5); if (m.palette === 'lab') { c.fillStyle = 'rgba(20,30,40,.45)'; c.fillRect(tx * TS, ty * TS, TS + .5, TS + .5); } }
        else if (v === T_.SWALL) { const up = at(tx, ty + 1); if (up === T_.SFLOOR || up === T_.LAB) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(tx * TS, ty * TS + TS - 6, TS, 6); } }
      }
    } else {
      const ctr = (tx, ty) => [tx * TS + TS / 2, ty * TS + TS / 2];
      const blob = (tx, ty, r, col) => { const [x, y] = ctr(tx, ty); const rnd = seeded(tx * 92821 + ty * 68917); c.fillStyle = col; c.beginPath(); c.arc(x + (rnd() - .5) * 4, y + (rnd() - .5) * 4, r, 0, TAU); c.fill(); };
      // 1) fundo: água profunda (ou céu no templo)
      const deepCol = m.palette === 'lookout' ? TILE_COL[T_.VOID] : m.palette === 'namek' ? '#3a9aaa' : m.palette === 'ruins' ? '#2a4a6a' : TILE_COL[T_.DEEP];
      const tex = artMapOn() && m.palette !== 'lookout';
      c.fillStyle = (tex && artPat(c, m.palette === 'namek' ? 'nwater' : 'deep')) || deepCol; c.fillRect(X0 * TS, Y0 * TS, (X1 - X0 + 1) * TS, (Y1 - Y0 + 1) * TS);
      if (tex && m.palette === 'ruins') { c.fillStyle = 'rgba(30,40,60,.45)'; c.fillRect(X0 * TS, Y0 * TS, (X1 - X0 + 1) * TS, (Y1 - Y0 + 1) * TS); }
      if (!tex) for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) if (wet(at(tx, ty))) drawTile(c, m, tx, ty, tx * TS, ty * TS, true);
      if (m.palette !== 'lookout') {
        // 2) água rasa em volta da terra
        const shalCol = (tex && m.palette !== 'ruins' && m.palette !== 'namek' && artPat(c, 'shal')) || (m.palette === 'namek' ? '#5ccad0' : m.palette === 'ruins' ? '#3a5a7a' : TILE_COL[T_.SHAL]);
        for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) { const v = at(tx, ty); if (v !== T_.DEEP && v !== T_.NWATER && v !== -1) blob(tx, ty, TS * 1.02, shalCol); }
        // 3) espuma
        for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) { const v = at(tx, ty); if (!wet(v)) blob(tx, ty, TS * .86, m.palette === 'namek' ? 'rgba(230,255,245,.8)' : 'rgba(244,252,255,.85)'); }
      } else {
        for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) { const v = at(tx, ty); if (!wet(v)) blob(tx, ty, TS * .78, 'rgba(120,150,190,.5)'); }
      }
      // 4) terrenos em ordem de prioridade (manchas que se fundem)
      const ORDER = [T_.BEACH, T_.DESERT, T_.LAVA, T_.ROCK, T_.DEAD, T_.GRASS, T_.NGRASS, T_.MOUNT, T_.TILE, T_.SNOW, T_.RUBBLE, T_.NMESA, T_.FOREST, T_.CITY];
      for (const type of ORDER) {
        const col = (tex && artPat(c, artTexName(type))) || (type === T_.MOUNT ? (m.palette === 'ruins' ? '#7a7466' : '#8f9e6c') : TILE_COL[type]);
        for (let ty = Y0; ty <= Y1; ty++) for (let tx = X0; tx <= X1; tx++) if (at(tx, ty) === type) blob(tx, ty, TS * .74, col);
      }
      // 5) detalhes de cada tile
      if (!tex) for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const v = at(tx, ty); if (!wet(v)) drawTile(c, m, tx, ty, tx * TS, ty * TS, true); }
      else for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const v = at(tx, ty); if (v !== T_.MOUNT && !wet(v)) artDecor(c, m, v, tx, ty, tx * TS, ty * TS); }
    }
    // 6) montanhas por cima
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const v = m.t[ty * m.w + tx]; if (v === T_.MOUNT && !artDecor(c, m, v, tx, ty, tx * TS, ty * TS)) drawMountainPeak(c, m, tx, ty, tx * TS, ty * TS); }
    if (m.palette === 'ruins') { c.fillStyle = 'rgba(60,40,30,.12)'; c.fillRect(cx * CS, cy * CS, CS, CS); }
    this.chunks.set(key, cnv);
    if (this.chunks.size > 14) this.chunks.delete(this.chunks.keys().next().value);
    return cnv;
  },
  draw(c) {
    const m = this.map; if (!m) return;
    c.fillStyle = m.palette === 'lookout' ? '#bfe0ff' : m.palette === 'ship' || m.palette === 'lab' ? '#2a2e3a' : '#1f6fc0'; c.fillRect(0, 0, W, H);
    const cx0 = Math.floor(this.cam.x), cy0 = Math.floor(this.cam.y);
    c.save(); c.translate(-cx0, -cy0);
    const CS = 16 * TS;
    for (let cy = Math.floor(cy0 / CS); cy <= Math.floor((cy0 + H) / CS); cy++) for (let cx = Math.floor(cx0 / CS); cx <= Math.floor((cx0 + W) / CS); cx++) {
      if (cx < 0 || cy < 0 || cx * 16 >= m.w || cy * 16 >= m.h) continue;
      c.drawImage(this.chunk(cx, cy), cx * CS, cy * CS, CS + .75, CS + .75);
    }
    // objetos + jogador por profundidade
    const list = this.objs.filter(o => this.vis(o) && o.px > cx0 - 300 && o.px < cx0 + W + 300 && o.py > cy0 - 100 && o.py < cy0 + H + 320);
    const me = { py: this.py, me: 1 };
    list.push(me);
    list.sort((a, b) => a.py - b.py);
    for (const o of list) {
      if (o.me) { this.drawPlayer(c); continue; }
      if (!artObjDraw(c, o, this.t)) (OBJ_DRAW[o.type] || OBJ_DRAW.npc)(c, o, this.t);
      if (typeof o.mark === 'function' ? o.mark() : o.mark) { const b = Math.sin(this.t * 5) * 4; outlinedText(c, '!', o.px, o.py - 46 + b, 26, PAL.hi, OUT, FONT_D, 'center', 4); }
    }
    for (const mk of this.markers) {
      const b = Math.sin(this.t * 4) * 5;
      poly(c, [[mk.px - 10, mk.py - 54 + b], [mk.px + 10, mk.py - 54 + b], [mk.px, mk.py - 38 + b]], '#ff5a4a', OUT, 2);
      c.save(); c.globalAlpha = .5 + Math.sin(this.t * 4) * .2; ell(c, mk.px, mk.py + 6, 24, 9, 0, null, '#ff5a4a', 3); c.restore();
    }
    if (this.near) {
      const o = this.near; const b = Math.sin(this.t * 6) * 3;
      c.font = `16px ${FONT_B}`; const label = o.label || (o.type === 'npc' ? 'Falar' : 'Ver');
      const w = c.measureText(label).width + 50;
      drawPanel(c, o.px - w / 2, o.py - 78 + b - (o.labelY || 0), w, 30, { r: 8, lw: 2 });
      txt(c, label, o.px + 12, o.py - 57 + b - (o.labelY || 0), 16, PAL.ink, 'center');
      dot(c, o.px - w / 2 + 16, o.py - 63 + b - (o.labelY || 0), 8, PAL.edge); txt(c, 'A', o.px - w / 2 + 16, o.py - 58 + b - (o.labelY || 0), 12, '#1a1020', 'center', FONT_D);
      Hit.add(o.px - w / 2 - cx0, o.py - 78 + b - cy0 - (o.labelY || 0), w, 30, () => { if (!UI.blocking() && !this.busy) this.interact(o); });
    }
    c.restore();
    this.drawHUD(c);
  },
  drawPlayer(c) {
    const sp = spec(S.look || 'yamcha');
    const x = this.px, y = this.py + 10;
    const bob = this.flying ? Math.sin(this.t * 3) * 3 : 0;
    ell(c, x, y, 13 * (1 - this.alt / 90), 4.5, 0, 'rgba(0,0,0,.28)');
    let pn = this.flying ? (this.moving ? 'fly' : 'hover') : (this.moving ? 'walk' : 'stand');
    const sc = .4;
    if (this.kiUp) drawAura(c, x, y - this.alt + bob + 4, 52, sp.aura || '#a8ecff', this.t, 1, .5);
    const dir = this.dir || 'side';
    if (artPlayerOW(c, sp, dir === 'up' ? 'up' : dir === 'side' ? 'side' : 'down', this.face, this.moving, this.flying, x, y - this.alt + bob, this.t)) { }
    else if (dir === 'side') drawFighter(c, sp, poseRad(poseObj(pn, this.t)), x, y - this.alt + bob, sc, this.face, { t: this.t, pname: pn });
    else {
      const fp = this.moving ? (this.flying ? 'hover' : 'walk') : (this.flying ? 'hover' : 'stand');
      c.save();
      if (this.flying && this.moving) { c.translate(x, y - this.alt + bob - 24); c.rotate(dir === 'up' ? 0 : 0); c.translate(-x, -(y - this.alt + bob - 24)); }
      (dir === 'up' ? drawBack : drawFront)(c, sp, x, y - this.alt + bob, sc, { pose: fp, t: this.t * (this.flying ? .6 : 1.1), expr: 'normal' });
      c.restore();
      if (this.flying && this.moving) { c.save(); c.globalAlpha = .35; for (let i = 1; i <= 3; i++) seg(c, [x - 10 + i * 5, y - this.alt + (dir === 'up' ? 6 : -60) + i * 2], [x - 10 + i * 5, y - this.alt + (dir === 'up' ? 22 : -76) + i * 2], 1.5, '#ffffff'); c.restore(); }
    }
  },
  drawHUD(c) {
    const m = this.map;
    const mode = this.flying ? (this.kiUp ? 'VOANDO · KI ELEVADO (encontros +20%)' : 'VOANDO') : 'A PÉ';
    drawPanel(c, 12, 10, 330, 52, { r: 8, lw: 2 });
    outlinedText(c, this.placeName(), 26, 33, 19, PAL.hi, OUT, FONT_D, 'left', 3);
    txt(c, mode, 26, 53, 13, this.kiUp ? PAL.ki : PAL.dim);
    if (S.objective) {
      c.font = `16px ${FONT_B}`; const tw = c.measureText(S.objective).width, fs = tw > 520 ? Math.max(11, Math.floor(16 * 520 / tw)) : 16;
      const w = Math.min(560, tw * fs / 16 + 40);
      drawPanel(c, W - w - 12, 10, w, 36, { r: 8, lw: 2, edge: '#ff7a4a' });
      txt(c, S.objective, W - w / 2 - 12, 33, fs, PAL.ink, 'center');
    }
    // seta para marcador fora da tela
    for (const mk of this.markers) {
      const sx = mk.px - this.cam.x, sy = mk.py - this.cam.y;
      if (sx > 20 && sx < W - 20 && sy > 70 && sy < H - 20) continue;
      const a = Math.atan2(sy - H / 2, sx - W / 2);
      const ex = W / 2 + Math.cos(a) * 400, ey = H / 2 + Math.sin(a) * 220;
      c.save(); c.translate(clamp(ex, 30, W - 30), clamp(ey, 80, H - 30)); c.rotate(a);
      poly(c, [[16, 0], [-10, -12], [-4, 0], [-10, 12]], '#ff5a4a', OUT, 2.5); c.restore();
    }
    const p = S.player;
    if (p) {
      drawPanel(c, 12, H - 48, 380, 38, { r: 8, lw: 2 });
      txt(c, `Nv ${p.lvl}`, 26, H - 23, 15, PAL.hi, 'left', FONT_D);
      bar(c, 70, H - 36, 120, 10, p.hp / p.maxHp, PAL.hp); txt(c, `${Math.ceil(p.hp)}`, 198, H - 26, 13, PAL.ink);
      bar(c, 70, H - 22, 120, 6, p.ki / p.maxKi, PAL.ki);
      txt(c, 'PODER', 240, H - 32, 10, PAL.dim, 'left', FONT_D);
      txt(c, fmt(plOf(p)), 240, H - 16, 17, PAL.ki, 'left', FONT_D);
      txt(c, 'M: menu', 360, H - 23, 11, PAL.dim, 'center');
    }
    if (this.hint) { c.font = `15px ${FONT_B}`; const w = c.measureText(this.hint).width + 30; drawPanel(c, W - w - 12, H - 44, w, 32, { r: 8, lw: 2 }); txt(c, this.hint, W - w / 2 - 12, H - 23, 15, PAL.dim, 'center'); }
  },
  placeName() {
    const m = this.map; if (!m) return '';
    if (m.id !== 'earth' && m.id !== 'ruins' && m.id !== 'namek') return m.name;
    for (const o of this.objs) if (o.place && Math.hypot(o.px - this.px, o.py - this.py) < (o.placeR || 6) * TS) return o.place;
    const t = this.tileAt(this.px, this.py);
    const names = { [T_.GRASS]: 'Planícies', [T_.FOREST]: 'Floresta', [T_.MOUNT]: 'Montanhas', [T_.DESERT]: 'Deserto', [T_.ROCK]: 'Terras Áridas', [T_.SNOW]: 'Região Gelada', [T_.BEACH]: 'Litoral', [T_.CITY]: 'Cidade', [T_.DEEP]: 'Oceano', [T_.SHAL]: 'Litoral', [T_.LAVA]: 'Ilha Vulcânica', [T_.NGRASS]: 'Campos de Namek', [T_.NWATER]: 'Mares de Namek', [T_.NMESA]: 'Planalto', [T_.DEAD]: 'Terra devastada', [T_.RUBBLE]: 'Ruínas' };
    return names[t] || m.name;
  },
};

// ---------------------------------------------------------------- menu de campo
async function fieldMenu() {
  World.busy = true;
  Sfx.play('ok');
  const opts = ['Status', 'Itens', 'Sentir Ki'];
  opts.push('Salvar', 'Voltar à última interação (Ctrl+R)', Sfx.muted ? 'Som: desligado' : 'Som: ligado', 'Voltar ao título', 'Fechar');
  const i = await UI.choose(opts, { title: 'MENU', center: true, cancel: opts.length - 1, w: 340 });
  const o = opts[i];
  if (o === 'Status') await statusScreen();
  else if (o === 'Sentir Ki') { await senseKiField(); World.busy = true; }
  else if (o === 'Itens') await fieldItems();
  else if (o && o.startsWith('Voltar à última')) { World.busy = false; await Checkpoint.restore(); return; }
  else if (o === 'Salvar') { const ok = saveGame(); UI.toast(ok ? 'Jogo salvo!' : 'Não foi possível salvar neste navegador.', { col: ok ? PAL.hp : PAL.red }); }
  else if (o && o.startsWith('Som')) { Sfx.setMuted(!Sfx.muted); Store.set('muted', Sfx.muted); if (!Sfx.muted && Music.want) Music.play(Music.want, true); else Music.stop(); }
  else if (o === 'Voltar ao título') { const k = await UI.choose(['Sim, voltar (o progresso não salvo será perdido)', 'Não'], { center: true, cancel: 1 }); if (k === 0) { World.busy = false; goTitle(); return; } }
  World.busy = false;
}
async function statusScreen() {
  const p = S.player;
  await UI.info((c, t) => {
    drawPanel(c, 60, 40, 840, 450);
    c.save(); c.fillStyle = '#2a3270'; c.fillRect(90, 70, 180, 180); drawPortrait(c, spec(S.look || 'yamcha'), 180, 165, 180, 'determined', t, {}); c.strokeStyle = PAL.edge; c.lineWidth = 3; c.strokeRect(90, 70, 180, 180); c.restore();
    outlinedText(c, 'YAMCHA', 300, 100, 40, PAL.hi, OUT, FONT_D, 'left', 6);
    txt(c, `Nível ${p.lvl}   ·   XP ${p.xp}/${xpNext(p.lvl)}`, 300, 134, 20, PAL.ink);
    txt(c, `Vida ${Math.ceil(p.hp)}/${p.maxHp}   ·   Ki ${Math.floor(p.ki)}/${p.maxKi}`, 300, 164, 20, PAL.ink);
    txt(c, `Poder de luta: ${fmt(plOf(p))}`, 300, 194, 22, PAL.ki);
    const rows = [['Força', p.str, '#ff6a4a'], ['Velocidade', p.spd, '#6ad0ff'], ['Ki', p.kip, '#ffd23a'], ['Técnica', p.tec, '#c08aff']];
    rows.forEach((r, i) => { txt(c, r[0], 300 + (i % 2) * 280, 236 + Math.floor(i / 2) * 30, 18, r[2], 'left', FONT_D); txt(c, fmt(r[1]), 440 + (i % 2) * 280, 236 + Math.floor(i / 2) * 30, 18, PAL.ink); });
    txt(c, `Técnica: ${Math.round(starChance(p, 5) * 100)}% de chance de cada carta nova vir com ★5 ou mais`, 300, 292, 15, '#c08aff');
    outlinedText(c, 'TÉCNICAS', 90, 310, 26, PAL.hi, OUT, FONT_D, 'left', 4);
    p.techs.forEach((tk, i) => { const tt = TECHS[tk]; txt(c, `• ${tt.name}`, 90 + (i % 2) * 400, 344 + Math.floor(i / 2) * 50, 19, PAL.ink); txt(c, tt.desc || '', 106 + (i % 2) * 400, 364 + Math.floor(i / 2) * 50, 14, PAL.dim); });
    if (S.balls && S.balls.length) { txt(c, 'Esferas:', 600, 100, 18, PAL.dim); S.balls.forEach((b, i) => drawDragonBall(c, 690 + i * 26, 94, 11, b, true)); }
    if (S.routeName) txt(c, S.routeName, 870, 470, 16, PAL.dim, 'right');
  });
}
// ---------------------------------------------------------------- encontros aleatórios
async function randomBattle(group, biome) {
  const bg = BIOME_BG[biome] || 'plains';
  const r = await startBattle({ enemies: group, bg: World.flying && biome !== 'namek' && biome !== 'ruins' ? (biome === 'sea' ? 'ocean' : 'sky') : bg });
  World.grace = 8;
  if (r === 'win') battleDrops(group);
  if (r === 'lose') {
    await UI.narrate('Yamcha acorda horas depois, todo dolorido, numa posição estranhamente familiar.');
    S.player.hp = S.player.maxHp; S.player.ki = S.player.maxKi;
    if (S.respawn) { World.px = (S.respawn.x + .5) * TS; World.py = (S.respawn.y + .5) * TS; World.flying = false; }
  }
}
