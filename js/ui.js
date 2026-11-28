'use strict';
// =====================================================================
//  UI — diálogos, escolhas, narração, menus, notificações
// =====================================================================
const DBG = { auto: false, delay: .05, choices: [], log: [] };
function dbgAuto(t) { return DBG.auto && t > DBG.delay; }
const PAL = { panel: 'rgba(14,18,46,.94)', panel2: '#1c2354', edge: '#f2a23a', edge2: '#3a4590', ink: '#f6efdc', dim: '#9aa3c7', hi: '#ffd23a', red: '#ff5a4a', ki: '#6fd6ff', hp: '#5ce07a' };

function drawPanel(c, x, y, w, h, o) {
  o = o || {};
  const r = o.r == null ? 10 : o.r;
  c.save();
  c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  c.fillStyle = o.fill || PAL.panel; c.fill();
  c.lineWidth = o.lw || 3; c.strokeStyle = o.edge || PAL.edge; c.stroke();
  c.beginPath(); c.roundRect ? c.roundRect(x + 5, y + 5, w - 10, h - 10, Math.max(2, r - 4)) : c.rect(x + 5, y + 5, w - 10, h - 10);
  c.lineWidth = 1.2; c.strokeStyle = o.edge2 || PAL.edge2; c.stroke();
  c.restore();
}
function txt(c, s, x, y, size, col, align, font, base) {
  c.font = `${size}px ${font || FONT_B}`; c.fillStyle = col || PAL.ink; c.textAlign = align || 'left'; c.textBaseline = base || 'alphabetic'; c.fillText(s, x, y);
}
function bar(c, x, y, w, h, k, col, back) {
  c.fillStyle = back || 'rgba(0,0,0,.55)'; c.fillRect(x, y, w, h);
  c.fillStyle = col; c.fillRect(x, y, w * clamp(k, 0, 1), h);
  c.strokeStyle = '#0a0a18'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
}

const NAMES = {}; // apelidos especiais por id
function whoSpec(who) {
  if (!who) return null;
  if (typeof who === 'object') return who;
  if (typeof S !== 'undefined' && S) {
    if (who === 'yamcha' && S.look && SPECS[S.look]) return SPECS[S.look];
    if (S.portraits && S.portraits[who] && SPECS[S.portraits[who]]) return SPECS[S.portraits[who]];
  }
  return SPECS[who] || null;
}

