'use strict';
// =====================================================================
//  BATALHA — Kaioken do Yamcha, carta especial com escolha de técnica,
//  Sokidan: Algema (prende o inimigo) e os golpes exclusivos do Kaioken
// =====================================================================

// ---------------------------------------------------------------- escolha de técnica (carta especial)
class TechPick {
  constructor(b, card) {
    this.b = b; this.card = card; this.t = 0; this.res = null;
    this.list = playerTechs(b.player);
    this.left = b.player.ki - b.cardKi(b.sel);
    this.sel = Math.max(0, this.list.findIndex(t => this.ok(t)));
  }
  ok(t) { return techCost(t, this.card.star) <= this.left; }
  update(dt, top) {
    this.t += dt; if (!top) return;
    if (dbgAuto(this.t)) { const t = this.list.filter(x => this.ok(x)).sort((a, b) => TECHS[b].base - TECHS[a].base)[0]; this.finish(t || null); return; }
    if (this.t < .2) return;
    const n = this.list.length;
    if (Input.hit.up || Input.hit.left) { this.sel = (this.sel - 1 + n) % n; Sfx.play('blip'); }
    if (Input.hit.down || Input.hit.right) { this.sel = (this.sel + 1) % n; Sfx.play('blip'); }
    if (Input.hit.ok) { const t = this.list[this.sel]; if (this.ok(t)) { Sfx.play('ok'); this.finish(t); } else { Sfx.play('deny'); this.flash = .5; } }
    else if (Input.hit.back || Input.hit.menu) { Sfx.play('back'); this.finish(null); }
    if (this.flash > 0) this.flash -= dt;
  }
  finish(t) { UI.remove(this); this.res && this.res(t); }
  draw(c) {
    const n = this.list.length, lh = 46, w = 640, h = 70 + n * lh, x = (W - w) / 2, y = Math.max(20, 300 - h);
    c.fillStyle = 'rgba(4,6,20,.55)'; c.fillRect(0, 0, W, H);
    drawPanel(c, x, y, w, h, { edge: '#e2a21c' });
    outlinedText(c, `CARTA ESPECIAL ★${this.card.star}`, x + w / 2, y + 34, 26, '#ffd23a', OUT, FONT_D, 'center', 4);
    txt(c, `Escolha a técnica · Ki disponível: ${Math.floor(this.left)}`, x + w / 2, y + 56, 15, this.flash > 0 ? PAL.red : PAL.dim, 'center');
    this.list.forEach((t, i) => {
      const T = TECHS[t], ry = y + 66 + i * lh, ok = this.ok(t), sel = i === this.sel;
      if (sel) { c.fillStyle = ok ? 'rgba(242,162,58,.28)' : 'rgba(200,60,60,.22)'; c.fillRect(x + 12, ry, w - 24, lh - 6); }
      c.save(); c.globalAlpha = ok ? 1 : .45;
      drawOrb(c, x + 36, ry + lh / 2 - 3, 9, T.col || '#9fe6ff', this.t);
      outlinedText(c, T.name, x + 58, ry + 22, 20, sel ? '#fff' : PAL.ink, OUT, FONT_D, 'left', 3);
      c.font = `13px ${FONT_B}`; txt(c, (wrapText(c, T.desc || '', 380)[0] || ''), x + 58, ry + 38, 13, PAL.dim);
      outlinedText(c, `${techCost(t, this.card.star)} KI`, x + w - 30, ry + 28, 20, ok ? PAL.ki : PAL.red, OUT, FONT_D, 'right', 3);
      c.restore();
      Hit.add(x + 12, ry, w - 24, lh - 6, () => { this.sel = i; if (ok) { Sfx.play('ok'); this.finish(t); } else Sfx.play('deny'); }, () => { if (this.sel !== i) { this.sel = i; Sfx.play('blip'); } });
    });
  }
}
Battle.prototype.pickTechFor = async function (card) {
  this.mode = 'busy';
  const t = await new Promise(res => { const w = new TechPick(this, card); w.res = res; UI.push(w); });
  this.mode = 'cards';
  if (!t) return;
  card.tech = t; card.chosen = true;
  this.sel.push(card); Sfx.play('ok');
  if (this.sel.length >= this.nAct) this.toTargets();
  else this.cardSel = this.hand.length; // escolheu: o cursor já vai para LUTAR!
};
// limpar escolhas quando o jogador volta atrás
const _updTargetOrig = Battle.prototype.updTarget;
Battle.prototype.updTarget = function () {
  if (Input.hit.back) { for (const cd of this.sel) if (cd.chosen) { cd.tech = null; cd.chosen = false; } }
  return _updTargetOrig.call(this);
};
const _updCardsOrig = Battle.prototype.updCards;
Battle.prototype.updCards = function () {
  if (Input.hit.back && this.sel.length) { const cd = this.sel[this.sel.length - 1]; if (cd.chosen) { cd.tech = null; cd.chosen = false; } }
  return _updCardsOrig.call(this);
};

