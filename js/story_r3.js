'use strict';
// =====================================================================
//  ROTA 3 — O Lobo e o Demônio
// =====================================================================

CH.r3_start = async () => {
  S.route = 'r3'; S.routeName = 'Rota do Demônio';
  await stage('wasteland', [{ id: 'yamcha', x: 280, face: 1, pose: 'idle' }, { id: 'gohan', x: 160, face: 1, pose: 'kneel' }, { id: 'piccolo', x: 700, face: -1, pose: 'cross' }], { music: 'boss' });
  await say('piccolo', 'Você é o amigo inútil do Goku. O que chegou atrasado.', 'smug');
  await say('yamcha', 'Pelo menos lembram de mim por alguma coisa.', 'sweat');
  await say('piccolo', 'Some daqui. O garoto está treinando.', 'angry');
  await say('yamcha', 'Treinando?! Ele tá sozinho no meio do nada, com fome, cercado de dinossauro!', 'angry');
  await say('piccolo', 'Exatamente.', 'normal');
  const c = await ask('yamcha', '(O Ki do Piccolo é absurdo. Mas o Gohan está olhando pra mim.)', ['"Eu levo ele daqui. Nem que seja na marra."', '"Eu vou ficar de olho em você, Piccolo."']);
  if (c === 0) await say('yamcha', 'Eu levo ele daqui. Nem que seja na marra.', 'determined');
  else await say('yamcha', 'Eu vou ficar de olho em você, Piccolo. Bem de olho. Com os dois olhos.', 'determined');
  await say('piccolo', 'Na marra, é? Mostre.', 'smug');
  setPower(320);
  heal();
  await fight({ enemies: [foe('piccolo', PLV.piccolo_raditz, 900, { name: 'Piccolo', boss: 1, holdBack: .15, fixedActions: 1, immortal: 1 })], bg: 'wasteland', surviveTurns: 2, loseOk: 1, noFlee: 1, xp: 60, intro: 'Piccolo quer ver do que você é feito.',
    onTurn: async (b, t) => { if (t === 2) await b.say('piccolo', 'Você grita o nome dos golpes antes de dar o golpe. Por quê?', 'normal'); } });
  await stage('wasteland', [{ id: 'yamcha', x: 330, face: 1, pose: 'yamchaPose' }, { id: 'gohan', x: 160, face: 1, pose: 'stand' }, { id: 'piccolo', x: 620, face: -1, pose: 'cross' }], { music: 'tension' });
  Cut.stage.groundFx.push({ kind: 'crater', x: 330, y: GROUND_Y + 6, r: 100 });
  await say(null, '(Um único golpe. Yamcha está no fundo de uma cratera, numa posição estranhamente familiar.)', 'normal');
  await say('gohan', 'Moço! Moço, você tá vivo?!', 'shock');
  await say('yamcha', 'Tô... só... avaliando o solo... de perto...', 'hurt');
  await say('piccolo', 'Patético. Olhe para você. Em seis meses, esse moleque vai ser mais forte que você.', 'smug');
  pose('yamcha', 'kneel', 4);
  await say('yamcha', 'Isso... jamais... vai acontecer!', 'angry');
  await say('gohan', 'Eu não quero ser mais forte que ninguém... eu quero ir pra casa...', 'cry');
  await say('piccolo', 'Então vamos apostar, bandido. Daqui a seis meses, você luta com o garoto.', 'smug');
  await say('piccolo', 'Se perder, some da minha frente e nunca mais volta.', 'normal');
  await say('yamcha', 'E se eu ganhar?', 'determined');
  await say('piccolo', 'Se ganhar... eu mesmo vou te treinar.', 'smug');
  await say('piccolo', 'Mas não espere a misericórdia do Kami. Meu treino é pior. Muito pior. A maioria não sobrevive à primeira semana.', 'smug');
  pose('yamcha', 'stand');
  const c2 = await ask('yamcha', '(Apostar com o Piccolo. Isso é a coisa mais burra que eu já pensei em fazer. E eu já fiz muita coisa burra.)', ['"Fechado."', '"Fechado. E o Gohan come direito nesses seis meses."']);
  if (c2 === 1) { await say('yamcha', 'Fechado. Com uma condição: o Gohan come direito nesses seis meses.', 'determined'); await say('piccolo', '...O garoto come o que caçar.', 'normal'); await say('yamcha', 'Então eu caço pra ele também. Pra competição ser justa.', 'smug'); await say('piccolo', 'Hmph. Faça o que quiser.', 'normal'); S.flags.feedGohan = 1; }
  else await say('yamcha', 'Fechado.', 'determined');
  await say('gohan', 'Senhor Piccolo, eu não quero bater no amigo do papai...', 'sad');
  await say('piccolo', 'Então treine para não precisar bater muito.', 'normal');
  return 'r3_months';
};

