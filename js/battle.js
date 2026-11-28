'use strict';
// =====================================================================
//  BATTLE — combate por turnos com cartas (1–7 estrelas)
// =====================================================================
const CARD_TYPES = {
  soco: { name: 'SOCO', col: '#d8402a', col2: '#7a1a10' },
  chute: { name: 'CHUTE', col: '#2a7ad8', col2: '#10306a' },
  combo: { name: 'COMBO', col: '#8a3ad8', col2: '#3a1066' },
  tec: { name: 'ESPECIAL', col: '#e2a21c', col2: '#6a4006' },
};
const STAR_W = [32, 24, 17, 12, 8, 5, 2.5];
const DEFEAT_LINES = [
  'Alguém chama uma ambulância. E tira foto pra posteridade.',
  'A pose. Sempre a pose.',
  'Puar, não olha.',
  'Yamcha atingiu o chão com muito estilo. Infelizmente, só isso.',
  'Ele estava apenas avaliando o solo. De muito perto.',
  'Em algum lugar, um saibaman sorri.',
];

// Técnica: quanto maior a fatia de Técnica nos atributos do Yamcha, mais cartas de estrela alta
function tecFactor(u) {
  if (!u) return 0;
  const tot = u.str + u.spd + u.kip + u.tec;
  return clamp((u.tec / Math.max(1, tot) - .16) / .06, 0, 4);
}
function starWeights(tecPicks, max, min, tf) {
  max = max || 7; min = min || 1;
  const step = 1 + .3 * (tf || 0);
  return STAR_W.map((v, i) => (i + 1 < min || i + 1 > max) ? 0 : v * (1 + (tecPicks || 0) * .07 * i) * Math.pow(step, i));
}
// chance de uma carta nova vir com pelo menos `n` estrelas (mostrada no Status)
function starChance(u, n) { const w = starWeights(0, 7, 1, tecFactor(u)); return w.slice(n - 1).reduce((a, b) => a + b, 0) / w.reduce((a, b) => a + b, 0); }
function rollStar(tecPicks, max, min, tf) {
  max = max || 7; min = min || 1;
  const w = starWeights(tecPicks, max, min, tf);
  let s = w.reduce((a, b) => a + b, 0) * Math.random();
  for (let i = 0; i < 7; i++) { s -= w[i]; if (s <= 0) return i + 1; }
  return min;
}
function techCost(tech, star) { const t = TECHS[tech]; return Math.round(t.cost[0] + t.cost[1] * star); }
// técnicas que o Yamcha pode escolher numa carta especial (o Kaioken virou botão próprio)
function playerTechs(u) { return (u.techs || []).filter(t => TECHS[t] && TECHS[t].kind !== 'buff'); }
function makeCard(u, tecPicks, forceType) {
  const techs = u.isPlayer ? playerTechs(u) : (u.techs || []).filter(t => t !== 'kaioken' || !u.buffs.kaioken);
  let type = forceType;
  if (!type) {
    const wts = { soco: 30, chute: 26, combo: 16, tec: techs.length ? 30 : 0 };
    let r = Math.random() * (wts.soco + wts.chute + wts.combo + wts.tec);
    for (const k in wts) { r -= wts[k]; if (r <= 0) { type = k; break; } }
  }
  const star = u.isPlayer ? rollStar(0, u.cardMax, u.cardMin, tecFactor(u)) : rollStar(tecPicks, u.cardMax, u.cardMin);
  const card = { type, star, id: Math.random() };
  if (type === 'tec' && u.isPlayer) { card.tech = null; return card; }
  if (type === 'tec') {
    let pool = techs; if (techs.includes('kaioken') && Math.random() < .55) pool = techs.filter(t => t !== 'kaioken');
    card.tech = pick(pool.length ? pool : techs);
    if (card.tech === 'fullmoon' && star < 5 && Math.random() < .6) card.tech = pick(techs.filter(t => t !== 'fullmoon')) || card.tech;
  }
  return card;
}
function cardLabel(card) { return card.type === 'tec' ? (card.tech ? TECHS[card.tech].name : 'Especial') : CARD_TYPES[card.type].name; }

// desenho de carta
function drawCard(c, card, x, y, w, h, o) {
  o = o || {};
  const ct = CARD_TYPES[card.type];
  c.save(); c.translate(x, y);
  if (o.dis) c.globalAlpha = .45;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect ? c.roundRect(4, 6, w, h, 10) : c.rect(4, 6, w, h); c.fill();
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ct.col); g.addColorStop(1, ct.col2);
  c.beginPath(); c.roundRect ? c.roundRect(0, 0, w, h, 10) : c.rect(0, 0, w, h); c.fillStyle = g; c.fill();
  c.lineWidth = o.sel ? 4 : 2.5; c.strokeStyle = o.sel ? '#fff4b0' : '#1a1020'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(6, 6, w - 12, 26);
  outlinedText(c, card.type === 'tec' ? 'ESPECIAL' : ct.name, w / 2, 26, 20, '#fff', '#1a1020', FONT_D, 'center', 4);
  drawDragonBall(c, w / 2, h * .47, w * .25, card.star, true);
  c.font = `${card.type === 'tec' ? 14 : 15}px ${FONT_B}`;
  const label = card.type === 'tec' ? (card.tech ? TECHS[card.tech].name : 'Escolha a técnica') : (card.type === 'combo' ? `${2 + Math.floor(card.star / 3)} golpes` : `Força ${card.star}`);
  const lines = wrapText(c, label, w - 12);
  lines.slice(0, 2).forEach((l, i) => outlinedText(c, l, w / 2, h - 34 + i * 16 - (lines.length > 1 ? 8 : 0), 15, '#fff', '#1a1020', FONT_B, 'center', 3));
  if (card.type === 'tec' && o.cost != null) { c.fillStyle = '#0a2040'; c.fillRect(w - 40, h - 20, 36, 16); txt(c, o.cost + ' KI', w - 22, h - 7, 12, PAL.ki, 'center'); }
  outlinedText(c, String(card.star), 16, h - 8, 20, '#ffd23a', '#1a1020', FONT_D, 'center', 4);
  if (o.order) { dot(c, w - 12, 12, 13, '#fff4b0', '#1a1020', 2.5); txt(c, String(o.order), w - 12, 18, 16, '#1a1020', 'center', FONT_D); }
  c.restore();
}

// ---------------------------------------------------------------- jogador
function playerUnit() {
  const p = S.player;
  const u = mkUnit('yamcha', { side: 'ally', pl: 100, hp: p.maxHp, maxKi: p.maxKi, specObj: spec(S.look || 'yamcha'), name: 'Yamcha' });
  Object.assign(u, { str: p.str, spd: p.spd, kip: p.kip, tec: p.tec, hp: p.hp, maxHp: p.maxHp, ki: p.ki, maxKi: p.maxKi, techs: p.techs.slice(), isPlayer: true, lvl: p.lvl });
  return u;
}
function unitAuto(id, o) { return mkUnit(id, o); }

// ---------------------------------------------------------------- batalha
class Battle {
  constructor(cfg) {
    this.cfg = cfg; this.t = 0;
    this.player = cfg.noPlayer ? null : playerUnit();
    this.allies = (this.player ? [this.player] : []).concat((cfg.allies || []).map(a => a.uid ? a : mkUnit(a.id, Object.assign({ side: 'ally' }, a))));
    this.allies.forEach(a => a.side = 'ally');
    this.enemies = cfg.enemies.map(e => e.uid ? e : mkUnit(e.id, Object.assign({ side: 'enemy' }, e)));
    this.stage = new Stage(cfg.bg || 'wasteland');
    this.view = 'fp'; this.mode = 'intro'; this.msg = ''; this.msgT = 0;
    this.turn = 1; this.hand = []; this.sel = []; this.menuSel = 0; this.cardSel = 0; this.tgtSel = 0; this.tgtFor = 0;
    this.result = null; this.inputRes = null; this.trans = 0; this.fpShake = 0; this.flashA = 0; this.hpTriggered = {};
    this.sensed = false; this.enterK = 0; this.kk = 0; this.kkUsed = 0; this.kkFx = null;
    this.tecPicks = S.player ? S.player.tecPicks || 0 : 0;
    // gravidade (treino na nave): o corpo pesa e o poder de luta efetivo cai
    // sensibilidade: o grupo do Yamcha sente o peso; o Goku (treinou a 10G com o Senhor Kaioh) sente menos; máquinas não sentem
    if (cfg.gravity > 1) for (const u of this.allies.concat(this.enemies)) {
      const sens = u.gravSens != null ? u.gravSens : u.side === 'enemy' ? 0 : .18;
      if (sens > 0) u.buffs.gravity = { mul: 1 / (1 + sens * Math.log2(cfg.gravity)), turns: 9999 };
    }
    if (this.player) for (let i = 0; i < 5; i++) this.hand.push(makeCard(this.player, this.tecPicks));
  }
  alive(list) { return list.filter(u => u.hp > 0); }
  say(who, text, o) { return UI.say(who, text, o); }
  setMsg(m) { this.msg = m; this.msgT = 0; }
  end(r) { if (!this.result) this.result = r; }

  // --------------------------------------------- laço principal
  async run() {
    Music.play(this.cfg.music || (this.cfg.boss ? 'boss' : 'battle'));
    this.mode = 'intro';
    Sfx.play('encounter');
    await tween(this, { enterK: 1 }, .6, 'out3');
    this.setMsg(this.cfg.intro || (this.enemies.length > 1 ? `${this.enemies[0].name} e companhia aparecem!` : `${this.enemies[0].name} aparece!`));
    await sleep(.6);
    if (this.cfg.onStart) await this.cfg.onStart(this);
    while (!this.result) {
      await this.turnStart();
      if (this.result) break;
      let plan = { type: 'auto' };
      if (this.player && this.player.hp > 0) plan = await this.playerInput();
      if (this.result) break;
      if (plan.type === 'flee') {
        const ok = await this.tryFlee();
        if (ok) { this.end('flee'); break; }
      }
      const acts = this.buildActions(plan);
      for (const a of acts) {
        if (this.result) break;
        if (a.actor.hp <= 0) continue;
        if (a.kind === 'defend') continue;
        if (a.actor.buffs.held) { if (!a.actor._heldMsg) { a.actor._heldMsg = 1; this.setMsg(`${a.actor.name} está preso pela Sokidan e não consegue agir!`); await sleep(.7); } continue; }
        await this.execute(a);
        await this.checkHp();
        this.checkEnd();
      }
      for (const u of this.enemies) u._heldMsg = 0;
      if (this.view === 'tp') await this.toFP();
      if (!this.result) await this.kaiokenCost();
      this.checkEnd();
      this.turn++;
    }
    await this.outro();
    return this.result;
  }

  async turnStart() {
    this.mode = 'busy';
    for (const u of this.allies.concat(this.enemies)) {
      u.defending = false;
      if (u.hp > 0 && !u.noKi) u.ki = Math.min(u.maxKi, u.ki + u.maxKi * .08);
      for (const k in u.buffs) {
        const b = u.buffs[k];
        if (k === 'kaioken' && b.pk) continue; // Kaioken do Yamcha: custo cobrado no fim da rodada
        if (k === 'kaioken' && u.hp > 0) { const cost = Math.max(1, Math.round(u.maxHp * .03 * b.lvl)); u.hp = Math.max(1, u.hp - cost); }
        if (--b.turns <= 0) { delete u.buffs[k]; if (k === 'kaioken' && u === this.player) this.setMsg('O Kaioken se desfez.'); }
      }
    }
    if (this.cfg.surviveTurns && this.turn > this.cfg.surviveTurns) { this.end('survive'); return; }
    if (this.cfg.onTurn) await this.cfg.onTurn(this, this.turn);
    if (this.cfg.forceHand && this.player) { const fh = this.cfg.forceHand(this, this.turn); if (fh) this.hand = fh; }
    this.checkEnd();
  }

  checkEnd() {
    if (this.result) return;
    if (!this.alive(this.enemies).length) this.end('win');
    else if (!this.alive(this.allies).length) this.end('lose');
  }
  async checkHp() {
    for (const ev of (this.cfg.hpEvents || [])) {
      if (this.hpTriggered[ev.key || ev.below]) continue;
      const u = typeof ev.unit === 'function' ? ev.unit(this) : this.enemies.concat(this.allies).find(x => x.id === ev.unit || x.tag === ev.unit);
      if (u && u.hp / u.maxHp <= ev.below) {
        this.hpTriggered[ev.key || ev.below] = 1;
        if (this.view === 'tp') await this.toFP();
        await ev.fn(this, u);
      }
    }
  }

