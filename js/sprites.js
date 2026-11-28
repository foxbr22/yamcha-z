'use strict';
// =====================================================================
//  ARTE ILUSTRADA — sprites, retratos e cenários em assets/*.webp
//  (o desenho procedural continua como reserva enquanto carrega ou se faltar)
// =====================================================================
const ART = { img: {}, ok: {}, total: 0, loaded: 0, off: false };
for (const k in SPECS) if (!SPECS[k].artId) SPECS[k].artId = k;
SPECS.yamchaPL.artId = 'yamchaP';
// altura de referência dos monstros (unidades da figura)
Object.assign(SPECS.wolf, { artH: 62 }); Object.assign(SPECS.dino, { artH: 128 }); Object.assign(SPECS.ptero, { artH: 96 });
Object.assign(SPECS.oozaru, { artH: 250 }); Object.assign(SPECS.puar, { artH: 36 }); Object.assign(SPECS.drone, { artH: 62 });
Object.assign(SPECS.frog, { artH: 22 }); Object.assign(SPECS.pilafbot, { artH: 120 });
SPECS.yamchaShadow.artId = 'yamcha'; SPECS.yamchaShadow.artFilter = 'brightness(.5) sepia(1) hue-rotate(225deg) saturate(3) contrast(1.2)';

function artLoad() {
  const srcs = new Set();
  const M = typeof ART_MANIFEST !== 'undefined' ? ART_MANIFEST : { sheets: {}, ports: {}, bgs: {} };
  for (const k in M.sheets) srcs.add(M.sheets[k].src);
  for (const k in M.ports) srcs.add(M.ports[k].src);
  for (const k in M.bgs) srcs.add(M.bgs[k]);
  for (const k in (M.tex || {})) srcs.add(M.tex[k]);
  for (const k in (M.objs || {})) srcs.add(M.objs[k].src);
  for (const k in (M.ow || {})) srcs.add(M.ow[k].src);
  for (const s of srcs) {
    const im = new Image(); ART.total++;
    im.onload = () => { ART.ok[s] = 1; ART.loaded++; if (typeof _bdCache !== 'undefined') _bdCache.clear(); if (typeof World !== 'undefined' && World.chunks) World.chunks.clear(); };
    im.onerror = () => { ART.loaded++; };
    im.src = s; ART.img[s] = im;
  }
}
function artImg(src) { return !ART.off && ART.ok[src] ? ART.img[src] : null; }
function artSheet(sp) {
  if (!sp || ART.off || typeof ART_MANIFEST === 'undefined') return null;
  const m = ART_MANIFEST.sheets[sp.artId];
  return m && ART.ok[m.src] ? m : null;
}

// pose do esqueleto -> quadro da folha (+ giro/deslocamento para variar golpes parecidos)
const POSE_FRAME = {
  stand: ['stand'], talk: ['stand'], shrug: ['stand'], hips: ['stand'], cross: ['stand'], scratch: ['stand'], wave: ['stand'],
  laugh: ['stand', -4], cry: ['stand', 6], hoverStand: ['stand'], walk: ['stand'], slump: ['kneel'], meditate: ['kneel'],
  sit: ['kneel'], kneel: ['kneel'], hurt: ['hit', 10], idle: ['idle'], hover: ['idle'], run: ['idle', 8], jump: ['idle', -6, -10],
  bat: ['idle'], dash: ['fly', -14], fly: ['fly'], flyB: ['fly'], drill: ['fly', 24],
  punch: ['punch'], punch2: ['punch', 4, 0, .96], uppercut: ['punch', -38, -6], body: ['punch', 14, 6], claw: ['punch', -6],
  clawB: ['punch', 6], axe: ['punch', 40, 4], axeUp: ['power', 0, -8], throw: ['punch', -10], swing: ['punch', 10],
  kick: ['kick'], frontkick: ['kick', 8], highkick: ['kick', -26, -6], lowkick: ['kick', 22, 8], spinkick: ['kick', -12, -4, 1, 1],
  knee: ['kick', 14, -2, .92], block: ['block'], shake: ['block'], hit: ['hit'], hitBig: ['hit', -16, 0, 1.04], hitGut: ['hit', 24, 6],
  hitDown: ['hit', 48, 10], down: ['down'], lieFront: ['down', 0, 0, 1, 1], yamchaPose: ['down'],
  charge: ['power'], powerup: ['power'], castUp: ['power'], victory: ['power'], point: ['fire'],
  fire: ['fire'], fire1: ['fire'], triangle: ['fire'], masenko: ['fire', -14], finger: ['fire'],
};

