'use strict';
// =====================================================================
//  CORE — canvas, input, tempo, tweens, áudio, save
// =====================================================================
const W = 960, H = 540;
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
let VS = 1;

const G = { t: 0, scene: null, timeScale: 1, turbo: false, frame: 0 };
const TURBO = 2.5; // + do numérico (ou T): o jogo inteiro corre 2,5x mais rápido

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const chance = p => Math.random() < p;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
function seeded(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const Ease = {
  lin: t => t,
  in: t => t * t,
  out: t => 1 - (1 - t) * (1 - t),
  inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  out3: t => 1 - Math.pow(1 - t, 3),
};
function fmt(n) { return Math.round(n).toLocaleString('pt-BR'); }

// ---------------------------------------------------------------- canvas
function fitCanvas() {
  const touch = document.getElementById('touch');
  const tH = touch && !touch.hidden ? touch.offsetHeight + 10 : 0;
  const aw = Math.max(200, window.innerWidth - 32);
  const ah = Math.max(120, window.innerHeight - 32 - tH);
  const s = Math.min(aw / W, ah / H);
  const cw = Math.floor(W * s), ch = Math.floor(H * s);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.max(1, Math.round(cw * dpr)); cv.height = Math.max(1, Math.round(ch * dpr));
  VS = cv.width / W;
}
window.addEventListener('resize', fitCanvas);

// ---------------------------------------------------------------- input
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Enter: 'ok', Space: 'ok', KeyZ: 'ok', KeyJ: 'ok', Numpad0: 'ok',
  NumpadDecimal: 'back', Delete: 'back', NumpadEnter: 'menu',
  Numpad8: 'up', Numpad2: 'down', Numpad4: 'left', Numpad6: 'right', NumpadAdd: 'fast', NumpadMultiply: 'fly', NumpadSubtract: 'ki', Numpad5: 'ki',
  Escape: 'back', KeyX: 'back', Backspace: 'back', KeyL: 'back',
  KeyM: 'menu', Tab: 'menu', KeyC: 'menu',
  KeyF: 'fly', ShiftLeft: 'ki', ShiftRight: 'ki', KeyK: 'ki', KeyT: 'fast',
};
const Input = {
  held: {}, hit: {}, any: false,
  mouse: { x: -1, y: -1, click: false, moved: false, down: false },
  press(a, rep) {
    if (!this.held[a] || (rep && /up|down|left|right/.test(a))) this.hit[a] = true;
    this.held[a] = true; this.any = true; Sfx.unlock();
  },
  release(a) { this.held[a] = false; },
  endFrame() { this.hit = {}; this.any = false; this.mouse.click = false; this.mouse.moved = false; },
  ok() { return this.hit.ok; },
  back() { return this.hit.back; },
};
// teclas pelo caractere, para teclados/navegadores que não informam o código (ex.: + e * do numérico)
const KEYCHAR = { '+': 'fast', '*': 'fly' };
window.addEventListener('keydown', e => {
  const a = KEYMAP[e.code] || KEYCHAR[e.key];
  if (!a) return;
  e.preventDefault();
  Input.press(a, e.repeat);
});
window.addEventListener('keyup', e => { const a = KEYMAP[e.code] || KEYCHAR[e.key]; if (a) Input.release(a); });
window.addEventListener('blur', () => { Input.held = {}; });
function canvasPt(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
cv.addEventListener('pointerdown', e => {
  const p = canvasPt(e); Input.mouse.x = p.x; Input.mouse.y = p.y;
  Input.mouse.click = true; Input.mouse.down = true; Input.any = true; Sfx.unlock();
  cv.focus();
});
cv.addEventListener('pointermove', e => { const p = canvasPt(e); Input.mouse.x = p.x; Input.mouse.y = p.y; Input.mouse.moved = true; });
window.addEventListener('pointerup', () => { Input.mouse.down = false; });

// Botões de toque
(function setupTouch() {
  const touch = document.getElementById('touch');
  const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (isTouch) touch.hidden = false;
  touch.querySelectorAll('button').forEach(b => {
    const a = b.dataset.act;
    const down = e => { e.preventDefault(); Input.press(a); b.classList.add('on'); };
    const up = e => { e.preventDefault(); Input.release(a); b.classList.remove('on'); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('pointercancel', up);
  });
})();

// Regiões clicáveis (registradas durante o desenho, testadas no próximo frame)
const Hit = {
  regions: [], prev: [], mark: 0, prevMark: 0,
  add(x, y, w, h, fn, hover) { this.regions.push({ x, y, w, h, fn, hover }); },
  swap() { this.prev = this.regions; this.prevMark = this.mark; this.regions = []; this.mark = 0; },
  markUI() { this.mark = this.regions.length; },
  process() {
    const m = Input.mouse;
    const start = (typeof UI !== 'undefined' && UI.blocking()) ? this.prevMark : 0;
    if (m.moved) for (let i = this.prev.length - 1; i >= start; i--) {
      const r = this.prev[i];
      if (r.hover && m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) { r.hover(); break; }
    }
    if (!m.click) return false;
    for (let i = this.prev.length - 1; i >= start; i--) {
      const r = this.prev[i];
      if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) { m.click = false; r.fn && r.fn(); return true; }
    }
    return false;
  }
};

// ---------------------------------------------------------------- tempo / tweens
const Tw = {
  list: [],
  update(dt) {
    const l = this.list; this.list = [];
    for (const tw of l) {
      tw.t += tw.real ? tw.rdt : dt;
      if (tw.target) {
        const k = tw.ease(clamp(tw.t / tw.dur, 0, 1));
        for (const p in tw.to) tw.target[p] = lerp(tw.from[p], tw.to[p], k);
      }
      if (tw.t >= tw.dur) tw.res && tw.res(); else this.list.push(tw);
    }
  },
  clear() { this.list = []; }
};
function tween(target, to, dur, ease) {
  return new Promise(res => {
    const from = {}; for (const p in to) from[p] = target[p];
    if (dur <= 0) { for (const p in to) target[p] = to[p]; res(); return; }
    Tw.list.push({ target, to, from, dur, t: 0, ease: Ease[ease || 'inOut'] || ease, res });
  });
}
function sleep(sec) { return new Promise(res => Tw.list.push({ t: 0, dur: Math.max(0.001, sec), res })); }
function nextFrame() { return sleep(0.001); }

// ---------------------------------------------------------------- áudio
const Sfx = {
  ac: null, master: null, musGain: null, sfxGain: null, muted: false, unlocked: false, noiseBuf: null,
  unlock() {
    if (this.unlocked) { if (this.ac && this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ac = new AC();
      this.master = this.ac.createGain(); this.master.gain.value = this.muted ? 0 : 0.9; this.master.connect(this.ac.destination);
      this.musGain = this.ac.createGain(); this.musGain.gain.value = 0.55; this.musGain.connect(this.master);
      this.sfxGain = this.ac.createGain(); this.sfxGain.gain.value = 0.8; this.sfxGain.connect(this.master);
      const len = this.ac.sampleRate * 1.2;
      this.noiseBuf = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.unlocked = true;
      if (Music.want) Music.play(Music.want, true);
    } catch (e) { this.ac = null; }
  },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.9; },
  tone(freq, dur, type, vol, slideTo, when) {
    if (!this.ac) return;
    const t = this.ac.currentTime + (when || 0);
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfxGain); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, q, when, sweepTo) {
    if (!this.ac) return;
    const t = this.ac.currentTime + (when || 0);
    const s = this.ac.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq || 1200, t); f.Q.value = q || 0.8;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = this.ac.createGain(); g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxGain); s.start(t); s.stop(t + dur + 0.02);
  },
  play(n, p) {
    if (!this.ac || this.muted) return;
    p = p || 1;
    switch (n) {
      case 'blip': this.tone(880, 0.05, 'square', 0.04); break;
      case 'ok': this.tone(660, 0.06, 'square', 0.05); this.tone(990, 0.08, 'square', 0.05, 0, 0.05); break;
      case 'back': this.tone(520, 0.07, 'square', 0.05, 260); break;
      case 'text': this.tone(380 + Math.random() * 60, 0.025, 'square', 0.015); break;
      case 'punch': this.noise(0.12, 0.35 * p, 900, 1, 0, 300); this.tone(140, 0.12, 'sine', 0.3 * p, 60); break;
      case 'kick': this.noise(0.18, 0.4 * p, 600, 1, 0, 180); this.tone(110, 0.18, 'sine', 0.35 * p, 45); break;
      case 'heavy': this.noise(0.4, 0.5, 400, 0.7, 0, 80); this.tone(80, 0.4, 'sine', 0.45, 30); break;
      case 'block': this.tone(1800, 0.06, 'square', 0.06, 900); this.noise(0.08, 0.15, 3000, 2); break;
      case 'whoosh': this.noise(0.22, 0.18, 400, 1.2, 0, 2400); break;
      case 'dash': this.noise(0.15, 0.12, 1500, 1, 0, 600); break;
      case 'ki': this.tone(300, 0.25, 'sawtooth', 0.06, 900); this.noise(0.25, 0.08, 2000, 1); break;
      case 'charge': this.tone(120, 0.9, 'sawtooth', 0.05, 520); this.tone(240, 0.9, 'triangle', 0.05, 1040); break;
      case 'beam': this.noise(1.0, 0.25, 700, 0.6, 0, 300); this.tone(180, 1.0, 'sawtooth', 0.08, 120); break;
      case 'boom': this.noise(0.9, 0.55, 300, 0.5, 0, 60); this.tone(70, 0.7, 'sine', 0.4, 25); break;
      case 'aura': this.noise(0.5, 0.12, 250, 0.8, 0, 600); this.tone(90, 0.5, 'sawtooth', 0.04, 160); break;
      case 'levelup': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'square', 0.05, 0, i * 0.09)); break;
      case 'encounter': this.tone(220, 0.12, 'square', 0.08, 0); this.tone(330, 0.12, 'square', 0.08, 0, 0.1); this.tone(440, 0.3, 'square', 0.08, 220, 0.2); this.noise(0.4, 0.15, 1500, 1, 0.1, 300); break;
      case 'heal': [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.06, 0, i * 0.07)); break;
      case 'card': this.tone(1200, 0.04, 'triangle', 0.05, 1600); break;
      case 'zanzoken': this.tone(1400, 0.08, 'sine', 0.05, 2400); this.noise(0.1, 0.08, 4000, 2); break;
      case 'ding': this.tone(1568, 0.3, 'triangle', 0.07); this.tone(2093, 0.4, 'triangle', 0.05, 0, 0.08); break;
      case 'twinkle': this.tone(2400, 0.15, 'sine', 0.06); this.tone(3200, 0.25, 'sine', 0.05, 0, 0.1); break;
      case 'fall': this.tone(800, 0.6, 'square', 0.05, 90); break;
      case 'shock': this.tone(1000, 0.12, 'square', 0.06, 1300); this.tone(700, 0.2, 'square', 0.05, 0, 0.1); break;
      case 'bat': this.noise(0.08, 0.5, 2500, 1.5); this.tone(900, 0.12, 'square', 0.08, 400); break;
      case 'dragon': this.tone(110, 2.0, 'sawtooth', 0.08, 55); this.noise(2.0, 0.2, 200, 0.5, 0, 60); break;
      case 'deny': this.tone(200, 0.15, 'square', 0.06); this.tone(150, 0.2, 'square', 0.06, 0, 0.12); break;
      case 'step': this.noise(0.04, 0.03, 900, 1); break;
    }
  }
};

