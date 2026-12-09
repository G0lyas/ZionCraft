'use strict';
/* ================= MINE 19: sons reais dos bichos, luz das luminárias em todos os modos, novos animais, barcos e navios, quantidades ================= */
/* ---------- 1) SONS: gravações reais (com tom e filtro ajustados) no lugar das vozes sintéticas ---------- */
function SXp(key, rate, v, lp, delay, dest) {
  const b = SMP[key];
  if (!b || !AC) return false;
  if (VB.n > VB.max) return true;
  const t = AC.currentTime + (delay || 0),
    s = AC.createBufferSource();
  s.buffer = b;
  s.playbackRate.value = rate * (1 + (Math.random() - 0.5) * 0.07);
  const g = AC.createGain();
  g.gain.value = v;
  let n = s;
  if (lp) {
    const f = AC.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lp;
    f.Q.value = 0.6;
    s.connect(f);
    n = f;
  }
  n.connect(g);
  g.connect(dest || MD || MOBG);
  try {
    rsend(g, 0.05);
  } catch (e) {}
  s.start(t);
  vbc(s);
  return true;
}
function SX(list) {
  const d = MD;
  let ok = false;
  for (const L of list) {
    const ks = Array.isArray(L[0]) ? L[0] : [L[0]];
    ok =
      SXp(ks[Math.floor(Math.random() * ks.length)], L[1] || 1, L[2] == null ? 1 : L[2], L[3], L[4], d) || ok;
  }
  return ok;
}
const WB = ['wolf.bark1', 'wolf.bark2', 'wolf.bark3'],
  WG = ['wolf.growl1', 'wolf.growl2', 'wolf.growl3'],
  WH3 = ['wolf.hurt1', 'wolf.hurt2', 'wolf.hurt3'],
  MEOW = ['ocelot.meow1', 'ocelot.meow2', 'ocelot.meow3', 'ocelot.meow4'];
const SNDN = {
  dog: {
    say() {
      return Math.random() < 0.7 ? SX([[WB, 1.08, 0.95]]) : SX([[['wolf.pant', 'wolf.whine'], 1.05, 0.75]]);
    },
    hurt() {
      return SX([[WH3, 1.05, 0.95]]);
    },
    die() {
      return SX([['wolf.hurt2', 0.85, 1]]);
    },
    angry() {
      return SX([[WG, 1, 0.95]]);
    },
    howl() {
      return SX([['wolf.howl1', 1, 0.85]]);
    },
  },
  cat: {
    say() {
      return SX([[MEOW, 1.05, 0.8]]);
    },
    hurt() {
      return SX([[['ocelot.hit1', 'ocelot.hit2', 'ocelot.hit3'], 1, 0.9]]);
    },
    die() {
      return SX([['ocelot.hit2', 0.85, 0.9]]);
    },
    angry() {
      return SX([[MEOW, 0.95, 0.9]]);
    },
  },
  lion: {
    say() {
      const ok = SX([
        [['zpig.angry1', 'zpig.angry2', 'zpig.angry3', 'zpig.angry4'], 0.5, 1.2, 1600],
        [WG, 0.5, 0.85, 1200, 0.18],
      ]);
      if (ok) tone(36, 2.2, 'sine', 0.3, 0, 26);
      return ok;
    },
    angry() {
      return SX([
        [WG, 0.55, 1.1, 1500],
        [['zpig.angry2', 'zpig.angry3'], 0.58, 0.8, 1800, 0.1],
      ]);
    },
    hurt() {
      return SX([[WH3, 0.55, 1, 1600]]);
    },
    die() {
      return SX([['zpig.death', 0.5, 1.1, 1400]]);
    },
  },
  jaguar: {
    say() {
      return SX([[WG, 0.72, 0.9, 2000]]);
    },
    angry() {
      return SX([
        [['ocelot.hiss1', 'ocelot.hiss2'], 0.75, 1],
        [WG, 0.65, 0.9, 1600, 0.1],
      ]);
    },
    hurt() {
      return SX([[['ocelot.hit1', 'ocelot.hit3'], 0.7, 1]]);
    },
    die() {
      return SX([['ocelot.hit2', 0.6, 1]]);
    },
  },
  croc: {
    say() {
      return SX([
        [['ocelot.hiss1', 'ocelot.hiss3'], 0.45, 1, 2500],
        [WG, 0.4, 0.8, 700, 0.05],
      ]);
    },
    angry() {
      return SX([
        [['ocelot.hiss2', 'ocelot.hiss3'], 0.5, 1.2, 2600],
        [WG, 0.38, 1, 700, 0.05],
      ]);
    },
    hurt() {
      return SX([['wolf.hurt2', 0.4, 0.9, 900]]);
    },
  },
  rhino: {
    say() {
      const ok = SX([[['pig.say1', 'pig.say2', 'pig.say3'], 0.5, 1, 1200]]);
      if (ok) burst(0.45, 300, 0.7, 0.22, 0.05, 'lowpass');
      return ok;
    },
    angry() {
      return SX([
        [['pig.say2'], 0.45, 1.2, 1000],
        [['zpig.angry1'], 0.55, 0.7, 1200, 0.1],
      ]);
    },
    hurt() {
      return SX([['pig.die', 0.55, 1, 1200]]);
    },
  },
  hippo: {
    say() {
      return SX([
        [['cow.say1', 'cow.say3'], 0.55, 1.1, 1100],
        [['zpig.say1', 'zpig.say2'], 0.5, 0.6, 900, 0.3],
      ]);
    },
    angry() {
      return SX([[['zpig.angry1', 'zpig.angry4'], 0.45, 1.2, 1200]]);
    },
    hurt() {
      return SX([['cow.hurt2', 0.55, 1]]);
    },
  },
  zebra: {
    say() {
      return SX([
        ['sheep.say2', 0.78, 0.8, 3000],
        ['sheep.say1', 0.62, 0.8, 2500, 0.35],
        ['sheep.say3', 0.75, 0.6, 3000, 0.7],
      ]);
    },
    hurt() {
      return SX([['sheep.say1', 0.9, 0.9]]);
    },
  },
  giraffe: {
    say() {
      burst(0.3, 380, 0.6, 0.12, 0, 'lowpass');
      return true;
    },
  },
  trex: {
    say() {
      const ok = SX([
        [['zpig.angry1', 'zpig.angry3'], 0.38, 1.4, 1200],
        [['ghast.scream0', 'ghast.scream1'], 0.42, 0.55, 900, 0.05],
        [WG, 0.35, 0.8, 600, 0.2],
      ]);
      if (ok) {
        tone(30, 3, 'sine', 0.55, 0, 22);
        G.shake = Math.max(G.shake, 0.15);
      }
      return ok;
    },
    angry() {
      return SNDN.trex.say();
    },
    hurt() {
      return SX([['zpig.hurt1', 0.45, 1.2, 1300]]);
    },
    die() {
      return SX([['ghast.death', 0.4, 1.2, 1000]]);
    },
  },
  raptor: {
    say() {
      return SX([
        [['chicken.hurt1', 'chicken.hurt2'], 0.7, 1],
        [['ocelot.hiss2'], 1.1, 0.6, 0, 0.1],
      ]);
    },
    angry() {
      return SX([
        [['ghast.scream3', 'ghast.scream4'], 1.15, 0.6, 4000],
        [['chicken.hurt1'], 0.65, 0.9, 0, 0.05],
      ]);
    },
    hurt() {
      return SX([['chicken.hurt2', 0.6, 1]]);
    },
  },
  brachio: {
    say() {
      const ok = SX([[['cow.say2', 'cow.say4'], 0.38, 1.3, 800]]);
      if (ok) tone(26, 3, 'sine', 0.35, 0, 20);
      return ok;
    },
  },
  trike: {
    say() {
      return SX([[['pig.say1', 'pig.say3'], 0.45, 1.1, 1000]]);
    },
    angry() {
      return SX([['zpig.angry2', 0.5, 1.2, 1200]]);
    },
  },
  stego: {
    say() {
      return SX([[['cow.hurt1', 'cow.hurt3'], 0.5, 1, 1000]]);
    },
  },
  ptero: {
    say() {
      return SX([
        [['ghast.scream1', 'ghast.scream4'], 1.35, 0.55, 5000],
        [['chicken.say1'], 0.6, 0.6, 0, 0.05],
      ]);
    },
    angry() {
      return SNDN.ptero.say();
    },
  },
  deer: {
    say() {
      return SX([['sheep.say1', 1.35, 0.6, 3500]]);
    },
    hurt() {
      return SX([['sheep.say2', 1.25, 0.8]]);
    },
  },
  monkey: {
    say() {
      const n = 3 + ri(4),
        b = rr(380, 480);
      for (let i = 0; i < n; i++)
        voice({
          d: 0.13,
          f: [b * (1 + i * 0.12), b * (1.25 + i * 0.14), b * (1.05 + i * 0.1)],
          F1: [650, 900, 700],
          F2: [1100, 1500, 1200],
          q: 6,
          v: 0.55,
          att: 0.012,
          nz: 0.18,
          nzf: 2200,
          delay: i * 0.16,
        });
      if (Math.random() < 0.6)
        voice({
          d: 0.35,
          f: [900, 1250, 1000],
          F1: [1100, 1400, 1150],
          F2: [2300, 2800, 2400],
          q: 5,
          v: 0.6,
          att: 0.02,
          nz: 0.25,
          nzf: 3000,
          delay: n * 0.16 + 0.05,
        });
      return true;
    },
    angry() {
      for (let i = 0; i < 5; i++)
        voice({
          d: 0.12,
          f: [1000, 1350],
          F1: [1200, 1500],
          F2: [2600, 3000],
          q: 5,
          v: 0.65,
          att: 0.01,
          nz: 0.3,
          nzf: 3000,
          delay: i * 0.12,
        });
      return true;
    },
    hurt() {
      voice({
        d: 0.3,
        f: [1300, 1700, 1100],
        F1: [1400, 1700, 1300],
        F2: [2900, 3300, 2800],
        q: 5,
        v: 0.7,
        att: 0.01,
        nz: 0.3,
      });
      return true;
    },
  },
  capy: {
    say() {
      for (let i = 0; i < 2 + ri(3); i++) {
        tone(rr(1100, 1500), 0.07, 'sine', 0.08, i * 0.11, rr(1500, 1900));
        burst(0.02, 2500, 2, 0.04, i * 0.11 + 0.05, 'bandpass');
      }
      return true;
    },
    hurt() {
      tone(1600, 0.18, 'sine', 0.14, 0, 900);
      return true;
    },
  },
  whale: {
    say() {
      const T = AC.currentTime;
      for (let i = 0; i < 3; i++) {
        const o = AC.createOscillator(),
          g = AC.createGain(),
          f = AC.createBiquadFilter();
        o.type = 'sine';
        const a = rr(180, 420),
          b = rr(90, 200);
        o.frequency.setValueAtTime(a, T + i * 1.6);
        o.frequency.exponentialRampToValueAtTime(b, T + i * 1.6 + 1.4);
        const l = AC.createOscillator(),
          lg = AC.createGain();
        l.frequency.value = 5.5;
        lg.gain.value = a * 0.03;
        l.connect(lg);
        lg.connect(o.frequency);
        f.type = 'lowpass';
        f.frequency.value = 900;
        g.gain.setValueAtTime(0, T + i * 1.6);
        g.gain.linearRampToValueAtTime(0.32, T + i * 1.6 + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, T + i * 1.6 + 1.5);
        o.connect(f);
        f.connect(g);
        g.connect(MD || MOBG);
        try {
          rsend(g, 0.5);
        } catch (e) {}
        o.start(T + i * 1.6);
        l.start(T + i * 1.6);
        o.stop(T + i * 1.6 + 1.6);
        l.stop(T + i * 1.6 + 1.6);
        vbc(o);
      }
      return true;
    },
  },
  dolphin: {},
};
for (const k in SNDN) {
  const old = MS[k] || {},
    nw = SNDN[k],
    m = Object.assign({ say() {}, hurt() {}, die() {}, angry() {} }, old);
  for (const f in nw) {
    const fn = nw[f],
      o = old[f];
    m[f] = function () {
      try {
        if (fn.apply(this, arguments)) return;
      } catch (e) {}
      if (k !== 'dog' && k !== 'cat' && o) o.apply(this, arguments);
    };
  }
  if (k === 'dog' || k === 'cat') {
    for (const f of ['say', 'hurt', 'die', 'angry']) if (!nw[f]) m[f] = () => {};
  }
  MS[k] = m;
}

