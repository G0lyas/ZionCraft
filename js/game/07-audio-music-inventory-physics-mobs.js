'use strict';
/* ---- eventos do jogo com os sons dos vídeos ---- */
const SND0 = Object.assign({}, SND);
SND.fallT = 0;
SND.lavaT = 0;
SND.hurt = function () {
  if (performance.now() - SND.fallT < 160) return;
  SND0.hurt();
};
SND.fall = function (h) {
  SND.fallT = performance.now();
  smp('fall', { v: clamp(0.6 + h * 0.04, 0.6, 1), dest: SFXG, rev: 0.05 });
};
SND.eat = function () {
  if (!smp('eat', { v: 0.95, dest: SFXG, jit: 0.06 })) SND0.eat();
};
SND.splash = function () {
  const v = clamp(0.5 + Math.max(0, -P.vy) / 16, 0.5, 1);
  if (!smp('splash', { v, dest: SFXG, jit: 0.12 })) SND0.splash();
};
SND.click = function () {
  if (!smp('click', { v: 0.6, dest: SFXG, jit: 0.12 })) SND0.click();
};
SND.pop = function () {
  if (!smp('chicken.plop', { v: 0.7, dest: SFXG, jit: 0.25 })) SND0.pop();
};
SND.xp = function () {
  if (!smp('xp', { v: 0.75, dest: SFXG, jit: 0.2 })) SND0.xp();
};
SND.lava = function () {
  const n = performance.now();
  if (n - SND.lavaT < 2500) return;
  SND.lavaT = n;
  smp('lava', { v: 0.85, dest: SFXG, jit: 0.04, rev: 0.1 });
};
SND.die = function () {
  SND0.die();
  if (P._lv) {
    SND.lavaT = 0;
    SND.lava();
  }
};
SND.explode = function (x, y, z) {
  let v = 1;
  if (x !== undefined) v = clamp(1.2 - Math.hypot(P.x - x, P.y - y, P.z - z) / 36, 0.3, 1);
  const k = Math.random() < 0.22 ? 'tnt2' : 'creeper.explode' + (1 + ri(4));
  if (!smp(k, { v, dest: SFXG, rev: 0.12, jit: 0.08 })) SND0.explode();
};
SND.open = function (t) {
  if (!AC) return;
  if (smp(t === 'chest' ? 'chest.open' : 'door.open', { v: 0.9, dest: SFXG, rev: 0.05 })) return;
  SND0.open(t);
};
SND.close = function (t) {
  if (!AC) return;
  if (smp(t === 'chest' ? 'chest.close' : 'door.close', { v: 0.9, dest: SFXG, rev: 0.05 })) return;
  SND0.close(t);
};
/* passos: amostras "Footsteps" nos materiais macios (tom por material); pedra/madeira/vidro seguem sintéticos */
const STP = { grass: 1, dirt: 0.9, sand: 1.14, gravel: 0.8, snow: 1.06, cloth: 0.95 };
let stpLast = -1;
function blk(k, m) {
  if (!AC) return;
  if (m === 0 && STP[k] && SMP.step1) {
    let i;
    do {
      i = 1 + ri(11);
    } while (i === stpLast);
    stpLast = i;
    if (smp('step' + i, { v: k === 'cloth' ? 0.75 : 0.9, rate: STP[k], jit: 0.12 })) return;
  }
  (BLK[k] || BLK.stone)[m]();
}
/* trovão: mais alto, estalo seco forte, trovoada em camadas com ecos rolando */
SND.thunder = function (far, pan) {
  if (!AC) return;
  far = far == null ? 0.4 : far;
  const n = 1 - far * 0.7,
    t = AC.currentTime,
    D = SFXG;
  const bus = AC.createGain();
  bus.gain.value = 2.15;
  if (AC.createStereoPanner) {
    const pn = AC.createStereoPanner();
    pn.pan.value = clamp((pan || 0) * (1 - far * 0.45), -1, 1);
    bus.connect(pn);
    pn.connect(D);
  } else bus.connect(D);
  if (far < 0.8) {
    const ck = Math.pow(1 - far / 0.8, 1.1);
    burst(0.05, 9500, 0.5, 1.1 * ck, 0, 'highpass', bus);
    burst(0.16, 6500, 0.8, 0.9 * ck, 0, 'bandpass', bus, 1100, 0.3);
    burst(0.7, 2800, 0.45, 0.7 * ck, 0.02, 'bandpass', bus, 240, 0.55);
    for (let i = 0; i < 10; i++)
      burst(
        0.015 + Math.random() * 0.05,
        jit(3200, 0.7),
        1.4,
        (0.12 + Math.random() * 0.5) * ck,
        0.05 + i * 0.04 + Math.random() * 0.05,
        'bandpass',
        bus,
        0,
        0.2,
      );
  }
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
    g.gain.linearRampToValueAtTime(gain, t0 + 0.1 + far * 0.55);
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
  rum(300 + n * 320, 50, 1.15 * n + 0.25, 3.8 + n * 2.4 + far * 1.8, 0.04, 0.55);
  rum(850 + n * 520, 90, 0.7 * n + 0.12, 2.3 + n * 1.7, 0, 0.4);
  rum(140, 36, 1.0 * n + 0.2, 4.8 + far * 2.4, 0.3, 0.7);
  rum(200 + n * 160, 44, 0.55 * n + 0.15, 3.5 + far * 2, 0.9 + Math.random() * 0.9, 0.85);
  tone(jit(56, 0.1), 2.6 + far * 1.3, 'sine', 0.65 * n + 0.12, 0.05, 21, bus);
};
/* ---- ambiente: chuva, vento, caverna, bichos ---- */
function loopSrc(buf, type, f, q) {
  const s = AC.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  const b = AC.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  const g = AC.createGain();
  g.gain.value = 0;
  s.connect(b);
  b.connect(g);
  g.connect(AMBG);
  s.start(0, Math.random() * 2);
  return { s, b, g };
}
function startAmbience() {
  AMB.rn1 = loopSrc(NB.white, 'bandpass', 4600, 0.4);
  AMB.wh = loopSrc(NB.white, 'bandpass', 800, 7);
  AMB.rn2 = loopSrc(NB.brown, 'lowpass', 520, 0.7);
  AMB.rd = loopSrc(NB.rain, 'highpass', 1400, 0.5);
  AMB.rd2 = loopSrc(NB.rain, 'lowpass', 1200, 0.7);
  AMB.rd2.s.playbackRate.value = 0.78;
  AMB.wn = loopSrc(NB.brown, 'bandpass', 420, 0.8);
  const lf = AC.createOscillator(),
    lg = AC.createGain();
  lf.frequency.value = 0.09;
  lg.gain.value = 220;
  lf.connect(lg);
  lg.connect(AMB.wn.b.frequency);
  lf.start();
  const cg = AC.createGain();
  cg.gain.value = 0;
  const o1 = AC.createOscillator(),
    o2 = AC.createOscillator(),
    lp = AC.createBiquadFilter();
  o1.type = 'sine';
  o1.frequency.value = 54;
  o2.type = 'triangle';
  o2.frequency.value = 81.5;
  lp.type = 'lowpass';
  lp.frequency.value = 180;
  o1.connect(lp);
  o2.connect(lp);
  lp.connect(cg);
  cg.connect(AMBG);
  o1.start();
  o2.start();
  AMB.cv = { g: cg };
  setInterval(ambTick, 100);
}
let AWX = 0;
function audioWx(dt, cold, under, hw) {
  if (!AC || !AMB.rn1) return;
  AWX += dt;
  if (AWX < 0.07) return;
  dt = AWX;
  AWX = 0;
  const w = G.wx,
    T = AC.currentTime,
    run = G.run;
  w.k += ((w.rain && run ? 1 : 0) - w.k) * Math.min(1, dt * 0.35);
  const snowy = cold || w.snow,
    ri = w.storm ? 1 : w.ri,
    lvl = run && !snowy ? w.k * (0.25 + ri * 0.75) : 0,
    st = w.storm && run && !snowy ? w.k : 0;
  AMB.rn1.g.gain.setTargetAtTime(lvl * (0.3 + st * 0.2) * (under ? 0.5 : 1), T, 0.35);
  AMB.rn1.b.frequency.setTargetAtTime(under ? 1700 : 4600 - st * 1000, T, 0.4);
  AMB.rn2.g.gain.setTargetAtTime(lvl * (0.5 + st * 0.3) * (under ? 0.8 : 1), T, 0.35);
  AMB.rd.g.gain.setTargetAtTime(under ? 0 : lvl * (0.5 + st * 0.25), T, 0.35);
  AMB.rd2.g.gain.setTargetAtTime(under ? lvl * 0.55 : lvl * 0.12, T, 0.35);
  const alt = clamp((P.y - SEA - 6) / 30, 0, 1),
    gust = 0.8 + 0.2 * Math.sin(T * 0.4) + 0.12 * Math.sin(T * 0.97);
  const wt = run
    ? hw
      ? 0
      : (under ? 0.015 : 0.045 + alt * 0.12) *
        (1 + (w.storm ? 2.8 : w.rain ? 0.9 : 0) + (snowy && w.rain ? 1.2 : 0)) *
        gust
    : 0.03;
  AMB.wn.g.gain.setTargetAtTime(wt, T, 0.8);
  if (AMB.wh) {
    AMB.wh.g.gain.setTargetAtTime(run && !hw && !under ? st * 0.04 * gust : 0, T, 0.6);
    AMB.wh.b.frequency.setTargetAtTime(650 + Math.sin(T * 0.7) * 250 + Math.sin(T * 1.9) * 120, T, 0.25);
  }
  UW.frequency.setTargetAtTime(hw ? 420 : 22000, T, 0.15);
  AMB.cv.g.gain.setTargetAtTime(run && ENV.cave ? clamp((SEA + 4 - P.y) / 30, 0.2, 1) * 0.06 : 0, T, 1.5);
}
function bird() {
  const f = jit(rr(2400, 4200), 0.1),
    n = 2 + ri(4),
    sp = rr(0.07, 0.11),
    v = 0.03 + Math.random() * 0.02;
  for (let i = 0; i < n; i++)
    tone(f * (i % 2 ? 1.18 : 0.95), 0.06, 'sine', v, i * sp, f * (1.2 + Math.random() * 0.4), AMBG);
}
function caveSound() {
  if (Math.random() < 0.5 && smp('cave1', { v: 0.62, dest: AMBG, rev: 0.7, jit: 0.22 })) return;
  const r = ri(6);
  if (r === 0) {
    const n = 1 + ri(3);
    for (let i = 0; i < n; i++)
      tone(jit(1400, 0.3), 0.1, 'sine', 0.12, i * rr(0.5, 1.4), jit(650, 0.2), AMBG, 0.9);
  } else if (r === 1) {
    const t = AC.currentTime,
      s = AC.createBufferSource();
    s.buffer = NB.brown;
    s.loop = true;
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;
    const g = AC.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.7, t + 1.2);
    g.gain.linearRampToValueAtTime(0, t + 3.6);
    s.connect(lp);
    lp.connect(g);
    g.connect(AMBG);
    s.start(t, Math.random() * 2);
    s.stop(t + 3.7);
  } else if (r === 2)
    voice({
      d: 2.6,
      f: [62, 80, 58],
      F1: [300, 430, 280],
      F2: [620, 780, 560],
      q: 5,
      v: 0.5,
      att: 0.7,
      vd: 0.03,
      vr: 3,
      nz: 0.05,
      nzf: 500,
      dest: AMBG,
      rev: 0.9,
    });
  else if (r === 3)
    voice({
      d: 1.3,
      f: [92, 70],
      F1: [520, 430],
      F2: [900, 760],
      q: 5,
      v: 0.35,
      att: 0.1,
      vd: 0.05,
      vr: 5,
      nz: 0.12,
      nzf: 700,
      dest: AMBG,
      rev: 0.8,
    });
  else if (r === 4) {
    crunch(6, 0.9, 2400, 1, 0.06, 'bandpass', AMBG);
    tone(jit(160, 0.2), 0.1, 'triangle', 0.12, 0.4, 100, AMBG, 0.8);
  } else {
    tone(jit(200, 0.1), 0.09, 'triangle', 0.18, 0, 130, AMBG, 0.9);
    tone(jit(200, 0.1), 0.09, 'triangle', 0.14, 0.32, 130, AMBG, 0.9);
  }
}
function ambTick() {
  if (!AC || document.hidden) return;
  if (!G.run) {
    if (Math.random() < 0.02) bird();
    return;
  }
  const now = performance.now();
  if (now - ENV.last > 700) {
    ENV.last = now;
    const x = Math.floor(P.x),
      y = Math.floor(P.y + 1),
      z = Math.floor(P.z),
      sy = surfaceY(x, z);
    ENV.under = skyAt(x, y, z) < 1;
    ENV.cave = ENV.under && sy >= 0 && sy > P.y + 5;
    let lava = 0,
      water = 0;
    for (let dx = -3; dx <= 3; dx++)
      for (let dy = -2; dy <= 2; dy++)
        for (let dz = -3; dz <= 3; dz++) {
          const b = getB(x + dx, y + dy, z + dz);
          if (b === B.LAVA) lava++;
          else if (b === B.WATER) water++;
        }
    ENV.lava = lava;
    ENV.water = water;
    const bi = biomeAt(x, z);
    ENV.cold = bi.temp < 0.37;
    ENV.desert = bi.temp > 0.6 && bi.hum < 0.46;
  }
  const w = G.wx,
    dl = daylight(),
    out = !ENV.under,
    snowy = ENV.cold || w.snow;
  if (out && !w.rain && !ENV.cold && P.y > SEA - 3) {
    if (!ENV.desert && dl > 0.55 && Math.random() < 0.025) bird();
    if (!G.zm && dl < 0.3 && Math.random() < 0.07) {
      const f = jit(4300, 0.04);
      for (let i = 0; i < 3; i++) tone(f, 0.035, 'sine', 0.018, i * 0.05, 0, AMBG);
    }
  }
  if (ENV.water > 12 && Math.random() < 0.03) {
    burst(0.2, jit(900, 0.3), 1.6, 0.07, 0, 'bandpass', AMBG, 500);
    if (!G.zm) tone(jit(380, 0.3), 0.07, 'sine', 0.05, 0.02, jit(900, 0.2), AMBG);
  }
  if (ENV.lava > 2 && Math.random() < 0.05) {
    burst(0.08, jit(320, 0.3), 2, 0.22, 0, 'bandpass', AMBG);
    tone(jit(130, 0.2), 0.1, 'sine', 0.18, 0, 70, AMBG);
  }
  ENV.caveT -= 0.1;
  if (ENV.cave && ENV.caveT <= 0) {
    ENV.caveT = rr(16, 48);
    if (!G.zm) caveSound();
  }
}
/* ---- música: piano calmo + pads, gerativa e original (menu e jogo) ---- */
const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);
const MUS = { next: 0, end: 0, last: -1 };
function pnote(f, v, delay, len) {
  const t = AC.currentTime + (delay || 0),
    L = len || (f < 180 ? 7 : f < 400 ? 5.5 : f < 900 ? 4.2 : 3);
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(8000, 1400 + f * 4), t);
  lp.frequency.exponentialRampToValueAtTime(Math.min(2400, 500 + f * 1.5), t + 1.5);
  lp.Q.value = 0.4;
  const out = AC.createGain();
  lp.connect(out);
  out.connect(MUSG);
  rsend(out, 0.8);
  [
    [1, 1, 1],
    [1.003, 0.5, 0.9],
    [2, 0.3, 0.6],
    [3, 0.12, 0.4],
  ].forEach(([m, a, k]) => {
    const o = AC.createOscillator(),
      g = AC.createGain(),
      pk = v * a;
    o.type = 'sine';
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.007);
    g.gain.exponentialRampToValueAtTime(pk * 0.32, t + 0.45 * k);
    g.gain.exponentialRampToValueAtTime(0.0001, t + L * k);
    o.connect(g);
    g.connect(lp);
    o.start(t);
    o.stop(t + L * k + 0.05);
  });
  burst(0.03, jit(1800, 0.2), 1, v * 0.35, delay || 0, 'lowpass', MUSG);
}
function pad(f, dur, v, delay) {
  const t = AC.currentTime + (delay || 0),
    lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 650 + Math.min(f, 400);
  lp.Q.value = 0.5;
  const g = AC.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + dur * 0.35);
  g.gain.linearRampToValueAtTime(v * 0.8, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.2);
  lp.connect(g);
  g.connect(MUSG);
  rsend(g, 0.9);
  [-6, 6].forEach((dt) => {
    const o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.detune.value = dt;
    o.connect(lp);
    o.start(t);
    o.stop(t + dur + 1.3);
  });
  const s = AC.createOscillator(),
    sg = AC.createGain();
  s.type = 'sine';
  s.frequency.value = f / 2;
  sg.gain.value = 0.6;
  s.connect(sg);
  sg.connect(lp);
  s.start(t);
  s.stop(t + dur + 1.3);
}
const PROGS = [
  [
    [0, [0, 4, 7, 11]],
    [9, [0, 3, 7, 10]],
    [5, [0, 4, 7, 11]],
    [7, [0, 2, 7, 9]],
  ],
  [
    [0, [0, 4, 7, 11]],
    [7, [0, 4, 7, 9]],
    [9, [0, 3, 7, 10]],
    [5, [0, 4, 7, 11]],
  ],
  [
    [0, [0, 3, 7, 10]],
    [8, [0, 4, 7, 11]],
    [3, [0, 4, 7, 11]],
    [10, [0, 4, 7, 9]],
  ],
  [
    [0, [0, 3, 7, 10]],
    [5, [0, 3, 7, 10]],
    [8, [0, 4, 7, 11]],
    [7, [0, 3, 7, 10]],
  ],
  [
    [5, [0, 4, 7, 11]],
    [0, [0, 4, 7, 11]],
    [9, [0, 3, 7, 10]],
    [7, [0, 2, 7, 10]],
  ],
];
function playPiece(menu) {
  let pi;
  do {
    pi = ri(PROGS.length);
  } while (pi === MUS.last);
  MUS.last = pi;
  const minor = pi === 2 || pi === 3,
    root = pick([45, 46, 48, 50, 52, 53]),
    sc = minor ? [0, 2, 3, 7, 10] : [0, 2, 4, 7, 9],
    beat = menu ? 0.98 : 0.84,
    bar = beat * 4,
    reps = menu ? 2 : 1,
    prog = PROGS[pi];
  const sn = (deg, oct) => root + 12 * oct + sc[((deg % 5) + 5) % 5] + 12 * Math.floor(deg / 5);
  let mel = 3 + ri(3);
  const jobs = [];
  for (let r = 0; r < reps; r++)
    prog.forEach(([off, ch]) =>
      jobs.push(() => {
        const rt = root + off;
        pnote(m2f(rt - 12), 0.15, 0, 8);
        if (Math.random() < 0.75) pnote(m2f(rt - 12 + ch[2]), 0.07, beat * 2, 6);
        [0, 1, 2].forEach((k) => pad(m2f(rt + ch[k]), bar, menu ? 0.022 : 0.016, 0));
        const pat = pick([
            [0, 1, 2, 3, 2, 1],
            [0, 2, 1, 3, 1, 2],
            [0, 1, 2, 1, 3, 2],
            [1, 2, 3, 2, 1, 0],
          ]),
          stp = bar / pat.length;
        pat.forEach((k, i) => {
          if (Math.random() < 0.88)
            pnote(
              m2f(rt + 12 + ch[k] + (Math.random() < 0.18 ? 12 : 0)),
              0.05 + Math.random() * 0.04,
              Math.max(0, stp * i + rr(-0.015, 0.02)),
            );
        });
        if (Math.random() < (menu ? 0.85 : 0.7)) {
          const nm = 1 + ri(3);
          for (let j = 0; j < nm; j++) {
            mel = clamp(mel + pick([-2, -1, -1, 1, 1, 2, 0]), 0, 9);
            pnote(
              m2f(sn(mel, 2)),
              0.07 + Math.random() * 0.05,
              Math.floor(Math.random() * 7) * beat * 0.5,
              5,
            );
          }
        }
        if (menu && Math.random() < 0.4)
          tone(m2f(root + 36 + sc[ri(5)]), 1.4, 'sine', 0.012, rr(0, bar * 0.8), 0, MUSG, 0.9);
      }),
    );
  jobs.push(() => {
    pnote(m2f(root), 0.12, 0, 9);
    pnote(m2f(root + 7), 0.07, 0.15, 8);
    pnote(m2f(root + 12 + (minor ? 3 : 4)), 0.06, 0.4, 8);
  });
  jobs.forEach((fn, i) =>
    setTimeout(
      () => {
        if (AC && !(G.zm && G.run)) fn();
      },
      i * bar * 1000,
    ),
  );
  return jobs.length * bar + 7;
}
function musicTick() {
  if (!AC || AC.state !== 'running' || document.hidden || CFG.mus < 0.01 || (G.zm && G.run)) return;
  const now = performance.now();
  if (now < MUS.next) return;
  const menu = !G.run,
    d = playPiece(menu);
  MUS.end = now + d * 1000;
  MUS.next = MUS.end + (menu ? rr(1500, 4500) : rr(40000, 100000));
}
function musicStart() {
  MUS.next = performance.now() + (G.run ? 8000 : 700);
  setInterval(musicTick, 400);
}
/* ---- áudio do menu: ativa o som no primeiro toque, hover nos botões, frases do logo ---- */
function setupMenuAudio() {
  const hint = $('sndHint'),
    evs = ['pointerdown', 'touchstart', 'touchend', 'keydown', 'click'];
  let unlocked = false;
  const hideHint = () => {
    if (hint) hint.style.display = 'none';
  };
  const go = () => {
    /* Criar e retomar o AudioContext dentro do gesto real do usuário. */
    audioInit();
    if (!AC) return;
    if (AC.state !== 'running' && AC.state !== 'closed') {
      try {
        const wake = AC.resume();
        if (wake && wake.then) wake.then(() => {
          if (AC && AC.state === 'running') hideHint();
        }).catch(() => {});
      } catch (e) {}
    }
    if (AC.state === 'running') {
      unlocked = true;
      hideHint();
      evs.forEach((ev) => removeEventListener(ev, go, true));
    } else if (!unlocked && hint) {
      hint.style.display = 'block';
    }
  };
  evs.forEach((ev) => addEventListener(ev, go, { capture: true, passive: true }));
  if (AC) go();
  let hb = null;
  document.addEventListener('mouseover', (e) => {
    const b = e.target.closest && e.target.closest('.btn');
    if (b && b !== hb) {
      hb = b;
      SND.hover();
    } else if (!b) hb = null;
  });
  const sp = [
    'Agora com raios de verdade!',
    'Cuidado com o Creeper!',
    'Chuva e trovões!',
    '100% pixel!',
    'Cuidado na Savana!',
    'Feito com blocos!',
    'Jogue com os Amigos!',
    'Também joga no celular!',
    'Ouça a tempestade!',
    'Construa algo incrível!',
    'Não cave reto para baixo!',
    'Tem lava lá embaixo!',
  ];
  const e = $('splash');
  if (e) e.textContent = sp[Math.floor(Math.random() * sp.length)];
}
/* ---- estado ---- */
const G = {
  dim: 0,
  run: false,
  mode: 'survival',
  diff: 2,
  tod: 0.3,
  time: 0,
  wx: {
    rain: false,
    t: 90,
    flash: 0,
    thunderT: 0,
    storm: false,
    snow: false,
    fog: 0,
    lock: false,
    ri: 0.65,
    k: 0,
  },
  ui: null,
  paused: false,
  debug: false,
  seed: 1,
  name: 'Mundo',
};
const P = {
  x: 0,
  y: 40,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  w: 0.6,
  h: 1.8,
  yaw: 0,
  pitch: 0,
  onG: false,
  wet: false,
  head: false,
  fly: false,
  hp: 20,
  food: 20,
  sat: 5,
  air: 10,
  xp: 0,
  fall: 0,
  hot: 0,
  dead: false,
  inv: Array(36).fill(null),
  spawn: [0, 40, 0],
  hurtT: 0,
  regenT: 0,
  foodT: 0,
  lastFly: 0,
  stepD: 0,
  burnT: 0,
  atkT: 0,
  invT: 0,
  swing: 0,
};
const xpLevel = () => {
  let l = 0,
    x = P.xp;
  while (x >= 5 + l * 3) {
    x -= 5 + l * 3;
    l++;
  }
  return [l, x / (5 + l * 3)];
};
function addXp(n) {
  const l0 = xpLevel()[0];
  P.xp += n;
  if (xpLevel()[0] > l0) SND.level();
  else SND.xp();
}
/* ---- inventário ---- */
const maxStack = (id) => (BD[id] ? 64 : (IT[id] && IT[id].stack) || 64);
function give(id, n, d) {
  n = n || 1;
  for (let i = 0; i < 36 && n > 0; i++) {
    const s = P.inv[i];
    if (s && s.id === id && maxStack(id) > 1 && s.n < maxStack(id)) {
      const a = Math.min(n, maxStack(id) - s.n);
      s.n += a;
      n -= a;
    }
  }
  for (let i = 0; i < 36 && n > 0; i++) {
    if (!P.inv[i]) {
      const a = Math.min(n, maxStack(id));
      P.inv[i] = { id, n: a, d: d == null ? (isTool(id) ? IT[id].dur : 0) : d };
      n -= a;
    }
  }
  return n;
}
const heldItem = () => P.inv[G.hot || 0];
function takeHeld(n) {
  const s = P.inv[G.hot || 0];
  if (!s || G.mode === 'creative') return;
  s.n -= n || 1;
  if (s.n <= 0) P.inv[G.hot || 0] = null;
}
/* ---- receitas ---- */
const RC = [];
const shaped = (rows, leg, out, n) =>
  RC.push({ rows: rows.map((r) => r.split('')), leg, out, n: n || 1, w: rows[0].length, h: rows.length });
