'use strict';
// =====================================================================
//  PRÓLOGO — o atraso, o pesadelo e a escolha escondida
// =====================================================================

// Pontos de referência na Terra (coordenadas em tiles)
const POI = {
  home: [19, 19], apt: [19, 17], capsule: [25, 15], tower: [46, 25], kame: [70, 48], goku: [60, 13], waste: [69, 29],
  hideout: [25, 34], castle: [34, 9], rr: [38, 3], volcano: [6, 29], eastcity: [54, 38], stadium: [56, 37], cave: [48, 6], battle: [63, 33],
};

function earthBase(o) {
  o = o || {};
  const ruins = o.ruins;
  World.add({ type: 'apartment', x: POI.apt[0], y: POI.apt[1], solid: true, sw: 24, sh: 14, place: ruins ? 'Ruínas da Capital do Oeste' : 'Capital do Oeste', placeR: 7 });
  const blds = [[17, 14], [21, 13], [23, 20], [27, 18], [16, 19], [26, 21], [18, 22], [21, 23], [28, 14]];
  if (!ruins) for (const b of blds) World.add({ type: 'building', x: b[0], y: b[1], solid: true, sw: 22, sh: 12, col: pick(['#c8d4e0', '#e0d0c0', '#d0e0d0', '#e8e0f0']), h: (b[0] * 7 + b[1] * 3) % 30 });
  else for (const b of blds) World.add({ type: 'crater', x: b[0], y: b[1], r: 22 });
  if (!ruins) World.add({ type: 'shop', x: 22, y: 16, solid: true, sw: 22, sh: 12, label: 'Loja de Cápsulas', talk: () => shopMenu('LOJA DE CÁPSULAS') });
  World.add({ type: 'tower', x: POI.tower[0], y: POI.tower[1], solid: true, sw: 10, sh: 8, place: 'Torre Korin', placeR: 5 });
  World.add({ type: 'kamehouse', x: POI.kame[0], y: POI.kame[1], solid: true, sw: 20, sh: 12, place: 'Kame House', placeR: 4 });
  World.add({ type: 'dome', x: POI.goku[0], y: POI.goku[1], solid: true, sw: 22, sh: 12, place: 'Monte Paozu', placeR: 5 });
  World.add({ type: 'cave', x: POI.hideout[0], y: POI.hideout[1], solid: true, sw: 26, sh: 10, place: 'Esconderijo do Deserto', placeR: 4 });
  World.add({ type: 'stadium', x: POI.stadium[0], y: POI.stadium[1], solid: true, sw: 40, sh: 22, place: ruins ? 'Ruínas da Capital do Leste' : 'Capital do Leste', placeR: 6 });
  for (const b of [[52, 36], [58, 39], [53, 40]]) if (!ruins) World.add({ type: 'building', x: b[0], y: b[1], solid: true, sw: 22, sh: 12, col: '#d8d0c0' });
  World.add({ type: 'volcano', x: POI.volcano[0], y: POI.volcano[1] - 1, solid: true, sw: 36, sh: 14, place: 'Ilha Vulcânica', placeR: 4 });
  World.add({ type: 'castle', x: POI.castle[0], y: POI.castle[1], solid: true, sw: 36, sh: 14, place: 'Castelo do Pilaf', placeR: 4 });
  World.add({ type: 'rrbase', x: POI.rr[0], y: POI.rr[1], solid: true, sw: 34, sh: 14, place: 'Base abandonada', placeR: 4 });
  World.add({ type: 'cave', x: POI.cave[0], y: POI.cave[1], solid: true, sw: 26, sh: 10, col: '#6a6a7a', place: 'Caverna dos Ecos', placeR: 3 });
  for (const p of [[12, 22], [30, 26], [40, 30], [44, 20], [35, 18], [50, 31], [14, 26], [32, 30]]) World.add({ type: 'tree', x: p[0], y: p[1], col: ruins ? '#6a6a4a' : undefined });
  World.add({ place: 'Terras Áridas do Leste', x: POI.waste[0], y: POI.waste[1], placeR: 7, type: 'none' });
  OBJ_DRAW.none = () => { };
}