/* ---------- 2) LUZ DAS LUMINÁRIAS TAMBÉM NO MODO BÁSICO (gráfico baixo/mínimo do hub) ---------- */
const LAMPU = { uLampColB: { value: new THREE.Color(1, 0.84, 0.62) }, uDayB: { value: 1 } };
try {
  matO.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, LAMPU);
    sh.vertexShader =
      'attribute float aT;attribute vec4 aL;varying float vTB;varying float vSkB;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTB=aT;vSkB=aL.x;');
    sh.fragmentShader =
      'uniform vec3 uLampColB;uniform float uDayB;varying float vTB;varying float vSkB;\n' +
      sh.fragmentShader.replace(
        '#include <envmap_fragment>',
        '#include <envmap_fragment>\n{float lk=1.-.8*uDayB*smoothstep(.45,.95,vSkB);\n#ifdef USE_MAP\nvec3 lkT=texelColor.rgb;\n#else\nvec3 lkT=diffuseColor.rgb;\n#endif\noutgoingLight+=lkT*uLampColB*pow(vTB,1.25)*2.*lk;}',
      );
  };
  matO.needsUpdate = true;
} catch (e) {}
function lampBasicTick() {
  LAMPU.uDayB.value = G.dim ? 1 : daylight();
}

/* ---------- 3) NOVOS ANIMAIS: macaco, capivara, veado, baleia-jubarte, polvo, arraia-jamanta ---------- */
Object.assign(TEX, {
  monkey: () =>
    wtx('mky', 128, 64, (x, w, h) => {
      grad(x, w, h, '#6b4a2c', '#8a6440');
      fur(x, w, h, 'rgba(0,0,0,0)', '#3e2814', '#a07a50', 1700);
    }),
  capy: () =>
    wtx('cpy', 128, 64, (x, w, h) => {
      grad(x, w, h, '#8a6538', '#a37a48');
      fur(x, w, h, 'rgba(0,0,0,0)', '#5e4020', '#b88c58', 2000);
    }),
  deer: () =>
    wtx('der', 128, 64, (x, w, h) => {
      grad(x, w, h, '#9a6a3a', '#e8d8c0');
      fur(x, w, h, 'rgba(0,0,0,0)', '#6a4420', '#c89a64', 1300);
    }),
  whale: () =>
    wtx('whl', 128, 128, (x, w, h) => {
      grad(x, w, h, '#23292f', '#3a434c');
      for (let i = 0; i < 120; i++) {
        x.fillStyle = 'rgba(230,235,240,' + (0.08 + Math.random() * 0.18) + ')';
        x.beginPath();
        x.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3.5, 0, 7);
        x.fill();
      }
      x.fillStyle = 'rgba(220,226,230,.85)';
      x.fillRect(0, h * 0.72, w, h * 0.28);
      x.strokeStyle = 'rgba(60,60,64,.6)';
      for (let X = 0; X < w; X += 4) {
        x.beginPath();
        x.moveTo(X, h * 0.74);
        x.lineTo(X, h);
        x.stroke();
      }
    }),
  octo: () =>
    wtx('oct', 64, 64, (x, w, h) => {
      grad(x, w, h, '#b8543a', '#d88060');
      for (let i = 0; i < 160; i++) {
        x.fillStyle = 'rgba(120,40,30,.35)';
        x.beginPath();
        x.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 0, 7);
        x.fill();
      }
    }),
  manta: () =>
    wtx('mnt', 128, 64, (x, w, h) => {
      grad(x, w, h, '#1e2228', '#2e343c');
      x.fillStyle = 'rgba(235,238,240,.9)';
      x.beginPath();
      x.ellipse(w * 0.5, h * 0.6, w * 0.12, h * 0.16, 0, 0, 7);
      x.fill();
    }),
});
WILD.monkey = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.monkey()),
    fc = wmat(null);
  wE(g, m, 0xffffff, 0.19, 0.22, 0.3, 0, 0.58, 0);
  wE(g, m, 0xffffff, 0.17, 0.18, 0.18, 0, 0.66, 0.2);
  for (const [x, z, l] of [
    [-0.13, 0.2, 0.62],
    [0.13, 0.2, 0.62],
    [-0.12, -0.2, 0.52],
    [0.12, -0.2, 0.52],
  ])
    wLeg(g, legs, m, 0xffffff, x, l, z, l, 0.05, true, 0x2a1a0e);
  const hd = (u.head = wG(g, 0, 0.86, 0.32));
  wE(hd, m, 0xffffff, 0.14, 0.14, 0.13, 0, 0, 0);
  wE(hd, fc, 0xd2a882, 0.1, 0.09, 0.06, 0, -0.02, 0.1);
  wE(hd, fc, 0xc49674, 0.06, 0.04, 0.05, 0, -0.07, 0.14);
  eyes(hd, 0.03, 0.13, 0.045, 0.022);
  for (const s of [-1, 1]) wE(hd, fc, 0xc49674, 0.04, 0.05, 0.02, s * 0.14, 0.02, 0, 8);
  u.jaw = wG(hd, 0, -0.08, 0.12);
  tailSegs(g, u, m, 0xffffff, 0, 0.62, -0.28, 6, 0.85, 0.035, 0.018, -0.32);
};
WILD.capy = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.capy());
  wE(g, m, 0xffffff, 0.34, 0.32, 0.55, 0, 0.48, 0);
  for (const [x, z] of [
    [-0.2, 0.3],
    [0.2, 0.3],
    [-0.2, -0.3],
    [0.2, -0.3],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.3, z, 0.3, 0.07, true, 0x2a1a0e);
  const hd = (u.head = wG(g, 0, 0.62, 0.52));
  wE(hd, m, 0xffffff, 0.17, 0.17, 0.24, 0, 0, 0.06);
  wE(hd, wmat(null), 0x3a2818, 0.12, 0.06, 0.04, 0, -0.03, 0.29, 8);
  eyes(hd, 0.07, 0.15, 0.11, 0.022);
  for (const s of [-1, 1]) wE(hd, m, 0x6a4a2a, 0.04, 0.04, 0.025, s * 0.1, 0.15, -0.04, 8);
};
WILD.deer = (g, legs, o) => {
  const u = g.userData,
    m = wmat(TEX.deer());
  wE(g, m, 0xffffff, 0.24, 0.3, 0.6, 0, 1.05, 0);
  for (const [x, z] of [
    [-0.14, 0.42],
    [0.14, 0.42],
    [-0.14, -0.42],
    [0.14, -0.42],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.95, z, 0.95, 0.045, true, 0x1a120a);
  const nk = (u.neck = wG(g, 0, 1.2, 0.48));
  nk.rotation.x = -0.55;
  wC(nk, m, 0xffffff, 0.08, 0.13, 0.55, 0, 0.25, 0);
  const hd = (u.head = wG(nk, 0, 0.55, 0));
  wE(hd, m, 0xffffff, 0.1, 0.11, 0.2, 0, 0, 0.08);
  wE(hd, wmat(null), 0x1a1410, 0.035, 0.03, 0.03, 0, -0.02, 0.27, 8);
  eyes(hd, 0.04, 0.14, 0.07, 0.02);
  for (const s of [-1, 1]) {
    const e = wE(hd, m, 0xffffff, 0.035, 0.09, 0.02, s * 0.1, 0.1, -0.02, 8);
    e.rotation.z = s * 0.6;
    if (Math.random() < 0.5) {
      const a = wC(hd, wmat(null), 0xd8c8a0, 0.012, 0.018, 0.3, s * 0.05, 0.24, -0.02, 5);
      a.rotation.z = s * 0.35;
      const b2 = wC(hd, wmat(null), 0xd8c8a0, 0.01, 0.012, 0.14, s * 0.11, 0.34, 0.03, 5);
      b2.rotation.x = -0.6;
    }
  }
  tailSegs(g, u, m, 0xffffff, 0, 1.15, -0.58, 2, 0.14, 0.04, 0.03, -0.6);
};
WILD.whale = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.whale());
  u.body = wE(g, m, 0xffffff, 1.25, 1.05, 4.6, 0, 0.9, 0, 20);
  wE(g, m, 0xffffff, 1.05, 0.8, 1.3, 0, 0.95, 3.7, 16);
  eyes(g, 0.75, 3.6, 1.0, 0.07, 0x0a0a0a);
  const fm = wmat(null, { side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const f = wE(g, fm, 0xe6eaee, 1.6, 0.07, 0.32, s * 1.5, 0.45, 2.2, 10);
    f.rotation.y = s * -0.5;
    f.rotation.z = s * 0.25;
  }
  const d = wC(g, fm, 0x23292f, 0, 0.25, 0.5, 0, 1.95, -2.2, 4);
  d.scale.z = 0.3;
  const tf = (u.fin = wG(g, 0, 0.9, -4.5));
  wE(tf, m, 0xffffff, 1.5, 0.08, 0.45, 0, 0, -0.5, 12);
};
WILD.octopus = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.octo());
  wE(g, m, 0xffffff, 0.28, 0.34, 0.3, 0, 0.6, -0.08, 14);
  eyes(g, 0.48, 0.16, 0.12, 0.04, 0x101010);
  u.tent8 = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283;
    let p = wG(g, Math.cos(a) * 0.16, 0.38, Math.sin(a) * 0.16);
    p.rotation.y = -a;
    const ch = [p];
    for (let k = 0; k < 4; k++) {
      const r = 0.06 - k * 0.012,
        c = wC(p, m, 0xffffff, r, r * 0.8, 0.22, 0, 0, 0.11);
      c.rotation.x = Math.PI / 2;
      const q = wG(p, 0, 0, 0.22);
      ch.push(q);
      p = q;
    }
    u.tent8.push(ch);
  }
};
WILD.manta = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.manta(), { side: THREE.DoubleSide });
  wE(g, m, 0xffffff, 0.55, 0.14, 0.7, 0, 0.3, 0, 14);
  u.wings = [];
  for (const s of [-1, 1]) {
    const w = wG(g, s * 0.4, 0.3, 0);
    const f = wE(w, m, 0xffffff, 0.95, 0.06, 0.55, s * 0.75, 0, -0.1, 10);
    f.rotation.y = s * 0.35;
    u.wings.push(w);
  }
  for (const s of [-1, 1]) wE(g, m, 0x2a3038, 0.07, 0.05, 0.18, s * 0.18, 0.3, 0.72, 8);
  const t = wC(g, m, 0x1e2228, 0.02, 0.005, 1.1, 0, 0.3, -1.1, 5);
  t.rotation.x = Math.PI / 2;
};
Object.assign(WSPEC, {
  monkey: { n: 'Macaco', hp: 10, w: 0.5, h: 0.8, sp: 4.6, wai: 'herd', xp: 3, snd: 'monkey' },
  capy: {
    n: 'Capivara',
    hp: 16,
    w: 0.8,
    h: 0.75,
    sp: 2.6,
    wai: 'herd',
    xp: 3,
    food: [108, 1, 2],
    snd: 'capy',
  },
  deer: { n: 'Veado', hp: 14, w: 0.7, h: 1.5, sp: 5.8, wai: 'herd', xp: 4, food: [108, 1, 2], snd: 'deer' },
  whale: {
    n: 'Baleia-jubarte',
    hp: 150,
    w: 3,
    h: 2.2,
    sp: 2.4,
    wai: 'swim',
    fly: 1,
    swim: 1,
    big: 1,
    xp: 30,
    snd: 'whale',
  },
  octopus: { n: 'Polvo', hp: 10, w: 0.8, h: 0.6, sp: 1, wai: 'swim', fly: 1, swim: 1, xp: 4, snd: 'fish' },
  manta: {
    n: 'Arraia-jamanta',
    hp: 24,
    w: 2,
    h: 0.5,
    sp: 2.4,
    wai: 'swim',
    fly: 1,
    swim: 1,
    xp: 6,
    snd: 'fish',
  },
});
for (const k of ['monkey', 'capy', 'deer', 'whale', 'octopus', 'manta']) {
  SPEC[k] = Object.assign({ kind: 'wild', col: ['#888', '#999', '#777'] }, WSPEC[k], { ai: 'wild' });
  MOBPT[k] = WSPEC[k].n;
  if (!MS[k]) MS[k] = { say() {}, hurt() {}, die() {}, angry() {} };
}
for (const k of ['monkey', 'capy', 'deer', 'whale']) {
  const nw = SNDN[k],
    m = { say() {}, hurt() {}, die() {}, angry() {} };
  for (const f in nw)
    m[f] = function () {
      try {
        nw[f].apply(this, arguments);
      } catch (e) {}
    };
  MS[k] = m;
}
/* animação própria: tentáculos do polvo, asas da arraia, cauda da baleia */
function seaAnim(dt) {
  const t = G.time;
  for (const m of MOBS) {
    if (m._cull) continue;
    const u = m.g && m.g.userData;
    if (!u) continue;
    if (u.tent8)
      u.tent8.forEach((ch, i) =>
        ch.forEach((q, k) => {
          if (k) q.rotation.x = Math.sin(t * 2.2 + i * 0.8 + k * 0.7) * 0.35 + 0.15;
        }),
      );
    if (u.wings)
      u.wings.forEach((w, i) => {
        w.rotation.z = (i ? -1 : 1) * Math.sin(t * 1.6) * 0.45;
      });
    if (m.type === 'whale' && u.fin) u.fin.rotation.x = Math.sin(t * 0.9) * 0.25;
  }
}
/* onde aparecem */
const _wild12 = wildSpawn;
wildSpawn = function () {
  _wild12();
  MXsafe(() => {
    if (!G.run || G.dim || Math.random() > 0.45) return;
    const lim = +(CFG.dWild == null ? 22 : CFG.dWild);
    if (lim <= 0) return;
    const a = rr(0, 6.28),
      d = rr(20, 40),
      x = Math.floor(P.x + Math.cos(a) * d),
      z = Math.floor(P.z + Math.sin(a) * d),
      y = surfaceY(x, z);
    if (y < 0) return;
    const ab = getB(x, y + 1, z);
    if (ab === B.WATER) {
      let dep = 0;
      for (let k = 1; k < 30; k++) {
        if (getB(x, y + k, z) === B.WATER) dep++;
        else break;
      }
      const sea = y + dep >= SEA - 1;
      if (!sea) return;
      if (dep > 14 && MOBN('whale') < 1 && Math.random() < 0.05) {
        spawnMob('whale', x + 0.5, y + dep * 0.55, z + 0.5);
        return;
      }
      if (dep > 4 && MOBN('octopus') < 3 && Math.random() < 0.1) {
        spawnMob('octopus', x + 0.5, y + 1.2, z + 0.5);
        return;
      }
      if (dep > 6 && MOBN('manta') < 2 && Math.random() < 0.07) {
        spawnMob('manta', x + 0.5, y + dep * 0.5, z + 0.5);
        return;
      }
      return;
    }
    if (ab !== 0 && !BD[ab].cross) return;
    if (onSkull(x, z) || cityK(x, z) > 0.3 || homeIn(x, z)) return;
    const bi = wbio(x, z),
      gy = y + 1.02;
    let water = false;
    for (let k = 0; k < 10 && !water; k++) {
      const q = getB(x + ri(9) - 4, y, z + ri(9) - 4);
      if (q === B.WATER) water = true;
    }
    if ((bi.jungle || bi.forest) && MOBN('monkey') < 6 && Math.random() < 0.22) {
      wGroup('monkey', 2 + ri(3), x + 0.5, gy, z + 0.5);
      return;
    }
    if (water && !bi.cold && !bi.desert && MOBN('capy') < 8 && Math.random() < 0.3) {
      wGroup('capy', 3 + ri(3), x + 0.5, gy, z + 0.5);
      return;
    }
    if (
      (bi.forest || (!bi.sav && !bi.desert && !bi.jungle)) &&
      !bi.mount &&
      MOBN('deer') < 6 &&
      Math.random() < 0.14
    ) {
      wGroup('deer', 2 + ri(2), x + 0.5, gy, z + 0.5);
      return;
    }
  }, 'novos-bichos');
};
function animUI12() {
  const wg = $('wildGrid');
  if (!wg) {
    setTimeout(() => MXsafe(animUI12, 'bichos-ui'), 600);
    return;
  }
  if ($('spMonkey')) return;
  for (const [k, e, id] of [
    ['monkey', '🐒', 'spMonkey'],
    ['capy', '🦫', 'spCapy'],
    ['deer', '🦌', 'spDeer'],
    ['whale', '🐋', 'spWhale'],
    ['octopus', '🐙', 'spOcto'],
    ['manta', '🐟', 'spManta'],
  ]) {
    const b = document.createElement('button');
    b.className = 'btn';
    b.id = id;
    b.textContent = e + ' ' + WSPEC[k].n;
    b.onclick = () => {
      audioInit();
      const sw = WSPEC[k].swim,
        dd = WSPEC[k].w + 3,
        x = P.x - Math.sin(P.yaw) * dd,
        z = P.z - Math.cos(P.yaw) * dd;
      spawnMob(k, x, P.y + (sw ? -0.5 : 0.6), z, {});
      SND.pop();
      modMsg(WSPEC[k].n + ' criado na sua frente' + (sw ? " (melhor dentro d'água)" : ''));
    };
    wg.appendChild(b);
  }
}
setTimeout(() => MXsafe(animUI12, 'bichos-ui'), 700);