const shapeless = (ins, out, n) => RC.push({ ins: ins.slice().sort((a, b) => a - b), out, n: n || 1 });
shapeless([7], 8, 4);
shapeless([29], 8, 4);
shaped(['P', 'P'], { P: 8 }, 100, 4);
shaped(['PP', 'PP'], { P: 8 }, 20);
shaped(['CCC', 'C C', 'CCC'], { C: 4 }, 21);
shaped(['PPP', 'P P', 'PPP'], { P: 8 }, 22);
shaped(['C', 'S'], { C: 101, S: 100 }, 23, 4);
shaped(['C', 'S'], { C: 107, S: 100 }, 23, 4);
shaped(['SS', 'SS'], { S: 5 }, 28);
shaped(['WW', 'WW'], { W: 31 }, 8, 0);
RC.pop();
MATS.forEach((m, mi) => {
  const M = m[5];
  shaped(['MMM', ' S ', ' S '], { M, S: 100 }, 120 + mi);
  shaped(['MM', 'MS', ' S'], { M, S: 100 }, 125 + mi);
  shaped(['MM', 'SM', 'S '], { M, S: 100 }, 125 + mi);
  shaped(['M', 'S', 'S'], { M, S: 100 }, 130 + mi);
  shaped(['M', 'M', 'S'], { M, S: 100 }, 135 + mi);
});
shapeless([101, 102], 150);
shaped(['CCC', 'CIC', 'CCC'], { C: 4, I: 102 }, 33, 2);
function matchRecipe(grid, size) {
  const cells = [];
  let minx = 9,
    miny = 9,
    maxx = -1,
    maxy = -1;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const s = grid[x + y * size];
      if (s) {
        minx = Math.min(minx, x);
        miny = Math.min(miny, y);
        maxx = Math.max(maxx, x);
        maxy = Math.max(maxy, y);
        cells.push(s.id);
      }
    }
  if (!cells.length) return null;
  const w = maxx - minx + 1,
    h = maxy - miny + 1,
    sorted = cells.slice().sort((a, b) => a - b);
  for (const r of RC) {
    if (r.ins) {
      if (r.ins.length === sorted.length && r.ins.every((v, i) => v === sorted[i]))
        return { id: r.out, n: r.n };
      continue;
    }
    if (r.w !== w || r.h !== h) continue;
    let ok = true;
    for (let y = 0; y < h && ok; y++)
      for (let x = 0; x < w && ok; x++) {
        const ch = r.rows[y][x],
          s = grid[x + minx + (y + miny) * size];
        if (ch === ' ') {
          if (s) ok = false;
        } else if (!s || s.id !== r.leg[ch]) ok = false;
      }
    if (ok) return { id: r.out, n: r.n };
  }
  return null;
}
const SMELT = {
  4: [1, 1],
  7: [107, 1],
  29: [107, 1],
  5: [17, 1],
  105: [102, 1],
  106: [103, 1],
  108: [109, 1],
  110: [111, 1],
  112: [113, 1],
  114: [115, 1],
};
const fuelT = (id) => ({ 101: 80, 107: 80, 8: 15, 7: 15, 29: 15, 100: 5, 20: 15, 22: 15 })[id] || 0;
function furnaceTick(e, dt) {
  const rc = e.in && SMELT[e.in.id];
  const can = rc && (!e.out || (e.out.id === rc[0] && e.out.n < 64));
  if (e.burn > 0) e.burn -= dt;
  if (can && e.burn <= 0 && e.fuel && fuelT(e.fuel.id)) {
    e.burnMax = e.burn = fuelT(e.fuel.id);
    e.fuel.n--;
    if (e.fuel.n <= 0) e.fuel = null;
  }
  if (can && e.burn > 0) {
    e.cook += dt;
    if (e.cook >= 10) {
      e.cook = 0;
      if (e.out) e.out.n += rc[1];
      else e.out = { id: rc[0], n: rc[1], d: 0 };
      e.in.n--;
      if (e.in.n <= 0) e.in = null;
    }
  } else if (e.cook > 0) e.cook = Math.max(0, e.cook - dt * 2);
}
/* ---- física ---- */
function boxHit(b) {
  const hw = b.w / 2,
    x0 = Math.floor(b.x - hw),
    x1 = Math.floor(b.x + hw - 1e-6),
    y0 = Math.floor(b.y),
    y1 = Math.floor(b.y + b.h - 1e-6),
    z0 = Math.floor(b.z - hw),
    z1 = Math.floor(b.z + hw - 1e-6);
  for (let y = y0; y <= y1; y++)
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (solidAt(x, y, z)) return true;
  return false;
}
function moveBody(b, dt, noclip) {
  if (noclip) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    return;
  }
  const n = Math.max(1, Math.ceil((Math.max(Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.vz)) * dt) / 0.3)),
    h = dt / n;
  b.onG = false;
  for (let i = 0; i < n; i++) {
    b.x += b.vx * h;
    if (boxHit(b)) {
      b.x -= b.vx * h;
      b.vx = 0;
      b.hitX = true;
    }
    b.z += b.vz * h;
    if (boxHit(b)) {
      b.z -= b.vz * h;
      b.vz = 0;
      b.hitX = true;
    }
    b.y += b.vy * h;
    if (boxHit(b)) {
      b.y -= b.vy * h;
      if (b.vy < 0) b.onG = true;
      b.vy = 0;
    }
  }
}
function liquidAt(x, y, z) {
  const b = getB(Math.floor(x), Math.floor(y), Math.floor(z));
  return b === B.WATER ? 1 : b === B.LAVA ? 2 : 0;
}
/* ---- raycast ---- */
function raycast(ox, oy, oz, dx, dy, dz, max) {
  let x = Math.floor(ox),
    y = Math.floor(oy),
    z = Math.floor(oz);
  const sx = Math.sign(dx),
    sy = Math.sign(dy),
    sz = Math.sign(dz);
  const tx = sx ? Math.abs(1 / dx) : 1e30,
    ty = sy ? Math.abs(1 / dy) : 1e30,
    tz = sz ? Math.abs(1 / dz) : 1e30;
  let mx = sx > 0 ? (x + 1 - ox) * tx : sx < 0 ? (ox - x) * tx : 1e30,
    my = sy > 0 ? (y + 1 - oy) * ty : sy < 0 ? (oy - y) * ty : 1e30,
    mz = sz > 0 ? (z + 1 - oz) * tz : sz < 0 ? (oz - z) * tz : 1e30,
    t = 0,
    nx = 0,
    ny = 0,
    nz = 0;
  for (let i = 0; i < 64 && t <= max; i++) {
    const b = getB(x, y, z);
    if (b > 0 && !BD[b].liquid) return { x, y, z, id: b, nx, ny, nz, t };
    if (mx < my && mx < mz) {
      x += sx;
      t = mx;
      mx += tx;
      nx = -sx;
      ny = 0;
      nz = 0;
    } else if (my < mz) {
      y += sy;
      t = my;
      my += ty;
      nx = 0;
      ny = -sy;
      nz = 0;
    } else {
      z += sz;
      t = mz;
      mz += tz;
      nx = 0;
      ny = 0;
      nz = -sz;
    }
  }
  return null;
}
/* ---- mobs ---- */
const MOBS = [];
const SPEC = {
  cow: {
    hp: 10,
    w: 0.9,
    h: 1.4,
    sp: 1.2,
    col: ['#4a3426', '#e8e0d0', '#8a6a50'],
    kind: 'quad',
    snd: 'moo',
    food: [108, 1, 2],
  },
  pig: {
    hp: 10,
    w: 0.9,
    h: 0.9,
    sp: 1.3,
    col: ['#e8a0a0', '#f0b0b0', '#d88a8a'],
    kind: 'quad',
    snd: 'oink',
    food: [110, 1, 2],
  },
  sheep: {
    hp: 8,
    w: 0.9,
    h: 1.3,
    sp: 1.2,
    col: ['#ececec', '#c8b090', '#dddddd'],
    kind: 'quad',
    snd: 'moo',
    food: [112, 1, 2],
    wool: 1,
  },
  chicken: {
    hp: 4,
    w: 0.4,
    h: 0.7,
    sp: 1.4,
    col: ['#f4f4f4', '#d83030', '#e8c030'],
    kind: 'quad',
    snd: 'cluck',
    food: [114, 1, 1],
    small: 1,
  },
  zombie: {
    hp: 20,
    w: 0.6,
    h: 1.8,
    sp: 2.3,
    col: ['#2f6a8a', '#5a8a4a', '#2a3a6a'],
    kind: 'biped',
    host: 1,
    dmg: 3,
    xp: 5,
    snd: 'groan',
  },
  skeleton: {
    hp: 20,
    w: 0.6,
    h: 1.8,
    sp: 2,
    col: ['#c8c8c0', '#d8d8d0', '#b0b0a8'],
    kind: 'biped',
    host: 1,
    dmg: 3,
    xp: 5,
    snd: 'rattle',
    shoot: 1,
  },
  creeper: {
    hp: 20,
    w: 0.6,
    h: 1.7,
    sp: 2.1,
    col: ['#4aa84a', '#58b858', '#3a8a3a'],
    kind: 'creeper',
    host: 1,
    xp: 5,
    snd: 'hiss',
  },
  spider: {
    hp: 16,
    w: 1.2,
    h: 0.8,
    sp: 3,
    col: ['#2a2420', '#3a2f28', '#d82020'],
    kind: 'spider',
    host: 1,
    dmg: 2,
    xp: 5,
    snd: 'rattle',
  },
};
const mbox = (w, h, d, col, x, y, z, par) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col }));
  m.position.set(x, y, z);
  m.userData.c = col;
  par.add(m);
  return m;
};
function limb(par, w, h, d, col, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  par.add(g);
  mbox(w, h, d, col, 0, -h / 2, 0, g);
  return g;
}
/* ---- texturas e modelos dos mobs: rostos de pixel art estilo Minecraft ---- */
const MTX = {};
function mkpx(key, w, h, base, v, draw) {
  if (MTX[key]) return MTX[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    id = g.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = (Math.random() - 0.5) * 2 * v,
        i = (y * w + x) * 4;
      id.data[i] = base[0] + k;
      id.data[i + 1] = base[1] + k;
      id.data[i + 2] = base[2] + k;
      id.data[i + 3] = 255;
    }
  g.putImageData(id, 0, 0);
  if (draw) draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return (MTX[key] = t);
}
const fillR = (g, c, x, y, w, h) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
const stampPx = (g, rows, P) =>
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = P[r[x]];
      if (c) fillR(g, c, x, y, 1, 1);
    }
  });
