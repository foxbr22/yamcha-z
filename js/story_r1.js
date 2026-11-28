'use strict';
// =====================================================================
//  ROTA 1 — O Caminho do Templo
// =====================================================================

CH.r1_start = async () => {
  S.route = 'r1'; S.routeName = 'Rota do Templo';
  await chapterTitle('CAPÍTULO 1', 'O Templo de Kami-Sama', 1);
  await stage('lookout', [
    { id: 'yamcha', x: 200, face: 1 }, { id: 'kuririn', x: 330, face: 1, pose: 'stand' },
    { id: 'kami', x: 640, face: -1, prop: 'staff' }, { id: 'popo', x: 760, face: -1 },
  ], { music: 'calm' });
  await say('kami', 'Então você também veio. Yamcha, o antigo bandido do deserto.', 'normal');
  await say('yamcha', 'O senhor me conhece?', 'shock');
  await say('kami', 'Eu sou o deus da Terra. Eu conheço todos. Inclusive aquela vez em que você ficou preso na porta do banheiro do torneio.', 'normal');
  await say('yamcha', 'Isso... não precisava ser lembrado por um deus.', 'sweat');
  await say('kami', 'Em um ano, os Saiyajins chegarão. O que você viu do Raditz foi só o começo. Vocês terão que ir muito além dos seus limites.', 'determined');
  await say('popo', 'Antes de começar, Mr. Popo quer ver o que você sabe fazer.', 'normal');
  await say('kuririn', 'Ih. Boa sorte, Yamcha. Ele parece um tiozinho simpático, mas...', 'sweat');
  await say('yamcha', 'Relaxa. É só um senhor de turbante. O que pode dar errado?', 'happy');
  setPower(320);
  heal();
  await fight({
    enemies: [foe('popo', 1000, 600, { name: 'Mr. Popo', boss: 1, holdBack: .1, fixedActions: 1 })], bg: 'lookout', surviveTurns: 3, noFlee: 1,
    intro: 'Mr. Popo quer testar você (e está se segurando)! Aguente 3 turnos.',
    onTurn: async (b, t) => {
      if (t === 2) await b.say('popo', 'Mr. Popo ainda não começou a suar.', 'normal');
      if (t === 3) await b.say('popo', 'Mr. Popo também não vai começar.', 'normal');
    },
    hint: 'Você não precisa vencer: só aguentar 3 turnos. Use DEFENDER se a vida ficar baixa.',
  });
  await stage('lookout', [{ id: 'yamcha', x: 260, face: 1, pose: 'kneel' }, { id: 'popo', x: 620, face: -1 }, { id: 'kami', x: 760, face: -1, prop: 'staff' }], { music: 'calm' });
  await say('popo', 'Você é lento, desajeitado e grita o nome dos golpes antes de dar o golpe.', 'normal');
  await say('yamcha', 'É... é a tradição!', 'sweat');
  await say('popo', 'Mas não fugiu. Mr. Popo gostou disso.', 'happy');
  await say('kami', 'Treine com os outros. Cada um aqui pode te ensinar algo. Inclusive o Mr. Popo e a vassoura dele.', 'normal');
  return 'r1_lookout';
};

