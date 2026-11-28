'use strict';
// =====================================================================
//  CAPÍTULOS COMPARTILHADOS — Rotas 1 e 2 (Namek → futuro)
// =====================================================================
const isR2 = () => S.route === 'r2';
const rp = x => x * (isR2() ? 1.2 : 1);
// poder de luta do Yamcha arredondado para o milhar, do jeito que um scouter mostraria
function plK(v) { return fmt(Math.round((v == null ? plOf(S.player) : v) / 1000) * 1000); }

// ---------------------------------------------------------------- Namek
CH.sh_namek = async () => {
  await chapterTitle('CAPÍTULO 4', 'Namekusei', 4);
  S.portraits = { vegeta: 'vegetaN', gohan: 'gohanN', kuririn: 'kuririnN' };
  setPower(rp(70000));
  await narr('Em Namek, Vegeta caçou as Esferas do Dragão por conta própria. Freeza, o tirano do universo, também está aqui. E acabou de chamar a sua tropa de elite: a Força Ginyu.');
  await stage('namek', [
    { id: 'recoome', x: 600, face: -1, pose: 'hips' }, { id: 'jeice', x: 720, face: -1, pose: 'cross' }, { id: 'burter', x: 820, face: -1, pose: 'cross' },
    { id: 'vegetaN', key: 'vegeta', x: 360, face: 1, pose: 'kneel' }, { id: 'kuririnN', key: 'kuririn', x: 260, face: 1, pose: 'down' }, { id: 'gohanN', key: 'gohan', x: 180, face: 1, pose: 'kneel' },
  ], { music: 'boss' });
  await say('recoome', 'Ultra-mega-power-super-hiper RECOOME! Hahaha! Quem é o próximo pra brincar?', 'happy');
  await say('gohan', 'Ninguém mais consegue ficar de pé...', 'cry');
  await say('kuririn', 'Goku... onde você está...? Chega logo...', 'hurt');
  await say('vegeta', 'Pare de choramingar pelo Kakarotto, careca. Eu ainda não terminei.', 'angry');
  Music.stop(); await wait(.4);
  addActor('goku', { key: 'goku', x: -80, alt: 140, face: 1, pose: 'fly' });
  addActor('yamcha', { key: 'yamcha', x: -140, alt: 160, face: 1, pose: 'fly' });
  await Promise.all([flyIn('goku', 430, 0, .8), flyIn('yamcha', 360, 0, .9)]);
  Music.play('title');
  pose('goku', 'idle'); pose('yamcha', 'idle');
  await say('goku', 'Opa! Chegamos!', 'happy');
  await say('kuririn', 'Goku! E... Yamcha?! Você veio também?!', 'shock');
  await say('yamcha', 'Vim! E dessa vez cheguei na hora certa, não foi?', 'happy');
  await say('jeice', `(O scouter apita.) Esse de laranja tem só cinco mil. Mas o cabeludo de cicatriz... ${plK()}?!`, 'shock');
  await say('goku', 'Yamcha, esconde o Ki! Assim eles medem a gente!', 'sweat');
  await say('yamcha', 'Ah, era pra esconder? Ninguém me avisa nada!', 'sweat');
  await say('kuririn', `${plK()}... Yamcha, o seu Ki tá quase do tamanho do Ki do Goku!`, 'shock');
  await say('gohan', 'Uau! O senhor Yamcha ficou fortíssimo!', 'happy');
  emote('vegeta', 'anger');
  await say('vegeta', 'Um terráqueo... quase no nível de um Saiyajin. Aquele verme do deserto.', 'angry', { shake: 4 });
  await say('vegeta', 'Isso é um insulto a toda a minha raça.', 'angry');
  if (isR2()) await say('yamcha', 'Eu também senti saudade, Vegeta.', 'smug');
  else await say('yamcha', 'Também é bom te ver, Vegeta.', 'smug');
  await say('recoome', 'Mais dois! Que dia maravilhoso!', 'happy');
  A('goku').ghostEvery = .03; await move('goku', { x: 580 }, .12); pose('goku', 'punch', 30); Sfx.play('heavy'); shake(12, .5);
  fx({ kind: 'impact', x: 600, y: 320, r: 60, dur: .3 }); pose('recoome', 'hitBig', 30); await move('recoome', { x: 640 }, .15); pose('recoome', 'down', 10);
  A('goku').ghostEvery = 0;
  await say('jeice', 'O Recoome! Com um golpe só!', 'shock');
  await say('burter', 'Impossível! O scouter diz que esse aí tem só cinco mil!', 'shock');
  await say('goku', 'Yamcha, pega o azulão. Eu fico de olho no outro.', 'determined');
  await say('burter', 'Eu? Contra esse cabeludo? Ninguém te contou, terráqueo? Eu sou Burter, o guerreiro mais rápido do universo!', 'smug');
  await say('yamcha', 'Ninguém me contou, não. Mas obrigado pelo aviso.', 'sweat');
  await say('yamcha', 'Ótimo. Ótimo. É sempre eu com os rápidos.', 'sad');
  heal();
  await fight({ enemies: [foe('burter', PLV.burter, chHP(1.6), { name: 'Burter', xp: 300, boss: 1 })], bg: 'namek', noFlee: 1, intro: 'Burter jura que é o mais rápido do universo!', hint: 'Burter é veloz: cartas de COMBO e a Sokidan (que volta se errar) ajudam muito.' });
  await stage('namek', [
    { id: 'burter', x: 760, face: -1, pose: 'down' }, { id: 'yamcha', x: 500, face: 1, pose: 'victory' }, { id: 'goku', x: 380, face: 1, pose: 'stand' },
    { id: 'jeice', x: 860, face: -1, pose: 'block' },
  ], { music: 'fun', noFade: true });
  await say('yamcha', 'O mais rápido do universo... caiu pro mais atrasado da Terra! Eu inventei essa agora, hein!', 'happy');
  await say('jeice', 'Eu vou chamar o capitão!', 'shock');
  await flyOut('jeice', 1100, 300, .6);
  await narr('Pouco depois, o Capitão Ginyu chega. Ele tem uma técnica terrível: trocar de corpo com quem for mais forte.');
  await stage('namek', [
    { id: 'ginyu', x: 700, face: -1, pose: 'hips' }, { id: 'goku', x: 380, face: 1, pose: 'idle' }, { id: 'yamcha', x: 280, face: 1, pose: 'idle' },
  ], { music: 'tension' });
  await say('ginyu', 'Então são vocês que andam derrubando os meus rapazes. Hm. Deixem-me avaliar os corpos.', 'smug');
  emote('ginyu', '...'); await wait(.8);
  await say('ginyu', `(Olhando para Yamcha.) ${plK()}... nada mal para um terráqueo. Esse aí...`, 'normal');
  await say('yamcha', '!', 'shock');
  await say('ginyu', '...Não. Eu tenho padrões.', 'smug');
  await say('yamcha', 'EI! O que tem de errado com o meu corpo?!', 'angry', { shake: 5 });
  await say('ginyu', 'Cicatrizes, cabelo de vassoura e um Ki que parece estar pedindo desculpas.', 'normal');
  await say('goku', 'Hahahaha!', 'happy');
  await say('yamcha', 'Não ri, Goku!', 'angry');
  await say('goku', 'Hehe. Desculpa. Bom... então é comigo.', 'determined');
  pose('goku', 'powerup'); aura('goku'); Sfx.play('aura'); shake(8, .8);
  await say('ginyu', '(O scouter dispara.) Noventa mil... cento e vinte... CENTO E OITENTA MIL?!', 'shock');
  A('goku').aura = null; pose('goku', 'idle');
  await say('ginyu', 'Um corpo perfeito. Ele será MEU! MUDANÇA!', 'angry');
  Cut.stage.flashScreen('#e8a0ff', 1.2); Sfx.play('charge'); shake(8, .6);
  await wait(.6);
  // a troca: o rosto do Goku fala como o Ginyu, e o rosto do Ginyu fala como o Goku
  pose('goku', 'hips'); pose('ginyu', 'scratch');
  await say('ginyu', 'Ué? Por que eu tô roxo?! E com chifre?!', 'shock', { name: 'Goku (no corpo do Ginyu)' });
  await say('goku', 'Hahaha! Que corpo magnífico! Que poder! Agora ele é todo MEU!', 'smug', { name: 'Ginyu (no corpo do Goku)' });
  await say('yamcha', 'Ah, não. Ah, não, não, não. Goku, é você aí dentro do roxo?', 'shock');
  await say('ginyu', 'Sou eu, Yamcha! Eu acho! Esse corpo é muito esquisito! E a voz então...', 'sweat', { name: 'Goku (no corpo do Ginyu)' });
  await say('goku', 'Silêncio! Terráqueo, você vai conhecer o poder do Capitão Ginyu... no corpo mais forte do universo!', 'angry', { name: 'Ginyu (no corpo do Goku)' });
  heal();
  await fight({ enemies: [foe('goku', PLV.ginyu_corpo_goku, chHP(1.6), { name: 'Ginyu (no corpo do Goku)', xp: 320, boss: 1, techRate: .15 })], bg: 'namek', noFlee: 1, intro: 'Ginyu roubou o corpo do Goku! Mas ele não sabe usá-lo direito...',
    onTurn: async (b, t) => {
      if (t === 1) await b.say('yamcha', '(Sentindo o Ki dele... só uns vinte e três mil?! Ele não sabe usar o corpo do Goku!)', 'shock', { thought: true });
      if (t === 2) await b.say('goku', 'Por que esse corpo não obedece?! Que tipo de Saiyajin treina sem usar o Ki?!', 'angry', { name: 'Ginyu (no corpo do Goku)' });
    } });
  await stage('namek', [{ id: 'goku', key: 'ginyuGoku', x: 640, face: -1, pose: 'kneel' }, { id: 'ginyu', key: 'gokuGinyu', x: 300, face: 1, pose: 'idle' }, { id: 'yamcha', x: 200, face: 1, pose: 'idle' }, { id: 'vegetaN', key: 'vegeta', x: 860, face: -1, pose: 'cross' }], { music: 'fun', noFade: true });
  await say('goku', 'Impossível... Derrotado... com o corpo mais forte do universo...', 'hurt', { name: 'Ginyu (no corpo do Goku)' });
  await say('ginyu', 'Ei! Cuidado com o meu corpo, Yamcha! Eu vou precisar dele depois!', 'sweat', { name: 'Goku (no corpo do Ginyu)' });
  await narr('O que acontece em seguida é tão confuso que ninguém consegue explicar direito depois. Envolve Vegeta, um raio de troca de corpos, o Goku se jogando na frente... e um sapo.');
  await narr('No fim, cada um volta para o seu corpo. Menos o Capitão Ginyu, que passa o resto da vida pulando num brejo de Namek.');
  await stage('namek', [{ id: 'frog', x: 560, face: -1, pose: 'idle', scale: 2 }, { id: 'yamcha', x: 360, face: 1, pose: 'stand' }, { id: 'goku', x: 250, face: 1, pose: 'hurt' }], { music: 'fun' });
  await say('yamcha', 'Então... aquele sapo é o capitão?', 'sweat');
  await say('frog', 'Croac.', 'normal');
  await say('yamcha', 'E o corpo dele não quis o meu corpo. Que dia.', 'sad');
  await say('goku', 'Yamcha... eu acho que preciso deitar um pouco... o Ginyu estragou meu corpo...', 'hurt');
  pose('goku', 'down', 4);
  await say('yamcha', 'GOKU!', 'shock');
  await narr('Goku está gravemente ferido. Vegeta o leva para a nave do Freeza, onde há uma câmara de recuperação. Ele vai ficar lá por horas.');
  return 'sh_namek_free';
};