// ---------------------------------------------------------------- abertura
CH.prologue_intro = async () => {
  heal();
  await chapterTitle('PRÓLOGO', 'Atrasado', 4);
  Music.play('sad');
  await narr('Há algumas semanas, um guerreiro do espaço chamado Raditz chegou à Terra. Ele revelou que Goku não era deste planeta: era um Saiyajin. E levou o pequeno Gohan como refém.');
  await narr('Goku e Piccolo, inimigos de longa data, lutaram lado a lado. Raditz foi derrotado. Mas a vitória custou a vida de Goku.');
  await narr('E Yamcha?');
  await narr('Yamcha estava a caminho.');
  await stage('battlefield', [
    { id: 'kuririn', x: 470, face: -1, pose: 'slump' },
    { id: 'bulma', x: 560, face: -1, pose: 'stand' },
    { id: 'kame', x: 640, face: -1, pose: 'stand' },
    { id: 'piccolo', x: 840, face: -1, pose: 'cross' },
    { id: 'gohan', key: 'gohan', x: 790, face: -1, pose: 'down' },
    { id: 'yamcha', x: -80, alt: 160, visible: true, pose: 'fly' },
  ], { music: 'sad' });
  Cut.stage.groundFx.push({ kind: 'crater', x: 330, y: GROUND_Y + 10, r: 110 });
  await flyIn('yamcha', 220, 0, 1.0);
  Music.play('fun');
  pose('yamcha', 'victory');
  await say('yamcha', 'Cheguei! Cadê esse tal de Raditz? Pode deixar comigo, pessoal!', 'happy');
  emote('kuririn', '...'); emote('bulma', '...'); emote('kame', '...');
  await wait(1.2);
  pose('yamcha', 'stand');
  await say('yamcha', 'Que silêncio é esse? Ganhamos, né? Cadê o Goku? Já foi comer, aposto.', 'happy');
  Music.play('sad');
  face('kuririn', -1);
  await say('kuririn', 'Yamcha... O Goku segurou o Raditz pra que o Piccolo pudesse acertar os dois de uma vez.', 'sad');
  await say('kuririn', 'O Goku morreu.', 'sad');
  expr('yamcha', 'shock'); emote('yamcha', '!');
  await say('yamcha', 'O quê...?', 'shock');
  await walk('yamcha', 330, 1.4);
  pose('yamcha', 'kneel', 4);
  await wait(.8);
  await say('yamcha', 'Se eu tivesse saído mais cedo... Se eu tivesse chegado só uns minutos antes...', 'sad');
  await say('piccolo', 'Teria morrido também. Só que mais rápido.', 'smug');
  await say('kame', 'Ou teria atrapalhado o Goku na hora H. Já vi isso acontecer.', 'normal');
  await say('kuririn', 'Bom... você podia ter... sei lá... segurado o Raditz pela outra perna?', 'sweat');
  pose('bulma', 'hips');
  await say('bulma', 'Gente! Vocês não têm coração, não?!', 'angry');
  await say('yamcha', 'Obrigado, Bulma.', 'sad');
  await say('bulma', '...Mas é verdade que não ia mudar muita coisa.', 'normal');
  pose('yamcha', 'stand'); expr('yamcha', null);
  await say('yamcha', 'BULMA!', 'shock', { shake: 6 });
  const c1 = await ask('yamcha', '(Todos estão olhando pra mim...)', ['"Eu teria feito diferença!"', '"...Pelo menos eu teria tentado."', '"Eu podia ter segurado o casaco de alguém."']);
  if (c1 === 0) {
    await say('yamcha', 'Eu teria feito diferença! Eu treinei muito desde o último torneio!', 'angry');
    await say('piccolo', 'Treinou. Dá pra sentir. Seu Ki subiu de "inútil" para "quase inútil".', 'smug');
    await say('yamcha', 'Isso... isso é um elogio vindo de você, né?', 'sweat');
    await say('piccolo', 'Não.', 'normal');
  } else if (c1 === 1) {
    await say('yamcha', '...Pelo menos eu teria tentado.', 'sad');
    await say('kame', 'E isso conta, rapaz. Conta mais do que você imagina.', 'normal');
    await say('kame', 'O Goku nunca foi o mais forte de todos porque nasceu assim. Ele só nunca parou de tentar.', 'normal');
    S.flags.kameWisdom = 1;
  } else {
    await say('yamcha', 'Eu podia... ter segurado o casaco de alguém?', 'sweat');
    await say('kuririn', 'Hahaha! Viu? Esse é o espírito!', 'happy');
    await say('bulma', 'Yamcha, ninguém aqui usa casaco.', 'normal');
    await say('yamcha', 'Eu ia segurar mesmo assim. Por solidariedade.', 'sweat');
  }
  Music.play('tension');
  pose('piccolo', 'stand');
  await say('piccolo', 'Escutem. Antes de morrer, o Saiyajin falou de outros dois. Muito mais fortes que ele.', 'determined');
  await say('piccolo', 'Eles chegam em um ano. E vão vir atrás das Esferas do Dragão.', 'determined');
  await say('kuririn', 'Um ano...', 'shock');
  await say('piccolo', 'O garoto vem comigo. Ele tem um poder escondido que nem ele conhece. Eu vou arrancar esse poder dele.', 'smug');
  await say('bulma', 'Você não vai levar o Gohan a lugar nenhum!', 'angry');
  pose('piccolo', 'hover');
  const g = A('gohan'); g.alt = 0;
  await Promise.all([move('piccolo', { alt: 60, x: 820 }, .6), move('gohan', { alt: 50, x: 800 }, .6)]);
  pose('yamcha', 'idle');
  await say('yamcha', 'Ei! Aonde você pensa que vai com o filho do Goku?!', 'angry');
  face('piccolo', -1); emote('piccolo', '!'); Sfx.play('shock');
  A('piccolo').aura = '#f2ffe0';
  await say('piccolo', '...', 'angry');
  pose('yamcha', 'scratch');
  await say('yamcha', '...Boa viagem! Agasalha bem o menino, tá? Ele é friorento.', 'sweat');
  A('piccolo').aura = null;
  await Promise.all([flyOut('piccolo', 1100, 250, 1), flyOut('gohan', 1080, 240, 1)]);
  await say('kuririn', 'Você sabe que ele ia te matar com um dedo, né?', 'sweat');
  await say('yamcha', 'Eu sei. Eu senti. Foi um dedo bem ameaçador.', 'sweat');
  await say('kame', 'O Kami-Sama levou o corpo do Goku. Ele deve ter um plano. Ele sempre tem.', 'normal');
  // anoitecer
  await stage('dusk', [{ id: 'yamcha', x: 360, face: 1, pose: 'stand' }], { music: 'sad' });
  Cut.stage.groundFx.push({ kind: 'crater', x: 520, y: GROUND_Y + 10, r: 110 });
  await wait(1);
  await think('Goku... Desde o deserto, sempre foi você na frente. Eu sempre chegava depois.', 'sad');
  await think('No torneio. Na Red Ribbon. No Piccolo Daimaoh. Eu sempre cheguei atrasado. Ou nem cheguei.', 'sad');
  pose('yamcha', 'powerup', 6); aura('yamcha'); Sfx.play('aura');
  await say('yamcha', 'Dessa vez vai ser diferente. Dessa vez eu NÃO vou chegar atrasado.', 'determined');
  await wait(.6);
  return 'prologue_home';
};