// ---------------------------------------------------------------- treinos no templo
const R1_TRAIN = ['popo', 'tenshinhan', 'kuririn', 'chaozu', 'kami'];
function r1Done() { return R1_TRAIN.filter(k => S.flags['r1t_' + k]).length; }
function r1Obj() { objective(`Complete os treinos do templo (${r1Done()}/5)`); }
function setupR1Lookout() {
  World.enter('lookout', S.map && S.map.id === 'lookout' ? S.map.x : 14, S.map && S.map.id === 'lookout' ? S.map.y : 16);
  World.enc = null;
  World.add({ type: 'palace', x: 14, y: 7, solid: true, sw: 50, sh: 20 });
  for (const p of [[5, 9], [24, 9], [7, 15], [22, 15]]) World.add({ type: 'palm', x: p[0], y: p[1], solid: true, sw: 8, sh: 6 });
  const mark = k => () => !S.flags['r1t_' + k];
  World.npc('kami', 9, 3, () => r1Kami(), { face: 1, label: 'Meditar com Kami-Sama' });
  World.npc('popo', 12, 4, () => r1Popo(), { face: -1, label: 'Falar com Mr. Popo' });
  World.npc('kuririn', 20, 12, () => r1Spar('kuririn'), { face: 1, pose: 'idle', label: 'Treinar com Kuririn' });
  World.npc('tenshinhan', 23, 11, () => r1Spar('tenshinhan'), { face: -1, pose: 'idle', label: 'Treinar com Tenshinhan' });
  World.npc('chaozu', 22, 14, () => r1Spar('chaozu'), { face: -1, pose: 'hover', alt: 10, label: 'Treinar com Chaozu' });
  World.objs.forEach(o => { if (o.type === 'npc') { const k = o.spec; if (R1_TRAIN.includes(k)) o.mark = mark(k); } });
  r1Obj();
}
CH.r1_lookout = async () => {
  setupR1Lookout();
  if (r1Done() >= 5) return 'r1_night';
  await Story.wait('r1train');
  return 'r1_night';
};
async function r1Finish(k, xp) {
  if (!S.flags['r1t_' + k]) {
    S.flags['r1t_' + k] = 1;
    setPower((S.player.floor || 320) * 1.16);
    UI.toast('Treino concluído! O poder de Yamcha aumentou.', { col: PAL.hi });
    await gainXP(xp || 40);
  }
  r1Obj();
  if (r1Done() >= 5) { Story.emit('r1train'); return true; }
  return false;
}
async function r1Popo() {
  await stage('lookout', [{ id: 'yamcha', x: 260, face: 1 }, { id: 'popo', x: 600, face: -1 }], { music: 'fun' });
  if (S.flags.r1t_popo) {
    const i = await ask('popo', 'Mr. Popo pode lutar mais um pouco com você. Se você quiser sofrer.', ['Treino livre com Mr. Popo', 'Não, obrigado']);
    if (i === 0) { heal(); const r = await startBattle({ enemies: [foe('popo', plOf(S.player) * .8, 260, { name: 'Mr. Popo (contido)', xp: 30 })], bg: 'lookout' }); heal(); }
    return backToWorld();
  }
  await say('popo', 'Seu treino com Mr. Popo é este.', 'normal');
  Sfx.play('ding');
  await say(null, '(Mr. Popo entrega uma vassoura a Yamcha.)', 'normal');
  await say('yamcha', '...Uma vassoura.', 'sweat');
  await say('popo', 'O templo inteiro. Antes do pôr do sol. Sem deixar uma folha.', 'normal');
  await say('yamcha', 'O templo inteiro?! Isso aqui é do tamanho de um estádio!', 'shock');
  const c = await ask('yamcha', '(Como varrer um templo flutuante inteiro antes do pôr do sol...?)', ['Varrer na velocidade máxima', 'Varrer com calma, sentindo cada folha', 'Pedir ajuda pro Chaozu']);
  if (c === 0) {
    pose('yamcha', 'dash'); A('yamcha').ghostEvery = .04;
    await move('yamcha', { x: 900 }, .4); await move('yamcha', { x: 60 }, .4); await move('yamcha', { x: 260 }, .3);
    A('yamcha').ghostEvery = 0; pose('yamcha', 'stand');
    await say('popo', 'Rápido. Mas você varreu as folhas para fora da borda. Elas caíram na cabeça de alguém lá embaixo.', 'normal');
    await say('yamcha', 'Opa.', 'sweat');
    S.player.spd *= 1.08;
  } else if (c === 1) {
    pose('yamcha', 'kneel', 4);
    await say('yamcha', 'Uma folha... duas folhas... (isso é ridículo)... três folhas...', 'normal');
    await wait(.6);
    await say('popo', 'Você percebeu? Você sentiu o vento antes de cada folha cair. Isso é sentir o Ki do mundo.', 'happy');
    await say('yamcha', 'Eu achei que era só uma vassoura...', 'shock');
    await say('popo', 'Era só uma vassoura. Mas você não é só um homem varrendo.', 'normal');
    S.player.tec *= 1.08;
  } else {
    await say('yamcha', 'CHAOZU! Ô Chaozu! Me ajuda com a telecinese?', 'happy');
    await say('popo', 'O Chaozu está treinando. E Mr. Popo está vendo.', 'normal');
    await say('yamcha', 'Eu estava brincando! Hahaha... Cadê a vassoura?', 'sweat');
    await say('popo', 'Agora você vai varrer duas vezes.', 'normal');
    S.player.str *= 1.08;
  }
  await r1Finish('popo', 35);
  await backToWorld();
}
async function r1Spar(k) {
  const data = {
    kuririn: { pl: .92, hp: 1.3, lines: [
      ['kuririn', 'Bora, Yamcha! Igual nos velhos tempos com o Mestre Kame!', 'happy'],
      ['yamcha', 'Nos velhos tempos você apanhava de mim.', 'smug'],
      ['kuririn', 'Nos velhos tempos eu tinha nariz. Ah, não, espera.', 'sweat'],
    ], after: [
      ['kuririn', 'Você melhorou mesmo, hein? Quase fiquei com medo.', 'happy'],
      ['yamcha', 'Quase?', 'sweat'],
      ['kuririn', 'Uns quarenta por cento de medo. É bastante pra mim!', 'happy'],
    ] },
    tenshinhan: { pl: 1.0, hp: 1.5, lines: [
      ['tenshinhan', 'Não vou pegar leve. Se os Saiyajins forem como o Raditz, gentileza é um luxo.', 'determined'],
      ['yamcha', 'Eu não pedi gentileza. Só pedi pra não acertar o rosto. É meu ganha-pão.', 'sweat'],
      ['tenshinhan', 'Seu ganha-pão é o quê, exatamente?', 'normal'],
      ['yamcha', '...Ainda estou descobrindo.', 'sad'],
    ], after: [
      ['tenshinhan', 'Hmph. Você ainda hesita antes de cada golpe. Mas hesita menos.', 'normal'],
      ['yamcha', 'Isso é um elogio?', 'happy'],
      ['tenshinhan', 'É uma observação.', 'smug'],
    ] },
    chaozu: { pl: .82, hp: 1.15, lines: [
      ['chaozu', 'Yamcha, posso usar a telecinese em você?', 'happy'],
      ['yamcha', 'Pode, mas só um pouquinho, tá?', 'normal'],
      ['chaozu', 'Tá bom.', 'happy'],
    ], after: [
      ['chaozu', 'Desculpa ter te deixado de cabeça para baixo por duas horas.', 'sad'],
      ['yamcha', 'Tudo bem. Agora eu entendo o mundo de um jeito diferente.', 'sweat'],
    ] },
  }[k];
  await stage('lookout', [{ id: 'yamcha', x: 260, face: 1, pose: 'idle' }, { id: k, x: 640, face: -1, pose: 'idle', alt: k === 'chaozu' ? 20 : 0 }], { music: 'calm' });
  if (S.flags['r1t_' + k]) {
    const i = await ask(k, pick(['Mais uma rodada?', 'Tá a fim de treinar de novo?', 'Vamos de novo?']), ['Treinar de novo', 'Agora não']);
    if (i === 0) { heal(); await startBattle({ enemies: [foe(k, plOf(S.player) * .9, chHP(data.hp), { xp: 25 })], bg: 'lookout' }); heal(); }
    return backToWorld();
  }
  for (const l of data.lines) await say(l[0], l[1], l[2]);
  heal();
  const rs = await fight({ enemies: [foe(k, (S.player.floor || 320) * data.pl, chHP(data.hp), { xp: 40 })], bg: 'lookout', noFlee: 1, canLeave: 1 });
  if (rs === 'leave') return backToWorld();
  await stage('lookout', [{ id: 'yamcha', x: 260, face: 1, pose: 'stand' }, { id: k, x: 640, face: -1, pose: 'stand', alt: k === 'chaozu' ? 20 : 0 }], { music: 'calm', noFade: true });
  for (const l of data.after) await say(l[0], l[1], l[2]);
  await r1Finish(k, 45);
  await backToWorld();
}
async function r1Kami() {
  await stage('lookout_night', [{ id: 'yamcha', x: 300, face: 1, pose: 'sit' }, { id: 'kami', x: 620, face: -1, prop: 'staff' }], { music: 'calm' });
  if (S.flags.r1t_kami) { await say('kami', pick(['O Ki não grita, Yamcha. Ele escuta.', 'Um guerreiro de verdade luta pelo que vem depois da luta.', 'Medo não é vergonha. Fugir dele é que pesa.']), 'normal'); return backToWorld(); }
  await say('kami', 'Sente-se. Respire. Responda com sinceridade. O Ki não aceita mentiras.', 'normal');
  let score = 0;
  let c = await ask('kami', 'Qual é a maior força de um guerreiro?', ['"O poder de luta."', '"Saber quando não lutar."', '"Um cabelo bonito."']);
  if (c === 0) await say('kami', 'O poder de luta é só um número. Os Saiyajins vão chegar com números muito maiores que os seus.', 'normal');
  else if (c === 1) { score++; await say('kami', 'Bom. Muito bom. Quem só sabe lutar morre na primeira luta que não pode vencer.', 'happy'); }
  else { await say('kami', '...', 'normal'); await say('yamcha', 'Era uma piada.', 'sweat'); await say('kami', 'Eu sou um deus. Eu entendi. Só não achei graça.', 'normal'); }
  c = await ask('kami', 'Você chegou atrasado quando o Goku morreu. O que você sente quando pensa nisso?', ['"Culpa."', '"Raiva de mim mesmo."', '"Fome. Eu sempre sinto fome."']);
  if (c === 0) { score++; await say('kami', 'A culpa é um peso. Carregue-a por um tempo, ela te deixa forte. Carregue-a pra sempre, ela te esmaga.', 'normal'); }
  else if (c === 1) { score++; await say('kami', 'A raiva queima rápido. Use-a como fogo de partida. Nunca como combustível.', 'normal'); }
  else { await say('kami', 'Mr. Popo! Traga arroz para o rapaz. A meditação vai durar a noite toda.', 'normal'); }
  c = await ask('kami', 'Feche os olhos. O que você vê?', ['"O Goku."', '"Os Saiyajins."', '"Nada... e isso me assusta."']);
  if (c === 2) { score += 2; await say('kami', 'O nada assusta porque é lá que estão todas as possibilidades. Você não está vazio, Yamcha. Você está esperando.', 'happy'); }
  else if (c === 0) { score++; await say('kami', 'Enquanto você vir o Goku, vai lutar à sombra dele. Um dia, você vai precisar ver a si mesmo.', 'normal'); }
  else await say('kami', 'Você vê o inimigo antes de ver a si mesmo. Vamos trabalhar nisso.', 'normal');
  S.player.tec *= 1 + .04 * score;
  if (!S.player.techs.includes('sokidan')) { await say('kami', 'Aquela técnica que você usou no torneio contra mim, a esfera teleguiada. Desenvolva-a. Ela combina com você: não desiste do alvo.', 'normal'); learnTech('sokidan'); }
  await say('yamcha', 'Kami-Sama... no torneio, era o senhor dentro daquele corpo, né? Desculpa ter tentado te acertar com a Sokidan.', 'sweat');
  await say('kami', 'Você me acertou, Yamcha. Nas costas. Ninguém mais lembra disso. Eu lembro.', 'smug');
  await r1Finish('kami', 50);
  await backToWorld();
}

// ---------------------------------------------------------------- noite e passagem do tempo
CH.r1_night = async () => {
  await stage('lookout_night', [{ id: 'yamcha', x: 330, face: 1, pose: 'sit' }, { id: 'tenshinhan', x: 600, face: -1, pose: 'cross' }], { music: 'sad' });
  await say('tenshinhan', 'Você não dorme?', 'normal');
  await say('yamcha', 'Toda vez que fecho os olhos, chego atrasado de novo. Ou sonho com um bicho verde me abraçando. Sinceramente não sei qual é pior.', 'sad');
  await say('tenshinhan', 'Eu também cheguei atrasado. Todos nós chegamos. Só o Piccolo chegou na hora, e olha o que ele fez.', 'normal');
  const c = await ask('yamcha', 'A diferença é que vocês não iam fazer falta. Eu ia... sei lá. Eu nem sei se ia fazer diferença.', ['"Você acha que eu ia fazer diferença?"', '"Às vezes eu acho que eu só atrapalho."']);
  if (c === 0) {
    await say('tenshinhan', 'Não.', 'normal');
    await say('yamcha', 'Puxa. Valeu.', 'sweat');
    await say('tenshinhan', 'Naquele dia, não. Mas eu não te perguntei sobre aquele dia.', 'determined');
  } else {
    await say('tenshinhan', 'Atrapalha quem fica parado no caminho. Você está andando. Devagar, mas está.', 'normal');
  }
  addActor('kuririn', { x: 120, face: 1, pose: 'stand' });
  await say('kuririn', 'Ô, vocês dois! Tá rolando conversa profunda sem mim? O Mr. Popo fez sopa!', 'happy');
  await say('tenshinhan', 'A sopa do Mr. Popo...', 'sweat');
  await say('yamcha', 'Tem gosto de vassoura.', 'sweat');
  await say('kuririn', 'É o tempero da casa!', 'happy');
  await narr('Os meses passam. Treino de dia, meditação à noite, sopa com gosto de vassoura sempre.');
  await narr('Yamcha cai. Levanta. Cai de novo. Pela primeira vez em muito tempo, ele não pensa em desistir.');
  setPower(1500); // guia oficial: Yamcha chega com 1.480; o treino com Kami rendeu um pouco mais
  heal();
  return 'r1_year';
};

