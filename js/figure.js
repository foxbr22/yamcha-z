'use strict';
// =====================================================================
//  FIGURE — anatomia, roupas, rostos e cabelos (vistas: lado, frente, costas)
// =====================================================================

// Proporções em unidades (escala 1). Um adulto tem ~118 de altura (~5,5 cabeças).
const BUILDS = {
  normal: { r: 10.5, neck: 4.5, T: 33, th: 27, sh: 26, ua: 19, fa: 17, shW: 17, neckW: 4.4, chest: 18, waist: 10.5, hipW: 11.5, uaW: 9.4, elW: 7, faW: 8, wrW: 5.2, thW: 12.5, knW: 8.4, cfW: 9, akW: 5.4, hand: 4.7, foot: 11 },
  tall: { r: 10.2, neck: 5, T: 36, th: 31, sh: 30, ua: 21, fa: 19, shW: 19, neckW: 4.8, chest: 19, waist: 11, hipW: 12, uaW: 10, elW: 7.4, faW: 8.4, wrW: 5.4, thW: 13, knW: 8.8, cfW: 9.4, akW: 5.6, hand: 4.9, foot: 12 },
  big: { r: 11, neck: 5, T: 44, th: 34, sh: 31, ua: 25, fa: 23, shW: 27, neckW: 7.5, chest: 27, waist: 15, hipW: 16, uaW: 14.5, elW: 10.5, faW: 12, wrW: 7.5, thW: 17, knW: 11.5, cfW: 12.5, akW: 7.5, hand: 6.6, foot: 15 },
  slim: { r: 10, neck: 4.5, T: 31, th: 27, sh: 26, ua: 18, fa: 16, shW: 14.5, neckW: 3.8, chest: 15, waist: 9, hipW: 11, uaW: 7.2, elW: 5.6, faW: 6.3, wrW: 4.4, thW: 11, knW: 7, cfW: 7.6, akW: 4.6, hand: 4, foot: 10 },
  fem: { r: 9.8, neck: 4.5, T: 30, th: 27, sh: 26, ua: 17, fa: 15, shW: 12.5, neckW: 3.3, chest: 15, waist: 8, hipW: 12.5, uaW: 6.2, elW: 5, faW: 5.6, wrW: 4, thW: 11.5, knW: 6.6, cfW: 7.2, akW: 4.2, hand: 3.7, foot: 9.5, female: 1 },
  small: { r: 10.2, neck: 3.5, T: 24, th: 19, sh: 18, ua: 13.5, fa: 12.5, shW: 13, neckW: 3.8, chest: 14, waist: 9, hipW: 9.5, uaW: 7.2, elW: 5.6, faW: 6.3, wrW: 4.4, thW: 10, knW: 7, cfW: 7.4, akW: 4.8, hand: 4, foot: 9 },
  kid: { r: 10.8, neck: 2.5, T: 19, th: 14, sh: 13, ua: 10.5, fa: 9.5, shW: 10, neckW: 3.2, chest: 11, waist: 8.4, hipW: 8.4, uaW: 5.6, elW: 4.6, faW: 5, wrW: 3.8, thW: 8, knW: 6, cfW: 6.2, akW: 4.2, hand: 3.5, foot: 7.5, kid: 1 },
  tiny: { r: 11, neck: 2, T: 15, th: 10, sh: 9, ua: 8, fa: 7.5, shW: 9, neckW: 3, chest: 10, waist: 8, hipW: 8, uaW: 4.8, elW: 4, faW: 4.3, wrW: 3.4, thW: 6.8, knW: 5, cfW: 5.2, akW: 3.8, hand: 3, foot: 6.5, kid: 1 },
  fat: { r: 11, neck: 3, T: 36, th: 22, sh: 20, ua: 20, fa: 18, shW: 23, neckW: 7.5, chest: 30, waist: 26, hipW: 20, uaW: 11.5, elW: 9, faW: 10, wrW: 7, thW: 15.5, knW: 11, cfW: 11.5, akW: 7, hand: 5.5, foot: 13, belly: 1 },
};
function figHeight(sp) { const B = BUILDS[sp.build || 'normal']; return B.th + B.sh + 3 + B.T + B.neck + B.r * (sp.headMul || 1) * 2.15; }

// ---------------------------------------------------------------- poses (graus; o quadril se apoia sozinho no chão)
const POSES = {
  stand: { lean: 2, head: 0, sF: 8, eF: 12, sB: -8, eB: 12, hF: 5, kF: -4, hB: -5, kB: -2 },
  idle: { lean: 10, head: -4, sF: 48, eF: 98, sB: 22, eB: 118, hF: 26, kF: -26, hB: -24, kB: -10 },
  dash: { lean: 38, head: -18, sF: -55, eF: 70, sB: -70, eB: 60, hF: 55, kF: -75, hB: -45, kB: -40 },
  fly: { lean: 72, head: -52, sF: 112, eF: 0, sB: -62, eB: 12, hF: -64, kF: -22, hB: -74, kB: -12 },
  flyB: { lean: 70, head: -50, sF: -55, eF: 15, sB: -65, eB: 12, hF: -64, kF: -22, hB: -74, kB: -12 },
  hover: { lean: 8, head: 0, sF: 45, eF: 98, sB: 20, eB: 112, hF: 14, kF: -40, hB: -8, kB: -28 },
  hoverStand: { lean: 3, head: 0, sF: 10, eF: 15, sB: -8, eB: 12, hF: 10, kF: -22, hB: -5, kB: -16 },
  punch: { lean: 24, head: -8, sF: 88, eF: 0, sB: 14, eB: 126, hF: 42, kF: -22, hB: -34, kB: 0 },
  punch2: { lean: 20, head: -8, sF: 38, eF: 104, sB: 86, eB: 4, hF: 38, kF: -24, hB: -32, kB: 0 },
  uppercut: { lean: 2, head: -18, sF: 168, eF: 14, sB: 18, eB: 112, hF: 22, kF: -34, hB: -26, kB: 0 },
  body: { lean: 34, head: 0, sF: 70, eF: 10, sB: 10, eB: 120, hF: 55, kF: -50, hB: -30, kB: -10 },
  kick: { lean: -18, head: 0, sF: 50, eF: 80, sB: -40, eB: 60, hF: 95, kF: -5, hB: -6, kB: 0 },
  frontkick: { lean: -10, head: 0, sF: 40, eF: 90, sB: -30, eB: 70, hF: 85, kF: 0, hB: -4, kB: 0 },
  highkick: { lean: -34, head: 5, sF: 60, eF: 60, sB: -50, eB: 40, hF: 135, kF: 0, hB: -4, kB: 0 },
  lowkick: { lean: 28, head: -5, sF: 60, eF: 60, sB: -20, eB: 60, hF: 82, kF: 0, hB: -20, kB: -115 },
  spinkick: { lean: -40, head: 15, sF: 120, eF: 20, sB: -70, eB: 20, hF: 115, kF: 10, hB: 10, kB: -20 },
  knee: { lean: 12, head: -5, sF: 60, eF: 100, sB: 30, eB: 100, hF: 100, kF: -135, hB: -10, kB: 0 },
  axeUp: { lean: -10, head: -14, sF: 172, eF: 10, sB: 168, eB: 14, hF: 20, kF: -50, hB: -20, kB: -40 },
  axe: { lean: 32, head: 10, sF: 110, eF: -20, sB: 104, eB: -14, hF: 30, kF: -60, hB: -30, kB: -40 },
  drill: { lean: 60, head: -30, sF: -40, eF: 20, sB: -50, eB: 20, hF: 70, kF: 0, hB: -40, kB: -60 },
  block: { lean: -6, head: 8, sF: 70, eF: 132, sB: 62, eB: 140, hF: 18, kF: -30, hB: -24, kB: -12 },
  hit: { lean: -28, head: -28, sF: 70, eF: 30, sB: 40, eB: 50, hF: 35, kF: -10, hB: 10, kB: -35 },
  hitBig: { lean: -48, head: -35, sF: 125, eF: 20, sB: 95, eB: 30, hF: 50, kF: -20, hB: 30, kB: -40 },
  hitGut: { lean: 45, head: 30, sF: 30, eF: 40, sB: 40, eB: 50, hF: 20, kF: -30, hB: -10, kB: -20 },
  hitDown: { lean: 35, head: 25, sF: 140, eF: 20, sB: 120, eB: 30, hF: -30, kF: -20, hB: -50, kB: -20 },
  down: { lean: 0, head: 10, sF: 30, eF: 20, sB: -20, eB: 10, hF: 10, kF: -10, hB: -5, kB: -5, rot: -86, lieH: 8 },
  yamchaPose: { lean: 8, head: 30, sF: 120, eF: 80, sB: 160, eB: -40, hF: 80, kF: -100, hB: 55, kB: -112, rot: -78, lieH: 11 },
  charge: { lean: 12, head: 4, sF: -55, eF: 105, sB: -45, eB: 100, hF: 34, kF: -36, hB: -34, kB: -8, open: 1, openB: 1 },
  fire: { lean: 18, head: -4, sF: 90, eF: -2, sB: 86, eB: 2, hF: 40, kF: -20, hB: -36, kB: 0, open: 1, openB: 1 },
  fire1: { lean: 10, head: -4, sF: 90, eF: 0, sB: 20, eB: 110, hF: 30, kF: -24, hB: -28, kB: -8, open: 1 },
  castUp: { lean: -4, head: -12, sF: 165, eF: 8, sB: 30, eB: 100, hF: 14, kF: -8, hB: -14, kB: -2, open: 1 },
  point: { lean: 0, head: -4, sF: 140, eF: 125, sB: 30, eB: 100, hF: 16, kF: -10, hB: -16, kB: -2, open: 2 },
  powerup: { lean: -8, head: -24, sF: 22, eF: 50, sB: -18, eB: 50, hF: 28, kF: -24, hB: -28, kB: -4, mouth: 'shout' },
  victory: { lean: 0, head: -10, sF: 175, eF: 0, sB: 10, eB: 25, hF: 8, kF: -2, hB: -8, kB: 0 },
  scratch: { lean: 4, head: 10, sF: 150, eF: 140, sB: -5, eB: 15, hF: 6, kF: -2, hB: -6, kB: 0 },
  cross: { lean: 0, head: 0, sF: 30, eF: 105, sB: 35, eB: 100, hF: 6, kF: -2, hB: -6, kB: 0 },
  hips: { lean: 0, head: -4, sF: -30, eF: 95, sB: -20, eB: 90, hF: 8, kF: -2, hB: -8, kB: 0 },
  kneel: { lean: 22, head: 18, sF: 30, eF: 30, sB: 5, eB: 25, hF: 85, kF: -85, hB: -15, kB: -100 },
  sit: { lean: 0, head: 0, sF: 25, eF: 70, sB: 20, eB: 70, hF: 82, kF: -150, hB: 76, kB: -152 },
  claw: { lean: 30, head: -10, sF: 105, eF: -25, sB: 60, eB: 40, hF: 48, kF: -28, hB: -40, kB: -6, open: 1, openB: 1 },
  clawB: { lean: 26, head: -10, sF: 40, eF: 40, sB: 112, eB: -22, hF: 44, kF: -28, hB: -38, kB: -6, open: 1, openB: 1 },
  triangle: { lean: 10, head: -2, sF: 95, eF: -12, sB: 93, eB: -8, hF: 36, kF: -22, hB: -34, kB: 0, open: 1, openB: 1 },
  masenko: { lean: 6, head: -4, sF: 142, eF: -22, sB: 136, eB: -16, hF: 34, kF: -22, hB: -32, kB: 0, open: 1, openB: 1 },
  finger: { lean: 2, head: -2, sF: 90, eF: 0, sB: 10, eB: 20, hF: 8, kF: -2, hB: -8, kB: 0, open: 2 },
  hurt: { lean: 30, head: 12, sF: 60, eF: 60, sB: 50, eB: 70, hF: 22, kF: -34, hB: -12, kB: -24 },
  talk: { lean: 4, head: 0, sF: 55, eF: 45, sB: -5, eB: 15, hF: 6, kF: -2, hB: -6, kB: 0, open: 1 },
  shrug: { lean: -2, head: 8, sF: 20, eF: 80, sB: 15, eB: 80, hF: 6, kF: -2, hB: -6, kB: 0, open: 1, openB: 1 },
  bat: { lean: -5, head: 0, sF: 60, eF: 125, sB: 55, eB: 130, hF: 22, kF: -18, hB: -22, kB: -4 },
  swing: { lean: 25, head: 0, sF: 100, eF: 0, sB: 96, eB: 4, hF: 34, kF: -16, hB: -30, kB: 0 },
  throw: { lean: 20, head: -5, sF: 70, eF: 0, sB: -20, eB: 40, hF: 36, kF: -20, hB: -30, kB: 0, open: 1 },
  slump: { lean: 20, head: 25, sF: 5, eF: 5, sB: -5, eB: 5, hF: 6, kF: -2, hB: -6, kB: 0 },
  lieFront: { lean: 0, head: -20, sF: 160, eF: 20, sB: 150, eB: 30, hF: 0, kF: 0, hB: -5, kB: 0, rot: 88, lieH: 8 },
  jump: { lean: 10, head: -8, sF: 140, eF: 30, sB: -40, eB: 40, hF: 60, kF: -110, hB: -10, kB: -90 },
  meditate: { lean: 0, head: 6, sF: 30, eF: 80, sB: 25, eB: 80, hF: 82, kF: -150, hB: 76, kB: -152 },
};
const ANIM_POSES = {
  walk(t) {
    const p = t * 9, s = Math.sin(p), c2 = Math.cos(p);
    return { lean: 6, head: 0, sF: -26 * s, eF: 32, sB: 26 * s, eB: 32, hF: 26 * s, kF: -10 - 26 * Math.max(0, c2), hB: -26 * s, kB: -10 - 26 * Math.max(0, -c2) };
  },
  run(t) {
    const p = t * 14, s = Math.sin(p), c2 = Math.cos(p);
    return { lean: 24, head: -12, sF: -50 * s + 10, eF: 82, sB: 50 * s + 10, eB: 82, hF: 45 * s + 12, kF: -30 - 55 * Math.max(0, c2), hB: -45 * s + 12, kB: -30 - 55 * Math.max(0, -c2) };
  },
  wave(t) { return Object.assign({}, POSES.stand, { sF: 150, eF: -10 + 28 * Math.sin(t * 10), open: 1 }); },
  laugh(t) { return Object.assign({}, POSES.hips, { lean: -10 + 4 * Math.sin(t * 22), head: -18 }); },
  cry(t) { return Object.assign({}, POSES.stand, { lean: 10, head: 20 + 3 * Math.sin(t * 18), sF: 140, eF: 150, sB: 130, eB: 150 }); },
  shake(t) { return Object.assign({}, POSES.block, { lean: -6 + Math.sin(t * 40) * 2 }); },
};
const POSE_KEYS = ['lean', 'head', 'sF', 'eF', 'sB', 'eB', 'hF', 'kF', 'hB', 'kB', 'rot', 'lieH'];
function poseObj(name, t) { return ANIM_POSES[name] ? ANIM_POSES[name](t || 0) : (POSES[name] || POSES.stand); }
function poseRad(p) {
  return {
    lean: (p.lean || 0) * D2R, head: (p.head || 0) * D2R,
    sF: p.sF * D2R, eF: p.eF * D2R, sB: p.sB * D2R, eB: p.eB * D2R,
    hF: p.hF * D2R, kF: p.kF * D2R, hB: p.hB * D2R, kB: p.kB * D2R,
    rot: (p.rot || 0) * D2R, lieH: p.lieH || 8, open: p.open || 0, openB: p.openB || 0, mouth: p.mouth, bob: p.bob || 0,
  };
}