CH.prologue_home = async () => {
  await narr('Algumas semanas depois...', { size: 34 });
  await stage('room', [
    { id: 'yamcha', x: 190, y: GROUND_Y - 30, face: 1, pose: 'down' },
    { id: 'puar', x: 520, face: -1, pose: 'idle', scale: 1.4 },
  ], { music: 'tension' });
  A('yamcha').shadow = false;
  emote('yamcha', 'zzz', 2);
  await wait(1.2);
  Cut.stage.tintCol = '#2a6a2a'; Cut.stage.tintA = .3; Sfx.play('shock');
  await say(null, '(Uma criatura verde e baixinha se aproxima... ela abre os braços... ela sorri...)', 'normal', { thought: true });
  flash('#fff', 1); Sfx.play('boom'); shake(10, .5);
  Cut.stage.tintA = 0;
  A('yamcha').y = GROUND_Y; pose('yamcha', 'block', 30);
  await say('yamcha', 'NÃO! SAI DE PERTO DE MIM, COISA VERDE!', 'shock', { shake: 8 });
  Music.play('fun');
  await say('puar', 'Yamcha! Você tava gritando de novo!', 'shock');
  pose('yamcha', 'stand');
  await say('yamcha', 'Tive aquele sonho de novo, Puar. Um bichinho verde, baixinho... ele me abraçava e...', 'sweat');
  await say('puar', 'E...?', 'normal');
  await say('yamcha', 'E aí eu acordava dentro de um buraco. Numa pose muito constrangedora.', 'sad');
  await say('puar', 'Que bicho é esse, afinal?', 'normal');
  await say('yamcha', 'Não faço a menor ideia. Mas eu odeio.', 'angry');
  await say('puar', 'Yamcha, faz três semanas que você não sai de casa. Você comeu macarrão instantâneo em todas as refeições.', 'sweat');
  await say('yamcha', 'Eu estava planejando.', 'determined');
  await say('puar', 'Você estava jogando videogame.', 'normal');
  pose('yamcha', 'scratch');
  await say('yamcha', 'Planejando NO videogame!', 'sweat');
  pose('yamcha', 'stand');
  const c = await ask('yamcha', 'Tá bom, tá bom. Eu sei que preciso fazer alguma coisa...', ['"Preciso ficar mais forte. De verdade."', '"Será que a Bulma sentiu minha falta?"', '"E se eu voltasse pro beisebol?"']);
  if (c === 0) {
    await say('puar', 'Então para de enrolar! O Kuririn passou aqui e disse que ia procurar alguém pra treinar ele. Alguém bem lá no alto.', 'happy');
    await say('yamcha', 'Lá no alto, é? Hm...', 'normal');
  } else if (c === 1) {
    await say('puar', 'Ela ligou ontem. Disse que tá trabalhando num radar novo e que você "continua sendo um bobo".', 'normal');
    pose('yamcha', 'victory');
    await say('yamcha', 'Ela sentiu minha falta!', 'happy');
    await say('puar', 'Não foi isso que eu disse.', 'sweat');
    pose('yamcha', 'stand');
    S.bulma += 1;
  } else {
    await say('puar', 'Beisebol?! Com dois alienígenas vindo destruir o planeta?!', 'shock');
    await say('yamcha', 'Era só uma ideia. Ninguém nessa casa tem senso de humor.', 'sweat');
  }
  await say('puar', 'Sabe, Yamcha... de vez em quando eu sinto uns arrepios. Lá pro leste. Um Ki pesado, sinistro. Você também sente, né?', 'sweat');
  await say('yamcha', 'Sentir o Ki dos outros... Nunca fui muito bom nisso. Talvez seja hora de praticar.', 'normal');
  await say('yamcha', 'Certo, Puar. Hora de sair dessa casa. O mundo não vai se salvar sozinho.', 'determined');
  await say('puar', 'Leva um casaco!', 'happy');
  return 'prologue_roam';
};