CH.sh_wish = async () => {
  await chapterTitle('CAPÍTULO 5', 'O Terceiro Desejo', 5);
  await stage('namek_village', [{ id: 'guru', key: 'guru', x: 620, face: -1, pose: 'sit', scale: 2.2 }, { id: 'kuririnN', key: 'kuririn', x: 300, face: 1 }, { id: 'yamcha', x: 200, face: 1 }, { id: 'gohanN', key: 'gohan', x: 380, face: 1 }], { music: 'namek' });
  await say('kuririn', 'O Grande Patriarca desbloqueou o poder escondido do Gohan e o meu! Yamcha, é a sua vez!', 'happy');
  await say('guru', 'Aproxime-se. Deixe-me tocar sua cabeça.', 'normal');
  await walk('yamcha', 520, 1);
  await say('guru', 'Hm... hmmm...', 'normal');
  await say('guru', 'Há muito pouco aqui.', 'normal');
  await say('yamcha', 'Muito obrigado. De verdade.', 'sad');
  await say('guru', 'Espere. Há algo escondido. Muito bem escondido. Atrás de uma camada grossa de... insegurança.', 'shock');
  await say('guru', 'E de uma camada de medo de bichinhos verdes.', 'normal');
  await say('kuririn', 'Hahaha! Ele te leu inteiro!', 'happy');
  pose('yamcha', 'powerup'); aura('yamcha'); Sfx.play('aura'); flash('#ffffff', .8); shake(10, 1);
  const plBefore = plOf(S.player); S.flags.plPreGuru = plBefore;
  setPower(rp(180000));
  await say('yamcha', 'O que... é isso? Eu me sinto... leve. Forte. É assim que o Goku se sente o tempo todo?', 'shock');
  UI.toast(`Poder de luta: ${fmt(plBefore)} → ${fmt(plOf(S.player))}`, { col: PAL.ki, dur: 4 });
  await say('guru', 'Esse poder sempre foi seu, rapaz. Você só nunca acreditou nele por tempo suficiente.', 'happy');
  await say('kuririn', 'Esse Ki... Yamcha, você passou do Goku de antes do Ginyu! Tá no nível do Kaioken dele!', 'shock');
  await say('gohan', 'O senhor Yamcha tá mais forte que o Vegeta de quando chegou aqui!', 'happy');
  await say('yamcha', 'Eu?! Mais forte que o... Alguém me belisca. Não, não belisca, eu tô sensível.', 'happy');
  A('yamcha').aura = null; pose('yamcha', 'stand');
  await narr('Com a ajuda do pequeno Dende, eles invocam o dragão de Namek, Porunga, enquanto Vegeta cochila na nave do Freeza.');
  await stage('namek_dark', [
    { id: 'dende', x: 330, face: 1 }, { id: 'kuririnN', key: 'kuririn', x: 250, face: 1 }, { id: 'gohanN', key: 'gohan', x: 180, face: 1 }, { id: 'yamcha', x: 420, face: 1 },
  ], { music: 'tension' });
  const dr = fx({ kind: 'custom', layer: 0, draw: (c, f, k, st) => drawDragon(c, 700, 260, .9, st.t, '#3fae4a', 'porunga') });
  Sfx.play('dragon'); shake(6, 1.4);
  await say(null, 'PORUNGA: Digam seus desejos. Eu concederei três.', 'normal', { name: 'Porunga', big: true });
  await say('dende', 'Primeiro desejo: trazer de volta o senhor Piccolo!', 'determined');
  await say(null, 'PORUNGA: Desejo concedido.', 'normal', { name: 'Porunga' });
  await say('gohan', 'Segundo desejo: trazer o senhor Piccolo para Namek!', 'determined');
  await say(null, 'PORUNGA: Desejo concedido.', 'normal', { name: 'Porunga' });
  await say('kuririn', 'Agora o terceiro... o que a gente pede?', 'normal');
  Sfx.play('whoosh');
  addActor('vegetaN', { key: 'vegeta', x: 1050, alt: 200, face: -1, pose: 'fly' });
  await flyIn('vegeta', 760, 0, .6);
  await say('vegeta', 'O QUE VOCÊS PENSAM QUE ESTÃO FAZENDO COM AS MINHAS ESFERAS?!', 'angry', { shake: 8 });
  await say('vegeta', 'O último desejo é meu. Imortalidade. Saiam da frente.', 'angry');
  await say('kuririn', 'Ele vai pedir pra ser imortal! Se isso acontecer, ninguém mais segura ele!', 'shock');
  const c = await ask('yamcha', '(O Kuririn precisa de tempo pra pensar num pedido. Alguém precisa segurar o Vegeta.)', ['"Kuririn, faz o pedido. Eu seguro ele."', '"Por que SEMPRE eu?"']);
  if (c === 1) { await say('yamcha', 'Por que SEMPRE eu?!', 'sweat'); await say('kuririn', 'PORQUE VOCÊ TÁ MAIS PERTO!', 'angry'); await say('yamcha', 'Justo.', 'sweat'); }
  pose('yamcha', 'idle');
  await say('yamcha', 'Kuririn, faz o pedido. Eu seguro ele.', 'determined');
  if (isR2()) await say('vegeta', 'Você de novo. O verme que derrubou o Nappa. Hoje não tem Kakarotto pra te salvar.', 'smug');
  else await say('vegeta', 'Você? VOCÊ vai me segurar? O verme do Saibaman?', 'smug');
  emote('vegeta', '!');
  await say('vegeta', `...Espera. Esse Ki. ${plK()}?! Hoje cedo você tinha ${plK(S.flags.plPreGuru || 70000)}! De onde veio isso, verme?!`, 'angry', { shake: 6 });
  await say('yamcha', 'Um velhinho tocou na minha cabeça.', 'normal');
  await say('vegeta', 'Eu passei a vida inteira lutando pra ficar forte... e você ganha poder porque um velho fez CAFUNÉ?!', 'angry', { shake: 8 });
  await say('vegeta', 'Eu odeio este planeta. Eu odeio esta raça. E eu odeio VOCÊ em particular.', 'angry');
  await say('yamcha', 'Eu não preciso te vencer. Eu só preciso chegar na hora. E eu cheguei.', 'determined');
  heal();
  await fight({ enemies: [foe('vegetaN', PLV.vegeta_zenkai, 1200, { name: 'Vegeta', boss: 1, holdBack: .22, fixedActions: 1, immortal: 1, xp: 450 })], bg: 'namek_dark', surviveTurns: 3, noFlee: 1, intro: 'Segure o Vegeta (250 mil depois do zenkai) por 3 turnos!',
    hint: 'Você não precisa vencer: aguente 3 turnos. A Sokidan: Algema prende o Vegeta por uma rodada inteira.',
    onTurn: async (b, t) => {
      if (t === 2) await b.say('kuririn', 'Pensa, Kuririn, pensa! O que a gente pode pedir...?', 'sweat');
      if (t === 3) await b.say('vegeta', 'Por que você não cai?! POR QUE VOCÊ NÃO CAI?!', 'angry');
    } });
  await stage('namek_dark', [
    { id: 'dende', x: 330, face: 1 }, { id: 'kuririnN', key: 'kuririn', x: 250, face: 1 }, { id: 'gohanN', key: 'gohan', x: 180, face: 1 },
    { id: 'yamcha', x: 560, face: 1, pose: 'kneel' }, { id: 'vegetaN', key: 'vegeta', x: 720, face: -1, pose: 'idle' },
  ], { music: 'tension', noFade: true });
  fx({ kind: 'custom', layer: 0, draw: (c, f, k, st) => drawDragon(c, 700, 260, .9, st.t, '#3fae4a', 'porunga') });
  await say('kuririn', 'JÁ SEI! Terceiro desejo: CURE O GOKU! Cure todos os ferimentos do Goku!', 'determined');
  await say(null, 'PORUNGA: Desejo concedido.', 'normal', { name: 'Porunga', big: true });
  flash('#fff', 1); Sfx.play('ding');
  await say('vegeta', 'NÃÃÃÃO! A MINHA IMORTALIDADE!', 'angry', { shake: 10 });
  await say('vegeta', 'Você... VOCÊ, verme! Você roubou a minha imortalidade!', 'angry');
  pose('yamcha', 'stand');
  await say('yamcha', 'Eu chamo isso de "chegar na hora".', 'smug');
  S.flags.thirdWish = 1;
  await narr('O Grande Patriarca, já muito velho, falece. As Esferas de Namek viram pedra. E então, o céu de Namek fica pesado.');
  Music.play('boss');
  addActor('freeza1', { key: 'freeza', x: 1050, alt: 120, face: -1, pose: 'hover' });
  await flyIn('freeza', 860, 30, 1.2, false);
  await say('freeza1', 'Que espetáculo interessante. Um dragão... e nenhum desejo para mim.', 'smug');
  await say('freeza1', 'Quem de vocês fez o último pedido? Eu gostaria de agradecer pessoalmente. Devagar.', 'smug');
  await say('vegeta', 'Freeza...', 'shock');
  return 'sh_freeza';
};