// ---------------------------------------------------------------- primitivas
function smoothPath(c, pts, closed) {
  const n = pts.length; c.beginPath();
  if (!closed) {
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    c.lineTo(pts[n - 1][0], pts[n - 1][1]); return;
  }
  const P = i => pts[(i + n) % n];
  c.moveTo((P(0)[0] + P(1)[0]) / 2, (P(0)[1] + P(1)[1]) / 2);
  for (let i = 1; i <= n; i++) { const a = P(i), b = P(i + 1); c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  c.closePath();
}
function nrm(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-3; return [-dy / L, dx / L]; }
// membro de 3 pontos com contorno contínuo (sem linha no cotovelo/joelho)
function limbPath(c, p0, p1, p2, w0, w1, w2) {
  const n0 = nrm(p0, p1), n2 = nrm(p1, p2);
  let nm = [n0[0] + n2[0], n0[1] + n2[1]]; const L = Math.hypot(nm[0], nm[1]);
  if (L < .2) nm = n0; else nm = [nm[0] / L, nm[1] / L];
  const mit = Math.min(1.5, 1 / Math.max(.4, nm[0] * n0[0] + nm[1] * n0[1]));
  const h0 = w0 / 2, h1 = w1 / 2 * mit, h2 = w2 / 2;
  const a0 = Math.atan2(n0[1], n0[0]), a2 = Math.atan2(n2[1], n2[0]);
  c.beginPath();
  c.moveTo(p0[0] + n0[0] * h0, p0[1] + n0[1] * h0);
  c.lineTo(p1[0] + nm[0] * h1, p1[1] + nm[1] * h1);
  c.lineTo(p2[0] + n2[0] * h2, p2[1] + n2[1] * h2);
  c.arc(p2[0], p2[1], h2, a2, a2 - Math.PI, true);
  c.lineTo(p1[0] - nm[0] * h1, p1[1] - nm[1] * h1);
  c.lineTo(p0[0] - n0[0] * h0, p0[1] - n0[1] * h0);
  c.arc(p0[0], p0[1], h0, a0 + Math.PI, a0, true);
  c.closePath();
}
function capPath(c, a, b, wa, wb) {
  const n = nrm(a, b), an = Math.atan2(n[1], n[0]);
  c.beginPath();
  c.moveTo(a[0] + n[0] * wa / 2, a[1] + n[1] * wa / 2);
  c.lineTo(b[0] + n[0] * wb / 2, b[1] + n[1] * wb / 2);
  c.arc(b[0], b[1], wb / 2, an, an - Math.PI, true);
  c.lineTo(a[0] - n[0] * wa / 2, a[1] - n[1] * wa / 2);
  c.arc(a[0], a[1], wa / 2, an + Math.PI, an, true);
  c.closePath();
}
const LIGHT = [.5, -.86];
function shadeLimb(c, p0, p1, p2, w0, w1, w2, col, lw, noShade) {
  limbPath(c, p0, p1, p2, w0, w1, w2);
  c.fillStyle = col; c.fill();
  if (!noShade) {
    c.save(); c.clip();
    const n = nrm(p0, p2); const s = (n[0] * LIGHT[0] + n[1] * LIGHT[1]) > 0 ? -1 : 1;
    const off = k => [n[0] * s * k, n[1] * s * k];
    const o0 = off(w0 * .55), o1 = off(w1 * .55), o2 = off(w2 * .55);
    limbPath(c, [p0[0] + o0[0], p0[1] + o0[1]], [p1[0] + o1[0], p1[1] + o1[1]], [p2[0] + o2[0], p2[1] + o2[1]], w0, w1, w2);
    c.fillStyle = shade(col, -.24); c.fill();
    c.restore();
  }
  limbPath(c, p0, p1, p2, w0, w1, w2);
  c.lineWidth = lw; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
}
function shadeCap(c, a, b, wa, wb, col, lw, noShade) {
  capPath(c, a, b, wa, wb); c.fillStyle = col; c.fill();
  if (!noShade) {
    c.save(); c.clip();
    const n = nrm(a, b); const s = (n[0] * LIGHT[0] + n[1] * LIGHT[1]) > 0 ? -1 : 1;
    capPath(c, [a[0] + n[0] * s * wa * .55, a[1] + n[1] * s * wa * .55], [b[0] + n[0] * s * wb * .55, b[1] + n[1] * s * wb * .55], wa, wb);
    c.fillStyle = shade(col, -.24); c.fill(); c.restore();
  }
  capPath(c, a, b, wa, wb); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
}
function fillStroke(c, col, lw) { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); }
const V = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];

// ---------------------------------------------------------------- cabelos
// Unidades do raio da cabeça. Centro do crânio em (0,0), queixo em y≈1.1.
// fb/ff: frente (atrás da cabeça / franja). sb/sf: perfil. shine: brilho.
const HAIR = {
  yamcha: {
    fb: [[-1.04, .42], [-1.2, -.1], [-1.12, -.62], [-.88, -1.0], [-.44, -1.24], [.1, -1.3], [.58, -1.18], [.94, -.9], [1.16, -.42], [1.12, .2], [1.0, .5]],
    ff: [[-1.0, -.38], [-.94, .12], [-.74, -.28], [-.6, .06], [-.42, -.42], [-.18, .02], [-.04, -.46], [.22, -.02], [.32, -.5], [.6, -.1], [.68, -.52], [.94, -.18], [.98, -.62], [.82, -1.0], [-.82, -1.02]],
    sb: [[-.62, .75], [-1.12, .52], [-1.26, -.06], [-1.12, -.66], [-.7, -1.12], [-.08, -1.3], [.5, -1.16], [.9, -.82], [1.0, -.42], [.62, -.5], [.18, -.36], [-.3, -.12], [-.5, .3]],
    sf: [[.1, -1.0], [.7, -.94], [1.06, -.58], [1.08, -.12], [.88, -.4], [.86, -.04], [.66, -.36], [.5, -.12], [.4, -.5], [.12, -.64]],
  },
  goku: {
    fb: [[-1.0, .4], [-1.58, .12], [-1.16, -.18], [-1.86, -.62], [-1.12, -.74], [-1.56, -1.38], [-.74, -1.18], [-.62, -1.92], [-.14, -1.3], [.24, -2.02], [.48, -1.24], [1.06, -1.66], [1.0, -.96], [1.78, -.92], [1.24, -.42], [1.66, -.02], [1.02, .38]],
    ff: [[-1.0, -.32], [-.86, .08], [-.66, -.36], [-.46, .12], [-.26, -.44], [-.02, .04], [.1, -.5], [.36, -.02], [.48, -.48], [.72, -.06], [.86, -.44], [1.0, -.24], [.94, -.88], [-.94, -.88]],
    sb: [[-.48, .62], [-1.56, .6], [-1.08, .22], [-1.84, -.18], [-1.12, -.42], [-1.66, -1.04], [-.82, -.9], [-.94, -1.76], [-.26, -1.2], [.18, -1.92], [.4, -1.14], [.98, -1.32], [.86, -.78], [1.12, -.5], [.6, -.52], [.2, -.32], [-.3, -.12], [-.48, .3]],
    sf: [[.24, -.96], [1.12, -.78], [.82, -.52], [1.14, -.16], [.64, -.36], [.56, .1], [.36, -.46], [.1, -.58]],
  },
  gohan: {
    fb: [[-1.0, .34], [-1.38, .04], [-1.12, -.32], [-1.5, -.82], [-.88, -.86], [-.94, -1.42], [-.38, -1.12], [-.18, -1.86], [.12, -1.18], [.6, -1.5], [.66, -.98], [1.32, -.98], [1.12, -.46], [1.42, -.1], [1.02, .32]],
    ff: [[-.96, -.3], [-.8, .08], [-.56, -.34], [-.32, .12], [-.12, -.4], [.12, .06], [.3, -.42], [.56, .02], [.76, -.38], [.96, -.18], [.9, -.86], [-.9, -.86]],
    sb: [[-.48, .44], [-1.32, .42], [-1.02, .1], [-1.52, -.36], [-1.0, -.56], [-1.32, -1.12], [-.62, -.96], [-.56, -1.78], [0, -1.1], [.36, -1.52], [.5, -1.0], [.96, -.86], [.9, -.6], [.5, -.5], [0, -.3], [-.4, 0]],
    sf: [[.2, -.9], [1.06, -.72], [.8, -.46], [1.06, -.16], [.6, -.3], [.5, .06], [.3, -.4]],
  },
  vegeta: {
    fb: [[-.98, .02], [-1.16, -.58], [-1.02, -.92], [-1.34, -1.52], [-.82, -1.42], [-.8, -2.14], [-.38, -1.72], [-.08, -2.66], [.32, -1.74], [.74, -2.14], [.8, -1.42], [1.34, -1.52], [1.04, -.92], [1.18, -.58], [1.0, .02]],
    ff: [[-.98, -.42], [-.62, -.64], [-.22, -.48], [0, -.12], [.22, -.48], [.62, -.64], [.98, -.42], [.88, -.98], [-.88, -.98]],
    sb: [[-.68, .42], [-1.04, -.28], [-1.32, -1.02], [-1.0, -1.12], [-1.12, -1.84], [-.62, -1.62], [-.42, -2.54], [0, -1.92], [.3, -2.32], [.42, -1.52], [.74, -1.32], [.92, -.72], [.76, -.46], [.42, -.6], [0, -.42], [-.4, -.1]],
    sf: [[.1, -.72], [.52, -.66], [.92, -.3], [.98, -.72], [.62, -1.02], [.1, -1.02]],
  },
  bob: {
    smooth: true,
    fb: [[-1.12, .78], [-1.3, .1], [-1.24, -.62], [-.88, -1.14], [-.3, -1.34], [.3, -1.34], [.88, -1.14], [1.24, -.62], [1.3, .1], [1.12, .78], [.82, .82], [.92, .2], [-.92, .2], [-.82, .82]],
    ff: [[-1.0, -.12], [-.62, -.36], [-.3, -.1], [0, -.42], [.36, -.16], [.68, -.4], [1.0, -.12], [.98, -.92], [-.98, -.92]],
    sb: [[-.3, .84], [-1.18, .78], [-1.3, 0], [-1.04, -.88], [-.4, -1.3], [.42, -1.24], [.98, -.82], [1.04, -.38], [.4, -.5], [-.1, -.2], [-.2, .42]],
    sf: [[.1, -.94], [.94, -.78], [1.08, -.22], [.74, -.36], [.4, -.52]],
  },
  bun: {
    smooth: true,
    fb: [[-1.06, .32], [-1.14, -.6], [-.64, -1.18], [0, -1.28], [.64, -1.18], [1.14, -.6], [1.06, .32]],
    ff: [[-.98, -.28], [-.52, -.1], [-.24, -.42], [0, -.14], [.24, -.42], [.52, -.1], [.98, -.28], [.94, -.94], [-.94, -.94]],
    sb: [[-.6, .46], [-1.14, .3], [-1.14, -.6], [-.6, -1.18], [.3, -1.22], [.92, -.82], [.5, -.5], [-.2, -.25]],
    sf: [[.1, -.96], [.96, -.72], [1.02, -.3], [.5, -.46]],
    bun: [0, -1.46, .44],
  },
  straight: {
    fb: [[-1.16, .98], [-1.24, 0], [-1.08, -.84], [-.5, -1.24], [0, -1.18], [.5, -1.24], [1.08, -.84], [1.24, 0], [1.16, .98], [.86, 1.02], [.9, 0], [-.9, 0], [-.86, 1.02]],
    ff: [[-.98, .36], [-.88, -.3], [-.52, -.58], [-.06, -.82], [0, -.88], [.06, -.82], [.52, -.58], [.88, -.3], [.98, .36], [.98, -.94], [-.98, -.94]],
    sb: [[-.2, 1.02], [-1.22, .98], [-1.27, 0], [-1.04, -.88], [-.4, -1.28], [.42, -1.22], [.98, -.82], [1.02, -.4], [.5, -.55], [-.1, -.3], [-.15, .5]],
    sf: [[.1, -.96], [.96, -.76], [1.04, -.1], [.82, -.4], [.5, -.6]],
  },
  bob18: {
    smooth: true,
    fb: [[-1.16, .86], [-1.28, 0], [-1.1, -.86], [-.5, -1.26], [.5, -1.26], [1.1, -.86], [1.28, 0], [1.16, .86], [.86, .92], [.9, 0], [-.9, 0], [-.86, .92]],
    ff: [[-.98, .22], [-.74, -.3], [-.3, -.38], [.2, -.6], [.64, -.52], [.98, -.2], [.98, -.94], [-.98, -.94]],
    sb: [[-.2, .92], [-1.22, .86], [-1.27, 0], [-1.04, -.88], [-.4, -1.28], [.42, -1.22], [.98, -.82], [1.02, -.4], [.5, -.55], [-.1, -.3], [-.15, .5]],
    sf: [[.1, -.96], [.96, -.76], [1.04, -.2], [.72, -.42]],
  },
  mohawk: {
    fb: [[-.24, -.7], [-.32, -1.46], [0, -1.64], [.32, -1.46], [.24, -.7]],
    ff: [[-.24, -.82], [0, -1.0], [.24, -.82], [.22, -1.02], [-.22, -1.02]],
    sb: [[-.9, -.4], [-.76, -1.26], [0, -1.56], [.6, -1.26], [.7, -.86], [.2, -.82], [-.5, -.4]],
    sf: [[.3, -.86], [.72, -.76], [.6, -1.02]],
  },
  spiky: {
    fb: [[-1.0, 0], [-1.32, -.4], [-1.02, -.6], [-1.22, -1.12], [-.62, -.96], [-.5, -1.42], [0, -1.06], [.5, -1.42], [.62, -.96], [1.22, -1.12], [1.02, -.6], [1.32, -.4], [1.0, 0]],
    ff: [[-.92, -.5], [-.62, -.3], [-.3, -.56], [0, -.3], [.3, -.56], [.62, -.3], [.92, -.5], [.86, -.92], [-.86, -.92]],
    sb: [[-.6, .3], [-1.32, 0], [-1.02, -.4], [-1.32, -.92], [-.72, -.92], [-.6, -1.42], [0, -1.06], [.36, -1.36], [.6, -.92], [.96, -.76], [.5, -.5], [-.2, -.3]],
    sf: [[.2, -.92], [.96, -.72], [.72, -.46], [.4, -.56]],
  },
  slick: {
    fb: [[-1.06, .22], [-1.14, -.6], [-.62, -1.16], [0, -1.24], [.62, -1.16], [1.14, -.6], [1.06, .22]],
    ff: [[-.96, -.5], [-.52, -.64], [-.16, -.42], [.1, -.72], [.52, -.64], [.96, -.5], [.92, -.96], [-.92, -.96]],
    sb: [[-.6, .42], [-1.12, .1], [-1.12, -.6], [-.6, -1.14], [.3, -1.22], [.92, -.82], [.6, -.56], [0, -.46], [-.4, -.1]],
    sf: [[.1, -.96], [.96, -.72], [.92, -.46], [.4, -.6]],
  },
  geroSide: {
    fb: [[[-1.16, .96], [-1.26, .2], [-1.06, -.46], [-.84, -.2], [-.86, .6]], [[1.16, .96], [1.26, .2], [1.06, -.46], [.84, -.2], [.86, .6]]],
    ff: null,
    sb: [[-.5, .8], [-1.22, .9], [-1.26, .1], [-1.0, -.46], [-.5, -.2], [-.3, .4]],
    sf: null,
  },
  kidspike: {
    fb: [[-1.0, .26], [-1.26, -.2], [-1.02, -.5], [-1.16, -.96], [-.56, -.9], [-.36, -1.32], [0, -.96], [.36, -1.32], [.56, -.9], [1.16, -.96], [1.02, -.5], [1.26, -.2], [1.0, .26]],
    ff: [[-.96, -.35], [-.72, -.04], [-.5, -.4], [-.2, -.06], [0, -.42], [.2, -.06], [.5, -.4], [.72, -.04], [.96, -.35], [.92, -.92], [-.92, -.92]],
    sb: [[-.5, .36], [-1.22, .2], [-.96, -.2], [-1.26, -.6], [-.72, -.8], [-.5, -1.26], [0, -.96], [.36, -1.26], [.6, -.86], [.96, -.72], [.5, -.46], [-.2, -.26]],
    sf: [[.2, -.92], [1.02, -.72], [.8, -.36], [.46, -.5]],
  },
  long: {
    fb: [[-1.16, 1.6], [-1.32, .3], [-1.14, -.82], [-.5, -1.26], [.5, -1.26], [1.14, -.82], [1.32, .3], [1.16, 1.6], [.8, 1.6], [.9, .1], [-.9, .1], [-.8, 1.6]],
    ff: [[-.98, .1], [-.72, -.42], [-.3, -.52], [0, -.3], [.3, -.52], [.72, -.42], [.98, .1], [.98, -.94], [-.98, -.94]],
    sb: [[-.1, 1.7], [-1.28, 1.6], [-1.32, 0], [-1.04, -.88], [-.4, -1.28], [.42, -1.22], [.98, -.82], [1.02, -.4], [.5, -.56], [-.1, -.3], [-.1, .5]],
    sf: [[.1, -.96], [.96, -.76], [1.02, -.26], [.72, -.44]],
  },
};