const FRAME_FALLBACK = { kick: 'punch', kneel: 'hit', fire: 'power', block: 'idle', fly: 'idle', stand: 'idle', front: 'idle', down: 'hit' };
// cor alternativa (lobos da neve, dinossauro vermelho...) aplicada como filtro
const _colF = {};
function artColFilter(col) {
  if (!col) return '';
  if (_colF[col]) return _colF[col];
  const n = parseInt(col.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  return (_colF[col] = `grayscale(1) sepia(${Math.min(1, sat * 1.6).toFixed(2)}) hue-rotate(${Math.round(h - 38)}deg) saturate(${(.6 + sat * 2.5).toFixed(2)}) brightness(${(.55 + l * .9).toFixed(2)})`);
}
function artDrawFrame(c, img, fr, x, y, k, f, rot, alpha, filter) {
  const [sx, sy, sw, sh, ax, ay] = fr;
  c.save();
  c.translate(x, y);
  if (rot) { c.translate(0, -sh * k * .45); c.rotate(rot * f); c.translate(0, sh * k * .45); }
  c.scale(k * f, k);
  if (alpha != null) c.globalAlpha *= alpha;
  if (filter) c.filter = filter;
  c.drawImage(img, sx, sy, sw, sh, -ax, -ay, sw, sh);
  c.restore();
}

// corpo de perfil (cenas e batalha em 3ª pessoa)
function artFighter(c, sp, P, x, y, sc, f, o) {
  const m = artSheet(sp); if (!m) return false;
  const img = ART.img[m.src];
  let fn = o.view === 'front' ? 'front' : o.view === 'back' ? (m.frames.back ? 'back' : 'front') : null;
  let rot = 0, dy = 0, sk = 1, flip = 0;
  if (!fn) {
    const pf = (m.pmap && m.pmap[o.pname] && [m.pmap[o.pname]]) || POSE_FRAME[o.pname] || (P.rot ? ['down'] : ['idle']);
    fn = pf[0]; rot = (pf[1] || 0) * D2R; dy = pf[2] || 0; sk = pf[3] || 1; flip = pf[4] || 0;
  }
  const fr = m.frames[fn] || m.frames[FRAME_FALLBACK[fn]] || m.frames.idle || m.frames.stand || m.frames.front;
  if (!fr) return false;
  const k = (sp.artH || figHeight(sp)) * (m.hk || 1) / m.ref * sc * sk;
  const t = o.t || 0;
  let sy = 1;
  if (fn === 'stand' || fn === 'idle' || fn === 'front') sy = 1 + Math.sin(t * 2.4) * .012;
  if (o.pname === 'walk' || o.pname === 'run') { rot += Math.sin(t * (o.pname === 'run' ? 14 : 9)) * .05; dy -= Math.abs(Math.sin(t * (o.pname === 'run' ? 14 : 9))) * 3; }
  if (o.pname === 'shake') x += Math.sin(t * 40) * 1.5;
  if (o.pname === 'laugh') dy += Math.sin(t * 22) * 1.5;
  const ff = flip ? -f : f;
  c.save();
  if (sy !== 1) { c.translate(x, y); c.scale(1, sy); c.translate(-x, -y); }
  artDrawFrame(c, img, fr, x, y + dy * sc, k, ff, rot, o.alpha, o.filter || sp.artFilter || artColFilter(o.col || sp.col));
  c.restore();
  artProp(c, sp, fn, x, y, k * fr[3], f, o);
  return true;
}

function artProp(c, sp, fn, x, y, h, f, o) {
  if (!o.prop) return;
  const hx = x + f * h * (fn === 'stand' ? .12 : .3), hy = y - h * .55;
  c.save();
  if (o.prop === 'ball') drawDragonBall(c, hx, hy - 4, h * .045, o.ballStars || 4, true);
  if (o.prop === 'staff') { c.strokeStyle = OUT; c.lineWidth = h * .035 + 2; c.beginPath(); c.moveTo(hx, hy - h * .25); c.lineTo(hx + f * 2, y); c.stroke(); c.strokeStyle = '#8a6038'; c.lineWidth = h * .035; c.stroke(); }
  if (o.prop === 'bat') { c.strokeStyle = OUT; c.lineCap = 'round'; c.lineWidth = h * .05 + 2; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - f * h * .25, hy - h * .3); c.stroke(); c.strokeStyle = '#b9874f'; c.lineWidth = h * .05; c.stroke(); }
  c.restore();
}

