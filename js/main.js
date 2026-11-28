'use strict';
// =====================================================================
//  MAIN — tela de título e laço principal
// =====================================================================
const ENDINGS = [
  { id: 'r1', name: 'O Último Roubo do Bandido' },
  { id: 'r2', name: 'As Sete Esferas do Lobo' },
  { id: 'r3', name: 'O Lobo da Lua Cheia' },
];
const Title = {
  t: 0, sel: 0, actor: null, stage: null, opts: [], started: false,
  enter() {
    this.t = 0; this.sel = 0; this.started = false; this.leaving = false; this.picking = false;
    this.stage = new Stage('dusk');
    this.actor = this.stage.add('yamcha', { x: 700, y: GROUND_Y + 40, face: -1, scale: 2.2, pose: 'idle' });
    this.actor.aura = '#a8ecff';
    const save = Store.read();
    this.opts = save ? ['Continuar', 'Novo jogo', 'Como jogar', 'Créditos'] : ['Novo jogo', 'Como jogar', 'Créditos'];
    G.scene = this; Music.play('title');
  },
  update(dt) {
    this.t += dt; this.stage.update(dt);
    if (UI.blocking() || this.leaving || this.picking || G.scene !== this) return;
    if (!this.started) { if (Input.hit.ok || Input.mouse.click) { this.started = true; Sfx.unlock(); Sfx.play('ok'); Music.play('title', true); } return; }
    const n = this.opts.length;
    if (Input.hit.up) { this.sel = (this.sel - 1 + n) % n; Sfx.play('blip'); }
    if (Input.hit.down) { this.sel = (this.sel + 1) % n; Sfx.play('blip'); }
    if (Input.hit.ok) this.pick(this.sel);
  },
  async pick(i) {
    if (this.picking || this.leaving) return;
    this.picking = true;
    try { await this.pick2(i); } finally { this.picking = false; }
  },
  async pick2(i) {
    const o = this.opts[i]; Sfx.play('ok');
    if (o === 'Continuar') { const s = Store.read(); if (s) loadGame(s); }
    else if (o === 'Novo jogo') {
      if (Store.read()) { const k = await UI.choose(['Começar do zero (apaga o jogo salvo)', 'Cancelar'], { center: true, cancel: 1 }); if (k !== 0) return; }
      newGame();
    }
    else if (o === 'Como jogar') await howTo();
    else if (o === 'Créditos') await credits();
  },
  draw(c) {
    if (artBackdrop(c, 'title')) { this.actor.visible = false; } else { this.actor.visible = true; this.stage.draw(c); }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,8,30,.55)'); g.addColorStop(.6, 'rgba(10,8,30,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // logo
    c.save(); c.translate(64, 186); c.rotate(-.05);
    c.font = `112px ${FONT_D}`; c.textAlign = 'left'; c.lineJoin = 'round';
    const yw = c.measureText('YAMCHA').width;
    const lg = c.createLinearGradient(0, -80, 0, 10); lg.addColorStop(0, '#fff2a0'); lg.addColorStop(.5, '#ffb52e'); lg.addColorStop(1, '#e0561a');
    c.strokeStyle = '#2a0e06'; c.lineWidth = 18; c.strokeText('YAMCHA', 0, 0);
    c.fillStyle = lg; c.fillText('YAMCHA', 0, 0);
    c.font = `150px ${FONT_D}`; c.strokeStyle = '#2a0e06'; c.lineWidth = 18; c.strokeText('Z', yw + 14, 16);
    const zg = c.createLinearGradient(0, -110, 0, 20); zg.addColorStop(0, '#ff8a6a'); zg.addColorStop(1, '#b8160e'); c.fillStyle = zg; c.fillText('Z', yw + 14, 16);
    drawDragonBall(c, yw + 110, -70, 22, 4);
    outlinedText(c, 'O UIVO DO LOBO', 6, 54, 40, '#a8ecff', '#0a1838', FONT_D, 'left', 7);
    c.restore();
    txt(c, 'Um fan game "E se...?" de Dragon Ball Z', 72, 280, 18, '#f6efdc');
    // menu
    if (!this.started) {
      const a = .55 + Math.sin(this.t * 4) * .45;
      c.save(); c.globalAlpha = a; outlinedText(c, 'PRESSIONE ENTER', 250, 420, 34, '#fff', OUT, FONT_D, 'center', 5); c.restore();
      Hit.add(0, 0, W, H, () => { });
    } else {
      this.opts.forEach((o, i) => {
        const y = 352 + i * 44, sel = i === this.sel;
        if (sel) drawDragonBall(c, 92, y - 9, 12, 4, true);
        outlinedText(c, o, 116, y, sel ? 34 : 28, sel ? '#ffd23a' : '#f6efdc', OUT, FONT_D, 'left', 5);
        Hit.add(80, y - 32, 300, 42, () => { if (!UI.blocking()) { this.sel = i; this.pick(i); } }, () => { if (this.sel !== i) { this.sel = i; Sfx.play('blip'); } });
      });
    }
    const got = Store.get('endings', []);
    txt(c, 'Finais:', 760, 512, 15, PAL.dim, 'right');
    ENDINGS.forEach((e, i) => { if (got.includes(e.id)) drawDragonBall(c, 782 + i * 28, 507, 10, i + 1, true); else dot(c, 782 + i * 28, 507, 10, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.3)', 1.5); });
    txt(c, 'Fan game não oficial', 940, 532, 12, 'rgba(246,239,220,.5)', 'right');
  },
};

async function howTo() {
  await UI.info((c) => {
    outlinedText(c, 'COMO JOGAR', 480, 60, 44, PAL.hi, OUT, FONT_D, 'center', 7);
    const L = [
      ['Mover', 'Setas / WASD (ou toque e segure no mapa)'],
      ['Interagir / confirmar', '0 do teclado numérico, Enter, Espaço ou Z'],
      ['Cancelar / voltar', 'Del do teclado numérico, Esc ou X'],
      ['Menu (itens, sentir Ki, salvar)', 'Enter do teclado numérico, M ou Tab'],
      ['Voar / pousar  ·  Elevar o Ki', 'F ou * do numérico  ·  segure Shift ou − do numérico'],
      ['Turbo (luta, mapa, cenas, diálogos)', '+ do numérico ou T (liga e desliga)'],
      ['Voltar antes da última interação', 'Ctrl + R'],
      ['Acelerar só a animação da luta', 'Segure o botão de confirmar'],
    ];
    L.forEach((r, i) => { txt(c, r[0], 120, 120 + i * 34, 19, PAL.hi, 'left', FONT_D); txt(c, r[1], 400, 120 + i * 34, 18, PAL.ink); });
    c.font = `17px ${FONT_B}`;
    const tips = 'Batalhas: em ATACAR, monte sua jogada com cartas de Soco, Chute, Combo e Especial. As estrelas (1 a 7, como as Esferas do Dragão) são a força do golpe, e cada nível tem um golpe diferente. Se você for bem mais rápido que o inimigo, usa mais de uma carta por turno. DEFENDER reduz o dano, recupera Ki e sobe +1 estrela em todas as cartas da mão. SENTIR KI compara o seu poder com o do inimigo. Quando a diferença de poder é enorme, cartas de 5 a 7 estrelas mudam de forma.';
    wrapText(c, tips, 760).forEach((l, i) => txt(c, l, 100, 380 + i * 24, 17, PAL.ink));
  });
}
async function credits() {
  await UI.info((c) => {
    outlinedText(c, 'SOBRE', 480, 70, 44, PAL.hi, OUT, FONT_D, 'center', 7);
    const lines = [
      'Yamcha Z: O Uivo do Lobo é um fan game "E se...?" sem fins lucrativos.',
      'Três caminhos escondidos, três histórias, três finais. Descubra-os explorando.',
      '',
      'Roteiro, diálogos, arte, música e programação originais feitos para este fã-jogo.',
      'Todos os personagens e cenários são desenhados por código, em tempo real.',
      '',
      'Dragon Ball foi criado por Akira Toriyama. Personagens e marcas pertencem',
      'aos seus detentores (Bird Studio, Shueisha, Toei Animation).',
      'Este projeto não é oficial e não tem nenhuma ligação com eles.',
    ];
    lines.forEach((l, i) => txt(c, l, 480, 140 + i * 32, 19, i >= 6 ? PAL.dim : PAL.ink, 'center'));
  });
}

function goTitle() {
  Story.token++; Story.waits = {}; UI.clear(); Tw.clear(); G.timeScale = 1; UI.fadeA = 0;
  World.busy = false; S = null; Title.enter();
}
// cena neutra enquanto a história ainda não montou o primeiro cenário (o título não recebe mais teclas)
const BlankScene = { update() { }, draw(c) { c.fillStyle = '#05060f'; c.fillRect(0, 0, W, H); } };
// encerra qualquer história em andamento antes de começar outra (evita duas histórias rodando juntas)
function resetRun() {
  Story.token++; Story.waits = {}; UI.clear(); Tw.clear(); G.timeScale = 1;
  World.busy = false; G.scene = BlankScene;
}
async function newGame() {
  if (Title.leaving) return; Title.leaving = true;
  await UI.fade(1, .5);
  resetRun();
  S = newState();
  UI.fade(0, .1);
  runStory();
}
async function loadGame(s) {
  if (Title.leaving) return; Title.leaving = true;
  await UI.fade(1, .5);
  resetRun();
  S = Object.assign(newState(), s);
  S.player = Object.assign(newState().player, s.player);
  UI.fade(0, .1);
  runStory();
}
window.dbgGo = function (ch, setup) { Story.token++; UI.clear(); Tw.clear(); S = S || newState(); if (setup) setup(S); S.chapter = ch; runStory(); };
function markEnding(id) { const got = Store.get('endings', []); if (!got.includes(id)) { got.push(id); Store.set('endings', got); } }

// ---------------------------------------------------------------- turbo (acelera luta, mapa, cenas e diálogos)
function toggleTurbo() {
  G.turbo = !G.turbo; Store.set('turbo', G.turbo);
  Sfx.play(G.turbo ? 'ok' : 'back');
  UI.toast(G.turbo ? 'TURBO ligado: tudo 2,5x mais rápido (+ do numérico ou T desliga)' : 'Turbo desligado', { col: PAL.ki, dur: 2.4 });
}
function drawTurboBadge(c) {
  const p = .75 + Math.sin(G.t * 6) * .25;
  c.save(); c.globalAlpha = .85;
  const y = G.scene instanceof Battle ? 1 : H - 21; // na luta fica no alto, longe dos painéis de baixo
  c.fillStyle = 'rgba(6,10,30,.75)'; c.beginPath(); c.roundRect ? c.roundRect(436, y, 88, 19, 8) : c.rect(436, y, 88, 19); c.fill();
  c.globalAlpha = p; outlinedText(c, '▶▶ TURBO', 480, y + 15, 15, PAL.ki, OUT, FONT_D, 'center', 3);
  c.restore();
}

// ---------------------------------------------------------------- laço
let _last = performance.now(), _lastRAF = 0;
function loop(now, fromTimer) {
  if (!fromTimer) _lastRAF = performance.now();
  if (Input.hit.fast) toggleTurbo();
  const dt = Math.min(.05, (now - _last) / 1000) * (DBG.speed || 1) * (G.turbo ? TURBO : 1); _last = now; G.t += dt; G.frame++;
  try {
    Hit.process();
    Tw.update(dt * G.timeScale);
    if (G.scene && G.scene.update) G.scene.update(dt * (G.scene instanceof Battle ? G.timeScale : 1));
    UI.update(dt);
    if (S) S.time += dt;
    ctx.setTransform(VS, 0, 0, VS, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (G.scene) G.scene.draw(ctx);
    Hit.markUI();
    UI.draw(ctx);
    if (G.turbo) drawTurboBadge(ctx);
    Hit.swap();
  } catch (e) { console.error(e); }
  Input.endFrame();
  if (!fromTimer) requestAnimationFrame(loop);
}
setInterval(() => { if (G.booted && performance.now() - _lastRAF > 150) loop(performance.now(), true); }, 33);

async function boot(data) {
  artLoad();
  try {
    await Promise.race([Promise.all([document.fonts.load(`40px ${FONT_D}`), document.fonts.load(`20px ${FONT_B}`)]), new Promise(r => setTimeout(r, 2500))]);
  } catch (e) { }
  for (let i = 0; i < 80 && ART.loaded < ART.total; i++) await new Promise(r => setTimeout(r, 50));
  if (data && data.save) Store.write(data.save);
  buildMaps();
  fitCanvas();
  const ld = document.getElementById('loading'); if (ld) ld.remove();
  G.turbo = !!Store.get('turbo', false);
  Title.enter();
  G.booted = true;
  requestAnimationFrame(loop);
  cv.focus();
}
if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
  try { window.claude.hot.snapshot(() => ({ save: S ? JSON.parse(JSON.stringify(Object.assign({}, S, { map: G.scene === World && World.map ? { id: World.map.id, x: Math.floor(World.px / TS), y: Math.floor(World.py / TS) } : S.map }))) : null })); } catch (e) { }
}
window.claude && window.claude.hot && window.claude.hot.ready ? window.claude.hot.ready(boot) : boot((window.claude && window.claude.hot && window.claude.hot.data) || {});
