'use strict';
/* ================= MINE LUIZ 22 (modo zumbi): zumbis lentos estilo The Walking Dead com velocidade ajustável • sobreviventes inteligentes
   que trabalham e defendem a base • mundo morto mais escuro • sem bicho e sem música • gemidos realistas variados ================= */

/* ---------- 1) VELOCIDADE DOS ZUMBIS (padrão: bem lentos, arrastando os pés) ---------- */
const ZSPD = {
  lento: {
    n: '🐢 Bem lentos (The Walking Dead)',
    k: { walker: 0.4, runner: 0.3, brute: 0.45, toxic: 0.4, soldier: 0.4, cop: 0.4 },
  },
  normal: { n: '🚶 Normais', k: {} },
  rapido: {
    n: '🏃 Rápidos',
    k: { walker: 1.35, runner: 1.2, brute: 1.3, toxic: 1.35, soldier: 1.35, cop: 1.35 },
  },
};
function zSpdMode() {
  return (P.zs && P.zs.zsp) || 'lento';
}
function zSpdApply(m) {
  if (!m || !m.zv || !ZV[m.zv] || !m.s) return;
  const k = ZSPD[zSpdMode()].k[m.zv] || 1;
  m.s.sp = ZV[m.zv].sp * k;
  m.slowWalk = zSpdMode() === 'lento';
}
const _zMake15 = zMake;
zMake = function (m, v) {
  const r = _zMake15(m, v);
  zSpdApply(m);
  m.swPh = Math.random() * 6.28;
  m.vp = null;
  return r;
};
function zSpdSet(k) {
  P.zs.zsp = k;
  for (const m of MOBS) zSpdApply(m);
  zMsg && zMsg('Velocidade dos zumbis: ' + ZSPD[k].n);
  toast('🧟 Zumbis: ' + ZSPD[k].n);
  zSpdUI();
}
function zSpdUI() {
  const c = $('zCheat');
  if (!c) return;
  let r = c.querySelector('.zsp15');
  if (!r) {
    r = document.createElement('div');
    r.className = 'zsp15';
    r.style.cssText = 'margin:6px 0 8px';
    r.innerHTML =
      '<div style="font-weight:bold;margin-bottom:4px">🧟 Velocidade dos zumbis</div><div class="grid2" style="grid-template-columns:1fr 1fr 1fr"></div>';
    const h = c.querySelector('h2');
    h.after(r);
    for (const k in ZSPD) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.dataset.zsp = k;
      b.textContent = ZSPD[k].n;
      b.onclick = () => {
        SND.click();
        zSpdSet(k);
      };
      r.querySelector('.grid2').appendChild(b);
    }
  }
  r.querySelectorAll('[data-zsp]').forEach((b) => {
    b.style.outline = b.dataset.zsp === zSpdMode() ? '3px solid #ffd84a' : 'none';
  });
}
const _zco15 = zCheatOpen;
zCheatOpen = function () {
  _zco15.apply(this, arguments);
  MXsafe(zSpdUI, 'vel');
};
/* jeito de andar de morto: corpo balança e manca */
function zShamble(dt) {
  for (const m of MOBS) {
    if (!m.zv || !m.g) continue;
    const sp = Math.hypot(m.vx || 0, m.vz || 0);
    m.swPh = (m.swPh || 0) + dt * (1.2 + sp * 1.6);
    const a = m.slowWalk ? 0.085 : 0.04;
    m.g.rotation.z = Math.sin(m.swPh) * a * Math.min(1, sp + 0.3);
    if (m.slowWalk && m.arms)
      m.arms.forEach((ar, i) => {
        ar.rotation.z = (i ? -1 : 1) * 0.06 + Math.sin(m.swPh * 0.7 + i) * 0.05;
      });
  }
}

/* ---------- 2) VEGETAÇÃO: cipó seco não fica mais boiando nas árvores (correção feita na geração) ---------- */