// ---------------------------------------------------------------- Saiyajins
CH.r1_saiyans = async () => {
  await chapterTitle('CAPÍTULO 2', 'A Chegada dos Saiyajins', 2);
  await stage('battlefield', [
    { id: 'piccolo', x: 420, face: 1, pose: 'cross' }, { id: 'gohan', x: 340, face: 1, pose: 'idle' }, { id: 'kuririn', x: 260, face: 1, pose: 'idle' },
    { id: 'nappa', x: 760, face: -1, pose: 'stand' }, { id: 'vegeta', x: 680, face: -1, pose: 'cross' },
    { id: 'yamcha', key: 'yamcha', x: -80, alt: 140, face: 1, pose: 'fly' }, { id: 'tenshinhan', x: -120, alt: 160, face: 1, pose: 'fly' }, { id: 'chaozu', x: -160, alt: 170, face: 1, pose: 'fly' },
  ], { music: 'tension' });
  Cut.stage.groundFx.push({ kind: 'crater', x: 760, y: GROUND_Y + 14, r: 90 }, { kind: 'crater', x: 680, y: GROUND_Y + 14, r: 80 });
  await say('nappa', 'Vegeta, esse planeta tem uma porção de baratinhas. Posso esmagar elas?', 'happy');
  await say('vegeta', 'Espere, Nappa. Mais Kis estão vindo.', 'smug');
  await Promise.all([flyIn('yamcha', 180, 0, 1), flyIn('tenshinhan', 120, 0, 1.1), flyIn('chaozu', 70, 20, 1.2)]);
  await say(null, 'Pela primeira vez na vida, Yamcha chegou na hora.', 'normal', { thought: true });
  pose('yamcha', 'victory');
  await say('yamcha', 'Cheguei! E NA HORA! Alguém anota isso!', 'happy');
  await say('kuririn', 'Anotado, Yamcha. Agora presta atenção, por favor.', 'sweat');
  pose('yamcha', 'idle');
  await say('vegeta', `(Ele aperta o scouter.) ${fmt(PLV.kuririn_saiyan)}... ${fmt(PLV.tenshinhan_saiyan)}... o de cicatriz, ${plK()}. Lixo. Todos lixo.`, 'smug');
  await say('nappa', 'Ei, aquele com o cabelo de vassoura tem cicatriz na cara! Deve ser durão!', 'happy');
  await say('vegeta', 'Aquele ali tem cara de quem morre primeiro.', 'smug');
  emote('yamcha', 'anger');
  await say('yamcha', 'EI!', 'angry', { shake: 5 });
  await say('vegeta', 'Nappa. Os Saibamen.', 'normal');
  await say('nappa', 'Hehehe. Seis sementinhas. Um pouco de água...', 'happy');
  Sfx.play('charge'); shake(4, 1);
  for (let i = 0; i < 6; i++) addActor('saibaman', { key: 'sb' + i, x: 520 + i * 40, face: -1, pose: 'idle', scale: 1.3 });
  await wait(.6);
  emote('yamcha', '!'); expr('yamcha', 'shock');
  await say('yamcha', 'Esses bichinhos verdes... baixinhos...', 'shock');
  await say('kuririn', 'Você tá branco, Yamcha. O que foi?', 'sweat');
  await say('yamcha', 'É O BICHO DO MEU SONHO!', 'shock', { shake: 8 });
  await say('vegeta', 'Seis contra seis. Um de cada vez. Vamos ver quanto vale esse planeta.', 'smug');
  const c = await ask('yamcha', '(O bicho do pesadelo. Bem ali. Esperando.)', ['"Eu vou primeiro."', '"Alguém mais quer ir primeiro? Não? Tá... eu vou."']);
  if (c === 0) await say('yamcha', 'Eu vou primeiro. Eu tenho contas a acertar com esses bichos. Contas de sonho, mas contas.', 'determined');
  else await say('yamcha', 'Alguém mais...? Ninguém? Que time solidário. Tá. Eu vou.', 'sweat');
  await say('tenshinhan', 'Cuidado. Não subestime.', 'normal');
  await say('yamcha', 'Subestimar? Eu passei um ano sonhando com isso. Eu estimo esses bichos MUITO.', 'determined');
  heal();
  await fight({ enemies: [foe('saibaman', PLV.saibaman, chHP(1.0), { name: 'Saibaman', xp: 120, techs: ['acid'] })], bg: 'battlefield', noFlee: 1, boss: 1, intro: 'Yamcha encara o Saibaman. Um ano de pesadelos se resume a isso.' });
  // o abraço
  await stage('battlefield', [
    { id: 'yamcha', x: 420, face: -1, pose: 'stand' }, { id: 'saibaman', key: 'sb', x: 640, face: -1, pose: 'down', scale: 1.3 },
    { id: 'kuririn', x: 150, face: 1, pose: 'stand' }, { id: 'tenshinhan', x: 90, face: 1, pose: 'cross' },
  ], { music: 'fun', noFade: true });
  pose('yamcha', 'victory');
  await say('yamcha', 'Viram só?! Um ano de pesadelo e ele caiu em três rodadas! Quem é que morre primeiro agora, hein, Vegeta?!', 'happy');
  Music.play('tension');
  pose('sb', 'idle', 6); A('sb').alt = 0;
  await wait(.4);
  emote('kuririn', '!');
  await say('kuririn', 'YAMCHA! ATRÁS DE VOCÊ!', 'shock', { shake: 6 });
  A('sb').setPose('dash'); await move('sb', { x: 450, alt: 30 }, .25, 'in');
  A('sb').setPose('claw'); A('yamcha').setPose('hit', 30);
  const c2 = await ask('yamcha', '(Ele grudou nas minhas costas. Igualzinho ao sonho. Ele está brilhando...)', ['Elevar o Ki ao máximo!', 'Fazer a pose de vitória mesmo assim']);
  if (c2 === 1) {
    pose('yamcha', 'victory');
    await say('yamcha', 'Se for pra morrer, que seja com estilo!', 'happy');
    await say('kuririn', 'ISSO NÃO É HORA DE POSE!', 'shock');
  } else {
    pose('yamcha', 'powerup'); aura('yamcha'); Sfx.play('aura');
    await say('yamcha', 'Dessa vez não! DESSA VEZ NÃO, BICHO DO DEMÔNIO!', 'angry', { shake: 8 });
  }
  Cut.stage.flashScreen('#ffffff', 1.2); Sfx.play('boom'); shake(18, 1);
  fx({ kind: 'explosion', x: 440, y: 360, r: 200, dur: 1.4 });
  A('sb').visible = false;
  await wait(1.2);
  A('yamcha').aura = null; A('yamcha').setPose('yamchaPose', 0); A('yamcha').x = 440;
  Cut.stage.groundFx.push({ kind: 'crater', x: 440, y: GROUND_Y + 6, r: 110 });
  Music.play('sad');
  await wait(1.2);
  await say('kuririn', 'Y-Yamcha...?', 'cry');
  await wait(.8);
  await say(null, '(No fundo da cratera, Yamcha está caído de lado, encolhido. Numa pose estranhamente familiar.)', 'normal');
  await say('yamcha', '...não...', 'hurt');
  emote('kuririn', '!');
  await say('kuririn', 'ELE TÁ VIVO! O YAMCHA TÁ VIVO!', 'happy', { shake: 5 });
  await say('yamcha', '...não... tirem... foto...', 'hurt');
  await say('tenshinhan', 'Ele elevou o Ki no último segundo. Sobreviveu por um fio.', 'shock');
  if (c2 === 1) await say('tenshinhan', 'E fez uma pose antes. Inacreditável.', 'sweat');
  await say('vegeta', 'Hmph. Sobreviveu a um Saibaman. Que façanha impressionante para um verme.', 'smug');
  S.player.hp = 1;
  return 'r1_nappa';
};