CH.sh_freeza = async () => {
  await chapterTitle('CAPÍTULO 6', 'O Imperador do Universo', 6);
  await stage('namek', [
    { id: 'freeza1', key: 'freeza', x: 760, face: -1, pose: 'hover', alt: 20 }, { id: 'vegetaN', key: 'vegeta', x: 520, face: 1, pose: 'idle' },
    { id: 'yamcha', x: 400, face: 1, pose: 'idle' }, { id: 'kuririnN', key: 'kuririn', x: 300, face: 1, pose: 'idle' }, { id: 'gohanN', key: 'gohan', x: 220, face: 1, pose: 'idle' },
  ], { music: 'boss' });
  await say('vegeta', 'Seus vermes, prestem atenção. Separados, vamos todos morrer. Juntos, vamos morrer um pouco mais devagar.', 'determined');
  await say('yamcha', 'Que discurso motivacional.', 'sweat');
  await say('freeza1', 'Vegeta. Sempre tão dramático. Vamos acabar logo com isso. Eu vou mostrar a vocês a minha segunda forma.', 'smug');
  flash('#e3a6ff', 1); Sfx.play('aura'); shake(14, 1.2);
  A('freeza').spec = spec('freeza2'); A('freeza').scale = 1.8;
  await say('freeza2', 'Meu poder agora passa de um milhão. Mas fiquem tranquilos: eu prometo ser rápido.', 'smug');
  await say('kuririn', 'Um... milhão...?', 'cry');
  await think(`${fmt(plOf(S.player))}. Hoje de manhã eu me achei o máximo. Um milhão...`, 'shock');
  Sfx.play('whoosh');
  addActor('piccolo', { key: 'piccolo', x: -80, alt: 150, face: 1, pose: 'fly' });
  await flyIn('piccolo', 600, 0, .5);
  await say('piccolo', 'Desculpem a demora.', 'smug');
  await say('gohan', 'SENHOR PICCOLO!', 'happy');
  await say('piccolo', 'Eu me fundi com um guerreiro de Namek chamado Nail. Não sou mais o Piccolo que vocês conheciam. Nem o Kami. Nem o Nail.', 'determined');
  await say('piccolo', '...A partir de agora, eu sou o Piccolo.', 'smug');
  await say('yamcha', 'Não mudou muito.', 'normal');
  emote('piccolo', 'anger');
  await say('piccolo', '...', 'angry');
  await say('kuririn', '(Cochichando.) Yamcha, ele tá te encarando.', 'sweat');
  // o terceiro desejo curou o Goku: ele chega cedo
  Music.stop(); await wait(.3);
  addActor('goku', { key: 'goku', x: -80, alt: 120, face: 1, pose: 'fly' });
  Sfx.play('whoosh'); await flyIn('goku', 470, 0, .5);
  Music.play('title'); pose('goku', 'idle');
  await say('goku', 'Pessoal! O dragão me curou! Hehe, eu tô novinho em folha!', 'happy');
  await say('yamcha', 'O terceiro desejo! Kuririn, você é um gênio!', 'happy');
  await say('kuririn', 'Eu sei! Quer dizer... foi sorte. Mas eu sei!', 'happy');
  pose('goku', 'powerup'); aura('goku'); Sfx.play('aura'); shake(10, 1);
  await say('freeza2', '(O scouter estoura.) Esse Ki... TRÊS MILHÕES?! Um macaco de classe baixa?!', 'shock');
  await say('vegeta', 'Kakarotto... ficou mais forte depois de quase morrer. Como um Saiyajin de verdade.', 'angry');
  await say('vegeta', `Primeiro o verme do deserto chega a ${plK()}... agora você... EU sou o príncipe dos Saiyajins!`, 'angry', { shake: 5 });
  A('goku').aura = null; pose('goku', 'idle');
  await say('goku', 'Freeza. Agora é com a gente.', 'determined');
  await say('yamcha', '(Eu não vou conseguir machucar um milhão. Mas eu treinei a vida toda pra isso: segurar quem é mais forte.)', 'determined', { thought: true });
  heal();
  if (!S.player.techs.includes('soktrap')) learnTech('soktrap');
  await fight({
    enemies: [foe('freeza2', PLV.freeza2, chHP(2.2), { name: 'Freeza (2ª forma)', boss: 1, holdBack: .3, aiFocus: 'strongest', fixedActions: 2, immortal: 1, xp: 700 })],
    allies: [ally('goku', PLV.goku_curado, 650, { minHp: 1 }), ally('piccolo', PLV.piccolo_nail, 520, { minHp: 1 })], bg: 'namek', noFlee: 1,
    intro: 'Goku, Piccolo e Yamcha contra a segunda forma de Freeza!',
    hint: 'O Freeza tem mais de cinco vezes o seu poder: seus golpes quase não o ferem. Quem causa dano é o Goku. Prenda o Freeza com a Sokidan: Algema (carta especial) para que os golpes dos aliados entrem em cheio, e use itens para se manter vivo.',
    hpEvents: [{ unit: 'freeza2', below: .45, fn: async b => {
      await b.say('freeza2', 'Chega! Vocês vão ver a minha forma final... Eu vou me transformar!', 'angry', { shake: 6 });
      await b.say('vegeta', 'Não deixem! Ataquem agora, enquanto ele ainda está fraco!', 'angry');
      await b.say('goku', 'Espera, Vegeta. Deixa ele se transformar.', 'determined');
      await b.say('vegeta', 'VOCÊ ENLOUQUECEU, KAKAROTTO?!', 'angry', { shake: 6 });
      await b.say('goku', 'Eu quero lutar com o Freeza mais forte. Se não for assim, não vale.', 'normal');
      await b.say('yamcha', 'Goku... essa é a coisa mais Goku que você já disse. E olha que você já disse muita coisa.', 'sweat');
      b.end('win');
    } }],
  });
  await stage('namek', [
    { id: 'freeza2', key: 'freeza', x: 780, face: -1, pose: 'powerup', scale: 1.8 }, { id: 'goku', x: 520, face: 1, pose: 'idle' }, { id: 'piccolo', x: 600, face: 1, pose: 'cross' },
    { id: 'yamcha', x: 430, face: 1, pose: 'idle' }, { id: 'vegetaN', key: 'vegeta', x: 340, face: 1, pose: 'cross' }, { id: 'kuririnN', key: 'kuririn', x: 240, face: 1, pose: 'idle' }, { id: 'gohanN', key: 'gohan', x: 160, face: 1, pose: 'idle' },
  ], { music: 'boss' });
  aura('freeza', '#e3a6ff'); Sfx.play('aura'); shake(14, 1.5); flash('#e3a6ff', 1);
  await narr('Freeza se transforma mais uma vez. E outra. A cada forma, o poder dele cresce. Na forma final, ele parece menor, mais liso... e muito mais assustador.');
  A('freeza').spec = spec('freezaF'); A('freeza').scale = 1.4; A('freeza').aura = null; pose('freeza', 'cross');
  await say('freezaF', 'Este é o meu verdadeiro eu. Quase ninguém viu e sobreviveu para contar.', 'smug');
  await say('freezaF', 'E não se preocupem: eu vou usar só a metade do meu poder. Seria um desperdício acabar rápido demais.', 'smug');
  await say('piccolo', 'Metade... e mesmo assim é mais do que eu já senti em qualquer lugar.', 'shock');
  await narr('Vegeta e Piccolo atacam juntos. Freeza nem se vira: com um movimento de cauda, manda os dois para longe.');
  await stage('namek', [
    { id: 'freezaF', key: 'freeza', x: 760, face: -1, pose: 'cross', alt: 0 }, { id: 'piccolo', x: 560, face: 1, pose: 'kneel' }, { id: 'goku', x: 470, face: 1, pose: 'idle' },
    { id: 'yamcha', x: 400, face: 1, pose: 'hurt' }, { id: 'vegetaN', key: 'vegeta', x: 300, face: 1, pose: 'kneel' }, { id: 'kuririnN', key: 'kuririn', x: 200, face: 1, pose: 'down' },
  ], { music: 'boss' });
  await say('freezaF', 'Comecemos pelo baixinho careca.', 'smug');
  pose('freeza', 'finger');
  const c = await ask('yamcha', '(O dedo do Freeza está apontado para o Kuririn caído.)', ['Me jogar na frente!', 'Gritar para o Kuririn desviar']);
  if (c === 0) {
    A('yamcha').ghostEvery = .03; await move('yamcha', { x: 240 }, .12); A('yamcha').ghostEvery = 0;
    await beamFx('freeza', 250, 330, '#ff6ad8', 8, .1);
    pose('yamcha', 'hitBig', 30); flash('#fff', .6); shake(8, .4); await move('yamcha', { x: 160 }, .2); pose('yamcha', 'kneel', 6);
    await say('yamcha', 'Gah...! Ninguém... morre... hoje...', 'hurt');
    await say('kuririn', 'Yamcha! Você...', 'cry');
    S.flags.savedKuririn = 1;
  } else {
    await say('yamcha', 'KURIRIN, ROLA PRO LADO!', 'shock', { shake: 6 });
    await beamFx('freeza', 220, 380, '#ff6ad8', 8, .1);
    pose('kuririn', 'kneel', 20); await move('kuririn', { x: 140 }, .2);
    await say('kuririn', 'Passou raspando! Raspando MESMO! Perdi três cabelos! Ah, não, espera...', 'sweat');
  }
  await say('freezaF', 'Hmph. Que irritante.', 'angry');
  await say('goku', 'Freeza! O seu adversário sou eu!', 'angry');
  pose('goku', 'powerup'); aura('goku', '#ff3a3a'); Sfx.play('aura'); shake(16, 1.2); flash('#ff3a3a', .8);
  await say('goku', 'KAIOKEN... VINTE VEZES!!!', 'angry', { shake: 12 });
  await say('vegeta', 'Vinte vezes?! Esse idiota vai se rasgar ao meio!', 'shock');
  await say('freezaF', 'Ora, ora... sessenta milhões. Exatamente a metade do meu poder. Agora ficou interessante.', 'smug');
  await say('yamcha', 'Goku. Eu não consigo bater nele. Mas eu consigo segurar ele. Me arruma uma abertura.', 'determined');
  await say('goku', 'Hehe. Eu sabia que você ia dizer isso. Vamos, Yamcha!', 'happy');
  heal();
  if (!S.player.techs.includes('soktrap')) learnTech('soktrap');
  await fight({
    enemies: [foe('freezaF', freezaPct(50), chHP(1.8), { name: 'Freeza (forma final)', boss: 1, holdBack: .3, aiFocus: 'strongest', fixedActions: 2, xp: 1500 })],
    allies: [ally('goku', PLV.goku_curado, 750, { kaioken: 20, minHp: 1 })], bg: 'namek', noFlee: 1, music: 'boss',
    intro: 'Goku (Kaioken x20) e Yamcha contra o Freeza!',
    hint: 'O Freeza está muito acima de você: a sua função é prender. A Sokidan: Algema (carta especial) segura o Freeza por uma rodada inteira: ele não age, não desvia e não bloqueia, e o Kaioken x20 do Goku entra em cheio.',
    hpEvents: [
      { unit: 'freezaF', below: .55, key: 'f100', fn: async (b, u) => {
        await b.say('freezaF', 'Chega de brincadeira. Vou mostrar a vocês... CEM POR CENTO do meu poder!', 'angry', { shake: 8 });
        u.buffs.power = { mul: 2, turns: 99 }; delete u.buffs.heldCD; Sfx.play('aura'); b.flashA = 1;
        await b.say('goku', 'Cento e vinte milhões... o dobro do meu Kaioken!', 'shock');
        await b.say('yamcha', 'Ele tava se segurando esse tempo todo?! Que tipo de vilão faz isso?!', 'shock');
        await b.say('piccolo', '(Do chão.) Yamcha... a sua técnica... prenda ele... e nós acertamos todos ao mesmo tempo!', 'hurt');
        b.trapFinish = 1;
        b.player.ki = b.player.maxKi; b.player.minHp = 1; // o Yamcha junta todo o Ki que sobrou e não cai antes de lançar a Algema
        b.setMsg('Prenda o Freeza com a Sokidan: Algema!');
      } },
      { unit: 'freezaF', below: .1, key: 'fend', fn: async b => { b.end('win'); } },
    ],
    forceHand: b => b.trapFinish && !b.hand.some(cd => cd.tech === 'soktrap') ? [{ type: 'tec', tech: 'soktrap', star: 5, id: Math.random() }, ...b.hand.slice(0, 4)] : null,
    onPlayerTech: async (b, t, T) => {
      if (t === 'soktrap' && b.trapFinish && T && T.buffs.held) { await b.say('yamcha', 'PEGUEI! AGORA, PESSOAL! TODO MUNDO JUNTO!', 'determined', { shake: 6 }); b.end('win'); }
    },
  });
  // ataque combinado
  await stage('namek', [
    { id: 'freezaF', key: 'freeza', x: 760, face: -1, pose: 'shake' }, { id: 'goku', x: 440, face: 1, pose: 'charge' },
    { id: 'vegetaN', key: 'vegeta', x: 360, face: 1, pose: 'charge' }, { id: 'piccolo', x: 280, face: 1, pose: 'point' }, { id: 'yamcha', x: 540, face: 1, pose: 'castUp' },
  ], { music: 'title' });
  const ring = fx({ kind: 'custom', draw: (cc, f, k, st) => { const fz = A('freeza'); if (fz && fz.visible) { const [x, y] = fz.center(); drawHeldRings(cc, x, y, fz.bodyH() * .6, st.t); } } });
  await say('freezaF', 'Eu... não consigo me mexer?! Uma esfera de um verme está segurando o IMPERADOR DO UNIVERSO?!', 'angry', { shake: 6 });
  await say('yamcha', 'Alguns segundos. É tudo o que eu consigo. Então não desperdicem!', 'determined', { shake: 4 });
  await say('vegeta', 'Confiar a minha vida a esse verme é a coisa mais insana que eu já fiz.', 'normal');
  fx({ kind: 'bigtext', text: 'KAMEHAMEHA! GALICK HO! MAKANKOSAPPO!', x: 480, y: 110, size: 40, dur: 2.2, layer: 2 });
  pose('goku', 'fire'); pose('vegeta', 'fire'); pose('piccolo', 'finger');
  await Promise.all([beamFx('goku', 760, 320, '#7fd0ff', 50, .3), beamFx('vegeta', 760, 330, '#c07aff', 46, .3), beamFx('piccolo', 760, 310, '#fff2a0', 22, .3)]);
  Cut.stage.removeFx(ring);
  Cut.stage.flashScreen('#fff', 1.4); Sfx.play('boom'); shake(20, 1.4);
  fx({ kind: 'explosion', x: 760, y: 320, r: 260, dur: 1.6 });
  A('freeza').visible = false;
  await wait(1.5);
  await say(null, 'Quando a luz se apaga, não há mais Freeza.', 'normal');
  await say('goku', 'Acabou...', 'normal');
  await say('vegeta', 'Eu queria ter dado o golpe final sozinho. Mas... não foi uma vitória ruim.', 'smug');
  await say('piccolo', 'Yamcha. Aquela esfera. Foi ela que prendeu o Freeza. Que técnica era aquela?', 'normal');
  await say('yamcha', 'Eu tive a ideia quando soube como você e o Goku venceram o Raditz. O Goku segurou ele por trás e você acertou os dois.', 'normal');
  await say('yamcha', 'Eu nunca vou ser o mais forte. Então eu vinha treinando uma técnica pra prender um adversário muito mais poderoso. Só por alguns segundos.', 'determined');
  await say('yamcha', 'E alguns segundos bastam... quando do seu lado tem o Goku, o Vegeta e o Piccolo.', 'happy');
  await say('piccolo', '...Hmph. Nada mal, bandido.', 'smug');
  await say('goku', 'Hehe! Eu disse que três segundos era muita coisa!', 'happy');
  await narr('Namek, ferida pela batalha, começa a desmoronar. Os guerreiros fogem na nave do próprio Freeza, levando os namekuseijins sobreviventes.');
  await narr('Pela primeira vez em muito tempo, eles voltam para casa sem precisar enterrar ninguém.');
  heal();
  return 'sh_virus';
};