// ---------------------------------------------------------------- mapa livre
function setupPrologueEarth() {
  World.enter('earth', S.map && S.map.id === 'earth' ? S.map.x : POI.home[0], S.map && S.map.id === 'earth' ? S.map.y : POI.home[1], { flying: S.map && S.map.flying });
  earthBase();
  S.respawn = { x: POI.home[0], y: POI.home[1] };
  World.enc = encTable(ENC_EARTH);
  World.kiSources = [
    { spec: 'kuririn', power: 3, col: '#ffe9a0', name: 'Vários Kis conhecidos, bem no alto', x: POI.tower[0], y: POI.tower[1], desc: 'Kuririn... Tenshinhan... Chaozu. E outros dois Kis que eu não reconheço, calmos e enormes. Estão em cima da Torre Korin? Mais alto até.' },
    { spec: 'piccolo', power: 5, col: '#d8ff9a', name: 'Um Ki enorme e sinistro', x: POI.waste[0], y: POI.waste[1], desc: 'Esse Ki... é o Piccolo. E tem um Ki pequeno junto dele. Pequeno, mas estranho: às vezes ele dispara lá pra cima. O Gohan?', expr: 'sweat' },
    { spec: 'kame', power: 2, col: '#ffd27a', name: 'Um Ki tranquilo e safado', x: POI.kame[0], y: POI.kame[1], desc: 'Esse Ki relaxado, deitado numa espreguiçadeira, lendo revista... Mestre Kame.' },
    { spec: 'bulma', power: 1, col: '#ff9ad0', name: 'Um Ki pequenininho e muito irritado', x: POI.capsule[0], y: POI.capsule[1], desc: 'Pequeno, mas furioso com alguma coisa. Provavelmente comigo. É a Bulma.' },
    { spec: 'chichi', power: 2, col: '#ff6a6a', name: 'Um Ki furioso. Furioso de verdade.', x: POI.goku[0], y: POI.goku[1], desc: 'Nunca senti tanta raiva concentrada num Ki tão pequeno. Monte Paozu... é a Chichi.', expr: 'sweat' },
  ];
  // casa
  World.add({ type: 'none', x: POI.apt[0], y: POI.apt[1] + 1, label: 'Casa do Yamcha', talk: async () => {
    const i = await UI.choose(['Descansar (recupera tudo e salva)', 'Falar com o Puar', 'Sair'], { title: 'CASA DO YAMCHA', center: true, cancel: 2 });
    if (i === 0) { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); }
    else if (i === 1) {
      const lines = [
        ['Se quiser saber onde estão os outros, concentra e sente o Ki deles! Tá no menu, Yamcha. M de "Mestre do Ki".', 'happy'],
        ['A Bulma disse que o Kami-Sama mandou alguém pedir o radar dela. Coisa de esfera do dragão.', 'normal'],
        ['O Mestre Kame sempre sabe de tudo. Ele só não conta antes de pedir alguma coisa em troca.', 'sweat'],
        ['Voando com o Ki lá em cima você vai bem mais rápido. Mas atrai tudo quanto é bicho, hein!', 'normal'],
      ];
      const l = lines[(S.flags.puarTalk = ((S.flags.puarTalk || 0) + 1)) % lines.length];
      await UI.say('puar', l[0], { expr: l[1] });
    }
  } });
  // Capsule Corp
  World.add({ type: 'none', x: POI.capsule[0], y: POI.capsule[1] + 1, label: 'Capsule Corporation', talk: () => bulmaVisit() });
  // Kame House
  World.add({ type: 'none', x: POI.kame[0] - 1, y: POI.kame[1] + 1, label: 'Kame House', talk: () => kameVisit() });
  // Monte Paozu
  World.add({ type: 'none', x: POI.goku[0], y: POI.goku[1] + 1, label: 'Casa do Goku', talk: () => chichiVisit() });
  // esconderijo
  World.add({ type: 'none', x: POI.hideout[0], y: POI.hideout[1] + 1, label: 'Esconderijo antigo', talk: () => hideoutVisit() });
  // Torre Korin
  World.add({ type: 'none', x: POI.tower[0], y: POI.tower[1] + 1, label: 'Subir a Torre Korin', talk: async () => {
    const i = await UI.choose(['Voar até o topo', 'Agora não'], { center: true, cancel: 1 });
    if (i === 0) { await UI.fade(1, .4); enterLookout(); await UI.fade(0, .4); }
  } });
  // Piccolo e Gohan (rota 3)
  World.zones.push({ x: POI.waste[0], y: POI.waste[1], r: 3.2, fn: () => wastelandEncounter() });
  objective('Explore. Fale com as pessoas. Sinta o Ki (Menu).');
}
CH.prologue_roam = async () => {
  setupPrologueEarth();
  if (!S.flags.roamTip) {
    S.flags.roamTip = 1;
    await sleep(.6);
    UI.toast('Dica: F para voar · segure Shift para elevar o Ki · M para o menu', { col: PAL.ki, dur: 6 });
  }
  const route = await Story.wait('route');
  return route;
};

