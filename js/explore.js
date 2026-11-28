'use strict';
// =====================================================================
//  EXPLORAÇÃO — mundo aberto entre os grandes eventos
//  Lugares para visitar, gente para conversar e desafios que deixam o
//  Yamcha mais forte. Cada época tem a sua lista de atividades (feitas uma
//  vez cada) e pedras de Ki escondidas, que aparecem no Sentir Ki.
//    year  — rota 1, o ano de espera pelos Saiyajins
//    free  — rotas 1 e 2, a semana antes da viagem a Namek
//    r3m   — rota 3, os seis meses no deserto
//    namek — rotas 1 e 2, enquanto o Goku se recupera na nave do Freeza
// =====================================================================

// ganho de poder de uma atividade: sobe o piso de poder do capítulo e mostra a diferença
function exGain(k, label) {
  const p = S.player, before = plOf(p);
  setPower((p.floor || before) * k);
  UI.toast(`${label || 'Treino concluído!'} Poder de luta: ${fmt(before)} → ${fmt(plOf(p))}`, { col: PAL.ki, dur: 3.6 });
  Sfx.play('levelup');
}
function exF(f) { return (S.player.floor || plOf(S.player)) * f; }
function exStage(bg, actors, o) { return stage(bg, [{ id: S.look || 'yamcha', key: 'yamcha', x: 260, face: 1 }].concat(actors || []), o); }
function korin(text, expr) { return say(null, text, expr || 'normal', { name: 'Mestre Korin' }); }