/* ---------- 4) BARCOS PARA DIRIGIR: lancha, jet ski e iate ---------- */
Object.assign(VK, {
  lancha: { max: 24, acc: 7, tr: 1.15, cd: 10, ch: 2.8, s: 'moto', boat: 1, len: 6, draft: 0.35 },
  jetski: { max: 27, acc: 11, tr: 2, cd: 6.5, ch: 1.9, s: 'moto', boat: 1, len: 2.8, draft: 0.2 },
  iate: { max: 15, acc: 3.2, tr: 0.55, cd: 20, ch: 6, s: 'bus', boat: 1, len: 14, draft: 0.9 },
});
const BM = (c) => new THREE.MeshBasicMaterial({ color: c });
function bx3(par, w, h, d, c, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || BM(c));
  m.position.set(x, y, z);
  par.add(m);
  return m;
}
/* junta todas as peças opacas num só objeto com sombreado embutido (bem mais leve e com volume) */
const BKM = new THREE.MeshBasicMaterial({ vertexColors: true });
function bakeMerge(par) {
  const Pp = [],
    Nn = [],
    Cc = [],
    rm = [];
  for (const m of par.children) {
    if (!m.isMesh || !m.material || m.material.transparent || !m.material.color) continue;
    m.updateMatrix();
    const g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g0.applyMatrix4(m.matrix);
    const ps = g0.attributes.position,
      ns = g0.attributes.normal,
      c = m.material.color,
      n = ps.count | 0;
    for (let i = 0; i < n; i++) {
      const ny = ns.getY(i),
        nz = ns.getZ(i),
        nx = ns.getX(i),
        y = ps.getY(i),
        s = (0.6 + 0.42 * (ny * 0.5 + 0.5) + nz * 0.05 - nx * 0.03) * (y < 0.3 ? 0.8 : 1);
      Pp.push(ps.getX(i), y, ps.getZ(i));
      Nn.push(nx, ny, nz);
      Cc.push(c.r * s, c.g * s, c.b * s);
    }
    rm.push(m);
    g0.dispose();
  }
  if (!Pp.length) return;
  for (const m of rm) {
    par.remove(m);
    m.geometry.dispose();
  }
  const G2 = new THREE.BufferGeometry();
  G2.setAttribute('position', new THREE.Float32BufferAttribute(Pp, 3));
  G2.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  G2.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3));
  G2.computeBoundingSphere();
  par.add(new THREE.Mesh(G2, BKM));
}
function hullGeo(w, L, h, bow) {
  const s = new THREE.Shape(),
    hw = w / 2;
  s.moveTo(-hw * 0.82, -L / 2);
  s.lineTo(hw * 0.82, -L / 2);
  s.quadraticCurveTo(hw, -L / 2 + 0.2, hw, -L / 2 + L * 0.25);
  s.lineTo(hw, L / 2 - L * bow);
  s.quadraticCurveTo(hw * 0.92, L / 2 - L * bow * 0.35, 0, L / 2);
  s.quadraticCurveTo(-hw * 0.92, L / 2 - L * bow * 0.35, -hw, L / 2 - L * bow);
  s.lineTo(-hw, -L / 2 + L * 0.25);
  s.quadraticCurveTo(-hw, -L / 2 + 0.2, -hw * 0.82, -L / 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: true,
    bevelSize: Math.min(0.12, w * 0.05),
    bevelThickness: Math.min(0.12, w * 0.05),
    bevelSegments: 2,
    curveSegments: 10,
  });
  g.rotateX(Math.PI / 2);
  g.translate(0, h, 0);
  return g;
}
function mkBoat(kind) {
  const g = new THREE.Group(),
    hull = new THREE.Group();
  g.add(hull);
  if (kind === 'jetski') {
    hull.add(new THREE.Mesh(hullGeo(1.05, 2.9, 0.55, 0.38), BM(0xf2f2f2)));
    bx3(hull, 1.07, 0.12, 2.2, 0x1d6fd8, 0, 0.18, -0.2);
    bx3(hull, 0.45, 0.22, 1, 0x1a1a1a, 0, 0.72, -0.35);
    bx3(hull, 0.7, 0.32, 0.5, 0x1d6fd8, 0, 0.72, 0.55);
    const hb = bx3(hull, 0.75, 0.05, 0.06, 0x333333, 0, 0.98, 0.6);
    bx3(hull, 0.06, 0.3, 0.06, 0x333333, 0, 0.83, 0.6);
  } else if (kind === 'iate') {
    hull.add(new THREE.Mesh(hullGeo(4.2, 14, 1.9, 0.3), BM(0xf6f6f4)));
    bx3(hull, 4.25, 0.35, 13, 0x1a2a44, 0, 0.55, -0.3);
    bx3(hull, 3.8, 0.08, 11, 0xb08a5a, 0, 1.97, -0.8);
    const cab = bx3(hull, 3.2, 1.5, 6, 0xf8f8f6, 0, 2.75, -0.5);
    bx3(hull, 3.25, 0.5, 5.6, 0x1a2430, 0, 2.95, -0.5);
    bx3(hull, 2.6, 1.1, 3.6, 0xf8f8f6, 0, 4.05, -1.1);
    bx3(hull, 2.65, 0.4, 3.2, 0x1a2430, 0, 4.15, -1.1);
    bx3(hull, 2.8, 0.08, 4.4, 0xdddddd, 0, 4.65, -1.1);
    for (const s of [-1, 1])
      for (let k = 0; k < 7; k++) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), BM(0xd8dde2));
        p.position.set(s * 1.95, 2.3, -5 + k * 1.6);
        hull.add(p);
      }
    bx3(hull, 0.05, 0.05, 10, 0xd8dde2, 1.95, 2.65, 0);
    bx3(hull, 0.05, 0.05, 10, 0xd8dde2, -1.95, 2.65, 0);
  } else {
    hull.add(new THREE.Mesh(hullGeo(2.3, 6.2, 0.95, 0.36), BM(0xf6f6f4)));
    bx3(hull, 2.33, 0.16, 4.6, 0xc81e2a, 0, 0.42, -0.4);
    bx3(hull, 2.1, 0.06, 4.2, 0xb08a5a, 0, 0.99, -0.7);
    const ws = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.6, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x9fc8e8, transparent: true, opacity: 0.45 }),
    );
    ws.position.set(0, 1.32, 0.75);
    ws.rotation.x = -0.5;
    hull.add(ws);
    bx3(hull, 0.9, 0.5, 0.7, 0xe8e2d4, -0.5, 1.25, -0.3);
    bx3(hull, 0.9, 0.5, 0.7, 0xe8e2d4, 0.5, 1.25, -0.3);
    bx3(hull, 2, 0.45, 0.8, 0xe8e2d4, 0, 1.2, -2.1);
    bx3(hull, 0.5, 1, 0.6, 0x1a1a1a, 0, 0.9, -3.3);
    bx3(hull, 0.35, 0.45, 0.3, 0x2a2a2a, 0, 0.45, -3.45);
    const st = bx3(hull, 0.08, 0.4, 0.08, 0x333333, -0.5, 1.55, 0.3);
    bx3(hull, 0.38, 0.38, 0.05, 0x222222, -0.5, 1.75, 0.35);
  }
  MXsafe(() => bakeMerge(hull), 'barco-malha');
  g.userData.hull = hull;
  return g;
}
const _vehSpawn12 = vehSpawn;
vehSpawn = function (kind) {
  if (!VK[kind] || !VK[kind].boat) return _vehSpawn12(kind);
  let best = null;
  for (let r = 3; r < 16 && !best; r++)
    for (let a = 0; a < 16; a++) {
      const an = P.yaw + (a / 16) * 6.283,
        x = P.x - Math.sin(an) * r,
        z = P.z - Math.cos(an) * r;
      if (seaCol(x, z, VK[kind].len * 0.4)) {
        best = [x, z];
        break;
      }
    }
  if (!best) {
    toast('Chegue perto da água (mar, rio ou lago) para colocar o barco');
    return null;
  }
  return vehNew(kind, mkBoat(kind), best[0], SEA + 0.88 - VK[kind].draft, best[1], P.yaw, { gy: 0 });
};
function isWat(x, z) {
  const b = getB(Math.floor(x), SEA, Math.floor(z));
  return b === B.WATER || b === -1;
}
function seaCol(x, z, r) {
  if (!isWat(x, z)) return false;
  for (let a = 0; a < 6; a++) if (!isWat(x + Math.cos(a) * r, z + Math.sin(a) * r)) return false;
  return true;
}
function waveAt(x, z) {
  return FX && FX.seaH && FX.t != null ? FX.seaH(x, z, FX.t) : [0, 0, 0];
}
const _vehDrive12 = vehDrive;
vehDrive = function (v, dt) {
  if (!v.K.boat) return _vehDrive12(v, dt);
  const K = v.K,
    f = inp.fw,
    s = inp.st,
    boost = inp.sprint ? 1.25 : 1;
  if (f > 0) v.sp += K.acc * f * dt * boost;
  else if (f < 0) v.sp += K.acc * 1.3 * f * dt;
  v.sp *= Math.pow(0.72, dt);
  v.sp = clamp(v.sp, -K.max * 0.3, K.max * boost);
  v.yaw -= s * K.tr * clamp(Math.abs(v.sp) / 5, 0.3, 1) * (v.sp < 0 ? -1 : 1) * dt;
  const hx = Math.sin(v.yaw),
    hz = Math.cos(v.yaw);
  v.vx += (hx * v.sp - v.vx) * Math.min(1, dt * 1.8);
  v.vz += (hz * v.sp - v.vz) * Math.min(1, dt * 1.8);
  const nx = v.x + v.vx * dt,
    nz = v.z + v.vz * dt,
    dir = v.sp < 0 ? -1 : 1,
    bx = nx + hx * K.len * 0.5 * dir,
    bz = nz + hz * K.len * 0.5 * dir;
  let hit = !(isWat(bx, bz) && isWat(nx, nz));
  for (const S of SHIPS) {
    const dx = nx - S.x,
      dz = nz - S.z,
      ca = Math.cos(S.yaw),
      sa = Math.sin(S.yaw),
      lx = dx * ca - dz * sa,
      lz = dx * sa + dz * ca;
    if (Math.abs(lx) < S.W / 2 + 1.2 && Math.abs(lz) < S.L / 2 + 1.2) {
      hit = true;
      break;
    }
  }
  if (hit) {
    if (Math.abs(v.sp) > 6 && AC) {
      burst(0.3, 500, 0.8, 0.5 * Math.min(1, Math.abs(v.sp) / 20), 0, 'lowpass');
      G.shake = 0.25;
    }
    v.sp *= -0.2;
    v.vx *= -0.25;
    v.vz *= -0.25;
  } else {
    v.x = nx;
    v.z = nz;
  }
  const q = waveAt(v.x, v.z),
    plane = Math.min(1, Math.abs(v.sp) / K.max),
    wl = SEA + 0.88 + q[0] * (K.len > 10 ? 0.6 : 1);
  v.y += (wl - K.draft + plane * 0.25 - v.y) * Math.min(1, dt * 6);
  const sl = q[1] * hx + q[2] * hz,
    sd = q[1] * Math.cos(v.yaw) - q[2] * Math.sin(v.yaw),
    sm = K.len > 10 ? 0.35 : 1;
  v.pitch += (-plane * 0.13 * dir - sl * 0.8 * sm - v.pitch) * Math.min(1, dt * 4);
  v.roll += (-s * 0.18 * plane + sd * 0.8 * sm - v.roll) * Math.min(1, dt * 4);
  v.g.rotation.set(v.pitch, v.yaw, v.roll);
  v.g.position.set(v.x, v.y, v.z);
  if (Math.abs(v.sp) > 5) {
    const k = plane;
    for (const sd2 of [-1, 1])
      if (Math.random() < dt * 40 * k) {
        const bx2 = v.x + hx * K.len * 0.32 + Math.cos(v.yaw) * sd2 * (K.len > 10 ? 2 : 0.9),
          bz2 = v.z + hz * K.len * 0.32 - Math.sin(v.yaw) * sd2 * (K.len > 10 ? 2 : 0.9);
        FXP.emit('nrm', {
          x: bx2,
          y: SEA + 0.95,
          z: bz2,
          vx: Math.cos(v.yaw) * sd2 * rr(1.5, 3.5) + v.vx * 0.3,
          vz: -Math.sin(v.yaw) * sd2 * rr(1.5, 3.5) + v.vz * 0.3,
          vy: rr(1.5, 3.5) * k,
          g: 12,
          life: 1,
          s0: 0.14,
          s1: 0.06,
          c0: [0.92, 0.96, 1],
          a0: 0.85,
          a1: 0.4,
          wat: 1,
        });
      }
    if (Math.random() < dt * 5 * k)
      FXP.ring(
        v.x - hx * K.len * 0.5,
        SEA + 0.9,
        v.z - hz * K.len * 0.5,
        0.4,
        2.4 * (K.len > 10 ? 2 : 1),
        1.6,
        0.35,
      );
  }
};
const _vehNear12 = vehNear;
vehNear = function () {
  const b = _vehNear12();
  if (b) return b;
  let best = null,
    bd = 1e9;
  for (const v of VEHS) {
    if (v === DRV.v || !v.K.boat) continue;
    const d = Math.hypot(v.x - P.x, v.z - P.z);
    if (d < v.K.len * 0.6 + 2.5 && d < bd && Math.abs(v.y - P.y) < 4) {
      bd = d;
      best = v;
    }
  }
  return best;
};
function boatEnter(v) {
  DRV.v = v;
  v.on = true;
  DRV.heldVis = heldG.visible;
  heldG.visible = false;
  P.yaw = v.yaw + Math.PI;
  P.pitch = -0.2;
  vehUI();
  toast('🚤 Joystick = acelerar, ré e virar. Correr = turbo');
}
/* ---------- 5) MAR ABERTO: longe da terra, num barco ---------- */
function deepAt(x, z) {
  return heightAt(Math.floor(x), Math.floor(z)) < SEA - 5;
}
function openFrac(x, z) {
  let n = 0,
    c = 0;
  for (const R of [40, 80, 130, 190])
    for (let k = 0; k < 16; k++) {
      const b = (k / 16) * 6.283;
      c++;
      if (heightAt(Math.floor(x + Math.cos(b) * R), Math.floor(z + Math.sin(b) * R)) < SEA) n++;
    }
  return n / c;
}
function goOpenSea(kind) {
  if (G.dim) {
    modMsg('Saia do Nether primeiro');
    return;
  }
  let spot = null,
    best = [0, 0, 0];
  for (let r = 500; r <= 12000 && !spot; r += 200)
    for (let a = 0; a < 24 && !spot; a++) {
      const an = (a / 24) * 6.283 + r * 0.001,
        x = P.x + Math.cos(an) * r,
        z = P.z + Math.sin(an) * r;
      if (heightAt(Math.floor(x), Math.floor(z)) > SEA - 6) continue;
      const f = openFrac(x, z);
      if (f > best[0]) best = [f, x, z];
      if (f >= 0.97) spot = [x, z];
    }
  if (!spot && best[0] >= 0.85) spot = [best[1], best[2]];
  if (!spot) {
    modMsg('Não achei mar aberto perto daqui');
    return;
  }
  if (DRV.v) vehExit();
  P.x = spot[0];
  P.z = spot[1];
  P.y = SEA + 2;
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  const v = vehNew(kind || 'lancha', mkBoat(kind || 'lancha'), spot[0], SEA + 0.5, spot[1], P.yaw, { gy: 0 });
  boatEnter(v);
  shipT = 6;
  modMsg('🌊 Você está em mar aberto! Só água em volta. Navios passam de vez em quando.');
}
/* ---------- 6) NAVIOS E BARCOS PASSANDO (só no meio do mar) ---------- */
const SHIPS = [];
let shipT = 20,
  openT = 0,
  openV = 0;