CH.r1_nappa = async () => {
  await stage('battlefield', [
    { id: 'yamcha', x: 160, face: 1, pose: 'yamchaPose' }, { id: 'kuririn', x: 300, face: 1, pose: 'idle' }, { id: 'gohan', x: 360, face: 1, pose: 'idle' },
    { id: 'piccolo', x: 430, face: 1, pose: 'idle' }, { id: 'tenshinhan', x: 240, face: 1, pose: 'idle' }, { id: 'chaozu', x: 200, face: 1, pose: 'hover', alt: 20 },
    { id: 'nappa', x: 740, face: -1, pose: 'stand' }, { id: 'vegeta', x: 860, face: -1, pose: 'cross' },
  ], { music: 'tension' });
  Cut.stage.groundFx.push({ kind: 'crater', x: 160, y: GROUND_Y + 6, r: 110 });
  await say(null, 'Do fundo da cratera, Yamcha não consegue mexer nem os dedos. Ele só consegue assistir.', 'normal', { thought: true });
  await say('kuririn', 'Seus monstros! TOMEM ISSO!', 'angry');
  flash('#fff4b0', .8); Sfx.play('boom'); shake(10, .8);
  await say(null, 'O Kuririn, furioso, varre os Saibamen restantes com uma chuva de energia.', 'normal');
  await say('nappa', 'Hahaha! Agora é minha vez de brincar!', 'happy');
  Music.play('boss');
  pose('nappa', 'powerup'); aura('nappa'); Sfx.play('aura');
  await wait(.6);
  await say(null, 'O que vem a seguir é rápido demais e cruel demais.', 'normal');
  A('chaozu').setPose('dash'); await move('chaozu', { x: 720, alt: 60 }, .6);
  await say('chaozu', 'Tenshinhan... adeus. Desculpa por não conseguir ajudar.', 'cry');
  flash('#fff', 1); Sfx.play('boom'); shake(12, .8); A('chaozu').visible = false;
  await wait(.8);
  await say('nappa', 'Hm? Cócegas.', 'smug');
  await say('tenshinhan', 'CHAOZU!!!', 'cry', { shake: 8 });
  pose('tenshinhan', 'triangle'); aura('tenshinhan', '#fff1a0');
  await say('tenshinhan', 'KIKOHO! KIKOHO! KIKOHO!', 'angry', { shake: 10 });
  for (let i = 0; i < 3; i++) { await beamFx('tenshinhan', 740, 340, '#ffef7a', 40, .25); Sfx.play('boom'); shake(8, .4); }
  A('tenshinhan').aura = null; pose('tenshinhan', 'down', 6);
  await say('nappa', 'Ufa. Essa doeu um pouquinho. Mas só um pouquinho.', 'smug');
  await say(null, 'Tenshinhan deu tudo o que tinha. Não foi o bastante.', 'normal');
  pose('nappa', 'powerup');
  await say('nappa', 'Agora o moleque!', 'happy');
  pose('nappa', 'fire1');
  const piccolo = A('piccolo');
  await move('piccolo', { x: 380 }, .15);
  await beamFx('nappa', 420, 330, '#ffd04a', 50, .25);
  Sfx.play('boom'); flash('#fff', .8);
  pose('piccolo', 'kneel', 6);
  await say('piccolo', 'Gohan... foge...', 'hurt');
  await say('gohan', 'SENHOR PICCOLO!', 'cry');
  await say('piccolo', 'Esse tempo com você... foi a primeira vez... que alguém falou comigo... sem medo...', 'sad');
  pose('piccolo', 'down', 4);
  await wait(1);
  await say('gohan', 'Não... NÃO!', 'cry');
  await think('Eu cheguei na hora. Eu cheguei NA HORA. E mesmo assim... eu estou aqui deitado, olhando.', 'cry');
  await think('Chegar não basta. Eu nunca pensei no que vinha depois de chegar.', 'sad');
  await say('vegeta', 'O namekuseijin morreu. As Esferas do Dragão deste planeta morreram com ele. Que desperdício.', 'angry');
  await say('vegeta', 'Nappa, termine com isso.', 'normal');
  Music.stop();
  await wait(.5);
  addActor('goku', { key: 'goku', x: -60, alt: 120, face: 1, pose: 'fly' });
  Sfx.play('whoosh');
  await flyIn('goku', 520, 0, .5);
  Music.play('title');
  pose('goku', 'idle');
  await say('goku', 'Desculpem a demora, pessoal.', 'determined');
  await say('kuririn', 'GOKU!', 'happy');
  await think('Hehe... ele também chegou atrasado. Bem-vindo ao clube, Goku.', 'hurt');
  await say('goku', '(Ele olha em volta, em silêncio.) O Chaozu... o Tenshinhan... o Piccolo... o Yamcha...', 'sad');
  await say('goku', 'Vocês mataram o Chaozu, o Tenshinhan, o Piccolo e o Yamcha... Eu não vou perdoar vocês!', 'angry', { shake: 8 });
  await say('yamcha', '...Eu tô vivo, Goku.', 'hurt');
  emote('goku', '!');
  await say('goku', 'O quê? Que estranho! Tem certeza?', 'shock');
  await say('yamcha', 'Tenho. Quase certeza. Isso aqui é só uma pose de descanso.', 'hurt');
  await say('goku', 'Hehe! Que bom! Então fica aí deitadinho. Eu resolvo.', 'happy');
  pose('goku', 'powerup'); aura('goku'); Sfx.play('aura'); shake(6, .8);
  await say('vegeta', '(Ele olha o scouter.) Mais de... OITO MIL?!', 'shock');
  await say('nappa', 'Isso é mentira! O scouter quebrou!', 'angry');
  A('goku').ghostEvery = .03; await move('goku', { x: 700 }, .15); pose('goku', 'punch', 30); Sfx.play('heavy'); shake(14, .6);
  fx({ kind: 'impact', x: 730, y: 320, r: 60, dur: .3 }); pose('nappa', 'hitBig', 30); await move('nappa', { x: 820 }, .2);
  A('goku').ghostEvery = 0; pose('nappa', 'kneel', 6);
  await say(null, 'Em segundos, Goku quebra as costas de Nappa. Vegeta não aceita um derrotado.', 'normal');
  pose('vegeta', 'fire1'); await beamFx('vegeta', 820, 330, '#c07aff', 40, .25); Sfx.play('boom'); flash('#fff', .7);
  A('nappa').visible = false;
  await say('vegeta', 'Um Saiyajin que não consegue se mexer não serve pra nada.', 'smug');
  await say('goku', 'Seu próprio parceiro...', 'angry');
  await say('vegeta', 'Kakarotto. Vamos lutar em um lugar onde ninguém vai nos atrapalhar.', 'smug');
  return 'r1_oozaru';
};

