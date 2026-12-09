'use strict';
/* ================= VOXELIA — áudio, jogador, física, mobs ================= */
const CFG = Object.assign(
  {
    q: 'auto',
    rd: 4,
    fov: 75,
    sens: 1,
    vol: 0.8,
    mus: 0.4,
    ao: true,
    clouds: true,
    fps: false,
    amb: 0.8,
    mobv: 0.9,
  },
  (() => {
    try {
      return JSON.parse(localStorage.vx_cfg || '{}');
    } catch (e) {
      return {};
    }
  })(),
);
const saveCfg = () => {
  try {
    localStorage.vx_cfg = JSON.stringify(CFG);
  } catch (e) {}
};
/* ---- áudio: síntese estilo Minecraft (tudo gerado por código, sem arquivos externos) ---- */
let AC,
  MG,
  MUSG,
  SFXG,
  MOBG,
  AMBG,
  REVG,
  UW,
  MD = null;
const NB = {},
  AMB = {};
const ENV = {
  cave: false,
  under: false,
  lava: 0,
  water: 0,
  cold: false,
  desert: false,
  forest: false,
  last: 0,
  caveT: 15,
};
const jit = (x, p) => x * (1 + (Math.random() * 2 - 1) * (p == null ? 0.1 : p));
/* sons extraídos dos vídeos enviados (mp3 mono, base64) */