// ---------------------------------------------------------------- caixa de diálogo
class DialogBox {
  constructor(who, text, o) {
    o = o || {};
    this.spec = whoSpec(who); this.who = who;
    this.name = o.name || (this.spec ? this.spec.name : '');
    this.text = text; this.expr = o.expr || 'normal'; this.side = o.side || 'left';
    this.shown = 0; this.done = false; this.t = 0; this.hold = !!o.hold; this.cps = o.cps || 48;
    this.thought = !!o.thought; this.shake = o.shake || 0; this.big = !!o.big;
    this.lines = null; this.res = null; this.closed = false; this.sfxN = 0;
  }
  layout(c) {
    const hasP = !!this.spec;
    this.tx = hasP && this.side === 'left' ? 178 : 48;
    this.tw = hasP ? 920 - 178 - 18 : 860;
    c.font = `${this.big ? 28 : 22}px ${FONT_B}`;
    this.lines = wrapText(c, this.text, this.tw);
  }
  update(dt, top) {
    this.t += dt;
    if (!this.done) {
      const before = Math.floor(this.shown);
      this.shown += dt * this.cps * (Input.held.ok ? 3 : 1);
      if (Math.floor(this.shown) !== before && ++this.sfxN % 3 === 0 && this.text[before] !== ' ') Sfx.play('text');
      if (this.shown >= this.text.length) { this.shown = this.text.length; this.done = true; }
    }
    if (!top) return;
    if (dbgAuto(this.t)) { DBG.log.push((this.name || '') + ': ' + this.text); this.shown = this.text.length; this.done = true; if (!this.hold) { this.close(); return; } }
    const clicked = Input.mouse.click && Input.mouse.y > 300;
    if (Input.hit.ok || clicked || (Input.hit.back && this.done)) {
      if (clicked) Input.mouse.click = false;
      if (!this.done && this.t > 0.08) { this.shown = this.text.length; this.done = true; }
      else if (this.done && !this.hold) { this.close(); }
    }
  }
  close() { if (this.closed) return; this.closed = true; UI.remove(this); this.res && this.res(); }
  draw(c) {
    if (!this.lines) this.layout(c);
    const x = 20, y = 384, w = 920, h = 140;
    const sk = this.shake ? (Math.random() - .5) * this.shake : 0;
    c.save(); c.translate(sk, 0);
    drawPanel(c, x, y, w, h, this.thought ? { fill: 'rgba(30,24,60,.92)', edge: '#9a8ad8' } : null);
    if (this.spec) {
      const px = this.side === 'left' ? x + 14 : x + w - 14 - 128, py = y + 6;
      c.save();
      c.fillStyle = '#2a3270'; c.fillRect(px, py, 128, 128);
      const g = c.createLinearGradient(0, py, 0, py + 128); g.addColorStop(0, '#5a6ad0'); g.addColorStop(1, '#1e2456'); c.fillStyle = g; c.fillRect(px, py, 128, 128);
      const talking = !this.done && Math.floor(this.t * 9) % 2 === 0;
      drawPortrait(c, this.spec, px + 64, py + 64 + 4, 128, this.expr, this.t, { talk: talking, blink: (this.t % 3.4) > 3.25, bob: this.expr === 'happy' ? Math.abs(Math.sin(this.t * 8)) * -2 : 0 });
      c.strokeStyle = PAL.edge; c.lineWidth = 3; c.strokeRect(px, py, 128, 128);
      c.restore();
    }
    if (this.name) {
      const nx = this.spec && this.side === 'right' ? x + w - 250 : x + 24;
      c.font = `24px ${FONT_D}`; const nw = Math.max(120, c.measureText(this.name).width + 36);
      drawPanel(c, nx, y - 30, nw, 36, { r: 8, fill: '#f2851c', edge: '#5a1e06', edge2: 'rgba(255,255,255,.35)', lw: 3 });
      outlinedText(c, this.name, nx + nw / 2, y - 3, 24, '#fff', '#5a1e06', FONT_D, 'center', 4);
    }
    // texto
    let n = Math.floor(this.shown);
    const lh = this.big ? 34 : 29;
    const tx = this.spec && this.side === 'right' ? 48 : this.tx;
    c.font = `${this.big ? 28 : 22}px ${FONT_B}`; c.textAlign = 'left'; c.fillStyle = this.thought ? '#d8d0ff' : PAL.ink;
    let yy = y + 40;
    for (const line of this.lines) {
      if (n <= 0) break;
      const part = line.slice(0, n); n -= line.length + 1;
      c.fillText(part, tx, yy); yy += lh;
    }
    if (this.done && !this.hold) { const b = Math.sin(this.t * 6) * 3; poly(c, [[x + w - 34, y + h - 26 + b], [x + w - 18, y + h - 26 + b], [x + w - 26, y + h - 16 + b]], PAL.hi); }
    c.restore();
  }
}

