'use strict';
// =====================================================================
//  STORY API — estado, capítulos, salvamento e comandos de cena
// =====================================================================
let S = null;
const CH = {};
const Story = { token: 0, waits: {}, leaving: false };

function newState() {
  const st = statsFor(180, { str: 1.05, spd: 1, kip: 1, tec: .6 }); // ~177, o poder oficial do Yamcha na época do Raditz
  return {
    v: 1, route: null, routeName: '', chapter: 'prologue_intro', flags: {}, look: 'yamcha',
    player: { lvl: 1, xp: 0, hp: 110, maxHp: 110, ki: 100, maxKi: 100, str: st.str, spd: st.spd, kip: st.kip, tec: st.tec, tecPicks: 0, techs: ['kiblast', 'wolf', 'kame'], floor: 400 },
    items: { senzu: 0, bandage: 2, food: 1, drink: 1 }, zeni: 100, balls: [], bulma: 0, objective: '', map: null, respawn: null, time: 0, gravity: 1,
  };
}
function saveGame() {
  if (!S) return false;
  if (G.scene === World && World.map) S.map = { id: World.map.id, x: Math.floor(World.px / TS), y: Math.floor(World.py / TS), flying: World.flying };
  return Store.write(S);
}
function setPower(target) {
  const p = S.player; const cur = plOf(p); const prev = p.floor || cur;
  const adv = clamp(cur / prev, 1, 1.5);
  const want = target * adv;
  if (cur < want) { const k = want / cur; p.str *= k; p.spd *= k; p.kip *= k; p.tec *= k; }
  p.floor = target;
}
function heal() { S.player.hp = S.player.maxHp; S.player.ki = S.player.maxKi; }
function flag(k, v) { if (v === undefined) return S.flags[k]; S.flags[k] = v; }
function objective(t) { S.objective = t || ''; }

// ---------------------------------------------------------------- execução de capítulos
async function runStory() {
  const tok = ++Story.token;
  while (Story.token === tok) {
    const fn = CH[S.chapter];
    if (!fn) { console.error('Capítulo inexistente:', S.chapter); break; }
    Checkpoint.take();
    let next;
    try { next = await fn(); } catch (e) { console.error(e); break; }
    if (Story.token !== tok || !next) break;
    S.chapter = next; S.objective = '';
    saveGame();
  }
}
Story.wait = function (name) { return new Promise(res => { this.waits[name] = res; }); };
Story.emit = function (name, v) { const r = this.waits[name]; if (r) { delete this.waits[name]; r(v); } };

