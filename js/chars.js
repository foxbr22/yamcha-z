'use strict';
// =====================================================================
//  CHARS — aparência dos personagens, monstros, técnicas, unidades
// =====================================================================
const SKIN = '#f6caa0';
const GI_O = '#f2851c', GI_B = '#2b55c9';
// Figurinos base
const GI = { topStyle: 'gi', top: GI_O, top2: GI_B, pants: GI_O, belt: GI_B, wrist: GI_B, boots: GI_B, bootBand: '#d8302a' };
const ARMOR = { armor: '#f1ede2', pads: '#e2b23c', suit: '#2a4bb3', sleeves: 'long', gloves: '#f1ede2', boots: '#f1ede2', bootTip: '#e2b23c', bootStyle: 'saiyan' };
const FARMOR = { armor: '#ece6f2', pads: '#d8b04a', suit: '#2a2a3a', sleeves: 'none', gloves: '#f1ede2', boots: '#f1ede2', bootTip: '#d8b04a', bootStyle: 'saiyan' };

const SPECS = {
  yamcha: { name: 'Yamcha', skin: SKIN, hair: 'yamcha', hairCol: '#1b1624', ...GI, symbol: '亀', symbolBack: '亀', scars: 1, aura: '#a8ecff' },
  yamchaF: { name: 'Yamcha', skin: SKIN, hair: 'long', hairCol: '#1b1624', topStyle: 'jacket', top: '#6a4a33', top2: GI_O, sleeves: 'long', suit: '#6a4a33', pants: '#2a2a3a', pantsStyle: 'normal', belt: '#3a2a1e', beltStyle: 'band', wrist: GI_O, boots: '#3a2a1e', bootBand: '#5a3a26', scars: 1, aura: '#a8ecff' },
  yamchaShadow: { name: 'Sombra', skin: '#4a3b5c', hair: 'yamcha', hairCol: '#050308', topStyle: 'gi', top: '#2a1838', top2: '#6a1a8a', pants: '#2a1838', belt: '#6a1a8a', wrist: '#6a1a8a', boots: '#6a1a8a', bootBand: '#2a1838', scars: 1, irisCol: '#ff2a4a', sclera: '#ffd0d0', fierce: 1, aura: '#b03aff' },
  goku: { name: 'Goku', skin: SKIN, hair: 'goku', hairCol: '#111', ...GI, symbol: '亀', symbolBack: '界', aura: '#ffffff' },
  gohan: { name: 'Gohan', build: 'kid', skin: SKIN, hair: 'gohan', hairCol: '#111', eyes: 'kid', topStyle: 'gi', top: '#5c2f90', top2: '#4a2478', pants: '#5c2f90', belt: '#c8302a', wrist: '#c8302a', shoes: '#7a4a26', symbol: '魔', aura: '#fff6b0' },
  gohanN: { name: 'Gohan', build: 'kid', skin: SKIN, hair: 'gohan', hairCol: '#111', eyes: 'kid', ...ARMOR, pads: null, aura: '#fff6b0' },
  gohanF: { name: 'Gohan', build: 'normal', skin: SKIN, hair: 'spiky', hairCol: '#111', ...GI, symbol: '悟', oneArm: 1, fierce: 1, aura: '#fff6b0' },
  piccolo: { name: 'Piccolo', skin: '#6fbf3f', pointyEars: 1, antennae: 1, turban: '#f4f4f4', turbanBand: '#7a3fa0', eyes: 'piccolo', fierce: 1, thickBrows: 1, brow: '#3e7a22', topStyle: 'gi', sleeves: 'none', top: '#5c2f90', top2: '#4a2478', pants: '#5c2f90', belt: '#5aa8e0', shoes: '#7a4a26', cape: '#f4f4f4', capePads: '#f4f4f4', muscleSpots: '#d8789a', symbol: '魔', aura: '#f2ffe0' },
  kami: { name: 'Kami-Sama', skin: '#78c64c', pointyEars: 1, antennae: 1, eyes: 'narrow', brow: '#e6e6e6', robe: '#f4f0e6', robe2: '#3a62c8', robeKanji: '神', shoes: '#7a4a26', aura: '#f2ffe0' },
  popo: { name: 'Mr. Popo', build: 'small', face: 'round', skin: '#3b3f8f', turban: '#f4f4f4', turbanBand: '#f4f4f4', turbanGem: '#e23a3a', eyes: 'round', noBrows: 1, topStyle: 'shirt', top: '#c8302a', top2: '#9a1a1a', sleeves: 'none', pants: '#f4f4f4', pantsStyle: 'gi', belt: '#e8c040', beltStyle: 'band', shoes: '#d6a43a' },
  kuririn: { name: 'Kuririn', build: 'small', skin: SKIN, dots6: 1, noNose: 1, eyes: 'round', ...GI, symbol: '亀', symbolBack: '亀', aura: '#ffffff' },
  kuririnN: { name: 'Kuririn', build: 'small', skin: SKIN, dots6: 1, noNose: 1, eyes: 'round', ...ARMOR, pads: null, aura: '#ffffff' },
  tenshinhan: { name: 'Tenshinhan', build: 'tall', skin: SKIN, thirdEye: 1, eyes: 'narrow', fierce: 1, topStyle: 'tank', top: '#2f8f4e', sleeves: 'none', pants: '#ece8dc', pantsStyle: 'gi', belt: '#e8c040', shoes: '#2a2a2a', aura: '#fff1a0' },
  chaozu: { name: 'Chaozu', build: 'small', skin: '#f6f6f6', cheeks: '#ff8a9a', hat: 'chaozu', eyes: 'small', topStyle: 'shirt', top: '#e2a440', top2: '#c8862a', sleeves: 'long', suit: '#e2a440', pants: '#2d3d9a', pantsStyle: 'gi', belt: '#c8302a', beltStyle: 'band', shoes: '#2a2a2a', aura: '#ffffff' },
  vegeta: { name: 'Vegeta', skin: SKIN, hair: 'vegeta', hairCol: '#111', thickBrows: 1, eyes: 'narrow', fierce: 1, scouter: 1, tail: '#7a4a26', ...ARMOR, aura: '#b9a8ff' },
  vegetaN: { name: 'Vegeta', skin: SKIN, hair: 'vegeta', hairCol: '#111', thickBrows: 1, eyes: 'narrow', fierce: 1, ...ARMOR, pads: null, aura: '#b9a8ff' },
  nappa: { name: 'Nappa', build: 'big', skin: SKIN, mustache: '#151515', eyes: 'small', thickBrows: 1, scouter: 1, tail: '#7a4a26', armor: '#3d3a36', pads: '#7a5a3a', suit: '#2a4bb3', sleeves: 'none', pants: '#2a4bb3', gloves: '#f1ede2', boots: '#f1ede2', bootTip: '#e2b23c', bootStyle: 'saiyan', aura: '#ffd27a' },
  saibaman: { name: 'Saibaman', build: 'small', skin: '#4fae3a', headType: 'saibaman', eyes: 'saiba', noNose: 1, noEars: 1, noBrows: 1, noVein: 1, muscleSpots: '#3a8a2a', aura: '#9be24a' },
  bulma: { name: 'Bulma', build: 'fem', skin: SKIN, hair: 'bob', hairCol: '#2fb4c8', eyes: 'female', irisCol: '#3a9ae8', topStyle: 'shirt', top: '#ff6f9e', top2: '#e04a7a', sleeves: 'none', pants: '#2d3f8a', pantsStyle: 'normal', belt: '#e8c040', beltStyle: 'band', shoes: '#ffffff' },
  chichi: { name: 'Chichi', build: 'fem', skin: SKIN, hair: 'bun', hairCol: '#111', eyes: 'female', topStyle: 'shirt', top: '#a02a8a', top2: '#7a1a6a', sleeves: 'long', suit: '#a02a8a', pants: '#2a8a5a', pantsStyle: 'normal', belt: '#e8c040', beltStyle: 'band', shoes: '#2a2a2a' },
  kame: { name: 'Mestre Kame', build: 'small', skin: SKIN, beard: '#f4f4f4', eyes: 'shades', brow: '#f4f4f4', thickBrows: 1, topStyle: 'shirt', top: '#f0b030', top2: '#d0902a', sleeves: 'short', pants: '#e8e0c0', pantsStyle: 'gi', shoes: '#7a4a26', shell: 1 },
  pilaf: { name: 'Pilaf', build: 'tiny', skin: '#6a92e0', pointyEars: 1, topStyle: 'shirt', top: '#d8c070', top2: '#b8a050', pants: '#d8c070', shoes: '#7a4a26', headMul: 1.05 },
  mai: { name: 'Mai', build: 'fem', skin: SKIN, hair: 'straight', hairCol: '#111', eyes: 'female', topStyle: 'jacket', top: '#4a6a3a', top2: '#3a5a2a', sleeves: 'long', suit: '#4a6a3a', pants: '#2a3a2a', pantsStyle: 'normal', belt: '#2a2a2a', beltStyle: 'band', boots: '#2a2a2a', bootBand: '#1a1a1a' },
  shu: { name: 'Shu', build: 'small', skin: '#c8975a', headType: 'dog', noNose: 1, noEars: 1, topStyle: 'shirt', top: '#2a2a6a', top2: '#1a1a4a', sleeves: 'long', suit: '#2a2a6a', pants: '#2a2a6a', shoes: '#2a2a2a' },
  dende: { name: 'Dende', build: 'kid', skin: '#7ccc50', pointyEars: 1, antennae: 1, eyes: 'kid', robe: '#f4f4f4', robe2: '#4a7ad8', shoes: '#7a4a26' },
  namekian: { name: 'Namekuseijin', skin: '#78c64c', pointyEars: 1, antennae: 1, eyes: 'narrow', robe: '#f4f4f4', robe2: '#4a7ad8', shoes: '#7a4a26' },
  guru: { name: 'Grande Patriarca', build: 'fat', face: 'round', skin: '#78c64c', pointyEars: 1, antennae: 1, eyes: 'narrow', brow: '#e6e6e6', robe: '#f4f4f4', robe2: '#4a7ad8', shoes: '#7a4a26', headMul: 1.2 },
  elder: { name: 'Ancião', skin: '#78c64c', pointyEars: 1, antennae: 1, eyes: 'narrow', brow: '#e6e6e6', robe: '#f4f4f4', robe2: '#4a7ad8', shoes: '#7a4a26', mustache: '#e6e6e6' },
  freeza1: { name: 'Freeza', build: 'small', skin: '#f4f2f6', headType: 'freeza1', dome: '#9b5bd0', eyes: 'narrow', irisCol: '#c0202a', fierce: 1, noEars: 1, noNose: 1, noBrows: 1, lipsCol: '#4a2a5a', armor: '#ece6f2', pads: '#9b5bd0', padStyle: 'round', armorFlaps: false, suit: '#f4f2f6', sleeves: 'none', legSkin: 1, boots: '#9b5bd0', bootStyle: 'plate', tailOut: '#f4f2f6', tailW: 6, aura: '#d48aff' },
  freeza2: { name: 'Freeza', build: 'tall', skin: '#f4f2f6', headType: 'freeza2', dome: '#9b5bd0', eyes: 'narrow', irisCol: '#c0202a', fierce: 1, noEars: 1, noNose: 1, noBrows: 1, lipsCol: '#4a2a5a', pads: '#9b5bd0', padStyle: 'round', legSkin: 1, boots: '#9b5bd0', bootStyle: 'plate', tailOut: '#f4f2f6', tailW: 8, aura: '#d48aff' },
  freezaF: { name: 'Freeza', build: 'slim', skin: '#f7f7fa', headType: 'freezaF', dome: '#8d3fd0', eyes: 'narrow', irisCol: '#c0202a', fierce: 1, noEars: 1, noNose: 1, noBrows: 1, lipsCol: '#3a1a4a', pads: '#8d3fd0', padStyle: 'round', gloves: '#8d3fd0', legSkin: 1, boots: '#8d3fd0', bootStyle: 'plate', tailOut: '#f7f7fa', tailW: 6, aura: '#e3a6ff' },
  dodoria: { name: 'Dodoria', build: 'fat', face: 'round', skin: '#e88ab8', spikesHead: '#c25a8a', eyes: 'small', noEars: 1, ...FARMOR, pads: '#e0c060', aura: '#ff9ad0' },
  zarbon: { name: 'Zarbon', build: 'slim', skin: '#8fd2b0', hair: 'slick', hairCol: '#2e8a3e', braid: 1, tiara: '#e2b23c', earrings: '#e2b23c', eyes: 'narrow', irisCol: '#e2b23c', ...FARMOR, pads: '#e2b23c', cape: '#f4f4f4', aura: '#9affd0' },
  soldier: { name: 'Soldado', skin: '#c88ad8', scouter: 1, eyes: 'narrow', spots: [[-.5, -.4], [.4, -.6], [.6, .1]], ...FARMOR, armor: '#d8d0c0', pads: '#a07a4a', aura: '#ffb0ff' },
  soldier2: { name: 'Soldado', build: 'big', skin: '#6aa0d8', scouter: 1, eyes: 'small', ...FARMOR, armor: '#d8d0c0', pads: '#3a8a6a', aura: '#a0d0ff' },
  ginyu: { name: 'Capitão Ginyu', skin: '#8a5ad0', horns: '#3a2a4a', eyes: 'narrow', fierce: 1, ...FARMOR, aura: '#d0a0ff' },
  recoome: { name: 'Recoome', build: 'big', skin: SKIN, hair: 'spiky', hairCol: '#c8402a', eyes: 'small', ...FARMOR, aura: '#ffb0a0' },
  burter: { name: 'Burter', build: 'tall', skin: '#3a6ad8', eyes: 'narrow', fierce: 1, ...FARMOR, aura: '#a0c8ff' },
  jeice: { name: 'Jeice', skin: '#d84a3a', hair: 'long', hairCol: '#f2f2f2', eyes: 'narrow', ...FARMOR, aura: '#ffb0a0' },
  guldo: { name: 'Guldo', build: 'tiny', skin: '#5ac87a', eyes: 'four', noNose: 1, ...FARMOR, headMul: 1.1, aura: '#a0ffc0' },
  a17: { name: 'Androide 17', build: 'slim', skin: '#f3d0ad', hair: 'straight', hairCol: '#111', irisCol: '#3a8ad8', topStyle: 'shirt', top: '#2a2a2a', top2: '#f08a2a', sleeves: 'long', suit: '#f2f2f2', pants: '#3a62b0', pantsStyle: 'normal', belt: '#1a1a1a', beltStyle: 'band', shoes: '#2a2a2a', earrings: '#e2b23c', neckCol: '#f08a2a' },
  a18: { name: 'Androide 18', build: 'fem', skin: '#f6d6b6', hair: 'bob18', hairCol: '#f2d36a', eyes: 'female', irisCol: '#3a8ad8', topStyle: 'jacket', top: '#3a62b0', top2: '#2a2a2a', sleeves: 'long', suit: '#e8e8e8', skirt: '#3a62b0', pants: '#2a2a2a', pantsStyle: 'normal', boots: '#7a4a26', bootBand: '#5a3a1a', earrings: '#e2b23c' },
  cell: { name: 'Cell Imperfeito', build: 'tall', skin: '#5ea83e', headType: 'cell', beak: 1, eyes: 'narrow', irisCol: '#a03ad8', noEars: 1, noNose: 1, noBrows: 1, spots: [[-.4, -.5], [.5, -.3], [.1, -.8], [-.6, 0], [.6, .2]], muscleSpots: '#2f5a2a', wings: '#2a5a2a', tailOut: '#5ea83e', tailW: 9, aura: '#b6ff7a' },
  robot: { name: 'Robô da Red Ribbon', skin: '#9aa4b8', headType: 'robot', eyes: 'robot', noEars: 1, noNose: 1, noBrows: 1, armor: '#7f8aa3', pads: '#c43a3a', suit: '#4a5268', sleeves: 'long', gloves: '#7f8aa3', boots: '#7f8aa3', bootStyle: 'saiyan', bootTip: '#c43a3a', aura: '#ff6a6a' },
  bandit: { name: 'Bandido', skin: '#e0a878', hat: 'bandana', hatCol: '#c5442e', mustache: '#3a2a1a', eyes: 'narrow', topStyle: 'tank', top: '#7a5a3a', pants: '#3a3a2a', pantsStyle: 'gi', boots: '#5a3a20', bootBand: '#3a2a10', belt: '#2a2a2a', beltStyle: 'band' },
  bandit2: { name: 'Bandido', build: 'big', skin: '#c88a5a', hat: 'bandana', hatCol: '#3a6ac5', eyes: 'small', topStyle: 'tank', top: '#4a4a3a', pants: '#3a2a2a', pantsStyle: 'gi', boots: '#2a2a2a', bootBand: '#1a1a1a', belt: '#7a2a2a', beltStyle: 'band' },
  garra: { name: 'Garra', skin: '#e0a878', hair: 'long', hairCol: '#3a2a1a', scars: 1, eyes: 'narrow', fierce: 1, topStyle: 'gi', top: '#3a2a3a', top2: '#c8902a', pants: '#4a3a2a', belt: '#c8902a', wrist: '#c8902a', boots: '#2a2a2a', bootBand: '#c8902a' },
  pitcher: { name: 'Arremessador', skin: '#e9b48a', hat: 'cap', hatCol: '#c8302a', topStyle: 'shirt', top: '#f4f4f4', top2: '#c8302a', sleeves: 'short', pants: '#f4f4f4', pantsStyle: 'normal', belt: '#c8302a', beltStyle: 'band', shoes: '#2a2a2a' },
  kid: { name: 'Aluno', build: 'kid', skin: SKIN, hair: 'kidspike', hairCol: '#5a3a2a', eyes: 'kid', topStyle: 'gi', top: GI_O, top2: '#7a4a2a', pants: GI_O, belt: '#7a4a2a', shoes: '#2a2a2a', symbol: '狼' },
  kid2: { name: 'Aluna', build: 'kid', skin: '#e0a878', hair: 'bob', hairCol: '#2a1a1a', eyes: 'kid', topStyle: 'gi', top: GI_O, top2: '#7a4a2a', pants: GI_O, belt: '#7a4a2a', shoes: '#2a2a2a', symbol: '狼' },
  briefs: { name: 'Dr. Briefs', skin: SKIN, hair: 'geroSide', hairCol: '#d8d0e0', mustache: '#d8d0e0', topStyle: 'jacket', top: '#f4f4f4', top2: '#3a62b0', sleeves: 'long', suit: '#f4f4f4', pants: '#4a4a5a', pantsStyle: 'normal', shoes: '#2a2a2a' },
};