/* ---------- 3) MUNDO MORTO: texturas sujas, encardidas e escuras SÓ no modo zumbi ---------- */
const ZATL = { on: false, a: null, b: null };
function zDarkCanvas(cv) {
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    im = g.getImageData(0, 0, W, H),
    d = im.data,
    ts = W / 8;
  const h = (x, y, k) => {
    let a = Math.imul(x + k * 977, 374761393) ^ Math.imul(y + k * 131, 668265263);
    a = Math.imul(a ^ (a >>> 13), 1274126177);
    return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
  };
  const leafT = new Set(
    [
      'leaves',
      'sleaves',
      'leaves_ac',
      'leaves_j',
      'leaves_b',
      'leaves_p',
      'tallgrass',
      'fern',
      'bush',
      'vine',
      'grass_top',
    ]
      .map((k) => T[k])
      .filter((v) => v != null),
  );
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      if (d[o + 3] < 8) continue;
      const tile = Math.floor(x / ts) + Math.floor(y / ts) * 8,
        ly = (y % ts) / ts;
      let r = d[o],
        gg = d[o + 1],
        b = d[o + 2];
      const L = r * 0.3 + gg * 0.59 + b * 0.11;
      let sat = leafT.has(tile) ? 0.62 : 0.5;
      r = L + (r - L) * sat;
      gg = L + (gg - L) * sat;
      b = L + (b - L) * sat;
      if (leafT.has(tile)) {
        r = r * 1.08 + 8;
        gg = gg * 0.9;
        b = b * 0.72;
      } /* folhagem morta, amarronzada */
      let k = 0.77;
      /* fuligem e manchas de água escorrida (mais escuro embaixo) */ const st = h(
        Math.floor(x / 3),
        Math.floor(y / 5),
        tile,
      );
      if (st > 0.8) k *= 0.72;
      k *= 1 - ly * 0.12;
      if (h(x, y, tile + 7) > 0.985) k *= 0.55; /* rachadura/sujeira */
      d[o] = Math.min(255, r * k * 1.02);
      d[o + 1] = Math.min(255, gg * k * 0.98);
      d[o + 2] = Math.min(255, b * k * 0.9);
    }
  g.putImageData(im, 0, 0);
}
function zAtlas(on) {
  try {
    if (on === ZATL.on) return;
    const snap = (c) => {
      const n = document.createElement('canvas');
      n.width = c.width;
      n.height = c.height;
      n.getContext('2d').drawImage(c, 0, 0);
      return n;
    };
    if (on) {
      ZATL.a = snap(ATL);
      zDarkCanvas(ATL);
      if (typeof ATL0 !== 'undefined' && ATL0) {
        ZATL.b = snap(ATL0);
        zDarkCanvas(ATL0);
      }
    } else {
      if (ZATL.a) {
        const g = ATL.getContext('2d');
        g.clearRect(0, 0, ATL.width, ATL.height);
        g.drawImage(ZATL.a, 0, 0);
      }
      if (ZATL.b && typeof ATL0 !== 'undefined' && ATL0) {
        const g = ATL0.getContext('2d');
        g.clearRect(0, 0, ATL0.width, ATL0.height);
        g.drawImage(ZATL.b, 0, 0);
      }
      ZATL.a = ZATL.b = null;
    }
    ZATL.on = on;
    if (typeof ATLAS_TEX !== 'undefined' && ATLAS_TEX) ATLAS_TEX.needsUpdate = true;
    for (const k in ICON) if (BD[k]) delete ICON[k];
    hudKey = '';
  } catch (e) {
    console.warn('atlas zumbi', e);
  }
}