function shipWat(x, z) {
  return heightAt(Math.floor(x), Math.floor(z)) < SEA - 2;
}
function mkShip(kind) {
  const g = new THREE.Group();
  let L, W;
  if (kind === 'cargo') {
    L = 70;
    W = 11;
    const h = new THREE.Mesh(hullGeo(W, L, 7, 0.18), BM(0x16191d));
    g.add(h);
    bx3(g, W + 0.25, 2.2, L * 0.96, 0x7a1a14, 0, 1.1, 0);
    bx3(g, W - 0.6, 0.3, L - 10, 0x3a3e42, 0, 7.1, -1);
    const C = [0xb8322a, 0x1d5fa8, 0x2a8a3a, 0xd8a020, 0x7a7a7a, 0xd86a20, 0x3a3aa0];
    for (let r = 0; r < 11; r++)
      for (let c = -2; c <= 2; c++)
        for (let l = 0; l < 2 + ((r * 3 + c) % 3); l++)
          bx3(
            g,
            2.1,
            2.4,
            5.6,
            C[(r * 5 + c * 3 + l) % C.length],
            c * 2.15,
            8.45 + l * 2.45,
            L / 2 - 14 - r * 4.6,
          );
    bx3(g, W - 1, 9, 7, 0xf2f2f0, 0, 11.5, -L / 2 + 6);
    bx3(g, W - 0.9, 0.8, 7.1, 0x1a2430, 0, 14.5, -L / 2 + 6);
    bx3(g, W + 3, 0.4, 2.5, 0xf2f2f0, 0, 15.7, -L / 2 + 7.5);
    const fn = bx3(g, 2.4, 5, 2.4, 0xc81e1e, 0, 18, -L / 2 + 3.5);
    bx3(g, 2.45, 1.2, 2.45, 0x111111, 0, 20.3, -L / 2 + 3.5);
  } else if (kind === 'cruise') {
    L = 82;
    W = 13;
    const h = new THREE.Mesh(hullGeo(W, L, 8, 0.2), BM(0xf6f6f4));
    g.add(h);
    bx3(g, W + 0.25, 2.2, L * 0.94, 0x1d3a6a, 0, 1.1, 0);
    for (let d = 0; d < 5; d++) {
      const w = W - 1.2 - d * 0.9,
        l = L * (0.8 - d * 0.08);
      bx3(g, w, 2.4, l, 0xf8f8f6, 0, 9.2 + d * 2.5, -2 - d * 1.5);
      bx3(g, w + 0.05, 0.7, l - 1, 0x1c3d6e, 0, 9.4 + d * 2.5, -2 - d * 1.5);
    }
    bx3(g, 3, 5, 5, 0xe8e8e6, 0, 23, -L / 2 + 16);
    bx3(g, 3.05, 1.4, 5.05, 0xc8202a, 0, 25, -L / 2 + 16);
    bx3(g, W - 1, 0.2, L * 0.5, 0x2a8ad8, 0, 8.15, 8);
  } else {
    L = 12;
    W = 3.6;
    const h = new THREE.Mesh(hullGeo(W, L, 1.6, 0.3), BM(0x1d5fa8));
    g.add(h);
    bx3(g, W + 0.1, 0.3, L * 0.9, 0xf2f2f0, 0, 1.4, 0);
    bx3(g, 2.6, 2, 3.2, 0xf6f6f4, 0, 2.6, -1.5);
    bx3(g, 2.65, 0.6, 3, 0x1a2430, 0, 3, -1.5);
    const ms = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 6), BM(0x444444));
    ms.position.set(0, 4.5, 2);
    g.add(ms);
    bx3(g, 4, 0.08, 0.08, 0x444444, 0, 6, 2);
  }
  MXsafe(() => bakeMerge(g), 'navio-malha');
  SC.add(g);
  return { g, L, W, kind };
}
function shipTick(dt) {
  const lim = +(CFG.dShips == null ? 1 : CFG.dShips),
    limB = +(CFG.dBoats == null ? 1 : CFG.dBoats);
  shipT -= dt;
  if (shipT <= 0 && !G.dim && G.run) {
    shipT = rr(25, 60);
    const nS = SHIPS.filter((s) => s.kind !== 'fish').length,
      nB = SHIPS.length - nS;
    const want = nS < lim ? (Math.random() < 0.5 ? 'cargo' : 'cruise') : nB < limB ? 'fish' : null;
    openT -= 25;
    if (openT <= 0) {
      openT = 1;
      openV = shipWat(P.x, P.z) ? openFrac(P.x, P.z) : 0;
    }
    if (want && openV >= 0.8) {
      for (let tr = 0; tr < 24; tr++) {
        const a = rr(0, 6.28),
          R = want === 'fish' ? rr(120, 180) : rr(220, 300),
          x = P.x + Math.cos(a) * R,
          z = P.z + Math.sin(a) * R;
        if (!shipWat(x, z)) continue;
        const tx = P.x + rr(-90, 90),
          tz = P.z + rr(-90, 90),
          yaw = Math.atan2(tx - x, tz - z);
        let ok = true;
        for (let k = 1; k <= 6 && ok; k++)
          if (!shipWat(x + Math.sin(yaw) * k * 60, z + Math.cos(yaw) * k * 60)) ok = false;
        if (!ok) continue;
        const S = Object.assign(mkShip(want), {
          x,
          z,
          yaw,
          sp: want === 'cargo' ? 6 : want === 'cruise' ? 7 : 4.5,
          t: 0,
          hornT: rr(5, 20),
        });
        SHIPS.push(S);
        break;
      }
    }
  }
  for (let i = SHIPS.length - 1; i >= 0; i--) {
    const S = SHIPS[i];
    S.t += dt;
    const ax = S.x + Math.sin(S.yaw) * (S.L * 0.5 + 30),
      az = S.z + Math.cos(S.yaw) * (S.L * 0.5 + 30);
    if (!shipWat(ax, az)) S.yaw += dt * 0.12;
    S.x += Math.sin(S.yaw) * S.sp * dt;
    S.z += Math.cos(S.yaw) * S.sp * dt;
    const q = waveAt(S.x, S.z),
      k = S.L > 20 ? 0.25 : 0.8;
    S.g.position.set(S.x, SEA + 0.88 - (S.L > 20 ? 2.2 : 0.5) + q[0] * k, S.z);
    S.g.rotation.set(-q[2] * 0.15 * k, S.yaw, q[1] * 0.15 * k, 'YXZ');
    const d = Math.hypot(S.x - P.x, S.z - P.z);
    S.g.visible = d < 380;
    if (d < 200 && Math.random() < dt * 4) {
      const sx = S.x - Math.sin(S.yaw) * S.L * 0.5,
        sz = S.z - Math.cos(S.yaw) * S.L * 0.5;
      FXP.ring(sx, SEA + 0.9, sz, 1, S.W * 0.9, 3, 0.35);
    }
    S.hornT -= dt;
    if (S.hornT <= 0 && d < 170 && AC) {
      S.hornT = rr(40, 90);
      const v = Math.max(0, 1 - d / 170);
      if (S.kind !== 'fish') {
        tone(70, 2.6, 'sawtooth', 0.25 * v, 0, 68);
        tone(105, 2.6, 'sawtooth', 0.18 * v, 0, 103);
      } else tone(330, 0.9, 'square', 0.06 * v, 0, 320);
    }
    if (d > 480 || (S.t > 400 && d > 250)) {
      SC.remove(S.g);
      S.g.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      SHIPS.splice(i, 1);
    }
  }
}

