'use strict';
// =====================================================================
//  ART — personagens, efeitos, cenários (tudo procedural)
// =====================================================================
const OUT = '#1a1020';
const _shadeCache = new Map();
function hexToRgb(h) {
  h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(h, a) {
  if (!h || h[0] !== '#') return h;
  const k = h + a; let v = _shadeCache.get(k); if (v) return v;
  const [r, g, b] = hexToRgb(h);
  const f = a < 0 ? (x => x * (1 + a)) : (x => x + (255 - x) * a);
  v = `rgb(${f(r) | 0},${f(g) | 0},${f(b) | 0})`; _shadeCache.set(k, v); return v;
}
function rgba(h, a) { const [r, g, b] = hexToRgb(h); return `rgba(${r},${g},${b},${a})`; }

function limb(c, a, b, w, col, outline) {
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
  c.strokeStyle = outline || OUT; c.lineWidth = w + 3.2; c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function seg(c, a, b, w, col) { c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
function dot(c, x, y, r, fill, stroke, lw) {
  c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.4; c.stroke(); }
}
function ell(c, x, y, rx, ry, rot, fill, stroke, lw) {
  c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.4; c.stroke(); }
}
function polyPath(c, pts, sx, sy, ox, oy, smooth) {
  c.beginPath();
  if (!smooth) {
    pts.forEach((p, i) => { const x = ox + p[0] * sx, y = oy + p[1] * sy; i ? c.lineTo(x, y) : c.moveTo(x, y); });
  } else {
    const n = pts.length;
    const P = i => [ox + pts[(i + n) % n][0] * sx, oy + pts[(i + n) % n][1] * sy];
    let m = P(0), m2 = P(1);
    c.moveTo((m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2);
    for (let i = 1; i <= n; i++) { const a = P(i), b = P(i + 1); c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  }
  c.closePath();
}
function poly(c, pts, fill, stroke, lw) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.4; c.lineJoin = 'round'; c.stroke(); }
}
const add = (a, b, k) => [a[0] + b[0] * (k == null ? 1 : k), a[1] + b[1] * (k == null ? 1 : k)];
const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------------------------------------------------------------- esfera do dragão
function drawDragonBall(c, x, y, r, stars, noGlow) {
  if (!noGlow) { const g = c.createRadialGradient(x, y, r * .5, x, y, r * 1.8); g.addColorStop(0, 'rgba(255,170,40,.35)'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.8, 0, TAU); c.fill(); }
  const g2 = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
  g2.addColorStop(0, '#fff3c4'); g2.addColorStop(.35, '#ffb52e'); g2.addColorStop(1, '#e06a10');
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g2; c.fill(); c.strokeStyle = '#7a3306'; c.lineWidth = Math.max(1, r * .08); c.stroke();
  const layouts = {
    1: [[0, 0]], 2: [[-.3, -.2], [.3, .2]], 3: [[0, -.35], [-.32, .25], [.32, .25]],
    4: [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]], 5: [[0, 0], [-.38, -.35], [.38, -.35], [-.38, .35], [.38, .35]],
    6: [[-.38, -.38], [0, -.38], [.38, -.38], [-.38, .32], [0, .32], [.38, .32]], 7: [[0, 0], [0, -.48], [0, .48], [-.42, -.24], [.42, -.24], [-.42, .24], [.42, .24]],
  };
  const sr = r * (stars <= 1 ? .42 : stars <= 4 ? .27 : .2);
  for (const p of (layouts[stars] || [])) drawStar(c, x + p[0] * r, y + p[1] * r, sr, '#d61d1d');
  c.beginPath(); c.ellipse(x - r * .38, y - r * .45, r * .25, r * .13, -.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
}
function drawStar(c, x, y, r, col, rot) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + (rot || 0); const rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill();
}