/* ---------- 4) SOM: sem bichos, sem música, natureza morta (vento, galhos rangendo, folhas secas, metal ao longe) ---------- */
const _bird15 = bird;
bird = function () {
  if (G.zm) return;
  return _bird15.apply(this, arguments);
};
const DN = { t: { gust: 3, creak: 8, leaf: 4, metal: 20, far: 30, moan: 14 }, gust: 0 };
const _nat15 = natTick;
natTick = function (dt) {
  if (!G.zm) return _nat15.apply(this, arguments);
  if (!AC || !G.run || G.paused) return;
  natBeds();
  MXsafe(() => deadNature(dt), 'natureza morta');
};
function deadNature(dt) {
  const T = AC.currentTime,
    set = (b, v, tc) => b && b.g.gain.setTargetAtTime(v, T, tc || 0.8);
  const under = ENV && ENV.under,
    night = mxNight();
  DN.gust = Math.max(0, DN.gust - dt * 0.12);
  DN.t.gust -= dt;
  if (DN.t.gust <= 0) {
    DN.t.gust = rr(5, 14);
    DN.gust = rr(0.5, 1);
  }
  const w = (under ? 0.04 : 0.1) + DN.gust * (under ? 0.05 : 0.2);
  set(NAT.wind, w * CFG.amb, 1.4);
  if (NAT.wind) NAT.wind.fl.frequency.setTargetAtTime(260 + DN.gust * 420, T, 1.5);
  set(NAT.whi, (under ? 0.005 : 0.025 + DN.gust * 0.05) * CFG.amb, 1.2);
  set(NAT.cic, 0, 0.3);
  set(NAT.surf, (ENV && ENV.water > 6 ? 0.08 : 0) * CFG.amb, 2);
  if (under) return;
  DN.t.creak -= dt;
  if (DN.t.creak <= 0) {
    DN.t.creak = rr(7, 18);
    /* galho/madeira rangendo */ const f = rr(90, 170);
    tone(f, rr(0.8, 1.6), 'sawtooth', 0.012, 0, f * rr(0.75, 1.25), AMBG, 0.6);
    burst(0.5, rr(600, 1100), 3, 0.02, 0.05, 'bandpass', AMBG);
  }
  DN.t.leaf -= dt;
  if (DN.t.leaf <= 0) {
    DN.t.leaf = rr(2.5, 7);
    burst(rr(0.6, 1.4), rr(2500, 4200), 0.8, 0.02 + DN.gust * 0.03, 0, 'bandpass', AMBG);
  }
  DN.t.metal -= dt;
  if (DN.t.metal <= 0) {
    DN.t.metal = rr(18, 45);
    /* placa de metal batendo / corrente ao vento */ const f = rr(380, 720);
    for (let i = 0; i < 2 + ri(3); i++)
      tone(f * (1 + Math.random() * 0.04), 0.5, 'triangle', 0.012, i * rr(0.25, 0.6), f * 0.97, AMBG, 0.8);
  }
  DN.t.far -= dt;
  if (DN.t.far <= 0) {
    DN.t.far = rr(45, 120);
    /* tiro distante, eco longo */ if (GUNB && GUNB.g01s) gunPlay('g01s', 0.045, 0.8, 0.9);
  }
  DN.t.moan -= dt;
  if (DN.t.moan <= 0) {
    DN.t.moan = rr(night ? 6 : 10, night ? 16 : 26);
    const a = rr(0, 6.28),
      dd = rr(22, 40);
    zVoice(
      { x: P.x + Math.cos(a) * dd, y: P.y, z: P.z + Math.sin(a) * dd, zv: 'walker', vp: null },
      'say',
      dd,
    );
  }
}
/* música de fundo desligada no modo zumbi */
function zMusicOff() {
  if (!AC || !MUSG) return;
  const v = G.zm && G.run ? 0 : CFG.mus;
  if (Math.abs(MUSG.gain.value - v) > 0.005) MUSG.gain.setTargetAtTime(v, AC.currentTime, 0.6);
}