// ---------------------------------------------------------------- a doença
CH.sh_virus = async () => {
  await chapterTitle('CAPÍTULO 7', 'O Coração de Goku', 7);
  S.portraits = {};
  await narr('Meses de paz. O Kuririn arruma uma namorada. O Gohan volta a estudar. O Vegeta fica na Terra, emburrado, treinando sozinho no deserto.');
  await narr('E então, numa manhã qualquer, o Goku cai.');
  await stage('room', [
    { id: 'goku', x: 190, y: GROUND_Y - 30, face: 1, pose: 'down', shadow: false },
    { id: 'yamcha', x: 520, face: -1, pose: 'stand' }, { id: 'chichi', x: 640, face: -1, pose: 'cry' }, { id: 'gohan', x: 760, face: -1, pose: 'stand' },
  ], { music: 'sad' });
  await say('chichi', 'É o coração. Os médicos disseram que é um vírus. Que não tem cura.', 'cry');
  await say('gohan', 'Papai vai ficar bom, né? Ele sempre fica bom.', 'cry');
  await say('yamcha', '...', 'sad');
  await walk('yamcha', 330, 1);
  pose('yamcha', 'kneel', 4);
  await say('goku', 'Ei... Yamcha... você veio...', 'hurt');
  await say('yamcha', 'Claro que eu vim. Eu sempre venho. Você mesmo disse.', 'sad');
  await say('goku', 'Hehe... é verdade.', 'happy');
  await say('goku', 'Sabe... eu lutei com todo mundo... Piccolo, Vegeta, Freeza... e o que vai me pegar é um bichinho que nem dá pra ver.', 'hurt');
  await say('yamcha', 'As esferas. A gente usa as Esferas do Dragão. O Kami tá vivo, as esferas da Terra funcionam...', 'determined');
  await say('goku', 'O dragão não pode... trazer de volta quem morre de doença... Você sabe disso...', 'sad');
  if (isR2()) await say('yamcha', 'Eu juntei as sete esferas uma vez. Pra trazer você de volta. E agora... elas não servem pra nada.', 'cry');
  else await say('yamcha', 'Então a gente acha outro jeito! Sempre tem outro jeito com você!', 'cry');
  await say('goku', 'Yamcha. Cuida do Gohan pra mim. Ele é forte... mais forte que eu... mas ele é só um menino.', 'normal');
  await say('goku', 'E cuida de você também. Você sempre chega... Agora fica. Tá bom?', 'happy');
  await say('yamcha', 'Tá bom. Eu fico.', 'cry');
  await wait(1.5);
  A('goku').expr = 'sleep';
  await narr('Son Goku morre naquela tarde, numa cama, de um jeito que nenhum inimigo jamais conseguiu.');
  await narr('Não houve dragão. Não houve milagre. Houve só um quarto silencioso e um amigo que, dessa vez, chegou na hora... e não pôde fazer nada.');
  return 'sh_androids';
};