// ---------------------------------------------------------------- Kaioken do Yamcha (botão próprio)
Battle.prototype.toggleKaioken = async function () {
  const p = this.player; if (!p) return;
  if (this.kk === 3) {
    this.kk = 0; delete p.buffs.kaioken; Sfx.play('back');
    this.setMsg('Yamcha desfaz o Kaioken e respira fundo.');
  } else {
    const lvl = this.kk === 0 ? 2 : 3, cost = p.maxHp * (lvl === 2 ? .2 : .3);
    if (p.hp <= cost) { Sfx.play('deny'); this.setMsg(`Vida baixa demais: o Kaioken${lvl === 3 ? ' triplo' : ''} rasgaria o corpo do Yamcha.`); return; }
    this.kk = lvl; this.kkUsed = Math.max(this.kkUsed, lvl);
    p.buffs.kaioken = { mul: lvl, lvl, turns: 9999, pk: 1 };
    this.kkFx = { t: 0, lvl }; this.fpShake = lvl === 3 ? 18 : 12; Sfx.play('aura'); Sfx.play('charge', .6);
    this.setMsg(lvl === 2 ? 'KAIOKEN! Poder de luta x2 — custa 20% da vida a cada rodada.' : 'KAIOKEN... TRIPLO! Poder de luta x3 — custa 30% da vida a cada rodada!');
  }
  this.nAct = this.nActions();
};
Battle.prototype.kaiokenCost = async function () {
  const p = this.player; if (!p || p.hp <= 0) return;
  const lvl = Math.max(this.kk, this.kkUsed); this.kkUsed = this.kk;
  if (!lvl) return;
  const cost = Math.round(p.maxHp * (lvl >= 3 ? .3 : .2));
  if (p.hp - cost <= 0) {
    p.hp = 1; this.kk = 0; this.kkUsed = 0; delete p.buffs.kaioken;
    this.setMsg('O corpo do Yamcha não aguenta mais: o Kaioken se desfaz!'); Sfx.play('fall'); this.fpShake = 14; await sleep(1);
  } else {
    p.hp -= cost; this.fpShake = 6; Sfx.play('punch', .5);
    this.setMsg(`O Kaioken cobra o preço: -${cost} de vida.`); await sleep(.7);
  }
};

// ---------------------------------------------------------------- desenho extra: aura do Kaioken, presos pela Sokidan
const _drawOrigKK = Battle.prototype.draw;
Battle.prototype.draw = function (c) {
  _drawOrigKK.call(this, c);
  const t = this.t;
  if (this.view === 'fp') {
    for (const [i, e] of this.alive(this.enemies).entries()) if (e.buffs.held) drawHeldRings(c, this.enemyPos(i, this.alive(this.enemies).length), 250, 120, t);
    if (this.kk && this.mode !== 'victory') {
      c.save(); c.globalCompositeOperation = 'lighter';
      const pulse = .5 + Math.sin(t * (this.kk >= 3 ? 14 : 8)) * .5;
      c.strokeStyle = `rgba(255,${this.kk >= 3 ? 40 : 70},40,${.5 + pulse * .4})`; c.lineWidth = 4 + pulse * 3; c.strokeRect(26, 402, 116, 116);
      c.restore();
      if (this.kk >= 3) { c.save(); c.globalAlpha = .06 + pulse * .05; c.fillStyle = '#ff1a10'; c.fillRect(0, 0, W, H); c.restore(); }
    }
  } else {
    for (const a of [this.L, this.R]) if (a && a.unit && a.unit.buffs.held) { const [x, y] = a.center(); drawHeldRings(c, x, y, a.bodyH() * .55, t); }
    if (this.kk >= 3 && this.A && this.A.unit === this.player) kkLightning(c, this.A, t);
  }
  if (this.kkFx) {
    const f = this.kkFx; f.t += 1 / 60;
    const k = f.t / 1.3;
    if (k >= 1) this.kkFx = null;
    else {
      c.save();
      c.globalAlpha = Math.max(0, .55 - k * .6); c.fillStyle = '#ff2a1a'; c.fillRect(0, 0, W, H);
      c.globalAlpha = k < .15 ? k / .15 : k > .8 ? (1 - k) / .2 : 1;
      c.translate(480, 200); c.rotate(-.05); const s = 1 + (1 - Math.min(1, k * 6)) * .5; c.scale(s, s);
      outlinedText(c, f.lvl >= 3 ? 'KAIOKEN... x3!!' : 'KAIOKEN!', 0, 0, f.lvl >= 3 ? 84 : 78, '#ff5a3a', '#2a0404', FONT_D, 'center', 12);
      c.restore();
    }
  }
};
function drawHeldRings(c, x, y, r, t) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const a = t * (2.4 + i * .7) + i * 2.1;
    c.strokeStyle = `rgba(168,236,255,${.55 - i * .12})`; c.lineWidth = 5 - i;
    c.beginPath(); c.ellipse(x, y + (i - 1) * r * .35, r * (.8 - i * .1), r * .22, Math.sin(a) * .25, 0, TAU); c.stroke();
    dot(c, x + Math.cos(a) * r * (.8 - i * .1), y + (i - 1) * r * .35 + Math.sin(a) * r * .22, 6, 'rgba(220,250,255,.95)');
  }
  c.restore();
}
function kkLightning(c, A, t) {
  const [x, y] = A.center(), h = A.bodyH();
  const rnd = seeded(Math.floor(t * 18));
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,120,110,.85)'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    let px = x + (rnd() - .5) * h * .9, py = y - h * .5 + rnd() * h * .2;
    c.beginPath(); c.moveTo(px, py);
    for (let k = 0; k < 5; k++) { px += (rnd() - .5) * 26; py += h * .16; c.lineTo(px, py); }
    c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- Sokidan: Algema