// ---------------------------------------------------------------- seis meses
const R3_SPOTS = [
  { k: 'quarry', x: 63, y: 26, label: 'Pedreira', run: () => r3Quarry() },
  { k: 'canyon', x: 74, y: 27, label: 'Cânion do Vento', run: () => r3Canyon() },
  { k: 'lair', x: 66, y: 34, label: 'Toca do Rei Dinossauro', run: () => r3Lair() },
  { k: 'mesa', x: 72, y: 32, label: 'Topo da mesa (meditar)', run: () => r3Mesa() },
  { k: 'gohan', x: 69, y: 29, label: 'Espiar o Gohan', run: () => r3Spy() },
];
function r3Month() { return R3_SPOTS.filter(s => S.flags['r3m_' + s.k]).length; }
function setupR3Waste() {
  World.enter('earth', S.map && S.map.id === 'earth' ? S.map.x : 66, S.map && S.map.id === 'earth' ? S.map.y : 30, { flying: S.map && S.map.flying });
  earthBase();
  World.enc = encTable(ENC_EARTH);
  S.respawn = { x: 66, y: 30 };
  World.add({ type: 'crater', x: 66, y: 30, r: 16 });
  World.add({ type: 'none', x: 66, y: 30, label: 'Acampamento (descansar e salvar)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
  for (const s of R3_SPOTS) {
    if (S.flags['r3m_' + s.k]) continue;
    World.add({ type: s.k === 'gohan' ? 'npc' : 'sign', spec: 'gohan', pose: 'kneel', x: s.x, y: s.y, label: s.label, mark: true, talk: async () => { await s.run(); } });
  }
  World.kiSources = [{ spec: 'gohan', power: 4, col: '#fff6b0', name: 'O Ki do Gohan', x: 69, y: 29, desc: 'Pequeno. Mas às vezes ele dispara de repente, como um vulcão. Assustador.' }, { spec: 'piccolo', power: 5, col: '#d8ff9a', name: 'O Ki do Piccolo', x: 71, y: 28, desc: 'Sempre perto do garoto. Sempre vigiando. Ele finge que não, mas vigia.' }];
  exploreSpots('r3m'); // lugares opcionais pelo mundo (não contam como meses de treino)
  objective(`Treine por seis meses (${r3Month()}/5 treinos). Lute no mapa para ficar mais forte.`);
}
CH.r3_months = async () => {
  await chapterTitle('CAPÍTULO 1', 'Seis Meses', 3);
  while (r3Month() < 5) {
    setPower(320 * Math.pow(1.3, r3Month()));
    setupR3Waste();
    await Story.wait('r3m');
    saveGame();
  }
  return 'r3_bet';
};
async function r3Done(k, msg) {
  S.flags['r3m_' + k] = 1;
  UI.toast(`Mês ${r3Month()} de 6 concluído. ${msg || ''}`, { col: PAL.hi, dur: 3 });
  await gainXP(50);
  Story.emit('r3m');
}
async function r3Quarry() {
  await stage('wasteland', [{ id: 'yamcha', x: 360, face: 1, pose: 'stand' }, { id: 'puar', x: 200, face: 1, scale: 1.3 }], { music: 'fun' });
  await say('puar', 'Yamcha! Eu trouxe comida e roupa limpa! E notícias!', 'happy');
  await say('yamcha', 'Puar! Você veio até aqui?', 'happy');
  await say('puar', 'A Bulma disse que você apostou com o Piccolo e que isso é a coisa mais burra que você já fez.', 'normal');
  await say('yamcha', 'Ela tem razão. Agora me ajuda: vou levantar aquela rocha ali.', 'determined');
  await say('puar', 'Aquela do tamanho de uma casa?', 'shock');
  pose('yamcha', 'castUp', 8); A('yamcha').aura = '#a8ecff'; Sfx.play('aura'); shake(6, 1);
  const c = await ask('yamcha', '(A rocha está pesada demais. Os braços tremem...)', ['Levantar mesmo assim', 'Desistir e procurar uma pedra menor']);
  if (c === 0) { await say('yamcha', 'RRRRAAAAAH!', 'angry', { shake: 10 }); await say('puar', 'VOCÊ LEVANTOU! Tá... agora solta, Yamcha. Solta. SOLTA! NÃO EM CIMA DE MIM!', 'shock'); S.player.str *= 1.12; }
  else { await say('yamcha', 'Uma pedra menor. Começar pequeno. Isso é sabedoria, Puar.', 'normal'); await say('puar', 'Isso é preguiça, Yamcha.', 'sweat'); S.player.str *= 1.05; S.player.tec *= 1.04; }
  A('yamcha').aura = null;
  await r3Done('quarry', 'Força aumentou.');
  await backToWorld();
}
async function r3Canyon() {
  await stage('wasteland', [{ id: 'yamcha', x: 300, face: 1, pose: 'idle' }], { music: 'calm' });
  await say('yamcha', 'O vento aqui sopra a duzentos por hora. Se eu conseguir correr contra ele...', 'determined');
  Cut.stage.speed = .5;
  pose('yamcha', 'run'); await wait(1.2);
  await say('yamcha', 'Mais rápido... MAIS RÁPIDO...!', 'angry');
  A('yamcha').ghostEvery = .04; await move('yamcha', { x: 900 }, .5); A('yamcha').ghostEvery = 0;
  Cut.stage.speed = 0;
  await say(null, 'Yamcha corre contra o vento por semanas. Um dia, percebe que o vento é que está tentando acompanhá-lo.', 'normal');
  S.player.spd *= 1.12;
  heal();
  await startBattle({ enemies: [foe('ptero', plOf(S.player) * .65, chHP(.7), { name: 'Pterodáctilo Veloz', xp: 40 }), foe('ptero', plOf(S.player) * .65, chHP(.7), { name: 'Pterodáctilo Veloz', xp: 40 })], bg: 'sky', intro: 'Pterodáctilos atraídos pelo vento!' }); heal();
  await r3Done('canyon', 'Velocidade aumentou.');
  await backToWorld();
}
async function r3Lair() {
  await stage('wasteland', [{ id: 'yamcha', x: 260, face: 1, pose: 'idle' }, { id: 'dino', key: 'king', x: 720, face: -1, pose: 'idle', scale: 2.2 }], { music: 'boss' });
  A('king').spec = variant('dino', { name: 'Rei Dinossauro' });
  await say('yamcha', 'O maior dinossauro das Terras Áridas. Se eu vencer esse aqui, eu vou estar pronto pra qualquer coisa.', 'determined');
  heal();
  if (await fight({ enemies: [foe('dino', plOf(S.player) * .95, chHP(1.6), { name: 'Rei Dinossauro', boss: 1, col: '#5a7a3a', xp: 120 })], bg: 'wasteland', noFlee: 1, canLeave: 1 }) === 'leave') return backToWorld();
  await stage('wasteland', [{ id: 'yamcha', x: 360, face: 1, pose: 'victory' }], { music: 'fun', noFade: true });
  if (S.flags.feedGohan) {
    await say('yamcha', 'E isso aqui dá carne pra um mês. Metade pra mim, metade pro Gohan. Competição justa.', 'happy');
    await say(null, '(Naquela noite, Yamcha deixa um pacote de carne assada perto da caverna do Gohan. De manhã, o pacote sumiu. No lugar, tem um desenho feito com pedrinhas: um sorriso.)', 'normal');
  } else await say('yamcha', 'Rei Dinossauro... você lutou bem. Mas o Bandido do Deserto lutou melhor.', 'happy');
  await r3Done('lair', 'Experiência de combate!');
  await backToWorld();
}
async function r3Mesa() {
  await stage('dusk', [{ id: 'yamcha', x: 480, face: 1, pose: 'sit' }], { music: 'sad' });
  await say(null, 'No topo da mesa, de olhos fechados, Yamcha procura os Kis ao redor. Um deles está tremendo.', 'normal');
  await think('É o Gohan. Ele tá chorando. Sozinho, de noite, num lugar desses. Quatro anos de idade.', 'sad');
  await think('Eu também era sozinho, no deserto. Tinha uns sete anos. Ninguém veio me buscar. Eu aprendi a roubar pra comer.', 'sad');
  const c = await ask('yamcha', '(O Piccolo está vigiando. Ele não vai gostar.)', ['Ir até lá e ficar com ele um pouco', 'Ficar aqui. É o treino dele.']);
  if (c === 0) {
    await stage('wasteland', [{ id: 'yamcha', x: 380, face: 1, pose: 'sit' }, { id: 'gohan', x: 520, face: -1, pose: 'sit' }], { music: 'calm' });
    await say('gohan', 'Moço do buraco?', 'shock');
    await say('yamcha', 'É Yamcha. "Moço do buraco" é um apelido que eu tô tentando largar.', 'sweat');
    await say('gohan', 'Você não devia estar aqui. A gente é inimigo. Por causa da aposta.', 'sad');
    await say('yamcha', 'A gente é adversário. É diferente. Seu pai e eu fomos adversários. E a gente era amigo.', 'normal');
    await say('gohan', 'Você conhecia mesmo o papai?', 'normal');
    await say('yamcha', 'Conheci ele no deserto. Ele tinha um rabo e me bateu com um bastão. Foi amor à primeira surra.', 'happy');
    await say('gohan', 'Hihihi!', 'happy');
    await say(null, '(Os dois conversam até o Gohan cair no sono. Longe dali, um Ki enorme observa e não faz nada.)', 'normal');
    S.flags.r3Night = 1; S.player.tec *= 1.1;
  } else { await think('É o treino dele. E é o meu também: aprender a não fugir da dor. Nem da dos outros.', 'sad'); S.player.tec *= 1.06; S.player.kip *= 1.06; }
  await r3Done('mesa', 'Técnica e Ki aumentaram.');
  await backToWorld();
}
async function r3Spy() {
  await stage('wasteland', [{ id: 'yamcha', x: 160, face: 1, pose: 'kneel' }, { id: 'gohan', x: 560, face: -1, pose: 'idle' }, { id: 'piccolo', x: 760, face: -1, pose: 'cross' }], { music: 'tension' });
  await think('Só uma espiadinha. Pra saber contra o que eu vou lutar.', 'sweat');
  pose('gohan', 'masenko'); aura('gohan', '#fff6b0'); Sfx.play('charge');
  await say('gohan', 'MASENKO!', 'angry');
  await beamFx('gohan', 900, 300, '#ffe066', 46, .3); Sfx.play('boom'); shake(10, .8); fx({ kind: 'explosion', x: 900, y: 300, r: 140, dur: .9 });
  await think('...Ele explodiu uma montanha. Uma montanha inteira. Ele tem quatro anos.', 'shock');
  await say('piccolo', 'Você pode sair daí, bandido. Eu senti seu Ki faz dez minutos.', 'smug');
  await say('yamcha', 'Eu... estava passando.', 'sweat');
  await say('piccolo', 'Passando escondido atrás de uma pedra, de joelhos.', 'normal');
  await say('gohan', 'Oi, Yamcha!', 'happy');
  await say('piccolo', 'Viu o que ele fez? Ainda acha que vai ganhar?', 'smug');
  const c = await ask('yamcha', '(O garoto é um monstro. Um monstro fofo, mas um monstro.)', ['"Acho. Ele tem poder. Eu tenho experiência apanhando."', '"...Posso mudar a aposta?"']);
  if (c === 0) { await say('yamcha', 'Acho. Ele tem poder. Eu tenho anos de experiência em apanhar e levantar.', 'determined'); await say('piccolo', 'Hmph. Isso é verdade.', 'smug'); }
  else { await say('yamcha', '...Posso mudar a aposta?', 'sweat'); await say('piccolo', 'Não.', 'normal'); }
  S.player.kip *= 1.1;
  await r3Done('gohan', 'Ki aumentou.');
  await backToWorld();
}

// ---------------------------------------------------------------- a aposta
CH.r3_bet = async () => {
  await narr('Seis meses depois.', { size: 34 });
  setPower(1250);
  await chapterTitle('CAPÍTULO 2', 'A Aposta', 3);
  await stage('wasteland', [{ id: 'yamcha', x: 260, face: 1, pose: 'idle' }, { id: 'gohan', x: 620, face: -1, pose: 'idle' }, { id: 'piccolo', x: 820, face: -1, pose: 'cross', alt: 40 }], { music: 'tension' });
  await say('piccolo', 'Seis meses. Comecem.', 'normal');
  await say('gohan', 'Yamcha, eu não vou pegar leve. O senhor Piccolo disse que pegar leve é desrespeito.', 'determined');
  await say('yamcha', 'Ótimo. Eu também não. Mas se você explodir uma montanha em mim, eu vou contar pra sua mãe.', 'smug');
  await say('gohan', 'Não conta pra minha mãe!', 'shock');
  heal();
  await fight({
    enemies: [foe('gohan', plOf(S.player) * .95, chHP(1.1), { name: 'Gohan', boss: 1, xp: 300 })], bg: 'wasteland', noFlee: 1, music: 'boss', intro: 'Yamcha contra Gohan! A aposta de seis meses!',
    hint: 'Cuidado: quando o Gohan fica com raiva, o poder dele explode. Use DEFENDER nesse turno.',
    hpEvents: [{ unit: 'gohan', below: .5, fn: async (b, u) => {
      await b.say('gohan', 'Eu... não... vou... PERDER!', 'angry', { shake: 10 });
      await b.say('yamcha', 'Ih. O vulcão.', 'shock');
      u.buffs.power = { mul: 2.2, turns: 2 }; b.flashA = 1; Sfx.play('aura');
      await b.say('piccolo', '(De longe.) Agora sim, garoto.', 'smug');
    } }],
  });
  await stage('wasteland', [{ id: 'yamcha', x: 420, face: 1, pose: 'hurt' }, { id: 'gohan', x: 560, face: -1, pose: 'down' }, { id: 'piccolo', x: 800, face: -1, pose: 'cross' }], { music: 'calm' });
  await say('gohan', 'Você... ganhou...', 'hurt');
  pose('yamcha', 'kneel', 6);
  await say('yamcha', 'Por pouco. Muito pouco. Aquele seu último golpe quase me mandou pra outra dimensão.', 'hurt');
  await say('yamcha', 'Mais seis meses e você me bate fácil, Gohan. O Piccolo tava certo, sabe. Ele só errou o prazo.', 'happy');
  await say('gohan', 'Hihi. Você vai treinar com a gente agora?', 'happy');
  await say('piccolo', '...Uma aposta é uma aposta.', 'normal');
  await say('piccolo', 'Amanhã. Ao nascer do sol. Se você se atrasar um minuto, eu te mato.', 'smug');
  await say('yamcha', 'Eu não me atraso mais.', 'determined');
  await say('piccolo', 'Veremos.', 'smug');
  return 'r3_demon';
};

// ---------------------------------------------------------------- treino do demônio
CH.r3_demon = async () => {
  await chapterTitle('CAPÍTULO 3', 'O Treino do Demônio', 3);
  await stage('dusk', [{ id: 'yamcha', x: 200, face: 1, pose: 'stand' }, { id: 'gohan', x: 300, face: 1, pose: 'stand' }, { id: 'piccolo', x: 640, face: -1, pose: 'cross' }], { music: 'tension' });
  await say(null, 'Nascer do sol. Yamcha chegou uma hora antes. Dormiu no chão, ali mesmo, pra garantir.', 'normal');
  await say('piccolo', 'Primeira lição. Roupas.', 'normal');
  pose('piccolo', 'point'); flash('#e8ffe0', .8); Sfx.play('ding');
  await say(null, '(Com um gesto, Piccolo materializa novas roupas em Yamcha. Um gi roxo. Igual ao dele. E pesado.)', 'normal');
  A('yamcha').spec = variant('yamcha', { artId: 'yamchaP', top: '#5c2f90', top2: '#5c2f90', pants: '#5c2f90', belt: '#5aa8e0', wrist: '#c8302a', boots: '#7a4a26' });
  S.look = 'yamchaP';
  pose('yamcha', 'hurt', 8);
  await say('yamcha', 'Essa roupa pesa... quanto?!', 'shock');
  await say('piccolo', 'Cem quilos. Por enquanto.', 'smug');
  await say('gohan', 'A minha também pesava! Depois de um tempo você nem sente!', 'happy');
  await say('yamcha', 'Depois de quanto tempo?', 'sweat');
  await say('gohan', 'Uns três meses!', 'happy');
  await say('piccolo', 'Segunda lição. Os dois contra mim. Agora.', 'smug');
  setPower(1800); heal();
  await fight({ enemies: [foe('piccolo', 3000, chHP(1.4), { name: 'Piccolo', boss: 1, holdBack: .3, xp: 250 })], allies: [ally('gohan', 1400, 320)], bg: 'wasteland', noFlee: 1, music: 'boss', intro: 'Yamcha e Gohan contra Piccolo! Reduza a vida dele à metade.',
    hpEvents: [{ unit: 'piccolo', below: .5, fn: async (b) => { await b.say('piccolo', 'Hmph. Chega. Vocês dois juntos não são completamente inúteis.', 'smug'); b.end('win'); } }] });
  await stage('wasteland', [{ id: 'yamcha', x: 280, face: 1, pose: 'idle' }, { id: 'gohan', x: 180, face: 1, pose: 'idle' }, { id: 'piccolo', x: 680, face: -1, pose: 'point' }], { music: 'tension' });
  await say('piccolo', 'Terceira lição. Uma técnica nova que eu estou desenvolvendo. Makankosappo. Um raio que perfura qualquer coisa.', 'smug');
  await say('yamcha', 'E a gente vai aprender a usar?', 'happy');
  await say('piccolo', 'Vocês vão aprender a desviar dela.', 'smug');
  await say('yamcha', 'Eu não gosto dessa lição.', 'sweat');
  setPower(2400); heal();
  await fight({ enemies: [foe('piccolo', 3300, 900, { name: 'Piccolo', boss: 1, holdBack: .25, fixedActions: 1, immortal: 1, techs: ['makanko'], techRate: 1, xp: 250 })], bg: 'wasteland', noFlee: 1, surviveTurns: 3, music: 'boss', intro: 'Sobreviva a 3 turnos de Makankosappo!' });
  // fogueira
  await stage('lookout_night', [{ id: 'yamcha', x: 360, face: 1, pose: 'sit' }, { id: 'gohan', x: 220, face: 1, pose: 'down' }, { id: 'piccolo', x: 620, face: -1, pose: 'sit', alt: 20 }], { music: 'sad' });
  Cut.stage.bg = 'dusk';
  fx({ kind: 'custom', layer: 0, draw: (c, f, k, st) => { for (let i = 0; i < 6; i++) { const h = 30 + Math.sin(st.t * 9 + i) * 8; c.save(); c.globalCompositeOperation = 'lighter'; ell(c, 480 + (i - 2.5) * 6, GROUND_Y - h / 2, 8, h / 2, 0, 'rgba(255,150,40,.45)'); c.restore(); } } });
  await say('piccolo', 'Por que você aceitou essa aposta? Você sabia que ia apanhar. Todo dia.', 'normal');
  const c = await ask('yamcha', '(O Gohan está dormindo. O Piccolo nunca perguntou nada pessoal pra ninguém.)', ['Contar a verdade', 'Fazer piada']);
  if (c === 1) { await say('yamcha', 'Pela sopa. Ouvi dizer que a sua sopa é ótima.', 'smug'); await say('piccolo', 'Eu não como.', 'normal'); await say('yamcha', '...Isso explica muita coisa.', 'sweat'); await say('piccolo', 'Responda direito.', 'angry'); }
  await say('yamcha', 'Eu cresci sozinho no deserto. Ninguém foi me buscar. Eu aprendi a roubar pra comer e a não confiar em ninguém.', 'sad');
  await say('yamcha', 'Quando eu vi o Gohan sozinho naquele mato, com fome, chorando... eu vi o moleque do deserto.', 'sad');
  await say('yamcha', 'Eu não podia te vencer. Mas eu podia ficar por perto.', 'normal');
  await say('piccolo', '...', 'normal');
  await say('piccolo', 'O garoto... fala do pai o tempo todo. E agora fala de você.', 'normal');
  await say('yamcha', 'E de você também, sabia? "O senhor Piccolo isso, o senhor Piccolo aquilo".', 'happy');
  await say('piccolo', 'Hmph. Durma. Amanhã o treino dobra.', 'smug');
  await say('yamcha', 'Boa noite, Piccolo.', 'happy');
  await say('piccolo', '...Boa noite, bandido.', 'normal');
  S.flags.r3Campfire = 1;
  await narr('Os meses seguintes são os piores da vida de Yamcha. Ele cai, sangra, desmaia e levanta. Todo dia, ao nascer do sol, ele está lá. Nunca atrasado.');
  await narr('O Gohan cresce. O Piccolo, sem perceber, começa a sorrir. Uma vez. Só uma. Ninguém acredita quando o Yamcha conta.');
  learnTech('multi');
  setPower(3300); heal();
  await stage('wasteland', [{ id: 'yamcha', x: 280, face: 1, pose: 'idle' }, { id: 'piccolo', x: 680, face: -1, pose: 'idle' }, { id: 'gohan', x: 160, face: 1, pose: 'stand' }], { music: 'boss' });
  await say('piccolo', 'Última lição antes dos Saiyajins. Você contra mim. Sem o garoto. Sem desculpas.', 'determined');
  await say('yamcha', 'Sem desculpas.', 'determined');
  await fight({ enemies: [foe('piccolo', PLV.piccolo_saiyan, chHP(1.1), { name: 'Piccolo', boss: 1, xp: 400 })], bg: 'wasteland', noFlee: 1, music: 'boss', intro: 'O teste final do Piccolo! Ele está com toda a força: 3.500.',
    hpEvents: [{ unit: 'piccolo', below: .4, fn: async (b) => { await b.say('piccolo', 'Chega.', 'normal'); await b.say('piccolo', 'Você está pronto. Os três estamos.', 'smug'); b.end('win'); } }] });
  setPower(3500);
  return 'r3_saiyans';
};

// ---------------------------------------------------------------- Saiyajins (rota 3)
CH.r3_saiyans = async () => {
  await chapterTitle('CAPÍTULO 4', 'O Trio do Demônio', 4);
  await stage('battlefield', [
    { id: 'piccolo', x: 420, face: 1, pose: 'cross' }, { id: 'gohan', x: 340, face: 1, pose: 'idle' }, { id: 'yamcha', key: 'yamcha', x: 260, face: 1, pose: 'cross' },
    { id: 'nappa', x: 760, face: -1, pose: 'stand' }, { id: 'vegeta', x: 680, face: -1, pose: 'cross' },
  ], { music: 'tension' });
  A('yamcha').spec = spec('yamchaP');
  Cut.stage.groundFx.push({ kind: 'crater', x: 760, y: GROUND_Y + 14, r: 90 }, { kind: 'crater', x: 680, y: GROUND_Y + 14, r: 80 });
  await say('vegeta', `(Ele aperta o scouter.) O namekuseijin... três mil e quinhentos. O garoto... mil... não, dois mil e oitocentos, esse moleque oscila. E o de cicatriz... ${plK()}?!`, 'shock');
  await say('nappa', 'Vegeta, o scouter quebrou de novo!', 'angry');
  await say('vegeta', 'Não quebrou, idiota. Esse planeta é estranho.', 'normal');
  addActor('kuririn', { key: 'kuririn', x: -60, alt: 120, face: 1, pose: 'fly' });
  addActor('tenshinhan', { key: 'tenshinhan', x: -100, alt: 140, face: 1, pose: 'fly' });
  addActor('chaozu', { key: 'chaozu', x: -140, alt: 150, face: 1, pose: 'fly' });
  await Promise.all([flyIn('kuririn', 160, 0, .9), flyIn('tenshinhan', 100, 0, 1), flyIn('chaozu', 50, 20, 1.1)]);
  await say('kuririn', 'Chegamos! Pessoal, vocês... YAMCHA?! Que roupa é essa?!', 'shock');
  await say('yamcha', 'É o uniforme do time. Pesa cem quilos. Combina com meus olhos.', 'smug');
  await say('tenshinhan', 'O Ki do Yamcha... está no mesmo nível do Ki do Piccolo. Isso é impossível. O YAMCHA?', 'shock');
  await say('chaozu', 'O Yamcha tá forte igual ao Piccolo! O mundo vai acabar!', 'shock');
  await say('yamcha', 'Ei! Eu ainda tô aqui, sabia?', 'angry');
  await say('piccolo', 'Calem a boca. Eles vão começar.', 'normal');
  await say('nappa', 'Hehehe! Saibamen! Seis sementinhas!', 'happy');
  for (let i = 0; i < 6; i++) addActor('saibaman', { key: 'sb' + i, x: 540 + i * 36, face: -1, pose: 'idle', scale: 1.3 });
  await wait(.5);
  await say('gohan', 'Yamcha, são os bichinhos do seu pesadelo?', 'normal');
  await say('yamcha', 'São. E sabe o que o senhor Piccolo diz sobre pesadelos?', 'determined');
  await say('gohan', '"Pesadelos são inimigos que você ainda não destruiu."', 'determined');
  await say('piccolo', 'Exato.', 'smug');
  A('yamcha').ghostEvery = .02; A('gohan').ghostEvery = .02; A('piccolo').ghostEvery = .02;
  Cut.stage.speed = .5; Sfx.play('dash');
  for (let i = 0; i < 6; i++) { const s = A('sb' + i); fx({ kind: 'impact', x: s.x, y: 330, r: 40, dur: .3 }); Sfx.play('punch'); s.setPose('hitBig', 30); await wait(.08); s.visible = false; fx({ kind: 'explosion', x: s.x, y: 330, r: 50, dur: .5 }); }
  A('yamcha').ghostEvery = 0; A('gohan').ghostEvery = 0; A('piccolo').ghostEvery = 0; Cut.stage.speed = 0;
  pose('yamcha', 'cross'); pose('piccolo', 'cross'); pose('gohan', 'cross');
  await wait(.4);
  await say('kuririn', '...Eu pisquei. Eu pisquei e eles sumiram.', 'shock');
  await say('nappa', 'O-os meus Saibamen...!', 'shock');
  await say('vegeta', 'Nappa. Acabe com eles. Agora. Antes que isso fique constrangedor.', 'angry');
  await say('piccolo', 'Gohan. Yamcha. Formação.', 'determined');
  heal();
  await fight({ enemies: [foe('nappa', PLV.nappa, chHP(2.4), { name: 'Nappa', boss: 1, xp: 500 })], allies: [ally('piccolo', PLV.piccolo_saiyan, 420), ally('gohan', PLV.gohan_angry, 360)], bg: 'battlefield', noFlee: 1, music: 'boss', intro: 'O trio contra Nappa (4.000)!' });
  await stage('battlefield', [{ id: 'nappa', x: 700, face: -1, pose: 'kneel' }, { id: 'vegeta', x: 840, face: -1, pose: 'cross' }, { id: 'yamchaP', key: 'yamcha', x: 440, face: 1, pose: 'cross' }, { id: 'piccolo', x: 340, face: 1, pose: 'cross' }, { id: 'gohan', x: 250, face: 1, pose: 'cross' }], { music: 'tension', noFade: true });
  await say('nappa', 'Vegeta... eles... são três...', 'hurt');
  await say('vegeta', 'E você é um.', 'angry');
  pose('vegeta', 'fire1'); await beamFx('vegeta', 700, 330, '#c07aff', 40, .2); Sfx.play('boom'); flash('#fff', .8); A('nappa').visible = false;
  await say('gohan', 'Ele matou o próprio amigo...', 'shock');
  await say('vegeta', 'Eu não tenho amigos. Eu tenho subordinados. E vocês três... vocês vão pagar por essa humilhação.', 'angry');
  pose('vegeta', 'powerup'); aura('vegeta'); Sfx.play('aura'); shake(10, 1);
  heal();
  await fight({ enemies: [foe('vegeta', PLV.vegeta, chHP(1.6), { name: 'Vegeta', boss: 1, holdBack: .2, fixedActions: 2, immortal: 1, xp: 800 })], allies: [ally('piccolo', PLV.piccolo_saiyan, 450), ally('gohan', PLV.gohan_angry, 380)], bg: 'battlefield', noFlee: 1, surviveTurns: 4, music: 'boss', intro: 'O trio contra Vegeta (18.000)! Aguentem até o Goku chegar!',
    hint: 'O Vegeta tem cinco vezes o poder de cada um de vocês: golpes isolados quase não fazem efeito. Aguentem 4 turnos, defendam e usem itens.',
    onTurn: async (b, t) => {
      if (t === 2) {
        await b.say('piccolo', 'Agora! Os três juntos, como treinamos!', 'determined');
        const v = b.enemies[0]; v.hp = Math.max(1, v.hp - Math.round(v.maxHp * .12)); b.flashA = 1; Sfx.play('boom');
        await b.say('vegeta', 'Vocês... me ACERTARAM?! Três vermes de nível baixíssimo?!', 'angry');
        await b.say('yamcha', 'Nível baixíssimo E unidos! Isso é o que chamam de trabalho em equipe!', 'smug');
      }
      if (t === 3) await b.say('piccolo', 'Aguentem. Eu sinto um Ki chegando. Um Ki conhecido.', 'determined');
    } });
  await stage('battlefield', [{ id: 'vegeta', x: 720, face: -1, pose: 'hurt' }, { id: 'yamchaP', key: 'yamcha', x: 440, face: 1, pose: 'kneel' }, { id: 'piccolo', x: 340, face: 1, pose: 'kneel' }, { id: 'gohan', x: 250, face: 1, pose: 'kneel' }], { music: 'tension' });
  addActor('goku', { key: 'goku', x: -60, alt: 120, face: 1, pose: 'fly' });
  await flyIn('goku', 560, 0, .5);
  Music.play('title');
  await say('goku', 'Desculpa a demora, pessoal! Uau... todo mundo vivo! E o Vegeta tá todo machucado! Quem fez isso?', 'happy');
  await say('gohan', 'PAPAI! Fomos nós! Eu, o senhor Piccolo e o Yamcha!', 'happy');
  await say('goku', 'O YAMCHA?!', 'shock');
  await say('yamcha', 'Por que todo mundo fala meu nome desse jeito?!', 'angry');
  await say('goku', 'Hehe, desculpa! Pessoal... vocês fizeram um trabalho incrível. Agora deixa ele comigo. Só eu.', 'determined');
  await say('piccolo', 'Você sabe que juntos a gente acaba com ele em um minuto.', 'normal');
  await say('goku', 'Eu sei. Mas eu quero lutar com ele. Ele é forte. Por favor.', 'normal');
  await say('yamcha', 'Esse é o Goku. A gente segura o monstro por meia hora e ele quer lutar sozinho pra se divertir.', 'sweat');
  await narr('Goku enfrenta Vegeta sozinho. O Kaioken aparece pela primeira vez. Vegeta, já ferido pelo trio, não tem a menor chance. Em desespero, ele cria uma lua falsa.');
  await stage('wasteland', [{ id: 'oozaru', key: 'ooz', x: 720, face: -1, pose: 'idle', scale: 1.4 }, { id: 'goku', x: 520, face: 1, pose: 'idle' }, { id: 'piccolo', x: 300, face: 1, pose: 'idle' }, { id: 'yamchaP', key: 'yamcha', x: 200, face: 1, pose: 'idle' }], { music: 'boss' });
  await say('goku', 'Ih... ele virou macaco.', 'sweat');
  await say('piccolo', 'Agora não é mais uma luta de um contra um. Yamcha!', 'determined');
  await say('yamcha', 'Eu sei. A cauda. Eu cuido da cauda.', 'determined');
  heal();
  await fight({ enemies: [foe('oozaru', PLV.oozaru, chHP(1.5), { name: 'Vegeta (Oozaru)', boss: 1, holdBack: .15, fixedActions: 2, immortal: 1, xp: 900 })], allies: [ally('goku', PLV.goku_saiyan, 500, { kaioken: 3 }), ally('piccolo', PLV.piccolo_saiyan, 450)], bg: 'wasteland', noFlee: 1, music: 'boss', surviveTurns: 3,
    intro: 'O Oozaru tem 180 mil! Distraiam o macaco por 3 turnos até abrir uma brecha na guarda!', hint: 'Ninguém aqui consegue ferir de verdade um Oozaru de 180 mil. Aguente 3 turnos: defenda e use itens.',
    onTurn: async (b, t) => { if (t === 3) await b.say('yamcha', 'Mais um pouco... ele tá se cansando de mirar em alvo pequeno!', 'determined'); } });
  await stage('wasteland', [{ id: 'oozaru', key: 'ooz', x: 720, face: -1, pose: 'idle', scale: 1.4 }, { id: 'goku', x: 520, face: 1, pose: 'kneel' }, { id: 'piccolo', x: 300, face: 1, pose: 'idle' }, { id: 'yamchaP', key: 'yamcha', x: 200, face: 1, pose: 'idle' }], { music: 'boss', noFade: true });
  await say('yamcha', 'Agora! Ele baixou a guarda!', 'determined');
  await stage('wasteland', [{ id: 'oozaru', key: 'ooz', x: 720, face: -1, pose: 'hit', scale: 1.4 }, { id: 'yamchaP', key: 'yamcha', x: 880, alt: 60, face: -1, pose: 'claw' }, { id: 'piccolo', x: 300, face: 1, pose: 'finger' }], { music: 'boss', noFade: true });
  await say('yamcha', 'GARRA DO LOBO!', 'angry');
  for (let i = 0; i < 4; i++) { fx({ kind: 'slash', x: 820, y: 360, s: 1.2, rot: i % 2 ? .6 : -.6, dur: .3 }); Sfx.play('punch'); await wait(.08); }
  await say('piccolo', 'MAKANKOSAPPO!', 'angry');
  await beamFx('piccolo', 760, 330, '#fff2a0', 18, .2);
  fx({ kind: 'explosion', x: 760, y: 330, r: 120, dur: .8 }); Sfx.play('boom'); shake(10, .8);
  await say('vegeta', 'GAAAAH! A CAUDA!', 'hurt');
  await narr('A cauda de Vegeta é cortada. Ele encolhe, cai, e, cambaleando, se arrasta até sua cápsula espacial.');
  await stage('wasteland', [{ id: 'vegetaNT', key: 'vegeta', x: 760, face: -1, pose: 'hurt' }, { id: 'piccolo', x: 520, face: 1, pose: 'idle' }, { id: 'yamchaP', key: 'yamcha', x: 420, face: 1, pose: 'stand' }, { id: 'goku', x: 320, face: 1, pose: 'stand' }, { id: 'gohan', x: 220, face: 1 }], { music: 'tension' });
  await say('piccolo', 'Agora eu acabo com ele.', 'angry');
  await say('goku', 'Espera, Piccolo! Deixa ele ir.', 'normal');
  await say('piccolo', 'Você é idiota? Ele vai voltar. Mais forte.', 'angry');
  await say('goku', 'Eu quero lutar com ele de novo. E... Piccolo, você também já foi nosso inimigo, lembra? E olha você agora. Treinando meu filho.', 'happy');
  await say('piccolo', '...', 'angry');
  await say('goku', 'E ninguém morreu hoje. Nenhum de nós. Se ele voltar, a gente dá conta. Juntos.', 'determined');
  const c = await ask('yamcha', '(O Piccolo e o Goku olham pra mim, esperando um desempate.)', ['"Ninguém morreu hoje. Nem eu. Isso é inédito. Eu voto no Goku."', '"Eu voto no Piccolo. Desculpa, Goku."']);
  if (c === 0) { await say('yamcha', 'Ninguém morreu hoje. Nem EU. Isso é inédito na história da Terra. Eu voto no Goku.', 'happy'); await say('piccolo', 'Hmph. Dois idiotas.', 'smug'); }
  else { await say('yamcha', 'Eu voto no Piccolo. Desculpa, Goku. Ele me treinou. Eu devo uma.', 'normal'); await say('piccolo', '...', 'normal'); await say('piccolo', 'Mas o Goku está certo sobre uma coisa. Ninguém morreu. Que ele vá. Por hoje.', 'normal'); await say('goku', 'Valeu, Piccolo!', 'happy'); S.flags.votedPiccolo = 1; }
  await say('vegeta', 'Kakarotto... e você... o da cicatriz... eu vou voltar...', 'angry');
  Sfx.play('whoosh'); A('vegeta').setPose('fly'); await move('vegeta', { x: 1100, alt: 400 }, 1);
  heal();
  return 'r3_kami';
};

// ---------------------------------------------------------------- chamado de Kami
CH.r3_kami = async () => {
  await chapterTitle('CAPÍTULO 5', 'O Chamado de Kami', 5);
  await stage('lookout', [
    { id: 'kami', x: 620, face: -1, prop: 'staff' }, { id: 'popo', x: 740, face: -1 }, { id: 'piccolo', x: 860, face: -1, pose: 'cross' },
    { id: 'goku', x: 440, face: 1 }, { id: 'yamchaP', key: 'yamcha', x: 360, face: 1 }, { id: 'gohan', x: 290, face: 1 }, { id: 'kuririn', x: 220, face: 1 }, { id: 'tenshinhan', x: 140, face: 1, pose: 'cross' }, { id: 'chaozu', x: 70, face: 1, alt: 20, pose: 'hover' },
  ], { music: 'calm' });
  await say('kami', 'Alguns dias atrás, vocês fizeram algo que eu não achei possível. Ninguém morreu.', 'happy');
  await say('kami', 'Mas há um problema. Vegeta ouviu falar dos namekuseijins. Do meu planeta natal. E das Esferas do Dragão de lá.', 'sad');
  await say('piccolo', 'Ele vai para Namek. Atrás da imortalidade.', 'determined');
  await say('kami', 'E se ele for... os namekuseijins correm perigo. Eu peço a vocês: vão até Namek. Protejam o meu povo.', 'determined');
  await say('goku', 'Pode deixar, Kami-Sama! Eu sempre quis conhecer outro planeta!', 'happy');
  await say('kami', 'Há uma nave antiga, minha, a nave em que eu cheguei aqui quando criança.', 'normal');
  await say('goku', 'Ah! Bulma! A Bulma pode colocar um multiplicador de gravidade nela! O Senhor Kaioh tinha dez vezes a gravidade! Imagina cem!', 'happy');
  await say('kuririn', 'Cem vezes...?', 'shock');
  await say('yamcha', 'Eu acabei de me acostumar com a roupa de cem quilos.', 'sweat');
  await say('piccolo', 'Então vai ser fácil.', 'smug');
  await say('kami', 'Piccolo... você também vai?', 'normal');
  await say('piccolo', 'Hmph. O garoto vai. E o bandido não sobrevive sem supervisão.', 'smug');
  await say('popo', 'Mr. Popo nunca viu o senhor Piccolo se importar com alguém.', 'normal');
  await say('piccolo', 'EU NÃO ME IMPORTO.', 'angry');
  await stage('lab', [{ id: 'bulma', x: 600, face: -1, pose: 'hips' }, { id: 'yamchaP', key: 'yamcha', x: 300, face: 1 }, { id: 'goku', x: 200, face: 1 }], { music: 'fun' });
  await say('bulma', 'Uma nave de três lugares. Pra sete pessoas. Com gravidade cem vezes maior. Em três dias.', 'angry');
  await say('goku', 'Você consegue, Bulma! Você é a Bulma!', 'happy');
  await say('bulma', 'É claro que eu consigo! Eu só estou reclamando porque reclamar faz parte do processo.', 'smug');
  await say('bulma', 'E Yamcha. Que roupa roxa é essa?', 'normal');
  const c = await ask('yamcha', '(A Bulma está me olhando de cima a baixo.)', ['"É o uniforme do treino. Pesa cem quilos."', '"Ficou bom, né?"']);
  if (c === 0) await say('bulma', 'Cem quilos... Você tá diferente. Mais... sério. Combina com você.', 'normal');
  else await say('bulma', 'Ficou. Pena que é do Piccolo.', 'smug');
  await say('bulma', 'Alguém tem que ficar na Terra com o cérebro do grupo. Então eu fico. Tragam todo mundo de volta.', 'determined');
  return 'r3_voyage';
};

// ---------------------------------------------------------------- viagem a Namek
const R3_CREW = [
  { id: 'goku', x: 12, y: 5, face: -1 }, { id: 'piccolo', x: 4, y: 9, face: 1, pose: 'sit', alt: 12 }, { id: 'gohan', x: 7, y: 9, face: 1 },
  { id: 'kuririn', x: 13, y: 9, face: -1 }, { id: 'tenshinhan', x: 16, y: 7, face: -1, pose: 'cross' }, { id: 'chaozu', x: 15, y: 10, face: -1, pose: 'hover', alt: 16 },
];
const R3_DAY_G = [10, 30, 50, 80, 100, 150];
const R3_PL = [9000, 18000, 32000, 52000, 80000, 110000]; // poder de luta do Yamcha ao fim de cada dia de gravidade
const R3_TALKS = {
  goku: [
    async () => { await say('goku', 'Yamcha! Você e o Piccolo, hein? Quem diria! Eu sempre achei que você ia acabar jogando beisebol.', 'happy'); await say('yamcha', 'Por que todo mundo acha isso?!', 'angry'); await say('goku', 'Sei lá! Você tem cara de quem joga beisebol!', 'happy'); },
    async () => { await say('goku', 'O Gohan me contou que você ficou com ele de noite, quando ele tava sozinho.', 'normal'); await say('yamcha', 'Ele contou?', 'shock'); await say('goku', 'Obrigado, Yamcha. De verdade. Quando eu tava morto, eu pensava nele todo dia.', 'sad'); await say('yamcha', 'Ele é um bom garoto, Goku. Tem o seu coração e a teimosia da Chichi.', 'happy'); await say('goku', 'Hahaha! Isso é perigoso!', 'happy'); },
    async () => { await say('goku', 'Bora treinar, Yamcha? Só um pouquinho! Uns vinte socos por segundo!', 'happy'); heal(); await startBattle({ enemies: [foe('goku', plOf(S.player), chHP(.9), { name: 'Goku (segurando a força)', xp: 150, gravSens: .1, holdBack: .3 })], bg: 'ship', gravity: S.gravity, hpEvents: [{ unit: 'goku', below: .4, fn: async b => { await b.say('goku', 'Hehe! Chega! Você tá muito rápido!', 'happy'); b.end('win'); } }] }); heal(); },
  ],
  piccolo: [
    async () => { await say('piccolo', 'Estou meditando.', 'normal'); await say('yamcha', 'De cabeça pra baixo? A cento e cinquenta vezes a gravidade?', 'shock'); await say('piccolo', 'É assim que se medita.', 'smug'); await say('yamcha', 'Você inventou isso agora.', 'sweat'); await say('piccolo', '...Talvez.', 'smug'); },
    async () => { await say('piccolo', 'O Kaioken do Goku. Você vai usar?', 'normal'); await say('yamcha', 'Vou. Você não?', 'normal'); await say('piccolo', 'Eu sou namekuseijin. Meu corpo não aguentaria. Mas o seu... o seu é teimoso o bastante.', 'smug'); await say('yamcha', 'Vou entender isso como um elogio.', 'happy'); await say('piccolo', 'É um elogio. Não se acostume.', 'normal'); },
    async () => { await say('piccolo', 'Bandido. Quando chegarmos em Namek... fique perto do Gohan. Sempre.', 'determined'); await say('yamcha', 'Você também vai estar perto dele.', 'normal'); await say('piccolo', 'Se eu não estiver.', 'normal'); await say('yamcha', 'Você vai estar. Ninguém morre nessa viagem. Combinado?', 'determined'); await say('piccolo', '...Combinado.', 'normal'); },
  ],
  gohan: [
    async () => { await say('gohan', 'Yamcha, você viu o papai usando aquela técnica vermelha contra o Vegeta? O Kaioken?', 'happy'); await say('yamcha', 'Vi. Parecia doer muito.', 'sweat'); await say('gohan', 'Eu vou pedir pro papai ensinar! Pra todo mundo!', 'determined'); },
    async () => { await say('gohan', 'Mamãe me fez prometer que eu ia estudar na nave. Eu trouxe três livros.', 'sad'); await say('yamcha', 'E já leu?', 'normal'); await say('gohan', 'Eu leio entre um treino e outro. Quer que eu te ensine matemática?', 'happy'); await say('yamcha', 'Gohan, eu fui bandido no deserto. Eu sei contar até sete, por causa das esferas.', 'sweat'); await say('gohan', 'Hihi! Então a gente começa no oito!', 'happy'); },
    async () => { await say('gohan', 'Yamcha... você acha que eu vou ficar mais forte que o papai um dia?', 'normal'); await say('yamcha', 'Acho. E acho que isso vai te dar medo. Força dá medo às vezes.', 'normal'); await say('gohan', 'Dá mesmo.', 'sad'); await say('yamcha', 'Aí você lembra que tem gente do seu lado. Que nem o moço do buraco.', 'happy'); await say('gohan', 'Hihi! Moço do buraco!', 'happy'); },
  ],
  kuririn: [
    async () => { await say('kuririn', 'Sabe qual é a diferença entre o Yamcha e um saibaman?', 'happy'); await say('yamcha', 'Kuririn...', 'sweat'); await say('kuririn', 'O saibaman pelo menos explode quando abraça alguém!', 'happy'); await say('yamcha', 'Eu NUNCA explodi! Nessa linha do tempo, pelo menos!', 'angry'); await say('kuririn', 'Que linha do tempo?', 'normal'); await say('yamcha', 'Esquece.', 'sweat'); },
    async () => { await say('kuririn', 'Falando sério, Yamcha. Quando você chegou no campo de batalha e o seu Ki tava igual ao do Piccolo... eu fiquei orgulhoso.', 'normal'); await say('yamcha', 'Você vai chorar?', 'smug'); await say('kuririn', 'Não! É a gravidade! A gravidade puxa as lágrimas!', 'cry'); },
    async () => { await say('kuririn', 'Bora uma luta? Pelos velhos tempos do Mestre Kame?', 'happy'); heal(); await startBattle({ enemies: [foe('kuririn', plOf(S.player) * .9, chHP(.8), { name: 'Kuririn (treino)', xp: 120, gravSens: .2 })], bg: 'ship', gravity: S.gravity }); heal(); },
  ],
  tenshinhan: [
    async () => { await say('tenshinhan', 'Eu tenho uma pergunta, Yamcha. Como o Piccolo te treinou? Ele ODEIA todo mundo.', 'normal'); await say('yamcha', 'Ele me odeia também. Só que me odeia todo dia, ao nascer do sol, durante oito horas.', 'sweat'); await say('tenshinhan', 'Funcionou.', 'smug'); },
    async () => { await say('tenshinhan', 'Eu sempre te vi como o mais fraco do grupo. Peço desculpas.', 'normal'); await say('yamcha', 'Tudo bem, eu era mesmo.', 'normal'); await say('tenshinhan', 'Agora o mais fraco é o Chaozu.', 'normal'); await say('chaozu', 'EU OUVI ISSO!', 'angry'); },
    async () => { await say('tenshinhan', 'Treinamos? Quero ver se a sua Garra do Lobo aguenta meu terceiro olho.', 'determined'); heal(); await startBattle({ enemies: [foe('tenshinhan', plOf(S.player) * .95, chHP(.85), { name: 'Tenshinhan (treino)', xp: 130, gravSens: .2 })], bg: 'ship', gravity: S.gravity }); heal(); },
  ],
  chaozu: [
    async () => { await say('chaozu', 'Yamcha, onde eu durmo? A nave tem três camas.', 'sad'); await say('yamcha', 'Você é pequeno, Chaozu. Você dorme no bagageiro.', 'normal'); await say('chaozu', 'De novo?!', 'cry'); },
    async () => { await say('chaozu', 'Eu consigo flutuar a cento e cinquenta vezes a gravidade. Olha!', 'happy'); await say('yamcha', 'Como?!', 'shock'); await say('chaozu', 'Telecinese em mim mesmo! Eu me seguro pelos cabelos!', 'happy'); await say('yamcha', 'Você não tem cabelo.', 'normal'); await say('chaozu', 'Pelo chapéu, então.', 'happy'); },
    async () => { await say('chaozu', 'Yamcha, quando a gente voltar, você me ensina a Sokidan? Eu quero uma bolinha que volta.', 'happy'); await say('yamcha', 'Ensino. Em troca você me ensina a flutuar pelo chapéu.', 'happy'); await say('chaozu', 'Combinado!', 'happy'); },
  ],
};
async function r3NightScene(day) {
  const scenes = [
    async () => { await say('kuririn', 'Quem cozinha hoje?', 'normal'); await say('goku', 'Eu!', 'happy'); await say('todos', 'NÃO!', 'angry', { name: 'Todos' }); await say('piccolo', 'Na última vez, ele comeu tudo enquanto cozinhava.', 'normal'); await say('yamcha', 'Eu cozinho. Eu sobrevivi anos no deserto com macarrão e lagarto.', 'smug'); await say('chaozu', 'Lagarto?!', 'shock'); },
    async () => {
      await say('gohan', 'Papai, me ensina o Kaioken? E ensina todo mundo?', 'determined'); await say('goku', 'Hm... tá bom! Mas é perigoso, hein. Duas vezes, no máximo três, senão o corpo explode.', 'happy');
      await say('tenshinhan', 'Explode... literalmente?', 'shock'); await say('goku', 'Bom, eu nunca vi ninguém explodir. Mas o Senhor Kaioh fez uma cara muito séria.', 'normal');
      await say('yamcha', 'KAIOKEN! ...Nada. Eu só fiquei vermelho de esforço.', 'sweat');
      await say('kuririn', 'Eu consegui por dois segundos! O segredo é não puxar o Ki de um lugar só. É do corpo inteiro, ao mesmo tempo!', 'happy');
      await say('tenshinhan', 'Comigo só funcionou quando eu soltei o ar junto. Ki e respiração no mesmo instante.', 'normal');
      await say('gohan', 'E não pode ter medo da dor! O papai disse que o medo trava tudo!', 'determined');
      await say('yamcha', 'Corpo inteiro... respiração junto... sem medo...', 'determined');
      pose('yamcha', 'powerup'); aura('yamcha', '#ff3a3a'); Sfx.play('aura'); shake(6, .6);
      await say('yamcha', 'KAIOKEN! ...AI! AI! Funcionou! E o cheiro de queimado sou eu de novo?!', 'hurt', { shake: 6 });
      A('yamcha').aura = null; pose('yamcha', 'sit');
      learnTech('kaioken');
      UI.toast('KAIOKEN aprendido: agora há um botão KAIOKEN na batalha (x2, e depois x3).', { col: '#ff6a5a', dur: 5 });
      await say('goku', 'Hehe! Vocês aprenderam mais rápido juntos do que eu sozinho com o Senhor Kaioh!', 'happy');
      await say('chaozu', 'Kaioken! ...Eu fiquei vermelho e flutuei até o teto!', 'shock'); await say('piccolo', 'Idiotas. Todos vocês.', 'smug');
    },
    async () => { await say(null, '(Noite. Todos dormem. Tenshinhan dorme com o terceiro olho aberto. Ninguém consegue dormir olhando para aquilo.)', 'normal'); await say('kuririn', 'Yamcha. Yamcha! Ele tá me olhando.', 'sweat'); await say('yamcha', 'Ele tá dormindo, Kuririn.', 'sweat'); await say('kuririn', 'O terceiro olho não dorme!', 'shock'); },
    async () => { await say('goku', 'Pessoal, votação: quem limpa o banheiro hoje?', 'normal'); await say('piccolo', 'Eu não uso o banheiro.', 'smug'); await say('kuririn', 'Como assim você não...', 'shock'); await say('piccolo', 'Namekuseijins só bebem água.', 'normal'); await say('yamcha', 'Então o Piccolo limpa, porque ele nunca suja!', 'happy'); await say('piccolo', 'Essa lógica não faz sentido.', 'angry'); await say('todos', 'PICCOLO! PICCOLO! PICCOLO!', 'happy', { name: 'Todos' }); },
    async () => { await say(null, '(Na última noite, Yamcha encontra o Piccolo olhando pela janela.)', 'normal'); await say('piccolo', 'Namek. O planeta do qual eu não lembro. E de onde eu vim.', 'normal'); await say('yamcha', 'Deve ser estranho. Voltar pra um lugar que é seu e não é.', 'normal'); await say('piccolo', 'Você entende?', 'normal'); await say('yamcha', 'Eu voltei pro meu esconderijo no deserto ano passado. Não reconheci nada. Mas reconheci o medo.', 'sad'); await say('piccolo', '...Durma, bandido.', 'normal'); },
  ];
  const s = scenes[day % scenes.length];
  await stage('ship', [
    { id: 'yamchaP', key: 'yamcha', x: 300, face: 1, pose: 'sit' }, { id: 'goku', x: 420, face: -1, pose: 'sit' }, { id: 'piccolo', x: 560, face: -1, pose: 'sit', alt: 16 },
    { id: 'kuririn', x: 200, face: 1, pose: 'sit' }, { id: 'gohan', x: 660, face: -1, pose: 'sit' }, { id: 'tenshinhan', x: 760, face: -1, pose: 'sit' }, { id: 'chaozu', x: 110, face: 1, pose: 'hover', alt: 30 },
  ], { music: 'fun' });
  await s();
}
CH.r3_voyage = async () => {
  await chapterTitle('CAPÍTULO 6', 'Viagem a Namek', 6);
  S.day = S.day || 0;
  while (S.day < 6) {
    const g = R3_DAY_G[S.day];
    S.gravity = g;
    setPower(R3_PL[S.day]);
    let acts = 0;
    while (acts < 2) {
      World.enter('ship', 9, 9, { music: 'calm' });
      World.enc = null;
      World.add({ type: 'machine', x: 9, y: 5, solid: true, sw: 20, sh: 12 });
      World.add({ type: 'bed', x: 3, y: 6, solid: true, sw: 18, sh: 10, label: 'Descansar (recupera e salva)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
      World.add({ type: 'table', x: 9, y: 10, solid: true, sw: 20, sh: 10 });
      for (const m of R3_CREW) World.npc(m.id, m.x, m.y, () => Story.emit('crew', m.id), { face: m.face, pose: m.pose, alt: m.alt });
      objective(`Dia ${S.day + 1} de 6 — gravidade ${g}G. Passe tempo com a tripulação (${acts}/2).`);
      const who = await Story.wait('crew');
      const used = S.flags['r3t_' + who] || 0;
      const list = R3_TALKS[who];
      await stage('ship', [{ id: 'yamchaP', key: 'yamcha', x: 300, face: 1, pose: 'idle' }, { id: who, x: 640, face: -1, pose: who === 'chaozu' ? 'hover' : 'idle', alt: who === 'chaozu' ? 20 : 0 }], { music: 'calm' });
      if (used < list.length) { await list[used](); S.flags['r3t_' + who] = used + 1; await gainXP(40); }
      else await say(who, pick(['Tá pesado hoje, hein?', 'Mais um dia, mais uma gravidade.', 'Vai treinar, Yamcha!']), 'happy');
      acts++;
    }
    await r3NightScene(S.day);
    S.day++;
    UI.toast(`Gravidade ${g}G dominada! Todos ficaram mais fortes.`, { col: PAL.hi, dur: 3 });
  }
  if (!S.player.techs.includes('kaioken')) learnTech('kaioken');
  setPower(110000);
  return 'r3_namek';
};

// ---------------------------------------------------------------- Namek (rota 3)
CH.r3_namek = async () => {
  await chapterTitle('CAPÍTULO 7', 'Sete Contra o Imperador', 7);
  S.gravity = 1; S.portraits = { vegeta: 'vegetaN' };
  await stage('namek_village', [
    { id: 'freeza1', key: 'freeza', x: 760, face: -1, pose: 'hover', alt: 20 }, { id: 'dodoria', x: 640, face: -1, pose: 'hips' }, { id: 'zarbon', x: 870, face: -1, pose: 'cross' },
    { id: 'elder', key: 'elder', x: 420, face: 1, pose: 'kneel' }, { id: 'dende', x: 330, face: 1, pose: 'kneel' },
  ], { music: 'boss' });
  await say('freeza1', 'As esferas. Onde estão? Eu pergunto uma última vez, velho.', 'smug');
  await say('elder', 'Nós nunca daremos as esferas a alguém como você.', 'determined');
  await say('freeza1', 'Que pena. Dodoria, as crianças primeiro.', 'smug');
  await say('dodoria', 'Com prazer, senhor Freeza!', 'happy');
  pose('dodoria', 'fire1');
  Music.stop();
  const crew = [['goku', 520], ['yamchaP', 470], ['piccolo', 420], ['gohan', 370], ['kuririn', 320], ['tenshinhan', 270], ['chaozu', 220]];
  for (const [id, x] of crew) addActor(id, { key: id === 'yamchaP' ? 'yamcha' : id, x: -80, alt: 160, face: 1, pose: 'fly' });
  Sfx.play('whoosh');
  await Promise.all(crew.map(([id, x], i) => flyIn(id === 'yamchaP' ? 'yamcha' : id, x, id === 'chaozu' ? 20 : 0, .6 + i * .08)));
  A('elder').visible = false; A('dende').x = 140;
  Music.play('title');
  for (const [id] of crew) pose(id === 'yamchaP' ? 'yamcha' : id, 'cross');
  await say('goku', 'Opa. Chegamos na hora!', 'happy');
  await say('yamcha', 'NA HORA! Os sete! Alguém anota!', 'happy');
  await say('dodoria', '(O scouter apita sem parar.) Noventa mil... cento e dez mil... e nenhum deles tem menos de vinte mil?! Sete deles?!', 'shock');
  await say('zarbon', 'O seu scouter está com defeito, Dodoria.', 'normal');
  await say('zarbon', '(O scouter dele também apita.) ...O meu também está com defeito.', 'shock');
  await say('freeza1', 'Que... curioso.', 'normal');
  await say('piccolo', 'Esses dois são meus. Ou do bandido. Tanto faz.', 'smug');
  await say('yamcha', 'Deixa comigo. Tenshinhan, Chaozu, querem ajudar?', 'determined');
  await say('tenshinhan', 'Não vai ser necessário.', 'smug');
  heal();
  await fight({ enemies: [foe('dodoria', PLV.dodoria, chHP(.6), { name: 'Dodoria', xp: 200 }), foe('zarbon', PLV.zarbon, chHP(.6), { name: 'Zarbon', xp: 220 })], bg: 'namek_village', noFlee: 1, intro: 'Dodoria e Zarbon. Agora eles são bem mais fracos que você...',
    forceHand: (b, t) => t === 1 ? [{ type: 'soco', star: 5, id: 1 }, { type: 'chute', star: 6, id: 2 }, { type: 'soco', star: 7, id: 3 }, { type: 'combo', star: 3, id: 4 }, { type: 'tec', tech: 'wolf', star: 2, id: 5 }] : null });
  await stage('namek_village', [
    { id: 'freeza1', key: 'freeza', x: 780, face: -1, pose: 'hover', alt: 20 },
    { id: 'goku', x: 520, face: 1, pose: 'idle' }, { id: 'yamchaP', key: 'yamcha', x: 440, face: 1, pose: 'idle' }, { id: 'piccolo', x: 360, face: 1, pose: 'idle' },
    { id: 'gohan', x: 290, face: 1, pose: 'idle' }, { id: 'kuririn', x: 230, face: 1, pose: 'idle' }, { id: 'tenshinhan', x: 170, face: 1, pose: 'cross' }, { id: 'chaozu', x: 110, face: 1, pose: 'hover', alt: 20 },
  ], { music: 'boss', noFade: true });
  await say('freeza1', 'Vocês... derrubaram os meus generais como se fossem lixo.', 'angry');
  await say('yamcha', 'Eles eram. Desculpa a sinceridade.', 'smug');
  await say('freeza1', 'Muito bem. Brinquedos interessantes. Eu sou Freeza. O imperador do universo. Vamos ver quanto tempo vocês duram.', 'smug');
  await say('goku', 'Pessoal, ele é forte. Mais forte que qualquer um de nós sozinho.', 'determined');
  await say('piccolo', 'Então não lutamos sozinhos.', 'determined');
  heal();
  await fight({ enemies: [foe('freeza1', PLV.freeza1, chHP(2.4), { name: 'Freeza', boss: 1, holdBack: .25, aiFocus: 'strongest', fixedActions: 2, xp: 1200 })], allies: [ally('goku', PLV.goku_namek, 560, { kaioken: 4, minHp: 1 }), ally('piccolo', 110000, 480, { minHp: 1 })], bg: 'namek_village', noFlee: 1, music: 'boss', intro: 'Freeza, primeira forma (530 mil)! Hora do Kaioken!',
    hint: 'O Freeza tem quase cinco vezes o seu poder base. Aperte o botão KAIOKEN: x2 dobra o seu poder e x3 triplica, mas custa vida a cada rodada.',
    hpEvents: [{ unit: 'freeza1', below: .4, fn: async (b) => { await b.say('freeza1', 'Chega. Vocês me forçaram... a me transformar.', 'angry'); b.end('win'); } }] });
  return 'r3_ginyu';
};

CH.r3_ginyu = async () => {
  await stage('namek', [
    { id: 'freeza2', key: 'freeza', x: 820, face: -1, pose: 'cross', scale: 1.8 },
    { id: 'goku', x: 520, face: 1, pose: 'idle' }, { id: 'yamchaP', key: 'yamcha', x: 440, face: 1, pose: 'idle' }, { id: 'piccolo', x: 360, face: 1, pose: 'idle' },
    { id: 'gohan', x: 290, face: 1 }, { id: 'kuririn', x: 230, face: 1 }, { id: 'tenshinhan', x: 170, face: 1 }, { id: 'chaozu', x: 110, face: 1, pose: 'hover', alt: 20 },
  ], { music: 'boss' });
  await say('freeza2', 'Segunda forma. Mais de um milhão. Mas antes de esmagar vocês... eu chamei uns velhos amigos. Seria falta de educação não apresentar.', 'smug');
  Music.play('fun');
  const gf = [['ginyu', 620], ['recoome', 680], ['burter', 740], ['jeice', 560], ['guldo', 500]];
  for (const [id, x] of gf) addActor(id, { key: id, x: 1100, alt: 140, face: -1, pose: 'fly' });
  await Promise.all(gf.map(([id, x], i) => flyIn(id, x + 120, 0, .5 + i * .1)));
  await say('ginyu', 'RECOOME!', 'happy'); pose('recoome', 'castUp', 20);
  await say('burter', 'BURTER!', 'happy'); pose('burter', 'highkick', 20);
  await say('jeice', 'JEICE!', 'happy'); pose('jeice', 'victory', 20);
  await say('guldo', 'GULDO!', 'happy'); pose('guldo', 'hips', 20);
  await say('ginyu', 'GINYU! E juntos somos... a FORÇA GINYU!', 'happy'); pose('ginyu', 'castUp', 20);
  for (let i = 0; i < 10; i++) fx({ kind: 'twinkle', x: 560 + Math.random() * 300, y: 180 + Math.random() * 120, dur: .9 + i * .05 });
  Sfx.play('ding');
  await wait(.8);
  await say('kuririn', '...O que foi isso?', 'shock');
  await say('tenshinhan', 'Uma dança?', 'shock');
  await say('yamcha', 'Não. Isso foi uma declaração de guerra. E guerra se responde à altura.', 'determined');
  const c = await ask('yamcha', 'PESSOAL! FORMAÇÃO! Que nome a gente grita?', ['"OS GUERREIROS Z!"', '"O BANDO DO LOBO!"', '"A FORÇA... SETE CARAS!"']);
  const names = ['OS GUERREIROS Z!', 'O BANDO DO LOBO!', 'A FORÇA... SETE CARAS!'];
  S.flags.teamName = names[c];
  await say('yamcha', 'YAMCHA!', 'determined'); pose('yamcha', 'claw', 20);
  await say('kuririn', 'K-Kuririn!', 'sweat'); pose('kuririn', 'victory', 20);
  await say('tenshinhan', '...Tenshinhan.', 'sweat'); pose('tenshinhan', 'triangle', 20);
  await say('chaozu', 'CHAOZU!', 'happy'); pose('chaozu', 'castUp', 20);
  await say('gohan', 'GOHAN!', 'happy'); pose('gohan', 'masenko', 20);
  await say('goku', 'GOKU! Hehe, isso é divertido!', 'happy'); pose('goku', 'victory', 20);
  await say('piccolo', '...', 'angry');
  await say('yamcha', 'Piccolo!', 'determined');
  await say('piccolo', '...Piccolo.', 'angry'); pose('piccolo', 'cross', 20);
  await say('yamcha', 'E JUNTOS SOMOS... ' + names[c], 'happy', { shake: 6 });
  for (let i = 0; i < 12; i++) fx({ kind: 'twinkle', x: 100 + Math.random() * 450, y: 180 + Math.random() * 120, dur: .9 + i * .05 });
  Sfx.play('ding');
  await say('ginyu', '...', 'shock');
  await say('ginyu', 'A pose de vocês... tem paixão. Tem alma. Eu... estou emocionado.', 'cry');
  await say('jeice', 'Capitão?!', 'shock');
  await say('ginyu', 'Mas a nossa é melhor. ATACAR!', 'angry');
  await say('piccolo', 'Eu nunca vou perdoar você por isso, bandido.', 'angry');
  Music.play('boss');
  heal();
  await fight({ enemies: [foe('recoome', PLV.recoome, chHP(1.5), { name: 'Recoome', xp: 400 }), foe('guldo', PLV.guldo, chHP(.9), { name: 'Guldo', xp: 300 })], allies: [ally('chaozu', 25000, 380), ally('kuririn', 45000, 420)], bg: 'namek', noFlee: 1, music: 'boss', intro: 'A Força Ginyu ataca!',
    onTurn: async (b, t) => { if (t === 2) { await b.say('guldo', 'Eu vou parar o tempo! Hmmmmmph!', 'angry'); await b.say('chaozu', 'Eu vou parar você! Hmmmmmph!', 'angry'); await b.say('guldo', 'Ele... está usando telecinese em mim... enquanto eu paro o tempo... Isso não é justo!', 'shock'); } } });
  await stage('namek', [
    { id: 'ginyu', x: 700, face: -1, pose: 'castUp' }, { id: 'goku', x: 480, face: 1, pose: 'kneel' }, { id: 'yamchaP', key: 'yamcha', x: 380, face: 1, pose: 'idle' },
    { id: 'chaozu', x: 240, face: 1, pose: 'hover', alt: 30 }, { id: 'frog', key: 'frog', x: 600, face: -1, scale: 2 },
  ], { music: 'tension' });
  await say('ginyu', 'Esse corpo, o do Saiyajin, será MEU! MUDANÇA!', 'angry');
  const c2 = await ask('yamcha', '(O Ginyu vai roubar o corpo do Goku!)', ['"PEGA O MEU! PEGA O MEU CORPO!"', '"Chaozu! O sapo!"']);
  if (c2 === 0) {
    pose('yamcha', 'victory');
    await say('yamcha', 'PEGA O MEU! PEGA O MEU CORPO! EU SOU MUITO BONITO!', 'determined', { shake: 6 });
    await say('ginyu', '...Não.', 'normal');
    await say('yamcha', 'POR QUE NINGUÉM QUER O MEU CORPO?!', 'angry', { shake: 8 });
    await say('chaozu', 'Eu cuido disso!', 'determined');
  } else await say('yamcha', 'CHAOZU! O SAPO!', 'determined');
  pose('chaozu', 'point'); Sfx.play('ding');
  await move('frog', { x: 560, alt: 40 }, .3);
  flash('#e8a0ff', 1.2); Sfx.play('charge'); shake(8, .6);
  await wait(.8);
  await say('frog', 'Croac?!', 'shock');
  await say('ginyu', 'Croac croac croac!', 'normal');
  await say('yamcha', 'Ele trocou de corpo com o sapo. Agora o sapo é o capitão e o capitão é o sapo.', 'happy');
  await say('goku', 'Coitado do sapo!', 'sad');
  await say('chaozu', 'Eu sou um herói!', 'happy');
  await narr('A Força Ginyu desmorona. Mas Freeza, observando de longe, sorri. E se transforma de novo. E de novo. Até a forma final.');
  return 'r3_freeza';
};

CH.r3_freeza = async () => {
  await chapterTitle('CAPÍTULO 8', 'O Lobo da Lua Cheia', 3);
  await stage('namek', [
    { id: 'freezaF', key: 'freeza', x: 780, face: -1, pose: 'cross' },
    { id: 'goku', x: 520, face: 1, pose: 'idle' }, { id: 'yamchaP', key: 'yamcha', x: 440, face: 1, pose: 'idle' }, { id: 'piccolo', x: 360, face: 1, pose: 'idle' },
    { id: 'gohan', x: 290, face: 1, pose: 'idle' }, { id: 'kuririn', x: 230, face: 1, pose: 'kneel' }, { id: 'tenshinhan', x: 170, face: 1, pose: 'kneel' }, { id: 'chaozu', x: 110, face: 1, pose: 'kneel' },
  ], { music: 'boss' });
  await narr('Durante a confusão com a Força Ginyu, o pequeno Dende levou Yamcha, Kuririn e Gohan até o Grande Patriarca. Com um toque na cabeça, o velho namekuseijin despertou o poder escondido de cada um.');
  const plBefore = plOf(S.player);
  setPower(330000);
  UI.toast(`Poder de luta: ${fmt(plBefore)} → ${fmt(plOf(S.player))}`, { col: PAL.ki, dur: 4 });
  await say('freezaF', 'Esta é a minha forma final. Pequena. Elegante. E absolutamente letal.', 'smug');
  await say('freezaF', 'Não se preocupem: eu vou usar só um por cento do meu poder. Mais do que isso seria crueldade.', 'smug');
  await say('freezaF', 'Vocês tiveram a sua diversão. Agora vão morrer, um por um, começando pelo careca.', 'smug');
  Sfx.play('whoosh');
  addActor('vegetaN', { key: 'vegeta', x: 1100, alt: 200, face: -1, pose: 'fly' });
  await flyIn('vegeta', 640, 0, .6);
  await say('vegeta', 'Freeza. Você sempre fala demais.', 'smug');
  await say('freezaF', 'Vegeta. O macaquinho de estimação veio morrer junto?', 'smug');
  await say('vegeta', '(Para Goku.) Kakarotto. E você... o da cicatriz. Hoje, e só hoje, lutamos do mesmo lado.', 'determined');
  await say('yamcha', 'Você lembra de mim!', 'happy');
  await say('vegeta', 'Você cortou a minha cauda. Eu lembro de você todo santo dia.', 'angry');
  await say('yamcha', 'Fico lisonjeado. Eu acho.', 'sweat');
  heal();
  let lastStand = false;
  await fight({
    enemies: [foe('freezaF', freezaPct(1), chHP(3.2), { name: 'Freeza (forma final, 1%)', boss: 1, holdBack: .3, fixedActions: 2, xp: 3000 })],
    allies: [ally('goku', PLV.goku_namek_max, 640, { kaioken: 10, minHp: 1 }), ally('vegeta', PLV.vegeta_zenkai, 560, { spec: 'vegetaN', minHp: 1 })], bg: 'namek', noFlee: 1, music: 'boss', intro: 'A batalha final! Freeza a 1%: um milhão e duzentos mil.',
    hint: 'Com o KAIOKEN x3 você chega perto do Freeza a 1%. Quando o Ki acabar, DEFENDA. A sua carta mais forte vai aparecer quando for a hora.',
    hpEvents: [
      { unit: 'freezaF', below: .65, key: 'dende', fn: async (b) => {
        await b.say('dende', 'Eu posso curar vocês! É o meu poder!', 'determined');
        for (const a of b.allies) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .5);
        Sfx.play('heal'); b.flashA = .6;
        await b.say('freezaF', 'Um pirralho curandeiro? Que irritante.', 'angry');
      } },
      { unit: 'freezaF', below: .4, key: 'gohan', fn: async (b, u) => {
        await b.say('freezaF', 'Chega. Cinco por cento. E se não consigo matar vocês... vou matar o que vocês amam. O garoto.', 'angry');
        u.buffs.power = { mul: 5, turns: 99 }; u.name = 'Freeza (forma final, 5%)'; u.aiFocus = 'strongest';
        await b.say('yamcha', '(O dedo dele está apontado pro Gohan. Longe demais. Ninguém chega a tempo.)', 'shock', { thought: true });
        await b.say('yamcha', '(Ninguém... exceto...)', 'determined', { thought: true });
        b.player.hp = Math.max(1, Math.round(b.player.hp * .35));
        b.flashA = 1; Sfx.play('boom');
        await b.say('gohan', 'YAMCHA!', 'cry');
        await b.say('yamcha', 'Eu... cheguei... na hora... Gohan...', 'hurt');
        await b.say('piccolo', 'Bandido...!', 'shock');
        await b.say('yamcha', 'Tô vivo. Tô bem. Tô ótimo. Isso dói muito.', 'hurt');
        if (!S.player.techs.includes('fullmoon')) { await b.say('yamcha', 'Mas agora... eu tô com raiva. E o Piccolo me ensinou o que fazer com raiva.', 'angry'); learnTech('fullmoon'); }
        b.player.buffs.power = { mul: 1.6, turns: 99 };
        b.player.minHp = 1; // a raiva o mantém de pé até o golpe final
        b.player.ki = b.player.maxKi;
        b.forceFull = 1;
      } },
      { unit: 'freezaF', below: .08, key: 'end', fn: async (b) => { b.end('win'); } },
    ],
    forceHand: (b) => b.forceFull ? [{ type: 'tec', tech: 'fullmoon', star: 7, id: Math.random() }, ...b.hand.filter(c => c.tech !== 'fullmoon').slice(0, 4)] : null,
    onPlayerTech: async (b, t) => { if (t === 'fullmoon' && b.forceFull) b.end('win'); },
  });
  await stage('namek', [
    { id: 'freezaF', key: 'freeza', x: 760, face: -1, pose: 'kneel' }, { id: 'yamchaP', key: 'yamcha', x: 560, face: 1, pose: 'claw' },
    { id: 'goku', x: 420, face: 1, pose: 'stand' }, { id: 'vegetaN', key: 'vegeta', x: 340, face: 1, pose: 'cross' }, { id: 'piccolo', x: 260, face: 1, pose: 'stand' }, { id: 'gohan', x: 180, face: 1, pose: 'stand' },
  ], { music: 'title' });
  await say('freezaF', 'Derrotado... por... quem é você?', 'hurt');
  await say('yamcha', 'Yamcha. Guarda esse nome.', 'determined');
  await say('freezaF', '...Yamcha? Nunca ouvi falar.', 'hurt');
  await say('yamcha', 'Ninguém nunca ouviu. Mas agora você vai lembrar.', 'smug');
  await say('goku', 'Freeza. Acabou. Vai embora e nunca mais volta.', 'normal');
  await say('vegeta', 'Kakarotto, seu idiota! Você vai deixar ele viver?!', 'angry');
  await say('freezaF', 'Misericórdia... de um macaco...? EU NÃO PRECISO DA SUA MISERICÓRDIA!', 'angry', { shake: 8 });
  pose('freeza', 'finger');
  await say('yamcha', 'Eu sabia.', 'smug');
  pose('yamcha', 'point');
  const o = fx({ kind: 'orb', x: 200, y: 120, r: 14, col: '#a8ecff', trail: 1 }); Sfx.play('ki');
  await say('yamcha', 'A Sokidan que eu soltei no começo da luta. Ela estava esperando. Ela sempre volta.', 'smug');
  await tween(o, { x: 780, y: 320 }, .35, 'in'); Cut.stage.removeFx(o);
  Cut.stage.flashScreen('#fff', 1.2); Sfx.play('boom'); shake(16, 1.2); fx({ kind: 'explosion', x: 780, y: 320, r: 240, dur: 1.4 });
  A('freeza').visible = false;
  await wait(1.4);
  await say(null, 'Freeza, o imperador do universo, foi derrotado por um ex-bandido do deserto. Ninguém do lado de Yamcha morreu.', 'normal');
  await say('vegeta', 'Hmph. Um terráqueo... deu o golpe final no Freeza. O universo enlouqueceu.', 'smug');
  await say('piccolo', 'Bom trabalho, bandido.', 'normal');
  await say('yamcha', 'Você disse "bom trabalho"! Todo mundo ouviu? O PICCOLO DISSE BOM TRABALHO!', 'happy');
  await say('piccolo', 'Retiro o que eu disse.', 'smug');
  return 'r3_wish';
};

CH.r3_wish = async () => {
  await stage('namek_dark', [{ id: 'dende', x: 330, face: 1 }, { id: 'yamchaP', key: 'yamcha', x: 230, face: 1 }, { id: 'goku', x: 150, face: 1 }, { id: 'piccolo', x: 70, face: 1 }], { music: 'calm' });
  fx({ kind: 'custom', layer: 0, draw: (c, f, k, st) => drawDragon(c, 700, 260, .9, st.t, '#3fae4a', 'porunga') });
  Sfx.play('dragon');
  await say(null, 'PORUNGA: Digam seus desejos. Eu concederei três.', 'normal', { name: 'Porunga', big: true });
  await say('dende', 'Primeiro: tragam de volta todos os namekuseijins mortos pelos homens de Freeza!', 'determined');
  await say(null, 'PORUNGA: Concedido.', 'normal', { name: 'Porunga' });
  await say('dende', 'Segundo: levem todos os namekuseijins para um planeta novo, em paz!', 'determined');
  await say(null, 'PORUNGA: Concedido.', 'normal', { name: 'Porunga' });
  await say('dende', 'O terceiro... o Grande Patriarca disse que o terceiro é de vocês. Do guerreiro que deu o golpe final.', 'happy');
  await say('yamcha', 'Meu? Um desejo... meu?', 'shock');
  let pickW = -1;
  while (pickW < 0) {
    const c = await ask('yamcha', '(Um desejo. Qualquer coisa.)', ['"Que o Goku nunca pegue nenhuma doença."', '"Que eu nunca mais chegue atrasado."', '"Um cabelo bonito pro Yamcha."']);
    if (c === 1) {
      await say(null, 'PORUNGA: Esse desejo está além do meu poder. O tempo não obedece a dragões.', 'normal', { name: 'Porunga' });
      await say('yamcha', 'Nem a dragões? Tá. Tá bom. Faz sentido.', 'sweat');
      await say('piccolo', 'Você nem precisa mais desse, bandido.', 'normal');
      continue;
    }
    pickW = c;
  }
  S.flags.wish = pickW;
  if (pickW === 0) {
    await say('goku', 'Doença? Eu? Mas eu nunca fico doente!', 'shock');
    await say('yamcha', 'Eu sei. Mas... eu tive um sonho, uma vez. Um sonho ruim. Você numa cama, com o coração parando.', 'sad');
    await say('yamcha', 'É bobagem. Mas eu não quero chegar atrasado pra isso também.', 'normal');
    await say(null, 'PORUNGA: Desejo... estranho. Mas concedido.', 'normal', { name: 'Porunga' });
    await say('goku', 'Valeu, Yamcha! Agora eu posso comer qualquer coisa que achar no chão!', 'happy');
    await say('piccolo', 'Ele vai mesmo fazer isso.', 'sweat');
  } else {
    await say(null, 'PORUNGA: ...', 'normal', { name: 'Porunga' });
    await say(null, 'PORUNGA: Concedido.', 'normal', { name: 'Porunga' });
    flash('#fff', 1); Sfx.play('ding');
    A('yamcha').spec = variant('yamchaP', { hair: 'long' });
    S.look = 'yamchaPL';
    await say('yamcha', 'O CABELO DO DESERTO VOLTOU! LONGO! LINDO!', 'happy');
    await say('goku', 'Hahahaha! Você gastou um desejo nisso?!', 'happy');
    await say('piccolo', 'Eu treinei esse idiota por um ano inteiro.', 'sweat');
  }
  return 'r3_ending';
};

CH.r3_ending = async () => {
  await narr('Semanas depois, na Terra.');
  await stage('city', [{ id: S.look === 'yamchaPL' ? 'yamchaPL' : 'yamchaP', key: 'yamcha', x: 220, face: 1 }, { id: 'bulma', x: 120, face: 1 }, { id: 'puar', x: 320, face: 1, scale: 1.2 }], { music: 'ending' });
  await say('bulma', 'A Capital do Oeste fez uma estátua pra comemorar os heróis de Namek! Você vai amar, Yamcha. Sua estátua é a do meio!', 'happy');
  await say('yamcha', 'A do meio?! Eu sou o herói principal?!', 'happy');
  await say('puar', 'Bom... é que o escultor só tinha uma foto sua. O Kuririn deu.', 'sweat');
  await say('yamcha', 'Uma foto minha? Qual foto?', 'normal');
  const st = Cut.stage;
  fx({ kind: 'custom', layer: 0, draw: (c) => {
    c.fillStyle = '#9aa0aa'; c.fillRect(520, 300, 300, 130); c.strokeStyle = OUT; c.lineWidth = 3; c.strokeRect(520, 300, 300, 130);
    drawFighter(c, variant('yamcha', { artFilter: 'grayscale(1) brightness(1.2) contrast(.9)', skin: '#c8ccd4', top: '#b0b4bc', top2: '#a0a4ac', pants: '#b0b4bc', belt: '#a0a4ac', wrist: '#a0a4ac', boots: '#a0a4ac', hairCol: '#8a8e96' }), poseRad(POSES.yamchaPose), 670, 300, 1.4, 1, {});
    c.fillStyle = '#3a3e46'; c.font = `22px ${FONT_D}`; c.textAlign = 'center'; c.fillText('YAMCHA, HERÓI DE NAMEK', 670, 410);
  } });
  await wait(1);
  await say(null, '(No centro da praça, em mármore polido, está Yamcha: caído de lado, encolhido, no fundo de uma cratera. Numa pose eternamente familiar.)', 'normal');
  await say('yamcha', '...', 'shock');
  await say('yamcha', 'É a foto do dia em que o Piccolo me nocauteou. No PRIMEIRO dia.', 'shock');
  await say('bulma', 'Hahahahahaha!', 'happy');
  await say('yamcha', 'EU DERROTEI O FREEZA!', 'angry', { shake: 10 });
  await say('puar', 'A placa diz isso! Olha: "Herói de Namek".', 'happy');
  await say('yamcha', 'Mas a pose, Puar! A POSE!', 'cry');
  await say('bulma', 'Ei. Yamcha. Olha pra lá.', 'normal');
  await say(null, '(Uma fila de crianças tira foto na frente da estátua, imitando a pose. Rindo. Felizes.)', 'normal');
  await say('bulma', 'Eles sabem quem você é. Isso é o que importa, né?', 'normal');
  await say('yamcha', '...É. Acho que é.', 'happy');
  await say('yamcha', 'Mas eu vou pedir pro Kuririn uma foto melhor.', 'determined');
  markEnding('r3');
  return 'credits';
};