// vista de frente (inimigo em 1ª pessoa, mapa)
function artFront(c, sp, x, y, sc, o) {
  const m = artSheet(sp); if (!m) return false;
  const fn = o.back && m.frames.back ? 'back' : (o.pose === 'powerup' && m.frames.power ? 'power' : 'front');
  const fr = m.frames[fn] || m.frames.front; if (!fr) return false;
  const k = (sp.artH || figHeight(sp)) * (m.hk || 1) / m.ref * sc;
  const t = o.t || 0;
  let dy = 0, rot = 0;
  if (o.pose === 'walk') { dy = -Math.abs(Math.sin(t * 9)) * 3; rot = Math.sin(t * 9) * .03; }
  c.save();
  if (!o.pose || o.pose === 'guard' || o.pose === 'stand') { c.translate(x, y); c.scale(1, 1 + Math.sin(t * 2.2) * .012); c.translate(-x, -y); }
  artDrawFrame(c, ART.img[m.src], fr, x, y + dy, k, o.back && !m.frames.back ? -1 : 1, rot, o.alpha, (o.back && !m.frames.back ? 'brightness(.8)' : '') || sp.artFilter || artColFilter(o.col || sp.col));
  c.restore();
  return true;
}

// retrato do diálogo/HUD
const PORT_ALIAS = { vegetaN: 'vegeta', gohanN: 'gohan', kuririnN: 'kuririn' };
const EXPR_MAP = { cry: 'sad', blush: 'sweat', sleep: 'normal' };
function artPortrait(c, sp, x, y, size, expr, t, o) {
  if (ART.off || typeof ART_MANIFEST === 'undefined' || !sp) return false;
  const p = ART_MANIFEST.ports[sp.artId] || ART_MANIFEST.ports[PORT_ALIAS[sp.artId]];
  if (p && ART.ok[p.src]) {
    const fr = p.frames[expr] || p.frames[EXPR_MAP[expr]] || p.frames.normal || Object.values(p.frames)[0];
    const [sx, sy, sw, sh, hx] = fr;
    const k = size / p.h * (p.zoom || 1);
    const bob = (o.bob || 0) + (o.talk ? -1.2 : 0);
    c.save(); c.beginPath(); c.rect(x - size / 2, y - size / 2, size, size); c.clip();
    if (sp.artFilter) c.filter = sp.artFilter;
    c.drawImage(ART.img[p.src], sx, sy, sw, sh, x - hx * k, y + size / 2 - sh * k + 2 + bob, sw * k, sh * k);
    c.restore();
    return true;
  }
  const m = artSheet(sp); if (!m || !m.frames.front) return false;
  const [sx, sy, sw, sh] = m.frames.front;
  const ch = sh * (m.pc || .3), hx = m.hx != null ? m.hx : sw / 2;
  const k = size / ch;
  c.save(); c.beginPath(); c.rect(x - size / 2, y - size / 2, size, size); c.clip();
  if (sp.artFilter) c.filter = sp.artFilter;
  c.drawImage(ART.img[m.src], sx, sy, sw, sh, x - hx * k, y - size / 2 - sh * k * .015 + (o.bob || 0), sw * k, sh * k);
  c.restore();
  return true;
}