/* ---- orçamento de vozes (evita estalos por excesso de nós) e amostras reais dos vídeos ---- */
const VB = {
  L: [],
  max: 60,
  get n() {
    const t = performance.now(),
      L = this.L;
    let j = 0;
    for (let i = 0; i < L.length; i++) {
      const e = L[i];
      if (!e.d && e.t > t) L[j++] = e;
    }
    L.length = j;
    return j;
  },
};
const vbc = (n) => {
  const e = { t: performance.now() + 4000, d: 0 };
  VB.L.push(e);
  n.onended = () => {
    e.d = 1;
  };
};
const SMP = {};
let SMPstarted = false;
function b64buf(b) {
  const s = atob(b),
    a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a.buffer;
}
function loadSamples() {
  if (SMPstarted || !AC || typeof SMPB === 'undefined') return;
  SMPstarted = true;
  const keys = Object.keys(SMPB);
  let i = 0;
  const next = () => {
    if (i >= keys.length) return;
    const k = keys[i++];
    let done = false;
    const fin = () => {
      if (!done) {
        done = true;
        setTimeout(next, 10);
      }
    };
    try {
      const p = AC.decodeAudioData(
        b64buf(SMPB[k]),
        (b) => {
          SMP[k] = b;
          fin();
        },
        fin,
      );
      if (p && p.catch) p.catch(() => {});
    } catch (e) {
      fin();
    }
  };
  next();
  next();
}
/* toca uma amostra: o={v:volume,rate:velocidade,jit:variação,dest,rev,max:duração máx} */
function smp(key, o) {
  o = o || {};
  const b = SMP[key];
  if (!b || !AC || VB.n > VB.max) return false;
  const t = AC.currentTime,
    s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = b;
  const jt = o.jit == null ? 0.1 : o.jit;
  s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - 0.5) * jt);
  const v = o.v == null ? 1 : o.v;
  let dur = b.duration / s.playbackRate.value;
  g.gain.setValueAtTime(v, t);
  if (o.max && o.max < dur) {
    g.gain.setValueAtTime(v, t + Math.max(0, o.max - 0.12));
    g.gain.linearRampToValueAtTime(0, t + o.max);
    dur = o.max;
  }
  s.connect(g);
  g.connect(o.dest || MD || SFXG);
  if (o.rev) rsend(g, o.rev);
  s.start(t);
  s.stop(t + dur + 0.03);
  vbc(s);
  return true;
}
/* grupos de sons dos mobs: k=amostras, r=velocidade (tom), v=volume, max=duração máxima */
const SG = {
  cow: {
    say: { k: ['cow.say1', 'cow.say2', 'cow.say3', 'cow.say4'], v: 0.8 },
    hurt: { k: ['cow.hurt1', 'cow.hurt2', 'cow.hurt3'], v: 0.9 },
    die: { k: ['cow.hurt1', 'cow.hurt2'], r: 0.82, v: 0.95 },
  },
  chicken: {
    say: { k: ['chicken.say1', 'chicken.say2', 'chicken.say3'], v: 0.8 },
    hurt: { k: ['chicken.hurt1', 'chicken.hurt2'], v: 0.85 },
    die: { k: ['chicken.hurt1'], r: 0.8, v: 0.9 },
  },
  pig: {
    say: { k: ['pig.say1', 'pig.say2', 'pig.say3'], v: 0.95 },
    hurt: { k: ['pig.say1', 'pig.say3'], r: 1.2, v: 0.95 },
    die: { k: ['pig.die'], v: 0.95 },
  },
  sheep: {
    say: { k: ['sheep.say1', 'sheep.say2', 'sheep.say3'], v: 0.9 },
    hurt: { k: ['sheep.say1', 'sheep.say2'], r: 1.12, v: 0.9, max: 0.55 },
    die: { k: ['sheep.say3'], r: 0.85, v: 0.9, max: 0.85 },
  },
  zombie: {
    say: { k: ['zombie.say1', 'zombie.say2', 'zombie.say3'], v: 0.95 },
    hurt: { k: ['zombie.hurt1', 'zombie.hurt2'], v: 0.95 },
    die: { k: ['zombie.die'], v: 1 },
  },
  skeleton: {
    say: { k: ['skeleton.say1', 'skeleton.say2', 'skeleton.say3'], v: 0.95 },
    hurt: { k: ['skeleton.hurt1', 'skeleton.hurt3', 'skeleton.hurt4', 'skeleton.hurt2'], v: 0.8, max: 0.7 },
    die: { k: ['skeleton.die'], v: 0.95 },
  },
  creeper: {
    hurt: { k: ['creeper.hurt2', 'creeper.hurt3', 'creeper.hurt4', 'creeper.hurt1'], v: 0.85, max: 0.7 },
    die: { k: ['creeper.die'], v: 0.95 },
    fuse: { k: ['creeper.fuse'], v: 0.9, max: 1.6, jit: 0 },
  },
  spider: {
    say: { k: ['spider.say1', 'spider.say2', 'spider.say3', 'spider.say4'], v: 0.9 },
    hurt: { k: ['spider.say2', 'spider.say4'], r: 1.1, v: 0.9 },
    die: { k: ['spider.die'], v: 0.95 },
  },
};
Object.assign(SG, {
  wolf: {
    say: { k: ['wolf.pant', 'wolf.whine'], v: 0.7 },
    hurt: { k: ['wolf.hurt1', 'wolf.hurt2', 'wolf.hurt3'], v: 0.95 },
    die: { k: ['wolf.hurt2'], r: 0.8, v: 1 },
    growl: { k: ['wolf.growl1', 'wolf.growl2', 'wolf.growl3'], v: 0.95 },
    bark: { k: ['wolf.bark1', 'wolf.bark2', 'wolf.bark3'], v: 0.95 },
    howl: { k: ['wolf.howl1'], v: 0.9, jit: 0.04 },
  },
  ocelot: {
    say: { k: ['ocelot.meow1', 'ocelot.meow2', 'ocelot.meow3', 'ocelot.meow4', 'ocelot.purr2'], v: 0.85 },
    hurt: { k: ['ocelot.hit1', 'ocelot.hit2', 'ocelot.hit3'], v: 0.9 },
    die: { k: ['ocelot.hit2'], r: 0.8, v: 0.95 },
    hiss: { k: ['ocelot.hiss1', 'ocelot.hiss2', 'ocelot.hiss3'], v: 0.95 },
  },
  golem: {
    hurt: { k: ['golem.hit1', 'golem.hit2', 'golem.hit3', 'golem.hit4'], v: 1 },
    die: { k: ['golem.death'], v: 1 },
    atk: { k: ['golem.hit2', 'golem.hit3'], r: 0.85, v: 1 },
    step: { k: ['golem.walk1', 'golem.walk2', 'golem.walk3', 'golem.walk4'], v: 0.9 },
  },
  ender: {
    say: { k: ['ender.idle1', 'ender.idle2', 'ender.idle3', 'ender.idle4', 'ender.idle5'], v: 0.8 },
    hurt: { k: ['ender.hit1', 'ender.hit2', 'ender.hit3', 'ender.hit4'], v: 0.9 },
    die: { k: ['ender.death'], v: 1 },
    angry: { k: ['ender.scream1', 'ender.scream2', 'ender.scream4'], v: 1 },
    tele: { k: ['ender.portal1', 'ender.portal2'], v: 0.9 },
  },
  slime: {
    hurt: { k: ['slime.s1', 'slime.s2', 'slime.s3', 'slime.s4', 'slime.s5'], v: 0.9 },
    die: { k: ['slime.s4', 'slime.s5'], r: 0.8, v: 0.95 },
    jump: { k: ['slime.s1', 'slime.s2', 'slime.s3'], v: 0.7, r: 1.1 },
    att: { k: ['slime.att1', 'slime.att2'], v: 0.95 },
  },
  magma: {
    hurt: { k: ['magma.small1', 'magma.small2', 'magma.small3'], v: 0.9 },
    die: { k: ['magma.big1', 'magma.big3', 'magma.big4'], v: 1 },
    jump: { k: ['magma.jump1', 'magma.jump2'], v: 0.8 },
    att: { k: ['magma.small2'], v: 0.9 },
  },
  sfish: {
    say: { k: ['sfish.say1', 'sfish.say3'], v: 0.8 },
    hurt: { k: ['sfish.hit1', 'sfish.hit2', 'sfish.hit3'], v: 0.9 },
    die: { k: ['sfish.kill'], v: 0.95 },
    step: { k: ['sfish.step1', 'sfish.step2', 'sfish.step3', 'sfish.step4'], v: 0.6 },
  },
  zpig: {
    say: { k: ['zpig.say1', 'zpig.say2', 'zpig.say3', 'zpig.say4'], v: 0.9 },
    hurt: { k: ['zpig.hurt1', 'zpig.hurt2'], v: 0.95 },
    die: { k: ['zpig.death'], v: 1 },
    angry: { k: ['zpig.angry1', 'zpig.angry2', 'zpig.angry3', 'zpig.angry4'], v: 1 },
  },
  ghast: {
    say: { k: ['ghast.moan1', 'ghast.moan2', 'ghast.moan3', 'ghast.moan4', 'ghast.moan5'], v: 1 },
    hurt: { k: ['ghast.scream1', 'ghast.scream3'], v: 0.9 },
    die: { k: ['ghast.death'], v: 1 },
    charge: { k: ['ghast.charge'], v: 0.95, jit: 0 },
    fire: { k: ['ghast.scream0', 'ghast.scream4'], v: 1 },
  },
  blaze: {
    say: { k: ['blaze.breath1', 'blaze.breath2', 'blaze.breath3'], v: 0.8 },
    hurt: { k: ['blaze.hit1', 'blaze.hit3', 'blaze.hit4'], v: 0.9 },
    die: { k: ['blaze.death'], v: 1 },
    fire: { k: ['blaze.breath1', 'blaze.breath2', 'blaze.breath3'], r: 1.18, v: 1 },
  },
});
function smpG(g) {
  const ks = g.k.filter((k) => SMP[k]);
  if (!ks.length) return false;
  let k;
  if (ks.length === 1) k = ks[0];
  else {
    do {
      k = ks[Math.floor(Math.random() * ks.length)];
    } while (k === g.last);
    g.last = k;
  }
  return smp(k, { v: g.v, rate: g.r, max: g.max, jit: g.jit, rev: 0.04 });
}
function audioInit() {
  if (AC) {
    /* Navegadores móveis podem suspender o contexto entre telas/abas.
       Tentar retomar também quando audioInit é chamado por um toque do jogador. */
    if (AC.state !== 'running' && AC.state !== 'closed') {
      try {
        const wake = AC.resume();
        if (wake && wake.catch) wake.catch(() => {});
      } catch (e) {}
    }
    try { audioVol(); } catch (e) {}
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
  } catch (e) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e2) {
      return;
    }
  }
  /* Solicita a liberação imediatamente, enquanto ainda existe o gesto do usuário.
     Isso é essencial em Chrome/Android e Safari/iOS. */
  try {
    const wake = AC.resume();
    if (wake && wake.catch) wake.catch(() => {});
  } catch (e) {}
  /* compressor mais suave + limitador suave (tanh) no fim: sem clipping digital = sem "pipocos" */
  const cmp = AC.createDynamicsCompressor();
  cmp.threshold.value = -14;
  cmp.knee.value = 24;
  cmp.ratio.value = 3.5;
  cmp.attack.value = 0.01;
  cmp.release.value = 0.3;
  const clip = AC.createWaveShaper(),
    cv = new Float32Array(2049);
  for (let i = 0; i < 2049; i++) {
    const x = i / 1024 - 1,
      a = Math.abs(x);
    cv[i] = a < 0.6 ? x : Math.sign(x) * (0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4));
  }
  clip.curve = cv;
  clip.oversample = '2x';
  MG = AC.createGain();
  MG.connect(cmp);
  cmp.connect(clip);
  clip.connect(AC.destination);
  UW = AC.createBiquadFilter();
  UW.type = 'lowpass';
  UW.frequency.value = 22000;
  UW.Q.value = 0.6;
  UW.connect(MG);
  MUSG = AC.createGain();
  SFXG = AC.createGain();
  MOBG = AC.createGain();
  AMBG = AC.createGain();
  [MUSG, SFXG, MOBG, AMBG].forEach((g) => g.connect(UW));
  const sr = AC.sampleRate;
  NB.white = AC.createBuffer(1, sr * 4, sr);
  {
    const d = NB.white.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  NB.brown = AC.createBuffer(1, sr * 4, sr);
  {
    const d = NB.brown.getChannelData(0);
    let y = 0;
    for (let i = 0; i < d.length; i++) {
      y = (y + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = y;
    }
    const e = d[d.length - 1] - d[0];
    let mx = 0;
    for (let i = 0; i < d.length; i++) {
      d[i] -= (e * i) / d.length;
      mx = Math.max(mx, Math.abs(d[i]));
    }
    for (let i = 0; i < d.length; i++) d[i] = (d[i] / mx) * 0.9;
  }
  /* chuva: milhares de gotas pré-geradas num laço contínuo (em vez de criar nós a cada 100 ms) */
  NB.rain = AC.createBuffer(1, sr * 3, sr);
  {
    const d = NB.rain.getChannelData(0),
      N = d.length,
      nd = 3 * 300;
    for (let k = 0; k < nd; k++) {
      const st = Math.floor(Math.random() * N),
        len = Math.floor(sr * (0.004 + Math.random() * 0.012)),
        a = Math.pow(Math.random(), 2.2) * 0.9 + 0.05;
      let lp = 0;
      for (let j = 0; j < len; j++) {
        const w = Math.random() * 2 - 1;
        lp += (w - lp) * 0.5;
        d[(st + j) % N] += (w - lp * 0.55) * a * Math.exp((-j / len) * 5);
      }
    }
    let mx = 0;
    for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(d[i]));
    for (let i = 0; i < N; i++) d[i] /= mx * 1.05;
  }
  const rl = Math.floor(sr * 1.7),
    ib = AC.createBuffer(2, rl, sr);
  for (let c = 0; c < 2; c++) {
    const d = ib.getChannelData(c);
    for (let i = 0; i < rl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 2.8);
  }
  REVG = AC.createConvolver();
  REVG.buffer = ib;
  const rgn = AC.createGain();
  rgn.gain.value = 0.55;
  REVG.connect(rgn);
  rgn.connect(UW);
  audioVol();
  startAmbience();
  musicStart();
  loadSamples();
}