Battle.prototype.animTrap = async function (A, T, card, tech, out) {
  const st = this.stage, dir = A.face;
  A.setPose('castUp', 20); Sfx.play('charge');
  const [hx, hy] = A.headPos();
  const o = st.addFx({ kind: 'orb', x: hx + dir * 10, y: hy - 40, r: 8, col: '#a8ecff', trail: 1 });
  await tween(o, { r: 16 }, .4, 'out');
  st.addFx({ kind: 'bigtext', text: 'SOKIDAN: ALGEMA!', x: 480, y: 110, size: 50, dur: 1.1, layer: 2, col: '#cff4ff', stroke: '#0a2a4a' });
  A.setPose('point', 20);
  const [tx, ty] = T.center(), R = T.bodyH() * .6;
  await tween(o, { x: tx - dir * R, y: ty - R * .4 }, .3, 'in');
  for (let k = 0; k <= 20; k++) { const a = Math.PI + k / 20 * TAU * 2; o.x = tx + Math.cos(a) * R; o.y = ty + Math.sin(a) * R * .35; if (k % 5 === 0) Sfx.play('ki', .5); await sleep(.028); }
  st.removeFx(o);
  if (out.res === 'resist') {
    T.setPose('powerup', 20); st.addFx({ kind: 'ring', x: tx, y: ty, r: 140, flat: .5, dur: .4 }); Sfx.play('block');
    st.addFx({ kind: 'text', text: `${T.unit.name} já conhece o truque e se solta!`, x: 480, y: 90, size: 24, dur: 1.8, layer: 2, rise: 0 });
    await sleep(1.1);
  } else {
    T.unit.buffs.held = { mul: 1, turns: 2 }; T.unit.buffs.heldCD = { mul: 1, turns: 4 };
    T.setPose('shake', 20); Sfx.play('ding'); st.shake(4, .4);
    st.addFx({ kind: 'bigtext', text: 'PRESO!', x: T.x, y: T.headPos()[1] - 30, size: 46, dur: 1.1, layer: 2, col: '#a8ecff', stroke: '#0a2a4a' });
    st.addFx({ kind: 'text', text: `${T.unit.name} não consegue se mexer por uma rodada!`, x: 480, y: 160, size: 22, dur: 1.8, layer: 2, rise: 0, font: FONT_B });
    await sleep(1.2);
  }
  await this.returnHome(A, T);
};