// ---------------------------------------------------------------- efeitos
function drawAura(c, x, y, h, col, t, k, sc) {
  k = k == null ? 1 : k; sc = sc || 1;
  c.save();
  c.globalCompositeOperation = 'lighter';
  const cx = x, cy = y - h * .46;
  for (let layer = 0; layer < 2; layer++) {
    const w = h * .3 * k * (1 + layer * .22), hh = h * .5 * k * (1 + layer * .14);
    c.beginPath();
    const n = 28;
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU;
      const sn = Math.sin(a), co = Math.cos(a);
      let r = 1;
      if (sn < 0) r += (-sn) * .42 * (.55 + .45 * Math.sin(t * 15 + i * 2.3 + layer * 1.7));
      else r += .04 * Math.sin(t * 11 + i * 1.3);
      const narrow = sn < 0 ? 1 - (-sn) * .45 : 1 - sn * .12;
      const px = cx + co * w * r * narrow;
      const py = cy + sn * hh * r + (sn < 0 ? -hh * .08 : 0);
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createRadialGradient(cx, cy + hh * .15, hh * .1, cx, cy, hh * 1.35);
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(.45, rgba(col, .04 + layer * .02));
    g.addColorStop(.8, rgba(col, .22 - layer * .06));
    g.addColorStop(1, rgba(col, .38 - layer * .1));
    c.fillStyle = g; c.fill();
    c.strokeStyle = rgba(col, .35 - layer * .15); c.lineWidth = 2; c.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const ph = (t * 1.4 + i / 7) % 1;
    const px = cx + Math.sin(i * 2.4 + t * .7) * h * .28;
    const py = y - ph * h * 1.15;
    dot(c, px, py, 2.6 * sc * (1 - ph) + .4, rgba(col, .85 * (1 - ph)));
  }
  c.restore();
}
function drawOrb(c, x, y, r, col, t) {
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, rgba(col, .95)); g.addColorStop(.6, rgba(col, .35)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
  c.restore();
  dot(c, x, y, r * .55, '#fff');
  for (let i = 0; i < 3; i++) { const a = (t || 0) * 9 + i * 2.1; seg(c, [x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6], 2, rgba(col, .8)); }
}
function drawBeam(c, x1, y1, x2, y2, w, col, t, spiral) {
  const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  c.save(); c.translate(x1, y1); c.rotate(ang);
  c.globalCompositeOperation = 'lighter';
  const wob = i => 1 + .12 * Math.sin(t * 40 + i);
  c.beginPath(); c.moveTo(0, -w * .5);
  for (let i = 0; i <= 12; i++) c.lineTo(len * i / 12, -w * .5 * wob(i));
  for (let i = 12; i >= 0; i--) c.lineTo(len * i / 12, w * .5 * wob(i + 5));
  c.closePath(); c.fillStyle = rgba(col, .55); c.fill();
  c.fillStyle = rgba(col, .9); c.fillRect(0, -w * .3, len, w * .6);
  c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(0, -w * .12, len, w * .24);
  if (spiral) {
    c.beginPath();
    for (let i = 0; i <= len; i += 4) { const yy = Math.sin(i * .12 - t * 30) * w * 1.2; i ? c.lineTo(i, yy) : c.moveTo(i, yy); }
    c.strokeStyle = rgba(spiral, .95); c.lineWidth = 3; c.stroke();
  }
  c.restore();
  drawOrb(c, x2, y2, w * .8, col, t);
}
function drawExplosion(c, x, y, R, k, col) {
  col = col || '#ffb347';
  c.save(); c.globalCompositeOperation = 'lighter';
  const r = R * Ease.out3(Math.min(1, k * 1.4));
  const a = 1 - k;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,240,${a})`); g.addColorStop(.4, rgba(col, a * .9)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.restore();
  c.save(); c.globalAlpha = Math.max(0, a); c.strokeStyle = '#fff'; c.lineWidth = 3 * a + .5; c.beginPath(); c.arc(x, y, r * 1.15, 0, TAU); c.stroke(); c.restore();
}
function drawImpact(c, x, y, r, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; const rr = i % 2 ? r * .38 : r * (i % 4 ? .8 : 1); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col || '#fff6a8'; c.fill(); c.strokeStyle = '#ff9b2a'; c.lineWidth = 2.5; c.stroke();
  c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + .1; const rr = i % 2 ? r * .2 : r * .5; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
function drawWolf(c, x, y, s, alpha, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= alpha;
  c.globalCompositeOperation = 'lighter';
  const pts = [[-60, 20], [-40, -10], [-30, -50], [-15, -20], [10, -55], [15, -15], [55, 0], [70, 10], [45, 18], [60, 30], [20, 30], [-10, 45], [-40, 40]];
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  c.fillStyle = rgba(col || '#8fd8ff', .55); c.fill(); c.strokeStyle = rgba('#ffffff', .9); c.lineWidth = 3; c.stroke();
  dot(c, 20, -4, 5, '#fff');
  c.restore();
}
function drawSlash(c, x, y, s, k, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || -0.6);
  c.globalAlpha = 1 - k;
  for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.moveTo(-40 * s, i * 12 * s); c.quadraticCurveTo(0, i * 12 * s - 10 * s, 40 * s * Math.min(1, k * 3), i * 12 * s + 4 * s);
    c.strokeStyle = '#ffffff'; c.lineWidth = 5 * s; c.lineCap = 'round'; c.stroke();
    c.strokeStyle = '#7fd4ff'; c.lineWidth = 2 * s; c.stroke();
  }
  c.restore();
}
function drawDisc(c, x, y, r, t) {
  c.save(); c.globalCompositeOperation = 'lighter';
  ell(c, x, y, r, r * .28, 0, 'rgba(255,240,120,.8)');
  ell(c, x, y, r * .7, r * .16, 0, 'rgba(255,255,255,.9)');
  for (let i = 0; i < 6; i++) { const a = t * 30 + i; seg(c, [x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .12], [x + Math.cos(a) * r, y + Math.sin(a) * r * .28], 2, 'rgba(255,255,200,.8)'); }
  c.restore();
}
function drawSpeedLines(c, t, col, k) {
  c.save(); c.globalAlpha = k == null ? .5 : k;
  const rnd = seeded(Math.floor(t * 30));
  for (let i = 0; i < 26; i++) {
    const y = rnd() * H, x = rnd() * W, len = 80 + rnd() * 220;
    c.fillStyle = col || '#ffffff'; c.fillRect(x, y, len, 1.5 + rnd() * 2);
  }
  c.restore();
}
function drawRadialLines(c, cx, cy, t, col, k) {
  c.save(); c.globalAlpha = k == null ? .6 : k;
  const rnd = seeded(Math.floor(t * 24) + 7);
  c.fillStyle = col || '#000';
  for (let i = 0; i < 48; i++) {
    const a = rnd() * TAU, r1 = 180 + rnd() * 120, r2 = 700, w = .006 + rnd() * .012;
    c.beginPath(); c.moveTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); c.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); c.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); c.fill();
  }
  c.restore();
}

// Dragão (Shenlong / Porunga) — corpo em serpentina
function drawDragon(c, x, y, s, t, col, kind) {
  col = col || '#3fae4a';
  const pts = [];
  for (let i = 0; i < 60; i++) {
    const k = i / 59;
    pts.push([x + Math.sin(k * 9 + t * .8) * 160 * s * (1 - k * .3) + (k - .5) * 120 * s, y + 300 * s - k * 520 * s + Math.cos(k * 6 + t) * 30 * s]);
  }
  for (let i = 0; i < pts.length; i++) {
    const k = i / pts.length, w = (14 + 10 * Math.sin(k * Math.PI)) * s;
    dot(c, pts[i][0], pts[i][1], w + 2.5, OUT);
  }
  for (let i = 0; i < pts.length; i++) {
    const k = i / pts.length, w = (14 + 10 * Math.sin(k * Math.PI)) * s;
    dot(c, pts[i][0], pts[i][1], w, col);
    if (i % 3 === 0) dot(c, pts[i][0] + 3 * s, pts[i][1] + 3 * s, w * .55, shade(col, .25));
  }
  const hd = pts[pts.length - 1];
  c.save(); c.translate(hd[0], hd[1]); c.scale(s, s);
  poly(c, [[-30, -10], [30, -16], [52, 0], [30, 14], [-25, 18]], col, OUT, 3);
  poly(c, [[-10, -14], [-24, -50], [-2, -16]], '#e8d9a0', OUT, 2.5);
  poly(c, [[6, -15], [4, -54], [16, -16]], '#e8d9a0', OUT, 2.5);
  dot(c, 14, -4, 6, '#d61d1d', OUT, 2);
  c.beginPath(); c.moveTo(40, 6); c.quadraticCurveTo(70, 30 + Math.sin(t * 3) * 8, 90, 10); c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(38, -8); c.quadraticCurveTo(75, -30 + Math.sin(t * 3) * 8, 95, -12); c.stroke();
  if (kind === 'porunga') { poly(c, [[-26, -12], [-56, -40], [-60, -8]], '#e8d9a0', OUT, 2.5); }
  c.restore();
}

// Nave espacial redonda (Capsule Corp / Kami)
function drawShip(c, x, y, s, kind, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sx of [-1, 1]) { limb(c, [sx * 30, 20], [sx * 52, 58], 6, '#9aa4b8'); ell(c, sx * 54, 60, 10, 4, 0, '#6f7a90', OUT, 2); }
  limb(c, [0, 30], [0, 62], 6, '#9aa4b8');
  const body = kind === 'kami' ? '#e6e0d0' : '#f0f0f0';
  dot(c, 0, 0, 52, body, OUT, 3);
  ell(c, 0, 8, 54, 12, 0, kind === 'kami' ? '#c9a24a' : '#d23a3a', OUT, 2.4);
  for (let i = -2; i <= 2; i++) dot(c, i * 18, -18 + Math.abs(i) * 4, 6, '#4dc2ff', OUT, 2);
  if (kind !== 'kami') { c.fillStyle = '#1a3f9a'; c.font = `22px ${FONT_D}`; c.textAlign = 'center'; c.fillText('CC', 0, 36); }
  c.restore();
}
function drawPod(c, x, y, s, open) {
  c.save(); c.translate(x, y); c.scale(s, s);
  dot(c, 0, 0, 26, '#e9e6f0', OUT, 3);
  if (open) poly(c, [[-22, -14], [22, -14], [16, -30], [-16, -30]], '#2a2a35', OUT, 2);
  else ell(c, 6, -6, 13, 11, 0, '#d84a4a', OUT, 2.4);
  c.restore();
}