// cenário
function artBackdrop(c, id) {
  if (ART.off || typeof ART_MANIFEST === 'undefined') return false;
  const src = ART_MANIFEST.bgs[id]; if (!src || !ART.ok[src]) return false;
  c.drawImage(ART.img[src], 0, 0, W, H);
  return true;
}

// ---------------------------------------------------------------- mapa do mundo
function artTexImg(name) { const M = typeof ART_MANIFEST !== 'undefined' && ART_MANIFEST.tex; const src = M && M[name]; return src ? artImg(src) : null; }
function artPat(c, name, k) {
  const im = name && artTexImg(name); if (!im) return null;
  const p = c.createPattern(im, 'repeat');
  if (p && p.setTransform) p.setTransform(new DOMMatrix().scale(k || .75));
  return p;
}
let _texOf = null;
function artTexName(v) {
  if (!_texOf) _texOf = { [T_.GRASS]: 'grass', [T_.FOREST]: 'forest', [T_.DESERT]: 'desert', [T_.BEACH]: 'beach', [T_.SHAL]: 'shal', [T_.DEEP]: 'deep', [T_.ROCK]: 'rock', [T_.SNOW]: 'snow', [T_.CITY]: 'city', [T_.RUBBLE]: 'rubble', [T_.LAVA]: 'lava', [T_.TILE]: 'tile', [T_.NGRASS]: 'ngrass', [T_.NWATER]: 'nwater', [T_.DEAD]: 'dead', [T_.MOUNT]: 'mount', [T_.NMESA]: 'ngrass' };
  return _texOf[v];
}
function artMapOn() { return !!artTexImg('grass'); }
function artObjFrame(sheet, name) {
  const M = typeof ART_MANIFEST !== 'undefined' && ART_MANIFEST.objs && ART_MANIFEST.objs[sheet];
  if (!M || !ART.ok[M.src] || ART.off) return null;
  const fr = M.frames[name]; return fr ? { img: ART.img[M.src], fr } : null;
}
// desenha um objeto do mapa com largura w, apoiado em (x, y)
function artMapProp(c2, sheet, name, x, y, w, o) {
  const f = artObjFrame(sheet, name); if (!f) return false;
  const [sx, sy, sw, sh, ax, ay] = f.fr; const k = w / sw;
  c2.save();
  if (o && o.filter) c2.filter = o.filter;
  if (o && o.alpha != null) c2.globalAlpha *= o.alpha;
  c2.drawImage(f.img, sx, sy, sw, sh, x - ax * k, y - ay * k, sw * k, sh * k);
  c2.restore();
  return true;
}
// enfeites espalhados sobre cada tipo de terreno (desenhados no cache do pedaço do mapa)
function artDecor(c, m, v, tx, ty, x, y) {
  const rnd = seeded(tx * 4931 + ty * 7121 + v * 37);
  const r = rnd(), px = x + 6 + rnd() * 20, py = y + 14 + rnd() * 16;
  const ru = m.palette === 'ruins' ? { filter: 'saturate(.35) brightness(.8)' } : null;
  switch (v) {
    case T_.MOUNT: return artMapProp(c, 'lm2', 'peak', x + TS / 2 + (rnd() - .5) * 8, y + TS + 4, 52 + rnd() * 14, ru);
    case T_.NMESA: return r < .55 && artMapProp(c, 'lm2', 'ajissa', px, py + 6, 22 + rnd() * 8);
    case T_.GRASS: return r < .035 && artMapProp(c, 'lm2', 'tree', px, py, 26 + rnd() * 8);
    case T_.FOREST: return r < .5 && artMapProp(c, 'lm2', r < .25 ? 'pine' : 'tree', px, py + 4, 26 + rnd() * 10);
    case T_.DESERT: return r < .045 && artMapProp(c, 'lm2', 'cactus', px, py, 14 + rnd() * 6);
    case T_.ROCK: return r < .07 ? artMapProp(c, 'lm2', 'mesa', px, py + 6, 30 + rnd() * 12) : r < .14 && artMapProp(c, 'lm2', 'boulder', px, py, 16 + rnd() * 6);
    case T_.SNOW: return r < .12 && artMapProp(c, 'lm2', 'snowpine', px, py, 20 + rnd() * 8);
    case T_.BEACH: return r < .03 && artMapProp(c, 'lm2', 'palm', px, py, 26);
    case T_.DEAD: return r < .06 && artMapProp(c, 'lm2', 'deadtree', px, py, 24 + rnd() * 8, ru);
  }
  return false;
}
const ART_OBJ = {
  capsule: ['lm1', 'capsule', 120], apartment: ['lm1', 'apartment', 64], building: ['lm1', 'apartment', 56], kamehouse: ['lm1', 'kamehouse', 96],
  rrbase: ['lm1', 'rrbase', 110], castle: ['lm1', 'castle', 96], namekhouse: ['lm1', 'namekhouse', 54], freezaship: ['lm1', 'freezaship', 150],
  stadium: ['lm1', 'stadium', 130], volcano: ['lm1', 'volcano', 104], cave: ['lm1', 'cave', 76], palace: ['lm1', 'palace', 150],
  dome: ['lm1', 'house', 56], shop: ['lm1', 'house', 60], pod: ['lm2', 'pod', 52], tree: ['lm2', 'tree', 46], palm: ['lm2', 'palm', 46],
};
function artObjDraw(c, o, t) {
  let d = ART_OBJ[o.type];
  if (o.type === 'ship') d = o.kind === 'cc' ? ['lm2', 'ccship', 70] : null;
  if (!d) return false;
  if (!artMapProp(c, d[0], d[1], o.px, o.py + 12, d[2] * (o.artK || 1))) return false;
  if (o.type === 'shop') {
    c.fillStyle = '#d8402a'; c.fillRect(o.px - 24, o.py - 52, 48, 13); c.strokeStyle = OUT; c.lineWidth = 1.5; c.strokeRect(o.px - 24, o.py - 52, 48, 13);
    outlinedText(c, 'LOJA', o.px, o.py - 41, 11, '#fff', OUT, FONT_D, 'center', 2);
  }
  return true;
}
// jogador andando no mapa
function artPlayerOW(c, sp, dir, face, moving, flying, x, y, t) {
  const M = typeof ART_MANIFEST !== 'undefined' && ART_MANIFEST.ow && ART_MANIFEST.ow[sp.artId];
  if (!M || !ART.ok[M.src] || ART.off) return false;
  if (flying && dir === 'side') return false; // usa o quadro de voo da folha principal
  const pre = dir === 'up' ? 'b' : dir === 'down' ? 'f' : 's';
  const step = moving && !flying ? [1, 0, 2, 0][Math.floor(t * 8) % 4] : 0;
  const fr = M.frames[pre + step] || M.frames[pre + '0']; if (!fr) return false;
  const [sx, sy, sw, sh, ax] = fr;
  const ref = (M.frames.f0 || fr)[3];
  const k = 40 / ref;
  c.save(); c.translate(x, y);
  if (pre === 's' && face < 0) c.scale(-1, 1);
  if (flying) c.rotate((dir === 'up' ? -.08 : .08) * Math.sin(t * 3));
  c.drawImage(ART.img[M.src], sx, sy, sw, sh, -ax * k, -sh * k, sw * k, sh * k);
  c.restore();
  return true;
}