// ---------------------------------------------------------------- androides
CH.sh_androids = async () => {
  await chapterTitle('CAPÍTULO 8', 'Os Androides', 8);
  setPower(rp(3000000));
  await narr('Seis meses depois, duas pessoas aparecem numa ilha ao sul da Capital do Oeste. Um rapaz de cabelo preto e lenço laranja. Uma moça de cabelo dourado.');
  await narr('Eles não têm Ki. E eles estão destruindo tudo.');
  await stage('ruins', [
    { id: 'a17', x: 680, face: -1, pose: 'hips' }, { id: 'a18', x: 790, face: -1, pose: 'cross' },
    { id: 'piccolo', x: 400, face: 1, pose: 'idle' }, { id: 'yamcha', x: 300, face: 1, pose: 'idle' }, { id: 'gohan', x: 210, face: 1, pose: 'idle' },
  ], { music: 'tension' });
  await say('a17', 'Mais insetos. Esse planeta tem uma infestação.', 'smug');
  await say('a18', 'Esse com cicatriz é bonitinho. Pena.', 'smug');
  await say('yamcha', 'Obrigado...? Espera. Pena por quê?', 'sweat');
  await say('piccolo', 'Não dá pra sentir nada deles. Tomem cuidado. Não dá pra prever os movimentos.', 'determined');
  await say('a17', 'Somos os Androides 17 e 18. Criados pelo Dr. Gero, da Red Ribbon, pra matar o Goku.', 'normal');
  await say('a17', 'Mas ele morreu de gripe, né? Que decepcionante. Vamos ter que nos divertir com vocês.', 'smug');
  await say('gohan', 'Não fala assim do meu pai!', 'angry');
  heal();
  await fight({ enemies: [foe('a17', 16000000, 3000, { name: 'Androide 17', boss: 1, holdBack: .2, fixedActions: 1, immortal: 1 }), foe('a18', 15000000, 3000, { name: 'Androide 18', boss: 1, holdBack: .2, fixedActions: 1, immortal: 1 })],
    allies: [ally('piccolo', 5000000, 600), ally('gohan', 4500000, 520)], bg: 'ruins', surviveTurns: 4, loseOk: 1, noFlee: 1, xp: 1200, intro: 'Os androides não se cansam. Aguente o máximo que puder.',
    onTurn: async (b, t) => { if (t === 3) await b.say('a18', 'Vocês cansam. Nós não. Já entenderam o problema?', 'smug'); } });
  await stage('ruins', [
    { id: 'a17', x: 680, face: -1, pose: 'stand' }, { id: 'a18', x: 790, face: -1, pose: 'stand' },
    { id: 'piccolo', x: 420, face: 1, pose: 'kneel' }, { id: 'yamcha', x: 300, face: 1, pose: 'down' }, { id: 'gohan', x: 210, face: 1, pose: 'kneel' },
  ], { music: 'sad' });
  await say('piccolo', 'Gohan. Pega o Yamcha e foge.', 'hurt');
  await say('gohan', 'Não! Eu não vou deixar você de novo!', 'cry');
  await say('piccolo', 'Dessa vez... eu escolho. Vão.', 'determined');
  await narr('Piccolo segura os androides tempo suficiente. Ele não volta.');
  await narr('Naquele dia e nos meses seguintes, a Terra perde seus guerreiros. Tenshinhan e Chaozu, numa vila do interior. Kuririn, protegendo uma escola. Vegeta, sozinho, orgulhoso até o fim.');
  await narr('Com o Piccolo, morre também o Kami-Sama. E com ele, as Esferas do Dragão da Terra.');
  await narr('Sobram dois. Um menino que perdeu o pai. E um ex-bandido que prometeu cuidar dele.');
  return 'sh_ruins';
};