  // --------------------------------------------- entrada do jogador
  nActions() {
    const es = this.alive(this.enemies); if (!es.length) return 1;
    return clamp(Math.floor(this.player.spd * buffMul(this.player) / Math.max(1, avgSpd(es)) + .25), 1, 3);
  }
  playerInput() {
    this.mode = 'menu'; this.sel = []; this.nAct = this.nActions();
    this.setMsg(this.nAct > 1 ? `Sua velocidade permite ${this.nAct} ataques neste turno!` : 'O que Yamcha vai fazer?');
    return new Promise(res => { this.inputRes = res; });
  }
  finishInput(plan) { const r = this.inputRes; this.inputRes = null; this.mode = 'busy'; r && r(plan); }
  update(dt) {
    this.t += dt; this.msgT += dt;
    G.timeScale = this.mode === 'busy' && Input.held.ok && !UI.blocking() ? 2.6 : 1;
    this.stage.update(dt);
    this.fpShake = Math.max(0, this.fpShake - dt * 30);
    if (this.boostT > 0) this.boostT -= dt;
    if (this.healFx) { this.healFx.t += dt; if (this.healFx.t > 1.6) this.healFx = null; }
    if (UI.blocking() || !this.inputRes) return;
    if (DBG.auto && DBG.battle) { if (this.mode === 'menu') { if (this.hasKaioken() && this.kk < 3) { const top = Math.max(...this.alive(this.enemies).map(unitPL)), me = unitPL(this.player); if (top > me * (this.kk ? 2.2 : 1.4) && this.player.hp > this.player.maxHp * (this.kk ? .6 : .4)) this.toggleKaioken(); } this.mode = 'cards'; this.nAct = this.nActions(); } if (this.mode === 'cards') { const pri = cd => (cd.tech === 'soktrap' && this.trapFinish) || (cd.tech === 'fullmoon' && this.forceFull) ? 1 : 0; const ok = this.hand.filter(cd => this.cardOk(cd)).sort((a, b) => (pri(b) - pri(a)) || (b.star - a.star)); this.sel = []; for (const cd of ok) { if (this.sel.length >= this.nAct) break; if (cd.type === 'tec' && !cd.tech) { const left = this.player.ki - this.cardKi(this.sel); const ts = playerTechs(this.player).filter(t => techCost(t, cd.star) <= left).sort((a, b) => TECHS[b].base - TECHS[a].base); if (!ts.length) continue; cd.tech = ts[0]; cd.chosen = true; } this.sel.push(cd); } this.toTargets(); } if (this.mode === 'target') { this.targets[this.tgtFor] = this.alive(this.enemies)[0]; this.tgtFor++; if (this.tgtFor >= this.sel.length) this.commit(); } return; }
    if (this.mode === 'menu') this.updMenu();
    else if (this.mode === 'cards') this.updCards();
    else if (this.mode === 'target') this.updTarget();
  }
  hasKaioken() { return !!(this.player && S.player && S.player.techs.includes('kaioken')); }
  menuPos() { return this.hasKaioken() ? [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 1]] : [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]]; }
  updMenu() {
    const pos = this.menuPos(), cols1 = this.hasKaioken() ? 3 : 2;
    let [cx, cy] = pos[this.menuSel] || pos[0];
    if (Input.hit.left) { cx = (cx + (cy ? cols1 - 1 : 2)) % (cy ? cols1 : 3); Sfx.play('blip'); }
    if (Input.hit.right) { cx = (cx + 1) % (cy ? cols1 : 3); Sfx.play('blip'); }
    if (Input.hit.up || Input.hit.down) { cy ^= 1; Sfx.play('blip'); }
    if (cy === 1 && cx > cols1 - 1) cx = cols1 - 1;
    this.menuSel = pos.findIndex(p => p[0] === cx && p[1] === cy);
    if (Input.hit.ok) this.menuPick(this.menuSel);
  }
  async menuPick(i) {
    Sfx.play('ok');
    if (i === 0) { this.mode = 'cards'; this.cardSel = 0; this.sel = []; if (this.boosted) { this.boostT = 1.6; this.boosted = false; } this.setMsg(this.nAct > 1 ? `Escolha até ${this.nAct} cartas.` : 'Escolha uma carta.'); }
    else if (i === 1) {
      this.player.defending = true; this.player.ki = Math.min(this.player.maxKi, this.player.ki + this.player.maxKi * .22);
      let up = 0; for (const cd of this.hand) if (cd.star < 7) { cd.star++; up++; }
      if (up) this.boosted = true;
      this.setMsg(up ? 'Yamcha assume a guarda e concentra o Ki. Suas cartas ficaram mais fortes (+1 estrela)!' : 'Yamcha assume a guarda e concentra o Ki.');
      if (up) Sfx.play('levelup');
      this.finishInput({ type: 'defend' });
    }
    else if (i === 2) {
      this.mode = 'busy';
      const k = await itemMenu({ inBattle: true });
      if (!k) { this.mode = 'menu'; return; }
      const r = useItem(k, this.player);
      if (!r) { UI.toast('Vida e Ki já estão cheios.', { col: PAL.dim }); this.mode = 'menu'; return; }
      this.healFx = { t: 0, txt: `${r.hp ? '+' + r.hp + ' VIDA  ' : ''}${r.ki ? '+' + r.ki + ' KI' : ''}` };
      this.setMsg(`Yamcha usou ${ITEMS[k].name}!`);
      this.finishInput({ type: 'item' });
    }
    else if (i === 4) {
      if (this.cfg.noFlee) {
        this.mode = 'busy';
        await this.say('yamcha', pick(['Fugir? Não... dessa vez não.', 'Meu corpo quer fugir. Meu orgulho não deixa.', 'Eu prometi que não ia mais chegar atrasado. Fugir é chegar atrasado ao contrário.']), { expr: 'determined' });
        this.mode = 'menu';
      } else this.finishInput({ type: 'flee' });
    } else if (i === 3) { this.mode = 'busy'; Sfx.play('aura'); await new Promise(res => { const w = new BattleSense(this); w.res = res; UI.push(w); }); this.sensed = true; this.mode = 'menu'; }
    else if (i === 5) await this.toggleKaioken();
  }
  cardKi(cards) { return cards.reduce((a, cd) => a + (cd.type === 'tec' && cd.tech && TECHS[cd.tech].kind !== 'buff' ? techCost(cd.tech, cd.star) : 0), 0); }
  cardOk(card) {
    if (card.type !== 'tec') return true;
    if (!card.tech) { const left = this.player.ki - this.cardKi(this.sel); return playerTechs(this.player).some(t => techCost(t, card.star) <= left); }
    return TECHS[card.tech].kind === 'buff' || this.player.ki >= techCost(card.tech, card.star);
  }
  updCards() {
    const n = this.hand.length + 1;
    if (Input.hit.left) { this.cardSel = (this.cardSel - 1 + n) % n; Sfx.play('card'); }
    if (Input.hit.right) { this.cardSel = (this.cardSel + 1) % n; Sfx.play('card'); }
    if (Input.hit.ok) this.cardPick(this.cardSel);
    if (Input.hit.back) { Sfx.play('back'); if (this.sel.length) this.sel.pop(); else { this.mode = 'menu'; this.setMsg('O que Yamcha vai fazer?'); } }
  }
  cardPick(i) {
    if (i >= this.hand.length) { if (this.sel.length) { Sfx.play('ok'); this.toTargets(); } else Sfx.play('deny'); return; }
    const card = this.hand[i];
    const at = this.sel.indexOf(card);
    if (at >= 0) { this.sel.splice(at, 1); if (card.chosen) { card.tech = null; card.chosen = false; } Sfx.play('back'); return; }
    if (!this.cardOk(card)) { Sfx.play('deny'); this.setMsg('Ki insuficiente para essa técnica!'); return; }
    if (card.type === 'tec' && !card.tech) { if (this.sel.length >= this.nAct) { Sfx.play('deny'); return; } this.pickTechFor(card); return; }
    const kiNeed = this.cardKi(this.sel.concat([card]));
    if (kiNeed > this.player.ki) { Sfx.play('deny'); this.setMsg('Ki insuficiente para essa combinação!'); return; }
    if (this.sel.length >= this.nAct) { Sfx.play('deny'); return; }
    this.sel.push(card); Sfx.play('ok');
    if (this.sel.length >= this.nAct) this.toTargets();
    else this.cardSel = this.hand.length; // escolheu: o cursor já vai para LUTAR!
  }
  toTargets() {
    const es = this.alive(this.enemies);
    this.targets = [];
    const needs = this.sel.filter(cd => !(cd.type === 'tec' && cd.tech && TECHS[cd.tech].kind === 'buff'));
    if (es.length <= 1 || !needs.length) { this.sel.forEach(() => this.targets.push(es[0])); this.commit(); return; }
    this.mode = 'target'; this.tgtFor = 0; this.tgtSel = Math.min(this.tgtSel, es.length - 1);
    this.setMsg(`Alvo para ${cardLabel(this.sel[0])} ★${this.sel[0].star}?`);
  }
  updTarget() {
    const es = this.alive(this.enemies);
    if (Input.hit.left || Input.hit.up) { this.tgtSel = (this.tgtSel - 1 + es.length) % es.length; Sfx.play('blip'); }
    if (Input.hit.right || Input.hit.down) { this.tgtSel = (this.tgtSel + 1) % es.length; Sfx.play('blip'); }
    if (Input.hit.ok) this.tgtPick(this.tgtSel);
    if (Input.hit.back) { Sfx.play('back'); this.mode = 'cards'; this.sel = []; }
  }
  tgtPick(i) {
    const es = this.alive(this.enemies); Sfx.play('ok');
    this.targets[this.tgtFor] = es[i];
    this.tgtFor++;
    if (this.tgtFor >= this.sel.length) this.commit();
    else this.setMsg(`Alvo para ${cardLabel(this.sel[this.tgtFor])} ★${this.sel[this.tgtFor].star}?`);
  }
  commit() {
    const cards = this.sel.map((cd, i) => ({ card: cd, target: this.targets[i] }));
    this.hand = this.hand.filter(cd => !this.sel.includes(cd));
    while (this.hand.length < 5) this.hand.push(makeCard(this.player, this.tecPicks));
    this.finishInput({ type: 'attack', cards });
  }
  async senseKi() {
    Sfx.play('aura');
    this.sensed = true;
    const me = unitPL(this.player);
    await UI.info((c, t) => {
      outlinedText(c, 'SENTIR KI', 480, 70, 46, PAL.ki, OUT, FONT_D, 'center', 7);
      txt(c, `Seu poder de luta: ~${fmt(me)}`, 480, 108, 22, PAL.ink, 'center');
      this.alive(this.enemies).forEach((e, i) => {
        const y = 160 + i * 92;
        drawPanel(c, 120, y, 720, 80);
        drawPortrait(c, e.spec, 172, y + 40, 64, 'determined', t, {});
        txt(c, e.name, 220, y + 32, 24, PAL.hi, 'left', FONT_D);
        if (e.noKi) { txt(c, 'Não dá para sentir nenhum Ki... é como se nem estivesse aqui.', 220, y + 62, 18, PAL.red); return; }
        const pl = unitPL(e), r = pl / me;
        const approx = Math.round(pl * (0.92 + (e.uid % 7) * .025) / (pl > 1000 ? 100 : 10)) * (pl > 1000 ? 100 : 10);
        let verdict = r < .3 ? 'Muito mais fraco. Moleza.' : r < .75 ? 'Mais fraco que você.' : r < 1.35 ? 'Parecido com o seu. Cuidado.' : r < 3 ? 'Mais forte que você!' : r < 10 ? 'MUITO mais forte. Suas pernas tremem.' : 'Incomensurável. Yamcha sente uma vontade sincera de chorar.';
        txt(c, `~${fmt(approx)}`, 820, y + 32, 22, PAL.ink, 'right');
        txt(c, verdict, 220, y + 62, 18, r < .75 ? PAL.hp : r < 1.35 ? PAL.hi : PAL.red);
      });
    });
  }
  async tryFlee() {
    const es = this.alive(this.enemies);
    const avg = es.reduce((a, e) => a + e.spd, 0) / es.length;
    const p = clamp(.45 + .35 * (this.player.spd / avg - 1), .1, .95);
    if (Math.random() < p) { Sfx.play('whoosh'); this.setMsg('Yamcha bateu em retirada estratégica!'); await sleep(.8); return true; }
    this.setMsg(pick(['Não deu pra fugir!', 'O inimigo cortou o caminho!', 'Yamcha tropeçou na própria dignidade.']));
    Sfx.play('deny'); await sleep(.9); return false;
  }

  // --------------------------------------------- IA e ordem
  aiAction(u, foes) {
    const tgts = this.alive(foes); if (!tgts.length) return null;
    if (u.ai) { const r = u.ai(u, this); if (r) return r; }
    let target = pick(tgts);
    if (u.aiFocus === 'strongest' && Math.random() < .75) target = tgts.slice().sort((a, b) => unitPL(b) - unitPL(a))[0];
    else if (u.side === 'enemy' && this.player && this.player.hp > 0 && Math.random() < .45) target = this.player;
    const techs = (u.techs || []).filter(t => u.noKi || TECHS[t].kind === 'buff' || u.ki >= techCost(t, 1));
    let card;
    if (techs.length && Math.random() < (u.techRate || .38)) {
      const tech = pick(techs); const star = rollStar(1, u.cardMax, u.cardMin);
      card = { type: 'tec', tech, star };
      if (!u.noKi && TECHS[tech].kind !== 'buff' && u.ki < techCost(tech, star)) card.star = 1;
    } else card = makeCard(Object.assign({}, u, { techs: [] }), 1);
    return { actor: u, kind: 'card', card, target };
  }
  buildActions(plan) {
    const list = [];
    const init = u => u.spd * buffMul(u) * rand(.85, 1.15);
    if (plan.type === 'attack') plan.cards.forEach((c, i) => list.push({ actor: this.player, kind: 'card', card: c.card, target: c.target, ini: init(this.player) / (i + 1) }));
    for (const a of this.alive(this.allies)) {
      if (a === this.player) continue;
      const n = clamp(Math.floor(a.spd * buffMul(a) / Math.max(1, avgSpd(this.alive(this.enemies))) + .25), 1, 2);
      for (let i = 0; i < n; i++) { const act = this.aiAction(a, this.enemies); if (act) { act.ini = init(a) / (i + 1); list.push(act); } }
    }
    for (const e of this.alive(this.enemies)) {
      const n = e.fixedActions || clamp(Math.floor(e.spd * buffMul(e) / Math.max(1, avgSpd(this.alive(this.allies))) + .25), 1, 3);
      for (let i = 0; i < n; i++) { const act = this.aiAction(e, this.allies); if (act) { act.ini = init(e) / (i + 1); list.push(act); } }
    }
    list.sort((a, b) => b.ini - a.ini);
    return list;
  }

  // --------------------------------------------- resolução
  resolve(att, def, card) {
    const tech = card.type === 'tec' ? TECHS[card.tech] : null;
    if (tech && tech.kind === 'buff') return { res: 'buff' };
    if (tech && tech.trap) return { res: def.buffs.heldCD ? 'resist' : 'trap', dmg: 0, tier: card.star, hits: 1 };
    const phys = !tech || tech.kind === 'phys';
    const s = card.star;
    // o poder de luta decide a luta; o estilo (Força ou Ki do golpe contra a defesa do alvo) só ajusta um pouco
    const plr = unitPL(att) / Math.max(1, unitPL(def));
    const sA = (phys ? att.str : att.kip) / Math.max(1, plOf(att));
    const sD = (def.str * .5 + def.kip * .3 + def.spd * .2) / Math.max(1, plOf(def));
    const ratio = plr * clamp(Math.sqrt(sA / Math.max(.01, sD)), .8, 1.25);
    let base = card.type === 'soco' ? 6 + 4 * s : card.type === 'chute' ? 8 + 5 * s : card.type === 'combo' ? (4 + 2.6 * s) * (2 + Math.floor(s / 3)) : tech.base + tech.per * s;
    // o poder de luta decide a luta: o dano cresce com a razão de poder (expoente 1,25)
    let dmg = base * 1.5 * Math.pow(ratio, 1.25) * rand(.9, 1.1) * (att.dmgMul || 1);
    let pd = .1 * Math.pow((def.spd * buffMul(def)) / Math.max(1, att.spd * buffMul(att)), 1.4);
    if (card.type === 'combo') pd *= 1.1; if (card.type === 'soco') pd *= .9; if (tech && tech.anim === 'beam') pd *= .85;
    pd *= 1 - (s - 1) * .04;
    if (def.defending) pd += .1;
    pd = clamp(pd, .02, .75);
    if (def.noDodge || def.hp <= 0 || def.buffs.held) pd = 0;
    let pb = def.defending ? .5 : clamp(.12 * Math.pow(def.str / Math.max(1, att.str), .5), .04, .35);
    if (def.monster && !def.defending) pb *= .4;
    if (def.buffs.held) pb = 0; // preso pela Sokidan: não desvia nem bloqueia
    let special = null;
    if (s >= 5 && plr >= 3) { special = 'crush'; pd = 0; pb = 0; dmg *= 1.4; }
    if (s >= 5 && plr <= 1 / 3) { special = 'futile'; }
    const r = Math.random();
    let res = r < pd ? 'dodge' : r < pd + pb ? 'block' : 'hit';
    let homing2 = null;
    if (res === 'dodge' && tech && tech.homing) { homing2 = Math.random() < .65 ? 'hit' : 'dodge'; }
    if (special === 'futile') { res = 'hit'; dmg = Math.max(1, Math.min(dmg, 3)); }
    if (res === 'block') dmg *= .35;
    if (def.defending && res === 'hit') dmg *= .55;
    if (def.buffs.barrier) dmg *= .4;
    if (plr <= .2) dmg = Math.min(dmg, rand(1, 3)); // abismo de poder: quase nada passa
    // inimigo que está "brincando" (cena roteirizada): segura a força contra o grupo do Yamcha
    if (att.holdBack && def.side === 'ally') dmg = Math.min(dmg, def.maxHp * att.holdBack * rand(.75, 1.1));
    dmg = Math.max(1, Math.round(dmg));
    if (res === 'dodge' && homing2 !== 'hit') dmg = 0;
    const hits = card.type === 'combo' ? 2 + Math.floor(s / 3) : tech && tech.hits ? tech.hits : 1;
    return { res, dmg, special, homing2, hits, tier: s };
  }

  applyDamage(u, dmg) {
    if (dmg <= 0) return;
    u.hp = Math.max(0, u.hp - dmg);
    if (u.immortal && u.hp < 1) u.hp = 1;
    if (u.minHp && u.hp < u.minHp) u.hp = u.minHp;
  }

  // --------------------------------------------- cena em terceira pessoa
  async toTP(att, def) {
    const st = this.stage;
    st.clear(); st.cam.zoom = 1; st.cam.x = 0; st.dim = 0; st.speed = 0; st.radial = 0; st.tintA = 0;
    const leftU = att.side === 'ally' ? att : def, rightU = att.side === 'ally' ? def : att;
    const mk = (u, x, face) => {
      const bd = u.spec.build; const a = new Actor(u.spec, { x, y: GROUND_Y, face, scale: bd === 'kid' ? 1.6 : bd === 'tiny' ? 1.8 : bd === 'small' ? 1.5 : bd === 'big' || bd === 'fat' ? 1.22 : bd === 'tall' ? 1.3 : 1.38, pose: 'idle', key: 'u' + u.uid }); a.col = u.col;
      a.unit = u; if (u.buffs.kaioken) { a.aura = '#ff3a3a'; a.auraK = u.buffs.kaioken.lvl >= 3 ? 1.5 : 1.15; } if (u.hp <= 0) a.setPose('down', 0);
      if (u.spec.monster) a.scale = 1.4;
      return st.add(a);
    };
    if (att === def) { this.L = mk(att, 480, att.side === 'ally' ? 1 : -1); this.R = null; this.A = this.T = this.L; }
    else { this.L = mk(leftU, 250, 1); this.R = mk(rightU, 710, -1); this.A = att === leftU ? this.L : this.R; this.T = def === leftU ? this.L : this.R; }
    if (this.view !== 'tp') { this.flashA = 1; Sfx.play('whoosh'); }
    this.view = 'tp';
    await sleep(.18);
  }
  async toFP() { this.view = 'fp'; this.flashA = .8; await sleep(.12); }

  dmgText(T, dmg, res, extra) {
    const [x, y] = T.headPos();
    const st = this.stage;
    if (res === 'dodge') st.addFx({ kind: 'text', text: 'ERROU!', x, y: y - 10, col: '#9ad0ff', size: 32, dur: 1 });
    else if (res === 'block') st.addFx({ kind: 'text', text: `BLOQUEIO ${dmg}`, x, y: y - 10, col: '#d0d0d0', size: 30, dur: 1 });
    else st.addFx({ kind: 'text', text: String(dmg), x: x + rand(-10, 10), y: y - 10, col: extra || (dmg > 60 ? '#ffd23a' : '#fff'), size: 38 + Math.min(20, dmg / 10), dur: 1.1 });
  }
  hitFx(x, y, tier, rot) {
    const st = this.stage;
    st.addFx({ kind: 'impact', x, y, r: 22 + tier * 7, rot: rot || rand(0, 3), dur: .26 });
    st.shake(1.5 + tier * 1.4, .3);
    if (tier >= 4) st.addFx({ kind: 'ring', x, y, r: 50 + tier * 12, flat: .9, dur: .35 });
    Sfx.play(tier >= 5 ? 'heavy' : tier >= 3 ? 'kick' : 'punch', .7 + tier * .08);
  }
  async dash(A, x, dur) {
    A.setPose('dash', 22); A.ghostEvery = .03; Sfx.play('dash');
    await tween(A, { x }, dur || .22, 'in'); A.ghostEvery = 0;
  }
  async zanzoken(T, toX, toAlt) {
    Sfx.play('zanzoken');
    T.addGhost(.8);
    T.visible = false; await sleep(.12);
    T.x = toX; T.alt = toAlt || 0; T.visible = true; T.setPose(toAlt ? 'hover' : 'idle', 0);
  }
  async returnHome(A, T) {
    const hx = A === this.L ? 250 : 710, tx = T === this.L ? 250 : 710;
    if (T.unit.hp <= 0) T.setPose(T.unit.isPlayer ? 'yamchaPose' : 'down', 10);
    const ps = [];
    if (A.unit.hp > 0) { A.setPose('hover'); ps.push(tween(A, { x: hx, alt: 0 }, .3, 'out')); }
    if (T.unit.hp > 0) { ps.push(tween(T, { x: tx, alt: 0, spin: 0 }, .35, 'out')); }
    else ps.push(tween(T, { alt: 0, spin: 0 }, .25, 'in'));
    await Promise.all(ps);
    if (A.unit.hp > 0) A.setPose('idle'); if (T.unit.hp > 0) T.setPose('idle');
  }
  async knock(T, dir, tier) {
    const st = this.stage;
    if (tier <= 2) { T.setPose('hit', 30); await tween(T, { x: T.x + dir * 18 }, .14, 'out'); return; }
    if (tier <= 4) { T.setPose('hit', 30); st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 6, dur: .5 }); await tween(T, { x: T.x + dir * (40 + tier * 10) }, .25, 'out'); return; }
    if (tier === 5) {
      T.setPose('hitBig', 30); T.ghostEvery = .04;
      await tween(T, { x: T.x + dir * 150, alt: 30 }, .3, 'out');
      T.ghostEvery = 0; st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 10, dur: .7, spread: 1.4 });
      await tween(T, { alt: 0 }, .15, 'in'); st.shake(5, .3); Sfx.play('kick', .6);
      return;
    }
    if (tier === 6) {
      T.setPose('hitBig', 30);
      await tween(T, { alt: 90, x: T.x + dir * 40 }, .2, 'out');
      T.setPose('hitDown', 30);
      await tween(T, { alt: 0 }, .12, 'in');
      st.groundFx.push({ kind: 'crater', x: T.x, y: T.y + 4, r: 70 });
      st.addFx({ kind: 'debris', x: T.x, y: T.y, n: 12, dur: 1.2 });
      st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 14, dur: .9, spread: 1.6 });
      st.shake(12, .5); Sfx.play('heavy');
      T.setPose('down', 20); await sleep(.35); if (T.unit.hp > 0) T.setPose('kneel', 8);
      return;
    }
    // 7 — arremessado para longe, explode no horizonte
    T.setPose('hitBig', 30); T.ghostEvery = .03;
    st.speed = .5;
    await tween(T, { x: T.x + dir * 420, alt: 60 }, .35, 'in');
    T.visible = false; T.ghostEvery = 0;
    const ex = clamp(T.x, 40, 920);
    st.addFx({ kind: 'explosion', x: ex, y: 330, r: 90, dur: .9, layer: 0 });
    st.addFx({ kind: 'debris', x: ex, y: 330, n: 14, dur: 1.4, ground: 360 });
    Sfx.play('boom'); st.shake(8, .6); st.speed = 0;
    await sleep(.55);
    T.x = T === this.L ? 60 : 900; T.alt = 0; T.visible = true; T.setPose(T.unit.hp > 0 ? 'kneel' : 'down', 0);
  }

  async execute(act) {
    const A0 = act.actor; let T0 = act.target;
    const card = act.card; const tech = card.type === 'tec' ? TECHS[card.tech] : null;
    const foes = A0.side === 'ally' ? this.enemies : this.allies;
    if (!tech || tech.kind !== 'buff') { if (!T0 || T0.hp <= 0) { const al = this.alive(foes); if (!al.length) return; T0 = pick(al); } }
    else T0 = T0 && T0.hp > 0 ? T0 : this.alive(foes)[0];
    if (tech && !A0.noKi && tech.kind !== 'buff') A0.ki = Math.max(0, A0.ki - techCost(card.tech, card.star));
    const out = this.resolve(A0, T0, card);
    await this.toTP(A0, T0);
    const A = this.A, T = this.T;
    this.setMsg(`${A0.name}: ${cardLabel(card)} ★${card.star}`);
    const kk = A0.isPlayer ? this.kk : 0;
    if (out.res === 'trap' || out.res === 'resist') await this.animTrap(A, T, card, tech, out);
    else if (out.special === 'crush') await this.animCrush(A, T, card, out);
    else if (out.special === 'futile') await this.animFutile(A, T, card, out);
    else if (kk && (!tech || tech.anim === 'melee')) await this.animMeleeKK(A, T, card, out, kk);
    else if (!tech || tech.anim === 'melee') await this.animMelee(A, T, card, out);
    else if (kk) await this.animTechKK(A, T, card, tech, out, kk);
    else await this.animTech(A, T, card, tech, out);
    if (T0.hp <= 0) await this.onDown(T);
    if (out.res !== 'trap' && out.res !== 'resist' && out.special !== 'futile') await this.maybeCounter(A0, T0, A, T);
    if (A0.isPlayer && tech && this.cfg.onPlayerTech) await this.cfg.onPlayerTech(this, card.tech, T0);
    await sleep(.15);
  }

  // contra-ataque: quem tem muito mais poder de luta revida na hora (lutas desiguais acabam mais rápido)
  async maybeCounter(A0, T0, A, T) {
    if (this.result || !A || !T || A === T || T0.hp <= 0 || A0.hp <= 0 || T0.buffs.held || T0.holdBack || this.cfg.noCounter) return;
    const r = unitPL(T0) / Math.max(1, unitPL(A0));
    if (r < 2) return;
    if (Math.random() > clamp(.3 + (r - 2) * .3, 0, .9)) return;
    const out = this.resolve(T0, A0, { type: Math.random() < .5 ? 'soco' : 'chute', star: clamp(2 + Math.floor(r), 3, 7) });
    if (out.res === 'dodge') out.res = 'hit'; // rápido demais para esquivar
    await this.animCounter(T, A, out);
    if (A0.hp <= 0) await this.onDown(A);
  }
  async animCounter(D, V, out) {
    const st = this.stage, dir = Math.sign(V.x - D.x) || 1;
    this.setMsg(`${D.unit.name} contra-ataca!`);
    st.addFx({ kind: 'bigtext', text: 'CONTRA-ATAQUE!', x: 480, y: 112, size: 44, dur: .9, layer: 2, col: D.unit.side === 'ally' ? '#ffd23a' : '#ff7a6a' });
    await this.teleportTo(D, V.x - dir * 62, V.alt, dir);
    D.setPose(Math.random() < .5 ? 'punch' : 'kick', 50);
    const [cx, cy] = V.center();
    const tier = out.special === 'crush' ? 6 : 4;
    this.hitFx(cx - dir * 6, cy, tier);
    this.applyDamage(V.unit, out.dmg); this.dmgText(V, out.dmg, out.res === 'block' ? 'block' : 'hit');
    if (out.res === 'block') { V.setPose('block', 40); await tween(V, { x: V.x + dir * 14 }, .1, 'out'); }
    else { V.setPose('hitBig', 40); await tween(V, { x: V.x + dir * 70, alt: V.alt + 24 }, .16, 'out'); await tween(V, { alt: 0 }, .1, 'in'); }
    await sleep(.18);
    await this.returnHome(D, V);
  }

  async onDown(T) {
    const u = T.unit;
    if (u.isPlayer) {
      T.setPose('yamchaPose', 8); this.stage.groundFx.push({ kind: 'crater', x: T.x, y: T.y + 2, r: 80 });
      Sfx.play('fall');
      this.stage.addFx({ kind: 'bigtext', text: 'YAMCHA CAIU!', x: 480, y: 130, size: 58, dur: 2.2, layer: 2 });
      this.stage.addFx({ kind: 'text', text: pick(DEFEAT_LINES), x: 480, y: 190, size: 20, font: FONT_B, rise: 0, dur: 2.6, layer: 2 });
      await sleep(2.0);
    } else {
      T.setPose('down', 12); Sfx.play('fall');
      await sleep(.5);
      if (u.side === 'enemy') await tween(T, { alpha: 0 }, .4);
    }
  }

  // --------------------------------------------- animações corpo a corpo (uma por nível de carta)
  reach(T) { return T.unit.spec.monster ? 78 : 60; }
  // aplica um golpe no momento do contato: 'dodge' | 'block' | 'hit'
  async contact(A, T, out, i, n, tier, o) {
    o = o || {};
    const st = this.stage, dir = A.face;
    const [cx, cy] = T.center();
    if (out.res === 'dodge' && i === 0) {
      Sfx.play('whoosh');
      await this.zanzoken(T, T.x + dir * 72, o.dodgeAlt != null ? o.dodgeAlt : (Math.random() < .5 ? 90 : 0));
      this.dmgText(T, 0, 'dodge'); A.say('!?', .8);
      return 'dodge';
    }
    const per = Math.ceil(out.dmg / n);
    const part = i === n - 1 ? Math.max(0, out.dmg - per * (n - 1)) : per;
    if (out.res === 'block') {
      T.setPose('block', 40);
      this.hitFx(cx - dir * 12 + (o.dx || 0), cy + (o.dy || 0), 1); Sfx.play('block');
      this.applyDamage(T.unit, part); this.dmgText(T, part, 'block');
      await tween(T, { x: T.x + dir * 6 }, .06);
      return 'block';
    }
    this.hitFx(cx - dir * 6 + (o.dx || 0), cy + (o.dy || 0), tier, o.rot);
    this.applyDamage(T.unit, part); this.dmgText(T, part, 'hit');
    if (o.pose !== false) T.setPose(o.pose || 'hit', 40);
    return 'hit';
  }
  async slam(T, r) {
    const st = this.stage;
    T.setPose('hitDown', 30);
    await tween(T, { alt: 0 }, .12, 'in');
    st.groundFx.push({ kind: 'crater', x: T.x, y: T.y + 4, r: r || 70 });
    st.addFx({ kind: 'debris', x: T.x, y: T.y, n: 12, dur: 1.2 });
    st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 14, dur: .9, spread: 1.6 });
    st.shake(12, .5); Sfx.play('heavy');
    T.setPose('down', 20); await sleep(.35); if (T.unit.hp > 0) T.setPose('kneel', 8);
  }
  async teleportTo(A, x, alt, face) {
    Sfx.play('zanzoken'); A.addGhost(.7); A.visible = false; await sleep(.07);
    A.x = x; A.alt = alt || 0; if (face) A.face = face; A.visible = true;
  }
  async animMelee(A, T, card, out) {
    const t = card.type === 'tec' ? 'soco' : card.type, s = card.star;
    const dir = A.face, st = this.stage;
    const R = this.reach(T);
    const fin = async () => { A.ghostEvery = 0; st.speed = 0; st.dim = 0; st.radial = 0; A.spin = 0; A.face = dir; await sleep(.2); await this.returnHome(A, T); };
    let r;
    if (t === 'soco') {
      switch (s) {
        case 1: // jab rápido
          await this.dash(A, T.x - dir * R, .18); A.setPose('punch2', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, 1, 1); if (r === 'hit') await tween(T, { x: T.x + dir * 10 }, .1);
          break;
        case 2: // um-dois
          await this.dash(A, T.x - dir * R, .2); A.setPose('punch2', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, 2, 1); if (r === 'dodge') break;
          await sleep(.08); A.setPose('punch', 40); await sleep(.05);
          r = await this.contact(A, T, out, 1, 2, 2); if (r === 'hit') await tween(T, { x: T.x + dir * 26 }, .14, 'out');
          break;
        case 3: // direto pesado com zoom
          A.ghostEvery = .02; await this.dash(A, T.x - dir * R, .2);
          A.setPose('punch', 40); st.cam.zoom = 1.12; tween(st.cam, { zoom: 1 }, .35);
          r = await this.contact(A, T, out, 0, 1, 3);
          if (r === 'hit') { st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 8, dur: .6 }); await tween(T, { x: T.x + dir * 80 }, .25, 'out'); }
          break;
        case 4: // soco no estômago
          await this.dash(A, T.x - dir * (R - 6), .2); A.setPose('body', 40); await sleep(.06);
          r = await this.contact(A, T, out, 0, 1, 4, { dy: 12, pose: 'hitGut' });
          if (r === 'hit') {
            st.addFx({ kind: 'text', text: 'No estômago!', x: T.center()[0], y: T.headPos()[1] - 30, size: 22, dur: .9, font: FONT_B });
            await tween(T, { alt: 22 }, .12, 'out'); await tween(T, { alt: 0 }, .14, 'in'); T.setPose('kneel', 14); await sleep(.4);
          }
          break;
        case 5: // gancho para o alto
          await this.dash(A, T.x - dir * (R - 4), .2); A.setPose('kneel', 30); await sleep(.08); A.setPose('uppercut', 45);
          r = await this.contact(A, T, out, 0, 1, 5, { dy: -14, pose: 'hitBig' });
          if (r === 'hit') { T.ghostEvery = .04; await tween(T, { alt: 170, spin: -dir * Math.PI * 2 }, .4, 'out'); T.ghostEvery = 0; T.spin = 0; await tween(T, { alt: 0 }, .25, 'in'); st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 10, dur: .7 }); st.shake(6, .3); Sfx.play('kick', .6); T.setPose('down', 30); await sleep(.25); T.setPose('kneel', 10); }
          break;
        case 6: // martelo duplo vindo de cima
          await this.dash(A, T.x - dir * R, .2); A.setPose('axeUp', 30);
          await tween(A, { alt: 95, x: T.x - dir * 22 }, .22, 'out');
          A.setPose('axe', 45);
          r = await this.contact(A, T, out, 0, 1, 6, { dy: -22, dodgeAlt: 0 });
          if (r === 'hit') await this.slam(T, 75);
          await tween(A, { alt: 0 }, .15, 'in');
          break;
        default: { // 7: soco meteoro
          st.dim = .45; st.speed = .6; Sfx.play('aura');
          for (const k of [[1, 90], [-1, 0], [1, 40]]) { await this.teleportTo(A, T.x - dir * k[0] * (R + 10), k[1], k[0] > 0 ? dir : -dir); A.setPose('idle', 0); await sleep(.12); }
          await this.teleportTo(A, T.x - dir * R, 0, dir);
          A.setPose('punch', 50); st.flashScreen('#fff', .9); st.cam.zoom = 1.2; tween(st.cam, { zoom: 1 }, .5);
          st.addFx({ kind: 'bigtext', text: 'SOCO METEORO!', x: 480, y: 110, size: 54, dur: 1, layer: 2 });
          r = await this.contact(A, T, out, 0, 1, 7);
          st.dim = 0; st.speed = 0;
          if (r === 'hit') await this.knock(T, dir, 7);
        }
      }
    } else if (t === 'chute') {
      switch (s) {
        case 1: // rasteira
          await this.dash(A, T.x - dir * R, .2); A.setPose('lowkick', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, 1, 1, { dy: 34, pose: 'hit', dodgeAlt: 60 });
          if (r === 'hit') { T.setPose('down', 30); await sleep(.3); T.setPose('kneel', 12); await sleep(.15); }
          break;
        case 2: // chute frontal
          await this.dash(A, T.x - dir * (R + 6), .2); A.setPose('frontkick', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, 1, 2, { dy: 4 });
          if (r === 'hit') await tween(T, { x: T.x + dir * 48 }, .2, 'out');
          break;
        case 3: // chute giratório na cabeça
          await this.dash(A, T.x - dir * (R + 4), .2); A.setPose('highkick', 40); await sleep(.06);
          r = await this.contact(A, T, out, 0, 1, 3, { dy: -18 });
          if (r === 'hit') { await tween(T, { spin: dir * Math.PI * 2, x: T.x + dir * 30 }, .35, 'out'); T.spin = 0; T.setPose('hurt', 10); await sleep(.25); }
          break;
        case 4: // joelhada + chute
          await this.dash(A, T.x - dir * (R - 8), .2); A.setPose('knee', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, 2, 3, { dy: 10, pose: 'hitGut' }); if (r === 'dodge') break;
          await sleep(.12); A.setPose('kick', 40); await sleep(.05);
          r = await this.contact(A, T, out, 1, 2, 4);
          if (r === 'hit') { st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 8, dur: .6 }); await tween(T, { x: T.x + dir * 70 }, .25, 'out'); }
          break;
        case 5: // chute de costas giratório
          await this.dash(A, T.x - dir * (R + 4), .2); A.setPose('spinkick', 30);
          await tween(A, { spin: -dir * Math.PI * 2 }, .2, 'in'); A.spin = 0;
          r = await this.contact(A, T, out, 0, 1, 5, { pose: 'hitBig' });
          if (r === 'hit') { T.ghostEvery = .04; await tween(T, { x: T.x + dir * 190, alt: 70 }, .3, 'out'); T.ghostEvery = 0; await tween(T, { alt: 0 }, .18, 'in'); st.addFx({ kind: 'dust', x: T.x, y: T.y, n: 12, dur: .8, spread: 1.5 }); st.shake(7, .4); Sfx.play('kick', .7); T.setPose('down', 30); await sleep(.25); T.setPose('kneel', 10); }
          break;
        case 6: // chute para cima + machado
          await this.dash(A, T.x - dir * (R + 2), .2); A.setPose('highkick', 40);
          r = await this.contact(A, T, out, 0, 2, 4, { dy: -10, pose: 'hitBig' }); if (r === 'dodge') break;
          if (r === 'hit') await tween(T, { alt: 140 }, .25, 'out');
          A.setPose('jump', 30); await tween(A, { alt: (r === 'hit' ? 200 : 60), x: T.x - dir * 14 }, .2, 'out');
          A.setPose('axe', 45);
          r = await this.contact(A, T, out, 1, 2, 6, { dy: -26 });
          if (r === 'hit') await this.slam(T, 80);
          await tween(A, { alt: 0 }, .18, 'in');
          break;
        default: { // 7: chute broca voador
          A.setPose('jump', 20); Sfx.play('whoosh');
          await tween(A, { alt: 230, x: A.x - dir * 30 }, .3, 'out');
          A.setPose('drill', 40); A.ghostEvery = .02; st.speed = .7;
          st.addFx({ kind: 'bigtext', text: 'CHUTE BROCA!', x: 480, y: 110, size: 54, dur: 1, layer: 2 });
          const sp = tween(A, { spin: dir * Math.PI * 6 }, .45, 'lin');
          await tween(A, { alt: 40, x: T.x - dir * (R - 10) }, .45, 'in'); await sp; A.spin = 0;
          r = await this.contact(A, T, out, 0, 1, 7, { dy: -10, pose: 'hitBig', dodgeAlt: 120 });
          if (r === 'hit') { for (let i = 0; i < 3; i++) st.addFx({ kind: 'ring', x: T.x, y: T.y, r: 160 + i * 70, flat: .25, dur: .5 + i * .1 }); await this.slam(T, 110); st.flashScreen('#fff', .5); }
          await tween(A, { alt: 0 }, .15, 'in');
        }
      }
    } else { // combo
      const n = out.hits || 2;
      switch (s) {
        case 1: // soco + chute
          await this.dash(A, T.x - dir * R, .2); A.setPose('punch', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, n, 1); if (r === 'dodge') break;
          await sleep(.08); A.setPose('kick', 40); await sleep(.05);
          r = await this.contact(A, T, out, 1, n, 2); if (r === 'hit') await tween(T, { x: T.x + dir * 30 }, .15);
          break;
        case 2: // rasteira + gancho
          await this.dash(A, T.x - dir * R, .2); A.setPose('lowkick', 40); await sleep(.05);
          r = await this.contact(A, T, out, 0, n, 1, { dy: 30, pose: 'hurt' }); if (r === 'dodge') break;
          await sleep(.1); A.setPose('uppercut', 45);
          r = await this.contact(A, T, out, 1, n, 3, { dy: -14, pose: 'hitBig' });
          if (r === 'hit') { await tween(T, { alt: 60 }, .18, 'out'); await tween(T, { alt: 0 }, .16, 'in'); T.setPose('kneel', 12); }
          break;
        case 3: // soco-soco-chute
          await this.dash(A, T.x - dir * R, .2);
          for (let i = 0; i < n; i++) { A.setPose(['punch', 'punch2', 'highkick'][i % 3], 45); await sleep(.06); r = await this.contact(A, T, out, i, n, i === n - 1 ? 3 : 2, { dy: i === n - 1 ? -16 : rand(-8, 8) }); if (r === 'dodge') break; A.x += dir * 5; await sleep(.07); }
          if (r === 'hit') await tween(T, { x: T.x + dir * 50 }, .2, 'out');
          break;
        case 4: { // rajada de socos com imagens residuais
          await this.dash(A, T.x - dir * R, .18); A.ghostEvery = .03; st.speed = .3;
          let k = 0;
          for (let i = 0; i < 9; i++) {
            A.setPose(i % 2 ? 'punch2' : 'punch', 50); await sleep(.05);
            if (i % 3 === 2) { r = await this.contact(A, T, out, k, n, k === n - 1 ? 4 : 2, { dy: rand(-14, 14) }); k++; if (r === 'dodge') break; }
            else { st.addFx({ kind: 'impact', x: T.center()[0] - dir * 8, y: T.center()[1] + rand(-16, 16), r: 16, dur: .15 }); Sfx.play('punch', .4); }
          }
          A.ghostEvery = 0; st.speed = 0;
          if (r === 'hit') await tween(T, { x: T.x + dir * 70 }, .22, 'out');
          break;
        }
        case 5: // malabarismo aéreo
          await this.dash(A, T.x - dir * R, .2); A.setPose('uppercut', 45);
          r = await this.contact(A, T, out, 0, n, 3, { dy: -14, pose: 'hitBig' }); if (r === 'dodge') break;
          if (r === 'hit') await tween(T, { alt: 130 }, .22, 'out');
          A.setPose('jump', 30); await tween(A, { alt: r === 'hit' ? 120 : 30 }, .18, 'out');
          A.setPose('kick', 45); r = await this.contact(A, T, out, 1, n, 3, { dy: -6 });
          await sleep(.08); A.setPose('jump', 30); await tween(A, { alt: A.alt + 40 }, .1);
          A.setPose('axe', 45); r = await this.contact(A, T, out, 2, n, 5, { dy: -20 });
          if (r === 'hit') await this.slam(T, 60);
          await tween(A, { alt: 0 }, .18, 'in');
          break;
        case 6: { // ataque de teletransporte por todos os lados
          const spots = [[-1, 0, 'punch'], [1, 0, 'kick'], [-1, 70, 'highkick'], [0, 120, 'axe']];
          for (let i = 0; i < n; i++) {
            const [side, alt, pz] = spots[i % spots.length];
            const ax = side === 0 ? T.x - dir * 14 : T.x - dir * side * R;
            await this.teleportTo(A, ax, alt, side === 0 ? dir : (side > 0 ? dir : -dir));
            A.setPose(pz, 50); await sleep(.05);
            r = await this.contact(A, T, out, i, n, i === n - 1 ? 6 : 3, { dy: alt ? -20 : 0 });
            if (r === 'dodge') break;
            await sleep(.1);
          }
          if (r === 'hit') await this.slam(T, 70);
          A.alt = 0; A.face = dir;
          break;
        }
        default: { // 7: rush do lobo
          st.dim = .6; st.radial = .5; Sfx.play('aura');
          st.addFx({ kind: 'bigtext', text: 'RUSH DO LOBO!', x: 480, y: 110, size: 56, dur: 1.4, layer: 2 });
          await this.dash(A, T.x - dir * R, .15); A.ghostEvery = .02;
          for (let i = 0; i < n; i++) {
            A.setPose(['punch', 'highkick', 'punch2', 'uppercut'][i % 4], 60);
            st.flashScreen(i % 2 ? '#ffffff' : '#ffd23a', .55);
            r = await this.contact(A, T, out, i, n, i === n - 1 ? 7 : 4, { dy: rand(-20, 10) });
            if (r === 'dodge') break;
            await sleep(.12);
          }
          A.ghostEvery = 0; st.dim = 0; st.radial = 0;
          if (r === 'hit') await this.knock(T, dir, 7);
        }
      }
    }
    await fin();
  }
  async animCrush(A, T, card, out) {
    const st = this.stage, dir = A.face;
    if (card.star === 5) {
      st.dim = .75; A.say('...', .6); await sleep(.4);
      st.addFx({ kind: 'flashline', y: T.center()[1], dur: .3, layer: 2 }); Sfx.play('zanzoken');
      A.visible = false; await sleep(.15);
      A.x = T.x + dir * 70; A.face = -dir; A.visible = true; A.setPose(card.type === 'chute' ? 'kick' : 'punch', 0);
      st.dim = 0; this.hitFx(T.center()[0], T.center()[1], 6); st.flashScreen('#fff', .8);
      this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit', '#ffd23a');
      st.addFx({ kind: 'text', text: 'Nem viu de onde veio!', x: 480, y: 90, size: 26, dur: 1.6, layer: 2, rise: 0 });
      T.setPose('kneel', 6); await sleep(.9); A.face = dir;
    } else if (card.star === 6) {
      A.setPose('walk'); await tween(A, { x: T.x - dir * 54 }, .7, 'lin');
      A.setPose('finger', 20); await sleep(.25);
      st.addFx({ kind: 'text', text: 'peteleco', x: T.center()[0], y: T.center()[1] - 30, size: 24, dur: .8, font: FONT_B });
      Sfx.play('ding');
      this.hitFx(T.center()[0], T.center()[1], 3);
      this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit', '#ffd23a');
      T.setPose('hitBig', 30); T.ghostEvery = .04;
      await tween(T, { x: T.x + dir * 500, alt: 380 }, .7, 'out'); T.ghostEvery = 0; T.visible = false;
      st.addFx({ kind: 'twinkle', x: clamp(T.x, 60, 900), y: 70, dur: .8, layer: 2 }); Sfx.play('twinkle');
      await sleep(.8);
      T.x = dir > 0 ? 900 : 60; T.alt = 0; T.visible = true; T.setPose(T.unit.hp > 0 ? 'kneel' : 'down', 0);
    } else {
      A.setPose('powerup', 18); A.aura = A.unit.spec.aura || '#ffffff'; Sfx.play('aura');
      st.addFx({ kind: 'bigtext', text: 'HAAA!', x: A.x, y: A.headPos()[1] - 30, size: 50, dur: .9, layer: 2 });
      await sleep(.5);
      for (let i = 0; i < 3; i++) st.addFx({ kind: 'ring', x: A.center()[0], y: A.center()[1], r: 300 + i * 120, flat: .7, dur: .5 + i * .1 });
      st.shake(14, .6); st.flashScreen('#fff', .6); Sfx.play('boom');
      this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit', '#ffd23a');
      T.setPose('hitBig', 30); await tween(T, { x: T.x + dir * 460, alt: 40 }, .35, 'in'); T.visible = false;
      st.addFx({ kind: 'explosion', x: dir > 0 ? 900 : 60, y: 320, r: 120, dur: 1, layer: 0 });
      st.addFx({ kind: 'text', text: 'Só com o grito.', x: 480, y: 90, size: 26, dur: 1.8, layer: 2, rise: 0 });
      await sleep(1); A.aura = A.unit.buffs.kaioken ? '#ff3a3a' : null;
      T.x = dir > 0 ? 880 : 80; T.alt = 0; T.visible = true; T.setPose(T.unit.hp > 0 ? 'kneel' : 'down', 0);
    }
    await this.returnHome(A, T);
  }
  async animFutile(A, T, card, out) {
    const st = this.stage, dir = A.face;
    const tech = card.type === 'tec' ? TECHS[card.tech] : null;
    if (tech && tech.kind === 'ki') {
      await this.animTech(A, T, card, tech, Object.assign({}, out, { res: 'hit', futileFx: 1 }), true);
      st.addFx({ kind: 'dust', x: T.x, y: T.y - 60, n: 14, dur: 1.4, col: '#b0a8a0', spread: 2 });
      await sleep(.6);
      T.setPose('stand', 10); T.say('...', 1.4);
      st.addFx({ kind: 'text', text: `${T.unit.name} nem se mexeu.`, x: 480, y: 90, size: 26, dur: 2, layer: 2, rise: 0 });
      await sleep(.6); T.setPose('cross', 8); await sleep(.8);
      this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit', '#9a9a9a');
      A.say('sweat', 1.5); A.expr = 'shock'; await sleep(.8); A.expr = null;
      await this.returnHome(A, T); return;
    }
    await this.dash(A, T.x - dir * 60);
    if (card.star === 6 || card.type === 'chute') {
      A.setPose('kick', 30); T.setPose('block', 30); await sleep(.12); Sfx.play('block');
      st.addFx({ kind: 'text', text: 'Pegou o pé no ar!', x: 480, y: 90, size: 26, dur: 1.6, layer: 2, rise: 0 });
      await sleep(.5); T.setPose('throw', 20);
      this.applyDamage(T.unit, out.dmg);
      A.setPose('hitBig', 30); A.spin = 0;
      await tween(A, { x: A.x - dir * 260, alt: 120, spin: -dir * 12 }, .5, 'out');
      await tween(A, { alt: 0 }, .2, 'in'); A.spin = 0; A.setPose('down', 30);
      st.addFx({ kind: 'dust', x: A.x, y: A.y, n: 10, dur: .7 }); Sfx.play('kick', .6);
      await sleep(.4); A.setPose('kneel', 8); await sleep(.3);
    } else {
      A.setPose('punch', 30); await sleep(.08);
      this.hitFx(T.center()[0] - dir * 8, T.center()[1], 1); Sfx.play('block');
      T.setPose('stand', 30); await sleep(.4);
      T.say('?', 1.2);
      st.addFx({ kind: 'text', text: 'Nem fez cócegas.', x: 480, y: 90, size: 26, dur: 1.8, layer: 2, rise: 0 });
      this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit', '#9a9a9a');
      await sleep(.5);
      A.setPose('cry', 10); A.say('sweat', 1.6); A.expr = 'hurt';
      st.addFx({ kind: 'text', text: 'Ai ai ai, minha mão!', x: A.x, y: A.headPos()[1] - 40, size: 20, font: FONT_B, dur: 1.4 });
      await sleep(1.1); A.expr = null;
    }
    await this.returnHome(A, T);
  }

  async animTech(A, T, card, tech, out, noReturn) {
    const st = this.stage, dir = A.face;
    const col = tech.col || '#9fe6ff';
    const [tx, ty] = T.center();
    const hand = () => A.handPos();
    const finishHit = async (bigR) => {
      st.addFx({ kind: 'explosion', x: tx, y: ty, r: bigR || 70 + out.tier * 10, dur: .7 });
      Sfx.play('boom'); st.shake(4 + out.tier * 1.5, .5);
      if (!out.futileFx) { this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit'); await this.knock(T, dir, Math.min(7, out.tier)); }
    };
    const finishBlock = async () => {
      T.setPose('block', 30); Sfx.play('block');
      st.addFx({ kind: 'explosion', x: tx - dir * 20, y: ty, r: 50, dur: .5 });
      this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'block');
      await tween(T, { x: T.x + dir * 30 }, .2, 'out');
    };
    const finishDodge = async (missX) => {
      await this.zanzoken(T, T.x, 110);
      st.addFx({ kind: 'explosion', x: missX || tx + dir * 200, y: 340, r: 80, dur: .8, layer: 0 }); Sfx.play('boom');
      this.dmgText(T, 0, 'dodge');
    };
    switch (tech.anim) {
      case 'orb': case 'spit': {
        const ss = tech.anim === 'spit' ? 1 : card.star;
        const shot = async (x0, y0, r0, dur, toX, toY) => { const o = st.addFx({ kind: 'orb', x: x0, y: y0, r: r0, col, trail: 1 }); Sfx.play('ki'); await tween(o, { x: toX, y: toY }, dur, 'lin'); st.removeFx(o); return o; };
        if (ss <= 2) {
          for (let i = 0; i < ss; i++) { A.setPose(i % 2 ? 'punch2' : 'fire1', 40); await sleep(.08); const [hx, hy] = hand(); await shot(hx, hy, 7, .22, tx - dir * 10, ty + rand(-10, 10)); if (i < ss - 1) { st.addFx({ kind: 'impact', x: tx, y: ty, r: 22, dur: .2 }); Sfx.play('punch', .5); } }
        } else if (ss === 3) {
          A.setPose('fire1', 30); const [hx, hy] = hand(); const c0 = st.addFx({ kind: 'charge', x: hx, y: hy, r: 8, col, grow: .4 }); Sfx.play('charge'); await sleep(.4); st.removeFx(c0); await shot(hx, hy, 14, .28, tx, ty);
        } else if (ss === 4) {
          for (let i = 0; i < 4; i++) { A.setPose(i % 2 ? 'fire' : 'fire1', 50); const [hx, hy] = hand(); shot(hx, hy, 6, .2, tx + rand(-14, 14), ty + rand(-20, 20)).then(o => { st.addFx({ kind: 'explosion', x: o.x, y: o.y, r: 36, dur: .4 }); Sfx.play('punch', .4); }); await sleep(.09); }
          await sleep(.22);
        } else if (ss === 5) {
          A.setPose('charge', 20); A.aura = col;
          const c0 = st.addFx({ kind: 'charge', x: 0, y: 0, r: 10, col, grow: .8, update: f => { const h = A.center(); f.x = h[0] - dir * 16; f.y = h[1] + 12; } });
          Sfx.play('charge'); await sleep(.75); st.removeFx(c0);
          A.setPose('fire', 40); const [hx, hy] = hand(); await shot(hx, hy, 20, .3, tx, ty);
          A.aura = A.unit.buffs.kaioken ? '#ff3a3a' : null;
        } else if (ss === 6) {
          A.setPose('jump', 20); await tween(A, { alt: 130, x: A.x + dir * 40 }, .25, 'out'); A.setPose('hover', 20);
          for (let i = 0; i < 6; i++) { A.setPose(i % 2 ? 'fire' : 'fire1', 50); const [hx, hy] = hand(); shot(hx, hy, 7, .25, tx + rand(-26, 26), ty + rand(-10, 30)).then(o => { st.addFx({ kind: 'explosion', x: o.x, y: o.y, r: 40, dur: .45 }); Sfx.play('punch', .4); }); await sleep(.08); }
          await sleep(.25); tween(A, { alt: 0 }, .3, 'in');
        } else {
          A.setPose('castUp', 20); const [hx, hy] = A.headPos();
          const o = st.addFx({ kind: 'orb', x: hx, y: hy - 50, r: 6, col }); Sfx.play('charge'); st.dim = .3;
          await tween(o, { r: 42 }, .9, 'out');
          st.addFx({ kind: 'bigtext', text: tech.name.toUpperCase() + ' MÁXIMA!', x: 480, y: 110, size: 44, dur: 1, layer: 2 });
          A.setPose('throw', 40); await tween(o, { x: tx, y: ty }, .4, 'in'); st.removeFx(o); st.dim = 0; st.flashScreen('#fff', .8);
        }
        if (out.res === 'hit') await finishHit(50 + ss * 14);
        else if (out.res === 'block') await finishBlock();
        else await finishDodge();
        break;
      }
      case 'volley': {
        A.setPose('fire', 20); await sleep(.15);
        const n = 4 + card.star * 2;
        for (let i = 0; i < n; i++) {
          const [hx, hy] = hand(); Sfx.play('ki');
          const o = st.addFx({ kind: 'orb', x: hx, y: hy, r: 7, col });
          tween(o, { x: tx + rand(-30, 30), y: ty + rand(-40, 30) }, .2, 'lin').then(() => { st.removeFx(o); st.addFx({ kind: 'explosion', x: o.x, y: o.y, r: 40, dur: .45 }); Sfx.play('punch', .4); });
          A.setPose(i % 2 ? 'fire1' : 'fire', 40);
          await sleep(.06);
        }
        await sleep(.25);
        st.addFx({ kind: 'dust', x: tx, y: ty, n: 16, dur: 1.2, col: '#c8b8a0', spread: 2 });
        if (out.res === 'hit') { this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit'); await this.knock(T, dir, Math.min(5, out.tier)); }
        else if (out.res === 'block') await finishBlock();
        else { await this.zanzoken(T, T.x + dir * 40, 120); this.dmgText(T, 0, 'dodge'); }
        break;
      }
      case 'beam': {
        const ss = card.star, pose = tech.pose || 'charge';
        const isKame = !!tech.chant;
        const fromAir = ss === 6, w = [10, 16, 24, 30, 38, 44, 64][ss - 1];
        if (fromAir) { A.setPose('jump', 20); await tween(A, { alt: 140, x: A.x - dir * 10 }, .25, 'out'); A.setPose('hover', 20); }
        if (ss >= 7) { st.dim = .55; A.aura = A.unit.spec.aura || col; Sfx.play('aura'); st.radial = .3; }
        else if (ss === 5) A.aura = A.unit.spec.aura || col;
        const chargePose = ss === 1 ? 'fire1' : (pose === 'fire' ? 'charge' : pose);
        A.setPose(chargePose, 14);
        const chargeAt = () => { const h = (pose === 'masenko' || pose === 'point' || pose === 'powerup') ? A.headPos() : A.center(); return [h[0] + ((pose === 'charge' || pose === 'fire') && ss > 1 ? -dir * 18 : dir * 8), h[1] + (pose === 'powerup' ? 8 : (pose === 'charge' || pose === 'fire') ? 14 : -6)]; };
        let ch = null;
        if (ss > 1) { ch = st.addFx({ kind: 'charge', x: 0, y: 0, r: 6 + ss * 2, col, grow: .3 + ss * .12, update: f => { const pp = chargeAt(); f.x = pp[0]; f.y = pp[1]; } }); Sfx.play('charge'); }
        if (isKame && ss >= 3) { const words = ss === 3 ? ['KA...', 'ME...'] : tech.chant; for (const wd of words) { st.addFx({ kind: 'bigtext', text: wd, x: A.x + dir * 40, y: A.headPos()[1] - 40, size: 38 + ss * 3, dur: .5, layer: 2 }); await sleep(ss >= 7 ? .34 : .24); } }
        else await sleep(ss === 1 ? .12 : ss === 2 ? .25 : (tech.charge || .45 + ss * .06));
        if (ch) st.removeFx(ch);
        const shout = isKame ? (ss <= 2 ? 'HA!' : tech.shout) : tech.name.toUpperCase() + '!';
        st.addFx({ kind: 'bigtext', text: shout, x: 480, y: 110, size: 40 + ss * 5, dur: 1, layer: 2 });
        A.setPose(ss === 1 ? 'fire1' : pose === 'masenko' ? 'fire' : pose === 'point' ? 'finger' : pose === 'powerup' ? 'powerup' : pose === 'charge' ? 'fire' : pose, 30);
        await sleep(.05);
        const [hx, hy] = pose === 'powerup' ? [A.headPos()[0] + dir * 14, A.headPos()[1] + 8] : hand();
        const bm = st.addFx({ kind: 'beam', x1: hx, y1: hy, x2: hx, y2: hy, w, col, spiral: tech.spiral });
        Sfx.play('beam'); st.shake(2 + ss, .8);
        const hold = .12 + ss * .07;
        if (out.res === 'dodge') {
          const pr = tween(bm, { x2: dir > 0 ? 1000 : -40, y2: fromAir ? 470 : ty }, .3, 'in');
          await sleep(.12); await this.zanzoken(T, T.x, 140); await pr; await sleep(hold * .5);
          st.removeFx(bm); st.addFx({ kind: 'explosion', x: dir > 0 ? 940 : 20, y: fromAir ? 440 : 320, r: 90 + ss * 12, dur: 1, layer: 0 }); Sfx.play('boom'); st.shake(4 + ss, .7);
          this.dmgText(T, 0, 'dodge');
        } else if (out.res === 'block') {
          await tween(bm, { x2: tx - dir * 24, y2: ty }, .2, 'in');
          T.setPose('block', 30); Sfx.play('block');
          const pushT = tween(T, { x: T.x + dir * (20 + ss * 6) }, hold + .2, 'lin');
          const follow = () => { bm.x2 = T.center()[0] - dir * 24; };
          for (let k = 0; k < 6; k++) { follow(); await sleep((hold + .2) / 6); }
          await pushT; st.removeFx(bm); await finishBlock();
        } else {
          await tween(bm, { x2: tx, y2: ty }, .2, 'in');
          T.setPose('hitBig', 30);
          if (ss >= 5) { for (let k = 0; k < 6; k++) { T.x += dir * ss * 1.4; bm.x2 = T.center()[0]; await sleep(hold / 6); } } else await sleep(hold);
          st.removeFx(bm);
          if (ss >= 7) st.flashScreen('#fff', 1.2);
          if (fromAir) { st.addFx({ kind: 'explosion', x: tx, y: T.y - 10, r: 150, dur: 1 }); Sfx.play('boom'); st.shake(10, .6); if (!out.futileFx) { this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit'); await this.slam(T, 90); } }
          else await finishHit(70 + ss * 22);
        }
        st.dim = 0; st.radial = 0; A.aura = A.unit.buffs.kaioken ? '#ff3a3a' : null;
        if (fromAir) await tween(A, { alt: 0 }, .25, 'in');
        break;
      }
      case 'sokidan': case 'fireworks': {
        const ss = card.star;
        A.setPose('castUp', 20); Sfx.play('ki');
        const [hx, hy] = A.headPos();
        const o = st.addFx({ kind: 'orb', x: hx + dir * 10, y: hy - 30, r: 6, col, trail: 1 });
        await tween(o, { r: (tech.anim === 'fireworks' ? 12 : 8) + ss * (ss >= 7 ? 3 : 1.2) }, .3 + ss * .05, 'out');
        st.addFx({ kind: 'bigtext', text: tech.name.toUpperCase() + '!', x: 480, y: 110, size: 54, dur: 1, layer: 2 });
        A.setPose('point', 20);
        if (tech.anim === 'fireworks') {
          await tween(o, { y: 60, x: (A.x + T.x) / 2 }, .45, 'out'); st.removeFx(o);
          st.addFx({ kind: 'explosion', x: o.x, y: o.y, r: 50, dur: .4 }); Sfx.play('ding');
          const shards = [];
          for (let i = 0; i < 4 + ss; i++) shards.push(st.addFx({ kind: 'orb', x: o.x, y: o.y, r: 6 + ss * .6, col: pick(['#ffb0f0', '#9fe6ff', '#ffe27a', '#b0ffb0']) }));
          await Promise.all(shards.map((s2, i) => tween(s2, { x: tx + rand(-40, 40), y: ty + rand(-40, 40) }, .35 + i * .04, 'in').then(() => { st.removeFx(s2); st.addFx({ kind: 'explosion', x: s2.x, y: s2.y, r: 45, dur: .45, col: s2.col }); Sfx.play('punch', .5); })));
          if (out.res === 'dodge' && out.homing2 !== 'hit') { this.dmgText(T, 0, 'dodge'); await this.zanzoken(T, T.x + dir * 50, 0); }
          else { this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, out.res === 'block' ? 'block' : 'hit'); await this.knock(T, dir, Math.min(6, out.tier)); }
          break;
        }
        // trajetória diferente para cada estrela
        const path = [];
        if (ss <= 2) path.push([(o.x + tx) / 2, 90 - ss * 20]);
        else if (ss <= 4) { path.push([o.x + dir * 140, 60], [tx - dir * 70, 390], [tx + dir * 90, 120]); if (ss === 4) path.push([tx - dir * 120, 200]); }
        else if (ss === 5) { for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * TAU * 2; path.push([tx + Math.cos(a) * 120, ty + Math.sin(a) * 80]); } }
        else if (ss === 6) path.push([o.x, -40], [tx, -40]);
        else { for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * TAU; path.push([480 + Math.cos(a) * 400, 250 + Math.sin(a) * 200]); } path.push([tx, -50]); st.dim = .35; }
        for (let k = 0; k < path.length; k++) { await tween(o, { x: path[k][0], y: path[k][1] }, ss === 5 || ss >= 7 ? .055 : .18, 'lin'); if (k % 2 === 0 && ss >= 3) { A.setPose(k % 4 === 0 ? 'castUp' : 'point', 30); } }
        if (out.res === 'dodge') {
          await tween(o, { x: tx, y: ty }, .2, 'in');
          await this.zanzoken(T, T.x + dir * 60, 0);
          await tween(o, { x: tx + dir * 160, y: ty + 40 }, .2, 'out');
          if (out.homing2 === 'hit') {
            st.addFx({ kind: 'text', text: 'Volta!', x: A.x, y: A.headPos()[1] - 40, size: 26, dur: 1 });
            A.setPose('castUp', 30); Sfx.play('ki');
            const [nx, ny] = T.center();
            await tween(o, { x: nx, y: ny }, .25, 'in'); st.removeFx(o);
            st.addFx({ kind: 'explosion', x: nx, y: ny, r: 70 + ss * 10, dur: .7 }); Sfx.play('boom');
            this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit'); await this.knock(T, dir, Math.min(6, out.tier));
          } else {
            await tween(o, { x: dir > 0 ? 1000 : -40, y: 200 }, .3, 'in'); st.removeFx(o);
            this.dmgText(T, 0, 'dodge');
          }
        } else {
          await tween(o, { x: tx, y: ty }, .2, 'in'); st.removeFx(o);
          if (ss >= 7) st.flashScreen('#fff', .9);
          if (out.res === 'block') await finishBlock(); else await finishHit(70 + ss * 14);
        }
        st.dim = 0;
        break;
      }
      case 'wolf': case 'fullmoon': {
        const full = tech.anim === 'fullmoon';
        const ss = full ? 7 : card.star;
        if (full) {
          st.dim = .6; A.setPose('powerup', 12); A.aura = '#dff4ff'; Sfx.play('aura');
          const moon = st.addFx({ kind: 'custom', layer: 0, draw: (c2, f) => { c2.save(); c2.globalAlpha = Math.min(1, f.t * 2); dot(c2, 480, 120, 70, '#fffbe6'); dot(c2, 455, 105, 12, 'rgba(200,190,160,.6)'); dot(c2, 505, 140, 9, 'rgba(200,190,160,.6)'); c2.restore(); } });
          st.addFx({ kind: 'bigtext', text: 'AUUUUUUU!', x: 480, y: 220, size: 70, dur: 1.4, layer: 2, col: '#dff4ff', stroke: '#1a2a5a' });
          await sleep(1.2); st.removeFx(moon);
        } else if (ss >= 5) { A.setPose('powerup', 14); A.aura = tech.col; Sfx.play('aura'); await sleep(.35); }
        st.addFx({ kind: 'bigtext', text: full ? 'LOBO DA LUA CHEIA!' : 'GARRA DO LOBO!', x: 480, y: 100, size: 46 + ss * 2, dur: 1.1, layer: 2 });
        if (ss >= 7 && !full) { st.addFx({ kind: 'wolf', x: A.x, y: A.center()[1], s: 1.8, vx: dir * 520, dur: .8, col: tech.col }); st.speed = .6; }
        else st.addFx({ kind: 'wolf', x: A.x + dir * 30, y: A.center()[1], s: full ? 1.6 : .8 + ss * .12, vx: dir * 300, dur: .7, col: tech.col });
        A.setPose('claw', 20); await sleep(.15);
        await this.dash(A, T.x - dir * this.reach(T), .2 - Math.min(.1, ss * .012));
        if (out.res === 'dodge') {
          A.setPose('claw', 30); await this.zanzoken(T, T.x + dir * 80, 90); this.dmgText(T, 0, 'dodge'); await sleep(.3);
        } else {
          const hits = out.hits || 3, per = Math.ceil(out.dmg / hits);
          const slashes = 1 + (ss >= 3 ? 1 : 0) + (ss >= 6 ? 1 : 0);
          A.ghostEvery = ss >= 4 ? .025 : .04; st.speed = Math.max(st.speed, .3);
          for (let i = 0; i < hits; i++) {
            A.setPose(i % 2 ? 'clawB' : 'claw', 40);
            const [cx, cy] = T.center();
            for (let k = 0; k < slashes; k++) st.addFx({ kind: 'slash', x: cx + rand(-8, 8), y: cy + rand(-14, 14), s: (full ? 1.3 : .9 + ss * .05), rot: (i % 2 ? .6 : -.6) * dir + k * .5, dur: .3 });
            Sfx.play(out.res === 'block' ? 'block' : 'punch', .8);
            if (out.res !== 'block') { T.setPose('hit', 30); st.shake(2 + ss * .4, .2); } else T.setPose('block', 30);
            const d = i === hits - 1 ? out.dmg - per * (hits - 1) : per;
            this.applyDamage(T.unit, d); this.dmgText(T, d, out.res === 'block' ? 'block' : 'hit');
            await sleep(Math.max(.05, .1 - ss * .006)); A.x += dir * 4;
          }
          A.ghostEvery = 0; st.speed = 0;
          if (out.res !== 'block') {
            if (ss <= 2) { A.setPose('fire1', 30); this.hitFx(T.center()[0], T.center()[1], 2); await this.knock(T, dir, 2); }
            else if (ss <= 4) { A.setPose('fire1', 30); this.hitFx(T.center()[0], T.center()[1], 4); st.addFx({ kind: 'wolf', x: T.center()[0], y: T.center()[1], s: 1, dur: .5, col: tech.col }); await this.knock(T, dir, 4); }
            else if (ss <= 6) { A.setPose('uppercut', 40); this.hitFx(T.center()[0], T.center()[1] - 10, 5); st.addFx({ kind: 'wolf', x: T.center()[0], y: T.center()[1] - 20, s: 1.4, dur: .6, col: tech.col }); await tween(T, { alt: 150, spin: -dir * Math.PI * 2 }, .35, 'out'); T.spin = 0; if (ss === 6) await this.slam(T, 70); else { await tween(T, { alt: 0 }, .22, 'in'); T.setPose('down', 30); await sleep(.2); T.setPose('kneel', 10); } }
            else { A.setPose('fire1', 30); this.hitFx(T.center()[0], T.center()[1], 7); st.addFx({ kind: 'wolf', x: T.center()[0], y: T.center()[1], s: full ? 2.4 : 2, dur: .6, col: tech.col }); await this.knock(T, dir, 7); }
          }
        }
        st.dim = 0; A.aura = A.unit.buffs.kaioken ? '#ff3a3a' : null;
        break;
      }
      case 'disc': {
        A.setPose('castUp', 20);
        const [hx, hy] = A.headPos();
        const d = st.addFx({ kind: 'disc', x: hx, y: hy - 40, r: 10 });
        Sfx.play('charge'); await tween(d, { r: 30 }, .5);
        st.addFx({ kind: 'bigtext', text: 'KIENZAN!', x: 480, y: 110, size: 56, dur: 1, layer: 2 });
        A.setPose('throw', 30); Sfx.play('whoosh');
        if (out.res === 'dodge') { const p = tween(d, { x: dir > 0 ? 1000 : -40, y: ty }, .35, 'lin'); await this.zanzoken(T, T.x, 120); await p; st.removeFx(d); this.dmgText(T, 0, 'dodge'); }
        else { await tween(d, { x: tx, y: ty }, .25, 'lin'); st.removeFx(d); st.addFx({ kind: 'slash', x: tx, y: ty, s: 1.6, rot: 0, dur: .4 }); if (out.res === 'block') await finishBlock(); else await finishHit(70); }
        break;
      }
      case 'finger': {
        A.setPose('finger', 24); await sleep(.25);
        const [hx, hy] = hand();
        const bm = st.addFx({ kind: 'beam', x1: hx, y1: hy, x2: hx, y2: hy, w: 7, col });
        Sfx.play('ki');
        if (out.res === 'dodge') { const p = tween(bm, { x2: dir > 0 ? 1000 : -40, y2: ty }, .12, 'lin'); await this.zanzoken(T, T.x, 100); await p; await sleep(.1); st.removeFx(bm); this.dmgText(T, 0, 'dodge'); }
        else { await tween(bm, { x2: tx, y2: ty }, .1, 'lin'); await sleep(.12); st.removeFx(bm); if (out.res === 'block') await finishBlock(); else await finishHit(50); }
        break;
      }
      case 'bigball': {
        A.setPose('castUp', 20);
        const [hx, hy] = A.headPos();
        const o = st.addFx({ kind: 'orb', x: hx, y: hy - 50, r: 6, col });
        Sfx.play('charge'); await tween(o, { r: 30 + card.star * 3 }, .8, 'out');
        st.addFx({ kind: 'bigtext', text: tech.name.toUpperCase() + '!', x: 480, y: 110, size: 54, dur: 1, layer: 2 });
        A.setPose('throw', 30);
        if (out.res === 'dodge') { const p = tween(o, { x: tx + dir * 120, y: 380 }, .5, 'in'); await this.zanzoken(T, T.x, 140); await p; st.removeFx(o); st.addFx({ kind: 'explosion', x: o.x, y: o.y, r: 160, dur: 1, layer: 0 }); Sfx.play('boom'); st.shake(10, .8); this.dmgText(T, 0, 'dodge'); }
        else { await tween(o, { x: tx, y: ty }, .45, 'in'); st.removeFx(o); if (out.res === 'block') await finishBlock(); else await finishHit(150); }
        break;
      }
      case 'wave': {
        A.setPose('powerup', 18); A.aura = A.unit.spec.aura || '#ffd27a'; Sfx.play('aura');
        await sleep(.4);
        st.addFx({ kind: 'bigtext', text: tech.name.toUpperCase() + '!', x: 480, y: 110, size: 50, dur: 1, layer: 2 });
        for (let i = 0; i < 3; i++) st.addFx({ kind: 'ring', x: A.center()[0], y: A.center()[1], r: 520, flat: .6, dur: .55 + i * .12, col: tech.col });
        st.shake(10, .6); Sfx.play('boom'); await sleep(.25);
        A.aura = null;
        if (out.res === 'dodge') { await this.zanzoken(T, T.x, 160); this.dmgText(T, 0, 'dodge'); }
        else if (out.res === 'block') await finishBlock();
        else { this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit'); await this.knock(T, dir, Math.min(6, out.tier + 1)); }
        break;
      }
      case 'drain': {
        await this.dash(A, T.x - dir * 70);
        A.setPose('claw', 30); this.hitFx(tx, ty, 3);
        if (out.res === 'dodge') { await this.zanzoken(T, T.x + dir * 60, 80); this.dmgText(T, 0, 'dodge'); }
        else {
          T.setPose('hurt', 20); Sfx.play('charge');
          st.addFx({ kind: 'text', text: 'ABSORVENDO...', x: 480, y: 100, size: 30, dur: 1.2, layer: 2, rise: 0, col: '#b6ff7a' });
          await sleep(.8);
          this.applyDamage(T.unit, out.dmg); this.dmgText(T, out.dmg, 'hit');
          A.unit.hp = Math.min(A.unit.maxHp, A.unit.hp + Math.round(out.dmg * .6));
          st.addFx({ kind: 'text', text: '+' + Math.round(out.dmg * .6), x: A.headPos()[0], y: A.headPos()[1], col: PAL.hp, size: 30, dur: 1 });
          await this.knock(T, dir, 3);
        }
        break;
      }
      default: await this.animMelee(A, T, card, out); return;
    }
    if (!noReturn) await this.returnHome(A, T);
  }

  // buffs (Kaioken, pose, barreira)
  async animBuff(A, card, tech) {
    const st = this.stage, u = A.unit;
    if (tech.anim === 'kaioken') {
      const lvl = card.star <= 2 ? 2 : card.star <= 4 ? 3 : card.star <= 6 ? 10 : 20;
      const mul = 1 + .18 * Math.min(card.star, 7);
      A.setPose('powerup', 14); A.aura = '#ff3a3a'; Sfx.play('aura');
      st.tintCol = '#ff2a2a'; st.tintA = .25;
      st.addFx({ kind: 'bigtext', text: `KAIOKEN x${lvl}!`, x: 480, y: 120, size: 66, dur: 1.4, layer: 2, col: '#ff5a4a', stroke: '#3a0606' });
      st.shake(6, .8); await sleep(1.2); st.tintA = 0;
      u.buffs.kaioken = { mul, turns: 3, lvl: Math.min(card.star, 7) / 3 };
      st.addFx({ kind: 'text', text: `Poder x${mul.toFixed(2)} por 3 turnos`, x: 480, y: 170, size: 24, dur: 1.6, layer: 2, rise: 0, font: FONT_B });
      await sleep(.6); A.setPose('idle');
    } else if (tech.anim === 'pose') {
      A.setPose(pick(['victory', 'castUp', 'highkick', 'hips']), 10);
      st.addFx({ kind: 'bigtext', text: 'POSE ESPECIAL!', x: 480, y: 120, size: 58, dur: 1.4, layer: 2, col: '#ff9ad8' });
      for (let i = 0; i < 8; i++) st.addFx({ kind: 'twinkle', x: A.x + rand(-60, 60), y: A.headPos()[1] + rand(-40, 60), dur: .8 + i * .05 });
      Sfx.play('ding'); await sleep(1.4);
      st.addFx({ kind: 'text', text: 'Não causou dano. Mas foi lindo.', x: 480, y: 170, size: 22, dur: 1.6, layer: 2, rise: 0, font: FONT_B });
      u.buffs.power = { mul: 1.1, turns: 2 };
      await sleep(.8); A.setPose('idle');
    } else if (tech.anim === 'barrier') {
      A.setPose('fire', 20); Sfx.play('ki');
      const b = st.addFx({ kind: 'custom', draw: (c2, f) => { c2.save(); c2.globalCompositeOperation = 'lighter'; ell(c2, A.center()[0], A.center()[1], 80, 100, 0, 'rgba(120,200,255,.18)', 'rgba(160,220,255,.7)', 3); c2.restore(); }, dur: 1.2 });
      await sleep(1.1); u.buffs.barrier = { mul: 1, turns: 2 };
      A.setPose('idle');
    }
  }

  async outro() {
    G.timeScale = 1;
    const r = this.result;
    if (r === 'win' || r === 'survive') {
      if (this.cfg.noVictory) return this.sync();
      this.view = 'fp';
      Music.play('victory');
      this.victoryT = 0; this.mode = 'victory';
      const xp = this.cfg.xp != null ? this.cfg.xp : this.enemies.reduce((a, e) => a + (e.xp || 10), 0);
      this.setMsg(r === 'survive' ? 'Yamcha aguentou firme!' : 'VITÓRIA!');
      await sleep(1.2);
      this.sync();
      if (xp > 0 && S.player) {
        UI.toast(`+${xp} XP`, { col: PAL.hi });
        await gainXP(xp);
      }
    } else {
      this.sync();
    }
  }
  sync() {
    if (!this.player || !S.player) return;
    S.player.hp = Math.max(1, this.player.hp); S.player.ki = this.player.ki;
  }

  // --------------------------------------------- desenho
  draw(c) {
    if (this.view === 'tp') this.drawTP(c); else this.drawFP(c);
    if (this.flashA > 0) { c.fillStyle = `rgba(255,255,255,${this.flashA})`; c.fillRect(0, 0, W, H); this.flashA = Math.max(0, this.flashA - .08); }
    if (this.enterK < 1) {
      c.save(); c.fillStyle = '#000';
      const k = this.enterK;
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + k * 2; c.beginPath(); c.moveTo(480, 270); c.arc(480, 270, 700, a, a + (TAU / 12) * (1 - k)); c.closePath(); c.fill(); }
      c.restore();
    }
  }
  enemyPos(i, n) {
    const xs = n === 1 ? [480] : n === 2 ? [320, 640] : n === 3 ? [220, 480, 740] : [150, 370, 590, 810];
    return xs[i] || 480;
  }
  drawFP(c) {
    const st = this.stage;
    drawBackdrop(c, this.cfg.bg || 'wasteland', this.t);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, W, H);
    const es = this.enemies.filter(e => e.hp > 0);
    const ox = this.fpShake ? rand(-this.fpShake, this.fpShake) : 0;
    es.forEach((e, i) => {
      const x = this.enemyPos(i, es.length) + ox;
      const b = e.spec.build;
      let sc = b === 'big' ? 1.42 : b === 'fat' ? 1.55 : b === 'kid' ? 2.45 : b === 'small' ? 2.0 : b === 'tiny' ? 2.6 : b === 'tall' ? 1.6 : 1.72;
      if (e.spec.monster) sc = e.spec === SPECS.oozaru ? 1.05 : 1.6;
      sc *= (e.scale || 1) * (es.length > 2 ? .85 : es.length > 1 ? 1.15 : 1.4);
      const y = 386 - (1 - this.enterK) * 60;
      const targeted = this.mode === 'target' && i === this.tgtSel;
      if (targeted) { c.save(); c.globalCompositeOperation = 'lighter'; ell(c, x, y - 6, 80, 18, 0, 'rgba(255,210,60,.45)'); c.restore(); }
      if (e.buffs.kaioken || e.boss) drawAura(c, x, y, 220 * sc / 2.25, e.spec.aura || '#ffffff', this.t, .9 + (e.boss ? .1 : 0), 1);
      drawFront(c, e.spec, x, y, sc, { t: this.t + e.uid, expr: e.hp / e.maxHp < .3 ? 'hurt' : 'determined', blink: ((this.t + e.uid) % 4) > 3.85, col: e.col });
      // nome + barra
      const top = 120;
      c.font = `20px ${FONT_D}`; const w = 150;
      drawPanel(c, x - w / 2, top - 30, w, 46, { r: 8, lw: 2, edge: targeted ? PAL.hi : PAL.edge2 });
      outlinedText(c, e.name, x, top - 9, 18, targeted ? PAL.hi : PAL.ink, OUT, FONT_D, 'center', 3);
      bar(c, x - w / 2 + 10, top - 2, w - 20, 8, e.hp / e.maxHp, e.hp / e.maxHp < .3 ? PAL.red : '#ff9a3a');
      if (targeted) { const bb = Math.sin(this.t * 8) * 4; poly(c, [[x - 12, top - 46 + bb], [x + 12, top - 46 + bb], [x, top - 34 + bb]], PAL.hi, OUT, 2); }
      Hit.add(x - 80, top - 30, 160, 300, () => { if (this.mode === 'target' && !UI.blocking()) this.tgtPick(i); }, () => { if (this.mode === 'target') this.tgtSel = i; });
    });
    // mensagem
    if (this.msg) {
      drawPanel(c, 16, 12, 928, 48, { r: 8 });
      txt(c, this.msg, 36, 44, 22, PAL.ink);
    }
    if (this.mode === 'cards' || this.mode === 'target') this.drawCards(c);
    else this.drawHUD(c);
    if (this.healFx) { const k = this.healFx.t; c.save(); c.globalAlpha = clamp(1.6 - k, 0, 1); for (let i = 0; i < 10; i++) { const a = i * .63 + k * 3; dot(c, 84 + Math.cos(a) * 50, 462 - k * 60 + Math.sin(a) * 30, 4, '#9affb0'); } outlinedText(c, this.healFx.txt, 300, 380 - k * 30, 28, PAL.hp, OUT, FONT_D, 'center', 5); c.restore(); }
    if (this.mode === 'victory') {
      const k = Ease.back(Math.min(1, (this.t % 100) * 2));
      outlinedText(c, this.result === 'survive' ? 'AGUENTOU!' : 'VITÓRIA!', 480, 250, 84, '#ffd23a', '#5a1a0a', FONT_D, 'center', 12);
    }
  }
  drawHUD(c) {
    const p = this.player;
    drawPanel(c, 16, 392, 560, 136);
    if (p) {
      c.save(); c.fillStyle = '#2a3270'; c.fillRect(28, 404, 112, 112);
      drawPortrait(c, p.spec, 84, 462, 112, p.hp <= 0 ? 'hurt' : p.hp / p.maxHp < .3 ? 'sweat' : 'determined', this.t, {});
      c.strokeStyle = PAL.edge; c.lineWidth = 2.5; c.strokeRect(28, 404, 112, 112); c.restore();
      outlinedText(c, `YAMCHA  Nv ${S.player.lvl}`, 152, 424, 22, PAL.hi, OUT, FONT_D, 'left', 3);
      txt(c, 'VIDA', 152, 450, 15, PAL.dim); bar(c, 196, 438, 220, 14, p.hp / p.maxHp, p.hp / p.maxHp < .3 ? PAL.red : PAL.hp); txt(c, `${Math.ceil(p.hp)}/${p.maxHp}`, 424, 451, 15, PAL.ink);
      txt(c, 'KI', 152, 476, 15, PAL.dim); bar(c, 196, 464, 220, 14, p.ki / p.maxKi, PAL.ki); txt(c, `${Math.floor(p.ki)}/${p.maxKi}`, 424, 477, 15, PAL.ink);
      txt(c, `Poder de luta: ${fmt(unitPL(p))}${this.kk ? `  (KAIOKEN x${this.kk})` : p.buffs.gravity ? `  (${this.cfg.gravity}G)` : ''}`, 152, 504, 16, this.kk ? '#ff7a6a' : p.buffs.gravity ? '#ffb070' : PAL.ink);
      if (p.defending) txt(c, 'EM GUARDA', 152, 522, 14, PAL.ki);
    }
    const others = this.allies.filter(a => a !== p);
    others.slice(0, 3).forEach((a, i) => {
      const y = 410 + i * 38;
      txt(c, a.name, 470, y + 8, 15, a.hp > 0 ? PAL.ink : PAL.dim, 'left', FONT_D);
      bar(c, 470, y + 14, 94, 8, a.hp / a.maxHp, a.hp > 0 ? PAL.hp : '#555');
    });
    if (others.length && p) { c.strokeStyle = PAL.edge2; c.beginPath(); c.moveTo(458, 404); c.lineTo(458, 516); c.stroke(); }
    drawPanel(c, 588, 392, 356, 136);
    const kkOn = this.hasKaioken();
    const labels = ['ATACAR', 'DEFENDER', 'ITENS', 'SENTIR KI', 'FUGIR'];
    if (kkOn) labels.push(this.kk === 0 ? 'KAIOKEN' : this.kk === 2 ? 'KAIOKEN x3' : 'DESFAZER');
    const active = this.mode === 'menu' && !!this.inputRes;
    const pos = this.menuPos();
    labels.forEach((l, i) => {
      const [col, row] = pos[i];
      const w = row === 0 ? 108 : kkOn ? 108 : 164, x = row === 0 ? 600 + col * 114 : kkOn ? 600 + col * 114 : 600 + col * 170, y = 404 + row * 58, h = 50;
      const sel = active && i === this.menuSel;
      const red = i === 5;
      c.fillStyle = sel ? (red ? 'rgba(230,50,40,.95)' : 'rgba(242,162,58,.9)') : (red ? 'rgba(200,30,30,.28)' : 'rgba(255,255,255,.06)'); c.fillRect(x, y, w, h);
      c.strokeStyle = sel ? '#fff4b0' : red ? '#ff6a5a' : PAL.edge2; c.lineWidth = 2; c.strokeRect(x, y, w, h);
      outlinedText(c, l, x + w / 2, y + 34, row === 0 || kkOn ? (l.length > 9 ? 16 : 20) : 22, active ? '#fff' : PAL.dim, red ? '#3a0606' : OUT, FONT_D, 'center', 4);
      if (active) Hit.add(x, y, w, h, () => { if (!UI.blocking() && this.mode === 'menu') { this.menuSel = i; this.menuPick(i); } }, () => { if (this.menuSel !== i) { this.menuSel = i; Sfx.play('blip'); } });
    });
  }
  drawCards(c) {
    c.fillStyle = 'rgba(6,8,24,.72)'; c.fillRect(0, 300, W, H - 300);
    const n = this.hand.length, cw = 118, ch = 164, gap = 12;
    const x0 = 480 - ((n + 1) * (cw + gap)) / 2 + gap / 2;
    const cur = this.hand[this.cardSel];
    if (cur && this.mode === 'cards') {
      const tech = cur.type === 'tec' && cur.tech ? TECHS[cur.tech] : null;
      const d = cur.type === 'tec' && !cur.tech ? `Carta especial ★${cur.star}: escolha qualquer técnica de energia que você conhece. Cada uma custa um Ki diferente.` : tech ? `${tech.name}: ${tech.desc || ''}${tech.kind !== 'buff' ? '  (' + techCost(cur.tech, cur.star) + ' de Ki)' : ''}` : cur.type === 'combo' ? `Combinação de ${2 + Math.floor(cur.star / 3)} golpes seguidos.` : `${CARD_TYPES[cur.type].name.toLowerCase()} de força ${cur.star}.`;
      txt(c, d, 480, 326, 18, PAL.ink, 'center');
    }
    txt(c, `Ações: ${this.sel.length}/${this.nAct}   ·   Ki: ${Math.floor(this.player.ki)}   ·   Dica: DEFENDER fortalece suas cartas (+1★)`, 480, 528, 15, PAL.dim, 'center');
    if (this.boostT > 0) { c.save(); c.globalAlpha = clamp(this.boostT, 0, 1); outlinedText(c, '+1 ★ — A DEFESA FORTALECEU SUAS CARTAS!', 480, 300, 26, '#ffd23a', OUT, FONT_D, 'center', 5); c.restore(); }
    this.hand.forEach((card, i) => {
      const order = this.sel.indexOf(card) + 1;
      const hov = this.mode === 'cards' && i === this.cardSel;
      const x = x0 + i * (cw + gap), y = 344 - (hov ? 14 : 0) - (order ? 8 : 0);
      if (this.boostT > 0) { c.save(); c.globalAlpha = clamp(this.boostT, 0, 1) * .8; c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,210,80,.5)'; c.beginPath(); c.roundRect ? c.roundRect(x - 6, y - 6, cw + 12, ch + 12, 14) : c.rect(x - 6, y - 6, cw + 12, ch + 12); c.fill(); c.restore(); }
      drawCard(c, card, x, y, cw, ch, { sel: hov || order, order: order || null, dis: !order && !this.cardOk(card), cost: card.type === 'tec' && card.tech && TECHS[card.tech].kind !== 'buff' ? techCost(card.tech, card.star) : null });
      if (this.mode === 'cards') Hit.add(x, y, cw, ch, () => { if (!UI.blocking()) { this.cardSel = i; this.cardPick(i); } }, () => { if (this.cardSel !== i) { this.cardSel = i; Sfx.play('card'); } });
    });
    const bx = x0 + n * (cw + gap), by = 380, hov = this.mode === 'cards' && this.cardSel === n;
    c.fillStyle = hov ? '#f2851c' : (this.sel.length ? '#8a4a10' : '#3a3040'); c.fillRect(bx, by, cw, 90);
    c.strokeStyle = hov ? '#fff4b0' : PAL.edge2; c.lineWidth = 3; c.strokeRect(bx, by, cw, 90);
    outlinedText(c, 'LUTAR!', bx + cw / 2, by + 56, 32, '#fff', OUT, FONT_D, 'center', 5);
    if (this.mode === 'cards') Hit.add(bx, by, cw, 90, () => { if (!UI.blocking()) this.cardPick(n); }, () => { this.cardSel = n; });
  }
  drawTP(c) {
    this.stage.draw(c);
    const bars = (u, x, align) => {
      const w = 300;
      const bx = align === 'left' ? x : x - w;
      drawPanel(c, bx, 12, w, 60, { r: 8, lw: 2 });
      outlinedText(c, u.name, align === 'left' ? bx + 14 : bx + w - 14, 36, 20, PAL.hi, OUT, FONT_D, align, 3);
      bar(c, bx + 14, 44, w - 28, 10, u.hp / u.maxHp, u.hp / u.maxHp < .3 ? PAL.red : PAL.hp);
      if (!u.noKi) bar(c, bx + 14, 57, w - 28, 6, u.ki / u.maxKi, PAL.ki);
    };
    if (this.L) bars(this.L.unit, 16, 'left');
    if (this.R) bars(this.R.unit, 944, 'right');
  }
}
function avgSpd(list) { return list.length ? list.reduce((a, u) => a + u.spd * buffMul(u), 0) / list.length : 1; }
function buffMul(u) { let m = 1; if (u.buffs.kaioken) m *= u.buffs.kaioken.mul; if (u.buffs.power) m *= u.buffs.power.mul; if (u.buffs.gravity) m *= u.buffs.gravity.mul; return m; }