function audioVol() {
  if (!AC) return;
  const T = AC.currentTime,
    sg = (g, v) => g.gain.setTargetAtTime(v, T, 0.04);
  sg(MG, CFG.vol * 0.92);
  sg(MUSG, CFG.mus);
  sg(AMBG, CFG.amb);
  sg(MOBG, CFG.mobv);
  sg(SFXG, 1);
}
const rsend = (n, a) => {
  if (!REVG) return;
  a = (a || 0) + (ENV.cave ? 0.3 : 0);
  if (!a) return;
  const g = AC.createGain();
  g.gain.value = a;
  n.connect(g);
  g.connect(REVG);
};
function rampP(p, a, t, d) {
  p.setValueAtTime(a[0], t);
  for (let i = 1; i < a.length; i++) p.linearRampToValueAtTime(a[i], t + (d * i) / (a.length - 1));
}
function tone(f, d, type, v, delay, slide, dest, rev) {
  if (!AC || VB.n > VB.max) return;
  const t = AC.currentTime + (delay || 0),
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v || 0.2, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(dest || MD || SFXG);
  rsend(g, rev);
  o.start(t);
  o.stop(t + d + 0.05);
  vbc(o);
}
function burst(d, f, q, v, delay, type, dest, f2, rev) {
  if (!AC || VB.n > VB.max) return;
  const t = AC.currentTime + (delay || 0),
    s = AC.createBufferSource();
  s.buffer = NB.white;
  s.playbackRate.value = 0.85 + Math.random() * 0.3;
  const b = AC.createBiquadFilter();
  b.type = type || 'bandpass';
  b.frequency.setValueAtTime(f, t);
  if (f2) b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
  b.Q.value = q || 1;
  const g = AC.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v || 0.3, t + Math.min(0.005, d / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(b);
  b.connect(g);
  g.connect(dest || MD || SFXG);
  rsend(g, rev);
  s.start(t, Math.random() * 2);
  s.stop(t + d + 0.03);
  vbc(s);
}
function crunch(n, span, f, q, v, type, dest) {
  for (let i = 0; i < n; i++)
    burst(
      0.02 + Math.random() * 0.035,
      jit(f, 0.35),
      q,
      v * (0.5 + Math.random() * 0.7),
      Math.random() * span,
      type || 'bandpass',
      dest,
    );
}
/* voz com formantes: usada nos sons dos mobs (muuu, oink, béé, grunhido do zumbi...) */
function voice(o) {
  if (!AC || VB.n > VB.max) return;
  const t = AC.currentTime + (o.delay || 0),
    d = o.d,
    dest = o.dest || MD || MOBG,
    pj = 1 + (Math.random() - 0.5) * 0.12,
    v = o.v || 0.5;
  const s = AC.createOscillator();
  s.type = o.type || 'sawtooth';
  rampP(
    s.frequency,
    o.f.map((x) => x * pj),
    t,
    d,
  );
  if (o.vd) {
    const l = AC.createOscillator(),
      lg = AC.createGain();
    l.frequency.value = o.vr || 6;
    lg.gain.value = o.f[0] * o.vd;
    l.connect(lg);
    lg.connect(s.frequency);
    l.start(t);
    l.stop(t + d + 0.1);
  }
  const out = AC.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(v, t + (o.att || 0.02));
  out.gain.setValueAtTime(v, t + Math.max(0.03, d * 0.5));
  out.gain.exponentialRampToValueAtTime(0.0001, t + d);
  [o.F1, o.F2, o.F3].forEach((F, i) => {
    if (!F) return;
    const b = AC.createBiquadFilter();
    b.type = 'bandpass';
    b.Q.value = o.q || 6;
    rampP(b.frequency, F, t, d);
    const g = AC.createGain();
    g.gain.value = [1, 0.8, 0.5][i] * (o.fg || 2.2);
    s.connect(b);
    b.connect(g);
    g.connect(out);
  });
  if (!o.F1) s.connect(out);
  if (o.nz) {
    const n = AC.createBufferSource();
    n.buffer = NB.white;
    n.loop = true;
    const nf = AC.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = o.nzf || 1500;
    nf.Q.value = 1;
    const ng = AC.createGain();
    ng.gain.value = o.nz * 2;
    n.connect(nf);
    nf.connect(ng);
    ng.connect(out);
    n.start(t);
    n.stop(t + d + 0.05);
  }
  out.connect(dest);
  rsend(out, o.rev);
  s.start(t);
  s.stop(t + d + 0.05);
  vbc(s);
}
/* ---- blocos: [passo, bater, quebrar] por material ---- */
const BLK = {
  stone: [
    () => {
      burst(0.07, jit(900, 0.2), 1.4, 0.3, 0, 'bandpass', 0, 420);
      tone(jit(125, 0.15), 0.05, 'sine', 0.2, 0, 70);
    },
    () => {
      burst(0.08, jit(1500, 0.2), 1.3, 0.32, 0, 'bandpass', 0, 600);
      tone(jit(170, 0.1), 0.06, 'triangle', 0.12, 0, 100);
    },
    () => {
      burst(0.3, 2400, 0.8, 0.55, 0, 'bandpass', 0, 260);
      burst(0.05, 5000, 1, 0.2, 0, 'highpass');
      tone(jit(92, 0.1), 0.22, 'sine', 0.55, 0, 52);
      crunch(4, 0.14, 1400, 2.5, 0.16);
    },
  ],
  grass: [
    () => {
      burst(0.1, jit(1700, 0.2), 0.7, 0.2, 0, 'bandpass', 0, 650);
      burst(0.05, jit(4200, 0.2), 0.8, 0.05, 0.01, 'highpass');
    },
    () => burst(0.11, jit(1500, 0.2), 0.7, 0.27, 0, 'bandpass', 0, 600),
    () => {
      burst(0.24, 1800, 0.6, 0.4, 0, 'bandpass', 0, 450);
      crunch(4, 0.12, 2500, 0.8, 0.14);
    },
  ],
  dirt: [
    () => {
      burst(0.09, jit(520, 0.2), 0.8, 0.32, 0, 'lowpass', 0, 240);
      burst(0.04, 2500, 1, 0.05);
    },
    () => burst(0.1, jit(700, 0.2), 0.8, 0.36, 0, 'lowpass', 0, 300),
    () => {
      burst(0.22, 900, 0.7, 0.5, 0, 'lowpass', 0, 220);
      tone(jit(80, 0.1), 0.14, 'sine', 0.32, 0, 50);
      crunch(3, 0.1, 1800, 1, 0.1);
    },
  ],
  gravel: [
    () => {
      crunch(5, 0.09, 2000, 1.2, 0.15);
      burst(0.07, 600, 0.8, 0.15, 0, 'lowpass');
    },
    () => crunch(6, 0.1, 1800, 1.2, 0.16),
    () => {
      crunch(11, 0.24, 1500, 1.2, 0.2);
      burst(0.24, 700, 0.7, 0.42, 0, 'lowpass', 0, 250);
    },
  ],
  sand: [
    () => {
      burst(0.11, jit(3000, 0.15), 0.5, 0.13, 0, 'highpass');
      burst(0.08, 1500, 0.6, 0.1);
    },
    () => burst(0.13, 3000, 0.5, 0.2, 0, 'highpass'),
    () => {
      burst(0.24, 3200, 0.5, 0.32, 0, 'highpass', 0, 1500);
      crunch(5, 0.13, 2800, 0.6, 0.1);
    },
  ],
  wood: [
    () => {
      tone(jit(210, 0.12), 0.07, 'triangle', 0.24, 0, 150);
      burst(0.04, 1200, 2, 0.12);
    },
    () => {
      tone(jit(260, 0.1), 0.08, 'triangle', 0.3, 0, 170);
      burst(0.05, 1800, 1.5, 0.15);
    },
    () => {
      tone(jit(190, 0.08), 0.15, 'triangle', 0.5, 0, 105);
      tone(jit(380, 0.1), 0.08, 'square', 0.06, 0, 200);
      burst(0.16, 1400, 1.3, 0.38, 0, 'bandpass', 0, 500);
      crunch(3, 0.09, 2200, 2, 0.12);
    },
  ],
  glass: [
    () => {
      burst(0.06, 2500, 2, 0.2);
      tone(2200, 0.05, 'sine', 0.05);
    },
    () => {
      tone(jit(3000, 0.05), 0.12, 'sine', 0.12);
      burst(0.05, 6000, 1.5, 0.12, 0, 'highpass');
    },
    () => {
      burst(0.35, 7000, 0.6, 0.5, 0, 'highpass');
      for (let i = 0; i < 7; i++) tone(jit(2000 + i * 500, 0.2), 0.2, 'sine', 0.09, Math.random() * 0.12);
      crunch(9, 0.2, 5000, 1.5, 0.12, 'highpass');
    },
  ],
  snow: [
    () => burst(0.13, jit(2200, 0.2), 0.7, 0.2, 0, 'bandpass', 0, 900),
    () => burst(0.1, 2000, 0.7, 0.24),
    () => {
      crunch(6, 0.16, 2200, 0.8, 0.14);
      burst(0.22, 2400, 0.5, 0.3, 0, 'bandpass', 0, 800);
    },
  ],
  cloth: [
    () => burst(0.07, 400, 0.6, 0.2, 0, 'lowpass'),
    () => burst(0.08, 500, 0.6, 0.25, 0, 'lowpass'),
    () => burst(0.16, 600, 0.6, 0.35, 0, 'lowpass', 0, 250),
  ],
  water: [
    () => burst(0.15, 1500, 0.7, 0.12, 0, 'bandpass', 0, 700),
    () => burst(0.15, 1500, 0.7, 0.12),
    () => {
      burst(0.35, 1800, 0.6, 0.3, 0, 'bandpass', 0, 500);
      for (let i = 0; i < 3; i++) tone(jit(500, 0.3), 0.08, 'sine', 0.07, rr(0, 0.2), jit(1200, 0.2));
    },
  ],
};
function blk(k, m) {
  if (!AC) return;
  (BLK[k] || BLK.stone)[m]();
}
/* barramento espacial dos mobs: volume pela distância + panorâmica esquerda/direita */
function mobBus(m, dist, mul) {
  const g = AC.createGain();
  g.gain.value = clamp(1.15 / (1 + Math.pow(dist / 7, 2)), 0, 1) * (mul || 1);
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = clamp(17000 - dist * 560, 2200, 17000);
  lp.Q.value = 0.5;
  g.connect(lp);
  if (AC.createStereoPanner) {
    const p = AC.createStereoPanner(),
      dx = m.x - P.x,
      dz = m.z - P.z,
      l = Math.hypot(dx, dz) || 1;
    p.pan.value = clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / l, -1, 1);
    lp.connect(p);
    p.connect(MOBG);
  } else lp.connect(MOBG);
  MD = g;
}
/* ---- sons dos mobs ---- */
const MS0 = {
  cow: {
    say() {
      voice({
        d: 1,
        f: [92, 118, 104, 78],
        F1: [380, 470, 430, 340],
        F2: [760, 700, 820, 650],
        q: 5,
        v: 1.1,
        att: 0.12,
        vd: 0.025,
        vr: 5,
        nz: 0.05,
        nzf: 500,
      });
    },
    hurt() {
      voice({
        d: 0.5,
        f: [150, 112, 90],
        F1: [500, 620, 420],
        F2: [900, 1000, 800],
        q: 5,
        v: 1.1,
        att: 0.03,
        vd: 0.04,
        vr: 9,
      });
    },
    die() {
      voice({
        d: 0.9,
        f: [135, 98, 62],
        F1: [500, 520, 380],
        F2: [900, 950, 700],
        q: 5,
        v: 1.1,
        att: 0.03,
        vd: 0.04,
        vr: 7,
      });
    },
  },
  pig: {
    say() {
      voice({
        d: 0.16,
        f: [150, 210, 160],
        F1: [520, 720, 540],
        F2: [1250, 1700, 1300],
        q: 5,
        v: 1.2,
        att: 0.01,
        nz: 0.06,
        nzf: 900,
      });
      voice({
        d: 0.2,
        f: [140, 190, 120],
        F1: [500, 650, 480],
        F2: [1200, 1500, 1150],
        q: 5,
        v: 1.1,
        att: 0.01,
        delay: 0.2,
        nz: 0.06,
        nzf: 900,
      });
    },
    hurt() {
      voice({
        d: 0.4,
        f: [420, 720, 380],
        F1: [800, 1000, 750],
        F2: [1800, 2300, 1700],
        q: 6,
        v: 1,
        att: 0.02,
        vd: 0.03,
        vr: 14,
      });
    },
    die() {
      voice({
        d: 0.85,
        f: [520, 700, 330, 160],
        F1: [900, 1000, 700, 550],
        F2: [2000, 2300, 1600, 1200],
        q: 6,
        v: 1,
        att: 0.02,
        vd: 0.03,
        vr: 12,
      });
    },
  },
  sheep: {
    say() {
      voice({
        d: 0.75,
        f: [230, 250, 215, 190],
        F1: [700, 880, 650, 600],
        F2: [1400, 1600, 1300, 1200],
        q: 6,
        v: 1.1,
        att: 0.05,
        vd: 0.07,
        vr: 24,
        nz: 0.04,
        nzf: 1500,
      });
    },
    hurt() {
      voice({
        d: 0.4,
        f: [320, 270, 210],
        F1: [800, 900, 700],
        F2: [1500, 1600, 1300],
        q: 6,
        v: 1.1,
        att: 0.02,
        vd: 0.08,
        vr: 26,
      });
    },
    die() {
      voice({
        d: 0.7,
        f: [300, 250, 170, 110],
        F1: [800, 850, 650, 500],
        F2: [1500, 1500, 1200, 900],
        q: 6,
        v: 1.1,
        att: 0.02,
        vd: 0.08,
        vr: 22,
      });
    },
  },
  chicken: {
    say() {
      const n = 2 + ri(2);
      for (let i = 0; i < n; i++)
        voice({
          d: 0.07,
          f: [620, 900, 560],
          F1: [1300, 1700, 1200],
          F2: [2600, 3000, 2400],
          q: 7,
          v: 1,
          att: 0.005,
          delay: i * 0.12 + rr(0, 0.03),
        });
    },
    hurt() {
      voice({
        d: 0.25,
        f: [800, 1300, 700],
        F1: [1500, 1900, 1400],
        F2: [2800, 3200, 2600],
        q: 7,
        v: 1,
        att: 0.01,
        vd: 0.06,
        vr: 20,
      });
    },
    die() {
      voice({
        d: 0.4,
        f: [900, 600, 300],
        F1: [1700, 1300, 900],
        F2: [3000, 2500, 1900],
        q: 7,
        v: 1,
        att: 0.01,
        vd: 0.06,
        vr: 25,
      });
    },
  },
  zombie: {
    say() {
      voice({
        d: 1.1,
        f: [88, 112, 92, 68],
        F1: [480, 650, 520, 420],
        F2: [880, 1050, 900, 760],
        q: 5,
        v: 1,
        att: 0.12,
        vd: 0.045,
        vr: 4.5,
        nz: 0.16,
        nzf: 650,
      });
    },
    hurt() {
      voice({
        d: 0.4,
        f: [140, 105, 85],
        F1: [600, 520, 430],
        F2: [1000, 900, 800],
        q: 5,
        v: 1.1,
        att: 0.02,
        vd: 0.05,
        vr: 9,
        nz: 0.12,
        nzf: 800,
      });
    },
    die() {
      voice({
        d: 1,
        f: [120, 80, 50, 35],
        F1: [550, 450, 360, 300],
        F2: [950, 800, 650, 500],
        q: 5,
        v: 1.1,
        att: 0.03,
        vd: 0.05,
        vr: 6,
        nz: 0.15,
        nzf: 700,
      });
    },
  },
  skeleton: {
    say() {
      for (let i = 0; i < 5; i++) burst(0.03, jit(2600, 0.25), 4, 0.22, i * 0.055 + rr(0, 0.02), 'bandpass');
      tone(jit(780, 0.1), 0.02, 'square', 0.04, 0.03);
    },
    hurt() {
      for (let i = 0; i < 4; i++) burst(0.03, jit(2200, 0.25), 4, 0.3, i * 0.04);
      tone(jit(300, 0.1), 0.06, 'square', 0.1, 0, 150);
    },
    die() {
      for (let i = 0; i < 10; i++)
        burst(0.035, jit(2400, 0.3), 3.5, 0.25, i * 0.07 + rr(0, 0.03), 'bandpass');
      burst(0.3, 800, 1, 0.2, 0, 'lowpass');
    },
  },
  creeper: {
    say() {},
    fuse() {
      burst(1.55, jit(4800, 0.08), 0.7, 0.4, 0, 'highpass');
      burst(1.55, 2600, 0.8, 0.2, 0, 'bandpass');
    },
    hurt() {
      burst(0.25, 4500, 0.7, 0.4, 0, 'highpass');
    },
    die() {
      burst(0.45, 3600, 0.6, 0.45, 0, 'highpass', 0, 900);
    },
  },
  spider: {
    say() {
      burst(0.35, 2200, 2.5, 0.25, 0, 'bandpass', 0, 1400);
      for (let i = 0; i < 4; i++) burst(0.02, 3000, 5, 0.15, 0.1 + i * 0.05);
    },
    hurt() {
      burst(0.3, 2600, 2, 0.35, 0, 'bandpass', 0, 1200);
      voice({ d: 0.2, f: [700, 500], F1: [1600, 1300], F2: [3000, 2500], q: 6, v: 0.5, att: 0.01, nz: 0.1 });
    },
    die() {
      burst(0.5, 2200, 2, 0.35, 0, 'bandpass', 0, 600);
      voice({ d: 0.5, f: [800, 300], F1: [1600, 900], F2: [3000, 1800], q: 6, v: 0.5, att: 0.01, nz: 0.1 });
    },
  },
};
/* ---- mobs: usa as amostras dos vídeos; a síntese antiga fica de reserva até decodificar ---- */
const MS = {};
for (const t in MS0) {
  MS[t] = {};
  for (const k in MS0[t]) {
    const f = MS0[t][k];
    MS[t][k] = () => {
      const g = SG[t] && SG[t][k];
      if (g && smpG(g)) return;
      f();
    };
  }
}
for (const t in SG) {
  if (!MS[t]) MS[t] = {};
  for (const k in SG[t])
    if (!MS[t][k])
      MS[t][k] = (
        (g) => () =>
          smpG(g)
      )(SG[t][k]);
  if (!MS[t].say) MS[t].say = () => {};
}
const SND = {
  dig(k) {
    blk(k, 2);
  },
  mine(k) {
    blk(k, 1);
  },
  step(k) {
    blk(k, 0);
  },
  place(k) {
    blk(k, 1);
  },
  hurt() {
    voice({
      d: 0.24,
      f: [200, 150, 115],
      F1: [680, 520, 430],
      F2: [1150, 950, 820],
      q: 4,
      v: 1,
      att: 0.01,
      nz: 0.05,
      nzf: 900,
      dest: SFXG,
    });
  },
  hit() {
    burst(0.09, 1800, 1.2, 0.5, 0, 'bandpass', 0, 700);
    tone(jit(230, 0.1), 0.08, 'square', 0.14, 0, 90);
  },
  click() {
    burst(0.03, 3500, 2, 0.18);
    tone(1200, 0.025, 'square', 0.03);
  },
  pop() {
    tone(jit(520, 0.1), 0.1, 'sine', 0.15, 0, 950);
  },
  xp() {
    tone(jit(900, 0.15), 0.12, 'sine', 0.12, 0, 1500);
    tone(jit(1350, 0.15), 0.1, 'sine', 0.06, 0.03, 2000);
  },
  eat() {
    for (let i = 0; i < 3; i++) {
      const t = i * 0.19;
      burst(0.08, jit(1300, 0.2), 1.2, 0.34, t, 'bandpass', 0, 550);
      burst(0.05, jit(3200, 0.2), 1, 0.1, t);
      tone(jit(170, 0.1), 0.06, 'triangle', 0.14, t, 90);
    }
  },
  explode() {
    burst(1.5, 1500, 0.5, 1, 0, 'lowpass', 0, 70, 0.4);
    burst(0.14, 6000, 0.8, 0.5, 0, 'highpass');
    tone(72, 1.2, 'sine', 0.95, 0, 26);
    crunch(12, 0.9, 900, 1, 0.2);
  },
  bow() {
    tone(jit(260, 0.08), 0.14, 'triangle', 0.3, 0, 110);
    burst(0.16, 3200, 2, 0.15, 0, 'highpass');
    burst(0.25, 900, 1, 0.1, 0.03, 'bandpass', 0, 400);
  },
  splash() {
    burst(0.35, 1800, 0.6, 0.38, 0, 'bandpass', 0, 500);
    for (let i = 0; i < 4; i++) tone(jit(520, 0.3), 0.09, 'sine', 0.08, rr(0, 0.25), jit(1200, 0.2));
  },
  level() {
    [659, 784, 988, 1319].forEach((f, i) => {
      tone(f, 0.5, 'sine', 0.16, i * 0.1, 0, 0, 0.4);
      tone(f * 2, 0.3, 'sine', 0.05, i * 0.1);
    });
  },
  die() {
    SND.hurt();
    voice({
      d: 0.9,
      f: [160, 110, 70, 45],
      F1: [600, 450, 380, 300],
      F2: [1000, 800, 650, 500],
      q: 4,
      v: 0.9,
      att: 0.02,
      delay: 0.2,
      nz: 0.08,
      nzf: 700,
      dest: SFXG,
    });
  },
  open(t) {
    if (!AC) return;
    if (t === 'chest') {
      tone(jit(150, 0.05), 0.45, 'sawtooth', 0.08, 0, 260);
      tone(jit(220, 0.05), 0.4, 'triangle', 0.06, 0.02, 340);
      burst(0.3, 900, 2, 0.1, 0.05);
    } else if (t === 'furnace') {
      crunch(8, 0.5, 1500, 1.5, 0.12);
      burst(0.5, 700, 0.8, 0.1, 0, 'lowpass');
    } else blk('wood', 1);
  },
  close(t) {
    if (!AC) return;
    if (t === 'chest') {
      tone(jit(260, 0.05), 0.2, 'triangle', 0.1, 0, 120);
      burst(0.08, 500, 1, 0.2, 0, 'lowpass');
    } else blk('wood', 0);
  },
  say(m, dist) {
    if (!AC) return;
    mobBus(m, dist);
    try {
      const o = MS[m.type];
      o && o.say();
    } finally {
      MD = null;
    }
  },
  mobv(m, k) {
    if (!AC) return;
    mobBus(m, Math.hypot(P.x - m.x, P.z - m.z));
    try {
      const o = MS[m.type];
      o && o[k] && o[k]();
    } finally {
      MD = null;
    }
  },
  mstep(m, dist) {
    if (!AC) return;
    mobBus(m, dist, 0.55);
    try {
      const sg = SG[m.type];
      if (sg && sg.step && smpG(sg.step)) return;
      const b = getB(Math.floor(m.x), Math.floor(m.y - 0.1), Math.floor(m.z));
      if (b > 0) blk(BD[b].snd, 0);
    } finally {
      MD = null;
    }
  },
  hover() {
    if (!AC) return;
    tone(2100, 0.022, 'square', 0.009, 0, 1700);
  },
  thunderAt(dist, pan) {
    const far = clamp((dist - 10) / 95, 0, 1);
    setTimeout(() => SND.thunder(far, pan), dist < 18 ? 0 : dist * 13);
  },
  thunder(far, pan) {
    if (!AC) return;
    far = far == null ? 0.4 : far;
    const n = 1 - far * 0.72,
      D = AMBG,
      t = AC.currentTime;
    const bus = AC.createGain();
    bus.gain.value = 1.1;
    if (AC.createStereoPanner) {
      const pn = AC.createStereoPanner();
      pn.pan.value = clamp((pan || 0) * (1 - far * 0.45), -1, 1);
      bus.connect(pn);
      pn.connect(D);
    } else bus.connect(D);
    /* estalo seco + rasgo + crepitar (só quando o raio está perto) */
    if (far < 0.8) {
      const ck = Math.pow(1 - far / 0.8, 1.15);
      burst(0.04, 9500, 0.5, 1 * ck, 0, 'highpass', bus);
      burst(0.14, 6500, 0.8, 0.8 * ck, 0, 'bandpass', bus, 1100, 0.3);
      burst(0.6, 2800, 0.45, 0.6 * ck, 0.02, 'bandpass', bus, 260, 0.55);
      for (let i = 0; i < 16; i++)
        burst(
          0.015 + Math.random() * 0.05,
          jit(3200, 0.7),
          1.4,
          (0.12 + Math.random() * 0.5) * ck,
          0.05 + i * 0.028 + Math.random() * 0.04,
          'bandpass',
          bus,
          0,
          0.2,
        );
    }
    /* trovoada: camadas de ruído marrom com ondulações que vão rolando */
    const rum = (lp0, lp1, gain, dur, delay, rev) => {
      const t0 = t + delay,
        sr = AC.createBufferSource();
      sr.buffer = NB.brown;
      sr.loop = true;
      const lp = AC.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(lp0, t0);
      lp.frequency.exponentialRampToValueAtTime(lp1, t0 + dur);
      const g = AC.createGain();
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.12 + far * 0.6);
      const m = 3 + ri(4);
      for (let i = 1; i <= m; i++) {
        const tt = clamp((dur * i) / (m + 1) + rr(-0.12, 0.12) * dur, 0.3, dur - 0.2);
        g.gain.linearRampToValueAtTime(gain * (1 - i / (m + 1)) * (0.5 + Math.random() * 0.7), t0 + tt);
      }
      g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
      sr.connect(lp);
      lp.connect(g);
      g.connect(bus);
      rsend(g, rev);
      sr.start(t0, Math.random() * 2);
      sr.stop(t0 + dur + 0.1);
    };
    rum(260 + n * 300, 50, 0.95 * n + 0.2, 3.6 + n * 2.2 + far * 1.6, 0.04, 0.55);
    rum(800 + n * 500, 90, 0.55 * n + 0.1, 2.2 + n * 1.6, 0, 0.4);
    rum(130, 38, 0.8 * n + 0.15, 4.6 + far * 2.2, 0.3, 0.7);
    tone(jit(58, 0.1), 2.4 + far * 1.2, 'sine', 0.5 * n + 0.1, 0.05, 22, bus);
  },
};