const TM = (t) => new THREE.MeshBasicMaterial({ map: t });
const faces6 = (f, s, t) => {
  const a = TM(s);
  return [a, a, TM(t || s), a, TM(f), a];
};
function tbox(w, h, d, mats, x, y, z, par) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  m.position.set(x, y, z);
  m.userData.t = 1;
  par.add(m);
  return m;
}
function tlimb(par, w, h, d, mats, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  par.add(g);
  tbox(w, h, d, mats, 0, -h / 2, 0, g);
  return g;
}
const camoDraw = (c, w, h) => {
  const cs = ['#3a8c3a', '#4aa84a', '#5cc05c', '#2d7a2d', '#6ad06a'];
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) fillR(c, cs[Math.floor(Math.random() * 5)], x, y, 2, 2);
};
function buildMob(type) {
  const s = SPEC[type],
    g = new THREE.Group(),
    legs = [],
    arms = [];
  const T = (k, w, h, b, v, fn) => mkpx(type + k, w, h, b, v, fn),
    M = (t) => TM(t);
  if (type === 'cow') {
    const bh = s.h * 0.5,
      lh = s.h * 0.4,
      br = [62, 46, 36];
    tbox(
      0.8,
      bh,
      1.3,
      M(
        T('s', 16, 16, br, 8, (c) =>
          [
            [1, 2, 6, 4],
            [9, 1, 5, 6],
            [3, 9, 6, 5],
            [11, 10, 4, 5],
            [0, 13, 3, 3],
          ].forEach((r) => fillR(c, '#e6e0d2', r[0], r[1], r[2], r[3])),
        ),
      ),
      0,
      lh + bh / 2,
      0,
      g,
    );
    const face = T('f', 8, 8, br, 8, (c) =>
      stampPx(
        c,
        ['........', '........', '........', 'wk....kw', '........', '..SSSS..', '.SSnnSS.', '.SSSSSS.'],
        { w: '#f2f2f2', k: '#1a1a1a', S: '#c2a48c', n: '#6e4c3c' },
      ),
    );
    tbox(0.6, 0.55, 0.6, faces6(face, T('hs', 8, 8, br, 8)), 0, lh + bh * 0.9, 0.8, g);
    const horn = M(T('h', 4, 4, [214, 206, 176], 10));
    [-1, 1].forEach((sd) => tbox(0.09, 0.2, 0.09, horn, sd * 0.3, lh + bh * 0.9 + 0.36, 0.7, g));
    tbox(0.22, 0.12, 0.3, M(T('u', 4, 4, [232, 166, 160], 8)), 0, lh - 0.04, -0.35, g);
    const leg = M(T('l', 4, 8, br, 8, (c) => fillR(c, '#34312e', 0, 6, 4, 2)));
    [
      [-0.25, 0.45],
      [0.25, 0.45],
      [-0.25, -0.45],
      [0.25, -0.45],
    ].forEach((p) => legs.push(tlimb(g, 0.2, lh, 0.2, leg, p[0], lh, p[1])));
  } else if (type === 'pig') {
    const bh = s.h * 0.5,
      lh = s.h * 0.4,
      pk = [236, 162, 162];
    tbox(0.8, bh, 1.3, M(T('s', 8, 8, pk, 9)), 0, lh + bh / 2, 0, g);
    const face = T('f', 8, 8, pk, 9, (c) =>
      stampPx(
        c,
        ['........', '........', '........', 'wb....bw', '........', '........', '........', '........'],
        { w: '#ffffff', b: '#2c2058' },
      ),
    );
    tbox(0.6, 0.55, 0.6, faces6(face, T('hs', 8, 8, pk, 9)), 0, lh + bh * 0.9, 0.8, g);
    tbox(
      0.3,
      0.22,
      0.14,
      faces6(
        T('sn', 6, 4, [220, 134, 134], 6, (c) => {
          fillR(c, '#7a3838', 1, 1, 1, 2);
          fillR(c, '#7a3838', 4, 1, 1, 2);
        }),
        T('sn2', 2, 2, [220, 134, 134], 6),
      ),
      0,
      lh + bh * 0.82,
      1.17,
      g,
    );
    const leg = M(T('l', 4, 8, pk, 9, (c) => fillR(c, '#8a5050', 0, 6, 4, 2)));
    [
      [-0.25, 0.45],
      [0.25, 0.45],
      [-0.25, -0.45],
      [0.25, -0.45],
    ].forEach((p) => legs.push(tlimb(g, 0.2, lh, 0.2, leg, p[0], lh, p[1])));
  } else if (type === 'sheep') {
    const bh = s.h * 0.5,
      lh = s.h * 0.4,
      wool = [236, 234, 228],
      tan = [200, 172, 150];
    tbox(0.9, bh + 0.1, 1.35, M(T('w', 8, 8, wool, 16)), 0, lh + bh / 2 + 0.04, 0, g);
    const face = T('f', 8, 8, tan, 8, (c) =>
      stampPx(
        c,
        ['........', '........', '........', '.wk..kw.', '........', '...nn...', '........', '........'],
        { w: '#f4f4f4', k: '#1c1c1c', n: '#9a7b66' },
      ),
    );
    tbox(0.6, 0.55, 0.6, faces6(face, T('hs', 8, 8, tan, 8)), 0, lh + bh * 0.9, 0.8, g);
    tbox(0.62, 0.16, 0.5, M(T('w', 8, 8, wool, 16)), 0, lh + bh * 0.9 + 0.32, 0.75, g);
    const leg = M(
      T('l', 4, 8, [196, 170, 148], 8, (c) => {
        fillR(c, '#e6e3da', 0, 0, 4, 3);
        fillR(c, '#5e5042', 0, 7, 4, 1);
      }),
    );
    [
      [-0.25, 0.45],
      [0.25, 0.45],
      [-0.25, -0.45],
      [0.25, -0.45],
    ].forEach((p) => legs.push(tlimb(g, 0.2, lh, 0.2, leg, p[0], lh, p[1])));
  } else if (type === 'chicken') {
    const bh = s.h * 0.5,
      lh = s.h * 0.4,
      wh = [246, 246, 246],
      body = M(T('s', 8, 8, wh, 6));
    tbox(0.4, bh, 0.65, body, 0, lh + bh / 2, 0, g);
    const face = T('f', 6, 6, wh, 5, (c) => {
      fillR(c, '#111111', 1, 2, 1, 1);
      fillR(c, '#111111', 4, 2, 1, 1);
    });
    tbox(0.3, 0.3, 0.3, faces6(face, T('hs', 6, 6, wh, 5)), 0, lh + bh + 0.03, 0.4, g);
    tbox(0.1, 0.06, 0.12, M(T('b', 2, 2, [240, 190, 40], 4)), 0, lh + bh + 0.02, 0.6, g);
    const red = M(T('r', 2, 2, [210, 40, 40], 4));
    tbox(0.05, 0.09, 0.04, red, 0, lh + bh - 0.05, 0.57, g);
    tbox(0.05, 0.07, 0.12, red, 0, lh + bh + 0.2, 0.4, g);
    [-1, 1].forEach((sd) => tbox(0.04, 0.2, 0.3, body, sd * 0.22, lh + bh * 0.6, 0, g));
    tbox(0.2, 0.2, 0.08, body, 0, lh + bh * 0.9, -0.35, g);
    const leg = M(T('l', 2, 6, [226, 172, 40], 6));
    [
      [-0.25, 0.45],
      [0.25, 0.45],
      [-0.25, -0.45],
      [0.25, -0.45],
    ].forEach((p) => legs.push(tlimb(g, 0.1, lh, 0.1, leg, p[0] * 0.5, lh, p[1] * 0.5)));
  } else if (type === 'zombie') {
    const sk = [92, 140, 76],
      sh = [40, 150, 160],
      pn = [52, 52, 140];
    const face = T('f', 8, 8, sk, 9, (c) =>
      stampPx(
        c,
        ['........', '........', '........', '.EE..EE.', '.eE..Ee.', '...nn...', '.mmmmmm.', '........'],
        { E: '#1c1c70', e: '#3a3aa0', n: '#4a6c3a', m: '#2d4627' },
      ),
    );
    tbox(0.5, 0.7, 0.28, M(T('b', 8, 12, sh, 8, (c) => fillR(c, '#2a7f8a', 0, 10, 8, 2))), 0, 1.05, 0, g);
    tbox(0.5, 0.5, 0.5, faces6(face, T('hs', 8, 8, sk, 9)), 0, 1.65, 0, g);
    const arm = M(T('a', 4, 12, sk, 8, (c) => fillR(c, '#2896a2', 0, 0, 4, 5))),
      leg = M(T('l', 4, 12, pn, 8, (c) => fillR(c, '#2a2a44', 0, 10, 4, 2)));
    [-1, 1].forEach((sd) => {
      const a = tlimb(g, 0.22, 0.65, 0.22, arm, sd * 0.36, 1.4, 0);
      a.rotation.x = -1.4;
      arms.push(a);
      legs.push(tlimb(g, 0.24, 0.7, 0.24, leg, sd * 0.13, 0.7, 0));
    });
  } else if (type === 'skeleton') {
    const bn = [200, 200, 192];
    const face = T('f', 8, 8, bn, 9, (c) =>
      stampPx(
        c,
        ['........', '........', '........', '.XX..XX.', '.XX..XX.', '...nn...', '.mtmtmt.', '..mmmm..'],
        { X: '#2b2b2b', n: '#7b7b72', m: '#4a4a44', t: '#d4d4cc' },
      ),
    );
    tbox(
      0.42,
      0.7,
      0.2,
      M(
        T('b', 8, 12, [186, 186, 178], 8, (c) => {
          [2, 4, 6, 8].forEach((y) => {
            fillR(c, '#33332f', 1, y, 2, 1);
            fillR(c, '#33332f', 5, y, 2, 1);
          });
          fillR(c, '#6a6a64', 3, 0, 2, 12);
        }),
      ),
      0,
      1.05,
      0,
      g,
    );
    tbox(0.5, 0.5, 0.5, faces6(face, T('hs', 8, 8, bn, 9)), 0, 1.65, 0, g);
    const lm = M(T('a', 4, 12, [196, 196, 188], 8, (c) => fillR(c, '#8e8e86', 0, 5, 4, 2)));
    [-1, 1].forEach((sd) => {
      const a = tlimb(g, 0.14, 0.65, 0.14, lm, sd * 0.3, 1.4, 0);
      a.rotation.x = -1.35;
      arms.push(a);
      if (sd === 1) tbox(0.05, 0.05, 0.6, M(T('bw', 2, 2, [110, 76, 38], 6)), 0, -0.62, 0, a);
      legs.push(tlimb(g, 0.14, 0.7, 0.14, lm, sd * 0.12, 0.7, 0));
    });
  } else if (type === 'creeper') {
    const cm = (k, w, h) => T(k, w, h, [58, 150, 58], 0, (c) => camoDraw(c, w, h));
    const face = T('f', 8, 8, [58, 150, 58], 0, (c) => {
      camoDraw(c, 8, 8);
      stampPx(
        c,
        ['........', '........', '.XX..XX.', '.XX..XX.', '...XX...', '..XXXX..', '..XXXX..', '..X..X..'],
        { X: '#0c0c0c' },
      );
    });
    tbox(0.5, 0.75, 0.3, M(cm('b', 8, 12)), 0, 1.0, 0, g);
    tbox(0.5, 0.5, 0.5, faces6(face, cm('hs', 8, 8)), 0, 1.55, 0, g);
    const leg = M(cm('l', 4, 8));
    [
      [-0.15, 0.2],
      [0.15, 0.2],
      [-0.15, -0.2],
      [0.15, -0.2],
    ].forEach((p) => legs.push(tlimb(g, 0.22, 0.55, 0.22, leg, p[0], 0.6, p[1])));
  } else if (type === 'spider') {
    const fur = [46, 38, 34],
      spk = (c, w, h) => {
        for (let i = 0; i < 20; i++)
          fillR(c, '#5a4a3c', Math.floor(Math.random() * w), Math.floor(Math.random() * h), 1, 1);
      };
    const sT = M(T('s', 8, 8, fur, 9, spk));
    tbox(0.8, 0.5, 0.8, sT, 0, 0.55, -0.45, g);
    tbox(0.55, 0.4, 0.5, sT, 0, 0.5, 0.15, g);
    const face = T('f', 8, 8, fur, 9, (c) => {
      spk(c, 8, 8);
      stampPx(
        c,
        ['........', '........', '...rr...', '.RRrrRR.', '.RKrrKR.', '...rr...', '.f....f.', '........'],
        { R: '#e83a3a', r: '#b02020', K: '#3a0a0a', f: '#d8d8d0' },
      );
    });
    tbox(0.5, 0.4, 0.5, faces6(face, T('hs', 8, 8, fur, 9, spk)), 0, 0.55, 0.62, g);
    const lg = M(T('lg', 4, 4, [58, 48, 40], 8, (c) => fillR(c, '#7a6a5a', 0, 0, 4, 1)));
    [-1, 1].forEach((sd) =>
      [0, 1, 2, 3].forEach((k) => {
        const l = tlimb(g, 0.8, 0.08, 0.08, lg, sd * 0.2, 0.5, -0.2 + k * 0.22);
        l.children[0].position.set(sd * 0.4, 0, 0);
        l.rotation.z = sd * 0.6;
        legs.push(l);
      }),
    );
  } else NEWMOB(type, s, g, legs, arms, T, M);
  return { g, legs, arms };
}
function tintMob(m) {
  const fz = m.fuse > 0 && Math.floor(m.fuse * 8) % 2 === 0,
    br = lerp(0.58, 1, daylight());
  let r = br,
    gg = br,
    b = br;
  if (m.hurt > 0) {
    r = 1;
    gg = 0.38;
    b = 0.38;
  } else if (fz) {
    r = gg = b = 2.8;
  }
  m.g.traverse((o) => {
    if (o.userData.t) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const x of ms) x.color.setRGB(r, gg, b);
    }
  });
}
function spawnMob(type, x, y, z, o) {
  const s = SPEC[type],
    b = buildMob(type);
  b.g.rotation.order = 'YXZ';
  b.g.traverse((o) => {
    if (o.isMesh) o.layers.enable(2);
  });
  SC.add(b.g);
  const m = {
    type,
    s,
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    w: s.w,
    h: s.h,
    yaw: rr(0, 6.28),
    hp: s.hp,
    g: b.g,
    legs: b.legs,
    arms: b.arms,
    wt: 0,
    t: rr(0, 3),
    dir: 0,
    spd: 0,
    hurt: 0,
    fuse: 0,
    atk: 0,
    snd: rr(3, 10),
    flee: 0,
    onG: false,
    burn: 0,
  };
  MOBS.push(m);
  MOBINIT(m, o);
  b.g.position.set(x, y, z);
  return m;
}
function killMob(m, byPlayer) {
  if (byPlayer && m.s.split && m.size > 1) MOBSPLIT(m);
  SC.remove(m.g);
  m.g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((x) => x.dispose());
  });
  const i = MOBS.indexOf(m);
  if (i >= 0) MOBS.splice(i, 1);
  if (byPlayer) {
    const s = m.s;
    if (s.food) {
      const dd = s.food;
      give(dd[0], dd[1] + ri(dd[2]));
    }
    if (s.wool && Math.random() < 0.8) give(B.WOOL, 1);
    if (s.xp) addXp(s.xp);
    else addXp(1 + ri(2));
    if (m.type === 'zombie' && Math.random() < 0.04) give(102, 1);
    if (m.type === 'skeleton' && Math.random() < 0.3) give(100, 1 + ri(2));
    MOBDROP(m);
  }
}
function hurtMob(m, dmg, kx, kz) {
  MOBANGER(m);
  m.hp -= dmg;
  m.hurt = 0.4;
  m.vx += kx * 6;
  m.vz += kz * 6;
  m.vy = 5;
  m.flee = 4;
  SND.hit();
  if (m.hp <= 0) {
    SND.mobv(m, 'die');
    killMob(m, true);
  } else SND.mobv(m, 'hurt');
}
const daylight = () => {
  if (G.dim) return 0.55;
  const s = Math.cos((G.tod - 0.25) * 6.2832);
  return clamp(s * 1.4 + 0.5, 0, 1) * (G.wx.storm ? 0.4 : G.wx.rain ? 0.55 : 1);
};
function updMobs(dt) {
  const dmgM = [0, 0.5, 1, 1.5][G.diff];
  for (let i = MOBS.length - 1; i >= 0; i--) {
    const m = MOBS[i];
    if (!m) continue;
    if (m.dead) {
      SND.mobv(m, 'die');
      killMob(m, false);
      continue;
    }
    const s = m.s,
      dx = P.x - m.x,
      dz = P.z - m.z,
      dist = Math.hypot(dx, dz),
      dy = P.y - m.y;
    if (dist > 70 || (s.host && G.diff === 0)) {
      killMob(m, false);
      continue;
    }
    if (G.mobFreeze) {
      m.g.position.set(m.x, m.y, m.z);
      continue;
    }
    m.t -= dt;
    m.hurt = Math.max(0, m.hurt - dt);
    m.atk -= dt;
    m.snd -= dt;
    let wantSp = 0,
      face = m.yaw;
    const target =
      s.host &&
      (m.zv ? m.zr > 0 && dist < 72 : dist < 28) &&
      !P.dead &&
      G.mode !== 'creative' &&
      G.mode !== 'spectator' &&
      !G.chInv;
    if (s.ai) {
      const r = MOBAI(m, s, dt, dx, dz, dy, dist, dmgM);
      face = r.face;
      wantSp = r.sp;
    } else if (s.host) {
      if (s.kind !== 'creeper' || true) {
      }
      if (target) {
        face = Math.atan2(dx, dz);
        wantSp = s.sp;
        if (m.type === 'skeleton') {
          if (dist < 7) wantSp = -s.sp * 0.8;
          else if (dist < 12) wantSp = 0;
          if (dist < 16 && m.atk <= 0) {
            m.atk = 2;
            shootArrow(m);
          }
        } else if (m.type === 'creeper') {
          if (dist < 3 && Math.abs(dy) < 2) {
            m.fuse += dt;
            wantSp = 0;
            if (m.fuse === dt) SND.mobv(m, 'fuse');
            if (m.fuse > 1.5) {
              explode(m.x, m.y + 0.8, m.z, 3);
              killMob(m, false);
              continue;
            }
          } else m.fuse = Math.max(0, m.fuse - dt * 2);
        } else {
          if (dist < 1.4 && Math.abs(dy) < 1.8 && m.atk <= 0) {
            m.atk = 1;
            hurtPlayer(s.dmg * dmgM, dx / dist, dz / dist);
          }
          if (m.type === 'spider' && dist < 5 && dist > 2 && m.onG && Math.random() < 0.02) {
            m.vy = 6;
          }
        }
      } else {
        if (m.t <= 0) {
          m.t = rr(2, 5);
          m.dir = Math.random() < 0.6 ? rr(0, 6.28) : -1;
        }
        if (m.dir >= 0) {
          face = m.dir;
          wantSp = s.sp * 0.4;
        }
      }
      if (
        !G.zm &&
        ((m.type === 'zombie' && !m.zv) || m.type === 'skeleton') &&
        daylight() > 0.7 &&
        skyAt(Math.floor(m.x), Math.floor(m.y + 1), Math.floor(m.z)) === 1 &&
        !liquidAt(m.x, m.y, m.z)
      ) {
        m.burn += dt;
        if (m.burn >= 1) {
          m.burn = 0;
          m.hp -= 2;
          m.hurt = 0.3;
          if (m.hp <= 0) {
            killMob(m, false);
            continue;
          }
        }
      }
    } else {
      if (m.flee > 0) {
        m.flee -= dt;
        face = Math.atan2(-dx, -dz);
        wantSp = s.sp * 1.8;
      } else {
        if (m.t <= 0) {
          m.t = rr(2, 6);
          m.dir = Math.random() < 0.55 ? rr(0, 6.28) : -1;
        }
        if (m.dir >= 0) {
          face = m.dir;
          wantSp = s.sp * 0.5;
        }
      }
    }
    if (m.snd <= 0) {
      m.snd = s.host ? rr(4, 11) : rr(7, 18);
      if (dist < 26) SND.say(m, dist);
    }
    if (m.dtT > 0) {
      m.dtT -= dt;
      face += m.dtA;
    }
    if (wantSp > 0 && !s.fly && !s.host && m.onG && ledgeAhead(m, face)) {
      face += Math.PI;
      m.t = 0;
      m.dir = face;
    }
    let da = face - m.yaw;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    m.yaw += da * Math.min(1, dt * 8);
    const ax = Math.sin(m.yaw) * wantSp,
      az = Math.cos(m.yaw) * wantSp;
    m.vx += (ax - m.vx) * Math.min(1, dt * (m.onG ? 10 : 2));
    m.vz += (az - m.vz) * Math.min(1, dt * (m.onG ? 10 : 2));
    const w = liquidAt(m.x, m.y + 0.3, m.z);
    if (s.fly) {
      m.vy += ((m.fy || 0) - m.vy) * Math.min(1, dt * 2);
    } else {
      m.vy -= (w ? 4 : 28) * dt;
      if (m.vy < -40) m.vy = -40;
      if (w && m.vy < -2) m.vy = -2;
      if (w === 1 && wantSp) m.vy = Math.max(m.vy, 2.5);
    }
    if (w === 2 && !s.fire) {
      m.hp -= dt * 4;
      if (m.hp <= 0) {
        killMob(m, false);
        continue;
      }
    }
    m.wetT = w ? 0.4 : Math.max(0, (m.wetT || 0) - dt);
    m.hitX = false;
    moveBody(m, dt);
    if (m.hitX && (m.onG || m.wetT > 0) && wantSp && !s.fly) m.vy = m.onG ? 8.2 : 7.6;
    if (m.hitX && wantSp) {
      m.blk = (m.blk || 0) + dt;
      if (m.blk > 0.7) {
        m.blk = 0;
        m.dtT = 1;
        m.dtA = (Math.random() < 0.5 ? 1 : -1) * 1.3;
      }
    } else m.blk = Math.max(0, (m.blk || 0) - dt);
    m.g.position.set(m.x, m.y, m.z);
    m.g.rotation.y = m.yaw;
    if (m.type === 'creeper') {
      const f = m.fuse > 0 ? 1 + (Math.min(m.fuse, 1.5) / 1.5) * 0.3 : 1;
      m.g.scale.set(f, f, f);
    }
    const sp = Math.hypot(m.vx, m.vz);
    m.wt += sp * dt * 3.2;
    m.stp = (m.stp || 0) + sp * dt;
    if (m.stp > 1.5 && m.onG && dist < 16) {
      m.stp = 0;
      SND.mstep(m, dist);
    }
    const sw = Math.sin(m.wt) * Math.min(0.9, sp * 0.5);
    m.legs.forEach((l, k) => {
      l.rotation.x = (k % 2 ? 1 : -1) * sw;
    });
    if (m.type === 'zombie' || m.type === 'skeleton' || m.type === 'zpig') {
    } else m.arms.forEach((a, k) => (a.rotation.x = (k % 2 ? -1 : 1) * sw));
    {
      const spn = Math.min(1, sp * 0.7);
      m.g.position.y += Math.abs(Math.sin(m.wt)) * 0.045 * spn * (m.type === 'spider' ? 0.3 : 1);
      m.lean =
        (m.lean || 0) +
        ((m.type === 'spider' ? 0 : Math.min(0.1, sp * 0.025)) - (m.lean || 0)) * Math.min(1, dt * 6);
      m.g.rotation.x = m.lean;
    }
    MOBANIM(m, dt, sp);
    tintMob(m);
  }
  /* geração de mobs */
  G.spawnT = (G.spawnT || 0) - dt;
  if (G.spawnT <= 0) {
    G.spawnT = 1.2;
    trySpawn();
  }
}
function surfaceY(x, z) {
  const ch = chunks.get(ck(x >> 4, z >> 4));
  if (!ch) return -1;
  let y = ch.hm[(x & 15) + (z & 15) * 16];
  return y;
}
function trySpawn() {
  if (!G.run) return;
  if (G.dim === 1) return trySpawnN();
  trySpawnX();
  const pas = MOBS.filter((m) => !m.s.host).length,
    hos = MOBS.filter((m) => m.s.host).length;
  const a = rr(0, 6.28),
    d = rr(16, 34),
    x = Math.floor(P.x + Math.cos(a) * d),
    z = Math.floor(P.z + Math.sin(a) * d);
  if (pas < 10 && daylight() > 0.5) {
    const y = surfaceY(x, z);
    if (y < 0) return;
    const b = getB(x, y, z);
    if ((b === B.GRASS || b === B.SNOW) && getB(x, y + 1, z) === 0) {
      const t = pick(['cow', 'pig', 'sheep', 'chicken']);
      const n = 1 + ri(3);
      for (let k = 0; k < n; k++) spawnMob(t, x + 0.5 + rr(-2, 2), y + 1.01, z + 0.5 + rr(-2, 2));
    }
  }
  if (hos < (G.diff && !G.noHost ? 8 : 0)) {
    const night = mxNight(),
      underground =
        surfaceY(Math.floor(P.x), Math.floor(P.z)) > P.y + 6 &&
        cityK(P.x, P.z) < 0.5 &&
        !homeIn(Math.floor(P.x), Math.floor(P.z));
    let sx = x,
      sz = z,
      sy = -1;
    if (underground) {
      sx = Math.floor(P.x + rr(-22, 22));
      sz = Math.floor(P.z + rr(-22, 22));
      for (let y = Math.floor(P.y) + 8; y > Math.floor(P.y) - 12; y--) {
        if (
          getB(sx, y, sz) === 0 &&
          getB(sx, y + 1, sz) === 0 &&
          solidAt(sx, y - 1, sz) &&
          skyAt(sx, y, sz) < 1
        ) {
          sy = y;
          break;
        }
      }
    } else if (night) {
      const y = surfaceY(sx, sz);
      if (y >= 0 && getB(sx, y + 1, sz) === 0 && solidAt(sx, y, sz) && !BD[getB(sx, y, sz)].liquid)
        sy = y + 1;
    }
    if (sy >= 0 && Math.hypot(sx + 0.5 - P.x, sz + 0.5 - P.z) > 14) {
      const t = pick(['zombie', 'zombie', 'skeleton', 'creeper', 'spider']);
      spawnMob(t, sx + 0.5, sy + 0.01, sz + 0.5);
    }
  }
}
/* ---- flechas, partículas, explosão ---- */
const ARROWS = [],
  PART = [];