// Execução de buff dentro do fluxo de ação
const _execOrig = Battle.prototype.execute;
Battle.prototype.execute = async function (act) {
  const card = act.card;
  if (card && card.type === 'tec' && TECHS[card.tech] && TECHS[card.tech].kind === 'buff') {
    await this.toTP(act.actor, act.target && act.target.hp > 0 ? act.target : this.alive(act.actor.side === 'ally' ? this.enemies : this.allies)[0] || act.actor);
    this.setMsg(`${act.actor.name}: ${TECHS[card.tech].name}`);
    await this.animBuff(this.A, card, TECHS[card.tech]);
    return;
  }
  return _execOrig.call(this, act);
};

// ---------------------------------------------------------------- XP e nível
function xpNext(l) { return Math.round(28 + 18 * l + 2 * l * l); }
async function gainXP(xp) {
  const p = S.player;
  p.xp += xp;
  while (p.xp >= xpNext(p.lvl)) {
    p.xp -= xpNext(p.lvl); p.lvl++;
    Sfx.play('levelup');
    const before = plOf(p);
    const k = await UI.levelUp(p, p.lvl);
    for (const s of ['str', 'spd', 'kip', 'tec']) p[s] *= s === k ? 1.10 : 1.04;
    UI.toast(`Nível ${p.lvl}! Poder de luta: ${fmt(before)} → ${fmt(plOf(p))}`, { col: PAL.ki, dur: 3.2 });
    if (k === 'tec') p.tecPicks = (p.tecPicks || 0) + 1;
    p.maxHp += 14; p.maxKi += 4; p.hp = p.maxHp; p.ki = p.maxKi;
    unlockTechs();
  }
}
const TECH_UNLOCKS = [{ tech: 'sokidan', picks: 1 }, { tech: 'multi', picks: 3 }, { tech: 'fireworks', picks: 5 }];
function unlockTechs() {
  const p = S.player;
  for (const u of TECH_UNLOCKS) if ((p.tecPicks || 0) >= u.picks && !p.techs.includes(u.tech)) { p.techs.push(u.tech); UI.toast(`Nova técnica: ${TECHS[u.tech].name}!`, { col: '#c08aff', dur: 3.5 }); }
}
function learnTech(t) { if (!S.player.techs.includes(t)) { S.player.techs.push(t); UI.toast(`Nova técnica: ${TECHS[t].name}!`, { col: '#c08aff', dur: 3.5 }); Sfx.play('levelup'); } }

// ---------------------------------------------------------------- API
async function startBattle(cfg) {
  const prev = G.scene, prevMusic = Music.cur;
  const b = new Battle(cfg);
  await UI.fade(1, .15, '#fff');
  G.scene = b;
  UI.fade(0, .25);
  const r = await b.run();
  G.timeScale = 1;
  if (!cfg.keepScene) {
    await UI.fade(1, .3, '#000');
    G.scene = prev;
    if (prevMusic && !cfg.noMusicRestore) Music.play(prevMusic);
    UI.fade(0, .3);
  }
  return r;
}