// ---------------------------------------------------------------- cena
class CutScene {
  constructor(st) { this.stage = st; }
  update(dt) { this.stage.update(dt); }
  draw(c) { this.stage.draw(c); }
}
const Cut = { stage: null };
async function stage(bg, actors, o) {
  o = o || {};
  if (!o.noFade) await UI.fade(1, .35);
  const st = new Stage(bg);
  (actors || []).forEach(a => { const ac = st.add(a.id, a); if (a.aura) ac.aura = a.aura; });
  Cut.stage = st; G.scene = new CutScene(st);
  if (o.music) Music.play(o.music);
  if (o.letter) st.letter = 1;
  if (!o.noFade) await UI.fade(0, .4);
  return st;
}
function findActor(who) {
  if (!Cut.stage || !G.scene || G.scene.stage !== Cut.stage || typeof who !== 'string') return null;
  return Cut.stage.get(who) || Cut.stage.actors.find(a => a.spec === SPECS[who] || a.spec === whoSpec(who));
}
function A(key) { return Cut.stage && Cut.stage.get(key); }
function addActor(id, o) { return Cut.stage.add(id, o || {}); }
async function say(who, text, expr, o) {
  o = Object.assign({}, o || {});
  if (expr && typeof expr === 'object') { o = Object.assign(o, expr); expr = o.expr; }
  const act = findActor(who);
  if (act && !o.side) o.side = act.x > 520 ? 'right' : 'left';
  if (act) { act.mouth = 'open'; }
  await UI.say(who, text, Object.assign({ expr: expr || 'normal' }, o));
  if (act) act.mouth = null;
}
async function think(text, expr) { await UI.say('yamcha', text, { expr: expr || 'normal', thought: true }); }
async function narr(text, o) { await UI.narrate(text, o); }
async function waitUntil(fn) { while (!fn()) await nextFrame(); }
async function ask(who, text, options, expr, o) {
  o = o || {};
  const act = findActor(who);
  const d = new DialogBox(who, text, { expr: expr || 'normal', hold: true, side: act && act.x > 520 ? 'right' : 'left', thought: o.thought });
  UI.push(d);
  await waitUntil(() => d.done);
  const i = await UI.choose(options);
  d.close();
  return i;
}
async function choose(options, o) { return UI.choose(options, o); }
async function chapterTitle(t, sub, stars) { Music.stop(); await UI.title(t, sub, { stars: stars || 4 }); }
function pose(key, p, rate) { const a = A(key); if (a) a.setPose(p, rate); }
function face(key, f) { const a = A(key); if (a) a.face = f; }
function emote(key, e, d) { const a = A(key); if (a) a.say(e, d); }
function expr(key, e) { const a = A(key); if (a) a.expr = e; }
async function walk(key, x, dur, p) { const a = A(key); if (!a) return; a.face = x > a.x ? 1 : -1; a.setPose(p || 'walk'); await tween(a, { x }, dur || Math.abs(x - a.x) / 160, 'lin'); a.setPose('stand'); }
async function flyIn(key, x, alt, dur, land) { const a = A(key); if (!a) return; a.visible = true; a.face = x > a.x ? 1 : -1; a.setPose('fly'); Sfx.play('whoosh'); await tween(a, { x, alt: alt || 0 }, dur || .8, 'out'); a.setPose(land === false ? 'hover' : alt ? 'hover' : 'stand'); }
async function flyOut(key, x, alt, dur) { const a = A(key); if (!a) return; a.face = x > a.x ? 1 : -1; a.setPose('fly'); Sfx.play('whoosh'); await tween(a, { x, alt: alt == null ? 300 : alt }, dur || .8, 'in'); a.visible = false; }
async function move(key, props, dur, ease) { const a = A(key); if (a) await tween(a, props, dur || .5, ease); }
function shake(a, d) { Cut.stage && Cut.stage.shake(a || 8, d || .5); }
function flash(col, a) { Cut.stage && Cut.stage.flashScreen(col || '#fff', a || 1); }
async function wait(s) { await sleep(s); }
function music(n) { Music.play(n); }
function aura(key, col) { const a = A(key); if (a) a.aura = col === undefined ? (a.spec.aura || '#ffffff') : col; }
function fx(f) { return Cut.stage.addFx(f); }
async function boom(x, y, r) { Cut.stage.addFx({ kind: 'explosion', x, y, r: r || 120, dur: 1 }); Sfx.play('boom'); shake(10, .7); await sleep(.4); }
async function beamFx(fromKey, toX, toY, col, w, dur) {
  const a = A(fromKey); const [hx, hy] = a.handPos();
  const b = fx({ kind: 'beam', x1: hx, y1: hy, x2: hx, y2: hy, w: w || 30, col: col || '#7fd0ff' });
  Sfx.play('beam'); await tween(b, { x2: toX, y2: toY }, dur || .3, 'in'); await sleep(.25); Cut.stage.removeFx(b);
}
async function backToWorld(o) {
  await UI.fade(1, .3);
  G.scene = World; World.busy = false;
  if (!o || o.music !== false) Music.play((o && o.music) || (World.map.id === 'namek' ? 'namek' : World.map.id === 'lookout' || World.map.id === 'ship' ? 'calm' : World.map.id === 'ruins' || World.map.id === 'gerolab' ? 'tension' : 'field'));
  await UI.fade(0, .3);
}
async function fight(cfg) {
  for (;;) {
    const r = await startBattle(cfg);
    if (r !== 'lose' || cfg.loseOk) return r;
    heal();
    for (;;) {
      const opts = ['Tentar de novo'];
      opts.push(cfg.canLeave ? 'Voltar mais tarde (treinar e tentar depois)' : 'Sair para treinar e voltar a esta luta depois');
      opts.push('Ver dica');
      const i = await UI.choose(opts, { title: 'Yamcha foi derrotado...', center: true, w: 560 });
      const o = opts[i];
      if (o === 'Ver dica') { await UI.say(null, cfg.hint || 'Dica: use DEFENDER para recuperar Ki, use ITENS para se curar, combine cartas de estrela alta e suba de nível lutando no mapa (voar com o Ki elevado atrai mais inimigos).'); continue; }
      if (o.startsWith('Voltar')) return 'leave';
      if (o.startsWith('Sair')) { await trainingBreak(); heal(); }
      break;
    }
  }
}
function chHP(k) { return Math.round((80 + S.player.lvl * 16) * (k || 1)); }
function ally(id, pl, hp, o) { return Object.assign({ id, pl, hp: hp || 300 }, o || {}); }
function foe(id, pl, hp, o) { return Object.assign({ id, pl, hp: hp || 100 }, o || {}); }