// ---------------------------------------------------------------- anos de cinzas
CH.sh_ruins = async () => {
  await chapterTitle('CAPÍTULO 9', 'Anos de Cinzas', 9);
  S.look = 'yamchaF';
  S.portraits = { gohan: 'gohanF' };
  setPower(rp(12000000));
  await narr('Doze anos depois.', { size: 34 });
  await stage('lab', [
    { id: 'yamchaF', key: 'yamcha', x: 280, face: 1, pose: 'stand' }, { id: 'gohanF', key: 'gohan', x: 420, face: 1, pose: 'cross' },
    { id: 'bulma', x: 700, face: -1, pose: 'stand' },
  ], { music: 'sad' });
  Cut.stage.tintCol = '#3a2a2a'; Cut.stage.tintA = .25;
  await say('bulma', 'O abrigo aguenta mais um ano, talvez dois. Os androides destruíram a Capital do Leste semana passada.', 'sad');
  await say('gohan', 'Eu cheguei atrasado. De novo.', 'sad');
  await say('yamcha', 'Ei. Essa frase é minha. Tem direitos autorais.', 'normal');
  await say('gohan', 'Yamcha...', 'sad');
  await say('yamcha', 'Eu sei, Gohan. Eu sei. A gente perde toda vez porque luta do jeito deles. Força contra força.', 'determined');
  await say('yamcha', 'Mas eu não era guerreiro quando conheci seu pai. Eu era ladrão. O melhor do deserto.', 'determined');
  await say('bulma', 'Você roubava viajantes e morria de vergonha de mulher.', 'smug');
  await say('yamcha', 'Detalhes. O ponto é: o Dr. Gero morreu, mas o laboratório dele deve estar em algum lugar. Um cientista que cria duas bombas ambulantes deixa um botão de desligar.', 'determined');
  await say('bulma', 'Um dispositivo de desligamento... Se existir, eu consigo usar. Mas ninguém sabe onde fica o laboratório.', 'normal');
  if (isR2()) {
    await say('bulma', 'Espera. Espera, espera, espera. Aquele chip. O chip da base da Red Ribbon, da nossa viagem das esferas!', 'shock');
    await say('yamcha', 'Você guardou aquilo?!', 'shock');
    await say('bulma', 'Eu guardo TUDO, Yamcha. Inclusive aquele bilhete horrível que você escreveu no meu aniversário de dezoito anos.', 'smug');
    await say('bulma', 'Os dados apontam para uma caverna nas montanhas do norte. A mesma região da Caverna dos Ecos.', 'determined');
    await say('yamcha', 'A caverna onde eu enfrentei a mim mesmo. Que poético. E que assustador.', 'sweat');
    S.flags.labKnown = 1;
  } else {
    await say('yamcha', 'A antiga base da Red Ribbon, no norte gelado. Se o Gero trabalhou pra eles, deve ter algum registro lá.', 'determined');
  }
  await say('gohan', 'Eu vou com você.', 'determined');
  await say('yamcha', 'Não. Você fica de olho nos androides. Se eles aparecerem perto do laboratório, você me avisa. E não luta sozinho.', 'normal');
  await say('gohan', 'Você também não luta sozinho.', 'normal');
  await say('yamcha', 'Eu não vou lutar. Eu vou roubar. É bem diferente. Tem menos pancada. Geralmente.', 'happy');
  Cut.stage.tintA = 0;
  return 'sh_heist';
};
function setupRuins() {
  World.enter('ruins', S.map && S.map.id === 'ruins' ? S.map.x : POI.home[0], S.map && S.map.id === 'ruins' ? S.map.y : POI.home[1] + 1, { music: 'tension' });
  earthBase({ ruins: true });
  World.enc = encTable(ENC_RUINS);
  S.respawn = { x: POI.home[0], y: POI.home[1] + 1 };
  World.add({ type: 'door', x: POI.capsule[0], y: POI.capsule[1] + 1, label: 'Abrigo da Capsule (descansar e salvar)', talk: async () => { heal(); saveGame(); Sfx.play('heal'); UI.toast('Descansado e salvo!', { col: PAL.hp }); } });
  World.kiSources = [{ spec: 'gohanF', power: 4, col: '#fff6b0', name: 'O Ki do Gohan', x: POI.capsule[0] + 1, y: POI.capsule[1] + 2, desc: 'Firme, mas cansado. Ele está vigiando a cidade.' }, { spec: 'a17', noKi: 1, name: 'Os androides', x: 60, y: 40, desc: 'Nada. Não dá pra sentir os androides. É isso que dá medo.', expr: 'sweat' }];
}
CH.sh_heist = async () => {
  setupRuins();
  if (!S.flags.labKnown) {
    World.marker(POI.rr[0], POI.rr[1]);
    objective('Vá até a antiga base da Red Ribbon, no norte gelado.');
    World.add({ type: 'none', x: POI.rr[0], y: POI.rr[1] + 1, label: 'Entrar na base', talk: async () => {
      await stage('snow', [{ id: 'yamchaF', key: 'yamcha', x: 260, face: 1 }, { id: 'robot', key: 'rob', x: 680, face: -1, pose: 'idle' }], { music: 'tension' });
      await say('yamcha', 'Uma sentinela ainda funcionando. Depois de todos esses anos.', 'normal');
      await say(null, 'SENTINELA: INVASOR DETECTADO. PROTOCOLO: ELIMINAR.', 'normal', { name: 'Sentinela RR' });
      await say('yamcha', 'Igual a todo mundo que eu conheço.', 'sweat');
      heal();
      await fight({ enemies: [foe('robot', plOf(S.player) * 1.1, chHP(1.4), { name: 'Sentinela RR', boss: 1, xp: 600 })], bg: 'snow', noFlee: 1 });
      await stage('snow', [{ id: 'yamchaF', key: 'yamcha', x: 400, face: 1, pose: 'kneel' }], { music: 'calm', noFade: true });
      await say('yamcha', 'Arquivos... "Projeto 17"... "Projeto 18"... "Laboratório principal: montanhas do norte, gruta oculta". Achei.', 'determined');
      S.flags.labKnown = 1;
      Story.emit('heist', 'lab');
    } });
    await Story.wait('heist');
    setupRuins();
  }
  World.marker(POI.cave[0], POI.cave[1]);
  objective('Encontre o laboratório do Dr. Gero nas montanhas do norte.');
  World.add({ type: 'none', x: POI.cave[0], y: POI.cave[1] + 1, label: 'Entrar no laboratório', talk: async () => Story.emit('heist', 'enter') });
  await Story.wait('heist');
  return 'sh_lab';
};
CH.sh_lab = async () => {
  await UI.fade(1, .4);
  World.enter('gerolab', 2, 3, { music: 'tension' });
  World.enc = null;
  for (const [x, y, who] of [[6, 2, 'robot'], [9, 2, 'robot'], [12, 2, 'robot']]) World.add({ type: 'tube', x, y, solid: true, sw: 14, sh: 10, inside: who });
  World.add({ type: 'machine', x: 21, y: 3, solid: true, sw: 18, sh: 10, label: 'Console principal', talk: () => Story.emit('lab', 'console') });
  World.add({ type: 'tube', x: 5, y: 12, solid: true, sw: 14, sh: 10, inside: 'cell', label: 'Incubadora', talk: () => Story.emit('lab', 'tube'), visible: () => S.flags.gotRemote });
  World.marker(21, 3);
  objective('Encontre o dispositivo de desligamento.');
  await UI.fade(0, .4);
  await UI.say('yamcha', 'Corredores escuros, máquinas, tubos... O velho Gero tinha um gosto horrível pra decoração.', { expr: 'sweat', thought: true });
  let ev;
  while ((ev = await Story.wait('lab')) !== 'console') { }
  await stage('gerolab', [{ id: 'yamchaF', key: 'yamcha', x: 360, face: 1 }], { music: 'tension' });
  await say('yamcha', '"Controle de emergência. Desativa as unidades 17 e 18 num raio de dez metros." Dez metros. Claro. Tinha que ser.', 'sweat');
  await say('yamcha', 'Pra usar isso, eu preciso chegar a dez metros dos androides e sobreviver tempo suficiente pra apertar o botão.', 'determined');
  await say('yamcha', 'Chegar. Sobreviver. Apertar. Eu sei fazer as três coisas. Mais ou menos.', 'happy');
  S.flags.gotRemote = 1;
  UI.toast('Dispositivo de desligamento obtido!', { col: PAL.hi });
  await backToWorld();
  World.marker(5, 12);
  objective('Saia do laboratório... espere, o que é aquela incubadora?');
  while ((ev = await Story.wait('lab')) !== 'tube') { }
  return 'sh_final';
};