function shootArrow(m) {
  SND.bow();
  const dx = P.x - m.x,
    dy = P.y + 1.2 - (m.y + 1.4),
    dz = P.z - m.z,
    d = Math.hypot(dx, dy, dz);
  const g = mbox(0.08, 0.08, 0.6, '#c8b890', 0, 0, 0, SC);
  SC.add(g);
  g.position.set(m.x, m.y + 1.4, m.z);
  ARROWS.push({
    g,
    x: m.x,
    y: m.y + 1.4,
    z: m.z,
    vx: (dx / d) * 22,
    vy: (dy / d) * 22 + d * 0.12,
    vz: (dz / d) * 22,
    t: 0,
  });
}
function updArrows(dt) {
  for (let i = ARROWS.length - 1; i >= 0; i--) {
    const a = ARROWS[i];
    a.t += dt;
    a.vy -= 12 * dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.z += a.vz * dt;
    a.g.position.set(a.x, a.y, a.z);
    a.g.lookAt(a.x + a.vx, a.y + a.vy, a.z + a.vz);
    let dead = a.t > 6 || solidAt(Math.floor(a.x), Math.floor(a.y), Math.floor(a.z));
    if (
      !dead &&
      !P.dead &&
      Math.abs(a.x - P.x) < 0.45 &&
      Math.abs(a.z - P.z) < 0.45 &&
      a.y > P.y &&
      a.y < P.y + 1.8
    ) {
      hurtPlayer(3 * [0, 0.5, 1, 1.5][G.diff], -a.vx / 22, -a.vz / 22);
      dead = true;
    }
    if (dead) {
      SC.remove(a.g);
      ARROWS.splice(i, 1);
    }
  }
}
function particles(x, y, z, id, n) {
  const col = AVG[BD[id] ? BD[id].t[2] : 0] || [128, 128, 128];
  for (let i = 0; i < n; i++) {
    if (PART.length > 90) break;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.1, 0.1),
      new THREE.MeshBasicMaterial({ color: (col[0] << 16) | (col[1] << 8) | col[2] }),
    );
    m.position.set(x + rr(-0.4, 0.4), y + rr(-0.4, 0.4), z + rr(-0.4, 0.4));
    SC.add(m);
    PART.push({ m, vx: rr(-2, 2), vy: rr(1, 4), vz: rr(-2, 2), t: rr(0.4, 0.9) });
  }
}
function updPart(dt) {
  for (let i = PART.length - 1; i >= 0; i--) {
    const p = PART[i];
    p.t -= dt;
    p.vy -= 14 * dt;
    p.m.position.x += p.vx * dt;
    p.m.position.y += p.vy * dt;
    p.m.position.z += p.vz * dt;
    if (p.t <= 0) {
      SC.remove(p.m);
      p.m.geometry.dispose();
      p.m.material.dispose();
      PART.splice(i, 1);
    }
  }
}
function explode(x, y, z, r, kd) {
  SND.explode(x, y, z);
  G.shake = 0.6;
  const R = Math.ceil(r);
  for (let dy = -R; dy <= R; dy++)
    for (let dz = -R; dz <= R; dz++)
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > r) continue;
        const bx = Math.floor(x) + dx,
          by = Math.floor(y) + dy,
          bz = Math.floor(z) + dz,
          b = getB(bx, by, bz);
        if (
          b > 0 &&
          b !== B.BEDROCK &&
          b !== B.OBSIDIAN &&
          !BD[b].liquid &&
          Math.random() < 1 - (d / r) * 0.6
        ) {
          setB(bx, by, bz, 0);
          if (Math.random() < 0.2) particles(bx + 0.5, by + 0.5, bz + 0.5, b, 1);
        }
      }
  const dd = Math.hypot(P.x - x, P.y + 1 - y, P.z - z);
  if (dd < r * 2 && !P.dead && G.mode !== 'creative' && G.mode !== 'spectator')
    hurtPlayer(
      Math.max(1, (1 - dd / (r * 2)) * 20 * (kd || 1) * [0, 0.5, 1, 1.5][G.diff]),
      (P.x - x) / dd,
      (P.z - z) / dd,
    );
  for (let i = 0; i < 10; i++) {
    const m = mbox(
      0.6,
      0.6,
      0.6,
      i % 2 ? '#ffd060' : '#888',
      x + rr(-1.5, 1.5),
      y + rr(-1, 1.5),
      z + rr(-1.5, 1.5),
      SC,
    );
    PART.push({ m, vx: rr(-3, 3), vy: rr(1, 5), vz: rr(-3, 3), t: rr(0.3, 0.7) });
    m.geometry.dispose;
  }
}
/* ---- jogador: dano, fome ---- */
function hurtPlayer(d, kx, kz) {
  if (G.god || P.dead || G.mode === 'creative' || G.mode === 'spectator' || P.invT > 0 || d <= 0) return;
  P.hp -= d;
  P.invT = 0.5;
  P.hurtT = 0.4;
  P.vx += (kx || 0) * 5;
  P.vz += (kz || 0) * 5;
  P.vy = Math.max(P.vy, 4);
  SND.hurt();
  if (P.hp <= 0) die();
}
function die() {
  P.dead = true;
  P.hp = 0;
  SND.die();
  G.ui = 'dead';
  if (document.pointerLockElement) document.exitPointerLock();
  showDeath();
}
function respawn() {
  if (G.dim) switchDim(0, P.spawn[0], P.spawn[2]);
  P.dead = false;
  P.hp = 20;
  P.food = 20;
  P.sat = 5;
  P.air = 10;
  P.x = P.spawn[0];
  P.y = P.spawn[1];
  P.z = P.spawn[2];
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  P.invT = 2;
  MOBS.forEach((m) => SC.remove(m.g));
  MOBS.length = 0;
  G.ui = null;
  hideDeath();
}
function eat() {
  const s = heldItem();
  if (!s) return false;
  const d = IT[s.id];
  if (!d || !d.food || P.food >= 20) return false;
  P.food = Math.min(20, P.food + d.food);
  P.sat = Math.min(P.food, P.sat + d.food * 0.6);
  takeHeld(1);
  SND.eat();
  return true;
}
function mineTime(id) {
  const bd = BD[id];
  if (bd.h < 0) return 1e9;
  const s = heldItem(),
    d = s && IT[s.id],
    tool = d && d.tool;
  const match = tool && tool === bd.tool,
    tier = match ? d.tier : 0;
  const can =
    !bd.tool || bd.tier === 0 || (match && tier >= bd.tier) || (bd.tool === 'pick' && bd.tier <= 1 && match);
  if (G.mode === 'creative') return 0.05;
  return (bd.h * (can ? 1.5 : 5)) / (match ? d.spd : 1);
}
function canHarvest(id) {
  const bd = BD[id];
  if (!bd.tool || bd.tier === 0) return true;
  const s = heldItem(),
    d = s && IT[s.id];
  return !!(d && d.tool === bd.tool && d.tier >= bd.tier);
}
function breakBlock(x, y, z) {
  const id = getB(x, y, z);
  if (id <= 0 || BD[id].h < 0) return;
  const bd = BD[id];
  if (G.mode !== 'creative') {
    if (canHarvest(id)) {
      let drop = bd.drop;
      if (BD[id].lf) {
        drop = Math.random() < 0.06 ? 140 : Math.random() < 0.1 ? 100 : null;
      }
      if (id === B.COAL || id === B.DIAMOND) addXp(id === B.COAL ? 2 : 5);
      if (id === B.IRON || id === B.GOLD) addXp(1);
      if (drop) give(drop, 1);
      if (id === B.TALLGRASS) drop = null;
    }
    const s = heldItem();
    if (s && isTool(s.id)) {
      s.d--;
      if (s.d <= 0) {
        P.inv[G.hot] = null;
        SND.hit();
      }
    }
    P.food = Math.max(0, P.food);
    P.sat = Math.max(0, P.sat - 0.02);
  }
  const k = bk(x, y, z),
    e = ents.get(k);
  if (e) {
    const out = [];
    if (e.type === 'chest') e.slots.forEach((s) => s && out.push(s));
    else [e.in, e.fuel, e.out].forEach((s) => s && out.push(s));
    out.forEach((s) => give(s.id, s.n, s.d));
    ents.delete(k);
  }
  metaB.delete(k);
  setB(x, y, z, 0);
  SND.dig(bd.snd);
  particles(x + 0.5, y + 0.5, z + 0.5, id, 8);
  const above = getB(x, y + 1, z);
  if (above > 0 && BD[above].cross) breakBlock2(x, y + 1, z);
  settle(x, y + 1, z);
  if (id === B.OBSIDIAN) killPortalsNear(x, y, z);
  if (id === B.TORCH) relightAround(x, z);
}
function breakBlock2(x, y, z) {
  const id = getB(x, y, z);
  setB(x, y, z, 0);
  if (id === B.TORCH) {
    relightAround(x, z);
    if (G.mode !== 'creative') give(B.TORCH, 1);
  }
}
function settle(x, y, z) {
  let b = getB(x, y, z);
  if (b !== B.SAND && b !== B.GRAVEL) return;
  let yy = y;
  while (yy > 0 && getB(x, yy - 1, z) === 0) yy--;
  if (yy !== y) {
    setB(x, y, z, 0);
    setB(x, yy, z, b);
    settle(x, y + 1, z);
  }
}
function relightAround(x, z) {
  for (let cx = (x - 9) >> 4; cx <= (x + 9) >> 4; cx++)
    for (let cz = (z - 9) >> 4; cz <= (z + 9) >> 4; cz++) remeshAt(cx, cz);
}
function placeBlock(x, y, z, id) {
  const cur = getB(x, y, z);
  if (cur === -1) return false;
  if (cur > 0 && !BD[cur].liquid && !BD[cur].cross) return false;
  if (BD[id].solid) {
    const hw = P.w / 2;
    if (
      G.mode !== 'spectator' &&
      P.x + hw > x &&
      P.x - hw < x + 1 &&
      P.z + hw > z &&
      P.z - hw < z + 1 &&
      P.y + P.h > y &&
      P.y < y + 1
    )
      return false;
  }
  if (id === B.TORCH && !solidAt(x, y - 1, z)) return false;
  if (BD[id].front) {
    const fx = -Math.sin(P.yaw),
      fz = -Math.cos(P.yaw);
    metaB.set(bk(x, y, z), Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 1 : 0) : fz > 0 ? 5 : 4);
    if (id === B.CHEST || id === B.FURNACE)
      ents.set(
        bk(x, y, z),
        id === B.CHEST
          ? { type: 'chest', slots: Array(27).fill(null) }
          : { type: 'furnace', in: null, fuel: null, out: null, burn: 0, burnMax: 0, cook: 0 },
      );
  }
  setB(x, y, z, id);
  SND.place(BD[id].snd);
  if (id === B.TORCH) relightAround(x, z);
  return true;
}