function hairShape(c, list, r, col, smooth, lw, shine) {
  if (!list) return;
  const polys = Array.isArray(list[0][0]) ? list : [list];
  for (const pts of polys) {
    polyPath(c, pts, r, r, 0, 0, smooth);
    c.fillStyle = col; c.fill();
    if (shine) {
      c.save(); c.clip();
      // sombra na parte de baixo e brilho em arco
      c.fillStyle = shade(col, -.25); c.beginPath(); c.ellipse(0, r * .55, r * 1.6, r * .7, 0, 0, TAU); c.fill();
      c.strokeStyle = rgba(col === '#111' || col === '#151515' || col === '#1b1624' ? '#6a7aa8' : '#ffffff', col === '#111' || col === '#151515' || col === '#1b1624' ? .55 : .32);
      c.lineWidth = r * .16; c.lineCap = 'round';
      c.beginPath(); c.arc(-r * .1, r * .05, r * 1.0, -2.55, -1.9); c.stroke();
      c.beginPath(); c.arc(-r * .1, r * .05, r * 1.0, -1.65, -1.35); c.stroke();
      c.restore();
    }
    polyPath(c, pts, r, r, 0, 0, smooth);
    c.strokeStyle = OUT; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
  }
}

// ---------------------------------------------------------------- olhos, sobrancelhas, boca (frente)
function drawEyesFront(c, sp, r, expr, t, o) {
  const es = sp.eyes || 'normal';
  const blink = o && o.blink;
  const yy = r * .16;
  const iris = sp.iris || '#1a1a2a';
  if (es === 'shades') {
    for (const s of [-1, 1]) { polyPath(c, [[s * .86, -.02], [s * .1, -.02], [s * .16, .32], [s * .74, .34]], r, r, 0, 0, false); c.fillStyle = '#121218'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.save(); c.clip(); seg(c, [s * r * .7, 0], [s * r * .5, r * .2], 2.5, 'rgba(255,255,255,.35)'); c.restore(); }
    seg(c, [-r * .12, r * .03], [r * .12, r * .03], 2.5, '#121218');
    return;
  }
  if (es === 'saiba') {
    for (const s of [-1, 1]) { ell(c, s * r * .42, yy, r * .27, r * .2, s * .38, '#e8222a', OUT, 2); ell(c, s * r * .36, yy - r * .06, r * .08, r * .05, 0, '#ff9a9a'); }
    return;
  }
  if (es === 'robot') {
    c.fillStyle = '#ff2b2b'; c.fillRect(-r * .82, yy - r * .1, r * 1.64, r * .22); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(-r * .82, yy - r * .1, r * 1.64, r * .22);
    dot(c, Math.sin(t * 3) * r * .6, yy, r * .09, '#fff');
    return;
  }
  for (const s of [-1, 1]) {
    let ex = s * r * .4, w = r * .29, h = r * .24;
    if (es === 'kid') { w = r * .3; h = r * .34; ex = s * r * .38; }
    if (es === 'female') { w = r * .3; h = r * .32; ex = s * r * .39; }
    if (es === 'narrow') { h = r * .16; w = r * .3; }
    if (es === 'small') { w = r * .2; h = r * .2; }
    if (es === 'round') { w = r * .28; h = r * .32; }
    if (es === 'piccolo') { h = r * .2; w = r * .3; }
    if (es === 'four') {
      for (const yo of [-.2, .2]) { ell(c, ex, yy + r * yo, r * .2, r * .14, 0, '#fff', OUT, 1.8); dot(c, ex - s * r * .03, yy + r * yo, r * .07, '#111'); }
      continue;
    }
    if (expr === 'happy' || blink || expr === 'sleep') {
      c.beginPath();
      if (expr === 'happy') c.arc(ex, yy + h * .35, w * .78, Math.PI * 1.12, Math.PI * 1.88);
      else { c.moveTo(ex - w, yy + h * .2); c.quadraticCurveTo(ex, yy + h * .6, ex + w, yy + h * .2); }
      c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
      continue;
    }
    if (expr === 'hurt') {
      c.beginPath();
      if (s > 0) { c.moveTo(ex + w * .8, yy - h * .5); c.lineTo(ex - w * .5, yy); c.lineTo(ex + w * .8, yy + h * .5); }
      else { c.moveTo(ex - w * .8, yy - h * .5); c.lineTo(ex + w * .5, yy); c.lineTo(ex - w * .8, yy + h * .5); }
      c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
      continue;
    }
    let topIn = -h, topOut = -h * .75;
    if (expr === 'angry' || expr === 'determined') { topIn = -h * .2; topOut = -h * .95; }
    if (sp.fierce && !expr) { topIn = -h * .35; topOut = -h * .9; }
    if (expr === 'sad' || expr === 'cry') { topIn = -h * 1.05; topOut = -h * .35; }
    if (expr === 'smug') { topIn = -h * .35; topOut = -h * .3; }
    if (expr === 'shock') { topIn = -h * 1.25; topOut = -h * 1.25; }
    const inX = ex - s * w, outX = ex + s * w;
    c.beginPath();
    c.moveTo(inX, yy + topIn * .15);
    c.lineTo(inX + s * w * .1, yy + topIn);
    c.quadraticCurveTo(ex, yy + (topIn + topOut) / 2 - h * .12, outX, yy + topOut);
    c.quadraticCurveTo(outX + s * w * .06, yy + h * .7, ex + s * w * .1, yy + h);
    c.quadraticCurveTo(inX - s * w * .04, yy + h * .9, inX, yy + topIn * .15);
    c.closePath();
    c.fillStyle = sp.sclera || '#fff'; c.fill();
    c.save(); c.clip();
    const lookX = (o && o.look) || 0;
    if (es === 'piccolo') dot(c, ex - s * w * .05 + lookX * r * .1, yy + h * .15, r * .06, iris);
    else if (expr === 'shock') dot(c, ex + lookX * r * .1, yy + h * .1, r * .055, iris);
    else {
      const ir = es === 'female' || es === 'kid' ? r * .2 : es === 'narrow' ? r * .12 : r * .15;
      const ix = ex - s * w * .08 + lookX * r * .12, iy = yy + h * .12 + (expr === 'sad' ? h * .3 : 0);
      ell(c, ix, iy, ir * .82, ir * 1.3, 0, iris);
      if (sp.irisCol) { ell(c, ix, iy + ir * .2, ir * .6, ir * .85, 0, sp.irisCol); ell(c, ix, iy + ir * .1, ir * .3, ir * .45, 0, iris); }
      dot(c, ix + r * .04, iy - ir * .6, r * .055, '#fff');
    }
    c.restore();
    // pálpebra superior grossa
    c.beginPath(); c.moveTo(inX + s * w * .1, yy + topIn); c.quadraticCurveTo(ex, yy + (topIn + topOut) / 2 - h * .12, outX + s * w * .12, yy + topOut - h * .05);
    c.strokeStyle = OUT; c.lineWidth = es === 'female' ? 3.4 : 3; c.lineCap = 'round'; c.stroke();
    if (es === 'female') { seg(c, [outX + s * w * .1, yy + topOut], [outX + s * r * .16, yy + topOut - r * .1], 2, OUT); }
    c.beginPath(); c.moveTo(outX, yy + topOut); c.quadraticCurveTo(outX + s * w * .06, yy + h * .7, ex + s * w * .1, yy + h);
    c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke();
  }
}
function drawBrowsFront(c, sp, r, expr) {
  if (sp.noBrows) return;
  const col = sp.brow || OUT;
  for (const s of [-1, 1]) {
    let inY = -r * .16, outY = -r * .24;
    if (expr === 'angry' || expr === 'determined' || (sp.fierce && (!expr || expr === 'normal'))) { inY = -r * .02; outY = -r * .3; }
    if (expr === 'sad' || expr === 'cry' || expr === 'sweat') { inY = -r * .34; outY = -r * .18; }
    if (expr === 'shock') { inY = -r * .4; outY = -r * .38; }
    if (expr === 'smug' && s > 0) { inY = -r * .36; outY = -r * .42; }
    const th = (sp.thickBrows ? 1.6 : 1) * r * .13;
    poly(c, [[s * r * .12, inY], [s * r * .64, outY - th * .4], [s * r * .7, outY + th * .2], [s * r * .14, inY + th]], col, null);
  }
}
function drawMouthFront(c, sp, r, expr, talk) {
  const my = r * .74, mc = '#6a1820';
  if (sp.beak) { poly(c, [[-r * .22, r * .46], [r * .22, r * .46], [0, r * .92]], '#e9a23b', OUT, 2); return; }
  if (sp.lips) { }
  if (talk && expr !== 'angry' && expr !== 'happy') { ell(c, 0, my, r * .14, r * .1, 0, mc, OUT, 2); return; }
  switch (expr) {
    case 'happy':
      c.beginPath(); c.moveTo(-r * .28, my - r * .06); c.quadraticCurveTo(0, my + r * .38, r * .28, my - r * .06); c.closePath();
      c.fillStyle = mc; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-r * .3, my - r * .1, r * .6, r * .1); ell(c, 0, my + r * .2, r * .12, r * .07, 0, '#d8545e'); c.restore();
      break;
    case 'angry': case 'hurt':
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-r * .28, my - r * .06); c.lineTo(r * .28, my - r * .06); c.lineTo(r * .22, my + r * .12); c.lineTo(-r * .22, my + r * .12); c.closePath(); c.fill();
      c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      seg(c, [-r * .26, my + r * .03], [r * .26, my + r * .03], 1.2, OUT);
      for (const x of [-.12, 0, .12]) seg(c, [r * x, my - r * .06], [r * x, my + r * .12], 1, OUT);
      break;
    case 'shock': case 'shout':
      ell(c, 0, my + r * .05, r * .15, r * .2, 0, mc, OUT, 2); ell(c, 0, my + r * .14, r * .08, r * .06, 0, '#d8545e'); break;
    case 'sad': case 'cry':
      c.beginPath(); c.moveTo(-r * .17, my + r * .07); c.quadraticCurveTo(0, my - r * .08, r * .17, my + r * .07); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke(); break;
    case 'smug':
      c.beginPath(); c.moveTo(-r * .2, my + r * .02); c.quadraticCurveTo(r * .05, my + r * .07, r * .26, my - r * .09); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke(); break;
    case 'sweat':
      c.beginPath(); c.moveTo(-r * .2, my); c.quadraticCurveTo(-r * .1, my + r * .08, 0, my); c.quadraticCurveTo(r * .1, my + r * .08, r * .2, my); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); break;
    case 'determined':
      seg(c, [-r * .2, my], [r * .2, my - r * .01], 2.4, OUT); break;
    default:
      seg(c, [-r * .15, my], [r * .15, my + r * .01], 2.2, OUT);
  }
  if (sp.mustache) {
    polyPath(c, [[-.55, .5], [-.16, .44], [0, .52], [.16, .44], [.55, .5], [.5, .68], [.16, .6], [0, .66], [-.16, .6], [-.5, .68]], r, r, 0, 0, false);
    c.fillStyle = sp.mustache; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
  }
}
function drawSweat(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y - 9 * s); c.quadraticCurveTo(x + 6 * s, y + 2 * s, x, y + 5 * s); c.quadraticCurveTo(x - 6 * s, y + 2 * s, x, y - 9 * s);
  c.fillStyle = '#bfe8ff'; c.fill(); c.strokeStyle = '#2a6aa0'; c.lineWidth = 1.6; c.stroke();
}
function drawVein(c, x, y, s) {
  c.strokeStyle = '#e02a2a'; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.beginPath(); c.arc(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 3 * s, a + 2.2, a + 4.1); c.stroke(); }
}