CH.sh_final = async () => {
  await stage('gerolab', [{ id: 'yamchaF', key: 'yamcha', x: 300, face: 1 }, { id: 'cell', key: 'cell', x: 640, face: -1, pose: 'slump', alpha: .5 }], { music: 'tension' });
  await say('yamcha', '"Projeto Cell. Combinação das células dos maiores guerreiros. Previsão de maturação: incompleta." Que coisa feia.', 'sweat');
  Sfx.play('shock'); flash('#ff3a3a', .6);
  await say(null, 'ALARME: AMOSTRA EXPOSTA. ABERTURA DE EMERGÊNCIA DA INCUBADORA.', 'normal', { name: 'Sistema' });
  await say('yamcha', 'Não. Não, não, não. Eu não encostei em nada!', 'shock');
  A('cell').alpha = 1; pose('cell', 'powerup', 6); A('cell').aura = '#b6ff7a'; Sfx.play('aura'); shake(10, 1);
  await say('cell', 'Ahhh... ar. Finalmente. Ainda estou incompleto... mas com fome.', 'smug');
  await say('cell', 'Eu tenho as células dos maiores guerreiros. Goku. Vegeta. Piccolo. Freeza.', 'smug');
  await say('yamcha', '...E as minhas?', 'normal');
  await say('cell', '...', 'normal');
  await say('cell', 'O Dr. Gero não achou necessário.', 'smug');
  await say('yamcha', 'Nem o robô assassino quis as minhas células. Que vida.', 'sad');
  await say('cell', 'Os androides 17 e 18. Eu preciso deles. Se eu absorvê-los, fico perfeito.', 'determined');
  await say('yamcha', 'Então eu tenho mais um motivo pra chegar neles primeiro.', 'determined');
  await stage('ruins', [
    { id: 'a17', x: 700, face: -1, pose: 'hips' }, { id: 'a18', x: 820, face: -1, pose: 'cross' },
    { id: 'gohanF', key: 'gohan', x: 420, face: 1, pose: 'idle' }, { id: 'yamchaF', key: 'yamcha', x: -60, alt: 120, face: 1, pose: 'fly' },
  ], { music: 'boss' });
  await say('a17', 'O Gohan, sozinho, de novo. Que teimoso.', 'smug');
  Sfx.play('whoosh'); await flyIn('yamcha', 320, 0, .7); pose('yamcha', 'idle');
  await say('gohan', 'Yamcha! Você achou?', 'shock');
  await say('yamcha', 'Achei. E encontrei uma coisa que você vai odiar, mas isso fica pra depois. Preciso chegar perto deles.', 'determined');
  await say('a18', 'Ora, o bonitinho de cicatriz ficou cabeludo. E velho.', 'smug');
  await say('yamcha', 'Eu prefiro "experiente".', 'smug');
  await say('a17', 'Você tem a força de um mosquito. Por que voltaria?', 'normal');
  await say('yamcha', 'Porque doze anos atrás eu prometi a um amigo que, dessa vez, eu ficava.', 'determined');
  heal();
  await fight({ enemies: [foe('a17', plOf(S.player) * 2.6, 3000, { name: 'Androide 17', boss: 1, holdBack: .24, fixedActions: 1, immortal: 1 })],
    allies: [ally('gohan', plOf(S.player) * 1.35, 600, { spec: 'gohanF' })], bg: 'ruins', surviveTurns: 3, noFlee: 1, xp: 800,
    intro: 'Chegue a dez metros do 17 e sobreviva 3 turnos para o dispositivo funcionar!',
    onTurn: async (b, t) => { if (t === 2) await b.say('yamcha', '(O dispositivo está carregando... só mais um pouco...)', 'determined', { thought: true }); if (t === 3) await b.say('a17', 'O que é essa coisa piscando na sua mão?', 'normal'); } });
  await stage('ruins', [
    { id: 'a17', x: 600, face: -1, pose: 'stand' }, { id: 'a18', x: 760, face: -1, pose: 'stand' },
    { id: 'gohanF', key: 'gohan', x: 300, face: 1, pose: 'kneel' }, { id: 'yamchaF', key: 'yamcha', x: 500, face: 1, pose: 'hurt' },
  ], { music: 'tension', noFade: true });
  await say('yamcha', 'Isso aqui? Isso é o último roubo do Bandido do Deserto.', 'smug');
  Sfx.play('ding'); flash('#a8ecff', 1);
  pose('a17', 'slump', 4); pose('a18', 'slump', 4);
  await say('a18', 'O que... você... fez...', 'shock');
  await say('a17', 'Gero... aquele velho... maldito...', 'angry');
  pose('a17', 'down', 4); pose('a18', 'down', 4);
  await say('gohan', 'Eles... desligaram? Doze anos, e eles desligaram com um botão?', 'shock');
  await say('yamcha', 'Força contra força a gente perdia. Então eu parei de lutar do jeito deles.', 'happy');
  Music.play('boss'); Sfx.play('shock'); shake(10, 1);
  addActor('cell', { key: 'cell', x: 1050, alt: 120, face: -1, pose: 'fly' });
  await flyIn('cell', 820, 0, .8);
  await say('cell', 'Muito obrigado por desligá-los. Fica bem mais fácil de absorver.', 'smug');
  await say('gohan', 'O que é ISSO?!', 'shock');
  await say('yamcha', 'A coisa que você ia odiar. Ele tem células do seu pai. E do Piccolo. E do Freeza. Não tem as minhas.', 'sweat');
  await say('gohan', 'Isso importa agora?!', 'angry');
  await say('yamcha', 'Importa pra mim!', 'angry');
  await say('yamcha', 'Gohan. Agora é só nós dois. Força contra força, dessa vez sim. Mas dessa vez a gente chegou primeiro.', 'determined');
  if (!S.player.techs.includes('fullmoon')) { await say('yamcha', 'E eu guardei uma coisa durante doze anos de treino. Um golpe que é só meu.', 'determined'); learnTech('fullmoon'); }
  heal();
  let finished = false;
  await fight({
    enemies: [foe('cell', plOf(S.player) * 1.5, chHP(1.4), { name: 'Cell Imperfeito', boss: 1, holdBack: .3, fixedActions: 2, xp: 3000 })],
    allies: [ally('gohan', plOf(S.player) * 1.4, 650, { spec: 'gohanF' })], bg: 'ruins', noFlee: 1, music: 'boss', intro: 'A batalha final pelo futuro!',
    hpEvents: [
      { unit: 'cell', below: .5, key: 'c50', fn: async (b) => { await b.say('cell', 'Vocês são persistentes. Que pena que eu me regenero.', 'smug'); const c = b.enemies[0]; c.hp = Math.min(c.maxHp, c.hp + c.maxHp * .1); await b.say('gohan', 'Ele se regenerou?! Yamcha, a gente precisa acabar com ele de uma vez!', 'shock'); } },
      { unit: 'cell', below: .25, key: 'c25', fn: async (b) => { await b.say('yamcha', 'Gohan, me cobre! Eu vou usar ele. O uivo do lobo.', 'determined'); b.forceFull = 1; } },
      { unit: 'cell', below: .06, key: 'cend', fn: async (b) => { finished = true; b.end('win'); } },
    ],
    forceHand: (b) => b.forceFull ? [{ type: 'tec', tech: 'fullmoon', star: 7, id: Math.random() }, ...b.hand.slice(0, 4)] : null,
  });
  await stage('ruins_dusk', [{ id: 'cell', x: 720, face: -1, pose: 'kneel' }, { id: 'yamchaF', key: 'yamcha', x: 460, face: 1, pose: 'claw' }, { id: 'gohanF', key: 'gohan', x: 300, face: 1, pose: 'stand' }], { music: 'title' });
  await say('cell', 'Impossível... um humano... sem as minhas células...', 'hurt');
  await say('yamcha', 'Talvez seja exatamente por isso.', 'determined');
  fx({ kind: 'wolf', x: 600, y: 300, s: 2.4, dur: 1.2 });
  await beamFx('gohan', 720, 320, '#ffe066', 50, .3);
  Cut.stage.flashScreen('#fff', 1.4); Sfx.play('boom'); shake(18, 1.2); fx({ kind: 'explosion', x: 720, y: 320, r: 220, dur: 1.4 });
  A('cell').visible = false;
  await wait(1.5);
  await say(null, 'O Masenko do Gohan apaga o que restou de Cell. Não sobra nem uma célula.', 'normal');
  return 'sh_ending';
};