/* ---------- 7) QUANTIDADES: carros, motos, pessoas, barcos, navios, aviões, helicópteros, pássaros, bichos ---------- */
const _mkCar12 = mkCar;
mkCar = function (cls) {
  const mp = (CFG.dMoto == null ? 16 : +CFG.dMoto) / 100;
  if (Math.random() < mp) return mkMoto();
  const q = Math.random();
  if (q < 0.07 && cls !== 'rico') return mkBus();
  if (q < 0.14) return mkTruck();
  if (q < 0.2) return mkPolice();
  return _mkCar8(cls);
};
function qtyUI() {
  const row = document.querySelector('#sMod .row'),
    pn = $('tPl') && $('tPl').parentNode;
  if (!row || !pn) {
    setTimeout(() => MXsafe(qtyUI, 'qtd-ui'), 600);
    return;
  }
  if ($('tQt')) return;
  const tb = document.createElement('button');
  tb.className = 'btn mini';
  tb.dataset.tab = 'tQt';
  tb.textContent = 'Quantidades';
  row.appendChild(tb);
  const tab = document.createElement('div');
  tab.className = 'tab';
  tab.id = 'tQt';
  const S = [
    ['dCars', '🚗 Carros nas ruas', 0, 30, 8],
    ['dMoto', '🏍 Motos no trânsito (%)', 0, 100, 16],
    ['cap', '🚶 Pessoas na cidade', 0, 40, null],
    ['dPlanes', '✈ Aviões no céu', 0, 3, 1],
    ['dHelis', '🚁 Helicópteros no céu', 0, 3, 1],
    ['dShips', '🚢 Navios no mar aberto', 0, 4, 1],
    ['dBoats', '⛵ Barcos de pesca no mar', 0, 4, 1],
    ['dBirds', '🐦 Bandos de pássaros', 0, 8, 4],
    ['dWild', '🦁 Animais selvagens (máx.)', 0, 40, 22],
  ];
  tab.innerHTML =
    '<div style="font-size:12px;opacity:.85;margin:4px 0">Escolha quanto de cada coisa pode aparecer. 0 = nenhum.</div>' +
    S.map(
      (s) =>
        `<label class="f">${s[1]} <span><input type="range" id="q_${s[0]}" min="${s[2]}" max="${s[3]}" step="1"> <b id="q_${s[0]}V"></b></span></label>`,
    ).join('') +
    '<div style="font-size:12px;opacity:.85;margin:8px 0 4px">Barcos</div><div class="grid2"><button class="btn" data-vh="lancha">🚤 Lancha</button><button class="btn" data-vh="jetski">🛥 Jet ski</button><button class="btn" data-vh="iate">🛳 Iate</button><button class="btn" id="qSea">🌊 Ir para o mar aberto num barco</button></div>';
  pn.appendChild(tab);
  for (const s of S) {
    const e = $('q_' + s[0]),
      lb = $('q_' + s[0] + 'V'),
      get = () => (s[0] === 'cap' ? CITY.cap : CFG[s[0]] == null ? s[4] : +CFG[s[0]]);
    e.value = get();
    lb.textContent = get();
    e.oninput = () => {
      const v = +e.value;
      if (s[0] === 'cap') {
        CITY.cap = v;
        const c = $('cCap');
        if (c) {
          c.value = v;
          $('cCapV').textContent = v;
        }
      } else {
        CFG[s[0]] = v;
        saveCfg();
      }
      lb.textContent = v;
    };
  }
  tab.querySelectorAll('[data-vh]').forEach(
    (b) =>
      (b.onclick = () => {
        audioInit();
        SND.click();
        MXsafe(() => {
          if (vehSpawn(b.dataset.vh)) modMsg(b.textContent + ' na água! Chegue perto e toque em 🚗 Entrar');
        }, 'barco');
      }),
  );
  $('qSea').onclick = () => {
    audioInit();
    SND.click();
    MXsafe(() => goOpenSea('lancha'), 'mar');
  };
  const tabs = [...document.querySelectorAll('#sMod [data-tab]')];
  tabs.forEach(
    (bt) =>
      (bt.onclick = () => {
        tabs.forEach((x) => x.classList.toggle('sel', x === bt));
        document
          .querySelectorAll('#sMod .tab')
          .forEach((t) => t.classList.toggle('on', t.id === bt.dataset.tab));
        SND.click();
      }),
  );
}
setTimeout(() => MXsafe(qtyUI, 'qtd-ui'), 900);
/* aviões e helicópteros respeitam as quantidades escolhidas */
const _newAir12 = newAir;
newAir = function () {
  const mP = +(CFG.dPlanes == null ? 1 : CFG.dPlanes),
    mH = +(CFG.dHelis == null ? 1 : CFG.dHelis);
  if (mP + mH <= 0) return;
  const nP = AIR2.filter((a) => a.kind !== 'heli').length,
    nH = AIR2.length - nP;
  if (nP >= mP && nH >= mH) return;
  const n0 = AIR2.length;
  _newAir12();
  for (let i = AIR2.length - 1; i >= n0; i--) {
    const A = AIR2[i],
      isH = A.kind === 'heli';
    if ((isH && nH >= mH) || (!isH && nP >= mP)) {
      SC.remove(A.g);
      if (A.tr) A.tr.forEach((t) => SC.remove(t.l));
      if (A.sl) {
        SC.remove(A.sl.g);
        SC.remove(A.sl.sp);
      }
      if (A.snd && A.snd.stop)
        try {
          A.snd.stop();
        } catch (e) {}
      AIR2.splice(i, 1);
    }
  }
};

