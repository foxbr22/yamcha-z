'use strict';
// =====================================================================
//  ROTA 2 — As Sete Esferas do Lobo
// =====================================================================

CH.r2_start = async () => {
  S.route = 'r2'; S.routeName = 'Rota das Esferas';
  await chapterTitle('CAPÍTULO 1', 'O Voluntário', 2);
  await stage('lookout', [{ id: 'yamcha', x: 220, face: 1 }, { id: 'kami', x: 600, face: -1, prop: 'staff' }, { id: 'popo', x: 720, face: -1 }], { music: 'calm' });
  await say('kami', 'Muito bem, Yamcha. As sete esferas estão espalhadas pelo mundo. Algumas em lugares perigosos. Outras... em lugares estranhos.', 'normal');
  await say('kami', 'Junte-as. Elas serão usadas para trazer o Goku de volta no dia em que os Saiyajins chegarem. Nem um dia antes.', 'determined');
  await say('yamcha', 'E se eu me atrasar?', 'sweat');
  await say('kami', 'Você tem um ano para juntar sete esferas. Se se atrasar, eu vou ficar muito decepcionado. E eu sou um deus. A decepção de um deus é grande.', 'normal');
  await say('popo', 'E Mr. Popo vai buscar você. Com a vassoura.', 'normal');
  await say('yamcha', 'Não vou me atrasar.', 'shock');
  await say('kami', 'Treinar em busca de algo é diferente de treinar dentro de um templo. Cada desafio vai te ensinar algo que eu não poderia ensinar.', 'normal');
  await stage('city', [{ id: 'yamcha', x: 260, face: 1 }, { id: 'bulma', x: 620, face: -1, pose: 'hips' }], { music: 'fun' });
  await say('bulma', 'Deixa eu ver se eu entendi. VOCÊ se voluntariou. Pra uma missão. Por conta própria.', 'shock');
  await say('yamcha', 'Sim!', 'happy');
  await say('bulma', 'Quem é você e o que fez com o Yamcha?', 'angry');
  await say('yamcha', 'O novo Yamcha! Responsável. Pontual. Maduro.', 'determined');
  await say('bulma', 'Você está com a camiseta do avesso.', 'normal');
  await say('yamcha', '...Maduro a partir de amanhã.', 'sweat');
  await say('bulma', 'Bom, o radar é meu e ninguém mexe nele. Então eu vou junto. E a nave também é minha. Então eu dirijo.', 'smug');
  const c = await ask('yamcha', '(Um ano viajando com a Bulma. Só nós dois. E sete esferas.)', ['"Vai ser ótimo! Igual nos velhos tempos!"', '"Vai ser... um desafio."', '"Eu dirijo melhor que você."']);
  if (c === 0) { await say('bulma', 'Nos velhos tempos você desmaiava toda vez que eu chegava perto.', 'smug'); await say('yamcha', 'Eu evoluí! Agora eu só suo.', 'sweat'); S.bulma += 1; }
  else if (c === 1) { await say('bulma', 'Pra você ou pra mim?', 'smug'); await say('yamcha', 'Pros dois. Principalmente pra nave.', 'sweat'); }
  else { await say('bulma', 'Você bateu num poste parado.', 'angry'); await say('yamcha', 'O poste tava num lugar estranho!', 'angry'); S.bulma -= 1; }
  S.flags.bulmaParty = 1;
  await say('bulma', 'O radar mostra as sete. Escolha por onde começar, Senhor Responsável. E conversa comigo de vez em quando, que a viagem é longa! (Use o MENU.)', 'happy');
  return 'r2_quest';
};

