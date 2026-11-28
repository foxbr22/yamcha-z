'use strict';
// =====================================================================
//  SCENERY — cenários de fundo para cenas e batalhas
// =====================================================================
const GROUND_Y = 430;

function skyGrad(c, cols, h) {
  const g = c.createLinearGradient(0, 0, 0, h || H);
  cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
  c.fillStyle = g; c.fillRect(0, 0, W, h || H);
}
function ridge(c, rnd, baseY, amp, col, step, jag, outline) {
  c.beginPath(); c.moveTo(0, H);
  let y = baseY;
  for (let x = 0; x <= W + step; x += step) {
    y = baseY - rnd() * amp * (jag ? 1 : .6) - (jag ? 0 : Math.sin(x * .01 + rnd()) * amp * .3);
    c.lineTo(x, y);
  }
  c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill();
  if (outline) { c.strokeStyle = outline; c.lineWidth = 2; c.stroke(); }
}
function mesas(c, rnd, baseY, col, n, hmin, hmax, topCol) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, w = 60 + rnd() * 140, h = hmin + rnd() * (hmax - hmin);
    c.beginPath(); c.moveTo(x - w * .6, baseY); c.lineTo(x - w * .45, baseY - h); c.lineTo(x + w * .45, baseY - h); c.lineTo(x + w * .6, baseY); c.closePath();
    c.fillStyle = col; c.fill();
    if (topCol) { c.fillStyle = topCol; c.fillRect(x - w * .45, baseY - h, w * .9, 6); }
    c.strokeStyle = shade(col, -.25); c.lineWidth = 1.5; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - w * .5 + k * 3, baseY - h * k / 4); c.lineTo(x + w * .5 - k * 3, baseY - h * k / 4); c.stroke(); }
  }
}
function groundBand(c, y, top, bot) { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, y, W, H - y); }
function cloudsAt(c, rnd, n, y0, y1, col, s) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = y0 + rnd() * (y1 - y0), r = (14 + rnd() * 24) * (s || 1);
    c.fillStyle = col;
    for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + (k - 2) * r * .8, y + Math.abs(k - 2) * r * .2, r * (1 - Math.abs(k - 2) * .18), 0, TAU); c.fill(); }
  }
}
function rocksAt(c, rnd, n, y0, y1, col) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = y0 + rnd() * (y1 - y0), r = 4 + rnd() * 10 * (y / H);
    c.beginPath(); c.ellipse(x, y, r * 1.4, r * .8, 0, Math.PI, TAU); c.fillStyle = col; c.fill();
    c.strokeStyle = shade(col, -.35); c.lineWidth = 1.2; c.stroke();
  }
}
function treeAt(c, x, y, s, leaf, trunk) {
  c.fillStyle = trunk || '#6a4426'; c.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
  for (const [dx, dy, r] of [[0, -40, 18], [-12, -30, 14], [12, -30, 14], [0, -54, 12]]) dot(c, x + dx * s, y + dy * s, r * s, leaf, shade(leaf, -.35), 1.5);
}
function palmAt(c, x, y, s) {
  c.strokeStyle = '#8a6036'; c.lineWidth = 6 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10 * s, y - 40 * s, x + 4 * s, y - 80 * s); c.stroke();
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55; c.beginPath(); c.moveTo(x + 4 * s, y - 80 * s); c.quadraticCurveTo(x + 4 * s + Math.cos(a) * 30 * s, y - 80 * s + Math.sin(a) * 30 * s - 10 * s, x + 4 * s + Math.cos(a) * 50 * s, y - 80 * s + Math.sin(a) * 40 * s + 14 * s); c.strokeStyle = '#3f9a3a'; c.lineWidth = 5 * s; c.stroke(); }
}
function nameKTree(c, x, y, s) {
  c.strokeStyle = '#2a6a5a'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 60 * s); c.stroke();
  dot(c, x, y - 70 * s, 14 * s, '#3fb8a0', '#1f6a5a', 1.6);
  dot(c, x - 3 * s, y - 74 * s, 6 * s, 'rgba(255,255,255,.25)');
}
function domeHouse(c, x, y, s, col) {
  c.beginPath(); c.ellipse(x, y, 34 * s, 30 * s, 0, Math.PI, TAU); c.fillStyle = col || '#f2f2f2'; c.fill(); c.strokeStyle = '#5a6a78'; c.lineWidth = 2; c.stroke();
  for (let i = -1; i <= 1; i++) dot(c, x + i * 14 * s, y - 14 * s, 4 * s, '#3a3a5a');
  c.fillStyle = '#3a3a5a'; c.fillRect(x - 6 * s, y - 14 * s, 12 * s, 14 * s);
}
function building(c, x, y, w, h, col, win) {
  c.fillStyle = col; c.fillRect(x, y - h, w, h);
  c.strokeStyle = shade(col, -.3); c.lineWidth = 1.5; c.strokeRect(x, y - h, w, h);
  c.fillStyle = win || 'rgba(255,240,180,.7)';
  for (let yy = y - h + 8; yy < y - 10; yy += 14) for (let xx = x + 6; xx < x + w - 8; xx += 12) c.fillRect(xx, yy, 6, 8);
}