// ---------------------------------------------------------------- escolhas
class ChoiceBox {
  constructor(options, o) {
    o = o || {};
    this.opts = options; this.sel = o.sel || 0; this.t = 0; this.res = null; this.cancel = o.cancel; this.title = o.title;
    this.x = o.x; this.y = o.y; this.w = o.w; this.center = o.center;
  }
  update(dt, top) {
    this.t += dt; if (!top) return;
    if (dbgAuto(this.t)) { const c = DBG.choices.length ? DBG.choices.shift() : 0; DBG.log.push('>> ' + this.opts[Math.min(c, this.opts.length - 1)]); this.finish(Math.min(c, this.opts.length - 1)); return; }
    if (this.t < .12) return;
    const n = this.opts.length;
    if (Input.hit.up) { this.sel = (this.sel - 1 + n) % n; Sfx.play('blip'); }
    if (Input.hit.down) { this.sel = (this.sel + 1) % n; Sfx.play('blip'); }
    if (Input.hit.ok) { Sfx.play('ok'); this.finish(this.sel); }
    else if ((Input.hit.back || Input.hit.menu) && this.cancel != null) { Sfx.play('back'); this.finish(this.cancel); }
  }
  finish(i) { UI.remove(this); this.res && this.res(i); }
  draw(c) {
    c.font = `21px ${FONT_B}`;
    const w = this.w || Math.min(820, Math.max(320, ...this.opts.map(o => c.measureText(o).width + 70)));
    const lh = 38, h = this.opts.length * lh + 24 + (this.title ? 34 : 0);
    const x = this.x != null ? this.x : (this.center ? (W - w) / 2 : W - w - 30);
    const y = this.y != null ? this.y : (this.center ? (H - h) / 2 : 372 - h);
    drawPanel(c, x, y, w, h);
    let yy = y + 14;
    if (this.title) { outlinedText(c, this.title, x + w / 2, yy + 22, 24, PAL.hi, OUT, FONT_D, 'center', 4); yy += 34; }
    this.opts.forEach((o, i) => {
      const ry = yy + i * lh;
      const sel = i === this.sel;
      if (sel) { c.fillStyle = 'rgba(242,162,58,.25)'; c.fillRect(x + 10, ry, w - 20, lh - 4); drawDragonBall(c, x + 28, ry + lh / 2 - 2, 9, 4, true); }
      txt(c, o, x + 48, ry + 26, 21, sel ? '#fff' : PAL.dim);
      Hit.add(x + 10, ry, w - 20, lh - 4, () => { if (this.t > .12) { Sfx.play('ok'); this.finish(i); } }, () => { if (this.sel !== i) { this.sel = i; Sfx.play('blip'); } });
    });
  }
}

// ---------------------------------------------------------------- narração (tela cheia)
class Narration {
  constructor(text, o) {
    o = o || {}; this.text = text; this.shown = 0; this.done = false; this.t = 0; this.res = null; this.bgA = o.bgA == null ? 1 : o.bgA; this.size = o.size || 26; this.col = o.col || PAL.ink;
  }
  update(dt, top) {
    this.t += dt;
    if (!this.done) { this.shown += dt * 38 * (Input.held.ok ? 3 : 1); if (this.shown >= this.text.length) { this.shown = this.text.length; this.done = true; } }
    if (!top) return;
    if (dbgAuto(this.t)) { DBG.log.push('[N] ' + this.text); UI.remove(this); this.res && this.res(); return; }
    if (Input.hit.ok || Input.mouse.click) { Input.mouse.click = false; if (!this.done && this.t > .1) { this.shown = this.text.length; this.done = true; } else if (this.done) { UI.remove(this); this.res && this.res(); } }
  }
  draw(c) {
    c.fillStyle = `rgba(4,5,14,${this.bgA})`; c.fillRect(0, 0, W, H);
    c.font = `${this.size}px ${FONT_B}`;
    const lines = wrapText(c, this.text, 720);
    let n = Math.floor(this.shown);
    const lh = this.size * 1.45; let y = H / 2 - (lines.length - 1) * lh / 2;
    c.textAlign = 'center'; c.fillStyle = this.col;
    for (const l of lines) { if (n <= 0) break; c.fillText(l.slice(0, n), W / 2, y); n -= l.length + 1; y += lh; }
    if (this.done) { const b = Math.sin(this.t * 6) * 3; poly(c, [[W / 2 - 8, H - 50 + b], [W / 2 + 8, H - 50 + b], [W / 2, H - 40 + b]], PAL.hi); }
  }
}