// ---------------------------------------------------------------- cabeça de frente
function facePath(c, sp, r) {
  const f = sp.face || (BUILDS[sp.build || 'normal'].kid ? 'kid' : BUILDS[sp.build || 'normal'].female ? 'female' : sp.build === 'fat' ? 'round' : 'male');
  const j = sp.jaw || 1;
  c.beginPath();
  c.moveTo(-r * 1.0, -r * .15);
  c.bezierCurveTo(-r * 1.03, -r * 1.28, r * 1.03, -r * 1.28, r * 1.0, -r * .15);
  if (f === 'kid') {
    c.bezierCurveTo(r * 1.04, r * .45, r * .66, r * 1.02, 0, r * 1.04);
    c.bezierCurveTo(-r * .66, r * 1.02, -r * 1.04, r * .45, -r * 1.0, -r * .15);
  } else if (f === 'female') {
    c.bezierCurveTo(r * .98, r * .38, r * .6 * j, r * .9, 0, r * 1.1);
    c.bezierCurveTo(-r * .6 * j, r * .9, -r * .98, r * .38, -r * 1.0, -r * .15);
  } else if (f === 'round') {
    c.bezierCurveTo(r * 1.1, r * .55, r * .8, r * 1.08, 0, r * 1.08);
    c.bezierCurveTo(-r * .8, r * 1.08, -r * 1.1, r * .55, -r * 1.0, -r * .15);
  } else {
    c.lineTo(r * .96, r * .3);
    c.quadraticCurveTo(r * .94, r * .66, r * .74 * j, r * .84);
    c.quadraticCurveTo(r * .44, r * 1.1, 0, r * 1.15);
    c.quadraticCurveTo(-r * .44, r * 1.1, -r * .74 * j, r * .84);
    c.quadraticCurveTo(-r * .94, r * .66, -r * .96, r * .3);
    c.closePath();
  }
}
function drawHeadFront(c, sp, x, y, r, expr, t, o) {
  o = o || {};
  const lw = o.lw || 2.4;
  c.save(); c.translate(x, y);
  const H = HAIR[sp.hair];
  const hc = sp.hairCol || '#151515';
  if (sp.antennae) for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(s * r * .24, -r * .86); c.quadraticCurveTo(s * r * .38, -r * 1.55, s * r * .2, -r * 1.8);
    c.strokeStyle = OUT; c.lineWidth = r * .22 + 2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = sp.skin; c.lineWidth = r * .22; c.stroke();
    dot(c, s * r * .2, -r * 1.84, r * .11, sp.skin, OUT, 1.6);
  }
  if (H && H.bun) dot(c, H.bun[0] * r, H.bun[1] * r, H.bun[2] * r, hc, OUT, lw);
  if (sp.braid) for (let i = 3; i >= 0; i--) ell(c, 0, r * (1.0 + i * .34), r * .2, r * .2, 0, hc, OUT, 1.8);
  if (H) hairShape(c, H.fb, r, hc, H.smooth, lw, true);
  // orelhas
  if (!sp.noEars) for (const s of [-1, 1]) {
    if (sp.pointyEars) { poly(c, [[s * r * .9, -r * .02], [s * r * 1.48, -r * .5], [s * r * .94, r * .44]], sp.skin, OUT, lw); seg(c, [s * r * 1.0, r * .04], [s * r * 1.28, -r * .3], 1.2, shade(sp.skin, -.35)); }
    else { ell(c, s * r * .98, r * .2, r * .16, r * .26, 0, sp.skin, OUT, lw); c.beginPath(); c.arc(s * r * .98, r * .2, r * .08, s > 0 ? -1.2 : 1.9, s > 0 ? 1.3 : 4.4); c.strokeStyle = shade(sp.skin, -.35); c.lineWidth = 1.2; c.stroke(); }
    if (sp.earrings) dot(c, s * r * 1.0, r * .5, r * .09, sp.earrings, OUT, 1.4);
  }
  // rosto
  facePath(c, sp, r); c.fillStyle = sp.skin; c.fill();
  c.save(); facePath(c, sp, r); c.clip();
  // sombra lateral e sob a franja
  c.fillStyle = shade(sp.skin, -.16);
  c.beginPath(); c.moveTo(r * .55, -r * 1.4); c.quadraticCurveTo(r * .78, r * .2, r * .2, r * 1.3); c.lineTo(r * 1.4, r * 1.3); c.lineTo(r * 1.4, -r * 1.4); c.fill();
  if (H && H.ff) { c.save(); c.translate(0, r * .14); polyPath(c, H.ff, r, r, 0, 0, H.smooth); c.fill(); c.restore(); }
  if (sp.headType === 'saibaman') for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * r * .35, -r * 1.2); c.quadraticCurveTo(i * r * .5, -r * .5, i * r * .3, -r * .2); c.strokeStyle = shade(sp.skin, -.35); c.lineWidth = 2; c.stroke(); }
  if (sp.headType === 'freeza1' || sp.headType === 'freeza2') { c.fillStyle = sp.dome || '#9b5bd0'; c.beginPath(); c.ellipse(0, -r * .64, r * 1.2, r * .62, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * .35, -r * .9, r * .3, r * .14, -.4, 0, TAU); c.fill(); }
  if (sp.headType === 'freezaF') { c.fillStyle = sp.dome || '#9b5bd0'; c.beginPath(); c.ellipse(0, -r * .88, r * .64, r * .42, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * .2, -r * 1.0, r * .2, r * .1, -.3, 0, TAU); c.fill(); }
  if (sp.headType === 'cell') for (let i = 0; i < 9; i++) dot(c, Math.cos(i * 2.1) * r * .7, Math.sin(i * 3.3) * r * .5 - r * .3, r * .09, '#1f3d1f');
  if (sp.headType === 'robot') { c.fillStyle = shade(sp.skin, -.2); c.fillRect(-r, r * .45, r * 2, r * .8); for (let i = -2; i <= 2; i++) seg(c, [i * r * .2, r * .55], [i * r * .2, r * .95], 1.5, OUT); }
  if (sp.cheeks) for (const s of [-1, 1]) ell(c, s * r * .56, r * .52, r * .17, r * .11, 0, sp.cheeks);
  if (sp.spots) for (const p of sp.spots) dot(c, p[0] * r, p[1] * r, r * .09, shade(sp.skin, -.4));
  c.restore();
  facePath(c, sp, r); c.strokeStyle = OUT; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
  if (sp.headType === 'freeza1' || sp.headType === 'freeza2') {
    c.beginPath(); c.ellipse(0, -r * .64, r * 1.0, r * .62, 0, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
    const long = sp.headType === 'freeza2';
    for (const s of [-1, 1]) { poly(c, [[s * r * .82, -r * .46], [s * r * (long ? 1.55 : 1.45), -r * (long ? 1.62 : .98)], [s * r * (long ? 1.3 : 1.22), -r * .26]], '#3a3040', OUT, 2.2); }
  }
  if (sp.headType === 'cell') for (const s of [-1, 1]) poly(c, [[s * r * .4, -r * .82], [s * r * .92, -r * 1.72], [s * r * .92, -r * .72]], sp.skin, OUT, 2.2);
  if (sp.headType === 'dog') { ell(c, 0, r * .6, r * .5, r * .38, 0, shade(sp.skin, .2), OUT, 2); ell(c, 0, r * .42, r * .16, r * .11, 0, '#222'); for (const s of [-1, 1]) poly(c, [[s * r * .55, -r * .7], [s * r * 1.05, -r * 1.35], [s * r * .95, -r * .4]], sp.skin, OUT, 2.2); }
  if (sp.dots6) for (let i = 0; i < 6; i++) dot(c, (i % 3 - 1) * r * .22, -r * .64 - Math.floor(i / 3) * r * .2, r * .055, '#6a4b38');
  if (sp.thirdEye) { ell(c, 0, -r * .56, r * .11, r * .2, 0, '#fff', OUT, 1.8); ell(c, 0, -r * .54, r * .06, r * .12, 0, '#111'); }
  drawBrowsFront(c, sp, r, expr);
  drawEyesFront(c, sp, r, expr, t, o);
  if (sp.scars) {
    c.strokeStyle = shade(sp.skin, -.38); c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-r * .3, -r * .44); c.lineTo(-r * .5, r * .46); c.stroke();
    c.beginPath(); c.moveTo(r * .48, r * .4); c.lineTo(r * .7, r * .6); c.moveTo(r * .7, r * .4); c.lineTo(r * .48, r * .62); c.stroke();
  }
  if (!sp.noNose) {
    c.beginPath(); c.moveTo(r * .02, r * .32); c.lineTo(r * .08, r * .5); c.lineTo(-r * .03, r * .52);
    c.strokeStyle = shade(sp.skin, -.45); c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
  }
  if (sp.lipsCol) { c.fillStyle = sp.lipsCol; c.fillRect(-r * .16, r * .7, r * .32, r * .08); }
  drawMouthFront(c, sp, r, expr, o.talk);
  if (sp.beard) { polyPath(c, [[-.76, .46], [-.3, .72], [0, .64], [.3, .72], [.76, .46], [.5, 1.52], [0, 2.12], [-.5, 1.52]], r, r, 0, 0, true); c.fillStyle = sp.beard; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); }
  if (H && H.ff) {
    c.save(); facePath(c, sp, r); c.clip();
    c.beginPath(); c.rect(-r * 1.3, -r * 1.5, r * 2.6, r * .62); c.fillStyle = hc; c.fill();
    c.restore();
  }
  if (H) hairShape(c, H.ff, r, hc, H.smooth, lw, false);
  // acessórios
  if (sp.turban) {
    polyPath(c, [[-1.06, -.44], [-1.06, -1.0], [-.62, -1.56], [0, -1.72], [.62, -1.56], [1.06, -1.0], [1.06, -.44]], r, r, 0, 0, true);
    c.fillStyle = sp.turban; c.fill(); c.strokeStyle = OUT; c.lineWidth = lw; c.stroke();
    c.save(); polyPath(c, [[-1.06, -.44], [-1.06, -1.0], [-.62, -1.56], [0, -1.72], [.62, -1.56], [1.06, -1.0], [1.06, -.44]], r, r, 0, 0, true); c.clip();
    c.fillStyle = shade(sp.turban, -.12); c.beginPath(); c.ellipse(r * .7, -r * .9, r * .6, r * .9, 0, 0, TAU); c.fill();
    c.strokeStyle = shade(sp.turban, -.2); c.lineWidth = 1.4; for (const k of [-.4, .1, .5]) { c.beginPath(); c.arc(0, r * .2, r * 1.2 + k * r * .3, -2.6, -.5); c.stroke(); }
    c.restore();
    c.fillStyle = sp.turbanBand || '#7a3fa0'; c.fillRect(-r * 1.07, -r * .72, r * 2.14, r * .28); c.strokeRect(-r * 1.07, -r * .72, r * 2.14, r * .28);
    if (sp.turbanGem) dot(c, 0, -r * .58, r * .15, sp.turbanGem, OUT, 1.6);
  }
  if (sp.hat === 'chaozu') {
    polyPath(c, [[-1.0, -.56], [-.86, -1.22], [0, -1.46], [.86, -1.22], [1.0, -.56]], r, r, 0, 0, true);
    c.fillStyle = '#f2f2f2'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = '#d23a3a'; c.fillRect(-r * .22, -r * 1.36, r * .44, r * .72); c.strokeRect(-r * .22, -r * 1.36, r * .44, r * .72);
    dot(c, 0, -r * 1.52, r * .17, '#d23a3a', OUT, 1.8);
  }
  if (sp.hat === 'cap') {
    polyPath(c, [[-1.05, -.45], [-.9, -1.16], [0, -1.36], [.9, -1.16], [1.05, -.45]], r, r, 0, 0, true);
    c.fillStyle = sp.hatCol || '#2a4bd0'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
    ell(c, 0, -r * .42, r * 1.12, r * .2, 0, shade(sp.hatCol || '#2a4bd0', -.2), OUT, 2);
  }
  if (sp.hat === 'rr') {
    polyPath(c, [[-1.0, -.5], [-.96, -1.3], [0, -1.46], [.96, -1.3], [1.0, -.5]], r, r, 0, 0, false);
    c.fillStyle = '#e9e2cf'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = '#c51d1d'; c.font = `bold ${r * .5}px ${FONT_D}`; c.textAlign = 'center'; c.fillText('RR', 0, -r * .75);
  }
  if (sp.hat === 'bandana') {
    polyPath(c, [[-1.06, -.34], [-1.0, -1.06], [0, -1.34], [1.0, -1.06], [1.06, -.34]], r, r, 0, 0, true);
    c.fillStyle = sp.hatCol || '#c5442e'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
    for (let i = 0; i < 4; i++) dot(c, -r * .6 + i * r * .4, -r * .8, r * .07, '#fff');
  }
  if (sp.horns) for (const s of [-1, 1]) poly(c, [[s * r * .55, -r * .8], [s * r * .98, -r * 1.58], [s * r * .9, -r * .62]], sp.horns, OUT, 2);
  if (sp.spikesHead) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .45; poly(c, [[Math.cos(a - .15) * r * .9, Math.sin(a - .15) * r * .95], [Math.cos(a) * r * 1.48, Math.sin(a) * r * 1.52], [Math.cos(a + .15) * r * .9, Math.sin(a + .15) * r * .95]], sp.spikesHead, OUT, 2); }
  if (sp.tiara) { c.fillStyle = sp.tiara; c.fillRect(-r * .72, -r * .8, r * 1.44, r * .14); dot(c, 0, -r * .73, r * .12, '#3fb8ff', OUT, 1.5); }
  if (sp.scouter) {
    poly(c, [[-r * .98, -r * .08], [-r * .16, -r * .08], [-r * .16, r * .36], [-r * .98, r * .36]], 'rgba(60,255,120,.42)', OUT, 2);
    seg(c, [-r * .9, 0], [-r * .3, r * .3], 1.4, 'rgba(255,255,255,.6)');
    dot(c, -r * 1.04, r * .16, r * .19, '#e0e0e0', OUT, 1.8);
  }
  if (sp.brainDome) ell(c, 0, -r * .84, r * .56, r * .4, 0, 'rgba(200,230,255,.6)', OUT, 2);
  if (expr === 'angry' && !sp.noVein) drawVein(c, r * .62, -r * .8, r / 22);
  if (expr === 'sweat' || o.sweat) drawSweat(c, r * 1.06, -r * .55, r / 18);
  if (expr === 'cry') for (const s of [-1, 1]) { c.fillStyle = 'rgba(140,210,255,.85)'; c.fillRect(s * r * .4 - r * .06, r * .34, r * .12, r * .86); }
  if (o.blush || expr === 'blush') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) seg(c, [s * r * .42 + i * r * .1 - r * .1, r * .5], [s * r * .42 + i * r * .1 - r * .16, r * .6], 1.6, '#e5546a');
  c.restore();
}