async function confirmPath() {
  return (await UI.choose(['Sim, seguir por aqui', 'Ainda não'], { title: 'Yamcha sente que esta decisão vai mudar tudo.', center: true, cancel: 1, w: 560 })) === 0;
}

// ---------------------------------------------------------------- visitas
async function bulmaVisit() {
  await stage('lab', [{ id: 'yamcha', x: 260, face: 1 }, { id: 'bulma', x: 640, face: -1, pose: 'hips' }], { music: 'fun' });
  const n = S.flags.bulmaVisits = (S.flags.bulmaVisits || 0) + 1;
  if (n === 1) {
    await say('bulma', 'Ora, ora. Olha quem resolveu sair da toca.', 'smug');
    await say('yamcha', 'Oi, Bulma! Eu estava... treinando. Mentalmente.', 'sweat');
    await say('bulma', 'O Puar me contou do videogame.', 'normal');
    await say('yamcha', 'Traidor...', 'sad');
    await say('bulma', 'Escuta, aconteceu uma coisa estranha ontem. Um sujeito de turbante apareceu aqui do nada, perguntando do meu Radar do Dragão.', 'normal');
    await say('bulma', 'Disse que o Kami-Sama está precisando de alguém pra reunir as esferas e que "ninguém lá em cima tem tempo". Esses deuses, hein? Nem pra mandar um e-mail.', 'angry');
    await say('yamcha', 'O Kami-Sama precisando de ajuda... Interessante.', 'normal');
    const c = await ask('bulma', 'E aí? Vai ficar parado aí me olhando ou vai fazer alguma coisa da vida?', ['"Eu vim te ver, ué."', '"Vou fazer alguma coisa da vida."', '"Posso ficar parado mais um pouquinho?"']);
    if (c === 0) { await say('bulma', '...Bobo.', 'blush'); S.bulma += 1; }
    else if (c === 1) { await say('bulma', 'Até que enfim! Vai, some daqui. Mas toma cuidado, tá?', 'happy'); }
    else { await say('bulma', 'Não.', 'angry'); await say('yamcha', 'Justo.', 'sweat'); }
  } else {
    await say('bulma', pick(['Você de novo? Achei que ia salvar o mundo.', 'Se veio pedir dinheiro, a resposta é não.', 'O radar novo tá quase pronto. Não toca em nada!']), 'normal');
    await say('yamcha', pick(['Só passei pra dar um oi.', 'Tô salvando! Aos pouquinhos.', 'Eu não ia tocar em nada!']), 'sweat');
  }
  await backToWorld();
}
async function kameVisit() {
  await stage('kamehouse', [{ id: 'yamcha', x: 220, face: 1 }, { id: 'kame', x: 620, face: -1 }], { music: 'fun' });
  const n = S.flags.kameVisits = (S.flags.kameVisits || 0) + 1;
  if (n === 1) {
    await say('kame', 'Yamcha! Que surpresa. Veio ler revista comigo?', 'happy');
    await say('yamcha', 'Não, mestre. Vim saber onde estão os outros.', 'normal');
    await say('kame', 'O Kuririn foi pro Templo do Kami-Sama, lá no céu, acima da Torre Korin. O Tenshinhan e o Chaozu foram junto.', 'normal');
    await say('kame', 'Disse que queria treinar com um deus. Esse menino sempre teve ambição.', 'normal');
    await say('yamcha', 'E o senhor? Não vai treinar?', 'normal');
    await say('kame', 'Eu estou treinando a arte da paciência. Muito difícil. Exige muitas horas deitado.', 'smug');
    await say('kame', 'Ah, e mais uma coisa. Você nunca foi bom em sentir o Ki dos outros. Concentre-se. Feche os olhos. Procure os Kis que você conhece.', 'normal');
    await say('kame', 'Às vezes o caminho certo é o que está brilhando mais forte. Às vezes é o mais assustador.', 'normal');
    S.items.senzu = (S.items.senzu || 0) + 1;
    UI.toast('Mestre Kame deu uma Senzu!', { col: PAL.hp });
    await say('kame', 'Toma. O Korin me deu umas sobrando. Agora, se me der licença, minha aula de aeróbica vai começar na TV.', 'happy');
  } else {
    await say('kame', pick(['Se o Kuririn perguntar, eu estou meditando.', 'Já sentiu o Ki dos outros? Use a cabeça, rapaz!', 'O Goku ia querer que vocês ficassem fortes. Não que ficassem aqui.']), 'normal');
  }
  await backToWorld();
}
async function chichiVisit() {
  await stage('mountain', [{ id: 'yamcha', x: 240, face: 1 }, { id: 'chichi', x: 620, face: -1, pose: 'hips' }], { music: 'tension' });
  const n = S.flags.chichiVisits = (S.flags.chichiVisits || 0) + 1;
  if (n === 1) {
    await say('chichi', 'VOCÊ!', 'angry', { shake: 6 });
    await say('yamcha', 'Eu? O que eu fiz?', 'shock');
    await say('chichi', 'Vocês todos! Deixaram o Goku morrer! E aquele demônio verde levou o meu Gohan pro leste!', 'angry');
    await say('chichi', 'Meu filho devia estar estudando! Ele ia ser um grande estudioso! E agora tá lá no meio do mato com um monstro!', 'cry');
    await say('yamcha', 'Chichi... eu sinto muito. De verdade. Eu cheguei tarde demais.', 'sad');
    await say('chichi', '...', 'sad');
    await say('chichi', 'Sai daqui antes que eu pegue a frigideira.', 'angry');
    await say('yamcha', 'Saindo!', 'sweat');
  } else await say('chichi', 'Se você não trouxe o meu Gohan, nem bate na porta!', 'angry');
  await backToWorld();
}
async function hideoutVisit() {
  await stage('desert', [{ id: 'yamcha', x: 380, face: 1 }, { id: 'puar', x: 220, face: 1, scale: 1.2, visible: false }], { music: 'calm' });
  if (!S.flags.hideout) {
    S.flags.hideout = 1;
    await say('yamcha', 'O meu velho esconderijo... Foi aqui que eu e o Puar roubávamos viajantes no deserto.', 'normal');
    await say('yamcha', 'Bons tempos. Tá, não eram bons tempos. Eram tempos de areia na cueca.', 'sweat');
    await say('yamcha', 'Foi aqui que eu conheci a Bulma. E um moleque de cauda que me deu uma surra com um bastão.', 'normal');
    await say('yamcha', 'Eu era o terror do deserto. E aí conheci o Goku... e virei o "amigo do Goku".', 'sad');
    pose('yamcha', 'powerup', 5); aura('yamcha');
    await say('yamcha', 'O Bandido do Deserto não fugia de ninguém. Tá na hora de lembrar quem eu era.', 'determined');
    UI.toast('Yamcha relembrou o passado. +30 XP', { col: PAL.hi });
    await gainXP(30);
  } else await say('yamcha', 'Ainda tem minha antiga placa: "CUIDADO: LOBO DO DESERTO". Eu mesmo pintei. Com erro de ortografia.', 'sweat');
  await backToWorld();
}

