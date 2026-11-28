'use strict';
// =====================================================================
//  SYSTEMS — itens, loja, Sentir Ki interativo, pontos de retorno (Ctrl+R)
// =====================================================================

// ---------------------------------------------------------------- itens
const ITEMS = {
  bandage: { name: 'Bandagem', desc: 'Recupera 30% da vida.', hp: .3, price: 40 },
  food: { name: 'Comida em Cápsula', desc: 'Uma refeição completa da Capsule Corp. Recupera 60% da vida.', hp: .6, price: 90 },
  drink: { name: 'Bebida Energética', desc: 'Recupera 60% do Ki.', ki: .6, price: 80 },
  senzu: { name: 'Senzu', desc: 'O feijão mágico do Korin. Recupera toda a vida e todo o Ki.', hp: 1, ki: 1, price: 0 },
};
const ITEM_ORDER = ['senzu', 'food', 'bandage', 'drink'];
function itemCount(k) { return (S && S.items && S.items[k]) || 0; }
function giveItem(k, n, silent) {
  S.items = S.items || {}; S.items[k] = (S.items[k] || 0) + (n || 1);
  if (!silent) UI.toast(`${ITEMS[k].name} x${n || 1}`, { col: PAL.hp });
}
function drawItemIcon(c, k, x, y, s) {
  s = s || 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === 'senzu') { ell(c, 0, 0, 10, 7, -.4, '#7ac84a', OUT, 2); ell(c, -2, -2, 4, 2, -.4, 'rgba(255,255,255,.45)'); c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(0, -1, 6, -4); c.strokeStyle = '#4a8a2a'; c.lineWidth = 1.4; c.stroke(); }
  else if (k === 'food') { c.beginPath(); c.roundRect ? c.roundRect(-12, -7, 24, 14, 7) : c.rect(-12, -7, 24, 14); c.fillStyle = '#f2f2f2'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e8502a'; c.fillRect(-1, -7, 13, 14); c.strokeRect(-1, -7, 13, 14); outlinedText(c, 'CC', -6, 4, 9, '#2a55c9', '#fff', FONT_D, 'center', 2); }
  else if (k === 'drink') { c.fillStyle = '#6fd6ff'; c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, -6); c.lineTo(7, 12); c.lineTo(-7, 12); c.closePath(); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e2e2e2'; c.fillRect(-3, -12, 6, 6); c.strokeRect(-3, -12, 6, 6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-4, -3, 2, 12); }
  else if (k === 'bandage') { ell(c, 0, 0, 11, 8, 0, '#f4ecdc', OUT, 2); ell(c, 0, 0, 4, 3, 0, '#d8ccb8', OUT, 1.4); c.strokeStyle = '#c8bca8'; c.lineWidth = 1; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(0, 0, 7 + i, -2.4, -.8); c.stroke(); } }
  c.restore();
}
function useItem(k, unit) {
  const it = ITEMS[k]; if (!it || itemCount(k) <= 0) return false;
  const u = unit || S.player;
  const hpBefore = u.hp, kiBefore = u.ki;
  if (it.hp) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * it.hp));
  if (it.ki) u.ki = Math.min(u.maxKi, u.ki + Math.round(u.maxKi * it.ki));
  if (u.hp === hpBefore && u.ki === kiBefore) return false;
  S.items[k]--; Sfx.play('heal');
  return { hp: u.hp - hpBefore, ki: Math.round(u.ki - kiBefore) };
}
class ItemBox {
  constructor(o) { this.o = o || {}; this.sel = 0; this.t = 0; this.res = null; this.list = ITEM_ORDER.slice(); }
  update(dt, top) {
    this.t += dt; if (!top) return;
    if (dbgAuto(this.t)) { this.finish(null); return; }
    if (this.t < .12) return;
    const n = this.list.length + 1;
    if (Input.hit.up) { this.sel = (this.sel - 1 + n) % n; Sfx.play('blip'); }
    if (Input.hit.down) { this.sel = (this.sel + 1) % n; Sfx.play('blip'); }
    if (Input.hit.ok) this.pick(this.sel);
    if (Input.hit.back || Input.hit.menu) { Sfx.play('back'); this.finish(null); }
  }
  pick(i) {
    if (i >= this.list.length) { Sfx.play('back'); this.finish(null); return; }
    const k = this.list[i];
    if (itemCount(k) <= 0) { Sfx.play('deny'); return; }
    Sfx.play('ok'); this.finish(k);
  }
  finish(k) { UI.remove(this); this.res && this.res(k); }
  draw(c) {
    c.fillStyle = 'rgba(4,6,20,.7)'; c.fillRect(0, 0, W, H);
    const x = 220, y = 70, w = 520, h = 400;
    drawPanel(c, x, y, w, h);
    outlinedText(c, 'ITENS', x + w / 2, y + 44, 36, PAL.hi, OUT, FONT_D, 'center', 6);
    if (S && S.zeni != null) txt(c, `Zeni: ${fmt(S.zeni)}`, x + w - 24, y + 40, 18, PAL.hi, 'right');
    this.list.forEach((k, i) => {
      const ry = y + 70 + i * 62, sel = i === this.sel, cnt = itemCount(k);
      if (sel) { c.fillStyle = 'rgba(242,162,58,.22)'; c.fillRect(x + 14, ry, w - 28, 56); }
      drawItemIcon(c, k, x + 46, ry + 28, 1.3);
      txt(c, ITEMS[k].name, x + 80, ry + 25, 21, cnt > 0 ? (sel ? '#fff' : PAL.ink) : PAL.dim, 'left', FONT_D);
      txt(c, ITEMS[k].desc, x + 80, ry + 46, 14, PAL.dim);
      txt(c, `x${cnt}`, x + w - 30, ry + 34, 22, cnt > 0 ? PAL.hi : PAL.dim, 'right', FONT_D);
      Hit.add(x + 14, ry, w - 28, 56, () => { if (this.t > .12) this.pick(i); }, () => { if (this.sel !== i) { this.sel = i; Sfx.play('blip'); } });
    });
    const by = y + 70 + this.list.length * 62 + 6, bsel = this.sel === this.list.length;
    if (bsel) { c.fillStyle = 'rgba(242,162,58,.22)'; c.fillRect(x + 14, by, w - 28, 40); }
    txt(c, 'Fechar', x + w / 2, by + 27, 20, bsel ? '#fff' : PAL.dim, 'center', FONT_D);
    Hit.add(x + 14, by, w - 28, 40, () => this.pick(this.list.length));
    if (this.o.inBattle) txt(c, 'Usar um item gasta a sua vez.', x + w / 2, y + h - 14, 14, PAL.dim, 'center');
  }
}
function itemMenu(o) { return new Promise(res => { const b = new ItemBox(o); b.res = res; UI.push(b); }); }
async function fieldItems() {
  for (;;) {
    const k = await itemMenu();
    if (!k) return;
    const r = useItem(k);
    if (!r) { UI.toast('Vida e Ki já estão cheios.', { col: PAL.dim }); continue; }
    UI.toast(`${ITEMS[k].name}: ${r.hp ? '+' + r.hp + ' vida ' : ''}${r.ki ? '+' + r.ki + ' Ki' : ''}`, { col: PAL.hp });
  }
}
async function shopMenu(title) {
  S.zeni = S.zeni || 0;
  for (;;) {
    const goods = ['bandage', 'food', 'drink'];
    const opts = goods.map(k => `${ITEMS[k].name} — ${ITEMS[k].price} zeni (você tem ${itemCount(k)})`).concat(['Sair']);
    const i = await UI.choose(opts, { title: `${title || 'LOJA'} · Zeni: ${fmt(S.zeni)}`, center: true, cancel: opts.length - 1, w: 560 });
    if (i >= goods.length) return;
    const k = goods[i];
    if (S.zeni < ITEMS[k].price) { Sfx.play('deny'); UI.toast('Zeni insuficiente. Ganhe mais lutando.', { col: PAL.red }); continue; }
    S.zeni -= ITEMS[k].price; giveItem(k, 1, true); Sfx.play('ding'); UI.toast(`Comprou ${ITEMS[k].name}!`, { col: PAL.hi });
  }
}
function battleDrops(enemies) {
  const lvl = S.player.lvl;
  const z = Math.round(enemies.length * rand(12, 26) * (1 + lvl * .25));
  S.zeni = (S.zeni || 0) + z;
  UI.toast(`+${z} zeni`, { col: PAL.hi });
  if (Math.random() < .32) { const r = Math.random(); giveItem(r < .5 ? 'bandage' : r < .8 ? 'food' : 'drink', 1); }
}