/* ---------- 5) GEMIDOS DE ZUMBI REALISTAS (voz humana podre: garganta, pigarro, gargarejo, respiração — cada zumbi tem a sua voz) ---------- */
const ZVSHAPE = (() => {
  try {
    const n = 2048,
      c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = i / (n / 2) - 1;
      c[i] = Math.tanh(x * 2.4) * 0.9;
    }
    return c;
  } catch (e) {
    return null;
  }
})();
function walkCurve(n, amt, base) {
  const a = new Float32Array(n);
  let v = 0,
    vv = 0;
  for (let i = 0; i < n; i++) {
    vv = vv * 0.82 + (Math.random() - 0.5) * amt;
    v = v * 0.93 + vv;
    a[i] = base * (1 + v);
  }
  return a;
}
function zVoice(m, k, dist) {
  if (!AC) return;
  const d = dist != null ? dist : Math.hypot(P.x - m.x, P.y - m.y, P.z - m.z);
  if (d > 30) return;
  const vp =
    m.vp ||
    (m.vp = {
      f0: rr(62, 98) * (m.zv === 'brute' ? 0.72 : m.zv === 'runner' ? 1.18 : 1),
      F1: rr(420, 640),
      F2: rr(820, 1250),
      F3: rr(2200, 2800),
      rasp: rr(0.35, 0.9),
      wet: Math.random(),
    });
  const chase = m.zr > 0;
  let dur, f0, att, vol, noise, fry, vowA, vowB, dip;
  if (k === 'die') {
    dur = rr(1.3, 2);
    f0 = vp.f0 * 0.95;
    att = 0.04;
    vol = 0.5;
    noise = 0.55;
    fry = 1;
    vowA = 1;
    vowB = 0.55;
    dip = 0.55;
  } else if (k === 'hurt') {
    dur = rr(0.28, 0.5);
    f0 = vp.f0 * 1.35;
    att = 0.02;
    vol = 0.55;
    noise = 0.4;
    fry = 0.6;
    vowA = 1.15;
    vowB = 0.9;
    dip = 0.85;
  } else if (chase || k === 'attack') {
    dur = rr(0.7, 1.3);
    f0 = vp.f0 * 0.85;
    att = 0.06;
    vol = 0.5;
    noise = 0.6;
    fry = 0.9;
    vowA = 1.2;
    vowB = 0.8;
    dip = 0.8;
  } else {
    dur = rr(1.4, 2.8);
    f0 = vp.f0;
    att = rr(0.25, 0.5);
    vol = 0.38;
    noise = 0.3;
    fry = 0.55;
    vowA = 0.95;
    vowB = 0.6;
    dip = 0.82;
  }
  mobBus(m, d, 1.25);
  const dst = typeof MD !== 'undefined' && MD ? MD : MOBG;
  MD = null;
  const T = AC.currentTime + 0.01;
  const out = AC.createGain();
  out.gain.setValueAtTime(0, T);
  out.gain.linearRampToValueAtTime(vol, T + att);
  out.gain.setValueAtTime(vol * 0.9, T + dur * 0.7);
  out.gain.linearRampToValueAtTime(0, T + dur);
  out.connect(dst);
  rsend(out, 0.28);
  /* fonte vocal: dente-de-serra com tremor irregular de garganta (nunca é uma onda "de robô") */
  const o = AC.createOscillator();
  o.type = 'sawtooth';
  const pc = walkCurve(64, 0.05, 1);
  for (let i = 0; i < 64; i++) {
    const t = i / 63;
    pc[i] *= f0 * (1 + (1 - t) * 0.12) * (1 - (1 - dip) * t * t);
  }
  o.frequency.setValueCurveAtTime(pc, T, dur);
  const sub = AC.createOscillator();
  sub.type = 'triangle';
  const pc2 = pc.map((v) => v * 0.5);
  sub.frequency.setValueCurveAtTime(pc2, T, dur);
  const sg = AC.createGain();
  sg.gain.value = 0.35 * vp.rasp;
  sub.connect(sg);
  /* pigarro/"vocal fry": pulsos irregulares de amplitude */
  const fr = AC.createGain();
  const N = Math.max(16, Math.floor(dur * 120)),
    fc = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    fc[i] = Math.random() < 0.55 + fry * 0.3 ? rr(0.15, 0.5) : rr(0.7, 1);
  }
  fr.gain.setValueCurveAtTime(fc, T, dur);
  const sh = AC.createWaveShaper();
  if (ZVSHAPE) sh.curve = ZVSHAPE;
  o.connect(fr);
  sg.connect(fr);
  fr.connect(sh);
  /* ar e saliva: ruído respirado + gargarejo molhado */
  const nz = AC.createBufferSource();
  nz.buffer = NB.white;
  nz.loop = true;
  const nb = AC.createBiquadFilter();
  nb.type = 'bandpass';
  nb.frequency.value = vp.F1 * 1.6;
  nb.Q.value = 0.8;
  const ng = AC.createGain();
  ng.gain.value = noise * 0.55;
  nz.connect(nb);
  nb.connect(ng);
  const gl = AC.createGain();
  const gc = new Float32Array(N);
  for (let i = 0; i < N; i++) gc[i] = vp.wet > 0.4 && Math.random() < 0.4 ? rr(0.6, 1) : rr(0, 0.25);
  gl.gain.setValueCurveAtTime(gc, T, dur);
  const gb = AC.createBiquadFilter();
  gb.type = 'bandpass';
  gb.frequency.value = rr(280, 520);
  gb.Q.value = 2.5;
  nz.connect(gb);
  gb.connect(gl);
  /* trato vocal: 3 formantes que "mudam a vogal" (uuuh → ôôh) */
  const mix = AC.createGain();
  mix.gain.value = 1;
  [
    [vp.F1, 7, 1],
    [vp.F2, 9, 0.55],
    [vp.F3, 10, 0.18],
  ].forEach(([F, Q, a]) => {
    const b = AC.createBiquadFilter();
    b.type = 'bandpass';
    b.Q.value = Q;
    b.frequency.setValueAtTime(F * vowA, T);
    b.frequency.linearRampToValueAtTime(F * vowB, T + dur);
    const ga = AC.createGain();
    ga.gain.value = a * 2.2;
    sh.connect(b);
    ng.connect(b);
    b.connect(ga);
    ga.connect(mix);
  });
  gl.connect(mix);
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3400;
  mix.connect(lp);
  lp.connect(out);
  o.start(T);
  sub.start(T);
  nz.start(T, Math.random() * 2);
  const end = T + dur + 0.05;
  o.stop(end);
  sub.stop(end);
  nz.stop(end);
}
const _say15 = SND.say;
SND.say = function (m, dist) {
  if (m && m.zv && G.zm) {
    if (typeof mvOK === 'function' && !mvOK(4)) return;
    if (typeof mvAdd === 'function') mvAdd(1.4);
    return MXsafe(() => zVoice(m, 'say', dist), 'voz');
  }
  return _say15.apply(this, arguments);
};
const _mobv15 = SND.mobv;
SND.mobv = function (m, k) {
  if (m && m.zv && G.zm && (k === 'say' || k === 'hurt' || k === 'die')) {
    if (k === 'say' && typeof mvOK === 'function' && !mvOK(5)) return;
    return MXsafe(() => zVoice(m, k), 'voz');
  }
  return _mobv15.apply(this, arguments);
};
/* os gemidos ao longe do ambiente também usam a voz nova */
zAmbTick = function (dt) {};