// ---------------------------------------------------------------- Templo de Kami (rotas 1 e 2)
function enterLookout() {
  World.enter('lookout', 14, 18);
  World.enc = null;
  World.add({ type: 'palace', x: 14, y: 7, solid: true, sw: 50, sh: 20 });
  for (const p of [[5, 9], [24, 9], [7, 15], [22, 15]]) World.add({ type: 'palm', x: p[0], y: p[1], solid: true, sw: 8, sh: 6 });
  World.npc('kami', 9, 3, () => kamiOverhear(), { face: 1, label: 'Ouvir a conversa' });
  World.npc('popo', 11, 3, () => kamiOverhear(), { face: -1, label: 'Ouvir a conversa' });
  World.npc('kuririn', 20, 12, () => trioTalk(), { face: 1, pose: 'idle' });
  World.npc('tenshinhan', 23, 11, () => trioTalk(), { face: -1, pose: 'idle' });
  World.npc('chaozu', 22, 14, () => trioTalk(), { face: -1, pose: 'idle' });
  World.add({ type: 'sign', x: 14, y: 19, label: 'Descer para a Terra', talk: async () => { await UI.fade(1, .4); setupPrologueEarth(); World.px = (POI.tower[0] + .5) * TS; World.py = (POI.tower[1] + 2.5) * TS; await UI.fade(0, .4); } });
  objective('O Templo de Kami-Sama. Explore.');
}
async function trioTalk() {
  await stage('lookout', [{ id: 'yamcha', x: 220, face: 1 }, { id: 'kuririn', x: 520, face: -1, pose: 'idle' }, { id: 'tenshinhan', x: 640, face: -1, pose: 'cross' }, { id: 'chaozu', x: 760, face: -1, alt: 30, pose: 'hover' }], { music: 'calm' });
  if (!S.flags.trioMet) {
    S.flags.trioMet = 1;
    await say('kuririn', 'Yamcha?! O que você tá fazendo aqui em cima?', 'shock');
    await say('tenshinhan', 'Achei que você tinha desistido de lutar.', 'normal');
    await say('chaozu', 'O Tenshinhan apostou que você ia virar jogador de beisebol.', 'happy');
    await say('yamcha', 'Vocês apostaram em mim?!', 'shock');
    await say('tenshinhan', 'Apostamos contra você. É diferente.', 'smug');
    await say('kuririn', 'O Kami-Sama e o Mr. Popo estão treinando a gente. É duro, mas a gente tá ficando forte de verdade!', 'happy');
  } else await say('kuririn', 'E aí, Yamcha? Decidiu?', 'normal');
  const c = await ask('yamcha', '(Treinar com eles, sob a supervisão do próprio Kami-Sama...)', ['"Contem comigo. Eu vou treinar com vocês!"', '"Só vim dar um oi."']);
  if (c === 0 && await confirmPath()) {
    await say('yamcha', 'Contem comigo. Eu vou treinar com vocês!', 'determined');
    await say('kuririn', 'Isso aí! O time tá completo!', 'happy');
    await say('tenshinhan', 'Hmph. Vamos ver quanto tempo você aguenta.', 'smug');
    Story.emit('route', 'r1_start');
    return;
  }
  await say('yamcha', 'Só vim dar um oi! Continuem, continuem.', 'sweat');
  await say('chaozu', 'Tchau, Yamcha!', 'happy');
  await backToWorld();
}
async function kamiOverhear() {
  await stage('lookout', [{ id: 'kami', x: 600, face: -1, prop: 'staff' }, { id: 'popo', x: 720, face: -1 }, { id: 'yamcha', x: 180, face: 1, alpha: 1 }], { music: 'calm' });
  if (!S.flags.overheard) {
    S.flags.overheard = 1;
    pose('yamcha', 'kneel', 0); emote('yamcha', '...');
    await say('kami', 'Mr. Popo... as Esferas do Dragão estão espalhadas pelo mundo outra vez. Se quisermos trazer o Goku de volta quando chegar a hora, alguém precisa reuni-las.', 'normal');
    await say('popo', 'Os três que treinam aqui não podem parar. E o Senhor não pode deixar o templo.', 'normal');
    await say('kami', 'A garota da Capsule Corporation tem o radar. Mas ela não pode ir sozinha. As esferas costumam cair em lugares perigosos.', 'sad');
    await say('kami', 'Precisaríamos de alguém disposto. Alguém que tivesse tempo...', 'normal');
    await say('popo', 'Alguém que não fosse fazer falta no treino.', 'normal');
    expr('yamcha', 'sweat');
    await think('Alguém que não ia fazer falta no treino... Por que eu senti que isso foi pra mim?', 'sweat');
  }
  const c = await ask('yamcha', '(Kami-Sama precisa de alguém para reunir as Esferas do Dragão...)', ['"Eu me voluntario!"', '(Ficar quieto)']);
  if (c === 0 && await confirmPath()) {
    pose('yamcha', 'stand'); A('yamcha').y = GROUND_Y;
    await say('yamcha', 'Eu me voluntario!', 'determined');
    face('kami', -1); emote('kami', '!'); emote('popo', '!');
    await say('popo', 'Ele estava escutando atrás da pilastra o tempo todo.', 'normal');
    await say('kami', 'Yamcha... Você sabe o que está pedindo? Sete esferas, espalhadas em lugares perigosos. Você vai treinar sozinho, sem a minha orientação.', 'normal');
    await say('yamcha', 'Eu sei. Mas eu tenho uma coisa que ninguém aqui tem.', 'determined');
    await say('kami', 'E o que seria?', 'normal');
    await say('yamcha', 'Tempo livre!', 'happy');
    await say('popo', 'Isso é verdade.', 'normal');
    Story.emit('route', 'r2_start');
    return;
  }
  await say('kami', 'Ah. Yamcha. Se veio treinar, junte-se aos outros no pátio.', 'normal');
  await backToWorld();
}