// ---------------------------------------------------------------- cartão de capítulo
class TitleCard {
  constructor(title, sub, o) { this.title = title; this.sub = sub || ''; this.t = 0; this.res = null; this.dur = (o && o.dur) || 3.6; this.stars = (o && o.stars) || 4; }
  update(dt, top) { this.t += dt; if ((top && this.t > .6 && (Input.hit.ok || Input.mouse.click)) || this.t > this.dur || (top && dbgAuto(this.t))) { Input.mouse.click = false; UI.remove(this); this.res && this.res(); } }
  draw(c) {
    const a = Math.min(1, this.t * 3, (this.dur - this.t) * 3);
    c.save(); c.globalAlpha = clamp(a, 0, 1);
    c.fillStyle = '#05060f'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(480, 270, 10, 480, 270, 420); g.addColorStop(0, 'rgba(242,133,28,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    drawDragonBall(c, 480, 170, 46 + Math.sin(this.t * 2) * 2, this.stars);
    const k = Ease.out3(Math.min(1, this.t * 1.5));
    outlinedText(c, this.title, 480, 300 + (1 - k) * 30, 54, '#ffd23a', '#5a1a0a', FONT_D, 'center', 9);
    txt(c, this.sub, 480, 350, 24, PAL.ink, 'center');
    c.restore();
  }
}

// ---------------------------------------------------------------- notificações
class Toast {
  constructor(text, o) { this.text = text; this.t = 0; this.dur = (o && o.dur) || 2.6; this.col = (o && o.col) || PAL.hi; this.icon = o && o.icon; }
}

// ---------------------------------------------------------------- tela de nível
class LevelUpBox {
  constructor(unit, lvl) {
    this.u = unit; this.lvl = lvl; this.sel = 0; this.t = 0; this.res = null;
    this.opts = [
      { k: 'str', name: 'FORÇA', desc: 'Golpes físicos mais fortes.', col: '#ff6a4a' },
      { k: 'spd', name: 'VELOCIDADE', desc: 'Esquiva e chance de atacar mais de uma vez.', col: '#6ad0ff' },
      { k: 'kip', name: 'KI', desc: 'Ataques de energia mais fortes. Mais Ki.', col: '#ffd23a' },
      { k: 'tec', name: 'TÉCNICA', desc: 'Mais cartas de estrela alta e novas técnicas.', col: '#c08aff' },
    ];
  }
  update(dt, top) {
    this.t += dt; if (!top) return;
    if (dbgAuto(this.t)) { this.finish(0); return; }
    if (this.t < .5) return;
    if (Input.hit.left || Input.hit.up) { this.sel = (this.sel + 3) % 4; Sfx.play('blip'); }
    if (Input.hit.right || Input.hit.down) { this.sel = (this.sel + 1) % 4; Sfx.play('blip'); }
    if (Input.hit.ok) this.finish(this.sel);
  }
  finish(i) { Sfx.play('ok'); UI.remove(this); this.res && this.res(this.opts[i].k); }
  draw(c) {
    c.fillStyle = 'rgba(4,6,20,.86)'; c.fillRect(0, 0, W, H);
    const k = Ease.back(Math.min(1, this.t * 2.5));
    outlinedText(c, `NÍVEL ${this.lvl}!`, 480, 90 * k, 60, '#ffd23a', '#5a1a0a', FONT_D, 'center', 9);
    txt(c, 'Todos os atributos sobem. Escolha o que priorizar:', 480, 135, 22, PAL.ink, 'center');
    this.opts.forEach((o, i) => {
      const x = 60 + i * 215, y = 170, w = 195, h = 250;
      const sel = i === this.sel;
      drawPanel(c, x, y - (sel ? 10 : 0), w, h, { edge: sel ? o.col : PAL.edge2, lw: sel ? 4 : 2 });
      outlinedText(c, o.name, x + w / 2, y + 48 - (sel ? 10 : 0), 30, o.col, OUT, FONT_D, 'center', 5);
      c.font = `18px ${FONT_B}`; const lines = wrapText(c, o.desc, w - 30);
      lines.forEach((l, j) => txt(c, l, x + w / 2, y + 90 + j * 24 - (sel ? 10 : 0), 18, PAL.ink, 'center'));
      const cur = this.u[o.k];
      txt(c, fmt(cur), x + w / 2, y + 190 - (sel ? 10 : 0), 22, PAL.dim, 'center');
      txt(c, sel ? '+10%' : '+4%', x + w / 2, y + 222 - (sel ? 10 : 0), 26, sel ? o.col : PAL.dim, 'center', FONT_D);
      Hit.add(x, y - 10, w, h + 10, () => { if (this.t > .5) this.finish(i); }, () => { if (this.sel !== i) { this.sel = i; Sfx.play('blip'); } });
    });
    const u = this.u, ch = this.opts[this.sel].k, nxt = ['str', 'spd', 'kip', 'tec'].reduce((o, s) => (o[s] = u[s] * (s === ch ? 1.10 : 1.04), o), {});
    txt(c, `Poder de luta: ${fmt(plOf(u))}  →  ${fmt(plOf(nxt))}`, 480, 452, 20, PAL.ki, 'center', FONT_D);
    txt(c, '← → escolher   ·   Enter confirmar', 480, 486, 18, PAL.dim, 'center');
  }
}

// ---------------------------------------------------------------- painel livre (status, ajuda etc.)
class InfoPanel {
  constructor(drawFn, o) { this.fn = drawFn; this.t = 0; this.res = null; this.o = o || {}; }
  update(dt, top) { this.t += dt; if (top && dbgAuto(this.t)) { UI.remove(this); this.res && this.res(); return; } if (!top || this.t < .2) return; if (Input.hit.ok || Input.hit.back || Input.hit.menu || Input.mouse.click) { Input.mouse.click = false; Sfx.play('back'); UI.remove(this); this.res && this.res(); } }
  draw(c) { c.fillStyle = 'rgba(4,6,20,.82)'; c.fillRect(0, 0, W, H); this.fn(c, this.t); txt(c, 'Enter / Esc para voltar', 480, 520, 16, PAL.dim, 'center'); }
}

// ---------------------------------------------------------------- gerente
const UI = {
  stack: [], toasts: [], fadeA: 0, fadeCol: '#000',
  push(w) { this.stack.push(w); return w; },
  remove(w) { this.stack = this.stack.filter(x => x !== w); },
  blocking() { return this.stack.length > 0; },
  clear() { this.stack = []; },
  update(dt) {
    const top = this.stack[this.stack.length - 1];
    for (const w of this.stack.slice()) w.update(dt, w === top);
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter(t => t.t < t.dur);
  },
  draw(c) {
    for (const w of this.stack) w.draw(c);
    this.toasts.forEach((t, i) => {
      const a = Math.min(1, t.t * 5, (t.dur - t.t) * 3);
      c.save(); c.globalAlpha = clamp(a, 0, 1);
      c.font = `22px ${FONT_D}`; const w = c.measureText(t.text).width + 60;
      const y = 18 + i * 52 - (1 - Math.min(1, t.t * 5)) * 20;
      drawPanel(c, (W - w) / 2, y, w, 42, { r: 21, edge: t.col });
      if (t.icon) drawDragonBall(c, (W - w) / 2 + 22, y + 21, 11, t.icon, true);
      outlinedText(c, t.text, W / 2 + (t.icon ? 10 : 0), y + 30, 22, t.col, OUT, FONT_D, 'center', 4);
      c.restore();
    });
    if (this.fadeA > 0) { c.fillStyle = this.fadeCol; c.globalAlpha = clamp(this.fadeA, 0, 1); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  },
  toast(text, o) { this.toasts.push(new Toast(text, o)); if (this.toasts.length > 4) this.toasts.shift(); },
  // promessas
  say(who, text, o) { return new Promise(res => { const d = new DialogBox(who, text, o); d.res = res; this.push(d); }); },
  choose(options, o) { return new Promise(res => { const b = new ChoiceBox(options, o); b.res = res; this.push(b); }); },
  narrate(text, o) { return new Promise(res => { const n = new Narration(text, o); n.res = res; this.push(n); }); },
  title(t, s, o) { return new Promise(res => { const n = new TitleCard(t, s, o); n.res = res; this.push(n); }); },
  levelUp(u, l) { return new Promise(res => { const n = new LevelUpBox(u, l); n.res = res; this.push(n); }); },
  info(fn, o) { return new Promise(res => { const n = new InfoPanel(fn, o); n.res = res; this.push(n); }); },
  fade(to, dur, col) { if (col) this.fadeCol = col; return tween(this, { fadeA: to }, dur == null ? .5 : dur); },
};