CH.r1_oozaru = async () => {
  await narr('Goku e Vegeta se afastam. A luta entre os dois Saiyajins sacode a terra por quilômetros.');
  await narr('Goku usa o Kaioken, uma técnica que multiplica o poder às custas do próprio corpo. Vegeta, encurralado, cria uma lua falsa.');
  await narr('E se transforma.');
  await stage('wasteland', [
    { id: 'oozaru', key: 'ooz', x: 720, face: -1, pose: 'idle', scale: 1.4 },
    { id: 'goku', x: 640, face: 1, pose: 'down' },
  ], { music: 'boss' });
  A('ooz').shadow = true;
  await wait(.5);
  addActor('kuririn', { key: 'kuririn', x: -50, alt: 80, pose: 'fly', face: 1 });
  addActor('gohan', { key: 'gohan', x: -90, alt: 90, pose: 'fly', face: 1 });
  addActor('yamcha', { key: 'yamcha', x: -130, alt: 100, pose: 'fly', face: 1 });
  await Promise.all([flyIn('kuririn', 300, 0, .9), flyIn('gohan', 230, 0, 1), flyIn('yamcha', 160, 0, 1.1)]);
  pose('yamcha', 'hurt');
  await say('kuririn', 'Que monstro é aquele?!', 'shock');
  await say('yamcha', 'É o Vegeta. O Ki é o mesmo. Só que... maior. Bem maior.', 'shock');
  await say('kuririn', 'Como é que você tá de pé?', 'shock');
  await say('yamcha', 'O Goku me deu meia Senzu. Ele disse "divide com o Kuririn". Eu comi a minha metade e meia da sua.', 'sweat');
  await say('kuririn', 'YAMCHA!', 'angry');
  await say('goku', 'Pessoal... o rabo... cortem o rabo dele...', 'hurt');
  await say('kuririn', 'Eu vou preparar um Kienzan. Preciso de tempo!', 'determined');
  const c = await ask('yamcha', '(Ganhar tempo contra um macaco gigante. Ótimo. Ótimo plano.)', ['"Deixa comigo. Eu distraio ele."', '"Por que é sempre eu que distraio?"']);
  if (c === 0) await say('yamcha', 'Deixa comigo. Eu distraio ele.', 'determined');
  else { await say('yamcha', 'Por que é sempre eu que distraio?!', 'sweat'); await say('kuririn', 'Porque você é bom nisso!', 'happy'); await say('yamcha', 'Isso não é um elogio!', 'angry'); }
  S.player.hp = Math.max(S.player.hp, Math.round(S.player.maxHp * .7)); S.player.ki = S.player.maxKi;
  await fight({
    enemies: [foe('oozaru', PLV.oozaru, 2000, { name: 'Vegeta (Oozaru)', boss: 1, holdBack: .14, fixedActions: 1, immortal: 1, xp: 200 })], allies: [ally('gohan', PLV.gohan_saiyan, 300)],
    bg: 'wasteland', surviveTurns: 3, noFlee: 1, intro: 'Ganhe tempo para o Kienzan do Kuririn! O macaco gigante é lento para acertar alvos pequenos: aguente 3 turnos.',
    onTurn: async (b, t) => { if (t === 2) await b.say('kuririn', 'Quase lá! Só mais um pouco!', 'determined'); if (t === 3) await b.say('vegeta', 'VERMES! VOU ESMAGAR VOCÊS COMO INSETOS!', 'angry'); },
  });
  await stage('wasteland', [
    { id: 'oozaru', key: 'ooz', x: 760, face: -1, pose: 'idle', scale: 1.4 },
    { id: 'goku', x: 70, face: 1, pose: 'down' }, { id: 'gohan', x: 150, face: 1, pose: 'idle' },
    { id: 'kuririn', x: 250, face: 1, pose: 'castUp' }, { id: 'yamcha', x: 340, face: 1, pose: 'idle' },
  ], { music: 'boss', noFade: true });
  await say('kuririn', 'KIENZAN!', 'angry');
  const d = fx({ kind: 'disc', x: 250, y: 250, r: 30 }); Sfx.play('whoosh');
  await tween(d, { x: 800, y: 330 }, .5); Cut.stage.removeFx(d);
  await say('vegeta', 'Ha! Lento demais!', 'smug');
  await say('kuririn', 'Errei...!', 'cry');
  pose('yamcha', 'castUp');
  await say('yamcha', 'Mas EU não erro. A minha volta. SOKIDAN!', 'determined');
  const ooz = A('ooz'), tx = ooz.x + 165, ty = ooz.y - 42;
  const o = fx({ kind: 'orb', x: 360, y: 230, r: 12, col: '#a8ecff', trail: 1 }); Sfx.play('ki');
  await tween(o, { x: tx + 90, y: 140 }, .55, 'out'); pose('yamcha', 'point');
  await tween(o, { x: tx + 10, y: ty + 6 }, .3, 'in'); Cut.stage.removeFx(o);
  fx({ kind: 'explosion', x: tx, y: ty, r: 85, dur: .7 }); Sfx.play('boom'); shake(9, .5);
  // a cauda se solta e cai
  const tail = fx({ kind: 'custom', layer: 1, x: tx - 10, y: ty, a: 0, draw: (c, f) => {
    c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.lineCap = 'round';
    c.strokeStyle = '#1e1006'; c.lineWidth = 38; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(70, -50, 140, 6); c.stroke();
    c.strokeStyle = '#7a4a26'; c.lineWidth = 28; c.stroke(); c.strokeStyle = '#9a6a3a'; c.lineWidth = 8; c.beginPath(); c.moveTo(10, -6); c.quadraticCurveTo(70, -48, 130, -2); c.stroke(); c.restore();
  } });
  tween(tail, { x: tx + 40, y: GROUND_Y - 8, a: 1.3 }, .65, 'in').then(() => { shake(5, .3); Sfx.play('fall'); });
  await say('vegeta', 'GAAAAH! O MEU RABO!', 'hurt', { shake: 10 });
  await say('kuririn', 'A Sokidan nem é uma técnica de corte... mas explodiu bem na base da cauda! Só a explosão já arrancou o rabo dele!', 'shock');
  await say('yamcha', 'Eu mirei no rabo. De propósito. Quase de propósito.', 'sweat');
  S.flags.r1TailCut = 1;
  // Vegeta volta ao normal
  Music.play('tension');
  await say(null, '(Sem a cauda, o gigante cambaleia. O pelo some, os músculos murcham e o corpo encolhe, encolhe...)', 'normal');
  for (let i = 0; i < 4; i++) { flash('#ffffff', .35); Sfx.play('aura', .6); shake(4, .3); await tween(ooz, { baseScale: 1.4 - (i + 1) * .27, alpha: 1 - i * .18 }, .32); }
  ooz.visible = false;
  addActor('vegetaNT', { key: 'vegeta', x: 760, face: -1, pose: 'kneel' });
  fx({ kind: 'dust', x: 760, y: GROUND_Y, n: 18, dur: 1, spread: 1.7 });
  await wait(.6);
  pose('vegeta', 'hurt', 6);
  await say('vegeta', 'Vocês... vermes... arrancaram... a minha cauda...!', 'angry', { shake: 6 });
  await say('kuririn', 'Ele voltou ao tamanho normal!', 'shock');
  pose('yamcha', 'idle');
  await walk('yamcha', 470, .6);
  await say('yamcha', 'Acabou a farra do macaco, Vegeta. E agora, se prepare para sentir o poder dos terráqueos!', 'determined', { shake: 4 });
  await say('vegeta', '...', 'angry');
  await vegetaBeating();
  await say('vegeta', 'O poder dos terráqueos? ISSO é o poder dos terráqueos?', 'smug');
  await say('yamcha', '...ai... eu falei antes da hora...', 'hurt');
  await say('goku', 'Kuririn... vem cá... rápido...', 'hurt');
  await walk('kuririn', 130, .5);
  await say('goku', 'A Genki Dama... eu juntei a energia... mas não consigo mais jogar... Joga você...', 'hurt');
  await say('goku', 'Gohan... vai pro outro lado... se ele desviar... você rebate...', 'hurt');
  await say('gohan', 'T-tá bom, papai!', 'determined');
  await flyIn('gohan', 880, 0, .7);
  A('gohan').face = -1;
  flash('#a8ecff', .6); Sfx.play('charge');
  const K = A('kuririn');
  pose('kuririn', 'castUp', 10);
  const gd = fx({ kind: 'orb', x: K.x, y: 110, r: 10, col: '#c8f4ff' });
  await tween(gd, { r: 50 }, 1, 'out');
  await say('kuririn', 'Toda a energia que o Goku juntou... GENKI DAMA!', 'angry', { shake: 6 });
  const V = A('vegeta');
  pose('kuririn', 'throw', 30); Sfx.play('whoosh');
  const pGd = tween(gd, { x: V.x - 10, y: V.y - V.bodyH() * .5 }, .6, 'in');
  await wait(.32);
  V.setPose('jump', 30); await tween(V, { alt: 190 }, .2, 'out'); V.setPose('hover', 20);
  await pGd;
  await say('vegeta', 'Hah! Óbvio demais, careca!', 'smug');
  await tween(gd, { x: A('gohan').x - 40, y: GROUND_Y - 90 }, .5, 'lin');
  await say('kuririn', 'GOHAN! REBATE! REBATE PRA ELE!', 'shock', { shake: 6 });
  pose('gohan', 'fire', 30); flash('#ffffff', .45); Sfx.play('block');
  await tween(gd, { x: V.x, y: V.y - V.alt - V.bodyH() * .5 }, .38, 'in');
  Cut.stage.removeFx(gd);
  Cut.stage.flashScreen('#ffffff', 1.3); Sfx.play('boom'); shake(18, 1.2);
  fx({ kind: 'explosion', x: V.x, y: V.y - V.alt - 60, r: 250, dur: 1.4 });
  V.setPose('hitBig', 30); await tween(V, { alt: 330, x: V.x - 130 }, .5, 'out'); V.visible = false;
  await wait(1);
  await say('gohan', 'Eu... rebati...?', 'shock');
  await say('kuririn', 'Rebateu, Gohan! Rebateu bonito!', 'happy');
  await say('yamcha', '(Do buraco.) Eu ajudei... Eu fui a distração...', 'hurt');
  await stage('wasteland', [
    { id: 'vegetaNT', key: 'vegeta', x: 760, face: -1, pose: 'hurt' }, { id: 'kuririn', x: 440, face: 1, pose: 'idle' }, { id: 'gohan', x: 360, face: 1, pose: 'stand' },
    { id: 'yamcha', x: 280, face: 1, pose: 'kneel' }, { id: 'goku', x: 160, face: 1, pose: 'down' },
  ], { music: 'sad' });
  await say('kuririn', 'Ele ainda tá vivo! Agora é a minha chance. Eu vou acabar com ele!', 'angry');
  await say('goku', 'Kuririn... espera... deixa ele ir.', 'hurt');
  await say('kuririn', 'O QUÊ?! Ele matou o Tenshinhan! O Chaozu! O Piccolo!', 'angry');
  await say('goku', 'Eu sei. Mas ele é forte. Eu quero lutar com ele de novo. Por favor.', 'sad');
  const c2 = await ask('yamcha', '(Todos olham para mim. Por algum motivo, minha opinião importa agora.)', ['"Deixa ele ir, Kuririn."', '"O Goku tá errado. Mas é o Goku."', '"Eu voto em acabar com ele."']);
  if (c2 === 0) await say('yamcha', 'Deixa ele ir, Kuririn. A gente perdeu gente demais hoje. Eu não quero mais nenhuma morte, nem a dele.', 'sad');
  else if (c2 === 1) await say('yamcha', 'O Goku tá errado. Mas é o Goku. Ele tá errado desde que eu conheço ele, e sempre dá certo no final.', 'normal');
  else { await say('yamcha', 'Eu voto em acabar com ele!', 'angry'); await say('goku', 'Yamcha...', 'sad'); await say('yamcha', 'Tá, tá. Eu voto em acabar com ele... mas respeito a decisão do grupo.', 'sweat'); }
  await say('vegeta', 'Kakarotto... isso... não acabou... Da próxima vez... vou matar todos vocês...', 'angry');
  Sfx.play('whoosh'); A('vegeta').setPose('fly'); await move('vegeta', { x: 1100, alt: 400 }, 1);
  await wait(.5);
  await say('kuririn', 'O Piccolo morreu... então o Kami-Sama também. As Esferas do Dragão... viraram pedra.', 'cry');
  await say('yamcha', 'Então não tem como trazer ninguém de volta...', 'sad');
  await say('goku', '...', 'sad');
  S.player.hp = S.player.maxHp;
  return 'r1_hospital';
};