// ---------------------------------------------------------------- atividades na Terra
const EX_SPOTS = [
  { k: 'korin', at: 'tower', dx: 2, dy: 1, label: 'Torre Korin (escalar)', eras: ['year', 'free', 'r3m'], run: async era => {
    await exStage('sky', [], { music: 'calm' });
    A('yamcha').setPose('castUp');
    await say(null, '(A Torre Korin. Dizem que o Goku subiu tudo isso sem voar, quando era criança. Só com as mãos.)', 'normal');
    const c = await ask('yamcha', '(Voando são dez segundos. Escalando... o dia inteiro.)', ['Escalar sem voar, como o Goku', 'Voar até o topo']);
    if (c === 1) {
      await move('yamcha', { alt: 200 }, .6); A('yamcha').visible = false;
      await korin('Voando, é? Então não veio treinar, veio passear. Volte quando quiser subir de verdade.');
      await say('yamcha', 'Um gato falante me deu bronca. Que dia.', 'sweat');
      return false;
    }
    let grit = 0;
    for (const [txt0, opts] of [
      ['(Uma hora de escalada. Os braços já queimam.)', ['Continuar subindo', 'Descansar pendurado um pouco']],
      ['(Três horas. O chão sumiu. As nuvens estão abaixo dos pés.)', ['Não olhar pra baixo e subir', 'Olhar pra baixo']],
      ['(Seis horas. Os dedos sangram. O topo nem aparece.)', ['Subir gritando o nome dos golpes', 'Subir em silêncio, respirando']],
    ]) {
      const i = await ask('yamcha', txt0, opts);
      if (i === 0) { grit++; shake(3, .3); }
      else if (opts[1].startsWith('Olhar')) await say('yamcha', 'Ai. Não devia ter olhado. Ai, ai, ai.', 'shock');
      else if (opts[1].startsWith('Subir em')) { grit++; await say(null, '(No silêncio, Yamcha sente o próprio Ki subindo junto com ele.)', 'normal'); }
      await wait(.2);
    }
    await narr('No fim da tarde, uma mão cheia de calos agarra a borda do topo da Torre Korin.');
    await korin('Subiu tudo na mão. Hm. Mais devagar que o Goku. Mas subiu.', 'normal');
    await korin(era === 'free' ? 'Ouvi dizer que vocês vão pra outro planeta. Leve isso. E volte inteiro.' : 'Leve isso. Para o dia em que a coragem não bastar.');
    giveItem('senzu', 2);
    await say('yamcha', 'Duas Senzus! Obrigado, Mestre Korin! Posso descer voando agora?', 'happy');
    await korin('Pode. Até gato tem limite.');
    S.player.tec *= 1 + .02 * grit;
    exGain(1.05 + .01 * grit, 'Escalada concluída!');
    return true;
  } },
  { k: 'kame', at: 'kame', dx: -2, dy: 1, label: 'Kame House (visitar o Mestre Kame)', eras: ['year', 'free', 'r3m'], run: async era => {
    await exStage('kamehouse', [{ id: 'kame', x: 640, face: -1, pose: 'stand' }], { music: 'fun' });
    if (era === 'free') {
      await say('kame', 'Yamcha! Ouvi dizer que vocês vão para um tal de Namek. Outro planeta! No meu tempo, a gente achava longe ir até a Capital do Leste.', 'happy');
      await say('yamcha', 'O Goku vai junto. Vai dar tudo certo. Eu acho.', 'sweat');
      await say('kame', 'Escute um velho. Num planeta estranho, não ande sozinho e não confie em quem sorri demais.', 'normal');
      await say('kame', 'E leve isto. Bebidas energéticas. As revistas eu não empresto.', 'smug');
      giveItem('drink', 2);
      await gainXP(30);
      return true;
    }
    await say('kame', 'Ora, ora. O Yamcha. Veio aprender alguma coisa com este velho mestre?', 'happy');
    await say('yamcha', 'O Kami-Sama disse que eu devia ouvir os mais velhos. O senhor é o mais velho que eu conheço.', 'normal');
    await say('kame', 'Hohoho. Muito bem. A lição de hoje é a mais importante de todas. Escolha:', 'smug');
    const c = await ask('kame', 'O que um artista marcial precisa treinar primeiro?', ['"O corpo: força e resistência."', '"A velocidade: quem não é atingido não perde."', '"O Ki: o poder que vem de dentro."', '"Ver as revistas do mestre."']);
    if (c === 3) {
      await say('kame', 'HOHOHO! Garoto esperto! ...Não. Sai daqui. Elas são minhas.', 'angry');
      await say('yamcha', 'Valia a tentativa.', 'sweat');
      return false;
    }
    const [k, line] = [['str', 'Entregue leite pela ilha inteira, carregando o casco da tartaruga. Ida e volta. Até o sol se pôr.'],
      ['spd', 'Fuja do Umigame no raso. Se ele encostar em você, recomeça. Ele é lento, mas nunca desiste.'],
      ['kip', 'Sente-se na ponta da ilha e sinta o Ki das ondas. Uma por uma. Quando contar mil, me chame.']][c];
    await say('kame', line, 'normal');
    await narr(c === 0 ? 'Yamcha corre a ilha de ponta a ponta com um casco de cinquenta quilos nas costas. O Umigame ri dele o tempo todo.' : c === 1 ? 'O Umigame é mesmo lento. Mas ele tem uma paciência infinita. Yamcha só para quando cai de cara na areia.' : 'As ondas têm Ki. Pouquinho, mas têm. Na onda número seiscentos, Yamcha dorme. Na número mil, ele finalmente entende.');
    S.player[k] *= 1.08;
    await say('kame', 'Nada mal. Você sempre teve talento, Yamcha. O que faltava era teimosia. Parece que agora você achou.', 'happy');
    exGain(1.05, 'Lição do Mestre Kame!');
    return true;
  } },
  { k: 'paozu', at: 'goku', dx: 2, dy: 1, label: 'Monte Paozu (casa do Goku)', eras: ['year', 'free'], run: async era => {
    await exStage('mountain', [{ id: 'chichi', x: 640, face: -1, pose: 'hips' }], { music: 'fun' });
    if (era === 'free') {
      await say('chichi', 'Yamcha. Me diga que é mentira. Me diga que o Goku NÃO vai para outro planeta.', 'angry');
      await say('yamcha', 'É... mentira?', 'sweat');
      await say('chichi', 'Você é péssimo mentindo! Igual a ele!', 'angry');
      await say('chichi', 'Tome. Marmitas. Se o Goku passar fome nessa nave, a culpa é SUA.', 'determined');
      giveItem('food', 3);
      await say('yamcha', 'Pode deixar, Chichi. Eu trago ele de volta. Alimentado.', 'determined');
      await gainXP(30);
      return true;
    }
    await say('chichi', 'Você! Amigo do Goku! Você viu o meu Gohan? Aquele monstro verde levou o meu bebê!', 'cry');
    await say('yamcha', 'O Piccolo tá treinando ele. Ele vai ficar bem. Eu acho. Provavelmente.', 'sweat');
    await say('chichi', '"Provavelmente"?! ...E pra piorar, tem um dinossauro roubando a minha horta toda noite!', 'angry');
    addActor('dino', { key: 'dino', x: 1040, face: -1, pose: 'idle', scale: 1.6 }); Sfx.play('fall'); shake(5, .5);
    await walk('dino', 820, .8);
    await say('chichi', 'É ELE! Faça alguma coisa, você não é lutador?!', 'angry');
    heal();
    const r = await fight({ enemies: [foe('dino', exF(.85), chHP(1.3), { name: 'Dinossauro Ladrão de Horta', xp: 70 })], bg: 'mountain', noFlee: 1, canLeave: 1, intro: 'O dinossauro não quer largar as cenouras da Chichi!' });
    if (r === 'leave') return false;
    await exStage('mountain', [{ id: 'chichi', x: 640, face: -1, pose: 'stand' }], { music: 'fun', noFade: true });
    await say('chichi', 'Hmph. Obrigada. Leve isso. E se encontrar o Gohan, diga que a mãe mandou ele ESTUDAR.', 'normal');
    giveItem('food', 2);
    exGain(1.05, 'Horta salva!');
    return true;
  } },
  { k: 'hideout', at: 'hideout', dx: 0, dy: 2, label: 'Esconderijo do Deserto (antigo lar)', eras: ['year', 'free', 'r3m'], run: async () => {
    await exStage('desert', [{ id: 'bandit', key: 'b1', x: 620, face: -1, pose: 'cross' }, { id: 'bandit2', key: 'b2', x: 720, face: -1, pose: 'hips' }, { id: 'bandit', key: 'b3', x: 820, face: -1, pose: 'idle' }], { music: 'tension' });
    await say('yamcha', 'O meu antigo esconderijo... ocupado por uma gangue nova. Que falta de respeito com a tradição.', 'normal');
    await say('bandit2', 'Ei, cabeludo! Esse deserto tem dono agora. Somos os Novos Lobos do Deserto!', 'smug');
    await say('yamcha', 'Novos Lobos? Eu ERA o Lobo do Deserto. O original. Com direitos autorais.', 'angry');
    await say('bandit', 'Hahaha! O original fugia de mulher! Todo mundo conhece a história!', 'happy');
    await say('yamcha', '...Isso não está na lenda oficial.', 'sweat');
    heal();
    const r = await fight({ enemies: [foe('bandit', exF(.42), chHP(.55), { name: 'Novo Lobo' }), foe('bandit2', exF(.6), chHP(.8), { name: 'Chefe dos Novos Lobos' }), foe('bandit', exF(.42), chHP(.55), { name: 'Novo Lobo' })], bg: 'desert', noFlee: 1, canLeave: 1, intro: 'Os "Novos Lobos do Deserto" contra o original!' });
    if (r === 'leave') return false;
    await exStage('desert', [{ id: 'puar', x: 420, face: -1, scale: 1.2 }], { music: 'fun', noFade: true });
    await say('puar', 'Yamcha! Eu vi tudo lá de cima! Você foi incrível! Eles fugiram chorando!', 'happy');
    await say('yamcha', 'Puar! Olha, o nosso esconderijo. Ainda tem a minha cama de pedra.', 'happy');
    await say('puar', 'E o seu esconderijo de dinheiro atrás da pedra solta!', 'happy');
    S.zeni = (S.zeni || 0) + 300; UI.toast('+300 zeni (as economias do bandido)', { col: PAL.hi });
    exGain(1.05, 'O deserto é seu de novo!');
    return true;
  } },
  { k: 'tourney', at: 'stadium', dx: -3, dy: 2, label: 'Torneio de rua da Capital do Leste', eras: ['year', 'free', 'r3m'], run: async () => {
    await exStage('stadium', [{ id: 'pitcher', key: 'host', x: 700, face: -1, pose: 'hips' }], { music: 'fun' });
    await say('pitcher', 'Senhoras e senhores! O Torneio de Rua da Capital do Leste! Três lutas seguidas, sem descanso! O prêmio: oitocentos zeni!', 'happy', { name: 'Apresentador' });
    await say('yamcha', 'Três lutas sem descanso. Isso é praticamente a minha vida.', 'determined');
    heal();
    const rounds = [
      { id: 'bandit2', f: .6, hp: .8, name: 'Brutamontes Gonzo', intro: 'Primeira luta: o Brutamontes Gonzo!' },
      { id: 'pitcher', f: .75, hp: .9, name: 'Arremessador Relâmpago', intro: 'Segunda luta: o Arremessador Relâmpago!' },
      { id: 'garra', f: .92, hp: 1.2, name: 'Campeão Mascarado', intro: 'A final: o invicto Campeão Mascarado!' },
    ];
    for (const rd of rounds) {
      const r = await fight({ enemies: [foe(rd.id, exF(rd.f), chHP(rd.hp), { name: rd.name, xp: 45 })], bg: 'stadium', noFlee: 1, canLeave: 1, intro: rd.intro });
      if (r === 'leave') return false;
      S.player.ki = Math.min(S.player.maxKi, S.player.ki + S.player.maxKi * .3);
    }
    await exStage('stadium', [{ id: 'pitcher', key: 'host', x: 700, face: -1, pose: 'victory' }], { music: 'fun', noFade: true });
    A('yamcha').setPose('victory');
    await say('pitcher', 'O CAMPEÃO É... YAMCHA! O Lobo do Deserto!', 'happy', { name: 'Apresentador' });
    await say('yamcha', 'Finalmente um torneio em que eu não caio na primeira luta!', 'happy');
    S.zeni = (S.zeni || 0) + 800; UI.toast('+800 zeni (prêmio do torneio)', { col: PAL.hi });
    exGain(1.07, 'Campeão do torneio de rua!');
    return true;
  } },
  { k: 'volcano', at: 'volcano', dx: 3, dy: 1, label: 'Ilha Vulcânica (a fera da lava)', eras: ['year', 'free', 'r3m'], run: async () => {
    const r2 = S.route === 'r2';
    await exStage('volcano', [{ id: 'dino', key: 'rex', x: 720, face: -1, pose: 'idle', scale: 2 }], { music: 'boss' });
    A('rex').spec = variant('dino', { name: 'T-Rex Vermelho', col: '#c8503a' });
    if (r2) await say('yamcha', 'Esse é... o filhote da Mamãe Dinossauro?! Ele cresceu! E ele quer... brincar?', 'shock');
    else await say('yamcha', 'A fera da Ilha Vulcânica. Dizem que nenhum lutador ficou de pé depois de encarar ela.', 'determined');
    Sfx.play('boom'); shake(8, .8);
    heal();
    const r = await fight({ enemies: [foe('dino', exF(1.0), chHP(1.9), { name: r2 ? 'Filhote (agora gigante)' : 'T-Rex Vermelho', col: '#c8503a', boss: 1, xp: 150 })], bg: 'volcano', noFlee: 1, canLeave: 1, intro: r2 ? 'O "filhote" quer brincar. Brincar dele é bem bruto.' : 'A fera da lava ataca!' });
    if (r === 'leave') return false;
    await exStage('volcano', [{ id: 'dino', key: 'rex', x: 720, face: -1, pose: 'down', scale: 2 }], { music: 'fun', noFade: true });
    await say('yamcha', r2 ? 'Bom garoto. Bom garoto gigante. Diz pra sua mãe que eu mandei um abraço.' : 'Nenhum lutador ficou de pé? Agora ficou um. Meio torto, mas ficou.', 'happy');
    exGain(1.08, 'A fera foi vencida!');
    return true;
  } },
  { k: 'rrbase', at: 'rr', dx: 2, dy: 2, label: 'Base abandonada da Red Ribbon', eras: ['year', 'free', 'r3m'], run: async () => {
    await exStage('snow', [{ id: 'robot', key: 'r1', x: 640, face: -1, pose: 'idle' }, { id: 'robot', key: 'r2', x: 780, face: -1, pose: 'idle' }], { music: 'tension' });
    await say('yamcha', 'A velha base da Red Ribbon. O Goku destruiu esse exército inteiro quando era criança. Sozinho.', 'normal');
    await say(null, 'ROBÔ: INTRUSO. PROTOCOLO DE DEFESA ATIVADO.', 'normal', { name: 'Robô de Guarda' });
    await say('yamcha', 'Ele deixou alguns de lembrança.', 'sweat');
    heal();
    const r = await fight({ enemies: [foe('robot', exF(.7), chHP(1), { name: 'Robô de Guarda RR' }), foe('robot', exF(.7), chHP(1), { name: 'Robô de Guarda RR' })], bg: 'snow', noFlee: 1, canLeave: 1, intro: 'Os guardas da base ainda funcionam!' });
    if (r === 'leave') return false;
    await narr('Nos depósitos da base, Yamcha encontra suprimentos lacrados. Ainda dentro da validade. Mais ou menos.');
    giveItem('bandage', 2); giveItem('drink', 1);
    exGain(1.05, 'Base vasculhada!');
    return true;
  } },
  { k: 'cave', at: 'cave', dx: 0, dy: 2, label: 'Caverna dos Ecos (meditar)', eras: ['year', 'free', 'r3m'], run: async era => {
    await exStage('cave', [], { music: 'sad' });
    A('yamcha').setPose('meditate');
    await say(null, '(Na Caverna dos Ecos, cada pensamento volta mais alto. Até os que a gente não quer ouvir.)', 'normal');
    const qs = era === 'free'
      ? [['"...Você ficou deitado numa cratera enquanto os outros morriam..."', ['"Fiquei. E vou carregar isso."', '"Eu não podia fazer nada."']],
        ['"...Em Namek você vai ser o mais fraco de novo..."', ['"Talvez. Mas eu vou estar lá."', '"Cala a boca, eco."']]]
      : [['"...Você chegou atrasado. Sempre chega atrasado..."', ['"Cheguei. E agora eu chego cedo."', '"Ninguém é perfeito."']],
        ['"...Os Saiyajins vão te matar primeiro..."', ['"Então eles vão ter que me alcançar."', '"...Provavelmente."']]];
    let calm = 0;
    for (const [q, opts] of qs) {
      await say(null, q, 'normal', { name: 'Eco' });
      const i = await ask('yamcha', '(Responder ao eco...)', opts);
      if (i === 0) calm++;
      await say(null, i === 0 ? '(O eco fica mais baixo. Quase um sussurro.)' : '(O eco ri. A caverna inteira ri junto.)', 'normal');
    }
    await narr(calm >= 2 ? 'Quando sai da caverna, Yamcha percebe que o silêncio não assusta mais.' : 'Quando sai da caverna, Yamcha ainda ouve os ecos. Mas ouve um pouco mais longe.');
    S.player.kip *= 1.04 + .03 * calm; S.player.maxKi += 10;
    exGain(1.04 + .01 * calm, 'Meditação concluída!');
    return true;
  } },
  { k: 'castle', at: 'castle', dx: 0, dy: 2, label: 'Castelo do Pilaf', eras: ['year', 'free', 'r3m'], run: async () => {
    await exStage('pilaf', [{ id: 'pilaf', x: 560, face: -1, pose: 'hips' }, { id: 'mai', x: 660, face: -1 }, { id: 'shu', x: 740, face: -1 }], { music: 'fun' });
    await say('pilaf', 'VOCÊ! O bandido do deserto! Chegou na hora de ver a minha nova obra-prima!', 'smug');
    await say('yamcha', 'Pilaf. Você ainda tá tentando dominar o mundo?', 'sweat');
    await say('pilaf', 'Ainda?! SEMPRE! E agora com o Robô Pilaf Mark III! Shu, Mai, LIGUEM!', 'angry');
    await say('shu', 'Senhor, o manual tá em outra língua...', 'sweat');
    await say('mai', 'Aperta todos os botões.', 'normal');
    heal();
    const r = await fight({ enemies: [foe('pilafbot', exF(.85), chHP(1.5), { name: 'Robô Pilaf Mark III', boss: 1, xp: 90 })], bg: 'pilaf', noFlee: 1, canLeave: 1, intro: 'O Robô Pilaf Mark III! (Com todos os botões apertados.)' });
    if (r === 'leave') return false;
    await exStage('pilaf', [{ id: 'pilaf', x: 560, face: -1, pose: 'cry' }], { music: 'fun', noFade: true });
    await say('pilaf', 'O meu Mark III... Leve o dinheiro! Leve tudo! Só não conte pra ninguém que um bandido me venceu de novo!', 'cry');
    S.zeni = (S.zeni || 0) + 500; UI.toast('+500 zeni (indenização do Pilaf)', { col: PAL.hi });
    exGain(1.05, 'O Mark III virou sucata!');
    return true;
  } },
  { k: 'bulma', at: 'capsule', dx: -2, dy: 2, label: 'Corporação Cápsula (visitar a Bulma)', eras: ['year'], run: async () => {
    await exStage('lab', [{ id: 'bulma', x: 640, face: -1, pose: 'hips' }], { music: 'fun' });
    await say('bulma', 'Olha quem saiu do templo flutuante! Tá mais magro. O Mr. Popo não te alimenta?', 'smug');
    await say('yamcha', 'Sopa de vassoura. Todo dia. Eu não sinto mais o gosto de nada.', 'sad');
    await say('bulma', 'Coitado. Toma: cápsulas de comida, bandagens e uma bebida que o meu pai jura que dá energia. Não pergunte o que tem dentro.', 'happy');
    giveItem('food', 2); giveItem('bandage', 2);
    const c = await ask('bulma', 'E aí... você vai lutar mesmo contra esses Saiyajins?', ['"Vou. E vou voltar."', '"Vou. Mas se eu não voltar, foi um prazer."']);
    if (c === 0) { await say('bulma', 'Acho bom. Você me deve um jantar.', 'blush'); S.bulma = (S.bulma || 0) + 1; }
    else await say('bulma', 'Nem brinca com isso, Yamcha.', 'sad');
    await gainXP(30);
    return true;
  } },
];