// ---------------------------------------------------------------- cabeça de perfil
function profilePath(c, sp, r) {
  const kid = BUILDS[sp.build || 'normal'].kid, fem = BUILDS[sp.build || 'normal'].female;
  c.beginPath();
  c.moveTo(-r * .52, r * .9);
  c.quadraticCurveTo(-r * .92, r * .55, -r * 1.0, -r * .1);
  c.bezierCurveTo(-r * 1.04, -r * .95, r * .2, -r * 1.42, r * .84, -r * .5);
  c.quadraticCurveTo(r * .98, -r * .2, r * .94, r * .06);
  if (sp.noNose) c.quadraticCurveTo(r * 1.0, r * .3, r * .92, r * .5);
  else if (kid) { c.quadraticCurveTo(r * 1.02, r * .24, r * 1.04, r * .34); c.lineTo(r * .94, r * .42); }
  else { c.lineTo(r * (fem ? 1.06 : 1.12), r * .38); c.lineTo(r * .94, r * .46); }
  c.quadraticCurveTo(r * .98, r * .6, r * .92, r * .7);
  c.quadraticCurveTo(r * .96, r * .8, r * .86, r * .88);
  if (kid) c.quadraticCurveTo(r * .7, r * 1.08, r * .25, r * 1.0);
  else c.quadraticCurveTo(r * .78, r * 1.1, r * .4, r * 1.06);
  c.quadraticCurveTo(-r * .05, r * .98, -r * .2, r * .74);
  c.lineTo(-r * .3, r * .9);
  c.closePath();
}
function drawHeadSide(c, sp, x, y, r, ang, expr, o) {
  o = o || {};
  const lw = o.lw || 2.4;
  c.save(); c.translate(x, y); c.rotate(ang);
  const H = HAIR[sp.hair];
  const hc = sp.hairCol || '#151515';
  if (H && H.bun) dot(c, -.2 * r, -1.36 * r, .42 * r, hc, OUT, lw);
  if (sp.braid) for (let i = 3; i >= 0; i--) ell(c, -r * (.92 + i * .1), r * (.5 + i * .32), r * .2, r * .2, 0, hc, OUT, 1.8);
  if (sp.antennae) { c.beginPath(); c.moveTo(r * .36, -r * .86); c.quadraticCurveTo(r * .52, -r * 1.52, r * .22, -r * 1.82); c.strokeStyle = OUT; c.lineWidth = r * .22 + 2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = sp.skin; c.lineWidth = r * .22; c.stroke(); dot(c, r * .22, -r * 1.85, r * .1, sp.skin, OUT, 1.6); }
  const hairAfter = !!H;
  if (sp.headType === 'freeza2') poly(c, [[-.2 * r, -.6 * r], [-1.22 * r, -1.72 * r], [-.7 * r, -.3 * r]], '#3a3040', OUT, 2);
  if (sp.headType === 'cell') poly(c, [[-.1 * r, -.8 * r], [-1.3 * r, -1.52 * r], [-.7 * r, -.5 * r]], sp.skin, OUT, 2);
  profilePath(c, sp, r); c.fillStyle = sp.skin; c.fill();
  c.save(); profilePath(c, sp, r); c.clip();
  c.fillStyle = shade(sp.skin, -.16); c.beginPath(); c.moveTo(-r * 1.2, -r * 1.4); c.lineTo(-r * .1, -r * 1.4); c.quadraticCurveTo(-r * .45, r * .2, r * .1, r * 1.2); c.lineTo(-r * 1.2, r * 1.2); c.fill();
  if (sp.headType === 'freeza1' || sp.headType === 'freeza2' || sp.headType === 'freezaF') { c.fillStyle = sp.dome || '#9b5bd0'; c.beginPath(); c.ellipse(-r * .2, -r * .72, r * 1.02, r * (sp.headType === 'freezaF' ? .46 : .64), -.2, 0, TAU); c.fill(); }
  if (sp.headType === 'saibaman') for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * r * .45, -r * 1.1); c.quadraticCurveTo(i * r * .55, -r * .5, i * r * .35, -r * .2); c.strokeStyle = shade(sp.skin, -.35); c.lineWidth = 2; c.stroke(); }
  if (sp.headType === 'robot') { c.fillStyle = '#ff2b2b'; c.fillRect(r * .2, -r * .15, r * .9, r * .25); }
  if (sp.spots) for (const p of sp.spots) dot(c, p[0] * r * .8 - r * .1, p[1] * r, r * .09, shade(sp.skin, -.4));
  if (sp.cheeks) ell(c, r * .5, r * .48, r * .16, r * .1, 0, sp.cheeks);
  c.restore();
  profilePath(c, sp, r); c.strokeStyle = OUT; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
  if (sp.headType === 'freeza1') poly(c, [[-.1 * r, -.56 * r], [-.22 * r, -1.38 * r], [.26 * r, -.52 * r]], '#3a3040', OUT, 2);
  if (sp.headType === 'dog') { ell(c, r * .86, r * .46, r * .42, r * .3, 0, shade(sp.skin, .2), OUT, 2); dot(c, r * 1.24, r * .36, r * .1, '#222'); poly(c, [[-.1 * r, -.7 * r], [-.5 * r, -1.4 * r], [-.5 * r, -.45 * r]], sp.skin, OUT, 2); }
  if (hairAfter) hairShape(c, H.sb, r, hc, H.smooth, lw, true);
  // orelha
  if (!sp.noEars) {
    if (sp.pointyEars) poly(c, [[-r * .22, -r * .05], [-r * .92, -r * .58], [-r * .18, r * .42]], sp.skin, OUT, 2);
    else { ell(c, -r * .2, r * .24, r * .14, r * .22, 0, sp.skin, OUT, 1.8); c.beginPath(); c.arc(-r * .18, r * .24, r * .07, -1.2, 1.4); c.strokeStyle = shade(sp.skin, -.35); c.lineWidth = 1.2; c.stroke(); }
    if (sp.earrings) dot(c, -r * .2, r * .52, r * .08, sp.earrings, OUT, 1.4);
  }
  // olho
  const es = sp.eyes || 'normal';
  const ex = r * .6, ey = r * .14;
  if (es === 'shades') { poly(c, [[r * .32, -r * .1], [r * 1.0, -r * .1], [r * .92, r * .24], [r * .4, r * .24]], '#121218', OUT, 1.8); seg(c, [r * .32, -r * .04], [-r * .3, r * .06], 2, '#121218'); }
  else if (es === 'saiba') ell(c, ex, ey, r * .22, r * .17, .3, '#e8222a', OUT, 1.8);
  else if (es === 'robot') { }
  else if (expr === 'hurt' || expr === 'happy' || expr === 'sleep' || o.blink) {
    c.beginPath();
    if (expr === 'happy') c.arc(ex, ey + r * .1, r * .14, Math.PI * 1.1, Math.PI * 1.9);
    else if (expr === 'hurt') { c.moveTo(ex - r * .15, ey - r * .12); c.lineTo(ex + r * .1, ey); c.lineTo(ex - r * .15, ey + r * .12); }
    else { c.moveTo(ex - r * .16, ey + r * .05); c.lineTo(ex + r * .14, ey + r * .05); }
    c.strokeStyle = OUT; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
  } else {
    const h = es === 'narrow' || es === 'piccolo' ? r * .17 : es === 'kid' || es === 'female' ? r * .3 : r * .25;
    let top = -h;
    if (expr === 'angry' || expr === 'determined' || sp.fierce) top = -h * .55;
    if (expr === 'shock') top = -h * 1.25;
    c.beginPath(); c.moveTo(ex - r * .14, ey + top * .85); c.lineTo(ex + r * .2, ey + top); c.lineTo(ex + r * .16, ey + h * .85); c.lineTo(ex - r * .1, ey + h * .7); c.closePath();
    c.fillStyle = sp.sclera || '#fff'; c.fill();
    c.save(); c.clip();
    if (expr === 'shock' || es === 'piccolo') dot(c, ex + r * .08, ey + h * .1, r * .05, sp.iris || '#111');
    else { ell(c, ex + r * .1, ey + h * .15, r * .09, h * .85, 0, sp.iris || '#1a1a2a'); if (sp.irisCol) ell(c, ex + r * .1, ey + h * .25, r * .06, h * .55, 0, sp.irisCol); dot(c, ex + r * .12, ey - h * .25, r * .04, '#fff'); }
    c.restore();
    seg(c, [ex - r * .14, ey + top * .85], [ex + r * .22, ey + top - r * .02], es === 'female' ? 3.2 : 2.8, OUT);
  }
  if (!sp.noBrows) {
    let bi = -r * .14, bo = -r * .2;
    if (expr === 'angry' || expr === 'determined' || sp.fierce) { bi = -r * .2; bo = -r * .04; }
    if (expr === 'sad' || expr === 'sweat') { bi = -r * .3; bo = -r * .14; }
    if (expr === 'shock') { bi = -r * .38; bo = -r * .36; }
    const th = (sp.thickBrows ? 1.5 : 1) * r * .11;
    poly(c, [[ex - r * .22, bi], [ex + r * .3, bo - th * .3], [ex + r * .3, bo + th * .5], [ex - r * .2, bi + th]], sp.brow || OUT, null);
  }
  if (sp.thirdEye) ell(c, r * .74, -r * .56, r * .05, r * .14, 0, '#fff', OUT, 1.6);
  if (sp.dots6) for (let i = 0; i < 3; i++) dot(c, r * (.3 + i * .16), -r * .64 - i * r * .05, r * .05, '#6a4b38');
  if (sp.scars) { c.strokeStyle = shade(sp.skin, -.38); c.lineWidth = 1.6; c.beginPath(); c.moveTo(r * .46, -r * .38); c.lineTo(r * .66, r * .44); c.stroke(); }
  const mo = o.mouth || (expr === 'shock' ? 'open' : expr === 'angry' ? 'grit' : expr === 'happy' ? 'smile' : null);
  if (sp.beak) poly(c, [[r * .82, r * .26], [r * 1.28, r * .52], [r * .8, r * .62]], '#e9a23b', OUT, 1.8);
  else if (mo === 'open' || mo === 'shout') { poly(c, [[r * .7, r * .6], [r * .95, r * .58], [r * .9, r * .86], [r * .7, r * .8]], '#6a1820', OUT, 1.8); }
  else if (mo === 'grit') { c.fillStyle = '#fff'; c.fillRect(r * .66, r * .6, r * .28, r * .14); c.strokeStyle = OUT; c.lineWidth = 1.6; c.strokeRect(r * .66, r * .6, r * .28, r * .14); }
  else if (mo === 'smile') { c.beginPath(); c.moveTo(r * .6, r * .62); c.quadraticCurveTo(r * .78, r * .82, r * .94, r * .62); c.closePath(); c.fillStyle = '#6a1820'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.8; c.stroke(); }
  else seg(c, [r * .66, r * .68], [r * .9, r * .66], 2, OUT);
  if (sp.mustache) poly(c, [[r * .5, r * .5], [r * 1.0, r * .5], [r * .94, r * .64], [r * .46, r * .66]], sp.mustache, OUT, 1.6);
  if (sp.beard) { polyPath(c, [[.1, .62], [.9, .6], [.62, 1.4], [.2, 1.92], [-.1, 1.22]], r, r, 0, 0, true); c.fillStyle = sp.beard; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); }
  if (H) hairShape(c, H.sf, r, hc, H.smooth, lw, false);
  if (sp.turban) {
    polyPath(c, [[-1.06, -.3], [-1.12, -1.0], [-.5, -1.58], [.2, -1.68], [.82, -1.32], [1.02, -.56], [.6, -.46]], r, r, 0, 0, true);
    c.fillStyle = sp.turban; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
    poly(c, [[-1.06 * r, -.64 * r], [1.0 * r, -.72 * r], [.97 * r, -.48 * r], [-1.06 * r, -.38 * r]], sp.turbanBand || '#7a3fa0', OUT, 2);
  }
  if (sp.hat === 'chaozu') { polyPath(c, [[-1.0, -.4], [-.8, -1.2], [.1, -1.46], [.9, -1.0], [.96, -.56]], r, r, 0, 0, true); c.fillStyle = '#f2f2f2'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); dot(c, 0, -r * 1.52, r * .17, '#d23a3a', OUT, 1.6); }
  if (sp.hat === 'cap') { polyPath(c, [[-1.0, -.35], [-.86, -1.16], [.2, -1.36], [.96, -.92], [1.0, -.5]], r, r, 0, 0, true); c.fillStyle = sp.hatCol || '#2a4bd0'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); poly(c, [[.6 * r, -.55 * r], [1.52 * r, -.45 * r], [1.42 * r, -.3 * r], [.6 * r, -.38 * r]], shade(sp.hatCol || '#2a4bd0', -.2), OUT, 1.8); }
  if (sp.hat === 'rr') { polyPath(c, [[-1.0, -.45], [-.96, -1.3], [.2, -1.46], [.96, -1.2], [1.0, -.5]], r, r, 0, 0, false); c.fillStyle = '#e9e2cf'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); }
  if (sp.hat === 'bandana') { polyPath(c, [[-1.06, -.3], [-.96, -1.06], [.1, -1.32], [.96, -.96], [1.0, -.4]], r, r, 0, 0, true); c.fillStyle = sp.hatCol || '#c5442e'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); poly(c, [[-1.0 * r, -.5 * r], [-1.62 * r, -.1 * r], [-1.42 * r, .2 * r], [-.9 * r, -.2 * r]], sp.hatCol || '#c5442e', OUT, 1.8); }
  if (sp.horns) poly(c, [[.1 * r, -.76 * r], [.22 * r, -1.58 * r], [.46 * r, -.7 * r]], sp.horns, OUT, 2);
  if (sp.spikesHead) for (let i = 0; i < 4; i++) { const a = -Math.PI * .85 + i * .5; poly(c, [[Math.cos(a - .15) * r * .9, Math.sin(a - .15) * r * .95], [Math.cos(a) * r * 1.48, Math.sin(a) * r * 1.52], [Math.cos(a + .15) * r * .9, Math.sin(a + .15) * r * .95]], sp.spikesHead, OUT, 2); }
  if (sp.tiara) { c.fillStyle = sp.tiara; c.fillRect(r * .1, -r * .76, r * .76, r * .12); }
  if (sp.scouter) { poly(c, [[r * .36, -r * .14], [r * 1.14, -r * .14], [r * 1.14, r * .22], [r * .36, r * .22]], 'rgba(60,255,120,.45)', OUT, 1.8); dot(c, -r * .12, r * .16, r * .2, '#e0e0e0', OUT, 1.6); seg(c, [-r * .12, r * .16], [r * .36, r * .04], 2.4, '#e0e0e0'); }
  if (expr === 'sweat' || o.sweat) drawSweat(c, -r * .7, -r * .7, r / 18);
  if (expr === 'angry' && !sp.noVein) drawVein(c, r * .1, -r * .86, r / 22);
  c.restore();
}
function drawHeadBack(c, sp, x, y, r, o) {
  o = o || {}; const lw = o.lw || 2.4;
  c.save(); c.translate(x, y);
  const H = HAIR[sp.hair]; const hc = sp.hairCol || '#151515';
  if (sp.antennae) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * .24, -r * .86); c.quadraticCurveTo(s * r * .38, -r * 1.55, s * r * .2, -r * 1.8); c.strokeStyle = OUT; c.lineWidth = r * .22 + 2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = sp.skin; c.lineWidth = r * .22; c.stroke(); }
  if (!sp.noEars) for (const s of [-1, 1]) {
    if (sp.pointyEars) poly(c, [[s * r * .9, -r * .02], [s * r * 1.48, -r * .5], [s * r * .94, r * .44]], sp.skin, OUT, lw);
    else ell(c, s * r * .98, r * .2, r * .16, r * .26, 0, sp.skin, OUT, lw);
  }
  facePath(c, sp, r); fillStroke(c, shade(sp.skin, -.08), lw);
  if (H) {
    hairShape(c, H.fb, r, hc, H.smooth, lw, true);
    c.beginPath(); c.ellipse(0, -r * .25, r * 1.04, r * 1.06, 0, 0, TAU); c.fillStyle = hc; c.fill(); c.strokeStyle = OUT; c.lineWidth = lw; c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, -r * .25, r * 1.04, r * 1.06, 0, 0, TAU); c.clip(); c.strokeStyle = rgba(hc === '#111' || hc === '#151515' || hc === '#1b1624' ? '#6a7aa8' : '#ffffff', .35); c.lineWidth = r * .14; for (const a of [-.5, 0, .5]) { c.beginPath(); c.moveTo(a * r, -r * 1.2); c.quadraticCurveTo(a * r * 1.4, -r * .3, a * r * 1.1, r * .6); c.stroke(); } c.restore();
    if (H.bun) dot(c, H.bun[0] * r, H.bun[1] * r, H.bun[2] * r, hc, OUT, lw);
  } else if (sp.headType === 'freeza1' || sp.headType === 'freeza2' || sp.headType === 'freezaF') { c.save(); facePath(c, sp, r); c.clip(); c.fillStyle = sp.dome || '#9b5bd0'; c.beginPath(); c.ellipse(0, -r * .5, r * 1.2, r * .8, 0, 0, TAU); c.fill(); c.restore(); }
  if (sp.turban) { polyPath(c, [[-1.06, -.44], [-1.06, -1.0], [-.62, -1.56], [0, -1.72], [.62, -1.56], [1.06, -1.0], [1.06, -.44]], r, r, 0, 0, true); c.fillStyle = sp.turban; c.fill(); c.strokeStyle = OUT; c.lineWidth = lw; c.stroke(); c.fillStyle = sp.turbanBand || '#7a3fa0'; c.fillRect(-r * 1.07, -r * .72, r * 2.14, r * .28); }
  if (sp.braid) for (let i = 0; i < 4; i++) ell(c, 0, r * (1.0 + i * .34), r * .2, r * .2, 0, hc, OUT, 1.8);
  c.restore();
}