CH.sh_ending = async () => {
  await stage('ruins_dusk', [{ id: 'yamchaF', key: 'yamcha', x: 380, face: 1, pose: 'stand' }, { id: 'gohanF', key: 'gohan', x: 520, face: -1, pose: 'stand' }, { id: 'a17', x: 760, face: -1, pose: 'down' }, { id: 'a18', x: 860, face: -1, pose: 'down' }], { music: 'sad' });
  await say('gohan', 'E agora? O que a gente faz com eles?', 'normal');
  const c = await ask('yamcha', '(Os dois androides estão desligados aos nossos pés. Pela primeira vez em doze anos, a decisão é nossa.)', ['"Destruímos os dois. Acabou."', '"Deixamos desligados. Pra sempre."', '"A Bulma pode tentar reprogramá-los."']);
  S.flags.endChoice = c;
  if (c === 0) {
    await say('yamcha', 'Destruímos. Por todo mundo que eles levaram.', 'determined');
    await say('gohan', 'Pelo Piccolo. Pelo Kuririn. Pelo Vegeta. Pelo Tenshinhan e o Chaozu.', 'cry');
    flash('#fff', 1); Sfx.play('boom');
  } else if (c === 1) {
    await say('yamcha', 'Deixamos desligados. Enterrados bem fundo, onde ninguém acha.', 'normal');
    await say('gohan', 'Você tem certeza?', 'normal');
    await say('yamcha', 'Não. Mas eu vi gente demais morrer pra decidir mais uma morte hoje. Nem a deles.', 'sad');
  } else {
    await say('yamcha', 'A Bulma pode tentar. Se o Gero conseguiu fazer eles assim, alguém consegue desfazer.', 'normal');
    await say('gohan', 'E se der errado?', 'shock');
    await say('yamcha', 'Aí a gente aperta o botão de novo. Eu não largo mais esse controle nem pra dormir.', 'happy');
  }
  await narr('Nos anos seguintes, a Terra se reconstrói, devagar. Cidades renascem das ruínas. As pessoas voltam a sair de casa.');
  if (c === 2) await narr('A Bulma passa três anos reprogramando a Androide 18. Ela acaba virando professora de uma escola na Capital do Oeste. O 17 vai trabalhar como guarda-florestal. Ninguém entende como, mas funciona.');
  if (isR2() && S.bulma >= 4) await narr('A Bulma e o Yamcha nunca tiveram uma cerimônia. Um dia, ele simplesmente apareceu com duas xícaras de café e ficou. Ela fingiu que não percebeu. Os dois sabiam.');
  else if (isR2()) await narr('A Bulma e o Yamcha continuam brigando como sempre. Toda sexta-feira, jantam juntos. Nenhum dos dois chama aquilo de encontro.');
  await stage('dojo', [{ id: 'yamchaF', key: 'yamcha', x: 640, face: -1, pose: 'cross' }, { id: 'kid', x: 300, face: 1, pose: 'idle' }, { id: 'kid2', x: 200, face: 1, pose: 'idle' }, { id: 'kid', key: 'kid3', x: 400, face: 1, pose: 'idle' }], { music: 'ending' });
  A('kid3').spec = variant('kid', { hairCol: '#2fb4c8' });
  await say('kid', 'Mestre Yamcha! É verdade que o senhor chegou atrasado na luta contra o Raditz?', 'happy');
  await say('kid2', 'E que explodiu com um bonsai?', 'happy');
  await say('yamcha', 'Era um Saibaman. E sim, é verdade. Eu cheguei atrasado. Muitas vezes.', 'normal');
  await say('kid', 'E aí, o que aconteceu?', 'normal');
  await say('yamcha', 'Aí eu aprendi que chegar não basta. Tem que ficar. Tem que levantar. Tem que voltar no dia seguinte.', 'normal');
  await say('yamcha', 'Agora, quarenta flexões. E quem errar a pose de guarda limpa o dojo com a vassoura do Mr. Popo.', 'smug');
  await say('kid2', 'Quem é Mr. Popo?', 'normal');
  await say('yamcha', 'Uma lenda. Uma lenda terrível.', 'sweat');
  markEnding(isR2() ? 'r2' : 'r1');
  return 'credits';
};

// ---------------------------------------------------------------- créditos
CH.credits = async () => {
  Music.play('ending');
  const endName = { r1: 'O Último Roubo do Bandido', r2: 'As Sete Esferas do Lobo', r3: 'O Lobo da Lua Cheia' }[S.route] || '';
  await UI.title('FIM', endName, { stars: S.route === 'r1' ? 1 : S.route === 'r2' ? 2 : 3 });
  const got = Store.get('endings', []);
  await narr(`Você concluiu ${got.length} de 3 finais.` + (got.length < 3 ? ' Existem outros caminhos escondidos no começo da história. Tente sentir o Ki... ou ouvir conversas que não eram pra você.' : ' Obrigado por jogar até o fim. O Yamcha agradece. De pé, pela primeira vez.'));
  await narr('YAMCHA Z: O UIVO DO LOBO\n\nUm fan game "E se...?" sem fins lucrativos.\nDragon Ball foi criado por Akira Toriyama.');
  saveGame();
  Store.clear();
  goTitle();
  return null;
};