// ---------------------------------------------------------------- monstros e especiais
function monsterTf(P, o) {
  const n = o.pname || 'idle';
  let rot = 0, dx = 0, dy = 0;
  if (n === 'hit' || n === 'hitBig') { rot = -.25; dx = -6; }
  if (n === 'down' || n === 'yamchaPose') { rot = -1.4; dy = 6; }
  if (n === 'punch' || n === 'kick' || n === 'claw' || n === 'dash' || n === 'uppercut') { rot = .15; dx = 8; }
  if (n === 'block') { rot = -.1; }
  return { rot, dx, dy, atk: /punch|kick|claw|uppercut|fire/.test(n) };
}
const MONSTERS = {
  wolf: {
    name: 'Lobo da Montanha',
    drawSide(c, P, x, y, sc, f, o) {
      const tf = monsterTf(P, o); const t = o.t || 0;
      const fur = o.col || '#8a8f9a', dk = shade(fur, -.32), lt = shade(fur, .35);
      c.save(); c.translate(x, y); c.scale(sc * f * 1.15, sc * 1.15); c.translate(tf.dx, tf.dy); c.rotate(tf.rot * .7);
      const run = tf.atk ? 1 : 0, ph = t * 9;
      const legL = (hip, a1, a2, col) => shadeLimb(c, hip, [hip[0] + Math.sin(a1) * 13, hip[1] + Math.cos(a1) * 13], [hip[0] + Math.sin(a1) * 13 + Math.sin(a2) * 13, hip[1] + Math.cos(a1) * 13 + Math.cos(a2) * 13], 8, 5.5, 4.5, col, 2);
      // pernas de trás (lado oposto)
      legL([-22, -24], .4 + Math.sin(ph) * .2 * run, -.5, dk); legL([16, -22], -.1 + Math.sin(ph + 1) * .3 * run, .1, dk);
      // cauda
      shadeLimb(c, [-28, -30], [-44, -34 + Math.sin(t * 3) * 4], [-56, -24 + Math.sin(t * 3) * 6], 9, 11, 6, fur, 2);
      // corpo
      smoothPath(c, [[24, -34], [8, -40], [-14, -38], [-30, -32], [-32, -22], [-20, -16], [0, -18], [18, -16], [28, -24]], true);
      c.fillStyle = fur; c.fill();
      c.save(); c.clip(); c.fillStyle = dk; c.beginPath(); c.ellipse(0, -10, 40, 10, 0, 0, TAU); c.fill(); c.fillStyle = lt; c.beginPath(); c.ellipse(4, -40, 26, 5, 0, 0, TAU); c.fill(); c.restore();
      smoothPath(c, [[24, -34], [8, -40], [-14, -38], [-30, -32], [-32, -22], [-20, -16], [0, -18], [18, -16], [28, -24]], true); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      // pernas da frente
      legL([-18, -22], .3 + Math.sin(ph + 2) * .3 * run, -.6, fur); legL([20, -20], .05 + Math.sin(ph + 3) * .3 * run, .05, fur);
      // juba no peito
      poly(c, [[16, -38], [32, -40], [30, -30], [34, -24], [26, -22], [28, -16], [18, -20]], lt, OUT, 1.6);
      // cabeça
      const hy = -44, hx = 34, open = tf.atk ? 6 : 0;
      poly(c, [[hx - 6, hy - 6], [hx - 3, hy - 22], [hx + 4, hy - 8]], fur, OUT, 1.8);
      poly(c, [[hx - 1, hy - 6], [hx + 3, hy - 20], [hx + 8, hy - 6]], dk, OUT, 1.8);
      smoothPath(c, [[hx - 10, hy + 2], [hx - 8, hy - 8], [hx + 4, hy - 10], [hx + 14, hy - 5], [hx + 26, hy - 1], [hx + 27, hy + 4], [hx + 16, hy + 6], [hx + 4, hy + 10]], true);
      c.fillStyle = fur; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      poly(c, [[hx + 6, hy + 6], [hx + 24, hy + 4 + open], [hx + 8, hy + 12 + open]], tf.atk ? '#7a1d24' : lt, OUT, 1.6);
      if (tf.atk) for (let i = 0; i < 3; i++) poly(c, [[hx + 10 + i * 5, hy + 5], [hx + 12 + i * 5, hy + 9], [hx + 14 + i * 5, hy + 5]], '#fff');
      dot(c, hx + 27, hy + 1, 2.6, '#111');
      ell(c, hx + 6, hy - 3, 3.4, 2, -.2, '#ffd23a', OUT, 1.2); dot(c, hx + 7, hy - 3, 1, '#111');
      seg(c, [hx + 1, hy - 6], [hx + 10, hy - 5], 2, OUT);
      c.restore();
    },
    drawFront(c, x, y, sc, o) {
      const t = o.t || 0; const fur = o.col || '#8a8f9a', dk = shade(fur, -.32), lt = shade(fur, .35);
      c.save(); c.translate(x, y); c.scale(sc * 1.2, sc * 1.2);
      const b = Math.sin(t * 2.5) * 1.2;
      // corpo atrás
      ell(c, 0, -30, 22, 18, 0, dk, OUT, 2);
      for (const s of [-1, 1]) { shadeLimb(c, [s * 9, -28], [s * 11, -14], [s * 12, -2], 9, 7, 6, fur, 2); ell(c, s * 12, -1, 6, 3.5, 0, lt, OUT, 1.6); }
      // juba
      polyPath(c, [[-1.0, -.2], [-.8, .4], [-.4, .2], [0, .7], [.4, .2], [.8, .4], [1.0, -.2], [.6, -.6], [-.6, -.6]], 20, 18, 0, -36 + b, false); c.fillStyle = lt; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.8; c.stroke();
      // cabeça
      for (const s of [-1, 1]) { poly(c, [[s * 7, -58 + b], [s * 15, -80 + b], [s * 18, -54 + b]], fur, OUT, 2); poly(c, [[s * 9, -60 + b], [s * 14, -74 + b], [s * 15, -58 + b]], '#d89aa0'); }
      smoothPath(c, [[-17, -52 + b], [-10, -64 + b], [10, -64 + b], [17, -52 + b], [12, -40 + b], [0, -34 + b], [-12, -40 + b]], true);
      c.fillStyle = fur; c.fill(); c.save(); c.clip(); c.fillStyle = dk; c.fillRect(4, -70 + b, 20, 40); c.restore(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      ell(c, 0, -42 + b, 8, 7, 0, lt, OUT, 1.8);
      ell(c, 0, -46 + b, 4, 3, 0, '#151515');
      poly(c, [[-5, -38 + b], [0, -35 + b], [5, -38 + b]], '#7a1d24', OUT, 1.2);
      for (const s of [-1, 1]) { poly(c, [[s * 3, -38 + b], [s * 4, -34 + b], [s * 5, -38 + b]], '#fff'); ell(c, s * 8, -54 + b, 3.6, 2.4, s * .35, '#ffd23a', OUT, 1.3); dot(c, s * 8, -54 + b, 1.2, '#111'); seg(c, [s * 3, -58 + b], [s * 12, -56 + b], 2, OUT); }
      c.restore();
    }
  },
  dino: {
    name: 'Dinossauro',
    drawSide(c, P, x, y, sc, f, o) {
      const tf = monsterTf(P, o); const t = o.t || 0;
      const sk = o.col || '#6aa84a', dk = shade(sk, -.3), belly = shade(sk, .35);
      c.save(); c.translate(x, y); c.scale(sc * f * 1.35, sc * 1.35); c.translate(tf.dx, tf.dy); c.rotate(tf.rot * .5);
      // perna de trás
      shadeLimb(c, [-8, -40], [-2, -20], [-10, -2], 13, 9, 7, dk, 2); ell(c, -6, -1, 8, 3.5, 0, dk, OUT, 1.6);
      // cauda
      shadeLimb(c, [-18, -44], [-46, -38 + Math.sin(t * 2) * 3], [-72, -26 + Math.sin(t * 2) * 6], 22, 12, 3, sk, 2);
      // corpo
      smoothPath(c, [[16, -66], [0, -62], [-20, -54], [-24, -38], [-8, -28], [12, -32], [24, -48]], true);
      c.fillStyle = sk; c.fill(); c.save(); c.clip(); c.fillStyle = belly; c.beginPath(); c.ellipse(14, -40, 12, 16, -.3, 0, TAU); c.fill(); c.fillStyle = dk; c.beginPath(); c.ellipse(-14, -36, 18, 9, 0, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) dot(c, -14 + i * 5, -58 + (i % 2) * 6, 1.8, dk); c.restore();
      smoothPath(c, [[16, -66], [0, -62], [-20, -54], [-24, -38], [-8, -28], [12, -32], [24, -48]], true); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 5; i++) poly(c, [[-14 + i * 7, -58 - i * 1.5], [-10 + i * 7, -66 - i * 1.5], [-6 + i * 7, -58 - i * 1.5]], dk, OUT, 1.4);
      // perna da frente
      shadeLimb(c, [6, -38], [12, -18], [6, -2], 13, 9, 7, sk, 2); ell(c, 10, -1, 9, 3.5, 0, sk, OUT, 1.6);
      // bracinhos
      shadeLimb(c, [18, -50], [26, -44], [30, -48], 4, 3.5, 3, sk, 1.6);
      // cabeça
      const open = tf.atk ? 10 : 2;
      smoothPath(c, [[12, -70], [18, -86], [38, -90], [56, -82], [58, -74], [40, -70], [22, -66]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      smoothPath(c, [[22, -66], [40, -70 + open * .3], [56, -70 + open], [52, -62 + open], [30, -58], [18, -62]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      if (open > 4) { poly(c, [[24, -68], [56, -74], [54, -68 + open * .6], [26, -62]], '#7a1d24'); }
      for (let i = 0; i < 6; i++) { poly(c, [[30 + i * 4.5, -71], [32 + i * 4.5, -66], [34 + i * 4.5, -71]], '#fff'); poly(c, [[30 + i * 4.5, -61 + open * .5], [32 + i * 4.5, -65 + open * .5], [34 + i * 4.5, -61 + open * .5]], '#fff'); }
      ell(c, 36, -82, 3.6, 2.6, 0, '#ffd23a', OUT, 1.4); dot(c, 37, -82, 1.3, '#111'); seg(c, [30, -86], [42, -85], 2.4, OUT);
      c.restore();
    },
    drawFront(c, x, y, sc, o) {
      const t = o.t || 0; c.save(); c.translate(x, y); c.scale(sc * 1.3, sc * 1.3);
      const sk = o.col || '#6aa84a', dk = shade(sk, -.3), belly = shade(sk, .35); const b = Math.sin(t * 2) * 1.5;
      shadeLimb(c, [22, -30], [44, -10], [58, -2], 12, 8, 3, dk, 2);
      for (const s of [-1, 1]) { shadeLimb(c, [s * 14, -36], [s * 18, -18], [s * 16, -2], 15, 11, 9, s > 0 ? dk : sk, 2); ell(c, s * 17, -1, 9, 4, 0, sk, OUT, 1.6); }
      smoothPath(c, [[-24, -70 + b], [24, -70 + b], [28, -40], [16, -26], [-16, -26], [-28, -40]], true); c.fillStyle = sk; c.fill();
      c.save(); c.clip(); c.fillStyle = belly; c.beginPath(); c.ellipse(0, -44, 14, 20, 0, 0, TAU); c.fill(); c.fillStyle = dk; c.fillRect(12, -80, 30, 60); c.restore();
      smoothPath(c, [[-24, -70 + b], [24, -70 + b], [28, -40], [16, -26], [-16, -26], [-28, -40]], true); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      for (const s of [-1, 1]) shadeLimb(c, [s * 18, -58 + b], [s * 25, -50 + b], [s * 22, -46 + b], 5, 4, 3, sk, 1.6);
      smoothPath(c, [[-22, -86 + b], [-14, -100 + b], [14, -100 + b], [22, -86 + b], [18, -72 + b], [-18, -72 + b]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#7a1d24'; c.beginPath(); c.ellipse(0, -76 + b, 15, 6, 0, 0, TAU); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
      for (let i = 0; i < 7; i++) { poly(c, [[-13 + i * 4.3, -80 + b], [-11 + i * 4.3, -75 + b], [-9 + i * 4.3, -80 + b]], '#fff'); }
      for (const s of [-1, 1]) { ell(c, s * 11, -90 + b, 4.2, 3.2, s * .2, '#ffd23a', OUT, 1.4); dot(c, s * 11, -90 + b, 1.6, '#111'); seg(c, [s * 5, -95 + b], [s * 17, -94 + b], 2.6, OUT); }
      c.restore();
    }
  },
  ptero: {
    name: 'Pterodáctilo',
    drawSide(c, P, x, y, sc, f, o) {
      const tf = monsterTf(P, o); const t = o.t || 0;
      c.save(); c.translate(x, y); c.scale(sc * f * 1.1, sc * 1.1); c.translate(tf.dx, tf.dy - 64 + Math.sin(t * 4) * 6); c.rotate(tf.rot);
      const sk = o.col || '#b07a4a', mem = shade(sk, -.25);
      const fl = Math.sin(t * 8) * 16;
      poly(c, [[-4, -4], [-30, -28 - fl], [-62, -12 - fl * .6], [-34, -2], [-10, 8]], shade(mem, -.15), OUT, 2);
      smoothPath(c, [[-18, 2], [-6, -8], [14, -8], [22, 0], [10, 8], [-10, 8]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      smoothPath(c, [[16, -8], [24, -16], [34, -14], [60, -8], [34, -4], [22, -2]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      poly(c, [[24, -15], [10, -30], [30, -16]], shade(sk, -.2), OUT, 1.8);
      dot(c, 30, -11, 2.2, '#ffd23a', OUT, 1); dot(c, 30.5, -11, .9, '#111');
      seg(c, [34, -8], [58, -8], 1.2, OUT);
      poly(c, [[-2, -6], [24, -40 - fl], [44, -20 - fl * .6], [30, -10], [10, 4]], mem, OUT, 2);
      seg(c, [-2, -6], [24, -40 - fl], 2.4, shade(sk, -.4));
      shadeLimb(c, [-8, 6], [-14, 14], [-12, 20], 3.5, 3, 2.5, sk, 1.6); shadeLimb(c, [2, 6], [0, 14], [4, 20], 3.5, 3, 2.5, sk, 1.6);
      c.restore();
    },
    drawFront(c, x, y, sc, o) {
      const t = o.t || 0; c.save(); c.translate(x, y - 56 + Math.sin(t * 4) * 6); c.scale(sc * 1.1, sc * 1.1);
      const sk = o.col || '#b07a4a', mem = shade(sk, -.25); const fl = Math.sin(t * 8) * 14;
      for (const s of [-1, 1]) { poly(c, [[s * 6, -22], [s * 46, -48 - fl], [s * 78, -40 - fl], [s * 62, -12 - fl * .5], [s * 34, -2], [s * 10, 2]], mem, OUT, 2); seg(c, [s * 6, -22], [s * 46, -48 - fl], 2.4, shade(sk, -.4)); seg(c, [s * 46, -48 - fl], [s * 78, -40 - fl], 2, shade(sk, -.4)); }
      smoothPath(c, [[-10, -24], [10, -24], [12, -4], [0, 6], [-12, -4]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      smoothPath(c, [[-11, -42], [11, -42], [12, -30], [0, -26], [-12, -30]], true); c.fillStyle = sk; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      poly(c, [[-4, -36], [4, -36], [0, -10]], '#e0b060', OUT, 1.8);
      poly(c, [[-4, -42], [0, -66], [4, -42]], shade(sk, -.2), OUT, 1.8);
      for (const s of [-1, 1]) { dot(c, s * 6, -36, 2.4, '#ffd23a', OUT, 1); dot(c, s * 6, -36, 1, '#111'); }
      c.restore();
    }
  },
  oozaru: {
    name: 'Oozaru',
    drawSide(c, P, x, y, sc, f, o) {
      const tf = monsterTf(P, o); const t = o.t || 0;
      c.save(); c.translate(x, y); c.scale(sc * f * 2.4, sc * 2.4); c.translate(tf.dx * .5, tf.dy * .5 - 2); c.rotate(tf.rot * .5);
      const fur = '#6b4423', sk = '#e6b48a', arm = ARMOR.armor;
      c.beginPath(); c.moveTo(-22, -30); c.quadraticCurveTo(-48, -20 + Math.sin(t * 2) * 6, -46, -52); c.strokeStyle = OUT; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.strokeStyle = fur; c.lineWidth = 6; c.stroke();
      limb(c, [-6, -30], [-10, -2], 16, shade(fur, -.2));
      limb(c, [-12, -60], [-22, -32], 13, shade(fur, -.2));
      ell(c, 0, -52, 26, 30, .1, fur, OUT, 2.6);
      poly(c, [[-20, -70], [22, -70], [26, -40], [-18, -38]], arm, OUT, 2.4);
      ell(c, 18, -72, 12, 8, 0, ARMOR.pads, OUT, 2);
      limb(c, [8, -30], [12, -2], 17, fur); ell(c, 16, -2, 10, 5, 0, sk, OUT, 2);
      const pa = tf.atk ? -1.3 : -.3;
      limb(c, [16, -70], [16 + Math.sin(-pa) * 22, -70 + Math.cos(pa) * 22], 14, fur);
      dot(c, 16 + Math.sin(-pa) * 22, -70 + Math.cos(pa) * 22, 9, sk, OUT, 2);
      ell(c, 12, -96, 20, 18, 0, fur, OUT, 2.6);
      ell(c, 22, -90, 14, 10, 0, sk, OUT, 2.2);
      ell(c, 16, -100, 7, 4, 0, '#fff', OUT, 1.6); dot(c, 18, -100, 2.5, '#d61d1d');
      seg(c, [10, -106], [24, -103], 3, OUT);
      if (tf.atk || o.roar) ell(c, 28, -86, 6, 5, 0, '#7a1d24', OUT, 1.6); else seg(c, [20, -84], [32, -86], 2, OUT);
      for (let i = 0; i < 3; i++) poly(c, [[-4 + i * 7, -112], [-2 + i * 7, -120], [3 + i * 7, -111]], fur, OUT, 1.8);
      c.restore();
    },
    drawFront(c, x, y, sc, o) {
      const t = o.t || 0; c.save(); c.translate(x, y); c.scale(sc * 2.2, sc * 2.2);
      const fur = '#6b4423', sk = '#e6b48a'; const b = Math.sin(t * 1.6) * 1.2;
      for (const s of [-1, 1]) { limb(c, [s * 14, -30], [s * 18, -2], 15, fur); ell(c, s * 20, -2, 10, 5, 0, sk, OUT, 2); }
      ell(c, 0, -55 + b, 32, 32, 0, fur, OUT, 2.6);
      poly(c, [[-26, -78 + b], [26, -78 + b], [24, -44 + b], [-24, -44 + b]], ARMOR.armor, OUT, 2.4);
      for (const s of [-1, 1]) { ell(c, s * 30, -78 + b, 12, 8, s * .3, ARMOR.pads, OUT, 2); limb(c, [s * 32, -74 + b], [s * 42, -44 + b], 14, fur); dot(c, s * 44, -40 + b, 9, sk, OUT, 2); }
      ell(c, 0, -104 + b, 22, 20, 0, fur, OUT, 2.6);
      ell(c, 0, -96 + b, 14, 10, 0, sk, OUT, 2.2);
      for (const s of [-1, 1]) { ell(c, s * 8, -108 + b, 5, 4, 0, '#fff', OUT, 1.4); dot(c, s * 8, -108 + b, 2, '#d61d1d'); seg(c, [s * 3, -114 + b], [s * 14, -112 + b], 2.6, OUT); }
      c.fillStyle = '#7a1d24'; c.fillRect(-7, -94 + b, 14, 5);
      for (let i = 0; i < 4; i++) poly(c, [[-6 + i * 4, -94 + b], [-4 + i * 4, -91 + b], [-2 + i * 4, -94 + b]], '#fff');
      c.restore();
    }
  },
  puar: {
    name: 'Puar',
    drawSide(c, P, x, y, sc, f, o) {
      const t = o.t || 0; c.save(); c.translate(x, y - 50 + Math.sin(t * 3) * 4); c.scale(sc * f, sc);
      const b = '#5aa8f0';
      c.beginPath(); c.moveTo(-8, 8); c.quadraticCurveTo(-24, 12 + Math.sin(t * 4) * 4, -26, 0); c.strokeStyle = OUT; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); c.strokeStyle = b; c.lineWidth = 3.5; c.stroke();
      ell(c, 0, 8, 9, 10, 0, '#f2f2f2', OUT, 2);
      dot(c, 2, -6, 13, b, OUT, 2.4);
      for (const s of [-6, 6]) poly(c, [[s - 4, -16], [s, -26], [s + 4, -16]], b, OUT, 2);
      dot(c, 8, -7, 2.4, '#111'); dot(c, -1, -7, 2.4, '#111');
      seg(c, [12, -2], [20, -3], 1, OUT); seg(c, [12, 0], [20, 1], 1, OUT);
      c.restore();
    },
    drawFront(c, x, y, sc, o) { MONSTERS.puar.drawSide(c, {}, x, y, sc, 1, o); },
    portrait(c, x, y, size, expr, t, o) {
      c.save(); c.beginPath(); c.rect(x - size / 2, y - size / 2, size, size); c.clip();
      const b = '#5aa8f0', r = size * .34;
      for (const s of [-1, 1]) poly(c, [[x + s * r * .25, y - r * .7], [x + s * r * .65, y - r * 1.35], [x + s * r * .85, y - r * .45]], b, OUT, 2.4);
      dot(c, x, y + r * .05 + (o.bob || 0), r, b, OUT, 2.8);
      for (const s of [-1, 1]) {
        if (expr === 'happy') { c.beginPath(); c.arc(x + s * r * .38, y, r * .14, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke(); }
        else { ell(c, x + s * r * .38, y, r * .12, r * .18, 0, '#111'); dot(c, x + s * r * .35, y - r * .07, r * .04, '#fff'); }
        seg(c, [x + s * r * .55, y + r * .3], [x + s * r * 1.05, y + r * .2], 1.4, OUT);
        seg(c, [x + s * r * .55, y + r * .4], [x + s * r * 1.05, y + r * .45], 1.4, OUT);
      }
      if (expr === 'shock' || o.talk) ell(c, x, y + r * .45, r * .1, r * .12, 0, '#7a1d24', OUT, 1.6);
      else { c.beginPath(); c.moveTo(x - r * .14, y + r * .4); c.quadraticCurveTo(x - r * .07, y + r * .5, x, y + r * .4); c.quadraticCurveTo(x + r * .07, y + r * .5, x + r * .14, y + r * .4); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); }
      if (expr === 'sweat') drawSweat(c, x + r * .9, y - r * .5, r / 18);
      c.restore();
    }
  },
  drone: {
    name: 'Drone de Gero',
    drawSide(c, P, x, y, sc, f, o) { MONSTERS.drone.drawFront(c, x, y, sc, o); },
    drawFront(c, x, y, sc, o) {
      const t = o.t || 0; c.save(); c.translate(x, y - 70 + Math.sin(t * 3) * 6); c.scale(sc, sc);
      dot(c, 0, 0, 24, '#8a93a8', OUT, 2.6);
      ell(c, 0, 4, 26, 6, 0, '#5a6278', OUT, 2);
      dot(c, 0, -4, 9, '#2a0a0a', OUT, 2); dot(c, Math.sin(t * 2) * 3, -4, 5, '#ff2a2a');
      seg(c, [0, -24], [0, -38], 2.4, OUT); dot(c, 0, -40, 3, '#ff2a2a');
      c.globalCompositeOperation = 'lighter'; ell(c, 0, 30, 14, 5, 0, 'rgba(255,120,60,.6)');
      c.restore();
    }
  },
  pilafbot: {
    name: 'Pilaf Robô',
    drawSide(c, P, x, y, sc, f, o) {
      const tf = monsterTf(P, o); const t = o.t || 0;
      c.save(); c.translate(x, y); c.scale(sc * f * 1.5, sc * 1.5); c.translate(tf.dx * .4, tf.dy * .4); c.rotate(tf.rot * .4);
      const m = '#c8b04a';
      limb(c, [-10, -30], [-14, -2], 10, shade(m, -.25)); limb(c, [10, -30], [14, -2], 10, m);
      ell(c, -14, 0, 10, 5, 0, '#5a5a5a', OUT, 2); ell(c, 16, 0, 10, 5, 0, '#5a5a5a', OUT, 2);
      ell(c, 0, -52, 30, 26, 0, m, OUT, 2.6);
      dot(c, 10, -60, 12, 'rgba(160,220,255,.6)', OUT, 2.4);
      SPECS.pilaf && drawHeadFront(c, SPECS.pilaf, 10, -60, 6.5, 'angry', t, {});
      const pa = tf.atk ? 1.5 : .6;
      limb(c, [22, -46], [22 + Math.sin(pa) * 24, -46 + Math.cos(pa) * 24], 8, m);
      const hx = 22 + Math.sin(pa) * 24, hy = -46 + Math.cos(pa) * 24;
      poly(c, [[hx, hy - 6], [hx + 12, hy - 10], [hx + 8, hy], [hx + 12, hy + 10], [hx, hy + 6]], '#7a7a7a', OUT, 2);
      c.restore();
    },
    drawFront(c, x, y, sc, o) {
      const t = o.t || 0; c.save(); c.translate(x, y); c.scale(sc * 1.5, sc * 1.5);
      const m = '#c8b04a'; const b = Math.sin(t * 2) * 1.2;
      for (const s of [-1, 1]) { limb(c, [s * 12, -30], [s * 16, -2], 10, m); ell(c, s * 17, 0, 10, 5, 0, '#5a5a5a', OUT, 2); }
      ell(c, 0, -54 + b, 34, 28, 0, m, OUT, 2.6);
      dot(c, 0, -60 + b, 14, 'rgba(160,220,255,.6)', OUT, 2.4);
      drawHeadFront(c, SPECS.pilaf, 0, -60 + b, 7.5, 'angry', t, {});
      for (const s of [-1, 1]) { limb(c, [s * 30, -50 + b], [s * 44, -30 + b], 8, m); poly(c, [[s * 40, -30 + b], [s * 52, -22 + b], [s * 44, -16 + b], [s * 38, -24 + b]], '#7a7a7a', OUT, 2); }
      c.restore();
    }
  },
  frog: {
    name: 'Sapo',
    drawSide(c, P, x, y, sc, f, o) {
      const t = o.t || 0; c.save(); c.translate(x, y); c.scale(sc * f, sc);
      const hop = Math.max(0, Math.sin(t * 5)) * 8;
      ell(c, 0, -8 - hop, 11, 8, 0, '#6ac84a', OUT, 2);
      dot(c, 5, -16 - hop, 4, '#6ac84a', OUT, 1.6); dot(c, 6, -16 - hop, 1.6, '#111');
      seg(c, [-6, -2 - hop], [-12, 0], 3, '#4a9a3a');
      c.restore();
    },
    drawFront(c, x, y, sc, o) { MONSTERS.frog.drawSide(c, {}, x, y, sc * 1.5, 1, o); }
  },
};
for (const k in MONSTERS) SPECS[k] = Object.assign({ monster: 1 }, MONSTERS[k]);
SPECS.yamchaP = Object.assign({}, SPECS.yamcha, { top: '#5c2f90', top2: '#4a2478', pants: '#5c2f90', belt: '#5aa8e0', wrist: '#c8302a', boots: '#7a4a26', bootBand: '#5a3a1a', symbol: '魔', symbolBack: '魔' });
SPECS.yamchaPL = Object.assign({}, SPECS.yamchaP, { hair: 'long' });
SPECS.vegetaNT = Object.assign({}, SPECS.vegeta, { tail: null }); // depois que a cauda é arrancada

function spec(id) { return SPECS[id] || SPECS.yamcha; }
function variant(id, extra) { return Object.assign({}, spec(id), extra); }

// ---------------------------------------------------------------- técnicas
// kind: phys (usa força), ki (usa ki), buff
const TECHS = {
  kiblast: { name: 'Rajada de Ki', kind: 'ki', anim: 'orb', col: '#9fe6ff', base: 9, per: 5.5, cost: [6, 2], desc: 'Esfera de energia rápida.' },
  wolf: { name: 'Garra do Lobo', kind: 'phys', anim: 'wolf', col: '#9fe6ff', base: 11, per: 6, cost: [8, 2], hits: 3, desc: 'Rouga Fuufuuken! Sequência de golpes do lobo.' },
  kame: { name: 'Kamehameha', kind: 'ki', anim: 'beam', col: '#7fd0ff', base: 16, per: 8.5, cost: [14, 4], chant: ['KA...', 'ME...', 'HA...', 'ME...'], shout: 'HAAAA!', desc: 'A onda clássica da Tartaruga.' },
  sokidan: { name: 'Sokidan', kind: 'ki', anim: 'sokidan', col: '#a8ecff', base: 13, per: 7, cost: [12, 3], homing: 1, desc: 'Esfera teleguiada. Se errar, volta.' },
  multi: { name: 'Rajada Múltipla', kind: 'ki', anim: 'volley', col: '#ffe27a', base: 10, per: 7, cost: [14, 3], desc: 'Chuva de rajadas de ki.' },
  fireworks: { name: 'Sokidan: Fogos', kind: 'ki', anim: 'fireworks', col: '#ffb0f0', base: 16, per: 9, cost: [20, 4], homing: 1, desc: 'A Sokidan se divide e explode como fogos.' },
  kaioken: { name: 'Kaioken', kind: 'buff', anim: 'kaioken', col: '#ff3a3a', base: 0, per: 0, cost: [0, 0], desc: 'Multiplica o poder por 3 turnos. Custa vida.' },
  soktrap: { name: 'Sokidan: Algema', kind: 'ki', anim: 'trap', col: '#a8ecff', base: 0, per: 0, cost: [24, 2], trap: 1, desc: 'A Sokidan gira em volta do inimigo e o prende por uma rodada. Funciona até em quem é muito mais forte. Não causa dano.' },
  fullmoon: { name: 'Lobo da Lua Cheia', kind: 'phys', anim: 'fullmoon', col: '#dff4ff', base: 30, per: 13, cost: [30, 5], hits: 6, desc: 'Shin Rouga Fuufuuken. O uivo final.' },
  // aliados e inimigos
  masenko: { name: 'Masenko', kind: 'ki', anim: 'beam', pose: 'masenko', col: '#ffe066', base: 15, per: 8, cost: [12, 3] },
  makanko: { name: 'Makankosappo', kind: 'ki', anim: 'beam', pose: 'point', col: '#fff2a0', spiral: '#c86aff', base: 20, per: 9, cost: [18, 4], charge: 1.2 },
  kikoho: { name: 'Kikoho', kind: 'ki', anim: 'beam', pose: 'triangle', col: '#ffef7a', base: 18, per: 9, cost: [14, 4] },
  kienzan: { name: 'Kienzan', kind: 'ki', anim: 'disc', col: '#fff07a', base: 17, per: 8, cost: [14, 3] },
  dodon: { name: 'Dodonpa', kind: 'ki', anim: 'finger', col: '#ffef7a', base: 12, per: 6, cost: [8, 2] },
  galick: { name: 'Galick Ho', kind: 'ki', anim: 'beam', pose: 'fire', col: '#c07aff', base: 18, per: 9, cost: [14, 4] },
  deathbeam: { name: 'Raio da Morte', kind: 'ki', anim: 'finger', col: '#ff6ad8', base: 14, per: 8, cost: [6, 2] },
  supernova: { name: 'Bola da Morte', kind: 'ki', anim: 'bigball', col: '#ff7a3a', base: 24, per: 10, cost: [20, 4] },
  mouthbeam: { name: 'Bafo de Energia', kind: 'ki', anim: 'beam', pose: 'powerup', col: '#ffd04a', base: 18, per: 9, cost: [14, 3], mouth: 1 },
  wave: { name: 'Onda Explosiva', kind: 'ki', anim: 'wave', col: '#ffd27a', base: 16, per: 9, cost: [14, 3] },
  acid: { name: 'Ácido', kind: 'ki', anim: 'spit', col: '#9be24a', base: 10, per: 5, cost: [4, 1] },
  bite: { name: 'Mordida', kind: 'phys', anim: 'melee', base: 10, per: 6, cost: [0, 0] },
  claws: { name: 'Garras', kind: 'phys', anim: 'melee', base: 9, per: 5, cost: [0, 0] },
  missile: { name: 'Míssil', kind: 'ki', anim: 'orb', col: '#ff8a4a', base: 10, per: 6, cost: [0, 0] },
  laser: { name: 'Laser', kind: 'ki', anim: 'finger', col: '#ff3a3a', base: 11, per: 6, cost: [0, 0] },
  eraser: { name: 'Canhão Apagador', kind: 'ki', anim: 'beam', pose: 'powerup', col: '#ff9ad8', base: 20, per: 9, cost: [14, 3], mouth: 1 },
  crusher: { name: 'Bola Esmagadora', kind: 'ki', anim: 'bigball', col: '#ff5a3a', base: 18, per: 8, cost: [12, 3] },
  pose: { name: 'Pose Especial', kind: 'buff', anim: 'pose', base: 0, per: 0, cost: [0, 0] },
  photon: { name: 'Clarão de Fótons', kind: 'ki', anim: 'orb', col: '#9ad8ff', base: 14, per: 8, cost: [0, 0] },
  barrier: { name: 'Barreira', kind: 'buff', anim: 'barrier', base: 0, per: 0, cost: [0, 0] },
  drain: { name: 'Absorção', kind: 'phys', anim: 'drain', base: 14, per: 7, cost: [0, 0] },
  frying: { name: 'Frigideira', kind: 'phys', anim: 'melee', base: 9, per: 5, cost: [0, 0] },
  roar: { name: 'Rugido', kind: 'ki', anim: 'wave', col: '#ffe0a0', base: 12, per: 7, cost: [0, 0] },
  shadowwolf: { name: 'Garra Sombria', kind: 'phys', anim: 'wolf', col: '#c06aff', base: 11, per: 6, cost: [8, 2], hits: 3 },
  shadowkame: { name: 'Kamehameha Sombrio', kind: 'ki', anim: 'beam', col: '#b03aff', base: 16, per: 8.5, cost: [14, 4] },
};

// ---------------------------------------------------------------- unidades de batalha
// PL = for + 0.8*vel + ki + 0.4*tec
function plOf(s) { return s.str + 0.8 * s.spd + s.kip + 0.4 * s.tec; }
function statsFor(pl, dist) {
  dist = dist || { str: 1, spd: 1, kip: 1, tec: .5 };
  const k = pl / (dist.str + 0.8 * dist.spd + dist.kip + 0.4 * dist.tec);
  return { str: dist.str * k, spd: dist.spd * k, kip: dist.kip * k, tec: dist.tec * k };
}
const UNIT_DEFS = {
  goku: { spec: 'goku', techs: ['kame', 'kiblast'], dist: { str: 1.15, spd: 1.1, kip: 1, tec: .7 } },
  gohan: { spec: 'gohan', techs: ['masenko', 'kiblast'], dist: { str: .9, spd: 1, kip: 1.15, tec: .5 } },
  piccolo: { spec: 'piccolo', techs: ['makanko', 'kiblast'], dist: { str: 1, spd: 1, kip: 1.1, tec: .8 } },
  kuririn: { spec: 'kuririn', techs: ['kienzan', 'kame'], dist: { str: .95, spd: 1.15, kip: 1, tec: .8 } },
  tenshinhan: { spec: 'tenshinhan', techs: ['kikoho', 'kiblast'], dist: { str: 1.15, spd: .95, kip: 1, tec: .7 } },
  chaozu: { spec: 'chaozu', techs: ['dodon', 'kiblast'], dist: { str: .7, spd: 1.1, kip: 1.2, tec: .8 } },
  vegeta: { spec: 'vegeta', techs: ['galick', 'kiblast'], dist: { str: 1.1, spd: 1.1, kip: 1.05, tec: .7 } },
  nappa: { spec: 'nappa', techs: ['mouthbeam', 'wave'], dist: { str: 1.3, spd: .8, kip: 1, tec: .4 } },
  saibaman: { spec: 'saibaman', techs: ['acid'], dist: { str: 1, spd: 1.1, kip: .9, tec: .3 } },
  wolf: { spec: 'wolf', techs: ['bite'], phys: 1, dist: { str: 1.1, spd: 1.2, kip: .5, tec: .2 } },
  dino: { spec: 'dino', techs: ['bite', 'roar'], dist: { str: 1.4, spd: .7, kip: .6, tec: .1 } },
  ptero: { spec: 'ptero', techs: ['claws'], phys: 1, dist: { str: .9, spd: 1.4, kip: .5, tec: .2 } },
  bandit: { spec: 'bandit', techs: [], phys: 1, dist: { str: 1, spd: 1, kip: .4, tec: .3 } },
  bandit2: { spec: 'bandit2', techs: [], phys: 1, dist: { str: 1.3, spd: .7, kip: .4, tec: .2 } },
  garra: { spec: 'garra', techs: ['kiblast'], dist: { str: 1.1, spd: 1.1, kip: .7, tec: .5 } },
  robot: { spec: 'robot', techs: ['laser', 'missile'], dist: { str: 1.1, spd: .8, kip: 1, tec: .4 } },
  drone: { spec: 'drone', techs: ['laser'], dist: { str: .6, spd: 1.1, kip: 1.2, tec: .2 } },
  pilafbot: { spec: 'pilafbot', techs: ['missile'], dist: { str: 1.2, spd: .6, kip: .8, tec: .2 } },
  popo: { spec: 'popo', techs: [], phys: 1, dist: { str: 1.1, spd: 1.2, kip: .9, tec: 1 } },
  oozaru: { spec: 'oozaru', techs: ['mouthbeam', 'roar'], dist: { str: 1.4, spd: .6, kip: 1.1, tec: .3 } },
  freeza1: { spec: 'freeza1', techs: ['deathbeam', 'supernova'], dist: { str: 1.05, spd: 1.1, kip: 1.15, tec: .8 } },
  freeza2: { spec: 'freeza2', techs: ['deathbeam', 'wave'], dist: { str: 1.3, spd: .95, kip: 1.1, tec: .7 } },
  freezaF: { spec: 'freezaF', techs: ['deathbeam', 'supernova'], dist: { str: 1.1, spd: 1.2, kip: 1.15, tec: .9 } },
  dodoria: { spec: 'dodoria', techs: ['mouthbeam'], dist: { str: 1.3, spd: .7, kip: 1, tec: .3 } },
  zarbon: { spec: 'zarbon', techs: ['kiblast'], dist: { str: 1.1, spd: 1.1, kip: 1, tec: .6 } },
  soldier: { spec: 'soldier', techs: ['kiblast'], dist: { str: 1, spd: 1, kip: 1, tec: .3 } },
  soldier2: { spec: 'soldier2', techs: ['kiblast'], dist: { str: 1.2, spd: .8, kip: .9, tec: .3 } },
  ginyu: { spec: 'ginyu', techs: ['kiblast', 'pose'], dist: { str: 1.1, spd: 1.05, kip: 1, tec: .7 } },
  recoome: { spec: 'recoome', techs: ['eraser', 'pose'], dist: { str: 1.35, spd: .8, kip: 1, tec: .3 } },
  burter: { spec: 'burter', techs: ['kiblast', 'pose'], phys: 1, dist: { str: 1, spd: 1.5, kip: .8, tec: .4 } },
  jeice: { spec: 'jeice', techs: ['crusher', 'pose'], dist: { str: .95, spd: 1.1, kip: 1.2, tec: .5 } },
  guldo: { spec: 'guldo', techs: ['kiblast', 'pose'], dist: { str: .7, spd: .8, kip: 1.2, tec: 1 } },
  a17: { spec: 'a17', techs: ['photon', 'barrier'], noKi: 1, dist: { str: 1.1, spd: 1.15, kip: 1.05, tec: .7 } },
  a18: { spec: 'a18', techs: ['photon', 'kiblast'], noKi: 1, dist: { str: 1.05, spd: 1.2, kip: 1.05, tec: .7 } },
  cell: { spec: 'cell', techs: ['kame', 'drain', 'makanko'], dist: { str: 1.15, spd: 1.05, kip: 1.1, tec: .8 } },
  yamchaShadow: { spec: 'yamchaShadow', techs: ['shadowwolf', 'shadowkame'], dist: { str: 1, spd: 1, kip: 1, tec: .5 } },
  chichi: { spec: 'chichi', techs: ['frying'], phys: 1, dist: { str: 1.2, spd: 1.1, kip: .4, tec: .5 } },
  pitcher: { spec: 'pitcher', techs: [], phys: 1, dist: { str: 1, spd: 1, kip: .5, tec: .5 } },
  kid: { spec: 'kid', techs: [], phys: 1, dist: { str: 1, spd: 1, kip: .6, tec: .4 } },
};
let _uid = 1;
function mkUnit(id, o) {
  o = o || {};
  const d = UNIT_DEFS[id] || { spec: id, techs: ['kiblast'] };
  const st = statsFor(o.pl || 500, o.dist || d.dist);
  const sp = o.specObj || spec(o.spec || d.spec || id);
  const u = {
    uid: _uid++, id, name: o.name || sp.name, spec: sp, side: o.side || 'enemy',
    str: st.str, spd: st.spd, kip: st.kip, tec: st.tec,
    hp: o.hp || 100, maxHp: o.hp || 100, ki: o.ki != null ? o.ki : 100, maxKi: o.maxKi || 100,
    techs: o.techs || d.techs.slice(), phys: o.phys != null ? o.phys : d.phys, noKi: d.noKi || o.noKi,
    xp: o.xp || 0, boss: o.boss, lvl: o.lvl || 1, buffs: {}, defending: false, ai: o.ai,
    tag: o.tag, cardMax: o.cardMax || 7, cardMin: o.cardMin || 1, monster: sp.monster,
    noDodge: o.noDodge, scale: o.scale || 1, col: o.col, immortal: o.immortal,
  };
  for (const k of ['dmgMul', 'fixedActions', 'techRate', 'minHp', 'cardMax', 'cardMin', 'holdBack', 'aiFocus', 'gravSens']) if (o[k] != null) u[k] = o[k];
  if (o.kaioken) u.buffs.kaioken = { mul: o.kaioken, lvl: o.kaioken, turns: 9999, pk: 1 }; // Kaioken roteirizado de aliado: sem custo de vida
  u.pl0 = plOf(u);
  return u;
}
function unitPL(u) {
  let m = 1; if (u.buffs.kaioken) m *= u.buffs.kaioken.mul; if (u.buffs.power) m *= u.buffs.power.mul; if (u.buffs.gravity) m *= u.buffs.gravity.mul;
  return plOf(u) * m;
}