// ---------------------------------------------------------------- encontros aleatórios
function encTable(pools) {
  return (biome) => {
    const pool = pools[biome] || pools.default; if (!pool) return null;
    const F = S.player.floor || 400, lvl = S.player.lvl;
    const n = Math.random() < .55 ? 1 : Math.random() < .7 ? 2 : 3;
    const out = [];
    for (let i = 0; i < n; i++) {
      const e = pick(pool);
      const f = rand(e.f[0], e.f[1]) * (n > 1 ? .8 : 1);
      out.push({ id: e.id, name: e.name, pl: F * f, hp: Math.round((e.hp || 50) * (1 + lvl * .12)), xp: Math.round((7 + lvl * 2.2) * f * 1.4), col: e.col, ki: 100, maxKi: 100, cardMax: e.cardMax || 6, techs: e.techs });
    }
    return out;
  };
}
const ENC_EARTH = {
  plains: [{ id: 'wolf', name: 'Lobo da Pradaria', f: [.35, .6], hp: 45 }, { id: 'bandit', name: 'Bandido', f: [.3, .55], hp: 50 }, { id: 'dino', name: 'Dinossauro', f: [.5, .75], hp: 80 }],
  forest: [{ id: 'wolf', name: 'Lobo da Floresta', f: [.4, .6], hp: 50, col: '#6a5a4a' }, { id: 'dino', name: 'Dinossauro', f: [.5, .8], hp: 80 }, { id: 'ptero', name: 'Pterodáctilo', f: [.4, .6], hp: 45 }],
  desert: [{ id: 'bandit', name: 'Bandido do Deserto', f: [.35, .6], hp: 55 }, { id: 'bandit2', name: 'Brutamontes', f: [.5, .75], hp: 80 }, { id: 'ptero', name: 'Abutre Gigante', f: [.4, .6], hp: 45, col: '#7a5a3a' }],
  wasteland: [{ id: 'dino', name: 'Dinossauro', f: [.55, .85], hp: 85, col: '#8a8a4a' }, { id: 'ptero', name: 'Pterodáctilo', f: [.45, .65], hp: 50 }, { id: 'wolf', name: 'Lobo das Rochas', f: [.45, .65], hp: 55, col: '#a87a5a' }],
  mountain: [{ id: 'ptero', name: 'Pterodáctilo', f: [.45, .65], hp: 50 }, { id: 'wolf', name: 'Lobo da Montanha', f: [.45, .65], hp: 55 }],
  snow: [{ id: 'wolf', name: 'Lobo da Neve', f: [.45, .65], hp: 55, col: '#e8eef4' }, { id: 'robot', name: 'Robô Esquecido', f: [.55, .8], hp: 90 }],
  sea: [{ id: 'ptero', name: 'Pterodáctilo', f: [.45, .65], hp: 50 }],
  volcano: [{ id: 'dino', name: 'T-Rex Vermelho', f: [.6, .9], hp: 95, col: '#c8503a' }],
};
const ENC_NAMEK = {
  namek: [{ id: 'soldier', name: 'Soldado de Freeza', f: [.35, .6], hp: 70 }, { id: 'soldier2', name: 'Soldado Brutamontes', f: [.45, .7], hp: 90 }, { id: 'dino', name: 'Fera de Namek', f: [.4, .65], hp: 80, col: '#3a9a8a' }],
};
const ENC_RUINS = {
  ruins: [{ id: 'drone', name: 'Drone de Gero', f: [.35, .55], hp: 60 }, { id: 'robot', name: 'Sentinela RR', f: [.45, .7], hp: 90 }],
  default: [{ id: 'drone', name: 'Drone de Gero', f: [.35, .55], hp: 60 }],
};