LIVE.push([
  (dt) => {
    lampBasicTick();
    seaAnim(dt);
    shipTick(dt);
  },
  'mar-e-luz',
]);

/* matrizes 4x4 (coluna-maior, igual ao THREE.Matrix4.elements) para reproduzir a pilha de transformações do braço do Minecraft */
const MCM = {
  I: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul: (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
    return o;
  },
  T: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  S: (x, y, z) => [x, 0, 0, 0, 0, y == null ? x : y, 0, 0, 0, 0, z == null ? x : z, 0, 0, 0, 0, 1],
  RX: (d) => {
    const a = (d * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  },
  RY: (d) => {
    const a = (d * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a);
    return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
  },
  RZ: (d) => {
    const a = (d * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a);
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  },
  ap: (m, v) => [
    m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12],
    m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13],
    m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14],
  ],
};
/* braço vazio (ItemInHandRenderer.renderPlayerArm) — sw = progresso do golpe 0..1, eq = abaixar ao trocar item */
function mcArmMatrix(sw, eq, bx, by) {
  const f = 1,
    M = MCM;
  let m = M.I();
  const f1 = Math.sqrt(sw),
    f2 = -0.3 * Math.sin(f1 * Math.PI),
    f3 = 0.4 * Math.sin(f1 * Math.PI * 2),
    f4 = -0.4 * Math.sin(sw * Math.PI);
  const st = [
    M.T(f * (f2 + 0.64000005) + (bx || 0), f3 - 0.6 + eq * -0.6 + (by || 0), f4 - 0.71999997),
    M.RY(f * 45),
    M.RY(f * Math.sin(f1 * Math.PI) * 70),
    M.RZ(f * Math.sin(sw * sw * Math.PI) * -20),
    M.T(f * -1, 3.6, 3.5),
    M.RZ(f * 120),
    M.RX(200),
    M.RY(f * -135),
    M.T(f * 5.6, 0, 0),
    /* ModelPart do braço direito: pivô (-5,2,0)/16 */ M.T(-5 / 16, 2 / 16, 0),
  ];
  for (const s of st) m = M.mul(m, s);
  return m;
}
/* item na mão (applyItemArmTransform + applyItemArmAttackTransform) */
function mcItemMatrix(sw, eq, bx, by) {
  const f = 1,
    M = MCM;
  let m = M.I();
  const r = Math.sqrt(sw);
  const st = [
    M.T(
      f * -0.4 * Math.sin(r * Math.PI) + (bx || 0),
      0.2 * Math.sin(r * Math.PI * 2) + (by || 0),
      -0.2 * Math.sin(sw * Math.PI),
    ),
    M.T(f * 0.56, -0.52 + eq * -0.6, -0.72),
    M.RY(f * (45 + Math.sin(sw * sw * Math.PI) * -20)),
    M.RZ(f * Math.sin(r * Math.PI) * -20),
    M.RX(Math.sin(r * Math.PI) * -80),
    M.RY(f * -45),
  ];
  for (const s of st) m = M.mul(m, s);
  return m;
}
/* transformações de exibição em 1ª pessoa (mão direita) dos modelos do Minecraft */
function mcDisplay(kind) {
  const M = MCM;
  if (kind === 'block') return M.mul(M.RY(45), M.S(0.4));
  /* item plano e ferramenta (handheld): rotação [0,-90,25], translação [1.13,3.2,1.13]/16, escala .68 */
  let m = M.T(1.13 / 16, 3.2 / 16, 1.13 / 16);
  m = M.mul(m, M.RY(-90));
  m = M.mul(m, M.RZ(25));
  return M.mul(m, M.S(0.68));
}