async function vegetaBeating() {
  const V = A('vegeta'), Y = A('yamcha'), st = Cut.stage;
  const hitFx = (big, dx) => { const [cx, cy] = Y.center(); fx({ kind: 'impact', x: cx + (dx || 0), y: cy, r: big ? 72 : 42, rot: Math.random() * 3, dur: .25 }); Sfx.play(big ? 'heavy' : 'punch'); shake(big ? 12 : 5, .25); };
  Music.play('boss');
  // o príncipe caminha devagar; o Yamcha parte pra cima e tem o soco segurado
  V.setPose('walk'); V.face = -1; await tween(V, { x: Y.x + 150 }, .7, 'lin'); V.setPose('stand', 10);
  Y.setPose('dash', 30); Y.ghostEvery = .03; Sfx.play('dash');
  await tween(Y, { x: V.x - 70 }, .16, 'in'); Y.ghostEvery = 0;
  Y.setPose('punch', 45); V.setPose('block', 45); Sfx.play('block'); fx({ kind: 'ring', x: V.x - 30, y: V.y - V.bodyH() * .6, r: 50, flat: .6, dur: .3 });
  await wait(.45);
  // joelhada no estômago
  V.setPose('knee', 45); Y.setPose('hitGut', 45); hitFx(true); await tween(Y, { alt: 26 }, .1, 'out'); await tween(Y, { alt: 0 }, .12, 'in');
  await wait(.15);
  // sequência de golpes de vários lados (some e aparece)
  const sides = [[1, 'punch', 'hit'], [-1, 'kick', 'hitBig'], [1, 'punch2', 'hitGut'], [-1, 'body', 'hit'], [1, 'highkick', 'hitBig']];
  for (const [side, vp, yp] of sides) {
    V.ghostEvery = .02; Sfx.play('zanzoken');
    await tween(V, { x: Y.x + side * 70 }, .07, 'in'); V.ghostEvery = 0; V.face = -side;
    V.setPose(vp, 50); Y.setPose(yp, 50); Y.face = side; hitFx(false, side * -12);
    await tween(Y, { x: Y.x - side * 10 }, .08, 'out');
    await wait(.06);
  }
  // gancho pra cima, martelada pra baixo
  V.ghostEvery = .02; await tween(V, { x: Y.x + 60 }, .06); V.ghostEvery = 0; V.face = -1;
  V.setPose('uppercut', 45); Y.setPose('hitBig', 45); hitFx(true);
  await tween(Y, { alt: 150 }, .22, 'out');
  V.setPose('jump', 30); V.ghostEvery = .02; await tween(V, { alt: 190, x: Y.x + 30 }, .12, 'out'); V.ghostEvery = 0;
  V.setPose('axe', 45); Y.setPose('hitDown', 45); hitFx(true);
  await tween(Y, { alt: 0 }, .14, 'in');
  Y.setPose('down', 30); st.groundFx.push({ kind: 'crater', x: Y.x, y: GROUND_Y + 6, r: 95 });
  fx({ kind: 'debris', x: Y.x, y: GROUND_Y, n: 14, dur: 1.2 }); fx({ kind: 'dust', x: Y.x, y: GROUND_Y, n: 14, dur: .9, spread: 1.6 }); Sfx.play('boom'); shake(12, .5);
  await tween(V, { alt: 0 }, .18, 'in'); V.setPose('stand', 10);
  await wait(.5);
  // o Yamcha ainda tenta levantar... e leva o chute final
  Y.setPose('kneel', 8); await wait(.45);
  V.ghostEvery = .02; Sfx.play('zanzoken'); await tween(V, { x: Y.x - 70 }, .08); V.ghostEvery = 0; V.face = 1;
  V.setPose('kick', 45); Y.setPose('hitBig', 40); Y.face = -1; hitFx(true);
  await tween(Y, { x: Y.x + 190, alt: 40 }, .25, 'out'); await tween(Y, { alt: 0 }, .12, 'in');
  Y.setPose('yamchaPose', 10); Sfx.play('fall'); shake(8, .4);
  st.groundFx.push({ kind: 'crater', x: Y.x, y: GROUND_Y + 6, r: 80 });
  V.setPose('cross', 10);
  await wait(.5);
}