/* ---------- 6) SOBREVIVENTES INTELIGENTES: caminho de verdade (A*) pelas portas, trabalho, sono e defesa da base ---------- */
const SROLE15 = [
  ['guard', 0, 0],
  ['guard', 1, 0],
  ['leader', 0, 0],
  ['builder', 0, 0],
  ['cook', 1, 0],
  ['farmer', 1, 0],
  ['kid', 0, 1],
  ['kid', 1, 1],
];
const BEDS = [
    [5, 5],
    [10, 5],
    [19, 5],
    [24, 5],
  ],
  BFIRE = [23.5, 22.5],
  SEATS = [
    [22, 22.5],
    [25, 22.5],
    [23.5, 24],
    [23.5, 21],
  ];
function bGrid(b) {
  const W = 30,
    g = new Uint8Array(W * W);
  for (let w = 1; w < 29; w++)
    for (let u = 1; u < 29; u++) {
      const x = b.x0 + u,
        z = b.z0 + w,
        y = b.y0;
      const f = getB(x, y, z),
        a = getB(x, y + 1, z),
        c = getB(x, y + 2, z);
      const solid = (v) => v > 0 && BD[v] && BD[v].solid && !BD[v].cross;
      g[u + w * W] =
        f > 0 && f !== B.WATER && !solid(a) && !solid(c) && a !== B.NETHERRACK && a !== B.TANK ? 1 : 0;
    }
  return g;
}
function aStar(b, su, sw, tu, tw) {
  const W = 30,
    G0 = b.grid;
  if (!G0) return null;
  const ok = (u, w) => u > 0 && w > 0 && u < 29 && w < 29 && G0[u + w * W];
  if (!ok(tu, tw)) {
    let best = null,
      bd = 99;
    for (let r = 1; r < 4 && !best; r++)
      for (let a = -r; a <= r; a++)
        for (let c = -r; c <= r; c++)
          if (ok(tu + a, tw + c) && Math.abs(a) + Math.abs(c) < bd) {
            bd = Math.abs(a) + Math.abs(c);
            best = [tu + a, tw + c];
          }
    if (!best) return null;
    tu = best[0];
    tw = best[1];
  }
  if (!ok(su, sw)) {
    for (let r = 1; r < 3; r++)
      for (let a = -r; a <= r; a++)
        for (let c = -r; c <= r; c++)
          if (ok(su + a, sw + c)) {
            su += a;
            sw += c;
            r = 9;
            a = c = 99;
          }
  }
  const gs = new Float32Array(W * W).fill(1e9),
    fr = new Int16Array(W * W).fill(-1),
    cl = new Uint8Array(W * W),
    op = [su + sw * W];
  gs[su + sw * W] = 0;
  const H = (i) => Math.hypot((i % W) - tu, Math.floor(i / W) - tw);
  for (let it = 0; it < 1200 && op.length; it++) {
    let bi = 0,
      bf = 1e9;
    for (let i = 0; i < op.length; i++) {
      const f = gs[op[i]] + H(op[i]);
      if (f < bf) {
        bf = f;
        bi = i;
      }
    }
    const cur = op.splice(bi, 1)[0];
    if (cur === tu + tw * W) {
      const p = [];
      let c = cur;
      while (c >= 0) {
        p.push([b.x0 + (c % W) + 0.5, b.z0 + Math.floor(c / W) + 0.5]);
        c = fr[c];
      }
      return p.reverse();
    }
    cl[cur] = 1;
    const cu = cur % W,
      cw = Math.floor(cur / W);
    for (const [a, c, cost] of [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.42],
      [1, -1, 1.42],
      [-1, 1, 1.42],
      [-1, -1, 1.42],
    ]) {
      const nu = cu + a,
        nw = cw + c;
      if (!ok(nu, nw)) continue;
      if (a && c && (!ok(cu + a, cw) || !ok(cu, cw + c))) continue;
      const ni = nu + nw * W;
      if (cl[ni]) continue;
      const ng = gs[cur] + cost;
      if (ng < gs[ni]) {
        gs[ni] = ng;
        fr[ni] = cur;
        if (!op.includes(ni)) op.push(ni);
      }
    }
  }
  return null;
}
survSpawn = function (b) {
  if (SURV.some((s) => s.base === b)) return;
  b.grid = bGrid(b);
  b.gridT = 0;
  let i = 0;
  for (const [role, fem, kid] of SROLE15) {
    const p = mkPerson(role === 'farmer' ? 'farmer' : role === 'builder' ? 'builder' : null, 'medio', {
      fem: !!fem,
    });
    const sc = kid ? 0.62 : 1;
    p.g.scale.setScalar(sc);
    const n = Object.assign(p, {
      kind: 'surv',
      base: b,
      role,
      fem: !!fem,
      scale: sc,
      t: Math.random() * 9,
      seed: zHash(b.gx * 31 + i, b.gz, 561),
      x: 0,
      y: b.y0 + 1,
      z: 0,
      yaw: 0,
      pose: 'idle',
      path: null,
      wait: 0,
      stuck: 0,
      job: '',
      gunT: rr(0, 1),
      dname: pick(fem ? NOMES.f : NOMES.m),
    });
    if (role === 'guard') {
      const c = i === 0 ? [1.5, 1.5] : [28.5, 1.5];
      n.x = b.x0 + c[0];
      n.z = b.z0 + c[1];
      n.y = b.y0 + 9;
    } else {
      let u = 12 + ri(6),
        w = 21 + ri(5);
      for (let k = 0; k < 60 && !b.grid[u + w * 30]; k++) {
        u = 2 + ri(26);
        w = 12 + ri(16);
      }
      n.x = b.x0 + u + 0.5;
      n.z = b.z0 + w + 0.5;
    }
    if (role !== 'kid') {
      const gun = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.09, 0.75),
        new THREE.MeshBasicMaterial({ color: 0x1d1f22 }),
      );
      gun.position.set(0.14, 1.2, 0.25);
      gun.visible = role === 'guard';
      p.g.add(gun);
      n.gun = gun;
    }
    p.g.position.set(n.x, n.y, n.z);
    SC.add(p.g);
    SURV.push(n);
    i++;
  }
  const st = zBaseState(b);
  if (!st.disc) {
    st.disc = 1;
    toast('🛡 Você encontrou uma base de sobreviventes: ' + b.name + '!');
    if (AC && !G.zm)
      for (let k = 0; k < 3; k++) tone(520 + k * 130, 0.18, 'triangle', 0.08, k * 0.15, 560 + k * 130);
  }
};
function sGo(n, u, w) {
  const b = n.base,
    cu = Math.floor(n.x - b.x0),
    cw = Math.floor(n.z - b.z0);
  const p = aStar(b, cu, cw, Math.floor(u), Math.floor(w));
  if (p && p.length) {
    p[p.length - 1] = [b.x0 + u, b.z0 + w];
    if (!b.grid[Math.floor(u) + Math.floor(w) * 30]) p.pop();
    n.path = p;
    n.stuck = 0;
    return true;
  }
  n.path = null;
  return false;
}
function sPlan(n, night, evening) {
  const b = n.base,
    r = n.role,
    R = (a) => a + rr(-0.4, 0.4);
  if (night && r !== 'guard') {
    const bed =
      BEDS[
        r === 'kid' ? 0 : r === 'cook' ? 1 : r === 'leader' ? 2 : r === 'builder' ? 3 : r === 'farmer' ? 1 : 0
      ];
    n.job = 'sleep';
    n.bed = bed;
    return sGo(n, bed[0] + 0.5, bed[1] + 1.6);
  }
  if (evening && r !== 'guard') {
    const s = SEATS[(n.seed * 4) | 0];
    n.job = 'sit';
    return sGo(n, s[0], s[1]);
  }
  if (r === 'farmer') {
    const u = [3.5, 4.5, 5.5, 7.5, 8.5][ri(5)],
      w = 21.5 + ri(5);
    n.job = 'hoe';
    return sGo(n, u, w);
  }
  if (r === 'cook') {
    n.job = 'cook';
    return sGo(n, R(BFIRE[0] - 1.6), R(BFIRE[1]));
  }
  if (r === 'builder') {
    const spots = [
        [2.5, 12.5],
        [27.5, 14.5],
        [8.5, 27.5],
        [20.5, 27.5],
        [13.5, 11.5],
      ],
      s = spots[ri(spots.length)];
    n.job = 'hammer';
    return sGo(n, s[0], s[1]);
  }
  if (r === 'leader') {
    const spots = [
        [15, 20.6],
        [14, 22],
        [22, 18],
        [12, 24],
      ],
      s = spots[ri(spots.length)];
    n.job = Math.random() < 0.5 ? 'read' : 'idle';
    return sGo(n, s[0], s[1]);
  }
  if (r === 'kid') {
    n.job = 'play';
    return sGo(n, rr(12, 19), rr(21, 27));
  }
  return false;
}
function sThreat(b) {
  let tg = null,
    td = 1e9;
  for (const m of MOBS)
    if (m.zv && !m.dead) {
      const q = Math.hypot(m.x - b.xc, m.z - b.zc);
      if (q < td) {
        td = q;
        tg = m;
      }
    }
  return { tg, td };
}
function sShoot(n, tg, dmg) {
  n.yaw = Math.atan2(tg.x - n.x, tg.z - n.z);
  if (n.gunT > 0) return;
  n.gunT = rr(0.9, 1.4);
  const hit = Math.random() < 0.7;
  if (hit) hurtMob(tg, dmg, 0, 0);
  tracer(new THREE.Vector3(n.x, n.y + 1.25 * n.scale, n.z), new THREE.Vector3(tg.x, tg.y + 1.2, tg.z));
  const dd = Math.hypot(n.x - P.x, n.z - P.z);
  if (AC && GUNB.g01s) gunPlay('g01s', Math.max(0.04, 0.75 * (1 - dd / 80)), rr(0.95, 1.05), 0.45);
  FXP.light(n.x, n.y + 1.3, n.z, 1.6, [1, 0.75, 0.4], 0.05, 0);
}
survTick = function (dt) {
  if (!G.zm) {
    if (SURV.length) {
      SURV.forEach((n) => SC.remove(n.g));
      SURV.length = 0;
    }
    return;
  }
  const gx0 = Math.floor(P.x / 16 / BCELL),
    gz0 = Math.floor(P.z / 16 / BCELL);
  for (let a = -1; a <= 1; a++)
    for (let c = -1; c <= 1; c++) {
      const b = zBaseAt(gx0 + a, gz0 + c);
      if (!b) continue;
      const d = Math.hypot(b.xc - P.x, b.zc - P.z);
      if (
        d < 48 &&
        chunks.get(ck(b.bcx, b.bcz)) &&
        chunks.get(ck(b.bcx + 1, b.bcz + 1)) &&
        chunks.get(ck(b.bcx + 1, b.bcz)) &&
        chunks.get(ck(b.bcx, b.bcz + 1))
      )
        survSpawn(b);
    }
  const tod = G.tod,
    night = tod > 0.83 || tod < 0.2,
    evening = tod > 0.76 && tod <= 0.83,
    lk = mcLight();
  for (let i = SURV.length - 1; i >= 0; i--) {
    const n = SURV[i],
      b = n.base;
    if (Math.hypot(b.xc - P.x, b.zc - P.z) > 95) {
      SC.remove(n.g);
      SURV.splice(i, 1);
      continue;
    }
    b.gridT = (b.gridT || 0) + dt;
    if (b.gridT > 12) {
      b.gridT = 0;
      b.grid = bGrid(b);
    }
    n.t += dt;
    n.gunT -= dt;
    const st = zBaseState(b),
      thr = sThreat(b);
    if (DLG.n === n) {
      n.pose = 'idle';
      n.path = null;
    } else if (n.role === 'guard') {
      n.pose = 'idle';
      if (thr.tg && thr.td < 34) sShoot(n, thr.tg, 9);
      else n.yaw += Math.sin(n.t * 0.3) * dt * 0.6;
      if (st.aff <= -3 && Math.hypot(P.x - b.xc, P.z - b.zc) < 30 && n.gunT <= 0) {
        n.gunT = 1.4;
        n.yaw = Math.atan2(P.x - n.x, P.z - n.z);
        hurtPlayer(2, 0, 0);
        tracer(new THREE.Vector3(n.x, n.y + 1.3, n.z), new THREE.Vector3(P.x, P.y + 1.2, P.z));
      }
    } else {
      /* invasão: adultos armados vão pra cima do zumbi; crianças correm pra dentro de casa */
      const inv = thr.tg && inBase(thr.tg.x, thr.tg.z, 1) === b;
      if (inv && n.role !== 'kid') {
        if (n.gun) n.gun.visible = true;
        const dz = Math.hypot(thr.tg.x - n.x, thr.tg.z - n.z);
        if (dz < 12) {
          n.path = null;
          n.pose = 'idle';
          sShoot(n, thr.tg, 8);
          n.job = 'def';
        } else if (n.job !== 'def' || !n.path) {
          n.job = 'def';
          sGo(n, clamp(thr.tg.x - b.x0, 2, 27), clamp(thr.tg.z - b.z0, 12, 27));
        }
      } else if (inv && n.role === 'kid') {
        if (n.job !== 'hide') {
          n.job = 'hide';
          sGo(n, 7.5 + rr(-1, 1), 6.5);
        }
      } else {
        if (n.gun) n.gun.visible = false;
        if (n.job === 'def' || n.job === 'hide') {
          n.job = '';
          n.path = null;
          n.wait = 0;
        }
      }
      /* andar pelo caminho */
      if (n.path && n.path.length) {
        const q = n.path[0],
          dx = q[0] - n.x,
          dz = q[1] - n.z,
          d = Math.hypot(dx, dz);
        const sp = n.job === 'def' || n.job === 'hide' ? 3 : n.role === 'kid' ? 2.3 : 1.35;
        if (d < 0.12) {
          n.path.shift();
          if (!n.path.length) {
            n.path = null;
            n.wait = n.job === 'sleep' ? 999 : n.job === 'play' ? rr(1, 3) : rr(5, 12);
            if (n.job === 'sleep' && n.bed) {
              n.x = b.x0 + n.bed[0] + 0.5 + (n.role === 'kid' ? (n.fem ? 0.2 : -0.2) : 0);
              n.z = b.z0 + n.bed[1] + 1;
              n.yaw = 0;
            }
          }
        } else {
          const s = Math.min(d, sp * dt);
          n.x += (dx / d) * s;
          n.z += (dz / d) * s;
          const ty = Math.atan2(dx, dz);
          let dy = ty - n.yaw;
          dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          n.yaw += dy * Math.min(1, dt * 10);
          n.pose = sp > 2 ? 'run' : 'walk';
          n.stuck = 0;
        }
      } else if (n.job !== 'def') {
        n.wait -= dt;
        n.pose =
          n.job === 'sleep'
            ? 'sleep'
            : n.job === 'sit'
              ? 'sit'
              : n.job === 'hoe'
                ? 'hoe'
                : n.job === 'cook'
                  ? 'cook'
                  : n.job === 'hammer'
                    ? 'hammer'
                    : n.job === 'read'
                      ? 'read'
                      : n.job === 'hide'
                        ? 'sit'
                        : n.job === 'play'
                          ? 'idle'
                          : 'idle';
        if (n.job === 'cook') n.yaw = Math.atan2(b.x0 + BFIRE[0] - n.x, b.z0 + BFIRE[1] - n.z);
        if (n.job === 'sit') n.yaw = Math.atan2(b.x0 + BFIRE[0] - n.x, b.z0 + BFIRE[1] - n.z);
        const wantNight = night && n.job !== 'sleep',
          wantDay = !night && n.job === 'sleep',
          wantEve = evening && n.job !== 'sit';
        if (n.wait <= 0 || wantNight || wantDay || wantEve) {
          if (!sPlan(n, night, evening)) {
            n.wait = rr(1, 2);
            n.job = '';
          }
        }
      }
      n.x = clamp(n.x, b.x0 + 1.2, b.x0 + 28.8);
      n.z = clamp(n.z, b.z0 + 1.2, b.z0 + 28.8);
    }
    const yy = n.pose === 'sleep' ? n.y + 0.55 : n.y;
    n.g.position.set(n.x, yy, n.z);
    n.g.rotation.y = n.yaw;
    try {
      poseP(n, n.pose, n.t, 1);
    } catch (e) {}
    if (n.mat) n.mat.color.setRGB(lk, lk, lk);
  }
  for (const n of SURV) {
    if (n.role === 'leader') {
      const b = n.base;
      if (Math.random() < dt * 14)
        FXP.emit('add', {
          x: b.x0 + BFIRE[0] + rr(-0.2, 0.2),
          y: b.y0 + 2.1,
          z: b.z0 + BFIRE[1] + rr(-0.2, 0.2),
          vy: rr(0.6, 1.2),
          up: 0.6,
          life: rr(0.4, 0.7),
          s0: 0.35,
          s1: 0.1,
          c0: [1, 0.85, 0.4],
          c1: [1, 0.3, 0.05],
          a0: 1,
          a1: 0,
        });
      break;
    }
  }
};

/* ---------- 7) TIQUE ---------- */
const _sg15 = startGame;
startGame = async function (o) {
  const r = await _sg15.apply(this, arguments);
  MXsafe(() => {
    if (G.zm && P.zs && !P.zs.zsp) P.zs.zsp = 'lento';
    zAtlas(!!G.zm);
    for (const m of MOBS) zSpdApply(m);
  }, 'zumbi15');
  return r;
};
const _ex15 = typeof exitToMenu === 'function' ? exitToMenu : null;
if (_ex15)
  exitToMenu = function () {
    const r = _ex15.apply(this, arguments);
    const iv = setInterval(() => {
      if (!G.run) {
        clearInterval(iv);
        MXsafe(() => {
          zAtlas(false);
          zMusicOff();
        }, 'sair');
      }
    }, 150);
    setTimeout(() => clearInterval(iv), 20000);
    return r;
  };
const _mt15 = monTick;
monTick = function (dt) {
  _mt15(dt);
  MXsafe(() => {
    zMusicOff();
    if (!G.run || !G.zm) {
      if (ZATL.on) zAtlas(false);
      return;
    }
    if (!ZATL.on) zAtlas(true);
    zShamble(dt);
  }, 'tique15');
};