const BACKDROPS = {
  black(c) { c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H); },
  white(c) { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, W, H); },
  wasteland(c, rnd) {
    skyGrad(c, ['#4c9ce8', '#a9d6ff', '#e9f4ff'], 380);
    cloudsAt(c, rnd, 5, 40, 160, 'rgba(255,255,255,.85)');
    mesas(c, rnd, 330, '#d2a376', 6, 50, 130, '#e2b88a');
    mesas(c, rnd, 350, '#b8804e', 4, 40, 110, '#c99260');
    groundBand(c, 340, '#d9b07c', '#b5864f');
    rocksAt(c, rnd, 40, 360, 540, '#a87444');
  },
  battlefield(c, rnd) {
    BACKDROPS.wasteland(c, rnd);
    for (let i = 0; i < 4; i++) { const x = 100 + rnd() * 760, y = 380 + rnd() * 120; ell(c, x, y, 60 + rnd() * 50, 14 + rnd() * 8, 0, 'rgba(110,70,30,.45)', 'rgba(80,50,20,.6)', 2); }
  },
  dusk(c, rnd) {
    skyGrad(c, ['#2a1c4a', '#a8486a', '#ff9a4a', '#ffd27a'], 380);
    dot(c, 720, 300, 46, 'rgba(255,230,160,.9)');
    mesas(c, rnd, 330, '#5a2a3a', 6, 50, 130, '#6a3446');
    mesas(c, rnd, 350, '#3a1a2a', 4, 40, 110);
    groundBand(c, 340, '#6a3a3a', '#2a1418');
    rocksAt(c, rnd, 30, 360, 540, '#3a1a20');
  },
  lookout(c, rnd) {
    skyGrad(c, ['#2f86e6', '#8cc8ff', '#e6f4ff'], 420);
    cloudsAt(c, rnd, 9, 300, 360, 'rgba(255,255,255,.95)', 1.4);
    // palácio
    c.fillStyle = '#f4f0e6'; c.fillRect(380, 200, 200, 120); c.strokeStyle = '#a89a7a'; c.lineWidth = 2; c.strokeRect(380, 200, 200, 120);
    c.beginPath(); c.ellipse(480, 200, 100, 70, 0, Math.PI, TAU); c.fillStyle = '#f8f6ee'; c.fill(); c.stroke();
    c.fillStyle = '#e2b23c'; c.fillRect(468, 110, 24, 14);
    for (const x of [330, 630]) { c.fillStyle = '#f4f0e6'; c.fillRect(x - 18, 230, 36, 90); c.beginPath(); c.ellipse(x, 230, 26, 34, 0, Math.PI, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#2a2a3a'; c.fillRect(460, 270, 40, 50);
    // piso
    c.fillStyle = '#f2efe6'; c.fillRect(0, 320, W, H - 320);
    c.strokeStyle = '#d8d2c2'; c.lineWidth = 1.5;
    for (let i = -20; i <= 20; i++) { c.beginPath(); c.moveTo(480 + i * 18, 320); c.lineTo(480 + i * 90, H); c.stroke(); }
    for (let y = 330, s = 10; y < H; y += s, s *= 1.25) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    palmAt(c, 90, 360, 1.2); palmAt(c, 860, 370, 1.3); palmAt(c, 200, 340, .8); palmAt(c, 760, 340, .8);
  },
  lookout_night(c, rnd) {
    BACKDROPS.lookout(c, rnd);
    c.fillStyle = 'rgba(10,14,50,.68)'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) dot(c, rnd() * W, rnd() * 300, rnd() * 1.4 + .3, 'rgba(255,255,255,.9)');
    dot(c, 160, 90, 30, 'rgba(255,250,220,.95)');
  },
  city(c, rnd) {
    skyGrad(c, ['#5aa8f0', '#bfe2ff'], 380);
    cloudsAt(c, rnd, 4, 40, 140, 'rgba(255,255,255,.8)');
    for (let i = 0; i < 14; i++) { const x = rnd() * W, w = 50 + rnd() * 70, h = 60 + rnd() * 140; building(c, x, 340, w, h, '#c8d4e0', 'rgba(80,110,160,.5)'); }
    for (let i = 0; i < 5; i++) { const x = rnd() * W; c.beginPath(); c.ellipse(x, 340, 60 + rnd() * 40, 70 + rnd() * 40, 0, Math.PI, TAU); c.fillStyle = '#f4f6fa'; c.fill(); c.strokeStyle = '#8a9ab0'; c.lineWidth = 2; c.stroke(); }
    groundBand(c, 340, '#9aa2ae', '#6a7280');
    c.fillStyle = '#f2f2f2'; for (let x = 0; x < W; x += 60) c.fillRect(x, 440, 30, 5);
  },
  room(c) {
    c.fillStyle = '#e9d8b8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d8c49e'; for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 2, 340);
    c.fillStyle = '#8a5a36'; c.fillRect(0, 340, W, H - 340);
    c.fillStyle = '#7a4e2e'; for (let x = 0; x < W; x += 80) c.fillRect(x, 340, 2, H - 340);
    // janela
    c.fillStyle = '#6aa8e0'; c.fillRect(560, 70, 260, 170); c.strokeStyle = '#5a3a20'; c.lineWidth = 8; c.strokeRect(560, 70, 260, 170);
    for (let i = 0; i < 6; i++) building(c, 570 + i * 42, 236, 34, 40 + (i * 37) % 90, '#c8d4e0', 'rgba(255,240,180,.7)');
    seg(c, [690, 70], [690, 240], 6, '#5a3a20');
    // pôster
    c.fillStyle = '#fff6e0'; c.fillRect(140, 90, 120, 160); c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.strokeRect(140, 90, 120, 160);
    c.fillStyle = '#c8302a'; c.font = `22px ${FONT_D}`; c.textAlign = 'center'; c.fillText('TORNEIO', 200, 120); c.fillText('DE ARTES', 200, 142); c.fillText('MARCIAIS', 200, 164);
    drawStar(c, 200, 205, 26, '#f2851c');
    // cama
    c.fillStyle = '#3a5a9a'; c.fillRect(40, 380, 300, 70); c.fillStyle = '#f4f4f4'; c.fillRect(50, 368, 80, 26);
    c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(40, 380, 300, 70);
  },
  lab(c, rnd) {
    c.fillStyle = '#d8e2ec'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#c4d0dc'; for (let x = 0; x < W; x += 120) c.fillRect(x, 0, 6, 340);
    for (let i = 0; i < 5; i++) { const x = 60 + i * 180; c.fillStyle = '#3a4a5a'; c.fillRect(x, 150, 120, 80); c.fillStyle = '#5ae0a0'; c.fillRect(x + 8, 158, 104, 50); c.fillStyle = '#2a3a4a'; c.fillRect(x + 8, 214, 104, 10); }
    c.fillStyle = '#9aa8b8'; c.fillRect(0, 340, W, H - 340);
    c.fillStyle = '#e8eef4'; c.fillRect(0, 336, W, 6);
  },
  kamehouse(c, rnd) {
    skyGrad(c, ['#3a9aec', '#a8dcff'], 300);
    cloudsAt(c, rnd, 4, 40, 140, 'rgba(255,255,255,.85)');
    c.fillStyle = '#2a8ad0'; c.fillRect(0, 280, W, H - 280);
    for (let i = 0; i < 40; i++) c.fillStyle = 'rgba(255,255,255,.35)', c.fillRect(rnd() * W, 290 + rnd() * 240, 20 + rnd() * 30, 2);
    c.beginPath(); c.ellipse(480, 470, 520, 130, 0, Math.PI, TAU); c.fillStyle = '#f2dc9a'; c.fill();
    c.fillStyle = '#f2a0b8'; c.fillRect(380, 230, 200, 120); c.strokeStyle = OUT; c.lineWidth = 2.5; c.strokeRect(380, 230, 200, 120);
    poly(c, [[360, 232], [480, 170], [600, 232]], '#d84a4a', OUT, 2.5);
    c.fillStyle = '#c8302a'; c.font = `26px ${FONT_D}`; c.textAlign = 'center'; c.fillText('KAME HOUSE', 480, 222);
    c.fillStyle = '#5a3a20'; c.fillRect(460, 290, 40, 60);
    c.fillStyle = '#a8dcff'; c.fillRect(400, 260, 40, 30); c.fillRect(520, 260, 40, 30);
    palmAt(c, 260, 380, 1.4);
  },
  forest(c, rnd) {
    skyGrad(c, ['#6ab8f0', '#d8f0ff'], 320);
    ridge(c, rnd, 280, 60, '#6a9a7a', 40);
    for (let i = 0; i < 18; i++) treeAt(c, rnd() * W, 320 + rnd() * 10, .9 + rnd() * .4, '#3f8a42');
    groundBand(c, 330, '#5aa04a', '#3a7a34');
    for (let i = 0; i < 8; i++) treeAt(c, rnd() * W, 520 + rnd() * 30, 1.6 + rnd() * .4, '#2f7a3a');
  },
  plains(c, rnd) {
    skyGrad(c, ['#4c9ce8', '#bfe2ff'], 360);
    cloudsAt(c, rnd, 5, 40, 160, 'rgba(255,255,255,.9)');
    ridge(c, rnd, 300, 70, '#7aa8c8', 50);
    ridge(c, rnd, 330, 40, '#6aa850', 60);
    groundBand(c, 340, '#7ac05a', '#4a9040');
    for (let i = 0; i < 60; i++) { const x = rnd() * W, y = 360 + rnd() * 180; seg(c, [x, y], [x - 3, y - 8], 2, '#3a8a30'); seg(c, [x, y], [x + 3, y - 7], 2, '#3a8a30'); }
  },
  desert(c, rnd) {
    skyGrad(c, ['#5aa0e0', '#f0e0b0'], 360);
    dot(c, 800, 90, 40, 'rgba(255,250,220,.95)');
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 330 + i * 18); for (let x = 0; x <= W; x += 40) c.lineTo(x, 330 + i * 18 - Math.sin(x * .008 + i) * 22); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = ['#e8c888', '#dcb470', '#d0a460', '#c89858'][i]; c.fill(); }
    rocksAt(c, rnd, 18, 380, 540, '#a87a4a');
    mesas(c, rnd, 340, '#c08050', 2, 50, 90);
  },
  mountain(c, rnd) {
    skyGrad(c, ['#5aa8f0', '#d8f0ff'], 340);
    ridge(c, rnd, 260, 120, '#7a9ac0', 70, true);
    ridge(c, rnd, 300, 80, '#4a8a5a', 50, true);
    groundBand(c, 330, '#6ab050', '#4a8a3a');
    // casa do Goku
    c.beginPath(); c.ellipse(700, 340, 60, 50, 0, Math.PI, TAU); c.fillStyle = '#f2ecda'; c.fill(); c.strokeStyle = '#8a7a5a'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.ellipse(700, 292, 50, 18, 0, Math.PI, TAU); c.fillStyle = '#d84a3a'; c.fill(); c.stroke();
    c.fillStyle = '#5a3a20'; c.fillRect(686, 310, 28, 30);
    for (let i = 0; i < 6; i++) treeAt(c, rnd() * W, 350 + rnd() * 20, 1.1, '#3f8a42');
  },
  snow(c, rnd) {
    skyGrad(c, ['#8aa8c8', '#e0ecf6'], 360);
    ridge(c, rnd, 260, 120, '#c8d8e8', 60, true, '#9ab0c8');
    // base Red Ribbon
    c.fillStyle = '#6a6a72'; c.fillRect(560, 210, 260, 130); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(560, 210, 260, 130);
    c.fillStyle = '#c51d1d'; c.font = `46px ${FONT_D}`; c.textAlign = 'center'; c.fillText('RR', 690, 290);
    c.fillStyle = '#3a3a40'; c.fillRect(600, 300, 50, 40);
    groundBand(c, 335, '#f4f8fc', '#c8d8e8');
    for (let i = 0; i < 60; i++) dot(c, rnd() * W, rnd() * H, rnd() * 2 + .5, 'rgba(255,255,255,.8)');
  },
  volcano(c, rnd) {
    skyGrad(c, ['#3a1010', '#a83a1a', '#ff8a3a'], 360);
    poly(c, [[300, 340], [470, 120], [530, 120], [700, 340]], '#3a2a2a');
    poly(c, [[470, 120], [530, 120], [520, 160], [480, 170]], '#ff6a1a');
    for (let i = 0; i < 20; i++) dot(c, 500 + (rnd() - .5) * 120, 40 + rnd() * 80, 4 + rnd() * 8, 'rgba(80,60,60,.6)');
    groundBand(c, 330, '#4a3030', '#2a1818');
    for (let i = 0; i < 6; i++) { c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; c.beginPath(); const x = rnd() * W; c.moveTo(x, 360); c.quadraticCurveTo(x + 40, 420, x + 10, 540); c.stroke(); }
  },
  stadium(c, rnd) {
    skyGrad(c, ['#3a7ad8', '#a8d0ff'], 250);
    c.fillStyle = '#4a4a5a'; c.fillRect(0, 120, W, 160);
    for (let i = 0; i < 500; i++) dot(c, rnd() * W, 130 + rnd() * 140, 2.4, ['#ff6a6a', '#ffd23a', '#6ad0ff', '#f2f2f2', '#9aff6a'][i % 5]);
    c.fillStyle = '#2a6a2a'; c.fillRect(0, 270, W, 12);
    groundBand(c, 280, '#4aa84a', '#2a8a3a');
    c.beginPath(); c.moveTo(480, 300); c.lineTo(780, 420); c.lineTo(480, 540); c.lineTo(180, 420); c.closePath(); c.fillStyle = '#c89a5a'; c.fill();
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#3a9a3a' : '#4aaa4a'; }
    c.fillStyle = '#f2f2f2'; c.fillRect(470, 410, 20, 6);
  },
  cave(c, rnd) {
    c.fillStyle = '#1a1626'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { const x = rnd() * W; poly(c, [[x - 20, 0], [x + 20, 0], [x, 40 + rnd() * 120]], '#2a2438'); }
    groundBand(c, 340, '#2a2438', '#151220');
    for (let i = 0; i < 10; i++) { const x = rnd() * W, y = 340 + rnd() * 160; poly(c, [[x - 8, y], [x, y - 30 - rnd() * 30], [x + 8, y]], 'rgba(120,200,255,.7)', '#4a8ad0', 1.5); }
    const g = c.createRadialGradient(480, 380, 40, 480, 380, 420); g.addColorStop(0, 'rgba(120,160,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
  ship(c, rnd) {
    c.fillStyle = '#c8ccd8'; c.fillRect(0, 0, W, H);
    c.beginPath(); c.ellipse(480, 340, 560, 330, 0, Math.PI, TAU); c.fillStyle = '#e4e8f0'; c.fill();
    for (const x of [140, 820]) { dot(c, x, 170, 48, '#0a0c1c', '#7a8090', 6); for (let i = 0; i < 20; i++) dot(c, x + (rnd() - .5) * 70, 170 + (rnd() - .5) * 70, rnd() * 1.4 + .3, '#fff'); }
    c.fillStyle = '#7a8090'; c.fillRect(450, 0, 60, 330); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(450, 0, 60, 330);
    c.fillStyle = '#2a2e3a'; c.fillRect(440, 200, 80, 70); c.fillStyle = '#ff4a4a'; c.font = `28px ${FONT_D}`; c.textAlign = 'center'; c.fillText('G', 480, 246);
    groundBand(c, 330, '#a8aebc', '#7a8090');
    c.strokeStyle = '#8a90a0'; c.lineWidth = 2; for (let r = 60; r < 500; r += 70) { c.beginPath(); c.ellipse(480, 420, r, r * .25, 0, 0, TAU); c.stroke(); }
  },
  space(c, rnd) {
    c.fillStyle = '#04050f'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) dot(c, rnd() * W, rnd() * H, rnd() * 1.6 + .2, `rgba(255,255,255,${.3 + rnd() * .7})`);
    const g = c.createRadialGradient(760, 420, 20, 760, 420, 160); g.addColorStop(0, '#9ad8a0'); g.addColorStop(1, '#2a6a5a'); dot(c, 760, 420, 140, null); c.fillStyle = g; c.beginPath(); c.arc(760, 420, 140, 0, TAU); c.fill();
  },
  namek(c, rnd) {
    skyGrad(c, ['#6ac8a0', '#bfeccc', '#e8f8e0'], 360);
    cloudsAt(c, rnd, 4, 40, 140, 'rgba(255,255,255,.6)');
    c.fillStyle = '#3aa8b8'; c.fillRect(0, 290, W, 60);
    for (let i = 0; i < 6; i++) { const x = rnd() * W, w = 50 + rnd() * 70, h = 60 + rnd() * 90; c.beginPath(); c.moveTo(x - w * .5, 330); c.lineTo(x - w * .3, 330 - h); c.lineTo(x + w * .3, 330 - h); c.lineTo(x + w * .5, 330); c.fillStyle = '#5a9a7a'; c.fill(); nameKTree(c, x, 330 - h, .7); }
    groundBand(c, 330, '#4aa890', '#2a7a6a');
    for (let i = 0; i < 6; i++) nameKTree(c, rnd() * W, 360 + rnd() * 30, 1 + rnd() * .3);
  },
  namek_village(c, rnd) {
    BACKDROPS.namek(c, rnd);
    for (let i = 0; i < 4; i++) domeHouse(c, 120 + i * 230 + rnd() * 40, 360, 1 + rnd() * .3);
  },
  namek_dark(c, rnd) {
    BACKDROPS.namek(c, rnd);
    c.fillStyle = 'rgba(10,30,20,.72)'; c.fillRect(0, 0, W, H);
  },
  freeza_ship(c, rnd) {
    BACKDROPS.namek(c, rnd);
    c.beginPath(); c.ellipse(700, 300, 180, 50, 0, 0, TAU); c.fillStyle = '#e8e4f0'; c.fill(); c.strokeStyle = '#8a80a0'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(700, 280, 120, 40, 0, Math.PI, TAU); c.fillStyle = '#f4f2f8'; c.fill(); c.stroke();
    for (let i = -3; i <= 3; i++) dot(c, 700 + i * 34, 300, 7, '#ff6a8a', '#8a4060', 1.5);
  },
  ruins(c, rnd) {
    skyGrad(c, ['#4a4a58', '#8a7a70', '#c8a080'], 360);
    for (let i = 0; i < 12; i++) { const x = rnd() * W, w = 50 + rnd() * 80, h = 60 + rnd() * 150; c.fillStyle = '#4a4a52'; c.beginPath(); c.moveTo(x, 340); c.lineTo(x, 340 - h); c.lineTo(x + w * .3, 340 - h + 20); c.lineTo(x + w * .6, 340 - h - 10); c.lineTo(x + w, 340 - h + 30); c.lineTo(x + w, 340); c.fill(); for (let k = 0; k < 6; k++) { c.fillStyle = '#1a1a22'; c.fillRect(x + 8 + (k % 3) * (w / 3.4), 340 - h + 40 + Math.floor(k / 3) * 30, 8, 12); } }
    for (let i = 0; i < 4; i++) { const x = rnd() * W; for (let k = 0; k < 6; k++) dot(c, x + k * 6, 320 - k * 40, 20 + k * 6, 'rgba(60,60,70,.35)'); }
    groundBand(c, 335, '#6a625a', '#3a3632');
    rocksAt(c, rnd, 40, 350, 540, '#5a5450');
  },
  ruins_dusk(c, rnd) { BACKDROPS.ruins(c, rnd); c.fillStyle = 'rgba(255,120,40,.18)'; c.fillRect(0, 0, W, H); },
  gerolab(c, rnd) {
    c.fillStyle = '#14181f'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { const x = 60 + i * 160; c.fillStyle = '#2a3240'; c.fillRect(x, 60, 90, 260); c.fillStyle = 'rgba(90,255,160,.25)'; c.fillRect(x + 10, 80, 70, 200); c.strokeStyle = '#5a6a80'; c.lineWidth = 3; c.strokeRect(x + 10, 80, 70, 200); for (let k = 0; k < 6; k++) dot(c, x + 20 + rnd() * 50, 100 + rnd() * 170, 3, 'rgba(180,255,220,.6)'); }
    groundBand(c, 330, '#2a2e36', '#14181f');
    c.fillStyle = '#c51d1d'; c.font = `40px ${FONT_D}`; c.textAlign = 'center'; c.fillText('RR', 480, 50);
  },
  hospital(c) {
    c.fillStyle = '#eef4f6'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d6e4ea'; c.fillRect(0, 0, W, 40);
    c.fillStyle = '#a8c8e8'; c.fillRect(380, 70, 200, 140); c.strokeStyle = '#8aa0b0'; c.lineWidth = 6; c.strokeRect(380, 70, 200, 140);
    c.fillStyle = '#c8d4da'; c.fillRect(0, 340, W, H - 340);
    for (const x of [140, 600]) { c.fillStyle = '#f8f8f8'; c.fillRect(x, 340, 240, 50); c.strokeStyle = '#8aa0b0'; c.lineWidth = 3; c.strokeRect(x, 340, 240, 50); }
  },
  dojo(c, rnd) {
    c.fillStyle = '#c89a62'; c.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 80) { c.fillStyle = '#a8784a'; c.fillRect(x, 0, 10, 340); }
    c.fillStyle = '#f4ead4'; c.fillRect(360, 60, 240, 170); c.strokeStyle = '#5a3a20'; c.lineWidth = 6; c.strokeRect(360, 60, 240, 170);
    drawWolf(c, 480, 150, 1.1, 1, '#f2851c');
    c.fillStyle = '#5a3a20'; c.font = `26px ${FONT_D}`; c.textAlign = 'center'; c.fillText('ESCOLA DO LOBO', 480, 220);
    c.fillStyle = '#b8864f'; c.fillRect(0, 340, W, H - 340);
    for (let y = 350; y < H; y += 30) { c.fillStyle = 'rgba(80,50,20,.25)'; c.fillRect(0, y, W, 2); }
  },
  pilaf(c, rnd) {
    skyGrad(c, ['#3a5aa8', '#a8c0e8'], 360);
    c.fillStyle = '#8a8478'; c.fillRect(320, 120, 320, 220); c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(320, 120, 320, 220);
    for (const x of [300, 640]) { c.fillStyle = '#9a9488'; c.fillRect(x - 30, 80, 60, 260); c.strokeRect(x - 30, 80, 60, 260); poly(c, [[x - 40, 82], [x, 30], [x + 40, 82]], '#c8302a', OUT, 2); }
    for (let x = 330; x < 640; x += 40) c.fillStyle = '#8a8478', c.fillRect(x, 105, 24, 18);
    c.fillStyle = '#2a2a2a'; c.beginPath(); c.ellipse(480, 340, 40, 60, 0, Math.PI, TAU); c.fill();
    groundBand(c, 335, '#6a9a4a', '#4a7a3a');
  },
  sky(c, rnd) {
    skyGrad(c, ['#2f7ee0', '#8cc8ff', '#e6f4ff']);
    cloudsAt(c, rnd, 10, 380, 520, 'rgba(255,255,255,.95)', 1.6);
    cloudsAt(c, rnd, 4, 60, 200, 'rgba(255,255,255,.7)');
  },
  ocean(c, rnd) {
    skyGrad(c, ['#3a8ae0', '#bfe2ff'], 300);
    cloudsAt(c, rnd, 5, 40, 160, 'rgba(255,255,255,.85)');
    c.fillStyle = '#1f78c0'; c.fillRect(0, 300, W, H - 300);
    for (let i = 0; i < 60; i++) c.fillStyle = 'rgba(255,255,255,.3)', c.fillRect(rnd() * W, 310 + rnd() * 230, 20 + rnd() * 40, 2);
  },
  otherworld(c, rnd) {
    skyGrad(c, ['#f0c8e0', '#ffe8c8']);
    cloudsAt(c, rnd, 12, 200, 540, 'rgba(255,240,180,.8)', 1.4);
  },
};
const _bdCache = new Map();
function drawBackdrop(c, id, t) {
  if (artBackdrop(c, id)) return;
  const fn = BACKDROPS[id] || BACKDROPS.wasteland;
  const k = id + '@' + VS.toFixed(2);
  let cnv = _bdCache.get(k);
  if (!cnv) {
    cnv = document.createElement('canvas'); cnv.width = Math.round(W * VS); cnv.height = Math.round(H * VS);
    const cc = cnv.getContext('2d'); cc.scale(VS, VS);
    const seed = [...id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7);
    fn(cc, seeded(seed));
    _bdCache.set(k, cnv);
    if (_bdCache.size > 6) _bdCache.delete(_bdCache.keys().next().value);
  }
  c.drawImage(cnv, 0, 0, W, H);
}