// ---------------------------------------------------------------- Kaioken: blocos de animação
const KK_GHOST = 'brightness(1.2) sepia(1) saturate(7) hue-rotate(-45deg)';
Battle.prototype.kkFlare = async function (A, kk, big) {
  const st = this.stage, [x, y] = A.center();
  A.aura = '#ff3a3a'; A.auraK = kk >= 3 ? 1.6 : 1.2; A.ghostTint = KK_GHOST;
  st.addFx({ kind: 'ring', x, y, r: big ? 300 : 160, flat: .55, dur: .4, col: '#ff4a3a' });
  if (kk >= 3) st.addFx({ kind: 'ring', x, y, r: big ? 420 : 240, flat: .45, dur: .55, col: '#ffb0a0' });
  st.tintCol = '#ff2a1a'; st.tintA = kk >= 3 ? .3 : .17; tween(st, { tintA: 0 }, .5);
  Sfx.play('aura', .8); st.shake(kk >= 3 ? 6 : 3, .3);
  await sleep(big ? .3 : .12);
};
Battle.prototype.kkHit = async function (A, T, out, i, n, tier, o) {
  const st = this.stage, r = await this.contact(A, T, out, i, n, Math.min(7, tier), o);
  if (r === 'hit') {
    const [cx, cy] = T.center();
    st.addFx({ kind: 'impact', x: cx + (o && o.dx || 0), y: cy + (o && o.dy || 0), r: 30 + tier * 9, rot: rand(0, 3), dur: .3, col: '#ff6a4a' });
    st.addFx({ kind: 'ring', x: cx, y: cy, r: 60 + tier * 16, flat: .8, dur: .3, col: '#ff5a3a' });
    st.shake(2 + tier, .25);
  }
  return r;
};
Battle.prototype.kkBlink = async function (A, x, alt, face) {
  const st = this.stage;
  Sfx.play('zanzoken'); A.addGhost(.8);
  st.addFx({ kind: 'custom', dur: .18, draw: (c, f, k) => { c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#ff6a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(A.x, A.y - A.alt - A.bodyH() * .5); c.lineTo(x, A.y - (alt || 0) - A.bodyH() * .5); c.stroke(); c.restore(); } });
  A.visible = false; await sleep(.05);
  A.x = x; A.alt = alt || 0; if (face) A.face = face; A.visible = true;
};
Battle.prototype.kkRush = async function (A, x, dur, alt) {
  A.setPose('dash', 30); A.ghostEvery = .016; Sfx.play('dash');
  this.stage.speed = Math.max(this.stage.speed, .4);
  await tween(A, alt != null ? { x, alt } : { x }, dur || .14, 'in');
  A.ghostEvery = 0; this.stage.speed = 0;
};
Battle.prototype.kkFlurry = async function (A, T, count, poses) {
  const st = this.stage, dir = A.face;
  for (let i = 0; i < count; i++) {
    A.setPose(poses[i % poses.length], 60);
    const [cx, cy] = T.center();
    st.addFx({ kind: 'impact', x: cx - dir * 6 + rand(-10, 10), y: cy + rand(-24, 20), r: 18, dur: .14, col: i % 2 ? '#ffffff' : '#ff6a4a' });
    Sfx.play('punch', .35); await sleep(.035);
  }
};
Battle.prototype.kkStamp = function (text, kk, y) {
  this.stage.addFx({ kind: 'bigtext', text: kk >= 3 ? text + ' x3' : text, x: 480, y: y || 104, size: kk >= 3 ? 52 : 48, dur: 1.1, layer: 2, col: '#ff6a4a', stroke: '#2a0404' });
};
Battle.prototype.kkEcho = async function (A, T) {
  // Kaioken x3: o eco vermelho do golpe atinge o alvo mais uma vez (efeito visual, sem dano extra)
  const st = this.stage, [cx, cy] = T.center();
  for (let i = 0; i < 3; i++) st.addFx({ kind: 'ring', x: cx, y: cy, r: 140 + i * 90, flat: .5, dur: .45 + i * .1, col: i % 2 ? '#ffd0c0' : '#ff3a2a' });
  st.addFx({ kind: 'explosion', x: cx, y: cy, r: 90, dur: .6, col: '#ff5a3a' });
  st.flashScreen('#ff7a5a', .5); Sfx.play('boom', .7); st.shake(8, .4);
  await sleep(.25);
};

// ---------------------------------------------------------------- Kaioken: 21 golpes corpo a corpo (diferentes dos normais)
Battle.prototype.animMeleeKK = async function (A, T, card, out, kk) {
  const t = card.type === 'tec' ? 'soco' : card.type, s = card.star;
  const dir = A.face, st = this.stage, R = this.reach(T);
  const W2 = d => sleep(d * (kk >= 3 ? .72 : 1));
  await this.kkFlare(A, kk, s >= 5);
  let r = 'hit';
  const done = async () => {
    if (r === 'hit' && kk >= 3) await this.kkEcho(A, T);
    A.ghostEvery = 0; st.speed = 0; st.dim = 0; st.radial = 0; A.spin = 0; A.face = dir; A.alt = Math.max(0, A.alt);
    await sleep(.15); await this.returnHome(A, T);
  };
  const near = (k) => T.x - dir * (k == null ? R : k);
  if (t === 'soco') {
    switch (s) {
      case 1: // Jab Vermelho: dois jabs, um de cada lado
        await this.kkBlink(A, near(), 0, dir); A.setPose('punch2', 60);
        r = await this.kkHit(A, T, out, 0, 2, 2); if (r === 'dodge') break;
        await this.kkBlink(A, T.x + dir * R, 0, -dir); A.setPose('punch', 60);
        r = await this.kkHit(A, T, out, 1, 2, 2); if (r === 'hit') await tween(T, { x: T.x - dir * 16 }, .1);
        A.face = dir; break;
      case 2: // Um-dois-três Kaioken
        await this.kkRush(A, near());
        for (let i = 0; i < 3; i++) { A.setPose(['punch2', 'punch', 'body'][i], 60); r = await this.kkHit(A, T, out, i, 3, 2 + i, { dy: rand(-12, 10) }); if (r === 'dodge') break; await W2(.06); A.x += dir * 6; }
        if (r === 'hit') await tween(T, { x: T.x + dir * 60 }, .18, 'out');
        break;
      case 3: { // Soco Carmesim: punho carregado atravessa a tela
        A.setPose('charge', 20); const [hx, hy] = A.handPos();
        const ch = st.addFx({ kind: 'charge', x: hx, y: hy, r: 10, col: '#ff5a3a', grow: .4, update: f => { const h = A.handPos(); f.x = h[0]; f.y = h[1]; } });
        Sfx.play('charge'); await W2(.35); st.removeFx(ch);
        this.kkStamp('SOCO CARMESIM!', kk);
        await this.kkRush(A, near(R - 10), .1); A.setPose('punch', 60); st.cam.zoom = 1.18; tween(st.cam, { zoom: 1 }, .4);
        r = await this.kkHit(A, T, out, 0, 1, 5);
        if (r === 'hit') { st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 12, dur: .7, spread: 1.4 }); T.ghostEvery = .03; await tween(T, { x: T.x + dir * 170 }, .3, 'out'); T.ghostEvery = 0; }
        break;
      }
      case 4: // Perfurador: gancho no estômago + dois golpes no ar
        await this.kkRush(A, near(R - 6)); A.setPose('body', 60);
        r = await this.kkHit(A, T, out, 0, 3, 4, { dy: 12, pose: 'hitGut' }); if (r === 'dodge') break;
        await tween(T, { alt: 80 }, .14, 'out');
        A.setPose('jump', 40); await tween(A, { alt: 70 }, .1, 'out');
        A.setPose('punch2', 60); r = await this.kkHit(A, T, out, 1, 3, 4, { dy: 0 });
        A.setPose('knee', 60); r = await this.kkHit(A, T, out, 2, 3, 5, { dy: 8, pose: 'hitGut' });
        await Promise.all([tween(T, { alt: 0 }, .16, 'in'), tween(A, { alt: 0 }, .16, 'in')]);
        T.setPose('kneel', 12); st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 8, dur: .6 }); await W2(.3);
        break;
      case 5: // Gancho Escarlate + soco de cima para baixo
        await this.kkRush(A, near(R - 4)); A.setPose('kneel', 40); await W2(.06); A.setPose('uppercut', 60);
        r = await this.kkHit(A, T, out, 0, 2, 5, { dy: -14, pose: 'hitBig' }); if (r === 'dodge') break;
        T.ghostEvery = .03; await tween(T, { alt: 210, spin: -dir * Math.PI * 2 }, .32, 'out'); T.ghostEvery = 0; T.spin = 0;
        await this.kkBlink(A, T.x - dir * 20, 260, dir); A.setPose('axe', 60);
        r = await this.kkHit(A, T, out, 1, 2, 6, { dy: -10 });
        A.alt = 0; A.x = near(); this.kkStamp('GANCHO ESCARLATE!', kk);
        await this.slam(T, 95);
        break;
      case 6: { // Martelo do Lobo Vermelho: três teleportes e um martelo duplo do alto
        st.dim = .3;
        for (const k of [[1, 120], [-1, 40], [1, 200]]) { await this.kkBlink(A, T.x - dir * k[0] * (R + 20), k[1], k[0] > 0 ? dir : -dir); A.setPose('hover', 0); await W2(.08); }
        await this.kkBlink(A, T.x - dir * 18, 300, dir); A.setPose('axeUp', 40); await W2(.1);
        this.kkStamp('MARTELO DO LOBO VERMELHO!', kk);
        const trail = st.addFx({ kind: 'custom', dur: .3, draw: (c, f, k) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k; c.fillStyle = '#ff5a3a'; c.fillRect(A.x - 14, A.y - A.alt - 260, 28, 260); c.restore(); } });
        await tween(A, { alt: 70 }, .14, 'in'); A.setPose('axe', 60);
        r = await this.kkHit(A, T, out, 0, 1, 7, { dy: -24, dodgeAlt: 0 });
        st.removeFx(trail); st.dim = 0;
        if (r === 'hit') { await this.slam(T, 120); st.addFx({ kind: 'debris', x: T.x, y: T.y, n: 18, dur: 1.4 }); }
        await tween(A, { alt: 0 }, .14, 'in');
        break;
      }
      default: { // 7: Soco Meteoro Escarlate
        st.dim = .55; st.speed = .7; st.radial = .4; Sfx.play('aura');
        this.kkStamp('SOCO METEORO ESCARLATE!', kk, 96);
        for (const k of [[1, 140], [-1, 0], [1, 60], [-1, 180]]) { await this.kkBlink(A, T.x - dir * k[0] * (R + 16), k[1], k[0] > 0 ? dir : -dir); A.setPose('idle', 0); await this.kkFlurry(A, T, 2, ['punch', 'punch2']); }
        await this.kkBlink(A, near(R + 120), 0, dir); A.setPose('charge', 30); await W2(.2);
        await this.kkRush(A, near(R - 10), .09); A.setPose('punch', 60);
        st.flashScreen('#ff9a7a', 1); st.cam.zoom = 1.28; tween(st.cam, { zoom: 1 }, .6);
        r = await this.kkHit(A, T, out, 0, 1, 7);
        st.dim = 0; st.speed = 0; st.radial = 0;
        if (r === 'hit') await this.knock(T, dir, 7);
      }
    }
  } else if (t === 'chute') {
    switch (s) {
      case 1: // Rasteira Relâmpago + joelhada
        await this.kkRush(A, near()); A.setPose('lowkick', 60);
        r = await this.kkHit(A, T, out, 0, 2, 2, { dy: 34, dodgeAlt: 70 }); if (r === 'dodge') break;
        await tween(T, { alt: 40 }, .1, 'out'); A.setPose('knee', 60);
        r = await this.kkHit(A, T, out, 1, 2, 3, { dy: 4, pose: 'hitGut' });
        await tween(T, { alt: 0 }, .12, 'in'); T.setPose('down', 30); await W2(.25); T.setPose('kneel', 12);
        break;
      case 2: // Chute frontal + calcanhar giratório
        await this.kkRush(A, near(R + 6)); A.setPose('frontkick', 60);
        r = await this.kkHit(A, T, out, 0, 2, 3); if (r === 'dodge') break;
        A.setPose('spinkick', 40); await tween(A, { spin: -dir * Math.PI * 2 }, .14, 'in'); A.spin = 0;
        r = await this.kkHit(A, T, out, 1, 2, 3, { dy: -14 });
        if (r === 'hit') { st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 10, dur: .7, spread: 1.3 }); await tween(T, { x: T.x + dir * 110 }, .22, 'out'); }
        break;
      case 3: // Chute Tufão: três giros com redemoinho vermelho
        await this.kkRush(A, near(R + 4));
        this.kkStamp('CHUTE TUFÃO!', kk);
        for (let i = 0; i < 3; i++) {
          A.setPose(i % 2 ? 'highkick' : 'spinkick', 50);
          st.addFx({ kind: 'ring', x: A.center()[0], y: A.center()[1], r: 120, flat: .3, dur: .25, col: '#ff6a4a' });
          await tween(A, { spin: -dir * Math.PI * 2 * (i + 1) }, .12, 'lin');
          r = await this.kkHit(A, T, out, i, 3, 3 + i, { dy: [-16, 0, -22][i] }); if (r === 'dodge') break;
        }
        A.spin = 0;
        if (r === 'hit') { await tween(T, { spin: dir * Math.PI * 4, x: T.x + dir * 90 }, .4, 'out'); T.spin = 0; T.setPose('hurt', 10); }
        break;
      case 4: // Joelhada Cometa: voa de longe com a joelhada e emenda dois chutes
        A.setPose('knee', 40); A.ghostEvery = .014; Sfx.play('whoosh');
        await tween(A, { x: near(R - 8), alt: 30 }, .16, 'in'); A.ghostEvery = 0;
        r = await this.kkHit(A, T, out, 0, 3, 4, { dy: 6, pose: 'hitGut' }); if (r === 'dodge') { A.alt = 0; break; }
        await tween(T, { alt: 70 }, .12, 'out');
        A.setPose('highkick', 60); r = await this.kkHit(A, T, out, 1, 3, 4, { dy: -10 });
        A.setPose('axe', 60); await tween(A, { alt: 110 }, .08);
        r = await this.kkHit(A, T, out, 2, 3, 5, { dy: -20 });
        await Promise.all([this.slam(T, 70), tween(A, { alt: 0 }, .16, 'in')]);
        break;
      case 5: // Chute Giratório Aéreo: lança, teleporta acima e gira para baixo
        await this.kkRush(A, near(R + 2)); A.setPose('highkick', 60);
        r = await this.kkHit(A, T, out, 0, 2, 4, { dy: -12, pose: 'hitBig' }); if (r === 'dodge') break;
        await tween(T, { alt: 180 }, .22, 'out');
        await this.kkBlink(A, T.x - dir * 30, 250, dir); A.setPose('spinkick', 40);
        await tween(A, { spin: -dir * Math.PI * 4 }, .16, 'lin'); A.spin = 0;
        r = await this.kkHit(A, T, out, 1, 2, 6, { dy: -16 });
        A.alt = 0; A.x = near(); this.kkStamp('PIÃO VERMELHO!', kk);
        await this.slam(T, 100);
        break;
      case 6: { // Machado Vermelho: chuta para cima e persegue no ar três vezes
        await this.kkRush(A, near(R + 2)); A.setPose('highkick', 60);
        r = await this.kkHit(A, T, out, 0, 4, 4, { dy: -10, pose: 'hitBig' }); if (r === 'dodge') break;
        const alts = [120, 210, 280];
        for (let i = 0; i < 3; i++) {
          await tween(T, { alt: alts[i] }, .12, 'out');
          await this.kkBlink(A, T.x - dir * (i % 2 ? -R : R), alts[i] - 10, i % 2 ? -dir : dir);
          A.setPose(['kick', 'highkick', 'axe'][i], 60);
          r = await this.kkHit(A, T, out, i + 1, 4, 5 + (i === 2 ? 2 : 0), { dy: -8 });
        }
        A.face = dir; this.kkStamp('MACHADO VERMELHO!', kk);
        A.alt = 0; A.x = near(); await this.slam(T, 120);
        st.addFx({ kind: 'debris', x: T.x, y: T.y, n: 16, dur: 1.3 });
        break;
      }
      default: { // 7: Chute Broca Escarlate
        A.setPose('jump', 20); Sfx.play('whoosh');
        await tween(A, { alt: 300, x: A.x - dir * 40 }, .28, 'out');
        A.setPose('drill', 50); A.ghostEvery = .014; st.speed = .8; st.dim = .4;
        this.kkStamp('CHUTE BROCA ESCARLATE!', kk, 96);
        const tor = st.addFx({ kind: 'custom', draw: (c) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(255,${90 + i * 30},70,.5)`; c.lineWidth = 3; c.beginPath(); c.ellipse(A.center()[0], A.center()[1], 36 - i * 6, 14, A.spin * (i + 1), 0, TAU); c.stroke(); } c.restore(); } });
        const sp = tween(A, { spin: dir * Math.PI * 8 }, .42, 'lin');
        await tween(A, { alt: 40, x: near(R - 12) }, .42, 'in'); await sp; A.spin = 0;
        r = await this.kkHit(A, T, out, 0, 1, 7, { dy: -10, pose: 'hitBig', dodgeAlt: 140 });
        st.removeFx(tor); A.ghostEvery = 0; st.speed = 0; st.dim = 0;
        if (r === 'hit') { for (let i = 0; i < 4; i++) st.addFx({ kind: 'ring', x: T.x, y: T.y, r: 180 + i * 80, flat: .25, dur: .5 + i * .1, col: i % 2 ? '#ffffff' : '#ff5a3a' }); await this.slam(T, 130); st.flashScreen('#ffd0c0', .7); }
        await tween(A, { alt: 0 }, .14, 'in');
      }
    }
  } else { // combo
    const n = out.hits || 2;
    switch (s) {
      case 1: // Combo Kaioken: soco-chute-soco num borrão vermelho
        await this.kkRush(A, near());
        for (let i = 0; i < n + 1; i++) { A.setPose(['punch', 'kick', 'punch2'][i % 3], 60); r = await this.kkHit(A, T, out, i, n + 1, 2 + i, { dy: rand(-12, 12) }); if (r === 'dodge') break; await W2(.05); }
        if (r === 'hit') await tween(T, { x: T.x + dir * 50 }, .16, 'out');
        break;
      case 2: // Rasteira + Gancho Carmesim + chute de cima
        await this.kkRush(A, near()); A.setPose('lowkick', 60);
        r = await this.kkHit(A, T, out, 0, 3, 2, { dy: 30, pose: 'hurt' }); if (r === 'dodge') break;
        A.setPose('uppercut', 60); r = await this.kkHit(A, T, out, 1, 3, 4, { dy: -14, pose: 'hitBig' });
        await tween(T, { alt: 130 }, .16, 'out');
        await this.kkBlink(A, T.x - dir * 24, 190, dir); A.setPose('axe', 60);
        r = await this.kkHit(A, T, out, 2, 3, 5, { dy: -18 });
        A.alt = 0; A.x = near(); await this.slam(T, 80);
        break;
      case 3: // Sequência do Lobo: cada golpe vem de um lado
        for (let i = 0; i < n + 1; i++) {
          const side = i % 2 ? -1 : 1;
          await this.kkBlink(A, T.x - dir * side * R, i === n ? 70 : 0, side > 0 ? dir : -dir);
          A.setPose(['punch', 'highkick', 'punch2', 'kick'][i % 4], 60);
          r = await this.kkHit(A, T, out, i, n + 1, 3, { dy: i === n ? -20 : rand(-10, 10) }); if (r === 'dodge') break;
          await W2(.05);
        }
        A.alt = 0; A.face = dir; if (r === 'hit') await tween(T, { x: T.x + dir * 70 }, .2, 'out');
        break;
      case 4: { // Mil Socos Vermelhos
        await this.kkRush(A, near(), .1); A.ghostEvery = .02; st.speed = .5;
        this.kkStamp('MIL SOCOS VERMELHOS!', kk);
        let k = 0;
        for (let i = 0; i < 15; i++) {
          if (i % 4 === 3 && k < n) { A.setPose(i % 2 ? 'punch2' : 'punch', 60); r = await this.kkHit(A, T, out, k, n, k === n - 1 ? 5 : 3, { dy: rand(-16, 16) }); k++; if (r === 'dodge') break; }
          else await this.kkFlurry(A, T, 1, [i % 2 ? 'punch' : 'punch2']);
        }
        while (r !== 'dodge' && k < n) { A.setPose('punch', 60); r = await this.kkHit(A, T, out, k, n, 5); k++; }
        A.ghostEvery = 0; st.speed = 0;
        if (r === 'hit') { T.ghostEvery = .03; await tween(T, { x: T.x + dir * 140 }, .26, 'out'); T.ghostEvery = 0; }
        break;
      }
      case 5: { // Malabarismo Kaioken
        await this.kkRush(A, near()); A.setPose('uppercut', 60);
        r = await this.kkHit(A, T, out, 0, n + 1, 3, { dy: -14, pose: 'hitBig' }); if (r === 'dodge') break;
        let alt = 100;
        for (let i = 1; i <= n; i++) {
          await tween(T, { alt }, .12, 'out');
          await this.kkBlink(A, T.x - dir * (i % 2 ? -R : R) * .8, alt - 10, i % 2 ? -dir : dir);
          A.setPose(i === n ? 'axe' : ['kick', 'punch', 'highkick'][i % 3], 60);
          r = await this.kkHit(A, T, out, i, n + 1, i === n ? 6 : 4, { dy: -10 });
          alt += 60;
        }
        A.face = dir; A.alt = 0; A.x = near(); this.kkStamp('MALABARISMO KAIOKEN!', kk);
        await this.slam(T, 90);
        break;
      }
      case 6: { // Tempestade Kaioken: estrela de teleportes ligada por rastros vermelhos
        const pts = [[-1, 0, 'punch'], [1, 90, 'highkick'], [-1, 160, 'kick'], [1, 40, 'punch2'], [0, 220, 'axe']];
        const lines = st.addFx({ kind: 'custom', layer: 1, pts: [], draw: (c, f) => { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,90,60,.7)'; c.lineWidth = 3; c.beginPath(); f.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); } });
        const m = Math.max(n, 4);
        for (let i = 0; i < m; i++) {
          const [side, alt, pz] = pts[i % pts.length];
          const ax = side === 0 ? T.x - dir * 16 : T.x - dir * side * R;
          await this.kkBlink(A, ax, alt, side === 0 ? dir : side > 0 ? dir : -dir);
          lines.pts.push([A.x, A.y - A.alt - A.bodyH() * .5]);
          A.setPose(pz, 60);
          r = await this.kkHit(A, T, out, i, m, i === m - 1 ? 7 : 4, { dy: alt ? -20 : 0 }); if (r === 'dodge') break;
          await W2(.06);
        }
        st.removeFx(lines); A.alt = 0; A.face = dir; A.x = near();
        if (r === 'hit') { this.kkStamp('TEMPESTADE KAIOKEN!', kk); await this.slam(T, 100); }
        break;
      }
      default: { // 7: Presas do Lobo Vermelho
        st.dim = .6; st.radial = .55; Sfx.play('aura');
        st.addFx({ kind: 'wolf', x: A.x, y: A.center()[1], s: 2.2, vx: dir * 560, dur: .9, col: '#ff5a3a' });
        this.kkStamp('PRESAS DO LOBO VERMELHO!', kk, 96);
        await this.kkRush(A, near(), .1); A.ghostEvery = .016;
        const m = n + 2;
        for (let i = 0; i < m; i++) {
          if (i % 2) await this.kkBlink(A, T.x + dir * R * (i % 4 === 1 ? 1 : -1), i % 3 ? 0 : 80, i % 4 === 1 ? -dir : dir);
          A.setPose(['claw', 'clawB', 'highkick', 'punch2', 'uppercut'][i % 5], 60);
          st.flashScreen(i % 2 ? '#ffffff' : '#ff5a3a', .5);
          st.addFx({ kind: 'slash', x: T.center()[0], y: T.center()[1], s: 1.3, rot: (i % 2 ? .6 : -.6) * dir, dur: .3 });
          r = await this.kkHit(A, T, out, i, m, i === m - 1 ? 7 : 5, { dy: rand(-20, 10) }); if (r === 'dodge') break;
          await W2(.07);
        }
        A.ghostEvery = 0; st.dim = 0; st.radial = 0; A.alt = 0; A.face = dir;
        if (r === 'hit') { st.addFx({ kind: 'wolf', x: T.center()[0], y: T.center()[1], s: 2.6, dur: .7, col: '#ff3a2a' }); await this.knock(T, dir, 7); }
      }
    }
  }
  await done();
};

// técnicas de Ki com o Kaioken: versão vermelha e um nível acima da animação normal
Battle.prototype.animTechKK = async function (A, T, card, tech, out, kk) {
  const st = this.stage;
  await this.kkFlare(A, kk, true);
  this.kkStamp('KAIOKEN ' + tech.name.toUpperCase() + '!', kk, 70);
  const red = mixCol(tech.col || '#9fe6ff', '#ff4a3a', kk >= 3 ? .65 : .5);
  const glow = st.addFx({ kind: 'custom', layer: 0, draw: (c) => { const [x, y] = A.center(); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + Math.sin(st.t * 12) * .1; ell(c, x, y, A.bodyH() * .5, A.bodyH() * .7, 0, 'rgba(255,60,40,.35)'); c.restore(); } });
  const t2 = Object.assign({}, tech, { col: red, name: tech.name });
  const c2 = Object.assign({}, card, { star: Math.min(7, card.star + (kk >= 3 ? 2 : 1)) });
  A.ghostTint = KK_GHOST;
  await this.animTech(A, T, c2, t2, out, true);
  st.removeFx(glow);
  if (out.res === 'hit') { if (kk >= 3) await this.kkEcho(A, T); else { const [cx, cy] = T.center(); st.addFx({ kind: 'ring', x: cx, y: cy, r: 200, flat: .5, dur: .45, col: '#ff5a3a' }); } }
  A.aura = '#ff3a3a';
  await this.returnHome(A, T);
};
function mixCol(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const m = s => Math.round(ch(pa, s) * (1 - k) + ch(pb, s) * k);
  return '#' + [16, 8, 0].map(s => m(s).toString(16).padStart(2, '0')).join('');
}