// ---------------------------------------------------------------- pausa para treinar (sair de uma luta perdida e voltar depois)
function eraMap() {
  const ch = S.chapter || '';
  if (/^(sh_namek|sh_wish|sh_freeza|r3_namek|r3_ginyu|r3_freeza|r3_wish)/.test(ch)) return 'namek';
  if (/^(sh_ruins|sh_heist|sh_lab|sh_final|sh_ending)/.test(ch)) return 'ruins';
  return 'earth';
}
async function trainingBreak() {
  const saved = G.scene, savedMusic = Music.cur, savedStage = Cut.stage;
  // a luta pode ter começado de dentro de uma interação no mapa (World.busy ligado): libera o jogador e guarda o mapa do capítulo
  const ws = World.map ? World.snapshot() : null, wasBusy = World.busy, savedMap = S.map, savedRespawn = S.respawn;
  World.busy = false;
  await UI.fade(1, .3);
  const m = eraMap();
  if (m === 'namek') { World.enter('namek', 12, 9); World.enc = encTable(ENC_NAMEK); }
  else if (m === 'ruins') { World.enter('ruins', POI.home[0], POI.home[1] + 1); earthBase({ ruins: true }); World.enc = encTable(ENC_RUINS); }
  else { World.enter('earth', POI.home[0], POI.home[1]); earthBase(); World.enc = encTable(ENC_EARTH); }
  const sx = Math.floor(World.px / TS), sy = Math.floor(World.py / TS);
  World.add({ type: 'sign', x: sx + 1, y: sy, label: 'Continuar a história', talk: async () => { const i = await UI.choose(['Sim, voltar para a luta', 'Ainda não'], { title: 'Voltar para a luta?', center: true, cancel: 1, w: 440 }); if (i === 0) Story.emit('resume'); } });
  World.add({ type: 'sign', x: sx - 1, y: sy, label: 'Acampamento (recupera tudo)', talk: async () => { heal(); Sfx.play('heal'); UI.toast('Vida e Ki recuperados!', { col: PAL.hp }); } });
  S.respawn = { x: sx, y: sy };
  const prevObj = S.objective;
  objective('Treine lutando no mapa. Quando estiver pronto, volte à placa "Continuar a história".');
  await UI.fade(0, .3);
  UI.toast('Pausa para treinar: lute no mapa para subir de nível.', { col: PAL.ki, dur: 4 });
  await Story.wait('resume');
  await UI.fade(1, .3);
  if (ws) World.restore(ws);
  World.busy = wasBusy; S.map = savedMap; S.respawn = savedRespawn;
  G.scene = saved; Cut.stage = savedStage;
  if (savedMusic) Music.play(savedMusic);
  S.objective = prevObj;
  UI.fade(0, .3);
}