// ---------------------------------------------------------------- Sentir Ki (mapa) — radar interativo
class KiSenseBox {
  constructor(list) {
    this.list = list; this.t = 0; this.ang = 0; this.focus = -1; this.focusT = 0; this.res = null; this.beatT = 0;
    this.cx = World.px - World.cam.x; this.cy = World.py - World.cam.y - World.alt;
    this.items = list.map(k => {
      const dx = (k.x + .5) * TS - World.px, dy = (k.y + .5) * TS - World.py;
      const d = Math.hypot(dx, dy) / TS, a = Math.atan2(dy, dx);
      const rr = 55 + clamp(d / 75, 0, 1) * 215;
      return { k, a, d, rr };
    });
    if (this.items.length) this.ang = this.items[0].a;
  }
  update(dt, top) {
    this.t += dt; if (!top) return;
    if (dbgAuto(this.t)) { this.finish(null); return; }
    const turn = (Input.held.left ? -1 : 0) + (Input.held.right ? 1 : 0) + (Input.held.up ? -1 : 0) + (Input.held.down ? 1 : 0);
    this.ang += turn * dt * 2.2;
    if (!turn && this.t < .4 && !this.items.length) this.ang += dt;
    let best = -1, bd = .3;
    this.items.forEach((it, i) => { let d = Math.abs(((it.a - this.ang + Math.PI * 3) % TAU) - Math.PI); if (d < bd) { bd = d; best = i; } });
    if (best !== this.focus) { this.focus = best; this.focusT = 0; if (best >= 0) Sfx.play('blip'); }
    if (this.focus >= 0) { this.focusT += dt; this.beatT -= dt; if (this.beatT <= 0) { this.beatT = .9 - Math.min(.5, (this.items[this.focus].k.power || 3) * .08); Sfx.tone(70, .12, 'sine', .25, 40); Sfx.tone(60, .12, 'sine', .2, 35, .16); } }
    if (Input.hit.ok && this.focus >= 0 && this.focusT > .5) { Sfx.play('ok'); this.finish(this.items[this.focus].k); }
    if (this.t > .25 && (Input.hit.back || Input.hit.menu)) { Sfx.play('back'); this.finish(null); }
  }
  finish(k) { UI.remove(this); this.res && this.res(k); }
  pos(it) { return [this.cx + Math.cos(it.a) * it.rr, Math.min(this.cy, 300) + Math.sin(it.a) * it.rr * .62]; }
  draw(c) {
    const t = this.t;
    c.save();
    c.fillStyle = 'rgba(2,6,24,.9)'; c.fillRect(0, 0, W, H);
    const cx = this.cx, cy = Math.min(this.cy, 300);
    c.strokeStyle = 'rgba(120,200,255,.18)'; c.lineWidth = 1.5;
    for (let k = 1; k <= 3; k++) { const rr = 70 * k + (t * 30) % 70; c.beginPath(); c.ellipse(cx, cy, rr, rr * .72, 0, 0, TAU); c.stroke(); }
    // cone de percepção
    const cone = .32;
    const g = c.createRadialGradient(cx, cy, 10, cx, cy, 300);
    c.strokeStyle = 'rgba(120,200,255,.18)';
    g.addColorStop(0, 'rgba(170,230,255,.35)'); g.addColorStop(1, 'rgba(170,230,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx, cy);
    for (let k = -10; k <= 10; k++) { const a = this.ang + cone * k / 10; c.lineTo(cx + Math.cos(a) * 300, cy + Math.sin(a) * 300 * .72); }
    c.closePath(); c.fill();
    // Yamcha meditando
    drawAura(c, cx, cy + 16, 46, '#a8ecff', t, .9, .5);
    drawFighter(c, spec(S.look || 'yamcha'), poseRad(POSES.meditate), cx, cy + 16, .38, 1, { t, expr: 'sleep', blink: true });
    // fontes de Ki
    this.items.forEach((it, i) => {
      const [x, y] = this.pos(it); const f = i === this.focus;
      const pw = it.k.power || 3, col = it.k.col || '#a8ecff';
      const pulse = 1 + Math.sin(t * (3 + pw)) * .12;
      if (it.k.noKi) { c.save(); c.globalAlpha = .5 + Math.random() * .3; for (let k = 0; k < 14; k++) c.fillStyle = Math.random() < .5 ? '#fff' : '#555', c.fillRect(x - 14 + Math.random() * 28, y - 14 + Math.random() * 28, 3, 2); c.restore(); }
      else drawAura(c, x, y + 14, (22 + pw * 10) * pulse * (f ? 1.35 : 1), col, t + i, 1, .6);
      if (f && this.focusT > .5) {
        c.save(); c.beginPath(); c.arc(x, y - 4, 22, 0, TAU); c.clip(); c.fillStyle = '#121838'; c.fillRect(x - 22, y - 26, 44, 44);
        if (it.k.spec && SPECS[it.k.spec]) drawPortrait(c, SPECS[it.k.spec], x, y - 4, 44, 'normal', t, {});
        c.restore(); dot(c, x, y - 4, 22, null, col, 2.5);
      } else if (!it.k.noKi) dot(c, x, y - 4, 5 + pw * 1.5, '#ffffff');
    });
    // painel de leitura
    drawPanel(c, 120, 424, 720, 104);
    if (this.focus >= 0) {
      const it = this.items[this.focus], k = it.k;
      const reveal = clamp((this.focusT - .2) / .6, 0, 1);
      const name = reveal < 1 ? 'Reconhecendo' + '.'.repeat(1 + Math.floor(this.focusT * 4) % 3) : k.name;
      outlinedText(c, name, 140, 454, 24, PAL.hi, OUT, FONT_D, 'left', 4);
      const dirs = ['leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste', 'norte', 'nordeste'];
      const deg = ((it.a * 180 / Math.PI) + 360) % 360, dname = dirs[Math.round(deg / 45) % 8];
      txt(c, `${it.d < 4 ? 'Bem aqui perto' : dname[0].toUpperCase() + dname.slice(1) + (it.d < 15 ? ', perto' : it.d < 35 ? ', a uma certa distância' : ', muito longe')}`, 820, 454, 16, PAL.ki, 'right');
      if (reveal >= 1 && k.desc) {
        c.font = `17px ${FONT_B}`; const lines = wrapText(c, k.desc, 680);
        const nshow = Math.floor((this.focusT - .8) * 50);
        let left = nshow;
        lines.slice(0, 2).forEach((l, j) => { if (left > 0) txt(c, l.slice(0, left), 140, 480 + j * 20, 16, PAL.ink); left -= l.length; });
      }
      txt(c, reveal >= 1 ? 'A / 0: seguir este Ki   ·   ◀ ▶ girar   ·   B: parar' : '◀ ▶ girar a percepção', 480, 522, 13, PAL.dim, 'center');
    } else {
      txt(c, this.items.length ? 'Gire a percepção (◀ ▶) até encontrar um Ki.' : 'Nenhum Ki forte por perto...', 480, 470, 20, PAL.ink, 'center');
      txt(c, 'B: parar de se concentrar', 480, 504, 14, PAL.dim, 'center');
    }
    outlinedText(c, 'SENTINDO O KI', 480, 46, 34, PAL.ki, '#0a1838', FONT_D, 'center', 6);
    this.items.forEach((it, i) => { const [x, y] = this.pos(it); Hit.add(x - 30, y - 40, 60, 70, () => { if (this.focus === i && this.focusT > .5) this.finish(it.k); else { this.ang = it.a; } }); });
    c.restore();
  }
}
async function senseKiField() {
  World.busy = true;
  Sfx.play('aura');
  const list = World.kiSources.filter(k => !k.visible || k.visible());
  const k = await new Promise(res => { const b = new KiSenseBox(list); b.res = res; UI.push(b); });
  if (k) {
    World.marker(k.x, k.y, k.name);
    if (k.onFollow) k.onFollow();
    UI.toast('Seguindo o Ki: ' + k.name, { col: PAL.ki });
  }
  World.busy = false;
}

// ---------------------------------------------------------------- Sentir Ki (batalha)
class BattleSense {
  constructor(b) { this.b = b; this.t = 0; this.sel = 0; this.res = null; this.selT = 0; this.es = b.alive(b.enemies); }
  update(dt, top) {
    this.t += dt; this.selT += dt; if (!top) return;
    if (dbgAuto(this.t)) { this.finish(); return; }
    if (this.t < .25) return; // o mesmo Enter que abriu a janela não pode fechá-la
    const n = this.es.length;
    if (Input.hit.left || Input.hit.up) { this.sel = (this.sel - 1 + n) % n; this.selT = 0; Sfx.play('blip'); }
    if (Input.hit.right || Input.hit.down) { this.sel = (this.sel + 1) % n; this.selT = 0; Sfx.play('blip'); }
    if (Input.hit.ok || Input.hit.back || Input.hit.menu) { Sfx.play('back'); this.finish(); }
  }
  finish() { UI.remove(this); this.res && this.res(); }
  draw(c) {
    const b = this.b, t = this.t;
    c.fillStyle = 'rgba(2,6,24,.72)'; c.fillRect(0, 0, W, H);
    const me = unitPL(b.player);
    this.es.forEach((e, i) => {
      const x = b.enemyPos(i, this.es.length), y = 372, f = i === this.sel;
      const r = unitPL(e) / me;
      if (e.noKi) { c.save(); c.globalAlpha = .35; for (let k = 0; k < 40; k++) { c.fillStyle = Math.random() < .5 ? '#fff' : '#333'; c.fillRect(x - 60 + Math.random() * 120, 140 + Math.random() * 230, 4, 2); } c.restore(); }
      else drawAura(c, x, y, clamp(150 * Math.pow(r, .35), 70, 420) * (f ? 1.1 : .9), e.spec.aura || '#ffb0a0', t + i, 1.1, 1.2);
      c.save(); c.globalAlpha = f ? .95 : .45;
      const bd = e.spec.build; let sc = bd === 'big' ? 1.42 : bd === 'fat' ? 1.55 : bd === 'kid' ? 2.45 : bd === 'small' ? 2.0 : bd === 'tiny' ? 2.6 : bd === 'tall' ? 1.6 : 1.72;
      if (e.spec.monster) sc = e.spec === SPECS.oozaru ? 1.05 : 1.6;
      drawFront(c, e.spec, x, y, sc * (this.es.length > 2 ? .85 : 1), { t: t + e.uid, expr: 'determined' });
      c.restore();
      Hit.add(x - 80, 120, 160, 260, () => { this.sel = i; this.selT = 0; });
    });
    // comparação de chamas
    const e = this.es[this.sel];
    drawPanel(c, 60, 392, 840, 136);
    drawAura(c, 140, 500, 70, '#a8ecff', t, 1, .7);
    drawPortrait(c, b.player.spec, 140, 462, 54, 'determined', t, {});
    txt(c, 'VOCÊ', 140, 518, 14, PAL.ki, 'center', FONT_D);
    if (e) {
      const r = unitPL(e) / me;
      if (!e.noKi) drawAura(c, 820, 500, clamp(70 * Math.pow(r, .4), 30, 140), e.spec.aura || '#ffb0a0', t + 3, 1, .7);
      drawPortrait(c, e.spec, 820, 462, 54, 'determined', t, {});
      txt(c, e.name.toUpperCase(), 820, 518, 14, PAL.hi, 'center', FONT_D);
      const k = clamp(this.selT / 1.1, 0, 1);
      if (e.noKi) {
        outlinedText(c, '— — —', 480, 440, 34, PAL.red, OUT, FONT_D, 'center', 5);
        txt(c, 'Não dá para sentir nenhum Ki. É como se ele nem estivesse aqui.', 480, 478, 18, PAL.red, 'center');
      } else {
        const pl = unitPL(e);
        const approx = Math.round(pl * (0.92 + (e.uid % 7) * .025) / (pl > 1000 ? 100 : 10)) * (pl > 1000 ? 100 : 10);
        const shown = Math.round(approx * Ease.out3(k) / (approx > 1000 ? 100 : 1)) * (approx > 1000 ? 100 : 1);
        outlinedText(c, `~${fmt(shown)}`, 480, 444, 40, r < .75 ? PAL.hp : r < 1.35 ? PAL.hi : PAL.red, OUT, FONT_D, 'center', 6);
        txt(c, `Seu poder de luta: ~${fmt(me)}`, 480, 470, 15, PAL.dim, 'center');
        const verdict = r < .3 ? 'Muito mais fraco. Moleza.' : r < .75 ? 'Mais fraco que você.' : r < 1.35 ? 'Parecido com o seu. Cuidado.' : r < 3 ? 'Mais forte que você!' : r < 10 ? 'MUITO mais forte. Suas pernas tremem.' : 'Incomensurável. Yamcha sente uma vontade sincera de chorar.';
        if (k >= 1) txt(c, verdict, 480, 500, 19, r < .75 ? PAL.hp : r < 1.35 ? PAL.hi : PAL.red, 'center');
      }
    }
    outlinedText(c, 'SENTIR KI', 480, 52, 38, PAL.ki, '#0a1838', FONT_D, 'center', 6);
    txt(c, this.es.length > 1 ? '◀ ▶ escolher inimigo · A/B voltar' : 'A/B voltar', 480, 82, 15, PAL.dim, 'center');
  }
}

// ---------------------------------------------------------------- pontos de retorno (Ctrl+R)
const Checkpoint = {
  mem: null,
  take() {
    if (!S) return;
    if (G.scene === World && World.map) S.map = { id: World.map.id, x: Math.floor(World.px / TS), y: Math.floor(World.py / TS), flying: World.flying };
    try { this.mem = JSON.parse(JSON.stringify(S)); Store.set('checkpoint', this.mem); } catch (e) { }
  },
  async restore() {
    const cp = this.mem || Store.get('checkpoint', null);
    if (!cp || !S) { UI.toast('Nenhum ponto de retorno ainda.', { col: PAL.dim }); return; }
    const i = await UI.choose(['Sim, voltar', 'Não'], { title: 'Voltar para antes da última interação?', center: true, cancel: 1, w: 500 });
    if (i !== 0) return;
    Story.token++; Story.waits = {}; UI.clear(); Tw.clear(); G.timeScale = 1; UI.fadeA = 0; World.busy = false;
    S = Object.assign(newState(), JSON.parse(JSON.stringify(cp)));
    S.player = Object.assign(newState().player, S.player);
    UI.toast('Voltou ao ponto antes da última interação.', { col: PAL.ki, dur: 3 });
    runStory();
  },
};
window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyR') {
    e.preventDefault();
    if (S && !e.repeat) Checkpoint.restore();
  }
}, true);