// pedras de Ki: concentrações de energia escondidas (aparecem no Sentir Ki)
const EX_STONES = {
  earth: [[30, 2], [41, 9], [49, 29], [21, 37], [66, 51], [69, 25]],
  namek: [[9, 5], [17, 38], [58, 22]],
};
OBJ_DRAW.kistone = (c, o, t) => {
  const p = .6 + Math.sin(t * 3 + o.x) * .4;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(o.px, o.py - 6, 2, o.px, o.py - 6, 26);
  g.addColorStop(0, `rgba(170,240,255,${.55 * p})`); g.addColorStop(1, 'rgba(170,240,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(o.px, o.py - 6, 26, 0, TAU); c.fill(); c.restore();
  poly(c, [[o.px - 8, o.py + 6], [o.px - 4, o.py - 14], [o.px + 3, o.py - 18], [o.px + 9, o.py + 6]], '#7ad8e8', OUT, 2);
  poly(c, [[o.px - 2, o.py - 12], [o.px + 2, o.py - 15], [o.px + 3, o.py - 4]], 'rgba(255,255,255,.8)');
};
function exStones(era) {
  const id = World.map.id;
  (EX_STONES[id] || []).forEach(([x, y], i) => {
    const key = `ks_${era}_${id}_${i}`;
    if (S.flags[key]) return;
    const o = World.add({ type: 'kistone', x, y, label: 'Pedra de Ki (absorver)', talk: async () => {
      S.flags[key] = 1; World.remove(o); World.kiSources = World.kiSources.filter(k => k.stone !== key);
      Sfx.play('charge'); flashWorld();
      S.player.maxKi += 5; S.player.ki = S.player.maxKi;
      exGain(1.03, 'Pedra de Ki absorvida!');
      saveGame();
    } });
    World.kiSources.push({ stone: key, power: 1, col: '#a8ecff', name: 'Uma energia parada', x, y, desc: 'Não é uma pessoa. É uma pedra que pulsa com Ki. Se eu chegar perto, talvez consiga absorver.' });
  });
}
function flashWorld() { UI.toast('O Ki da pedra entra pelas mãos do Yamcha!', { col: PAL.ki, dur: 2 }); }

// coloca as atividades de uma época no mapa atual
function exploreSpots(era) {
  for (const a of EX_SPOTS) {
    if (!a.eras.includes(era)) continue;
    const key = `ex_${era}_${a.k}`;
    if (S.flags[key]) continue;
    const p = POI[a.at];
    const o = World.add({ type: 'sign', x: p[0] + (a.dx || 0), y: p[1] + (a.dy == null ? 1 : a.dy), label: a.label, mark: true, talk: async () => {
      const done = await a.run(era);
      if (done !== false) { S.flags[key] = 1; World.remove(o); }
      await backToWorld();
      saveGame();
    } });
  }
  exStones(era);
}

// ---------------------------------------------------------------- hub da Terra
function exEarthSetup(era, depart) {
  World.enter('earth', S.map && S.map.id === 'earth' ? S.map.x : POI.home[0], S.map && S.map.id === 'earth' ? S.map.y : POI.home[1] + 1, { flying: S.map && S.map.flying });
  earthBase();
  World.enc = encTable(ENC_EARTH);
  S.respawn = { x: POI.home[0], y: POI.home[1] + 1 };
  World.add({ type: 'none', x: POI.apt[0], y: POI.apt[1] + 1, label: 'Apartamento do Yamcha (descansar e salvar)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
  exploreSpots(era);
  World.add({ type: 'sign', x: depart.x, y: depart.y, label: depart.label, talk: async () => {
    const left = EX_SPOTS.filter(a => a.eras.includes(era) && !S.flags[`ex_${era}_${a.k}`]).length;
    const i = await UI.choose([depart.yes, 'Ainda não (continuar explorando)'], { title: left ? `Ainda há ${left} lugar${left > 1 ? 'es' : ''} com "!" no mapa.` : 'Pronto para seguir?', center: true, cancel: 1, w: 560 });
    if (i === 0) Story.emit('explore', 'go');
  } });
  World.marker(depart.x, depart.y, depart.label);
  objective(depart.obj);
}
async function exploreHub(setup) {
  setup();
  const tip = 'Explore livremente: voe com F (ou + do numérico), procure os "!" no mapa e use Sentir Ki no MENU para achar as pedras de Ki escondidas.';
  if (!S.flags.exTip) { S.flags.exTip = 1; await UI.say(null, tip); }
  await Story.wait('explore');
  World.clearMarker();
}

CH.r1_year = async () => {
  await chapterTitle('INTERLÚDIO', 'O Ano de Espera', 2);
  await narr('Kami-Sama libera os guerreiros do templo nos meses que faltam. "Treinem onde quiserem. O mundo inteiro é um dojo."');
  await exploreHub(() => exEarthSetup('year', { x: POI.tower[0] - 2, y: POI.tower[1] + 1, label: 'Torre Korin: voltar ao templo e esperar os Saiyajins', yes: 'Voltar ao templo (os Saiyajins chegam)', obj: 'Treine pelo mundo. Para seguir: Torre Korin.' }));
  await narr('Os meses passam. Yamcha volta ao templo mais forte do que saiu.');
  heal();
  await narr('Um ano depois...', { size: 34 });
  return 'r1_saiyans';
};
CH.r1_free = async () => {
  await chapterTitle('INTERLÚDIO', 'Uma Semana na Terra', 3);
  await narr('O médico dá alta para o Yamcha. A nave do Goku ainda leva uma semana para ficar pronta. Uma semana livre: pouco tempo, mas dá pra treinar e se despedir.');
  await exploreHub(() => exEarthSetup('free', { x: POI.capsule[0] + 2, y: POI.capsule[1] + 2, label: 'Corporação Cápsula: partir para Namek', yes: 'Embarcar na nave com o Goku', obj: 'Explore e treine. Para partir: Corporação Cápsula.' }));
  return 'r1_ship';
};

// ---------------------------------------------------------------- Namek (rotas 1 e 2)
function exNamekSetup() {
  World.enter('namek', S.map && S.map.id === 'namek' ? S.map.x : 12, S.map && S.map.id === 'namek' ? S.map.y : 9, { flying: S.map && S.map.flying });
  World.enc = encTable(ENC_NAMEK);
  S.respawn = { x: 12, y: 9 };
  for (const [x, y] of [[42, 9], [46, 10], [44, 12]]) World.add({ type: 'namekhouse', x, y, solid: true, sw: 16, sh: 10 });
  World.add({ place: 'Aldeia de Moori', x: 44, y: 10, placeR: 6, type: 'none' });
  World.add({ type: 'freezaship', x: 48, y: 30, solid: true, sw: 40, sh: 14, place: 'Nave do Freeza', placeR: 6 });
  World.add({ type: 'pillar', x: 44, y: 5, solid: true, sw: 12, sh: 8, place: 'Casa do Grande Patriarca', placeR: 5 });
  World.add({ type: 'none', x: 12, y: 10, label: 'Acampamento (descansar e salvar)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
  for (const a of EX_NAMEK) {
    const key = `ex_namek_${a.k}`;
    if (S.flags[key]) continue;
    const o = World.add({ type: a.spec ? 'npc' : 'sign', spec: a.spec, x: a.x, y: a.y, solid: !!a.spec, face: -1, label: a.label, mark: true, talk: async () => {
      const done = await a.run();
      if (done !== false) { S.flags[key] = 1; World.remove(o); }
      await backToWorld();
      saveGame();
    } });
  }
  exStones('namek');
  World.kiSources.push(
    { spec: 'freeza1', power: 9, col: '#e3a6ff', name: 'Um Ki gelado e gigantesco', x: 48, y: 30, desc: `Uns quinhentos e trinta mil (o meu: ${fmt(plOf(S.player))}). E calmo. Calmo demais.`, expr: 'shock' },
    { spec: 'goku', power: 4, col: '#ffe9a0', name: 'O Ki do Goku', x: 49, y: 31, desc: 'Fraco, mas firme. Ele está se recuperando dentro da nave do Freeza.' },
    { spec: 'kuririn', power: 3, col: '#ffe9a0', name: 'Kuririn e Gohan', x: 44, y: 6, desc: 'Perto da casa do Grande Patriarca. Esperando por mim.' });
  World.add({ type: 'sign', x: 46, y: 7, label: 'Casa do Grande Patriarca: encontrar Kuririn e Gohan', talk: async () => {
    const left = EX_NAMEK.filter(a => !S.flags[`ex_namek_${a.k}`]).length;
    const i = await UI.choose(['Subir até a casa do Grande Patriarca', 'Ainda não (explorar Namek)'], { title: left ? `Ainda há ${left} lugar${left > 1 ? 'es' : ''} com "!" no mapa.` : 'Pronto para seguir?', center: true, cancel: 1, w: 560 });
    if (i === 0) Story.emit('explore', 'go');
  } });
  World.marker(46, 7, 'Casa do Grande Patriarca');
  objective('Explore Namek. Para seguir: casa do Grande Patriarca.');
}
const EX_NAMEK = [
  { k: 'village', x: 40, y: 11, spec: 'namekian', label: 'Aldeia de Moori (soldados atacando!)', run: async () => {
    await exStage('namek_village', [{ id: 'namekian', key: 'nk', x: 560, face: -1, pose: 'kneel' }, { id: 'soldier', key: 's1', x: 700, face: -1, pose: 'hips' }, { id: 'soldier2', key: 's2', x: 800, face: -1, pose: 'cross' }, { id: 'soldier', key: 's3', x: 880, face: -1, pose: 'idle' }], { music: 'tension' });
    await say('soldier2', 'Os velhos não querem entregar a esfera? Então a gente pega à força!', 'smug');
    await say('yamcha', 'Ei. Vocês três. Que tal pegar alguém do seu tamanho?', 'determined');
    const pl = fmt(Math.round(plOf(S.player) / 1000) * 1000);
    await say('soldier', `(O scouter apita.) ${pl}?! O de cabelo de vassoura tem ${pl}!`, 'shock');
    await say('soldier2', 'O seu scouter quebrou. Ninguém tem isso nesse planeta além do lorde Freeza e da Força Ginyu.', 'normal');
    await say('soldier', 'O meu marca mil e cem pra você. O seu marca quanto?', 'sweat');
    await say('soldier2', `...${pl}.`, 'shock');
    A('yamcha').ghostEvery = .02; Sfx.play('dash');
    for (const k of ['s1', 's2', 's3']) { const s = A(k); await move('yamcha', { x: s.x - 60 }, .07); A('yamcha').setPose('punch', 40); Sfx.play('heavy'); fx({ kind: 'impact', x: s.x, y: 330, r: 44, dur: .3 }); s.setPose('hitBig', 30); await move(k, { x: s.x + 140, alt: 60 }, .18); s.visible = false; }
    A('yamcha').ghostEvery = 0; A('yamcha').setPose('cross');
    await say('yamcha', `Mil e cem contra ${pl}. Quase fiquei com pena. Quase.`, 'smug');
    await say('namekian', 'Você... salvou a nossa aldeia. Um terráqueo, tão longe de casa.', 'happy', { name: 'Ancião Moori' });
    await say('namekian', 'Beba. É a água do nosso lago sagrado. Ela fortalece o Ki de quem tem o coração limpo.', 'normal', { name: 'Ancião Moori' });
    await say('yamcha', 'Coração limpo... eu era bandido. Isso conta?', 'sweat');
    await say('namekian', 'Contou. Você está brilhando.', 'happy', { name: 'Ancião Moori' });
    S.player.maxKi += 15; S.player.kip *= 1.05;
    exGain(1.05, 'Aldeia protegida!');
    return true;
  } },
  { k: 'patrol', x: 30, y: 26, label: 'Patrulha do Freeza (planalto)', run: async () => {
    await exStage('namek', [{ id: 'soldier2', key: 'a', x: 620, face: -1, pose: 'cross' }, { id: 'soldier2', key: 'b', x: 730, face: -1, pose: 'hips' }], { music: 'tension' });
    await say('soldier2', 'Fiquei sabendo que um terráqueo derrubou o Burter. Deve ter sido sorte.', 'smug', { name: 'Soldado de elite' });
    await say('yamcha', 'Foi sorte. Muita sorte. Ele tropeçou na minha mão umas quarenta vezes.', 'smug');
    heal();
    const r = await fight({ enemies: [foe('soldier2', 21000, chHP(.9), { name: 'Soldado de elite' }), foe('soldier2', 21000, chHP(.9), { name: 'Soldado de elite' }), foe('soldier', 18000, chHP(.8), { name: 'Batedor do Freeza' })], bg: 'namek', noFlee: 1, canLeave: 1, intro: 'A patrulha de elite do Freeza (cerca de 20 mil cada)!' });
    if (r === 'leave') return false;
    exGain(1.04, 'Patrulha derrotada!');
    return true;
  } },
  { k: 'lake', x: 28, y: 17, label: 'Planalto dos três sóis (meditar)', run: async () => {
    await exStage('namek_dark', [], { music: 'calm' });
    A('yamcha').setPose('meditate');
    await say(null, '(Em Namek nunca anoitece. Três sóis no céu. Yamcha fecha os olhos e procura os Kis do planeta.)', 'normal');
    await think('Kuririn... Gohan... o Vegeta, furioso como sempre... o Goku, fraquinho... e um Ki gelado, enorme, parado como um lago congelado.', 'shock');
    const x = Math.max(2, Math.round(PLV.freeza1 / plOf(S.player)));
    const c = await ask('yamcha', `(Aquele Ki gelado. Quinhentos e trinta mil. ${x} vezes o meu.)`, ['Medir a distância com calma', 'Tentar esquecer que ele existe']);
    if (c === 0) { await think(`${x} vezes. Sozinho eu não ganho. Mas o Goku segurou o Raditz pro Piccolo acertar... eu não preciso ganhar sozinho.`, 'determined'); S.player.tec *= 1.06; }
    else { await think('Esquecer. Esquecer. ...Não dá pra esquecer uma montanha de gelo.', 'sweat'); S.player.kip *= 1.04; }
    exGain(1.04, 'Meditação em Namek!');
    return true;
  } },
];
CH.sh_namek_free = async () => {
  await exploreHub(exNamekSetup);
  return 'sh_wish';
};