// ---------------------------------------------------------------- hospital e viagem
CH.r1_hospital = async () => {
  await chapterTitle('CAPÍTULO 3', 'Rumo a Namekusei', 3);
  await stage('hospital', [
    { id: 'goku', x: 260, y: GROUND_Y - 40, face: 1, pose: 'down', shadow: false },
    { id: 'yamcha', x: 720, y: GROUND_Y - 40, face: -1, pose: 'down', shadow: false },
    { id: 'bulma', x: 480, face: -1, pose: 'hips' },
  ], { music: 'fun' });
  await say('bulma', 'Olha só pra vocês dois. Parecem duas múmias.', 'smug');
  await say('goku', 'Bulma, tem comida?', 'happy');
  await say('bulma', 'Você quebrou quase todos os ossos do corpo e a primeira coisa que pergunta é se tem comida?', 'angry');
  await say('yamcha', 'Eu também quero comida.', 'sweat');
  if (S.route === 'r2') {
    await say('bulma', 'Você, Yamcha, derrubou um Saiyajin gigante e depois apanhou do baixinho por quatro rodadas.', 'normal');
    await say('yamcha', 'Quatro rodadas! Eu segurei o Vegeta por quatro rodadas!', 'happy');
    await say('bulma', 'O médico disse que nunca viu alguém tão quebrado e tão orgulhoso ao mesmo tempo.', 'smug');
  } else {
    await say('bulma', 'Você, Yamcha, foi explodido por um bonsai com braços.', 'normal');
    await say('yamcha', 'ERA UM SAIBAMAN!', 'angry');
  }
  if (S.route !== 'r2') {
    addActor('popo', { key: 'popo', x: 1040, face: -1 });
    await walk('popo', 610, 1.1);
    await say('popo', 'Com licença. Mr. Popo veio visitar os doentes.', 'normal');
    await say('bulma', 'Mr. Popo?! Mas... com a morte do Piccolo, o Kami-Sama também...', 'shock');
    await say('popo', 'Kami-Sama se foi. Mas antes, ele pediu para Mr. Popo contar uma coisa a vocês.', 'sad');
    await say('popo', 'Kami-Sama não nasceu na Terra. Ele chegou aqui ainda criança, numa nave, vindo de um planeta chamado Namek.', 'normal');
    await say('popo', 'O povo de Namek também cria Esferas do Dragão. E elas não viraram pedra.', 'determined');
    await say('goku', 'Esferas do Dragão... em outro planeta?!', 'shock');
    await say('yamcha', 'Então dá pra trazer o Piccolo de volta... e com ele o Kami-Sama... e o Tenshinhan... e o Chaozu...', 'shock');
    await say('popo', 'Mr. Popo acredita que sim. A nave de Kami-Sama ainda está guardada no templo. Mr. Popo pode entregá-la.', 'normal');
    await say('bulma', 'Uma nave alienígena? Pra MIM? Eu adoro o Mr. Popo.', 'happy');
    await say('popo', 'Mr. Popo sabe.', 'smug');
  }
  await say('bulma', 'Escutem. Eu, o Kuririn e o Gohan vamos para Namek na nave antiga do Kami. Ela já está pronta.', 'determined');
  await say('bulma', 'Meu pai está construindo uma nave nova pro Goku. Mais rápida. Ele vai assim que sair daqui.', 'normal');
  await say('goku', 'Meu pai... o seu pai disse que vai ter uma sala de gravidade! Cem vezes a gravidade da Terra!', 'happy');
  const c = await ask('yamcha', '(Cem vezes a gravidade... seis dias no espaço com o Goku...)', ['"Eu vou junto com o Goku."', '"Eu fico e protejo a Terra."']);
  if (c === 1) {
    await say('yamcha', 'Eu fico e protejo a Terra.', 'determined');
    await say('bulma', 'De quem?', 'normal');
    await say('yamcha', '...De ameaças futuras.', 'sweat');
    await say('bulma', 'Yamcha. Vai com o Goku.', 'angry');
    await say('yamcha', 'Tá. Eu vou com o Goku.', 'sad');
  } else await say('yamcha', 'Eu vou junto com o Goku. Dessa vez eu não fico pra trás.', 'determined');
  await say('goku', 'Oba! Vai ser divertido, Yamcha! A gente treina junto!', 'happy');
  if (S.route === 'r2' && S.bulma >= 4) await say('bulma', 'Yamcha... você me deve uma viagem de volta, lembra? Então volta.', 'blush');
  else await say('bulma', 'Yamcha... se cuida, tá?', 'sad');
  await say('yamcha', 'Eu sempre me cuido! Bom. Quase sempre. Às vezes. Eu me cuido em dias alternados.', 'sweat');
  return 'r1_free';
};

