'use strict';
// =====================================================================
//  PODER DE LUTA — valores de referência dos guias oficiais
//  (Daizenshuu 7 e guias da V-Jump). Os personagens canônicos usam estes
//  números no momento da história em que aparecem; o Yamcha cresce conforme
//  a rota escolhida (é um "E se...?"), mas sempre medido na mesma escala.
// =====================================================================
const PLV = {
  // ---- Saga do Raditz (semanas antes do jogo)
  raditz: 1500, yamcha_raditz: 177, goku_raditz: 416, piccolo_raditz: 408, kuririn_raditz: 206, gohan_raditz: 1,
  // ---- Saga dos Saiyajins (chegada, um ano depois)
  saibaman: 1200, nappa: 4000, vegeta: 18000, oozaru: 180000,
  goku_saiyan: 8000, goku_kk2: 16000, goku_kk3: 24000,
  piccolo_saiyan: 3500, gohan_saiyan: 1000, gohan_angry: 2800, kuririn_saiyan: 1770, tenshinhan_saiyan: 1830, yamcha_saiyan: 1480, chaozu_saiyan: 610,
  // ---- Namekusei
  soldier: 1100, soldier2: 1500, dodoria: 22000, zarbon: 23000, zarbon_monstro: 30000,
  vegeta_namek: 24000, vegeta_zenkai: 250000, kuririn_namek: 13000, gohan_namek: 14000,
  guldo: 13500, recoome: 40000, burter: 42000, jeice: 42000, ginyu: 120000, ginyu_corpo_goku: 23000,
  goku_namek: 90000, goku_namek_max: 180000,
  freeza1: 530000, freeza2: 1000000, freezaF100: 120000000, freezaF50: 60000000,
  goku_curado: 3000000, piccolo_nail: 1200000,
};
// porcentagem do poder máximo do Freeza na forma final (ele luta segurando o poder)
function freezaPct(p) { return PLV.freezaF100 * p / 100; }
