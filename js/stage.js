'use strict';
// =====================================================================
//  STAGE — atores animados + efeitos (usado em cenas e na batalha)
// =====================================================================
function outlinedText(c, text, x, y, size, fill, stroke, font, align, lw) {
  c.font = `${size}px ${font || FONT_D}`; c.textAlign = align || 'center'; c.textBaseline = 'alphabetic';
  c.lineJoin = 'round'; c.strokeStyle = stroke || OUT; c.lineWidth = lw || Math.max(3, size / 6);
  c.strokeText(text, x, y); c.fillStyle = fill || '#fff'; c.fillText(text, x, y);
}

const ACTOR_K = 1.6;
class Actor {
  constructor(id, o) {
    o = o || {};
    this.id = o.key || (typeof id === 'string' ? id : 'actor');
    this.spec = typeof id === 'string' ? spec(id === 'yamcha' && typeof S !== 'undefined' && S && S.look && SPECS[S.look] ? S.look : id) : id;
    this.x = o.x != null ? o.x : 300; this.y = o.y != null ? o.y : GROUND_Y;
    this.alt = o.alt || 0; this.face = o.face || 1; this.baseScale = o.scale || 1.4;
    this.pname = o.pose || 'stand';
    this.pose = Object.assign({}, poseObj(this.pname, 0));
    this.poseRate = 12; this.t = Math.random() * 10;
    this.aura = null; this.auraK = 1; this.alpha = 1; this.visible = o.visible !== false;
    this.expr = o.expr || null; this.after = []; this.flash = 0; this.dx = 0; this.dy = 0;
    this.emote = null; this.emoteT = 0; this.mouth = null; this.prop = o.prop || null; this.blinkT = rand(2, 5);
    this.flying = !!o.flying; this.shadow = o.shadow !== false; this.ghostEvery = 0; this.ghostT = 0; this.tint = null;
    this.spin = 0; this.ballStars = o.ballStars;
  }
  // escala real = escala da cena × ACTOR_K (personagens proporcionais aos cenários pintados)
  get scale() { return this.baseScale * ACTOR_K; }
  set scale(v) { this.baseScale = v; }
  setPose(n, rate) { this.pname = n; this.poseRate = rate || 12; if (rate === 0) Object.assign(this.pose, poseObj(n, this.t)); }
  update(dt) {
    this.t += dt;
    const tg = poseObj(this.pname, this.t);
    const k = Math.min(1, dt * this.poseRate);
    for (const key of POSE_KEYS) {
      const a = this.pose[key] || 0, b = tg[key] || 0;
      this.pose[key] = a + (b - a) * k;
    }
    this.pose.open = tg.open; this.pose.openB = tg.openB; this.pose.mouth = tg.mouth;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 4);
    if (this.emote) { this.emoteT += dt; if (this.emoteDur && this.emoteT > this.emoteDur) this.emote = null; }
    this.blinkT -= dt; if (this.blinkT < -0.12) this.blinkT = rand(2, 5);
    this.after = this.after.filter(a => (a.life -= dt) > 0);
    if (this.ghostEvery > 0) { this.ghostT -= dt; if (this.ghostT <= 0) { this.ghostT = this.ghostEvery; this.addGhost(); } }
  }
  addGhost(alpha) { this.after.push({ x: this.x + this.dx, y: this.y + this.dy, alt: this.alt, pose: Object.assign({}, this.pose), pname: this.pname, life: .25, max: .25, a: alpha || .5, face: this.face, tint: this.ghostTint }); }
  bodyH() { return (this.spec.monster ? 92 : figHeight(this.spec)) * this.scale; }
  headPos() { const h = this.bodyH(); return [this.x + this.dx, this.y + this.dy - this.alt - h * .95]; }
  center() { const h = this.bodyH(); return [this.x + this.dx + this.face * 4, this.y + this.dy - this.alt - h * .55]; }
  handPos() { const h = this.bodyH(); return [this.x + this.dx + this.face * h * .35, this.y + this.dy - this.alt - h * .62]; }
  draw(c) {
    if (!this.visible) return;
    const bob = (this.flying || this.alt > 0) ? Math.sin(this.t * 2.2) * 3 : 0;
    const P = Object.assign({}, this.pose);
    if (/^(idle|stand|hover|hoverStand|cross)$/.test(this.pname)) { P.bob = Math.sin(this.t * 2.4) * .8; P.sF += Math.sin(this.t * 2.4) * 2; }
    const x = this.x + this.dx, y = this.y + this.dy - this.alt + bob;
    if (this.shadow) {
      const sh = Math.max(.25, 1 - this.alt / 400);
      ell(c, this.x + this.dx, this.y + this.dy + 2, 26 * this.scale * .7 * sh * (this.spec.build === 'big' ? 1.3 : 1) * (this.spec.drawSide === MONSTERS.oozaru.drawSide ? 2.5 : 1), 6 * this.scale * .6 * sh, 0, `rgba(0,0,0,${.22 * sh * this.alpha})`);
    }
    const h = this.bodyH();
    if (this.aura) drawAura(c, x, y + 6, h * 1.05, this.aura, this.t, this.auraK, this.scale);
    for (const a of this.after) {
      drawFighter(c, this.spec, poseRad(a.pose), a.x, a.y - a.alt, this.scale, a.face, { alpha: a.a * (a.life / a.max) * this.alpha, t: this.t, pname: a.pname, filter: a.tint });
    }
    c.save();
    if (this.spin) { const cc = this.center(); c.translate(cc[0], cc[1]); c.rotate(this.spin); c.translate(-cc[0], -cc[1]); }
    drawFighter(c, this.spec, poseRad(P), x, y, this.scale, this.face, {
      alpha: this.alpha, t: this.t, pname: this.pname, expr: this.expr, col: this.col, blink: this.blinkT < 0, mouth: this.mouth, prop: this.prop, ballStars: this.ballStars,
    });
    c.restore();
    if (this.flash > 0 || this.tint) {
      c.save(); c.globalAlpha = this.tint ? .5 : this.flash; c.globalCompositeOperation = 'source-atop';
      c.restore();
    }
    if (this.emote) this.drawEmote(c);
  }
  drawEmote(c) {
    const [hx, hy] = this.headPos();
    const k = Math.min(1, this.emoteT * 6);
    const s = Ease.back(k);
    const x = hx + this.face * 18, y = hy - 30;
    c.save(); c.translate(x, y); c.scale(s, s);
    const e = this.emote;
    if (e === '!' || e === '?' || e === '!?' || e === '...') {
      ell(c, 0, 0, e === '...' ? 26 : 18, 18, 0, '#fff', OUT, 2.5);
      poly(c, [[-6, 14], [-14, 26], [2, 16]], '#fff');
      outlinedText(c, e, 0, 9, 26, e === '!' ? '#e8322a' : '#1a1a2a', '#fff', FONT_D, 'center', 2);
    } else if (e === 'sweat') drawSweat(c, 0, 0, 2.2);
    else if (e === 'anger') drawVein(c, 0, 0, 1.8);
    else if (e === 'heart') { c.fillStyle = '#ff4a7a'; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-18, -6, -8, -20, 0, -8); c.bezierCurveTo(8, -20, 18, -6, 0, 8); c.fill(); }
    else if (e === 'note') outlinedText(c, '♪', 0, 8, 30, '#ffd23a');
    else if (e === 'zzz') outlinedText(c, 'z z', 0, 6, 22, '#9ad0ff');
    else outlinedText(c, e, 0, 8, 22, '#fff');
    c.restore();
  }
  say(e, dur) { this.emote = e; this.emoteT = 0; this.emoteDur = dur || 1.6; }
}