// nave: dias de treino
function shipBase(crew) {
  World.enter('ship', 9, 9, { music: 'calm' });
  World.enc = null;
  World.add({ type: 'machine', x: 9, y: 5, solid: true, sw: 20, sh: 12, label: 'Máquina de gravidade', talk: () => Story.emit('shipday', 'machine') });
  World.add({ type: 'bed', x: 3, y: 6, solid: true, sw: 18, sh: 10, label: 'Descansar (recupera e salva)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
  World.add({ type: 'bed', x: 16, y: 6, solid: true, sw: 18, sh: 10 });
  World.add({ type: 'table', x: 9, y: 10, solid: true, sw: 20, sh: 10 });
  (crew || []).forEach(c => World.npc(c.id, c.x, c.y, c.talk, Object.assign({ face: c.face || -1, pose: c.pose }, c.o || {})));
}
const R1_DAYS = [
  { g: 10, pl: 4000, gpl: 12000, title: 'Dia 1 — 10G', talk: [
    ['goku', 'Dez vezes a gravidade! Sentiu isso, Yamcha?', 'happy'], ['yamcha', 'Senti. Senti meus ossos tentando sair pela sola do pé.', 'hurt'],
    ['goku', 'Hehe, no planeta do Senhor Kaioh era dez vezes também! Você acostuma!', 'happy'], ['yamcha', 'Você ficou um ano morto e voltou mais forte. Eu fiquei um ano vivo e voltei explodido.', 'sad'],
  ] },
  { g: 30, pl: 9000, gpl: 25000, title: 'Dia 2 — 30G', talk: [
    ['yamcha', 'Goku... posso te perguntar uma coisa?', 'normal'], ['goku', 'Pode! Só não pergunta de matemática.', 'happy'],
    ['yamcha', 'Você nunca fica com raiva de ninguém? Nem do Vegeta? Nem do Piccolo?', 'normal'], ['goku', 'Fico, ué. Mas aí eu penso: se eu ficar mais forte, ninguém mais precisa morrer. E aí passa.', 'normal'],
    ['yamcha', 'Simples assim?', 'shock'], ['goku', 'E aí eu como alguma coisa.', 'happy'],
  ] },
  { g: 50, pl: 18000, gpl: 45000, title: 'Dia 3 — 50G', talk2: [
    ['goku', 'Yamcha, você passou um ano viajando com a Bulma! E aí? Vocês vão casar?', 'happy'], ['yamcha', 'Goku! A gente só juntou esferas!', 'sweat'],
    ['goku', 'A Chichi disse que foi assim que ela me pegou. Juntando esferas.', 'happy'], ['yamcha', '...Isso não me ajuda em nada, Goku.', 'sad'],
  ], talk: [
    ['goku', 'Yamcha, você e a Bulma ainda estão namorando?', 'normal'], ['yamcha', 'É... complicado. A gente termina, volta, termina...', 'sweat'],
    ['goku', 'Que nem eu e a comida! Eu termino, aí volto a comer, aí termino...', 'happy'], ['yamcha', 'Não é nada parecido, Goku.', 'sad'],
    ['goku', 'Ah. É que pra mim tudo é parecido com comida.', 'happy'],
  ] },
  { g: 80, pl: 34000, gpl: 70000, title: 'Dia 4 — 80G', talk2: [
    ['goku', 'Yamcha... a Bulma me contou. Foi você que juntou as esferas pra me trazer de volta.', 'normal'], ['yamcha', 'Eu e a Bulma. E uma dinossaura. E o Pilaf, mais ou menos.', 'sweat'],
    ['goku', 'Obrigado. Você sempre chega, Yamcha. Às vezes tarde, às vezes caindo. Mas dessa vez você chegou primeiro e segurou todo mundo até eu chegar.', 'happy'], ['yamcha', '...Obrigado, Goku.', 'cry'],
  ], talk: [
    ['yamcha', 'Goku... no dia do Raditz. Eu cheguei atrasado. Eu nunca te pedi desculpas.', 'sad'], ['goku', 'Desculpas? Por quê?', 'shock'],
    ['yamcha', 'Talvez eu pudesse ter feito alguma coisa. Talvez você não tivesse...', 'sad'], ['goku', 'Yamcha. Você sempre chega. Às vezes tarde, às vezes caindo, às vezes explodido. Mas chega.', 'normal'],
    ['goku', 'Tem gente que nem vem. Você vem. Isso é o que importa.', 'happy'], ['yamcha', '...Obrigado, Goku.', 'cry'],
  ] },
  { g: 100, pl: 70000, gpl: 90000, title: 'Dia 5 — 100G', trap: 1, talk: [
    ['goku', 'Cem vezes! Agora é sério! Quer aprender uma coisa que o Senhor Kaioh me ensinou?', 'happy'], ['yamcha', 'O que é?', 'normal'],
    ['goku', 'Kaioken! Você multiplica tudo: força, velocidade, Ki! Só que dói. Muito. Se exagerar, o corpo explode.', 'happy'],
    ['yamcha', 'Explode tipo... figurativamente?', 'sweat'], ['goku', 'Não!', 'happy'], ['yamcha', 'Ótimo. Ótimo. Me ensina.', 'determined'],
  ] },
];
// treino do dia: sozinho (mais seguro, menos experiência) ou com o Goku (mais difícil, mais experiência)
async function shipTraining(d) {
  for (;;) {
    const mode = await ask('yamcha', `(Gravidade ${d.g}G. Cada passo pesa como uma montanha. Como treinar hoje?)`,
      ['Treinar com o Goku (mais difícil, muito mais experiência)', 'Treinar sozinho contra os drones de treino (mais seguro, menos experiência)']);
    heal();
    if (mode === 1) {
      await fight({ enemies: [0, 1].map(() => foe('drone', plOf(S.player) * (.33 + d.g / 2500), chHP(.45), { name: 'Drone de treino', xp: Math.round((40 + S.day * 20) / 2) })), bg: 'ship', noFlee: 1, gravity: d.g,
        intro: `Treino solo a ${d.g}G. Os drones não sentem a gravidade. Você sente.`, hint: 'Sob gravidade seu poder de luta cai. Defenda para recuperar Ki e fortalecer as cartas.' });
      return;
    }
    const r = await fight({ enemies: [foe('goku', plOf(S.player) * .92, chHP(1.0), { name: 'Goku (segurando a força)', gravSens: .1, holdBack: .3, xp: 140 + S.day * 50 })], bg: 'ship', noFlee: 1, gravity: d.g, loseOk: 1,
      intro: `Treino com o Goku a ${d.g}G! Ele segura a força, mas já está acostumado com o peso.`, hint: 'O Goku sente menos a gravidade que você: quanto maior a gravidade, maior a diferença. Use Defender, itens e cartas de estrela alta.',
      hpEvents: [{ unit: 'goku', below: .4, fn: async b => { await b.say('goku', 'Hahaha! Chega, chega! Você melhorou muito, Yamcha!', 'happy'); b.end('win'); } }] });
    if (r !== 'lose') return;
    heal();
    await say('goku', 'Hehe, hoje eu ganhei! Quer tentar de novo? Ou treina sozinho um pouco e depois volta!', 'happy');
  }
}
// rotas 1 e 2: o Yamcha não pega o Kaioken sozinho com o Goku... e inventa a Sokidan: Algema
async function r1KaiokenFail() {
  for (const tryN of [1, 2, 3]) {
    pose('yamcha', 'powerup'); aura('yamcha', '#ff3a3a'); Sfx.play('aura');
    await wait(.35);
    A('yamcha').aura = null; pose('yamcha', tryN === 3 ? 'kneel' : 'idle', 8); Sfx.play('deny');
    if (tryN === 1) await say('yamcha', 'KAIOKEN! ...Nada?', 'shock');
    if (tryN === 2) await say('yamcha', 'KAIOKEN!! ...Saiu fumaça do meu nariz. Isso conta?', 'sweat');
    if (tryN === 3) await say('yamcha', 'KAIOKEN!!! ...Ai. Eu só fiquei vermelho de vergonha.', 'hurt');
  }
  await say('goku', 'Hm... eu não sei explicar direito. O Senhor Kaioh explicava. Eu só... faço.', 'sweat');
  await say('yamcha', 'Talvez se mais gente tentasse junto... cada um contando o que funcionou e o que deu errado... eu pegasse o jeito.', 'normal');
  await say('yamcha', 'Sozinho com você é tipo aprender a nadar olhando um peixe.', 'sad');
  await say('goku', 'Hehe! Eu sou o peixe?', 'happy');
  await say('yamcha', 'Esquece o Kaioken. Eu tenho outra ideia faz tempo. Lembra como você e o Piccolo venceram o Raditz?', 'determined');
  await say('goku', 'Lembro! Eu segurei ele por trás e o Piccolo acertou nós dois. Doeu um bocado.', 'normal');
  await say('yamcha', 'Eu fiquei um ano pensando nisso. Eu nunca vou ser o mais forte. Mas e se eu não precisasse segurar com o corpo?', 'determined');
  await say('yamcha', 'E se a minha Sokidan girasse em volta de alguém muito mais forte e prendesse ele por alguns segundos?', 'determined');
  await say('goku', 'Uau! Que ideia boa! Testa em mim!', 'happy');
  pose('yamcha', 'castUp'); Sfx.play('charge');
  const g = A('goku'), [gx, gy] = g.center();
  const o = fx({ kind: 'orb', x: A('yamcha').x, y: 150, r: 14, col: '#a8ecff', trail: 1 });
  for (let k = 0; k <= 24; k++) { const a = Math.PI + k / 24 * TAU * 2; o.x = gx + Math.cos(a) * 110; o.y = gy + Math.sin(a) * 40; await wait(.03); }
  Cut.stage.removeFx(o);
  const ring = fx({ kind: 'custom', draw: (c, f) => drawHeldRings(c, gx, gy, 110, Cut.stage.t) });
  pose('goku', 'shake', 20); Sfx.play('ding');
  await say('goku', 'Ei! Eu não consigo me mexer! Hahaha! Isso é muito legal!', 'happy');
  await say('yamcha', 'Funcionou! Funcionou no GOKU!', 'happy', { shake: 4 });
  await wait(.5); Cut.stage.removeFx(ring); pose('goku', 'idle');
  await say('goku', 'Soltou. Uns três segundos! Contra um inimigo forte, três segundos é muita coisa, Yamcha.', 'determined');
  learnTech('soktrap');
  UI.toast('Sokidan: Algema — escolha numa carta especial para prender o inimigo por uma rodada.', { col: PAL.ki, dur: 4.5 });
  pose('yamcha', 'idle');
}
CH.r1_ship = async () => {
  S.day = S.day || 0;
  if (!S.flags.shipIntro) {
    S.flags.shipIntro = 1; S.flags.plShip0 = Math.round(plOf(S.player));
    await narr('A nave do Goku fica pronta. Goku e Yamcha partem para Namek. A viagem dura seis dias.');
  }
  for (;;) {
    const d = R1_DAYS[S.day];
    if (!d) break;
    S.gravity = d.g;
    shipBase([{ id: 'goku', x: 12, y: 7, face: -1, pose: 'idle', talk: () => Story.emit('shipday', 'goku') }]);
    objective(`${d.title}: fale com o Goku ou use a máquina de gravidade para treinar.`);
    await Story.wait('shipday');
    await stage('ship', [{ id: 'yamcha', x: 280, face: 1, pose: 'idle' }, { id: 'goku', x: 660, face: -1, pose: 'idle' }], { music: 'calm' });
    for (const l of (S.route === 'r2' && d.talk2 ? d.talk2 : d.talk)) await say(l[0], l[1], l[2]);
    if (d.trap) await r1KaiokenFail();
    await shipTraining(d);
    setPower(rp(d.pl));
    S.day++;
    UI.toast(`Gravidade dominada: ${d.g}G! Poder de luta: ${fmt(plOf(S.player))}.`, { col: PAL.hi, dur: 3 });
  }
  await stage('ship', [{ id: 'yamcha', x: 280, face: 1, pose: 'stand' }, { id: 'goku', x: 660, face: -1, pose: 'stand' }], { music: 'title' });
  await say('goku', 'Olha, Yamcha! Lá fora! É verde!', 'happy');
  await say('yamcha', 'Namekusei...', 'determined');
  await say('goku', 'Uau, você ficou muito mais forte que quando a gente saiu da Terra! Eu também! Hehe, mais forte do que eu esperava!', 'happy');
  await say('yamcha', `(Poder de luta: ${fmt(plOf(S.player))}. Quando a gente saiu da Terra, eu tinha ${fmt(S.flags.plShip0 || 3000)}.)`, 'shock', { thought: true });
  await say('yamcha', 'E aqueles Kis lá embaixo... são enormes. E tem Kis conhecidos no meio. O Kuririn. O Gohan. E...', 'shock');
  await say('goku', 'E o Vegeta. Ele chegou antes da gente.', 'determined');
  S.gravity = 1;
  return 'sh_namek';
};