// ---------------------------------------------------------------- música
// Formato: tokens separados por espaço. Nota (C4, D#5) ou r (pausa), com :n = duração em colcheias.
const NOTE_IDX = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function noteFreq(n) {
  const m = /^([A-G][#b]?)(\d)$/.exec(n); if (!m) return 0;
  const midi = (parseInt(m[2]) + 1) * 12 + NOTE_IDX[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}
function parseTrack(str) {
  const ev = []; let t = 0;
  for (const tok of str.trim().split(/\s+/)) {
    const [n, d] = tok.split(':'); const dur = d ? parseFloat(d) : 1;
    if (n !== 'r') ev.push({ t, dur, n });
    t += dur;
  }
  return { ev, len: t };
}
const SONGS = {};
const Music = {
  cur: null, want: null, timer: null, start: 0, song: null, nextLoop: 0, gainNode: null,
  play(name, force) {
    this.want = name;
    if (!Sfx.ac) return;
    if (this.cur === name && !force) return;
    this.stop();
    const def = SONGS[name]; if (!def) return;
    this.cur = name;
    if (!def._parsed) {
      def._parsed = def.ch.map(c => Object.assign({}, c, parseTrack(c.notes)));
      def._len = Math.max(...def._parsed.map(c => c.len));
    }
    this.song = def;
    this.gainNode = Sfx.ac.createGain(); this.gainNode.gain.value = 1; this.gainNode.connect(Sfx.musGain);
    this.nextLoop = Sfx.ac.currentTime + 0.08;
    const step = 60 / def.bpm / 2; // colcheia
    const sched = () => {
      if (!Sfx.ac || this.song !== def) return;
      while (this.nextLoop < Sfx.ac.currentTime + 0.6) {
        const base = this.nextLoop;
        for (const c of def._parsed) for (const e of c.ev) this.note(c, e, base + e.t * step, e.dur * step);
        this.nextLoop += def._len * step;
        if (def.once) { this.song = null; break; }
      }
    };
    sched();
    this.timer = setInterval(sched, 200);
  },
  note(c, e, t, dur) {
    const ac = Sfx.ac, g0 = this.gainNode;
    if (c.wave === 'drum') {
      const s = ac.createBufferSource(); s.buffer = Sfx.noiseBuf;
      const f = ac.createBiquadFilter(); const g = ac.createGain();
      if (e.n === 'K' || e.n === 'k') {
        const o = ac.createOscillator(); const og = ac.createGain();
        o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
        og.gain.setValueAtTime(c.vol * 2.2, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(og); og.connect(g0); o.start(t); o.stop(t + 0.2); return;
      }
      f.type = e.n === 'h' ? 'highpass' : 'bandpass';
      f.frequency.value = e.n === 'h' ? 7000 : 1800;
      const d = e.n === 'h' ? 0.04 : 0.14;
      g.gain.setValueAtTime(c.vol * (e.n === 'h' ? 0.6 : 1.4), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(g); g.connect(g0); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
      return;
    }
    const fq = noteFreq(e.n); if (!fq) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = c.wave; o.frequency.setValueAtTime(fq, t);
    if (c.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = fq * 0.012; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    const v = c.vol, rel = Math.min(0.08, dur * 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012);
    g.gain.setValueAtTime(v * (c.sus || 0.8), t + Math.max(0.02, dur - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(g0); o.start(t); o.stop(t + dur + 0.02);
  },
  stop() {
    if (this.timer) clearInterval(this.timer); this.timer = null;
    if (this.gainNode && Sfx.ac) { const g = this.gainNode; g.gain.setTargetAtTime(0.0001, Sfx.ac.currentTime, 0.08); setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 600); }
    this.gainNode = null; this.cur = null; this.song = null;
  }
};

// Composições originais (curtas, em loop)
SONGS.title = { bpm: 116, ch: [
  { wave: 'square', vol: 0.05, notes: 'D5:2 A4 D5 E5:2 F#5:2 G5:3 F#5 E5:2 D5:2 E5:2 A4:2 B4 C#5 D5:2 E5:4 r:2 D5:2 A4 D5 E5:2 F#5:2 A5:3 G5 F#5:2 E5:2 D5:2 B4:2 C#5 E5 D5:6 r:2' },
  { wave: 'triangle', vol: 0.09, notes: 'D3:4 D3:4 G2:4 G2:4 A2:4 A2:4 D3:4 A2:4 D3:4 D3:4 G2:4 G2:4 E3:4 A2:4 D3:8' },
  { wave: 'drum', vol: 0.05, notes: 'K h s h K h s h K h s h K h s h K h s h K h s h K h s h K K s s K h s h K h s h K h s h K h s h K h s h K h s h K h s h K K s s' },
]};
SONGS.field = { bpm: 132, ch: [
  { wave: 'square', vol: 0.04, notes: 'G4 C5 E5 G5:2 E5 C5:2 D5 E5 F5 E5:2 D5:2 r:2 E4 A4 C5 E5:2 C5 A4:2 B4 C5 D5:4 r:2 G4 C5 E5 G5:2 A5 G5:2 E5 F5 G5 A5:2 G5:2 E5:2 F5 E5 D5 C5:2 D5 B4 C5:6 r:2' },
  { wave: 'triangle', vol: 0.08, notes: 'C3 G3 C3 G3 F2 C3 F2 C3 A2 E3 A2 E3 G2 D3 G2 D3 C3 G3 C3 G3 F2 C3 F2 C3 G2 D3 G2 D3 C3 G3 C3:2 C3 G3 C3 G3 F2 C3 F2 C3 A2 E3 A2 E3 G2 D3 G2 D3 C3 G3 C3 G3 F2 C3 F2 C3 G2 D3 G2 D3 C3 G2 C3:2' },
  { wave: 'drum', vol: 0.035, notes: 'K h s h K K s h K h s h K K s h K h s h K K s h K h s h K s s s K h s h K K s h K h s h K K s h K h s h K K s h K h s h K s s s' },
]};
SONGS.battle = { bpm: 162, ch: [
  { wave: 'square', vol: 0.045, notes: 'A4 A4 C5 A4 D5 A4 E5:2 C5 A4 G4 A4 C5:2 B4:2 A4 A4 C5 A4 D5 A4 E5:2 G5 F5 E5 D5 E5:4 A5 G5 E5 C5 D5 E5 C5 A4 G4 A4 C5 D5 E5:2 E5 F5 G5 F5 E5 D5 C5 B4 C5 D5 B4 G#4 A4:4' },
  { wave: 'sawtooth', vol: 0.03, sus: 0.5, notes: 'A2 A2 A3 A2 A2 A3 A2 A3 F2 F2 F3 F2 G2 G2 G3 G2 A2 A2 A3 A2 A2 A3 A2 A3 F2 F2 F3 F2 E2 E2 E3 E2 A2 A2 A3 A2 C3 C3 C4 C3 D3 D3 D4 D3 E2 E2 E3 E2 F2 F2 F3 F2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E3 E2 E3' },
  { wave: 'drum', vol: 0.045, notes: 'K h s h K K s h K h s h K K s s K h s h K K s h K h s h K s s s K h s h K K s h K h s h K K s s K h s h K K s h K h s h s s s s' },
]};
SONGS.boss = { bpm: 150, ch: [
  { wave: 'square', vol: 0.045, notes: 'E4:2 E4 G4 F#4:2 E4 D4 E4:2 B4:2 A4 G4 F#4 G4 E4:4 r:2 E4 G4 B4:2 C5:2 B4 A4 G4:2 A4 B4 F#4:2 G4 F#4 E4 D#4 E4:4 r:2' },
  { wave: 'sawtooth', vol: 0.035, sus: 0.6, notes: 'E2 E2 E3 E2 E2 E3 E2 E3 C2 C2 C3 C2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E3 E2 E3 B1 B1 B2 B1 B1 B2 B1 B2 E2 E2 E3 E2 C2 C2 C3 C2 A1 A1 A2 A1 B1 B1 B2 B1 E2 E2 E3 E2 B1 B1 B2 B1 E2 E2 E3 E2 E2 E3 E2 E3' },
  { wave: 'drum', vol: 0.05, notes: 'K K s h K K s h K K s h K K s s K K s h K K s h K K s h K s s s K K s h K K s h K K s h K K s s K K s h K K s h K K s h s s s s' },
]};
SONGS.sad = { bpm: 70, ch: [
  { wave: 'triangle', vol: 0.09, vib: 1, notes: 'A4:3 G4 F4:2 E4:2 D4:4 F4:2 E4:2 C4:3 D4 E4:2 F4:2 E4:6 r:2 A4:3 Bb4 C5:2 A4:2 G4:4 F4:2 G4:2 A4:3 G4 F4:2 E4:2 D4:6 r:2' },
  { wave: 'sine', vol: 0.09, notes: 'D3:4 A3:4 Bb2:4 F3:4 C3:4 G3:4 A2:4 E3:4 D3:4 A3:4 Bb2:4 F3:4 C3:4 A2:4 D3:8' },
]};
SONGS.calm = { bpm: 92, ch: [
  { wave: 'triangle', vol: 0.08, notes: 'G4:2 B4 D5 C5:2 B4:2 A4:2 G4 A4 B4:4 E4:2 G4 B4 A4:2 G4:2 F#4:2 E4 F#4 G4:4 G4:2 B4 D5 E5:2 D5:2 C5:2 B4 C5 D5:4 C5:2 B4 A4 B4:2 A4:2 G4:6 r:2' },
  { wave: 'sine', vol: 0.08, notes: 'G2:4 D3:4 C3:4 D3:4 E2:4 B2:4 C3:4 D3:4 G2:4 D3:4 C3:4 G2:4 A2:4 D3:4 G2:8' },
]};
SONGS.namek = { bpm: 100, ch: [
  { wave: 'triangle', vol: 0.08, notes: 'D4 F4 A4 C5:2 B4 A4 G4:2 A4:2 F4:4 E4 G4 Bb4 D5:2 C5 Bb4 A4:6 r:2 D4 F4 A4 C5:2 D5 C5 B4:2 G4:2 A4:4 G4 F4 E4 C#4:2 E4:2 D4:6 r:2' },
  { wave: 'sine', vol: 0.08, notes: 'D3:4 D3:4 C3:4 C3:4 Bb2:4 Bb2:4 A2:4 A2:4 D3:4 D3:4 G2:4 G2:4 A2:4 A2:4 D3:8' },
  { wave: 'drum', vol: 0.02, notes: 'K r h r s r h r K r h r s r h r K r h r s r h r K r h r s r h h K r h r s r h r K r h r s r h r K r h r s r h r K r h r s h h h' },
]};
SONGS.fun = { bpm: 144, ch: [
  { wave: 'square', vol: 0.04, notes: 'F4 A4 C5 A4 Bb4 G4 E4 G4 F4 A4 C5 F5 E5:2 C5:2 D5 Bb4 G4 Bb4 C5 A4 F4 A4 G4 E4 C4 E4 F4:4 F4 A4 C5 A4 Bb4 G4 E4 G4 F4 A4 C5 F5 G5:2 F5:2 E5 D5 C5 Bb4 A4 G4 F4 E4 F4 C4 F4:6' },
  { wave: 'triangle', vol: 0.08, notes: 'F2 C3 F2 C3 C2 G2 C2 G2 F2 C3 F2 C3 C2 G2 C2 G2 Bb2 F3 Bb2 F3 F2 C3 F2 C3 C2 G2 C2 G2 F2 C3 F2:2 F2 C3 F2 C3 C2 G2 C2 G2 F2 C3 F2 C3 C2 G2 C2 G2 Bb2 F3 Bb2 F3 F2 C3 F2 C3 C2 G2 C2 G2 F2 C3 F2:2' },
  { wave: 'drum', vol: 0.03, notes: 'K h s h K h s h K h s h K h s s K h s h K h s h K h s h K h s s K h s h K h s h K h s h K h s s K h s h K h s h K h s h s h s s' },
]};
SONGS.tension = { bpm: 88, ch: [
  { wave: 'sawtooth', vol: 0.025, sus: 0.9, notes: 'E3:8 F3:8 E3:8 D#3:8' },
  { wave: 'triangle', vol: 0.07, notes: 'B4:3 C5 B4:4 r:8 B4:3 C5 D5:2 C5:2 B4:8' },
  { wave: 'drum', vol: 0.04, notes: 'K r r r r r K r K r r r r r r r K r r r r r K r K r r r s r r r' },
]};
SONGS.victory = { bpm: 150, once: true, ch: [
  { wave: 'square', vol: 0.06, notes: 'C5 C5 C5 C5:3 G#4:3 A#4:3 C5:2 A#4 C5:6' },
  { wave: 'triangle', vol: 0.09, notes: 'C3 C3 C3 C3:3 G#2:3 A#2:3 C3:2 A#2 C3:6' },
]};
SONGS.ending = { bpm: 96, ch: [
  { wave: 'triangle', vol: 0.09, vib: 1, notes: 'C5:2 E5:2 G5:3 F5 E5:2 D5:2 C5:4 A4:2 C5:2 F5:3 E5 D5:2 C5:2 D5:4 C5:2 E5:2 G5:3 A5 G5:2 E5:2 F5:3 E5 D5:2 B4:2 C5:8' },
  { wave: 'sine', vol: 0.09, notes: 'C3:4 G2:4 A2:4 E2:4 F2:4 C3:4 D3:4 G2:4 C3:4 E3:4 F2:4 D3:4 G2:4 G2:4 C3:8' },
  { wave: 'square', vol: 0.015, notes: 'E4 G4 C5 G4 E4 G4 C5 G4 C4 E4 A4 E4 B3 E4 G4 E4 C4 F4 A4 F4 E4 G4 C5 G4 D4 F4 A4 F4 D4 G4 B4 G4 E4 G4 C5 G4 G4 C5 E5 C5 F4 A4 C5 A4 F4 A4 D5 A4 D4 G4 B4 G4 D4 F4 B4 F4 E4 G4 C5 G4 C5:4' },
]};

// ---------------------------------------------------------------- save
const Store = {
  key: 'yamchaZ_save_v1',
  write(data) { try { localStorage.setItem(this.key, JSON.stringify(data)); return true; } catch (e) { return false; } },
  read() { try { const s = localStorage.getItem(this.key); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  clear() { try { localStorage.removeItem(this.key); } catch (e) { } },
  get(k, d) { try { const v = localStorage.getItem('yamchaZ_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('yamchaZ_' + k, JSON.stringify(v)); } catch (e) { } },
};
Sfx.muted = Store.get('muted', false);

// ---------------------------------------------------------------- texto
function wrapText(c, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  return out;
}
const FONT_D = "'Bangers', 'Impact', 'Arial Black', sans-serif";
const FONT_B = "'Pixelify Sans', 'Trebuchet MS', system-ui, sans-serif";