class Stage {
  constructor(bg) {
    this.bg = bg || 'wasteland'; this.actors = []; this.fx = []; this.t = 0;
    this.cam = { x: 0, y: 0, zoom: 1, shake: 0, ox: 480, oy: 300 };
    this.flash = 0; this.flashCol = '#fff'; this.dim = 0; this.speed = 0; this.radial = 0; this.letter = 0; this.tintCol = null; this.tintA = 0;
    this.manga = null; this.groundFx = [];
  }
  add(id, o) { const a = id instanceof Actor ? id : new Actor(id, o); this.actors.push(a); return a; }
  get(key) { return this.actors.find(a => a.id === key); }
  remove(a) { this.actors = this.actors.filter(x => x !== a && x.id !== a); }
  clear() { this.actors = []; this.fx = []; this.groundFx = []; }
  addFx(f) { f.t = 0; f.layer = f.layer == null ? 1 : f.layer; this.fx.push(f); return f; }
  removeFx(f) { this.fx = this.fx.filter(x => x !== f); }
  shake(a, d) { this.cam.shake = Math.max(this.cam.shake, a); this.shakeDecay = d || .4; }
  flashScreen(col, a) { this.flashCol = col || '#fff'; this.flash = a || 1; }
  update(dt) {
    this.t += dt;
    for (const a of this.actors) a.update(dt);
    for (const f of this.fx) { f.t += dt; if (f.update) f.update(f, dt); }
    this.fx = this.fx.filter(f => !(f.dur && f.t >= f.dur));
    this.cam.shake = Math.max(0, this.cam.shake - dt * (this.cam.shake / (this.shakeDecay || .4) + 4));
    this.flash = Math.max(0, this.flash - dt * 3);
  }
  draw(c) {
    c.save();
    const sx = (Math.random() - .5) * this.cam.shake * 2, sy = (Math.random() - .5) * this.cam.shake * 2;
    c.translate(this.cam.ox + sx, this.cam.oy + sy); c.scale(this.cam.zoom, this.cam.zoom); c.translate(-this.cam.ox - this.cam.x, -this.cam.oy - this.cam.y);
    drawBackdrop(c, this.bg, this.t);
    if (this.tintA > 0) { c.fillStyle = this.tintCol; c.globalAlpha = this.tintA; c.fillRect(-200, -200, W + 400, H + 400); c.globalAlpha = 1; }
    for (const f of this.groundFx) drawFx(c, f, this);
    for (const f of this.fx) if (f.layer === 0) drawFx(c, f, this);
    const order = this.actors.slice().sort((a, b) => (a.z || 0) - (b.z || 0) || a.y - b.y);
    for (const a of order) a.draw(c);
    for (const f of this.fx) if (f.layer === 1) drawFx(c, f, this);
    c.restore();
    if (this.dim > 0) { c.fillStyle = `rgba(0,0,0,${this.dim})`; c.fillRect(0, 0, W, H); }
    if (this.speed > 0) drawSpeedLines(c, this.t, '#ffffff', this.speed);
    if (this.radial > 0) drawRadialLines(c, 480, 270, this.t, '#ffffff', this.radial);
    for (const f of this.fx) if (f.layer === 2) drawFx(c, f, this);
    if (this.flash > 0) { c.fillStyle = this.flashCol; c.globalAlpha = Math.min(1, this.flash); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (this.letter > 0) { c.fillStyle = '#000'; c.fillRect(0, 0, W, 60 * this.letter); c.fillRect(0, H - 60 * this.letter, W, 60 * this.letter); }
  }
}

function drawFx(c, f, st) {
  const k = f.dur ? clamp(f.t / f.dur, 0, 1) : 0;
  switch (f.kind) {
    case 'impact': { const s = Ease.out3(Math.min(1, k * 2.5)); c.save(); c.globalAlpha = 1 - k * k; drawImpact(c, f.x, f.y, (f.r || 30) * (.4 + s * .8), f.rot || 0, f.col); c.restore(); break; }
    case 'explosion': drawExplosion(c, f.x, f.y, f.r || 80, k, f.col); break;
    case 'ring': { c.save(); c.globalAlpha = 1 - k; c.strokeStyle = f.col || '#fff'; c.lineWidth = 4 * (1 - k) + 1; c.beginPath(); c.ellipse(f.x, f.y, (f.r || 60) * Ease.out(k), (f.r || 60) * Ease.out(k) * (f.flat || .3), 0, 0, TAU); c.stroke(); c.restore(); break; }
    case 'dust': {
      if (!f.parts) { const rnd = seeded(f.seed || 3); f.parts = []; for (let i = 0; i < (f.n || 8); i++) f.parts.push({ a: (rnd() - .5) * Math.PI * (f.spread || 1) + (f.dir || -Math.PI / 2), v: 30 + rnd() * 80, r: 6 + rnd() * 10 }); }
      c.save(); c.globalAlpha = (1 - k) * .8;
      for (const p of f.parts) { const d = p.v * Ease.out(k); dot(c, f.x + Math.cos(p.a) * d, f.y + Math.sin(p.a) * d * .5, p.r * (1 + k), f.col || '#d8c0a0'); }
      c.restore(); break;
    }
    case 'debris': {
      if (!f.parts) { f.parts = []; for (let i = 0; i < (f.n || 8); i++) f.parts.push({ vx: rand(-160, 160) + (f.vx || 0), vy: rand(-320, -120), r: rand(3, 8), rot: rand(0, 6) }); }
      const tt = f.t;
      for (const p of f.parts) { const x = f.x + p.vx * tt, y = f.y + p.vy * tt + 500 * tt * tt; if (y > (f.ground || GROUND_Y + 30)) continue; c.save(); c.translate(x, y); c.rotate(p.rot + tt * 8); c.fillStyle = f.col || '#8a6a4a'; c.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); c.strokeStyle = OUT; c.lineWidth = 1.5; c.strokeRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); c.restore(); }
      break;
    }
    case 'crater': { c.save(); c.globalAlpha = .85; ell(c, f.x, f.y, f.r, f.r * .26, 0, 'rgba(90,55,25,.55)', 'rgba(60,35,15,.8)', 3); ell(c, f.x, f.y + 2, f.r * .7, f.r * .16, 0, 'rgba(50,30,10,.45)'); c.restore(); break; }
    case 'orb': drawOrb(c, f.x, f.y, f.r || 10, f.col || '#9fe6ff', st.t); if (f.trail) { c.save(); c.globalAlpha = .4; drawOrb(c, f.x - (f.vx || 0) * .03, f.y - (f.vy || 0) * .03, (f.r || 10) * .7, f.col || '#9fe6ff', st.t); c.restore(); } break;
    case 'beam': drawBeam(c, f.x1, f.y1, f.x2, f.y2, f.w || 30, f.col || '#7fd0ff', st.t, f.spiral); break;
    case 'disc': drawDisc(c, f.x, f.y, f.r || 26, st.t); break;
    case 'slash': drawSlash(c, f.x, f.y, f.s || 1, k, f.rot); break;
    case 'wolf': { const a = k < .2 ? k / .2 : 1 - (k - .2) / .8; drawWolf(c, f.x + (f.vx || 0) * k, f.y, (f.s || 1) * (1 + k * .4), a, f.col); break; }
    case 'twinkle': { const a = Math.sin(k * Math.PI); c.save(); c.globalAlpha = a; drawStar(c, f.x, f.y, 14 * (1 + Math.sin(k * 20) * .2), '#fffbd0', k * 3); c.restore(); break; }
    case 'text': {
      const y = f.y - Ease.out(Math.min(1, k * 2)) * (f.rise == null ? 40 : f.rise);
      c.save(); c.globalAlpha = k > .75 ? (1 - k) * 4 : 1;
      const s = (f.size || 30) * (k < .1 ? .6 + k * 4 : 1);
      outlinedText(c, f.text, f.x, y, s, f.col || '#fff', f.stroke || OUT, f.font || FONT_D);
      c.restore(); break;
    }
    case 'bigtext': {
      const a = k < .1 ? k * 10 : k > .85 ? (1 - k) / .15 : 1;
      c.save(); c.globalAlpha = a; c.translate(f.x || 480, f.y || 120); c.rotate(f.rot || -.04);
      const s = (f.size || 64) * (1 + (1 - Math.min(1, k * 8)) * .4);
      outlinedText(c, f.text, 0, 0, s, f.col || '#ffd23a', f.stroke || '#5a1a0a', FONT_D, 'center', s / 7);
      c.restore(); break;
    }
    case 'charge': {
      const rnd = seeded(Math.floor(st.t * 20));
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i++) { const a = rnd() * TAU, d = (1 - ((st.t * 2 + i / 10) % 1)) * 90; dot(c, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 2.5, rgba(f.col || '#9fe6ff', .9)); }
      c.restore();
      drawOrb(c, f.x, f.y, (f.r || 8) * (0.6 + Math.min(1, f.t / (f.grow || 1)) * .8), f.col || '#9fe6ff', st.t);
      break;
    }
    case 'flashline': { c.save(); c.globalAlpha = 1 - k; c.fillStyle = f.col || '#fff'; c.fillRect(0, f.y - 3, W, 6); c.restore(); break; }
    case 'manga': {
      // painel estilo mangá: moldura com fundo de linhas radiais
      c.save(); const a = k < .1 ? k * 10 : k > .9 ? (1 - k) * 10 : 1; c.globalAlpha = a;
      c.fillStyle = f.bg || '#fff'; c.fillRect(f.x, f.y, f.w, f.h);
      c.beginPath(); c.rect(f.x, f.y, f.w, f.h); c.clip();
      drawRadialLines(c, f.x + f.w / 2, f.y + f.h / 2, st.t, f.lines || '#1a1020', .7);
      if (f.draw) f.draw(c, f, k);
      c.restore();
      c.save(); c.globalAlpha = a; c.strokeStyle = '#1a1020'; c.lineWidth = 6; c.strokeRect(f.x, f.y, f.w, f.h); c.restore();
      break;
    }
    case 'custom': f.draw && f.draw(c, f, k, st); break;
  }
}