// ---------------------------------------------------------------- Terras Áridas (rota 3)
async function wastelandEncounter() {
  await stage('wasteland', [{ id: 'yamcha', x: -60, alt: 120, face: 1, pose: 'fly' }, { id: 'gohan', x: 620, face: -1, pose: 'kneel' }, { id: 'piccolo', x: 980, alt: 240, face: -1, pose: 'cross', visible: true }], { music: 'tension' });
  await flyIn('yamcha', 240, 0, 1);
  if (!S.flags.metGohan) {
    S.flags.metGohan = 1;
    emote('gohan', '!');
    await say('gohan', 'Q-quem é você? Você é do mal também?', 'shock');
    await say('yamcha', 'Calma, calma! Eu sou o Yamcha. Amigo do seu pai.', 'happy');
    await say('gohan', 'Amigo do papai? Eu... eu nunca ouvi falar de você.', 'normal');
    await say('yamcha', 'Ah. Nunca? Nem uma vez? Num jantar, numa história antes de dormir...?', 'sweat');
    await say('gohan', 'Ele falava muito do Kuririn.', 'normal');
    await say('yamcha', 'Claro que falava.', 'sad');
    await say('gohan', 'O senhor Piccolo me deixou aqui sozinho. Faz semanas. Tem dinossauros. E eu tô com fome.', 'cry');
    await say('yamcha', 'Semanas?! Sozinho?! Que tipo de babá faz isso?', 'angry');
  }
  const c = await ask('yamcha', '(O Ki do Piccolo está bem aqui perto. Observando...)', ['"Gohan, vem comigo. Eu te levo pra casa."', '"Aguenta firme, garoto. Eu volto depois."']);
  if (c === 0 && await confirmPath()) {
    await say('yamcha', 'Gohan, vem comigo. Eu te levo pra casa da sua mãe.', 'determined');
    await say('piccolo', 'Ninguém leva o garoto a lugar nenhum.', 'angry');
    Story.emit('route', 'r3_start');
    return;
  }
  await say('yamcha', 'Aguenta firme, garoto. Eu... volto depois.', 'sad');
  await say('gohan', 'Todo mundo diz isso...', 'cry');
  await backToWorld();
}