// ---------------------------------------------------------------- busca
const R2_BALLS = [
  { n: 1, at: 'castle', place: 'Castelo do Pilaf', fn: () => r2Pilaf() },
  { n: 2, at: 'volcano', place: 'Ilha Vulcânica', fn: () => r2Dino() },
  { n: 3, at: 'hideout', place: 'Esconderijo do Deserto', fn: () => r2Bandits() },
  { n: 4, at: 'goku', place: 'Monte Paozu', fn: () => r2Chichi() },
  { n: 5, at: 'rr', place: 'Base abandonada', fn: () => r2Base() },
  { n: 6, at: 'stadium', place: 'Capital do Leste', fn: () => r2Baseball() },
  { n: 7, at: 'cave', place: 'Caverna dos Ecos', fn: () => r2Shadow() },
];
function r2Floor() { return 340 * Math.pow(1.36, S.balls.length); }
function setupR2Earth() {
  World.enter('earth', S.map && S.map.id === 'earth' ? S.map.x : POI.home[0], S.map && S.map.id === 'earth' ? S.map.y : POI.home[1], { flying: S.map && S.map.flying });
  earthBase();
  World.enc = encTable(ENC_EARTH);
  S.respawn = { x: POI.home[0], y: POI.home[1] };
  World.add({ type: 'ship', x: POI.home[0] + 3, y: POI.home[1] + 1, kind: 'cc', solid: true, sw: 22, sh: 12, label: 'Nave da Bulma (descansar e salvar)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
  for (const b of R2_BALLS) {
    if (S.balls.includes(b.n)) continue;
    const p = POI[b.at];
    World.add({ type: 'dragonball', stars: b.n, x: p[0] + (b.at === 'stadium' ? -2 : 0), y: p[1] + 2, label: `${b.place} (${b.n}★)`, talk: async () => { await b.fn(); } });
  }
  World.kiSources = [{ spec: 'piccolo', power: 5, col: '#d8ff9a', name: 'Um Ki enorme e sinistro', x: POI.waste[0], y: POI.waste[1], desc: 'O Piccolo. Treinando o Gohan. Melhor não chegar perto. Eu tenho uma missão.' }, { spec: 'kuririn', power: 3, col: '#ffe9a0', name: 'Kis conhecidos no céu', x: POI.tower[0], y: POI.tower[1], desc: 'O Kuririn, o Tenshinhan e o Chaozu, treinando no templo. Que inveja da sopa do Mr. Popo. Mentira.' }];
  objective(`Esferas: ${S.balls.length}/7 — siga o radar (marcadores no mapa).`);
  const next = R2_BALLS.find(b => !S.balls.includes(b.n));
  if (next) World.marker(POI[next.at][0], POI[next.at][1] + 2);
}
CH.r2_quest = async () => {
  setPower(Math.max(S.player.floor || 0, r2Floor()));
  while (S.balls.length < 7) {
    setupR2Earth();
    await Story.wait('ball');
    saveGame();
  }
  return 'r2_return';
};
async function gotBall(n) {
  if (!S.balls.includes(n)) S.balls.push(n);
  S.balls.sort();
  Sfx.play('levelup');
  UI.toast(`Esfera de ${n} estrela${n > 1 ? 's' : ''} obtida! (${S.balls.length}/7)`, { icon: n, dur: 3.2 });
  setPower(r2Floor());
  await gainXP(60 + n * 15);
  Story.emit('ball', n);
}
async function ballScene(bg, actors, o) { return stage(bg, [{ id: 'yamcha', x: 220, face: 1 }, { id: 'bulma', x: 120, face: 1 }].concat(actors), o); }

// ★ Pilaf
async function r2Pilaf() {
  await ballScene('pilaf', [{ id: 'pilaf', x: 620, face: -1, pose: 'hips' }, { id: 'mai', x: 720, face: -1 }, { id: 'shu', x: 800, face: -1 }], { music: 'fun' });
  await say('pilaf', 'Intrusos! No meu castelo! Vieram atrás da minha preciosa esfera de uma estrela?!', 'angry');
  await say('bulma', 'Pilaf? Você ainda tá vivo? E ainda mora nesse castelo horroroso?', 'shock');
  await say('pilaf', 'Horroroso?! É gótico! Shu, Mai, digam que é gótico!', 'angry');
  await say('shu', 'É bem... gótico, senhor.', 'sweat');
  await say('mai', 'O aluguel é barato.', 'normal');
  await say('pilaf', 'Com essa esfera eu vou juntar as sete e pedir o MUNDO!', 'happy');
  await say('yamcha', 'Com uma esfera?', 'normal');
  await say('pilaf', 'É... um começo. Toda grande conquista começa com uma esfera.', 'sweat');
  await say('bulma', 'Faz quantos anos que você tem só essa?', 'smug');
  await say('pilaf', 'ISSO NÃO É DA SUA CONTA! MAI! O ROBÔ!', 'angry');
  heal();
  if (await fight({ enemies: [foe('pilafbot', r2Floor() * .9, chHP(1.5), { name: 'Pilaf Robô', xp: 60 })], bg: 'pilaf', noFlee: 1, canLeave: 1 }) === 'leave') return backToWorld();
  await ballScene('pilaf', [{ id: 'pilaf', x: 620, face: -1, pose: 'cry' }, { id: 'mai', x: 720, face: -1 }, { id: 'shu', x: 800, face: -1 }], { music: 'fun', noFade: true });
  await say('pilaf', 'Meu robô... ele custou vinte anos de mesada...', 'cry');
  const c = await ask('yamcha', '(O Pilaf está chorando abraçado no robô quebrado.)', ['"Desculpa, Pilaf. Toma um trocado pro conserto."', '"Isso é o que dá querer dominar o mundo."']);
  if (c === 0) { await say('pilaf', 'Um... trocado...? Ninguém nunca... me deu um trocado...', 'cry'); await say('bulma', 'Yamcha! Ele tentou nos matar!', 'shock'); await say('yamcha', 'Com um robô de mesada, Bulma. Dá até dó.', 'sad'); await say('bulma', '...Você é um bobo. Um bobo bonzinho.', 'blush'); S.bulma += 1; }
  else { await say('mai', 'Ele tem razão, senhor.', 'normal'); await say('pilaf', 'MAI!', 'angry'); }
  await gotBall(1);
  await backToWorld();
}
// ★★ Dinossauro
async function r2Dino() {
  await ballScene('volcano', [{ id: 'dino', key: 'mom', x: 700, face: -1, pose: 'idle', scale: 2 }], { music: 'tension' });
  await say('bulma', 'O radar aponta pro ninho daquela coisa enorme. A esfera está entre os ovos!', 'shock');
  await say('yamcha', 'Uma mamãe dinossauro protegendo os filhotes. Ótimo. Nada pode dar errado.', 'sweat');
  const c = await ask('yamcha', '(A dinossaura rosna. Ela está machucada numa pata.)', ['Lutar contra ela', 'Tentar acalmá-la (a Bulma tem comida em cápsula)']);
  if (c === 0) {
    heal();
    if (await fight({ enemies: [foe('dino', r2Floor() * .9, chHP(1.5), { name: 'Mamãe Dinossauro', col: '#c8503a', xp: 70 })], bg: 'volcano', noFlee: 1, canLeave: 1, hint: 'Dica: dá para não lutar com ela. Volte e escolha acalmá-la.' }) === 'leave') return backToWorld();
    await ballScene('volcano', [{ id: 'dino', key: 'mom', x: 700, face: -1, pose: 'down', scale: 2 }], { music: 'sad', noFade: true });
    await say('bulma', 'Você precisava bater tanto?', 'sad');
    await say('yamcha', 'Ela tentou me engolir duas vezes!', 'sweat');
    await say('bulma', 'Ela estava protegendo os filhotes...', 'sad');
    await say('yamcha', '...Tá. Eu me sinto mal agora.', 'sad');
    S.bulma -= 1;
  } else {
    await say('bulma', 'Comida em cápsula, versão família! Tó, dona dinossaura!', 'happy');
    Sfx.play('ding'); emote('mom', 'heart');
    await say('yamcha', 'Ela... tá comendo. Agora com calma, eu pego a esfera...', 'normal');
    pose('yamcha', 'kneel'); await wait(.6);
    await say('yamcha', 'E ainda dá pra enfaixar essa pata. Calma, grandona. Calma...', 'normal');
    emote('mom', 'heart');
    await say('bulma', 'Olha só. O lobo do deserto virou veterinário.', 'smug');
    await say('yamcha', 'Eu sempre gostei de bicho. É gente que me dá medo.', 'happy');
    S.bulma += 2;
    await gainXP(40);
  }
  await gotBall(2);
  await backToWorld();
}
// ★★★ Bandidos
async function r2Bandits() {
  await ballScene('desert', [{ id: 'garra', x: 600, face: -1, pose: 'hips' }, { id: 'bandit', x: 700, face: -1, pose: 'stand' }, { id: 'bandit2', x: 800, face: -1, pose: 'cross' }], { music: 'tension' });
  await say('garra', 'Parados! Vocês estão no território dos LOBOS DO DESERTO!', 'angry');
  await say('yamcha', 'Lobos do Deserto? Esse era o meu...', 'shock');
  await say('garra', 'Nós seguimos a lenda do maior bandido que já existiu: o grande Yamcha!', 'determined');
  await say('bulma', 'Hahahahaha!', 'happy');
  await say('yamcha', 'Eu SOU o Yamcha!', 'angry');
  await say('garra', 'Ha! O Yamcha de verdade era alto, forte, tinha um cabelo longo e lindo e nunca tremia na frente de mulher.', 'smug');
  await say('yamcha', 'Eu cortei o cabelo...', 'sad');
  await say('bulma', 'Ele tremia sim. Muito.', 'smug');
  await say('garra', 'A esfera de três estrelas está com a gente. Quer ela? Vem buscar, impostor!', 'angry');
  heal();
  if (await fight({ enemies: [foe('garra', r2Floor() * .82, chHP(1.3), { name: 'Garra', xp: 60 }), foe('bandit', r2Floor() * .42, chHP(.5), { name: 'Lobo do Deserto' }), foe('bandit2', r2Floor() * .46, chHP(.6), { name: 'Lobo do Deserto' })], bg: 'desert', noFlee: 1, canLeave: 1 }) === 'leave') return backToWorld();
  await ballScene('desert', [{ id: 'garra', x: 600, face: -1, pose: 'kneel' }], { music: 'calm', noFade: true });
  await say('garra', 'Esse golpe... a Garra do Lobo... você é mesmo...', 'shock');
  await say('yamcha', 'Sou. E vou te contar uma coisa que a lenda não conta.', 'normal');
  await say('yamcha', 'O grande bandido do deserto roubava viajantes porque não sabia fazer mais nada. Vivia sozinho, com um gato, com medo de tudo.', 'sad');
  await say('yamcha', 'A melhor coisa que me aconteceu foi perder pra um moleque com um rabo. Foi ali que eu ganhei amigos.', 'normal');
  const c = await ask('garra', 'Então... o que a gente faz agora? A gente só sabe roubar.', ['"Larguem isso. Vão proteger as estradas, em vez de assaltar."', '"Continuem, mas só roubem de gente ruim."']);
  if (c === 0) { await say('garra', 'Proteger... as estradas... Os Lobos do Deserto, guardiões. Gostei.', 'happy'); S.flags.garraGood = 1; S.bulma += 1; }
  else { await say('garra', 'Um código! Bandidos com código! Entendido, mestre!', 'happy'); await say('bulma', 'Você acabou de fundar uma milícia.', 'sweat'); }
  await say('bulma', 'Sabe... foi bonito o que você disse. Do Goku. Dos amigos.', 'normal');
  await say('yamcha', 'Eu sei ser bonito às vezes.', 'smug');
  await say('bulma', 'Estragou.', 'normal');
  await gotBall(3);
  await backToWorld();
}
// ★★★★ Chichi
async function r2Chichi() {
  await ballScene('mountain', [{ id: 'chichi', x: 640, face: -1, pose: 'hips' }], { music: 'tension' });
  await say('chichi', 'A esfera de quatro estrelas? A esfera do vovô do Goku?! NEM PENSAR!', 'angry');
  await say('bulma', 'Chichi, é pra trazer o Goku de volta!', 'normal');
  await say('chichi', 'E o MEU FILHO? Quem traz o meu filho de volta? Faz meses que aquele monstro verde levou ele!', 'cry');
  await say('yamcha', 'Chichi...', 'sad');
  await say('chichi', 'Vocês todos só pensam em lutar! O Goku morreu lutando! E agora o Gohan... o meu bebê...', 'cry');
  const c = await ask('yamcha', '(Ela está segurando a esfera contra o peito, como se fosse o próprio filho.)', ['"Eu prometo trazer o Gohan de volta pra você."', '"Chichi, eu entendo. Mas o mundo precisa do Goku."']);
  if (c === 0) { await say('yamcha', 'Eu prometo. Quando tudo isso acabar, eu trago o Gohan de volta pra casa. Inteiro.', 'determined'); S.flags.promiseChichi = 1; S.bulma += 1; }
  else await say('yamcha', 'Chichi, eu entendo. Mas o mundo precisa do Goku. E o Gohan também precisa do pai.', 'normal');
  await say('chichi', '...', 'sad');
  await say('chichi', 'Palavras são fáceis. Se você não consegue nem me vencer, como vai salvar alguém?', 'determined');
  await say('yamcha', 'Te... vencer?', 'shock');
  await say('bulma', 'Ah, isso eu quero ver.', 'happy');
  heal();
  if (await fight({ enemies: [foe('chichi', r2Floor() * .9, chHP(1.4), { name: 'Chichi', xp: 70 })], bg: 'mountain', noFlee: 1, canLeave: 1, intro: 'Chichi pega a frigideira. Isso é sério.' }) === 'leave') return backToWorld();
  await ballScene('mountain', [{ id: 'chichi', x: 640, face: -1, pose: 'stand' }], { music: 'calm', noFade: true });
  await say('chichi', 'Hmph. Você melhorou. O Goku dizia que você ia melhorar se parasse de ter medo.', 'normal');
  await say('yamcha', 'O Goku falava de mim?', 'shock');
  await say('chichi', 'Uma vez. No casamento. Disse que você era um bom amigo e que comia muito devagar.', 'normal');
  await say('yamcha', 'Eu vou guardar só a primeira parte.', 'happy');
  await say('chichi', 'Leva a esfera. E se você não trouxer o meu filho de volta... a frigideira vai te achar.', 'angry');
  await gotBall(4);
  await backToWorld();
}
// ★★★★★ Base da Red Ribbon
async function r2Base() {
  await ballScene('snow', [{ id: 'robot', key: 'rob', x: 700, face: -1, pose: 'idle', scale: 1.9 }], { music: 'tension' });
  await say('bulma', 'Uma base antiga da Red Ribbon. O Goku destruiu esse exército inteiro quando era criança.', 'normal');
  await say('yamcha', 'Sozinho?', 'shock');
  await say('bulma', 'Sozinho. Com doze anos. E um bastão.', 'normal');
  await say('yamcha', 'Com doze anos eu roubava galinha.', 'sad');
  await say(null, 'GUARDIÃO TIPO-R: ACESSO NÃO AUTORIZADO. INICIANDO PROTOCOLO DE DEFESA.', 'normal', { name: 'Guardião Tipo-R' });
  heal();
  if (await fight({ enemies: [foe('robot', r2Floor() * .95, chHP(1.7), { name: 'Guardião Tipo-R', boss: 1, xp: 90 })], bg: 'snow', noFlee: 1, canLeave: 1 }) === 'leave') return backToWorld();
  await ballScene('snow', [{ id: 'robot', key: 'rob', x: 700, face: -1, pose: 'down', scale: 1.9 }], { music: 'calm', noFade: true });
  await say('bulma', 'Olha isso! Um computador ainda ligado! Arquivos... "Projeto Androide... Dr. Gero"...', 'shock');
  await say('yamcha', 'Androide? Tipo robô?', 'normal');
  await say('bulma', 'Tipo um robô que parece gente. Os arquivos estão corrompidos. Vou copiar num chip e estudar depois.', 'determined');
  await say('yamcha', 'Pra quê? A Red Ribbon acabou faz anos.', 'normal');
  await say('bulma', 'Eu sou cientista, Yamcha. A gente guarda tudo. Nunca se sabe.', 'smug');
  S.flags.datachip = 1;
  UI.toast('A Bulma guardou um chip com dados do "Projeto Androide".', { col: PAL.ki, dur: 3.5 });
  await gotBall(5);
  await backToWorld();
}
// ★★★★★★ Beisebol
async function r2Baseball() {
  await ballScene('stadium', [{ id: 'pitcher', x: 700, face: -1 }], { music: 'fun' });
  await say('bulma', 'A esfera de seis estrelas é o troféu do jogo beneficente de beisebol da Capital do Leste!', 'normal');
  await say('pitcher', 'Se quiser o troféu, vai ter que rebater. Três home runs. Eu sou o arremessador mais rápido da liga.', 'smug');
  await say('yamcha', 'Eu já enfrentei o mais rápido do... ah, não, esse ainda não aconteceu.', 'normal');
  await say('bulma', 'O quê?', 'shock');
  await say('yamcha', 'Nada! Me dá o taco.', 'sweat');
  let ok = false;
  while (!ok) {
    const hits = await baseballGame();
    if (hits >= 3) ok = true;
    else { await stage('stadium', [{ id: 'yamcha', x: 260, face: 1, prop: 'bat', pose: 'bat' }, { id: 'pitcher', x: 700, face: -1 }], { music: 'fun', noFade: true }); await say('pitcher', `Só ${hits}? Quer tentar de novo, novato?`, 'smug'); const c = await ask('yamcha', 'Mais uma vez?', ['"De novo!"', '"Bulma, você rebate?"']); if (c === 1) { await say('bulma', 'Eu sou cientista, não jogadora! De novo, Yamcha!', 'angry'); } }
  }
  await stage('stadium', [{ id: 'yamcha', x: 300, face: 1, pose: 'victory', prop: 'bat' }, { id: 'pitcher', x: 700, face: -1, pose: 'shrug' }, { id: 'bulma', x: 180, face: 1, pose: 'victory' }], { music: 'fun' });
  await say('pitcher', 'Três home runs... Você é profissional?', 'shock');
  await say('yamcha', 'Não. Sou guerreiro.', 'smug');
  await say('pitcher', 'Que desperdício. Se um dia quiser, o meu time paga bem. Muito bem.', 'normal');
  const c = await ask('yamcha', '(Um contrato de beisebol. Salário, fama, nenhum Saibaman...)', ['"Quem sabe um dia. Depois de salvar o mundo."', '"Não. Eu sou um guerreiro."']);
  if (c === 0) { await say('bulma', 'Hahaha! Eu consigo te ver no futuro: jogador de beisebol famoso, cheio de fãs.', 'happy'); await say('yamcha', 'Seria tão ruim assim?', 'normal'); await say('bulma', 'Não. Acho que seria bom pra você.', 'normal'); }
  else { await say('bulma', 'Uau. Gostei de ouvir isso.', 'blush'); S.bulma += 1; }
  await gotBall(6);
  await backToWorld();
}
// ★★★★★★★ Sombra
async function r2Shadow() {
  await ballScene('cave', [{ id: 'yamchaShadow', key: 'shadow', x: 680, face: -1, pose: 'cross', alpha: 0 }], { music: 'tension' });
  await say('bulma', 'A última esfera está no fundo dessa caverna. O radar ficou doido. Tem alguma coisa estranha aqui.', 'sweat');
  await say('yamcha', 'Fica aqui, Bulma. Eu vou sozinho.', 'determined');
  await say('bulma', 'Yamcha... volta, tá?', 'sad');
  await stage('cave', [{ id: 'yamcha', x: 260, face: 1 }, { id: 'yamchaShadow', key: 'shadow', x: 680, face: -1, pose: 'cross', alpha: 0 }], { music: 'tension' });
  await say('yamcha', 'A esfera de sete estrelas... ali, no altar...', 'normal');
  A('shadow').alpha = 1; A('shadow').aura = '#b03aff'; Sfx.play('aura');
  await say('yamchaShadow', 'Oi, Yamcha.', 'smug');
  await say('yamcha', 'Eu...? Por que eu estou ali?', 'shock');
  await say('yamchaShadow', 'Essa caverna devolve o que você carrega. E você carrega tanta coisa...', 'smug');
  await say('yamchaShadow', 'Você chegou atrasado no dia do Raditz. Você perdeu todos os torneios. Você é o primeiro a cair em qualquer luta.', 'smug');
  await say('yamchaShadow', 'Você sabe o que todos dizem quando você não está perto? "Coitado do Yamcha."', 'smug');
  await say('yamcha', '...', 'sad');
  await say('yamchaShadow', 'Volta pra casa. Deixa a Bulma achar outro pra carregar as esferas. Alguém que faça diferença.', 'smug');
  const c = await ask('yamcha', '(Tudo o que ele diz... eu já pensei. Toda noite.)', ['"Você tem razão. Mas eu vim mesmo assim."', '"Cala a boca."']);
  if (c === 0) { await say('yamcha', 'Você tem razão. Em tudo. Eu cheguei atrasado, eu perdi, eu caí. E eu vim mesmo assim.', 'determined'); await say('yamchaShadow', '...O quê?', 'shock'); S.flags.shadowAccept = 1; }
  else { await say('yamcha', 'Cala a boca. Você é só o meu medo usando a minha cara. E nem é o meu lado bom.', 'angry'); await say('yamchaShadow', 'Eu sou o seu lado VERDADEIRO.', 'angry'); }
  heal();
  if (await fight({
    enemies: [foe('yamchaShadow', plOf(S.player) * 1.0, Math.round(S.player.maxHp * 1.2), { name: 'Sombra do Yamcha', boss: 1, xp: 200 })], bg: 'cave', noFlee: 1, music: 'boss', canLeave: 1,
    intro: 'Yamcha enfrenta a si mesmo.',
    onTurn: async (b, t) => {
      const L = ['Lembra do Saibaman? Ainda não aconteceu, mas vai. Eu sei que vai.', 'Os outros treinam com um deus. Você treina com um radar.', 'Quando a Bulma te olha, ela vê o quê? Um herói? Ou o ex?', 'Por que você ainda está de pé?'];
      if (t >= 2 && t <= 5) await b.say('yamchaShadow', L[t - 2], 'smug');
    },
  }) === 'leave') return backToWorld();
  await stage('cave', [{ id: 'yamcha', x: 360, face: 1, pose: 'stand' }, { id: 'yamchaShadow', key: 'shadow', x: 600, face: -1, pose: 'kneel' }], { music: 'calm', noFade: true });
  await say('yamchaShadow', 'Por que... você não cai...?', 'hurt');
  if (S.flags.shadowAccept) await say('yamcha', 'Porque eu já caí tantas vezes que aprendi a levantar. Você não me derruba, porque você é eu. E eu levanto.', 'determined');
  else await say('yamcha', 'Porque eu tô cansado de te escutar.', 'determined');
  await say('yamchaShadow', 'Então... vai... e chega na hora... dessa vez...', 'normal');
  A('shadow').alpha = .5; await tween(A('shadow'), { alpha: 0 }, 1.2);
  pose('yamcha', 'powerup'); aura('yamcha'); Sfx.play('aura'); shake(8, 1);
  await say(null, 'Algo dentro de Yamcha se solta. Um peso que ele carregava há anos.', 'normal');
  learnTech('multi');
  await gotBall(7);
  await stage('cave', [{ id: 'yamcha', x: 360, face: 1, pose: 'stand', ballStars: 7, prop: 'ball' }, { id: 'bulma', x: 600, face: -1 }], { music: 'calm' });
  await say('bulma', 'Você demorou! Eu estava quase entrando! ...Quase. Tinha muito morcego.', 'angry');
  await say('yamcha', 'Encontrei alguém lá dentro. Um cara chato. Ele não vai mais incomodar.', 'happy');
  await say('bulma', 'Você tá... diferente. Mais leve.', 'normal');
  await say('yamcha', 'Eu deixei umas coisas lá dentro.', 'normal');
  await backToWorld();
}

// ---------------------------------------------------------------- beisebol (mini-jogo)
class BaseballGame {
  constructor(res) {
    this.res = res; this.t = 0; this.pitch = 0; this.hits = 0; this.state = 'wait'; this.ball = null; this.msg = 'Aperte A/Enter quando a bola passar pela zona!'; this.msgT = 0; this.st = new Stage('stadium');
    this.bat = this.st.add('yamcha', { x: 250, face: 1, pose: 'bat', prop: 'bat', scale: 1.6 });
    this.pit = this.st.add('pitcher', { x: 760, face: -1, pose: 'stand', scale: 1.5 });
    this.flyBall = null; this.wait = 1.2;
  }
  update(dt) {
    this.t += dt; this.st.update(dt); this.msgT += dt;
    if (UI.blocking()) return;
    if (this.state === 'wait') {
      this.wait -= dt;
      if (this.wait <= 0) {
        if (this.pitch >= 6) { this.state = 'done'; setTimeout(() => this.res(this.hits), 800); return; }
        this.state = 'wind'; this.pit.setPose('castUp'); this.wait = .5;
      }
    } else if (this.state === 'wind') {
      this.wait -= dt;
      if (this.wait <= 0) {
        this.pit.setPose('throw', 30); Sfx.play('whoosh');
        const speed = 520 + this.pitch * 70 + Math.random() * 120;
        const curve = (Math.random() - .5) * (this.pitch > 2 ? 60 : 20);
        this.ball = { x: 720, y: 330, vx: -speed, curve, t: 0 };
        this.state = 'pitch'; this.pitch++; this.swung = false;
      }
    } else if (this.state === 'pitch') {
      const b = this.ball; b.t += dt; b.x += b.vx * dt; b.y = 330 + Math.sin(b.t * 6) * b.curve * .2;
      if (DBG.auto && !this.swung && Math.abs(b.x - 300) < 16) Input.hit.ok = true;
      if (!this.swung && (Input.hit.ok || Input.mouse.click)) {
        this.swung = true; this.bat.setPose('swing', 40); Sfx.play('whoosh');
        const d = Math.abs(b.x - 300);
        if (d < 42) { this.hits++; Sfx.play('bat'); this.st.shake(6, .3); this.flyBall = { x: b.x, y: b.y, vx: 700, vy: -520 }; this.msg = d < 14 ? 'HOME RUN PERFEITO!' : 'HOME RUN!'; this.st.addFx({ kind: 'impact', x: b.x, y: b.y, r: 40, dur: .3 }); this.ball = null; this.state = 'wait'; this.wait = 1.4; }
        else { this.msg = b.x > 300 ? 'Cedo demais!' : 'Atrasado!'; }
        this.msgT = 0;
      }
      if (this.ball && b.x < 120) { if (!this.swung) { this.msg = 'Strike! Não rebateu!'; this.msgT = 0; } this.ball = null; this.state = 'wait'; this.wait = 1; this.bat.setPose('bat'); }
    }
    if (this.state === 'wait' && this.wait < .9) this.bat.setPose('bat');
    if (this.flyBall) { const f = this.flyBall; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; if (f.y > 600 || f.x > 1100) this.flyBall = null; }
  }
  draw(c) {
    this.st.draw(c);
    c.save(); c.globalAlpha = .35; c.fillStyle = '#ffd23a'; c.fillRect(266, 280, 68, 100); c.restore();
    c.strokeStyle = '#ffd23a'; c.lineWidth = 2; c.strokeRect(266, 280, 68, 100);
    if (this.ball) dot(c, this.ball.x, this.ball.y, 7, '#fff', OUT, 2);
    if (this.flyBall) dot(c, this.flyBall.x, this.flyBall.y, 7, '#fff', OUT, 2);
    drawPanel(c, 16, 12, 928, 48, { r: 8 });
    txt(c, this.msg, 36, 44, 22, this.msgT < .8 && /HOME/.test(this.msg) ? PAL.hi : PAL.ink);
    txt(c, `Arremessos: ${this.pitch}/6   ·   Home runs: ${this.hits}/3`, 924, 44, 20, PAL.hi, 'right');
  }
}
async function baseballGame() {
  const prev = G.scene;
  await UI.fade(1, .3);
  const hits = await new Promise(res => { G.scene = new BaseballGame(res); UI.fade(0, .3); });
  return hits;
}

// ---------------------------------------------------------------- conversas com a Bulma
const BULMA_TALKS = [
  { q: '"Por que você aceitou vir comigo, de verdade?"', run: async () => {
    await say('bulma', 'O radar é meu.', 'normal'); await say('yamcha', 'Só isso?', 'normal');
    const c = await ask('bulma', 'E... sei lá. Faz tempo que a gente não faz nada junto que não seja brigar.', ['"A gente pode brigar durante a viagem também. Pra manter a tradição."', '"Eu senti falta disso."']);
    if (c === 0) { await say('bulma', 'Hahaha! Tá bom. Uma briga por dia, no mínimo.', 'happy'); S.bulma += 1; } else { await say('bulma', '...Eu também. Não conta pra ninguém.', 'blush'); S.bulma += 2; }
  } },
  { q: '"O que você pediria, se as esferas fossem suas?"', run: async () => {
    await say('bulma', 'Quando eu tinha dezesseis anos, eu queria pedir o namorado perfeito.', 'normal');
    const c = await ask('yamcha', '(Ela está olhando pela janela. Não pra mim.)', ['"E aí você me conheceu e não precisou mais."', '"E hoje?"']);
    if (c === 0) { await say('bulma', 'Hahahaha! Ai, ai. Você ainda acredita nisso?', 'happy'); await say('yamcha', 'Um pouquinho.', 'sweat'); }
    else { await say('bulma', 'Hoje eu pediria pra todo mundo voltar pra casa inteiro. Você incluído.', 'sad'); S.bulma += 1; }
  } },
  { q: '"Você ainda pensa no Goku?"', run: async () => {
    await say('bulma', 'Todo dia. Eu conheci ele com doze anos. Achei que ele era um selvagem idiota.', 'normal'); await say('bulma', 'Ele ERA um selvagem idiota. Mas era o meu amigo selvagem idiota.', 'sad');
    await say('yamcha', 'A gente vai trazer ele de volta. É pra isso que a gente tá aqui.', 'determined'); await say('bulma', 'É. É sim.', 'normal');
  } },
  { q: '"Posso dirigir um pouco?"', run: async () => {
    await say('bulma', 'Não.', 'normal'); await say('yamcha', 'Só um pouquinho!', 'sweat'); await say('bulma', 'Na última vez você bateu num pterodáctilo.', 'angry'); await say('yamcha', 'ELE bateu em MIM!', 'angry'); await say('bulma', 'Ele estava parado no ar, Yamcha.', 'smug');
  } },
  { q: '"Por que a gente sempre termina?"', min: 2, run: async () => {
    await say('bulma', 'Quer mesmo saber?', 'normal');
    const c = await ask('bulma', 'Porque você foge. Quando fica sério, você foge. Pra um torneio, pra um treino, pra uma piada.', ['"Você tem razão."', '"Eu não fujo! Eu... me reposiciono estrategicamente."']);
    if (c === 0) { await say('yamcha', 'Você tem razão. Eu fujo. Eu tô tentando parar. Essa viagem é eu tentando parar.', 'sad'); await say('bulma', '...Eu percebi.', 'blush'); S.bulma += 2; }
    else { await say('bulma', 'Viu? Fugiu de novo. Pela piada.', 'smug'); await say('yamcha', '...Droga.', 'sweat'); }
  } },
  { q: '"Que comida tem nas cápsulas hoje?"', run: async () => {
    await say('bulma', 'Macarrão instantâneo.', 'normal'); await say('yamcha', 'De novo?!', 'shock'); await say('bulma', 'O Puar me contou que é tudo o que você come. Fiz pensando em você.', 'smug'); await say('yamcha', 'Esse gato é um espião.', 'angry');
  } },
  { q: '"Você não tem medo? Dos Saiyajins?"', min: 1, run: async () => {
    await say('bulma', 'Morro de medo. Mas eu sou a Bulma. Eu sempre dou um jeito. Construo uma coisa, invento outra...', 'normal');
    await say('bulma', 'E você? Você tem medo?', 'normal');
    const c = await ask('yamcha', '(Ela quer uma resposta sincera.)', ['"Tenho. Muito."', '"Medo? Eu? Hahaha... sim."']);
    if (c === 0) { await say('bulma', 'Que bom que você admite. O Yamcha de antigamente nunca admitia nada.', 'happy'); S.bulma += 1; } else await say('bulma', 'Pelo menos você é engraçado com medo.', 'happy');
  } },
  { q: '"O que você vai fazer com aquele chip da Red Ribbon?"', needFlag: 'datachip', run: async () => {
    await say('bulma', 'Estudar. Tem uns códigos esquisitos. Um tal de "Projeto 17" e "Projeto 18". E um esquema de um dispositivo de desligamento.', 'normal');
    await say('yamcha', 'Desligamento de quê?', 'normal'); await say('bulma', 'Não sei ainda. Mas eu vou guardar. A gente nunca sabe.', 'determined');
  } },
  { q: '"Você ficou bonita com esse cabelo."', run: async () => {
    await say('bulma', 'Eu cortei faz quatro meses.', 'normal'); await say('yamcha', 'E continuo achando. Desde que eu reparei. Hoje.', 'sweat'); await say('bulma', 'Hmph. Pelo menos reparou.', 'blush'); S.bulma += 1;
  } },
  { q: '"Se eu morrer na luta dos Saiyajins..."', min: 4, run: async () => {
    await say('bulma', 'Não termina essa frase.', 'angry'); await say('yamcha', 'Mas se eu...', 'sad'); await say('bulma', 'Yamcha. Não termina. Você volta. É uma ordem. Eu sou a dona da nave.', 'cry');
    await say('yamcha', 'Tá bom, capitã.', 'happy'); S.bulma += 1;
  } },
];
async function bulmaChat() {
  const done = S.flags.bulmaTalks || [];
  const avail = BULMA_TALKS.map((t, i) => ({ t, i })).filter(o => !done.includes(o.i) && S.balls.length >= (o.t.min || 0) && (!o.t.needFlag || S.flags[o.t.needFlag]));
  await stage('lab', [{ id: 'yamcha', x: 300, face: 1, pose: 'sit' }, { id: 'bulma', x: 620, face: -1, pose: 'sit' }], { music: 'fun' });
  if (!avail.length) { await say('bulma', pick(['Já conversamos tudo hoje. Vai treinar!', 'Depois, Yamcha. Tô calibrando o radar.', 'Quer conversar ou quer que eu te dê trabalho?']), 'normal'); return backToWorld(); }
  const opts = avail.slice(0, 3);
  const i = await ask('yamcha', '(Sobre o que conversar com a Bulma?)', opts.map(o => o.t.q).concat(['Deixa pra lá']));
  if (i < opts.length) { await opts[i].t.run(); done.push(opts[i].i); S.flags.bulmaTalks = done; }
  await backToWorld();
}

// ---------------------------------------------------------------- volta ao templo
CH.r2_return = async () => {
  S.flags.bulmaParty = 0;
  await stage('lookout', [{ id: 'yamcha', x: 260, face: 1 }, { id: 'bulma', x: 160, face: 1 }, { id: 'kami', x: 640, face: -1, prop: 'staff' }, { id: 'popo', x: 760, face: -1 }], { music: 'calm' });
  await say('kami', 'As sete. E faltando ainda meses para os Saiyajins. Muito bem, Yamcha.', 'happy');
  await say('popo', 'Mr. Popo apostou que você ia desistir na terceira.', 'normal');
  await say('yamcha', 'Todo mundo aposta contra mim!', 'angry');
  await say('popo', 'Mr. Popo perdeu. Mr. Popo está feliz em perder.', 'happy');
  await say('kami', 'Sinto em você um Ki muito diferente de quando chegou aqui. Mais calmo. Mais inteiro.', 'normal');
  await say('kami', 'Nos meses que restam, treine sozinho. Você já sabe como.', 'normal');
  await say('bulma', 'E eu guardo as esferas no cofre da Capsule. No dia, a gente chama o dragão e traz o Goku de volta.', 'determined');
  await say('bulma', 'Yamcha... foi uma boa viagem.', S.bulma >= 4 ? 'blush' : 'happy');
  await narr('Os meses passam. Yamcha treina no deserto, no mesmo lugar onde um dia foi bandido. Sozinho, mas não perdido.');
  setPower(3300);
  heal();
  await narr('Um ano depois do Raditz, duas cápsulas espaciais rasgam o céu.', { size: 30 });
  return 'r2_saiyans';
};

// ---------------------------------------------------------------- Saiyajins (rota 2)
CH.r2_saiyans = async () => {
  await chapterTitle('CAPÍTULO 2', 'O Lobo Chega na Hora', 2);
  await stage('battlefield', [
    { id: 'piccolo', x: 420, face: 1, pose: 'cross' }, { id: 'gohan', x: 340, face: 1, pose: 'idle' },
    { id: 'nappa', x: 760, face: -1, pose: 'stand' }, { id: 'vegeta', x: 680, face: -1, pose: 'cross' },
    { id: 'yamcha', key: 'yamcha', x: -80, alt: 140, face: 1, pose: 'fly' },
  ], { music: 'tension' });
  Cut.stage.groundFx.push({ kind: 'crater', x: 760, y: GROUND_Y + 14, r: 90 }, { kind: 'crater', x: 680, y: GROUND_Y + 14, r: 80 });
  await flyIn('yamcha', 260, 0, 1);
  await say(null, 'Yamcha chegou primeiro. Antes do Kuririn. Antes do Tenshinhan. Antes de todo mundo, exceto o Piccolo, que nunca dorme.', 'normal');
  await say('piccolo', 'Você? Chegou cedo?', 'shock');
  await say('yamcha', 'Eu juntei sete esferas no prazo. Chegar cedo virou um estilo de vida.', 'smug');
  await say('vegeta', `(Ele aperta o scouter.) ${plK()}? Num terráqueo? Interessante.`, 'normal');
  await say('nappa', 'Ele tem cicatriz na cara! Deve ser durão!', 'happy');
  await say('vegeta', 'Ele tem cara de quem... hm. Não. Esse não tem cara de quem morre primeiro.', 'normal');
  await say('yamcha', 'Obrigado! Eu acho!', 'happy');
  await narr('Kuririn, Tenshinhan e Chaozu chegam. Nappa planta os Saibamen.');
  await stage('battlefield', [
    { id: 'yamcha', x: 360, face: 1, pose: 'idle' }, { id: 'saibaman', key: 'sb', x: 620, face: -1, pose: 'idle', scale: 1.3 },
    { id: 'kuririn', x: 150, face: 1 }, { id: 'tenshinhan', x: 90, face: 1, pose: 'cross' }, { id: 'vegeta', x: 860, face: -1, pose: 'cross' },
  ], { music: 'tension' });
  await say('yamcha', 'Um bichinho verde, baixinho. Eu sonhei com você um ano inteiro. Sabe o que eu aprendi no sonho?', 'determined');
  await say('saibaman', 'Kiiiii!', 'normal');
  await say('yamcha', 'Que você gosta de abraço.', 'smug');
  pose('sb', 'dash'); await move('sb', { x: 400, alt: 30 }, .25, 'in');
  A('yamcha').ghostEvery = .03; await move('yamcha', { x: 200 }, .1); A('yamcha').ghostEvery = 0; Sfx.play('zanzoken');
  pose('sb', 'hitBig'); flash('#fff', 1); Sfx.play('boom'); shake(12, .7); fx({ kind: 'explosion', x: 400, y: 330, r: 160, dur: 1 }); A('sb').visible = false;
  await wait(.8);
  pose('yamcha', 'victory');
  await say('yamcha', 'Esse truque? Hoje não!', 'happy');
  await say('kuririn', 'Ele... desviou do abraço?! Como você sabia?!', 'shock');
  await say('yamcha', 'Um ano de pesadelos, Kuririn. Um ano.', 'determined');
  await say('vegeta', 'Hmph.', 'smug');
  await narr('Os outros Saibamen caem rápido. Mas então, Nappa entra na luta.');
  await stage('battlefield', [
    { id: 'nappa', x: 700, face: -1, pose: 'powerup' }, { id: 'piccolo', x: 420, face: 1, pose: 'kneel' }, { id: 'gohan', x: 340, face: 1, pose: 'kneel' },
    { id: 'yamcha', x: 220, face: 1, pose: 'hurt' }, { id: 'tenshinhan', x: 120, face: 1, pose: 'down' },
  ], { music: 'boss' });
  A('nappa').aura = '#ffd27a';
  await narr('Chaozu se sacrifica. Tenshinhan gasta a vida em um último Kikoho. Nappa ri de tudo.');
  await say('nappa', 'Agora o moleque!', 'happy');
  pose('nappa', 'fire1');
  await move('piccolo', { x: 370 }, .12);
  await beamFx('nappa', 400, 330, '#ffd04a', 50, .25); Sfx.play('boom'); flash('#fff', .8);
  pose('piccolo', 'down', 4);
  await say('gohan', 'SENHOR PICCOLO!', 'cry');
  await say('piccolo', 'Gohan... vive...', 'sad');
  await wait(1);
  await say('yamcha', '...', 'angry');
  pose('yamcha', 'powerup', 6); A('yamcha').aura = '#a8ecff'; Sfx.play('aura'); shake(10, 1);
  await say('yamcha', 'Eu cheguei cedo. Eu cheguei CEDO. E mesmo assim vocês continuam morrendo na minha frente.', 'angry', { shake: 6 });
  await say('yamcha', 'CHEGA!', 'angry', { shake: 12 });
  await say('nappa', 'Hein? O de cicatriz ainda quer brincar?', 'happy');
  setPower(4400);
  await say('vegeta', `(O scouter apita.) ${plK()} e... está subindo?!`, 'shock');
  heal();
  await fight({ enemies: [foe('nappa', PLV.nappa, chHP(1.3), { name: 'Nappa', boss: 1, xp: 500 })], bg: 'battlefield', noFlee: 1, music: 'boss', intro: 'Yamcha contra Nappa! Pelo Piccolo. Pelo Tenshinhan. Pelo Chaozu.',
    hint: 'O Nappa é forte, mas lento: você pode ganhar ações extras. Use Garra do Lobo, Kamehameha e Defender quando o Ki acabar.',
    onTurn: async (b, t) => { if (t === 3) await b.say('nappa', 'Por que esse verme não cai?! VEGETA, ELE NÃO CAI!', 'angry'); } });
  await stage('battlefield', [{ id: 'nappa', x: 700, face: -1, pose: 'kneel' }, { id: 'yamcha', x: 420, face: 1, pose: 'idle' }, { id: 'vegeta', x: 860, face: -1, pose: 'cross' }, { id: 'gohan', x: 240, face: 1, pose: 'kneel' }], { music: 'tension', noFade: true });
  await say('nappa', 'Vegeta... me ajuda... um terráqueo... me derrubou...', 'hurt');
  await say('vegeta', 'Um Saiyajin que perde para um terráqueo não merece viver.', 'angry');
  pose('vegeta', 'fire1'); await beamFx('vegeta', 700, 330, '#c07aff', 40, .2); Sfx.play('boom'); flash('#fff', .8); A('nappa').visible = false;
  await say('yamcha', 'Seu próprio parceiro...!', 'shock');
  await say('vegeta', 'Você. Terráqueo. Qual é o seu nome?', 'normal');
  await say('yamcha', 'Yamcha.', 'determined');
  await say('vegeta', 'Yamcha. Vou lembrar do nome do primeiro terráqueo que eu levei a sério. Por uns três segundos.', 'smug');
  heal();
  await fight({ enemies: [foe('vegeta', PLV.vegeta, 2000, { name: 'Vegeta', boss: 1, holdBack: .16, fixedActions: 1, immortal: 1, xp: 400 })], bg: 'battlefield', noFlee: 1, surviveTurns: 4, music: 'boss', intro: 'Sobreviva ao Vegeta (18 mil)! Aguente 4 turnos até o Goku chegar.',
    hint: 'O Vegeta tem mais de quatro vezes o seu poder: você não vai vencê-lo. Só precisa aguentar 4 turnos. Defenda quando a vida estiver baixa e use itens.',
    onTurn: async (b, t) => {
      if (t === 2) await b.say('vegeta', 'Interessante. Você não é forte. Mas não cai.', 'normal');
      if (t === 4) await b.say('yamcha', '(Vamos, Goku... a Bulma já devia ter chamado o dragão...)', 'hurt', { thought: true });
    } });
  await stage('battlefield', [{ id: 'yamcha', x: 380, face: 1, pose: 'kneel' }, { id: 'vegeta', x: 620, face: -1, pose: 'fire1' }], { music: 'tension', noFade: true });
  await say('vegeta', 'Chega de brincadeira. Adeus, Yamcha.', 'smug');
  Music.stop();
  addActor('goku', { key: 'goku', x: -60, alt: 100, face: 1, pose: 'fly' });
  await flyIn('goku', 480, 0, .35);
  pose('goku', 'block', 30); flash('#fff', .5); Sfx.play('block');
  Music.play('title');
  await say('goku', 'Desculpa a demora, Yamcha. A Bulma chamou o dragão bem na hora!', 'happy');
  await say('yamcha', 'Goku... você chegou atrasado.', 'hurt');
  await say('goku', 'É, eu sei! Hehe. Mas você chegou na hora, né? Você segurou eles. Todo mundo que ainda tá vivo... é por sua causa.', 'normal');
  await say('yamcha', '...As esferas. Valeu a pena juntar.', 'cry');
  return 'r2_oozaru';
};

CH.r2_oozaru = async () => {
  await narr('Goku e Vegeta lutam. O Kaioken contra o orgulho Saiyajin. Vegeta, encurralado, cria uma lua falsa e se transforma num macaco gigante.');
  await stage('wasteland', [{ id: 'oozaru', key: 'ooz', x: 720, face: -1, pose: 'idle', scale: 1.4 }, { id: 'goku', x: 640, face: 1, pose: 'down' }, { id: 'yamcha', x: 220, face: 1, pose: 'idle' }, { id: 'kuririn', x: 140, face: 1, pose: 'idle' }], { music: 'boss' });
  await say('kuririn', 'Yamcha! O rabo! A força dele vem do rabo!', 'shock');
  await say('yamcha', 'Então é isso que eu vou arrancar.', 'determined');
  S.player.hp = Math.max(S.player.hp, Math.round(S.player.maxHp * .7)); S.player.ki = S.player.maxKi;
  await fight({ enemies: [foe('oozaru', PLV.oozaru, 2000, { name: 'Vegeta (Oozaru)', boss: 1, holdBack: .12, fixedActions: 1, immortal: 1, xp: 300 })], allies: [ally('kuririn', PLV.kuririn_saiyan, 260)], bg: 'wasteland', surviveTurns: 2, noFlee: 1, intro: 'Distraia o Oozaru por 2 turnos para chegar à cauda!' });
  await stage('wasteland', [{ id: 'oozaru', key: 'ooz', x: 720, face: -1, pose: 'idle', scale: 1.4 }, { id: 'yamcha', x: 860, alt: 60, face: -1, pose: 'claw' }, { id: 'kuririn', x: 140, face: 1, pose: 'idle' }], { music: 'boss', noFade: true });
  await say('yamcha', 'GARRA DO LOBO!', 'angry');
  fx({ kind: 'wolf', x: 820, y: 360, s: 1.4, dur: .8 }); for (let i = 0; i < 4; i++) { fx({ kind: 'slash', x: 800 + i * 6, y: 360, s: 1.2, rot: i % 2 ? .6 : -.6, dur: .3 }); Sfx.play('punch'); await wait(.1); }
  await say('vegeta', 'GAAAAH! O MEU RABO!', 'hurt', { shake: 10 });
  S.flags.r2TailCut = 1;
  await narr('Vegeta encolhe. Dali em diante, a luta vira uma confusão de golpes. Vegeta, arrebentado, se arrasta até sua cápsula.');
  await stage('wasteland', [{ id: 'vegetaNT', key: 'vegeta', x: 760, face: -1, pose: 'hurt' }, { id: 'yamcha', x: 420, face: 1, pose: 'stand' }, { id: 'kuririn', x: 320, face: 1 }, { id: 'goku', x: 200, face: 1, pose: 'down' }], { music: 'sad' });
  await say('vegeta', 'Yamcha... Kakarotto... isso não acabou...', 'angry');
  await say('goku', 'Deixa ele ir, pessoal... eu quero lutar com ele de novo...', 'hurt');
  await say('yamcha', 'Você e esse seu jeito, Goku. Tá bom. Mas da próxima vez eu chego primeiro de novo, Vegeta.', 'determined');
  await say('vegeta', '...Hmph.', 'smug');
  Sfx.play('whoosh'); A('vegeta').setPose('fly'); await move('vegeta', { x: 1100, alt: 400 }, 1);
  await narr('No templo de Kami, o silêncio. Com a morte do Piccolo, Kami-Sama também se foi.');
  await stage('lookout', [{ id: 'yamcha', x: 400, face: 1, pose: 'kneel', prop: 'ball', ballStars: 7 }, { id: 'popo', x: 680, face: -1, pose: 'slump' }], { music: 'sad' });
  await say(null, '(Sobre o chão do templo, sete pedras redondas e cinzentas. As Esferas do Dragão.)', 'normal');
  await say('yamcha', 'Sete. Eu juntei as sete. O Pilaf, a dinossaura, os bandidos, a Chichi, a base, o beisebol, a caverna...', 'cry');
  await say('yamcha', 'E agora são pedras.', 'cry');
  await say('popo', 'Elas cumpriram o que precisavam cumprir. Trouxeram o Goku. Graças a você.', 'sad');
  await say('popo', 'E Kami-Sama pediu para Mr. Popo contar uma coisa. Kami-Sama não nasceu na Terra. Ele veio de um planeta chamado Namek.', 'normal');
  await say('popo', 'O povo de Namek também cria Esferas do Dragão. E as de lá não viraram pedra.', 'determined');
  await say('yamcha', 'Esferas... em outro planeta?! Então dá pra trazer o Piccolo, o Kami-Sama, o Tenshinhan e o Chaozu de volta!', 'shock');
  await say('popo', 'A nave de Kami-Sama ainda está guardada aqui. Mr. Popo vai entregá-la à moça do radar.', 'normal');
  await say('yamcha', 'A Bulma vai amar isso. Mais sete esferas. Eu vou juntar de novo, Mr. Popo. Nem que seja em outro planeta.', 'determined');
  return 'r1_hospital';
};

// sobrescreve o menu de campo para conversar com a Bulma na rota 2
const _fieldMenuOrig = fieldMenu;
fieldMenu = async function () {
  if (S && S.route === 'r2' && S.flags.bulmaParty && G.scene === World) {
    World.busy = true;
    const i = await UI.choose(['Conversar com a Bulma', 'Menu', 'Fechar'], { center: true, cancel: 2, w: 360 });
    World.busy = false;
    if (i === 0) { World.busy = true; await bulmaChat(); World.busy = false; return; }
    if (i === 2) return;
  }
  return _fieldMenuOrig();
};