// ---------------------------------------------------------------- utilidades de roupa
function legCols(sp) {
  const pants = sp.pants || (sp.armor ? (sp.suit || sp.top) : sp.top) || sp.skin;
  const baggy = sp.pantsStyle === 'gi' || (sp.pantsStyle == null && sp.topStyle === 'gi');
  return { pants: sp.legSkin ? sp.skin : pants, baggy };
}
function armCols(sp) {
  const sl = sp.sleeves || (sp.topStyle === 'gi' ? 'short' : 'none');
  const armC = sl === 'long' ? (sp.suit || sp.top || sp.skin) : sp.skin;
  return { sl, armC };
}
function drawSymbol(c, x, y, rad, txtS, col) {
  dot(c, x, y, rad, '#f8f4ea', OUT, 1.4);
  c.fillStyle = col || '#1a1a1a'; c.font = `bold ${rad * 1.35}px "Noto Sans JP","Yu Gothic","MS Gothic","Hiragino Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(txtS, x, y + rad * .05); c.textBaseline = 'alphabetic';
}
function drawHandSide(c, sp, B, Hn, ang, open, col, lw) {
  const hr = B.hand * (sp.handMul || 1);
  c.save(); c.translate(Hn[0], Hn[1]); c.rotate(-ang);
  // eixo y = direção do antebraço
  if (open === 1) {
    poly(c, [[-hr * .9, -hr * .4], [hr * .9, -hr * .4], [hr * .95, hr * 1.4], [hr * .3, hr * 1.9], [-hr * .5, hr * 1.7], [-hr * .95, hr * .9]], col, OUT, lw);
    for (const fx2 of [-.4, .1, .55]) seg(c, [hr * fx2, hr * .9], [hr * fx2, hr * 1.6], 1, shade(col, -.35));
  } else if (open === 2) {
    poly(c, [[-hr, -hr * .3], [hr, -hr * .3], [hr * 1.05, hr * .9], [-hr * 1.05, hr * .95]], col, OUT, lw);
    capPath(c, [hr * .3, hr * .8], [hr * .3, hr * 2.2], hr * .55, hr * .5); fillStroke(c, col, lw * .8);
    capPath(c, [-hr * .25, hr * .8], [-hr * .25, hr * 2.0], hr * .55, hr * .5); fillStroke(c, col, lw * .8);
  } else {
    c.beginPath(); c.roundRect ? c.roundRect(-hr * 1.05, -hr * .55, hr * 2.1, hr * 1.9, hr * .6) : c.rect(-hr * 1.05, -hr * .55, hr * 2.1, hr * 1.9);
    fillStroke(c, col, lw);
    c.strokeStyle = shade(col, -.38); c.lineWidth = 1;
    for (const fy of [.25, .75]) { c.beginPath(); c.moveTo(-hr * .8, hr * fy); c.lineTo(hr * .8, hr * fy); c.stroke(); }
  }
  c.restore();
}
function drawFootSide(c, sp, B, A, ang, col, lw, bootStyle) {
  const fl = B.foot;
  // versão simples e robusta
  const d = [Math.cos(ang), -Math.sin(ang)];
  const toe = [A[0] + d[0] * fl * .82, A[1] + d[1] * fl * .82];
  const heel = [A[0] - d[0] * fl * .2, A[1] - d[1] * fl * .2];
  const down = [Math.sin(ang), Math.cos(ang)];
  const p1 = V(heel, down, fl * .32), p2 = V(toe, down, fl * .3), p3 = V(toe, down, -fl * .02), p4 = V(A, down, -fl * .12);
  c.beginPath(); c.moveTo(heel[0], heel[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]);
  c.quadraticCurveTo(toe[0] + d[0] * fl * .12, toe[1] + d[1] * fl * .12, p3[0], p3[1]); c.lineTo(p4[0], p4[1]); c.closePath();
  fillStroke(c, col, lw);
  c.save(); c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.strokeStyle = shade(col, -.45); c.lineWidth = fl * .12; c.stroke(); c.restore();
  if (bootStyle === 'saiyan' && sp.bootTip) { const tp = V(toe, down, fl * .12); dot(c, tp[0], tp[1], fl * .2, sp.bootTip, OUT, 1.2); }
}

// ---------------------------------------------------------------- corpo de perfil
function drawFighter(c, sp, P, x, y, sc, f, o) {
  o = o || {};
  if (!o.noArt && artFighter(c, sp, P, x, y, sc, f, o)) return;
  if (sp.drawSide) { sp.drawSide(c, P, x, y, sc, f, o); return; }
  if (o.view === 'front') { drawFront(c, sp, x, y, sc, o); return; }
  if (o.view === 'back') { drawBack(c, sp, x, y, sc, o); return; }
  const B = BUILDS[sp.build || 'normal'];
  const r = B.r * (sp.headMul || 1);
  const lw = sc < .75 ? 1.2 / sc : 2.1;
  const noShade = sc < .6;
  c.save(); c.translate(x, y); c.scale(sc * f, sc);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  const legPts = (h, k) => { const K = [Math.sin(h) * B.th, Math.cos(h) * B.th]; return [K, [K[0] + Math.sin(h + k) * B.sh, K[1] + Math.cos(h + k) * B.sh]]; };
  const [KF, FF] = legPts(P.hF, P.kF), [KB, FB] = legPts(P.hB, P.kB);
  const hipY = P.rot ? -(P.lieH || 8) : -Math.max(KF[1] + B.knW * .4, FF[1] + 4, KB[1] + B.knW * .4, FB[1] + 4) + (P.bob || 0);
  c.translate(0, hipY);
  if (P.rot) c.rotate(P.rot);
  const lean = P.lean, hd = P.head;
  const u = [Math.sin(lean), -Math.cos(lean)], n = [Math.cos(lean), Math.sin(lean)];
  const T = B.T;
  const PT = (a, o2) => [u[0] * a + n[0] * o2, u[1] * a + n[1] * o2];
  const S = PT(T - 3, 0);
  const skin = sp.skin;
  const { pants, baggy } = legCols(sp);
  const { sl, armC } = armCols(sp);
  const topC = sp.top || skin;
  const t = o.t || 0;

  // capa (atrás)
  if (sp.cape) {
    const sw = Math.sin(t * 2.6) * 4;
    const legL = B.th + B.sh;
    const p0 = PT(T + 1, -B.chest * .45), p1 = PT(T + 2, B.chest * .2);
    poly(c, [p0, p1, [B.chest * .2 - 4 + sw * .3, legL * .9], [-B.chest * .9 - 16 + sw * 1.4, legL * .86], [-B.chest * .7 - 6 + sw, legL * .4]], shade(sp.cape, -.1), OUT, lw);
    c.save(); c.globalAlpha *= .5; seg(c, PT(T * .6, -B.chest * .5), [-B.chest * .8 - 8 + sw, legL * .8], 1.4, shade(sp.cape, -.3)); c.restore();
  }
  if (sp.wings) poly(c, [PT(T - 4, -B.chest * .4), PT(T + 18, -B.chest * 2.2), PT(T - 20, -B.chest * 2.6), PT(T - 10, -B.chest * .6)], sp.wings, OUT, lw);
  if (sp.tailOut) {
    const tw = sp.tailW || 6;
    const base = PT(T * .08, -B.hipW * .8);
    const sway = Math.sin(t * 2) * 6;
    const p1 = [base[0] - 18, base[1] + 14 + sway], p2 = [base[0] - 38, base[1] - 6 + sway * .5];
    shadeLimb(c, base, p1, p2, tw * 1.3, tw, tw * .7, sp.tailOut, lw, noShade);
  }

  // perna e braço de trás
  const legDraw = (K, F, h, k, back) => {
    const col = back ? shade(pants, -.12) : pants;
    const hipP = [back ? -1.5 : 1.5, 0];
    const shinAng = h + k;
    if (baggy) shadeLimb(c, hipP, K, F, B.thW * 1.42, B.knW * 1.55, B.akW * 2.1, col, lw, noShade);
    else shadeLimb(c, hipP, K, F, B.thW, B.knW, B.akW, sp.legSkin ? (back ? shade(skin, -.12) : skin) : col, lw, noShade);
    const bootStyle = sp.bootStyle || (sp.boots ? (sp.armor ? 'saiyan' : 'gi') : 'shoe');
    const footC = sp.boots ? (back ? shade(sp.boots, -.12) : sp.boots) : sp.shoes ? (back ? shade(sp.shoes, -.12) : sp.shoes) : (back ? shade(skin, -.12) : skin);
    if (sp.boots) {
      const top = lp(K, F, bootStyle === 'saiyan' ? .3 : .45);
      shadeCap(c, top, F, B.akW * (bootStyle === 'saiyan' ? 1.85 : 1.95), B.akW * 1.55, footC, lw, noShade);
      if (bootStyle === 'gi') { const bnd = lp(K, F, .5); const nn = nrm(K, F); seg(c, V(bnd, nn, B.akW * 1.05), V(bnd, nn, -B.akW * 1.05), 2.4, sp.bootBand || '#d8302a'); }
      if (bootStyle === 'saiyan') { const bnd = lp(K, F, .32); const nn = nrm(K, F); seg(c, V(bnd, nn, B.akW * 1.0), V(bnd, nn, -B.akW * 1.0), 2.2, sp.bootTip || '#e2b23c'); }
    }
    drawFootSide(c, sp, B, F, shinAng, footC, lw, bootStyle);
  };
  const armDraw = (Sh, a, e, open, back) => {
    const E = [Sh[0] + Math.sin(a) * B.ua, Sh[1] + Math.cos(a) * B.ua];
    const Hn = [E[0] + Math.sin(a + e) * B.fa, E[1] + Math.cos(a + e) * B.fa];
    const dk = c2 => back ? shade(c2, -.14) : c2;
    shadeLimb(c, Sh, E, Hn, B.uaW, B.elW, B.wrW, dk(armC), lw, noShade);
    if (sl === 'long' && !sp.gloves) { }
    if (sp.muscleSpots && sl !== 'long') { const m1 = lp(Sh, E, .5), m2 = lp(E, Hn, .45); ell(c, m1[0], m1[1], B.uaW * .3, B.uaW * .5, -a, dk(sp.muscleSpots)); ell(c, m2[0], m2[1], B.faW * .28, B.faW * .5, -(a + e), dk(sp.muscleSpots)); }
    if (sl === 'short' && sp.topStyle === 'gi') { shadeCap(c, Sh, lp(Sh, E, .5), B.uaW * 1.5, B.uaW * 1.65, dk(topC), lw, noShade); }
    else if (sl === 'short') shadeCap(c, Sh, lp(Sh, E, .45), B.uaW * 1.25, B.uaW * 1.25, dk(topC), lw, noShade);
    if (sp.underSleeve) shadeCap(c, Sh, lp(Sh, E, .3), B.uaW * 1.2, B.uaW * 1.2, dk(sp.underSleeve), lw, noShade);
    if (sp.wrist) shadeCap(c, lp(E, Hn, .62), lp(E, Hn, .95), B.wrW * 1.75, B.wrW * 1.7, dk(sp.wrist), lw, noShade);
    if (sp.gloves) { shadeCap(c, lp(E, Hn, .5), Hn, B.faW * 1.25, B.wrW * 1.45, dk(sp.gloves), lw, noShade); }
    drawHandSide(c, sp, B, Hn, a + e, open, dk(sp.gloves || (sl === 'long' && sp.handSuit ? armC : skin)), lw);
    return Hn;
  };
  const shB = PT(T - 3, -2), shF = PT(T - 3, 2);
  if (!sp.oneArm && !o.noBackArm) armDraw(shB, P.sB, P.eB, P.openB, true);
  if (!sp.robe) legDraw(KB, FB, P.hB, P.kB, true);

  // tronco
  const ch = B.chest, wa = B.waist * (B.belly ? 1.25 : 1), hw = B.hipW;
  const fem = B.female;
  const torsoPts = [
    PT(-3, -hw * .82), PT(T * .3, -wa * .82), PT(T * .62, -ch * .42), PT(T * .9, -ch * .46), PT(T + 1, -ch * .3), PT(T + 3, -B.neckW * .7),
    PT(T + 3, B.neckW * .9), PT(T * .93, ch * .42), PT(T * .74, ch * (fem ? .66 : .58)), PT(T * .56, ch * (fem ? .4 : .46)), PT(T * .32, wa * (B.belly ? 1.25 : .92)), PT(-3, hw * .86),
  ];
  const torsoPath = () => smoothPath(c, torsoPts, true);
  const torsoBase = sp.armor ? (sp.suit || topC) : sp.robe ? sp.robe : (sp.topStyle === 'none' || !sp.top ? skin : pants);
  if (sp.robe) {
    const legL = B.th + B.sh;
    poly(c, [PT(T, -ch * .5), PT(T, ch * .45), [ch * .7 + 4, legL + 2], [-ch * .8 - 4, legL + 2]], sp.robe, OUT, lw);
    if (sp.robe2) poly(c, [PT(T, -2), PT(T, ch * .38), [ch * .4 + 2, legL - 2], [-2, legL - 2]], sp.robe2, OUT, lw);
  }
  torsoPath(); c.fillStyle = torsoBase; c.fill();
  c.save(); torsoPath(); c.clip();
  // parte de cima (camisa/gi) acima da faixa
  const beltA = T * .14;
  if (sp.top && sp.topStyle !== 'none' && !sp.armor) { c.fillStyle = topC; c.beginPath(); const q = [PT(beltA, -60), PT(T + 10, -60), PT(T + 10, 60), PT(beltA, 60)]; poly(c, q, topC); }
  if (sp.armor) {
    c.fillStyle = sp.armor; poly(c, [PT(T * .3, -60), PT(T + 10, -60), PT(T + 10, 60), PT(T * .3, 60)], sp.armor);
    for (const a of [.36, .44]) seg(c, PT(T * a, -ch), PT(T * a, ch), 1.4, shade(sp.armor, -.25));
  }
  if (sp.topStyle === 'gi' && sp.top2) {
    poly(c, [PT(T + 4, B.neckW * .9), PT(T + 4, -1), PT(T * .62, ch * .5), PT(T * .8, ch * .55)], sp.top2);
    seg(c, PT(T + 3, B.neckW * 1.1), PT(T * .25, wa * .9), 1.3, shade(topC, -.35));
  }
  if (sp.topStyle === 'tank' && sp.top) { }
  // sombra das costas
  c.fillStyle = 'rgba(30,10,40,.2)'; poly(c, [PT(-6, -60), PT(T + 8, -60), PT(T + 8, -ch * .08), PT(T * .5, -wa * .15), PT(-6, -hw * .1)], 'rgba(30,10,40,.2)');
  if (!sp.top && !sp.armor && !sp.robe) { c.beginPath(); c.moveTo(...PT(T * .74, ch * .5)); c.quadraticCurveTo(...PT(T * .62, ch * .3), ...PT(T * .66, ch * .05)); c.strokeStyle = shade(skin, -.35); c.lineWidth = 1.2; c.stroke(); }
  c.restore();
  torsoPath(); c.lineWidth = lw; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
  // faixa
  if (sp.belt) {
    const b1 = PT(beltA - 3, -hw * .9), b2 = PT(beltA - 3, hw * .95), b3 = PT(beltA + 4, wa * 1.0), b4 = PT(beltA + 4, -wa * .9);
    poly(c, [b1, b2, b3, b4], sp.belt, OUT, lw * .9);
    if ((sp.beltStyle || 'sash') === 'sash') {
      const kn = PT(beltA, hw * .9);
      const sway = Math.sin(t * 3) * 2;
      shadeCap(c, kn, [kn[0] + 3 + sway, kn[1] + 13], 3.5, 2.6, sp.belt, lw * .8, noShade);
      shadeCap(c, kn, [kn[0] - 1 + sway, kn[1] + 15], 3.5, 2.6, shade(sp.belt, -.1), lw * .8, noShade);
      ell(c, kn[0], kn[1], 3.2, 2.6, lean, sp.belt, OUT, lw * .8);
    }
  }
  if (sp.tail && !sp.tailOut) { const b1 = PT(beltA + 6, -hw * .95), b2 = PT(beltA + 6, wa * 1.02); seg(c, b1, b2, 4.5, OUT); seg(c, b1, b2, 3, sp.tail); }
  if (sp.skirt) poly(c, [PT(-2, -hw * 1.05), PT(-2, hw * 1.05), [hw * 1.4, B.th * .9], [-hw * 1.5, B.th * .9]], sp.skirt, OUT, lw);
  if (sp.shell) { ell(c, ...PT(T * .55, -ch * .85), 11, 18, lean, '#3c8a3c', OUT, lw); }
  // pescoço e perna da frente
  const N = V(S, [Math.sin(lean + hd * .5), -Math.cos(lean + hd * .5)], B.neck + 2);
  shadeCap(c, PT(T - 2, 0), N, B.neckW * 1.9, B.neckW * 1.7, sp.neckCol || skin, lw, noShade);
  if (sp.topStyle === 'gi' || sp.topStyle === 'shirt') { const cl = PT(T + 2, 0); ell(c, cl[0], cl[1], B.neckW * 1.25, 2.2, lean, sp.top2 || topC, OUT, lw * .8); }
  if (!sp.robe) legDraw(KF, FF, P.hF, P.kF, false);
  else { const fy = B.th + B.sh + 3 - (-hipY - (B.th + B.sh + 3)); drawFootSide(c, sp, B, [5, B.th + B.sh - 2], Math.PI / 2 * 0, sp.shoes || '#5a3a20', lw, 'shoe'); }
  if (sp.armor && sp.armorFlaps !== false) {
    poly(c, [PT(T * .32, hw * .2), PT(T * .32, hw * 1.0), PT(-B.th * .28, hw * .95), PT(-B.th * .3, hw * .1)], sp.armor, OUT, lw);
  }
  if (sp.cape) { const cp = PT(T + 1, -2); ell(c, cp[0], cp[1], ch * .62, 8.5, lean, sp.capePads || sp.cape, OUT, lw); }
  // cabeça
  const hAng = lean + hd;
  const Hc = V(N, [Math.sin(hAng), -Math.cos(hAng)], r * .8);
  if (o.headFn) o.headFn(c, Hc, r, hAng);
  else drawHeadSide(c, sp, Hc[0], Hc[1], r, hAng, o.expr, { mouth: P.mouth || o.mouth, blink: o.blink, sweat: o.sweat, lw: lw * 1.1 });
  // braço da frente e ombreiras
  if (sp.pads && sp.padStyle !== 'round') {
    const base = PT(T - 2, 0);
    poly(c, [V(V(base, u, -3), n, -10), V(V(base, u, 6), n, -9), V(V(base, u, 7), n, -1), V(V(base, u, 2), n, 3), V(V(base, u, -5), n, 1)], shade(sp.pads, -.12), OUT, lw);
  }
  const handF = armDraw(shF, P.sF, P.eF, P.open, false);
  if (sp.pads) {
    const base = PT(T - 2, 1);
    if (sp.padStyle === 'round') { const pb = V(V(base, u, -1), n, -2); ell(c, pb[0], pb[1], B.uaW * .85, B.uaW * .62, lean, sp.pads, OUT, lw); }
    else {
      poly(c, [V(V(base, u, -4), n, -8), V(V(base, u, 7), n, -7), V(V(base, u, 8), n, 2), V(V(base, u, 1), n, 6), V(V(base, u, -6), n, 3)], sp.pads, OUT, lw);
      seg(c, V(V(base, u, 6), n, -4), V(V(base, u, -3), n, 3), 1.2, shade(sp.pads, -.3));
    }
  }
  if (o.prop === 'bat') { const a = P.sF + P.eF; shadeCap(c, handF, [handF[0] + Math.sin(a + 1.9) * 42, handF[1] + Math.cos(a + 1.9) * 42], 3.5, 6, '#b9874f', lw); }
  if (o.prop === 'staff') shadeCap(c, [handF[0], handF[1] - 22], [handF[0] + 2, B.th + B.sh + 3 + (P.rot ? 0 : 0)], 3.4, 3.4, '#8a6038', lw);
  if (o.prop === 'ball') drawDragonBall(c, handF[0] + 4, handF[1] - 5, 6.5, o.ballStars || 4, true);
  c.restore();
}

// ---------------------------------------------------------------- corpo de frente
function frontLegs(B, pose, t, crouch) {
  const hj = B.hipW * .55, legL = B.th + B.sh;
  const hipY = -(legL + 3) + (crouch || 0);
  const out = [];
  for (const s of [-1, 1]) {
    let K = [s * (hj + 1), hipY + B.th], F = [s * (hj + 1.5), -3];
    if (pose === 'guard' || pose === 'hips' || pose === 'ki') { K = [s * (hj + 5), hipY + B.th * .96]; F = [s * (hj + 8), -3]; }
    if (pose === 'walk') {
      const ph = t * 9 + (s > 0 ? 0 : Math.PI); const lift = Math.max(0, Math.sin(ph)) * B.th * .4;
      K = [s * (hj + .5), hipY + B.th - lift * .55]; F = [s * (hj + 1), -3 - lift];
    }
    if (pose === 'hover') { K = [s * (hj + .5), hipY + B.th * .92]; F = [s * (hj - .5), -3 - B.sh * .25]; }
    if (pose === 'hurt') { K = [s * (hj + 3), hipY + B.th * .9]; F = [s * (hj + 2), -3]; }
    out.push({ s, H: [s * hj, hipY], K, F });
  }
  return { hipY, legs: out };
}
function frontArms(B, pose, t, shY) {
  const res = [];
  for (const s of [-1, 1]) {
    const Sh = [s * (B.shW - 2.5), shY + 3];
    let E, Hn, open = 0;
    switch (pose) {
      case 'guard': E = [s * (B.shW + 6), shY + B.ua * .82]; Hn = [s * B.shW * .32, shY + 2 + (s > 0 ? 4 : 0)]; break;
      case 'cross': E = [s * (B.shW + 3), shY + B.ua * .95]; Hn = [-s * B.shW * .28, shY + B.ua * .55]; break;
      case 'hips': E = [s * (B.shW + 10), shY + B.ua * .7]; Hn = [s * B.hipW * .95, shY + B.T - 5]; break;
      case 'ki': E = [s * (B.shW + 9), shY + B.ua * .35]; Hn = [s * B.shW * .55, shY - B.ua * .25]; open = 1; break;
      case 'walk': { const sw = Math.sin(t * 9 + (s > 0 ? Math.PI : 0)) * 4; E = [s * (B.shW + 2), shY + B.ua * .95 + sw * .3]; Hn = [s * (B.shW + 2.5), shY + B.ua + B.fa * .9 + sw]; break; }
      case 'hover': E = [s * (B.shW + 5), shY + B.ua * .9]; Hn = [s * (B.shW + 8), shY + B.ua + B.fa * .7]; break;
      case 'hurt': E = [s * (B.shW + 1), shY + B.ua * .95]; Hn = [s * B.shW * .5, shY + B.ua + B.fa * .5]; break;
      default: E = [s * (B.shW + 2.5), shY + B.ua * .96]; Hn = [s * (B.shW + 3.5), shY + B.ua + B.fa * .92];
    }
    res.push({ s, Sh, E, Hn, open });
  }
  return res;
}
function frontTorsoPts(B, shY, hipY) {
  const T = shY, w = B.waist * (B.belly ? 1.25 : 1);
  return [
    [-B.neckW * 1.1, shY - 3], [-B.shW * .55, shY - 1.5], [-B.shW, shY + 3], [-B.shW + 1.5, shY + B.T * .34], [-w - (B.belly ? 3 : 0), hipY - B.T * .2], [-B.hipW, hipY + 2],
    [B.hipW, hipY + 2], [w + (B.belly ? 3 : 0), hipY - B.T * .2], [B.shW - 1.5, shY + B.T * .34], [B.shW, shY + 3], [B.shW * .55, shY - 1.5], [B.neckW * 1.1, shY - 3],
  ];
}
function drawFront(c, sp, x, y, sc, o) {
  o = o || {};
  if (!o.noArt && !o.upperOnly && artFront(c, sp, x, y, sc, o)) return;
  if (sp.drawFront) { sp.drawFront(c, x, y, sc, o); return; }
  const back = !!o.back;
  const B = BUILDS[sp.build || 'normal'];
  const r = B.r * (sp.headMul || 1);
  const t = o.t || 0;
  const pose = o.pose || 'guard';
  const lw = sc < .75 ? 1.2 / sc : 2.1;
  const noShade = sc < .6;
  c.save(); c.translate(x, y); c.scale(back ? -sc : sc, sc);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  const br = (pose === 'guard' || pose === 'stand' || pose === 'cross') ? Math.sin(t * 2.2) * .8 : 0;
  const { hipY, legs } = frontLegs(B, pose, t, (pose === 'guard' ? 3 : 0) + (o.crouch || 0));
  const shY = hipY - B.T + br;
  const skin = sp.skin, topC = sp.top || skin;
  const { pants, baggy } = legCols(sp);
  const { sl, armC } = armCols(sp);
  const arms = frontArms(B, pose, t, shY);
  const upper = o.upperOnly;
  // capa
  if (sp.cape && !back) poly(c, [[-B.shW * 1.05, shY], [B.shW * 1.05, shY], [B.shW * 1.5, -2], [-B.shW * 1.5, -2]], shade(sp.cape, -.18), OUT, lw);
  if (sp.wings) for (const s of [-1, 1]) poly(c, [[s * B.shW * .4, shY + 6], [s * B.shW * 2.2, shY - 26], [s * B.shW * 2.4, shY + 30], [s * B.shW * .6, shY + 26]], sp.wings, OUT, lw);
  if (sp.tailOut && !back) { shadeLimb(c, [B.hipW * .2, hipY + 4], [B.hipW * 2.2, hipY + 12 + Math.sin(t * 2) * 5], [B.hipW * 2.0, hipY - 22], (sp.tailW || 6) * 1.2, sp.tailW || 6, (sp.tailW || 6) * .7, sp.tailOut, lw, noShade); }
  // pernas
  if (!upper) {
    if (!sp.robe) for (const L of legs) {
      const col = L.s > 0 ? shade(pants, -.06) : pants;
      if (baggy) shadeLimb(c, L.H, L.K, L.F, B.thW * 1.45, B.knW * 1.6, B.akW * 2.1, col, lw, noShade);
      else shadeLimb(c, L.H, L.K, L.F, B.thW * 1.05, B.knW, B.akW, sp.legSkin ? skin : col, lw, noShade);
      const footC = sp.boots || sp.shoes || skin;
      if (sp.boots) {
        const bs = sp.bootStyle || (sp.armor ? 'saiyan' : 'gi');
        shadeCap(c, lp(L.K, L.F, bs === 'saiyan' ? .3 : .45), L.F, B.akW * 2.0, B.akW * 1.7, footC, lw, noShade);
        const bnd = lp(L.K, L.F, bs === 'saiyan' ? .32 : .55); seg(c, [bnd[0] - B.akW * 1.05, bnd[1]], [bnd[0] + B.akW * 1.05, bnd[1]], 2.2, bs === 'saiyan' ? (sp.bootTip || '#e2b23c') : (sp.bootBand || '#d8302a'));
      }
      ell(c, L.F[0] + L.s * 1, L.F[1] + 1.5, B.foot * .42, B.foot * .26, 0, footC, OUT, lw);
      if (sp.bootTip && sp.armor) dot(c, L.F[0] + L.s * 1, L.F[1] + 2.5, B.foot * .16, sp.bootTip, OUT, 1);
    } else {
      poly(c, [[-B.shW * .7, shY + 2], [B.shW * .7, shY + 2], [B.shW * .95, -3], [-B.shW * .95, -3]], sp.robe, OUT, lw);
      if (sp.robe2) poly(c, [[-B.shW * .32, shY + 6], [B.shW * .32, shY + 6], [B.shW * .3, -5], [-B.shW * .3, -5]], sp.robe2, OUT, lw);
      if (sp.robeKanji && !back) drawSymbol(c, 0, shY + B.T * .35, 6, sp.robeKanji);
      for (const s of [-1, 1]) ell(c, s * B.hipW * .5, -1, B.foot * .45, B.foot * .26, 0, sp.shoes || '#5a3a20', OUT, lw);
    }
  }
  // tronco
  const tp = frontTorsoPts(B, shY, hipY);
  const torsoPath = () => smoothPath(c, tp, true);
  const baseC = sp.armor ? (sp.suit || topC) : sp.robe ? sp.robe : (sp.topStyle === 'none' || !sp.top ? skin : pants);
  torsoPath(); c.fillStyle = baseC; c.fill();
  c.save(); torsoPath(); c.clip();
  const beltY = hipY - B.T * .14;
  if (sp.top && sp.topStyle !== 'none' && !sp.armor && !sp.robe) { c.fillStyle = topC; c.fillRect(-60, shY - 20, 120, beltY - shY + 20); }
  if (sp.armor) {
    c.fillStyle = sp.armor; c.fillRect(-60, shY - 20, 120, hipY - B.T * .3 - shY + 20);
    if (!back) for (const k of [.52, .6]) seg(c, [-B.shW, shY + B.T * k], [B.shW, shY + B.T * k], 1.4, shade(sp.armor, -.25));
    if (!back) { c.beginPath(); c.moveTo(-B.shW * .7, shY + B.T * .1); c.quadraticCurveTo(0, shY + B.T * .3, B.shW * .7, shY + B.T * .1); c.strokeStyle = shade(sp.armor, -.25); c.lineWidth = 1.2; c.stroke(); }
  }
  // sombra lateral (luz da esquerda)
  c.fillStyle = 'rgba(30,10,40,.18)'; c.beginPath(); c.moveTo(B.shW * .35, shY - 10); c.quadraticCurveTo(B.shW * .55, (shY + hipY) / 2, B.hipW * .5, hipY + 6); c.lineTo(60, hipY + 6); c.lineTo(60, shY - 10); c.fill();
  if (!back && (!sp.top || sp.topStyle === 'none') && !sp.armor && !sp.robe) {
    // peito e abdômen
    c.strokeStyle = shade(skin, -.32); c.lineWidth = 1.3;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, shY + B.T * .36); c.quadraticCurveTo(s * B.shW * .35, shY + B.T * .44, s * B.shW * .72, shY + B.T * .3); c.stroke(); }
    for (const k of [.55, .68, .8]) { seg(c, [-B.shW * .18, shY + B.T * k], [-B.shW * .05, shY + B.T * k], 1, shade(skin, -.3)); seg(c, [B.shW * .05, shY + B.T * k], [B.shW * .18, shY + B.T * k], 1, shade(skin, -.3)); }
    seg(c, [0, shY + B.T * .5], [0, shY + B.T * .9], 1, shade(skin, -.3));
  }
  if (!back && sp.topStyle === 'gi') {
    poly(c, [[-B.neckW * 1.3, shY - 4], [B.neckW * 1.3, shY - 4], [B.shW * .1, shY + B.T * .46], [-B.shW * .05, shY + B.T * .4]], sp.top2 || shade(topC, -.3));
    seg(c, [-B.neckW * 1.4, shY - 3], [B.shW * .18, shY + B.T * .55], 1.6, shade(topC, -.4));
    seg(c, [B.neckW * 1.4, shY - 3], [-B.shW * .02, shY + B.T * .42], 1.4, shade(topC, -.4));
  }
  if (!back && sp.topStyle === 'shirt') poly(c, [[-B.neckW * 1.2, shY - 4], [B.neckW * 1.2, shY - 4], [0, shY + 3]], sp.top2 || shade(topC, -.3));
  if (!back && sp.top2 && sp.topStyle === 'jacket') poly(c, [[-B.shW * .3, shY - 4], [B.shW * .3, shY - 4], [B.shW * .2, beltY], [-B.shW * .2, beltY]], sp.top2);
  c.restore();
  torsoPath(); c.lineWidth = lw; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
  if (sp.symbol && !back && sp.top) drawSymbol(c, B.shW * .45, shY + B.T * .26, Math.max(3.5, B.shW * .23), sp.symbol);
  if (sp.symbolBack && back && sp.top) drawSymbol(c, 0, shY + B.T * .32, Math.max(5, B.shW * .42), sp.symbolBack);
  if (sp.belt) {
    c.fillStyle = sp.belt; c.beginPath(); c.moveTo(-B.waist * 1.08, beltY - 3); c.lineTo(B.waist * 1.08, beltY - 3); c.lineTo(B.hipW * 1.02, beltY + 3); c.lineTo(-B.hipW * 1.02, beltY + 3); c.closePath(); fillStroke(c, sp.belt, lw * .9);
    if ((sp.beltStyle || 'sash') === 'sash' && !back) {
      const sway = Math.sin(t * 3) * 1.5;
      shadeCap(c, [-1, beltY], [-4 + sway, beltY + 15], 3.6, 2.6, sp.belt, lw * .8, noShade);
      shadeCap(c, [1, beltY], [5 + sway, beltY + 13], 3.6, 2.6, shade(sp.belt, -.1), lw * .8, noShade);
      ell(c, 0, beltY, 3.4, 3, 0, sp.belt, OUT, lw * .8);
    }
  }
  if (sp.tail && !sp.tailOut) { c.fillStyle = sp.tail; c.fillRect(-B.waist * 1.08, beltY - 8, B.waist * 2.16, 4); c.strokeStyle = OUT; c.lineWidth = 1.2; c.strokeRect(-B.waist * 1.08, beltY - 8, B.waist * 2.16, 4); }
  if (sp.armor && sp.armorFlaps !== false && !upper) for (const s of [-1, 1]) poly(c, [[s * B.hipW * .15, hipY - B.T * .3], [s * B.hipW * 1.1, hipY - B.T * .3], [s * B.hipW * 1.15, hipY + B.th * .3], [s * B.hipW * .3, hipY + B.th * .32]], sp.armor, OUT, lw);
  if (sp.skirt && !upper) poly(c, [[-B.hipW * 1.05, hipY - 3], [B.hipW * 1.05, hipY - 3], [B.hipW * 1.6, hipY + B.th * .9], [-B.hipW * 1.6, hipY + B.th * .9]], sp.skirt, OUT, lw);
  if (sp.shell && back) { ell(c, 0, shY + B.T * .45, B.shW * .9, B.T * .55, 0, '#3c8a3c', OUT, lw); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { c.save(); c.globalAlpha *= .5; dot(c, i * B.shW * .4, shY + B.T * (.45 + j * .28), 3.5, '#2a6a2a'); c.restore(); } }
  // braços (de costas, os braços ficam atrás; ainda assim visíveis nos lados)
  const drawArm = A2 => {
    if (sp.oneArm && A2.s < 0) { shadeCap(c, A2.Sh, [A2.Sh[0] - 3, A2.Sh[1] + 13], B.uaW * 1.5, B.uaW * 1.4, topC, lw, noShade); return; }
    shadeLimb(c, A2.Sh, A2.E, A2.Hn, B.uaW * 1.05, B.elW * 1.05, B.wrW * 1.05, armC, lw, noShade);
    if (sp.muscleSpots && sl !== 'long') { const m1 = lp(A2.Sh, A2.E, .5); ell(c, m1[0], m1[1], B.uaW * .3, B.uaW * .5, 0, sp.muscleSpots); const m2 = lp(A2.E, A2.Hn, .45); ell(c, m2[0], m2[1], B.faW * .28, B.faW * .5, 0, sp.muscleSpots); }
    if (sl === 'short' && sp.topStyle === 'gi') shadeCap(c, A2.Sh, lp(A2.Sh, A2.E, .5), B.uaW * 1.6, B.uaW * 1.75, topC, lw, noShade);
    else if (sl === 'short') shadeCap(c, A2.Sh, lp(A2.Sh, A2.E, .45), B.uaW * 1.3, B.uaW * 1.3, topC, lw, noShade);
    if (sp.wrist) shadeCap(c, lp(A2.E, A2.Hn, .62), lp(A2.E, A2.Hn, .95), B.wrW * 1.8, B.wrW * 1.75, sp.wrist, lw, noShade);
    if (sp.gloves) shadeCap(c, lp(A2.E, A2.Hn, .5), A2.Hn, B.faW * 1.3, B.wrW * 1.5, sp.gloves, lw, noShade);
    const hc = sp.gloves || skin;
    if (A2.open) ell(c, A2.Hn[0], A2.Hn[1], B.hand * .95, B.hand * 1.2, 0, hc, OUT, lw);
    else { dot(c, A2.Hn[0], A2.Hn[1], B.hand * 1.05, hc, OUT, lw); seg(c, [A2.Hn[0] - B.hand * .6, A2.Hn[1] - B.hand * .1], [A2.Hn[0] + B.hand * .6, A2.Hn[1] - B.hand * .1], 1, shade(hc, -.35)); }
  };
  for (const A2 of arms) drawArm(A2);
  // ombreiras / capa
  if (sp.pads) for (const s of [-1, 1]) {
    if (sp.padStyle === 'round') ell(c, s * B.shW * .98, shY + 1, B.shW * .42, B.shW * .3, s * .25, sp.pads, OUT, lw);
    else { poly(c, [[s * (B.shW - 7), shY + 3], [s * (B.shW - 3), shY - 11], [s * (B.shW + 7), shY - 6], [s * (B.shW + 9), shY + 7], [s * (B.shW + 2), shY + 10]], sp.pads, OUT, lw); seg(c, [s * (B.shW - 2), shY - 7], [s * (B.shW + 4), shY + 6], 1.2, shade(sp.pads, -.3)); }
  }
  if (sp.cape) for (const s of [-1, 1]) ell(c, s * B.shW * .92, shY + 1, B.shW * .5, B.shW * .32, s * .2, sp.capePads || sp.cape, OUT, lw);
  if (sp.cape && back) poly(c, [[-B.shW * 1.1, shY + 2], [B.shW * 1.1, shY + 2], [B.shW * 1.45, -2], [-B.shW * 1.45, -2]], sp.cape, OUT, lw);
  // pescoço e cabeça
  shadeCap(c, [0, shY - 1], [0, shY - B.neck - 2], B.neckW * 2, B.neckW * 1.8, sp.neckCol || skin, lw, true);
  if (!back) { c.save(); c.globalAlpha *= .5; ell(c, 0, shY - B.neck * .4, B.neckW * .9, 1.6, 0, shade(skin, -.3)); c.restore(); }
  if ((sp.topStyle === 'gi' || sp.topStyle === 'shirt') && !back) { }
  const hy = shY - B.neck - r * .82;
  if (back) drawHeadBack(c, sp, 0, hy, r, { lw: lw * 1.1 });
  else drawHeadFront(c, sp, 0, hy, r, o.expr || 'determined', t, { blink: o.blink, look: o.look, talk: o.talk, sweat: o.sweat, blush: o.blush, lw: lw * 1.1 });
  c.restore();
}
function drawBack(c, sp, x, y, sc, o) { drawFront(c, sp, x, y, sc, Object.assign({}, o || {}, { back: true })); }

// ---------------------------------------------------------------- retrato (busto)
function drawPortrait(c, sp, x, y, size, expr, t, o) {
  o = o || {};
  if (artPortrait(c, sp, x, y, size, expr, t, o)) return;
  if (sp.portrait) { sp.portrait(c, x, y, size, expr, t, o); return; }
  if (sp.drawFront && sp.monster) {
    c.save(); c.beginPath(); c.rect(x - size / 2, y - size / 2, size, size); c.clip();
    const big = sp === SPECS.oozaru;
    sp.drawFront(c, x, y + size * (big ? 1.25 : sp === SPECS.frog ? .35 : sp === SPECS.drone || sp === SPECS.ptero ? 1.0 : .62), size / (big ? 95 : sp === SPECS.frog ? 30 : 75), { t });
    c.restore(); return;
  }
  const B = BUILDS[sp.build || 'normal'];
  const r = B.r * (sp.headMul || 1);
  const sc = size * .215 / r;
  const legL = B.th + B.sh + 3;
  const headY = -(legL + B.T + B.neck + r * .82);
  c.save(); c.beginPath(); c.rect(x - size / 2, y - size / 2, size, size); c.clip();
  drawFront(c, sp, x, y - size * .04 - headY * sc + (o.bob || 0), sc, { pose: 'stand', expr, t, blink: o.blink, look: o.look, talk: o.talk, sweat: o.sweat, blush: o.blush, upperOnly: true });
  c.restore();
}
