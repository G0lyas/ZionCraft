'use strict';
/* ================= GATOS E CACHORROS ================= */
const PETC = {
  dog: [
    ['#d8a04a', '#b07428', '#f0d8a0', 'Golden'],
    ['#c8862e', '#9a5a18', '#f2d6a0', 'Caramelo'],
    ['#1e1c1a', '#0a0a0a', '#3a3634', 'Labrador'],
    ['#f2f2ee', '#1a1a1a', '#ffffff', 'Dálmata'],
    ['#8a8e96', '#3a3e46', '#f4f4f4', 'Husky'],
  ],
  cat: [
    ['#e08a3a', '#a85a1a', '#f4d2a8', 'Laranja'],
    ['#1a1a1c', '#050505', '#2a2a2c', 'Preto'],
    ['#f4f2ee', '#d8d4cc', '#ffffff', 'Branco'],
    ['#d8c8b0', '#4a3428', '#f0e6d8', 'Siamês'],
    ['#8a8a8c', '#4a4a4c', '#d8d8d8', 'Cinza'],
  ],
};
function petTex(kind, v) {
  const C = PETC[kind][v % 5];
  return wtx('pet' + kind + v, 128, 64, (x, w, h) => {
    grad(x, w, h, C[0], C[2]);
    fur(x, w, h, 'rgba(0,0,0,0)', C[1], C[2], kind === 'cat' ? 1600 : 1200);
    if (kind === 'dog' && v % 5 === 3) {
      x.fillStyle = '#111';
      for (let i = 0; i < 60; i++) {
        x.beginPath();
        x.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2.5, 0, 7);
        x.fill();
      }
    }
    if (kind === 'cat' && (v % 5 === 0 || v % 5 === 4)) {
      x.strokeStyle = C[1];
      x.lineWidth = 2.2;
      for (let X = 0; X < w; X += 9) {
        x.beginPath();
        x.moveTo(X, 0);
        x.quadraticCurveTo(X + 4, h * 0.3, X - 2, h * 0.6);
        x.stroke();
      }
    }
    if (kind === 'dog' && v % 5 === 4) {
      x.fillStyle = 'rgba(255,255,255,.85)';
      x.fillRect(0, h * 0.55, w, h * 0.45);
    }
  });
}
WILD.dog = (g, legs, o) => {
  const u = g.userData,
    v = (o && o.v) || 0,
    m = wmat(petTex('dog', v)),
    C = PETC.dog[v % 5],
    dk = new THREE.Color(C[1]).getHex(),
    lt = new THREE.Color(C[2]).getHex();
  wE(g, m, 0xffffff, 0.22, 0.24, 0.5, 0, 0.58, 0);
  wE(g, m, 0xffffff, 0.21, 0.22, 0.24, 0, 0.6, 0.32);
  for (const [x, z] of [
    [-0.13, 0.3],
    [0.13, 0.3],
    [-0.13, -0.3],
    [0.13, -0.3],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.5, z, 0.48, 0.065, true, dk);
  const hd = (u.head = wG(g, 0, 0.8, 0.52));
  wE(hd, m, 0xffffff, 0.16, 0.15, 0.17, 0, 0, 0);
  wE(hd, m, lt, 0.09, 0.08, 0.13, 0, -0.05, 0.15);
  wE(hd, wmat(null), 0x1a1212, 0.04, 0.03, 0.03, 0, -0.01, 0.28, 8);
  eyes(hd, 0.05, 0.13, 0.07, 0.025);
  const jw = (u.jaw = wG(hd, 0, -0.09, 0.1));
  wE(jw, wmat(null), 0xd86a7a, 0.05, 0.015, 0.07, 0, 0, 0.05, 8);
  u.ears = [];
  for (const s of [-1, 1]) {
    const e = wG(hd, s * 0.12, 0.08, -0.02);
    const ee = wE(e, m, dk, 0.05, v % 5 === 4 ? 0.1 : 0.11, 0.035, 0, v % 5 === 4 ? 0.07 : -0.06, 0, 8);
    if (v % 5 === 4) ee.rotation.z = s * -0.2;
    u.ears.push(e);
  }
  tailSegs(g, u, m, 0xffffff, 0, 0.7, -0.48, 3, 0.42, 0.04, 0.025, -0.5);
};
WILD.cat = (g, legs, o) => {
  const u = g.userData,
    v = (o && o.v) || 0,
    m = wmat(petTex('cat', v)),
    C = PETC.cat[v % 5],
    dk = new THREE.Color(C[1]).getHex();
  wE(g, m, 0xffffff, 0.15, 0.16, 0.38, 0, 0.4, 0);
  for (const [x, z] of [
    [-0.08, 0.22],
    [0.08, 0.22],
    [-0.08, -0.22],
    [0.08, -0.22],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.33, z, 0.33, 0.045, true, dk);
  const hd = (u.head = wG(g, 0, 0.58, 0.36));
  wE(hd, m, 0xffffff, 0.13, 0.12, 0.12, 0, 0, 0);
  wE(hd, wmat(null), 0xe89a9a, 0.02, 0.015, 0.015, 0, -0.02, 0.12, 6);
  eyes(hd, 0.03, 0.1, 0.055, 0.025, v % 5 === 3 ? 0x3a6ad8 : 0x8ac83a);
  u.ears = [];
  for (const s of [-1, 1]) {
    const e = wG(hd, s * 0.07, 0.1, -0.01);
    wC(e, m, dk, 0.0, 0.045, 0.09, 0, 0.04, 0, 4);
    u.ears.push(e);
  }
  const wm = new THREE.LineBasicMaterial({ color: 0xeeeeee });
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(s * 0.03, -0.03, 0.11),
        new THREE.Vector3(s * 0.17, -0.03 + k * 0.025, 0.1),
      ]);
      hd.add(new THREE.Line(geo, wm));
    }
  tailSegs(g, u, m, 0xffffff, 0, 0.45, -0.36, 5, 0.55, 0.03, 0.02, -0.35);
};
Object.assign(WSPEC, {
  dog: { n: 'Cachorro', hp: 14, w: 0.55, h: 0.85, sp: 4.2, wai: 'pet', xp: 2, snd: 'dog' },
  cat: { n: 'Gato', hp: 8, w: 0.4, h: 0.6, sp: 3.6, wai: 'pet', xp: 2, snd: 'cat' },
});
for (const k of ['dog', 'cat']) {
  SPEC[k] = Object.assign({ kind: 'wild', col: ['#888', '#999', '#777'] }, WSPEC[k], { ai: 'wild' });
  MOBPT[k] = WSPEC[k].n;
}
WS.dog = {
  say() {
    for (let i = 0; i < 1 + ri(3); i++)
      VX({
        d: 0.16,
        f: [520, 400],
        F1: [750, 600],
        F2: [1600, 1300],
        q: 4,
        v: 0.9,
        att: 0.01,
        nz: 0.35,
        nzf: 1200,
        delay: i * 0.22,
      });
  },
  hurt() {
    VX({
      d: 0.5,
      f: [900, 1200, 700],
      F1: [1300, 1600, 1100],
      F2: [2600, 3000, 2400],
      q: 5,
      v: 0.7,
      att: 0.01,
    });
  },
  angry() {
    for (let i = 0; i < 4; i++)
      VX({
        d: 0.14,
        f: [380, 300],
        F1: [600, 500],
        F2: [1300, 1100],
        q: 4,
        v: 1,
        att: 0.01,
        nz: 0.45,
        delay: i * 0.18,
      });
  },
};
WS.cat = {
  say() {
    if (Math.random() < 0.3) {
      const t = AC.currentTime;
      VX({
        d: 1.6,
        f: [26, 27, 26],
        F1: [120, 140, 120],
        q: 3,
        v: 0.5,
        att: 0.2,
        vd: 0.5,
        vr: 24,
        nz: 0.6,
        nzf: 200,
      });
      return;
    }
    VX({
      d: 0.7,
      f: [480, 720, 560],
      F1: [850, 1350, 1000],
      F2: [2400, 2900, 2500],
      q: 5,
      v: 0.6,
      att: 0.03,
      vd: 0.03,
      vr: 6,
    });
  },
  hurt() {
    VX({
      d: 0.45,
      f: [800, 1100, 900],
      F1: [1400, 1800, 1500],
      F2: [3000, 3400, 3000],
      q: 5,
      v: 0.8,
      att: 0.01,
      nz: 0.4,
    });
  },
};
for (const k of ['dog', 'cat']) {
  const sn = WS[WSPEC[k].snd];
  MS[k] = Object.assign(
    {
      say() {},
      hurt() {},
      die() {},
      angry() {
        sn.say && sn.say();
      },
    },
    sn,
  );
}
/* IA dos bichos de estimação: seguem você, brincam no quintal, voltam para casa */
const _MOBAI8 = MOBAI;
MOBAI = function (m, s, dt, dx, dz, dy, dist, dmgM) {
  if (s.wai !== 'pet') return _MOBAI8(m, s, dt, dx, dz, dy, dist, dmgM);
  m.roarT = (m.roarT || rr(5, 14)) - dt;
  let face = m.yaw,
    sp = 0;
  const wander = (k) => {
    if (m.t <= 0) {
      m.t = rr(2, 7);
      m.dir = Math.random() < 0.55 ? rr(0, 6.28) : -1;
    }
    if (m.dir >= 0) {
      face = m.dir;
      sp = s.sp * k;
    }
  };
  if (m.flee > 0 && !m.owner) {
    m.flee -= dt;
    return { face: Math.atan2(-dx, -dz), sp: s.sp * 1.5 };
  }
  const inHome = homeIn(P.x, P.z);
  if (m.owner && (inHome || dist < 30) && !P.dead) {
    if (dist > 26 && m.type === 'dog' && P.onG) {
      m.x = P.x;
      m.z = P.z;
      m.y = P.y + 0.05;
      m.vx = m.vz = 0;
    }
    if (dist > (m.type === 'dog' ? 3.2 : 5) && (m.type === 'dog' || m.follow)) {
      face = Math.atan2(dx, dz);
      sp = s.sp * (dist > 8 ? 1.25 : 0.55);
    } else {
      if (m.type === 'cat' && Math.random() < dt * 0.05) m.follow = !m.follow;
      wander(0.25);
    }
  } else if (m.homeP && !homeIn(m.x, m.z)) {
    face = Math.atan2(HM.x - m.x, HM.z - m.z);
    sp = s.sp * 0.6;
  } else wander(0.3);
  if (m.roarT <= 0 && dist < 24) {
    m.roarT = rr(m.type === 'dog' ? 6 : 9, 20);
    SND.say(m, dist);
  }
  return { face, sp };
};

/* ================= ENTIDADES DA CASA: carrossel, roda-gigante, balanço, escorregador, carros, helicóptero, espreguiçadeiras, brinquedos ================= */
const HO = { on: false, g: null, items: {}, fam: [], t: 0, ball: null };
const hp = (u, w, y) => new THREE.Vector3(HM.x + u + 0.5, y, HM.z + w + 0.5);
function hbx(par, w, h, d, col, x, y, z) {
  return cbox(w, h, d, col, x, y, z, par);
}
function homeBuild() {
  const g = new THREE.Group();
  SC.add(g);
  HO.g = g;
  const I = HO.items;
  /* carrossel */ {
    const c = new THREE.Group();
    c.position.copy(hp(-27, -18, HY + 1));
    g.add(c);
    const M = (col) => new THREE.MeshBasicMaterial({ color: col });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.35, 28), M(0xd83a5a));
    base.position.y = 0.17;
    c.add(base);
    const rot = new THREE.Group();
    c.add(rot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 4, 12), M(0xf2c21a));
    pole.position.y = 2;
    rot.add(pole);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.8, 24), M(0xff4a7a));
    roof.position.y = 4.6;
    rot.add(roof);
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Mesh(
        new THREE.ConeGeometry(4.82, 1.8, 24, 1, true, (i / 12) * 6.283, 6.283 / 24),
        M(0xffffff),
      );
      s.position.y = 4.6;
      rot.add(s);
    }
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.15, 28), M(0xf6e2b0));
    fl.position.y = 0.45;
    rot.add(fl);
    I.horses = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283,
        h = new THREE.Group();
      h.position.set(Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9);
      h.rotation.y = -a;
      rot.add(h);
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), M(0xf2c21a));
      pl.position.y = 2.4;
      h.add(pl);
      const hr = new THREE.Group();
      h.add(hr);
      const col = [0xffffff, 0x8a5a2a, 0x1a1a1a, 0xf2c8a0, 0xd8d8d8, 0x6a3a1a][i];
      hbx(hr, 0.35, 0.4, 1.1, col, 0, 1.4, 0);
      hbx(hr, 0.25, 0.5, 0.3, col, 0, 1.75, 0.55);
      hbx(hr, 0.2, 0.25, 0.4, col, 0, 1.95, 0.75);
      hbx(hr, 0.38, 0.08, 0.5, [0xd8261c, 0x1d5fd8, 0x2a9a3a, 0xf2c21a, 0x9a5cff, 0xff7a1a][i], 0, 1.65, 0);
      for (const [x, z] of [
        [-0.12, 0.4],
        [0.12, 0.4],
        [-0.12, -0.4],
        [0.12, -0.4],
      ])
        hbx(hr, 0.08, 0.5, 0.08, col, x, 1.05, z);
      hr.userData.ph = i;
      I.horses.push(hr);
    }
    I.car = { c, rot };
  }
  /* roda-gigante */ {
    const c = new THREE.Group();
    c.position.copy(hp(-27, 0, HY + 1));
    g.add(c);
    const M = (col) => new THREE.MeshBasicMaterial({ color: col });
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 7.8, 8), M(0xe8e8f0));
        l.position.set(s * 0.8, 3.6, k * 2.1);
        l.rotation.x = k * 0.29;
        c.add(l);
      }
    const wh = new THREE.Group();
    wh.position.y = 7;
    c.add(wh);
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(5, 0.1, 6, 40), M(0x3ab0ff));
      r.rotation.y = Math.PI / 2;
      r.position.x = s * 0.6;
      wh.add(r);
    }
    I.gond = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      for (const s of [-1, 1]) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 5, 0.06), M(0xd8d8e0));
        sp.position.set(s * 0.6, Math.cos(a) * 2.5, Math.sin(a) * 2.5);
        sp.rotation.x = -a;
        wh.add(sp);
      }
      const gd = new THREE.Group();
      c.add(gd);
      const col = [0xff4a6a, 0xffd23f, 0x3ad06a, 0x3a8aff, 0x9a5cff, 0xff8a3a, 0x3ad0d0, 0xff5ac8][i];
      hbx(gd, 1.1, 0.7, 0.9, col, 0, -0.55, 0);
      hbx(gd, 1.2, 0.1, 1, 0xffffff, 0, -0.1, 0);
      hbx(gd, 0.05, 0.5, 0.05, 0xcccccc, 0, 0.15, 0);
      gd.userData.a = a;
      I.gond.push(gd);
    }
    const lt = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283,
        sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: flashTex(),
            color: [0xff4a6a, 0xffd23f, 0x3ad0ff][i % 3],
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
          }),
        );
      sp.position.set(0, Math.cos(a) * 5, Math.sin(a) * 5);
      sp.scale.setScalar(0.7);
      wh.add(sp);
      lt.push(sp);
    }
    I.fw = { c, wh, lt };
  }
  /* balanços */ {
    const c = new THREE.Group();
    c.position.copy(hp(-27, 15, HY + 1));
    g.add(c);
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) {
        const l = hbx(c, 0.1, 2.8, 0.1, 0xe83a3a, s * 2.2, 1.3, k * 0.6);
        l.rotation.x = k * -0.2;
      }
    }
    hbx(c, 4.6, 0.12, 0.12, 0xe83a3a, 0, 2.65, 0);
    I.sw = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.set(s * 1.1, 2.6, 0);
      c.add(p);
      hbx(p, 0.03, 2, 0.03, 0x888888, -0.3, -1, 0);
      hbx(p, 0.03, 2, 0.03, 0x888888, 0.3, -1, 0);
      hbx(p, 0.7, 0.08, 0.35, s < 0 ? 0x3a8aff : 0xffd23f, 0, -2, 0);
      I.sw.push(p);
    }
  }
  /* escorregador */ {
    const c = new THREE.Group();
    c.position.copy(hp(-24, 25, HY + 1));
    g.add(c);
    for (const [x, z] of [
      [-0.6, -1.6],
      [0.6, -1.6],
      [-0.6, -0.4],
      [0.6, -0.4],
    ])
      hbx(c, 0.1, 2.3, 0.1, 0x3ad06a, x, 1.15, z);
    hbx(c, 1.4, 0.12, 1.4, 0xffd23f, 0, 2.3, -1);
    for (let k = 0; k < 6; k++) hbx(c, 1.2, 0.06, 0.08, 0x888888, 0, 0.35 + k * 0.36, -1.75);
    const sl = hbx(c, 1, 0.08, 3.2, 0xff4a6a, 0, 1.2, 0.9);
    sl.rotation.x = 0.72;
    hbx(c, 0.08, 0.3, 3.2, 0xff4a6a, -0.5, 1.35, 0.9).rotation.x = 0.72;
    hbx(c, 0.08, 0.3, 3.2, 0xff4a6a, 0.5, 1.35, 0.9).rotation.x = 0.72;
    I.slide = { c };
  }
  /* carros na garagem: esportivo e SUV de luxo */ {
    const old = CARS.rico.slice();
    CARS.rico.length = 0;
    CARS.rico.push('esportivo');
    const a = _mkCar8('rico');
    CARS.rico.length = 0;
    CARS.rico.push('suv_luxo');
    const b = _mkCar8('rico');
    CARS.rico.length = 0;
    old.forEach((v) => CARS.rico.push(v));
    a.g.position.copy(hp(17, 3, HY + 1));
    b.g.position.copy(hp(21, 3, HY + 1));
    a.g.position.x -= 0.5;
    b.g.position.x -= 0.5;
    g.add(a.g, b.g);
    a.fl.concat(b.fl).forEach((f) => (f.visible = false));
    I.cars = [a, b];
  }
  /* helicóptero no heliponto do telhado */ {
    const h = mkHeli();
    h.position.copy(hp(-3, -1, HY + 11 + 1.35));
    h.rotation.y = 0.6;
    h.traverse((o) => {
      if (o.material && o.material.fog === false) o.material.fog = true;
    });
    g.add(h);
    I.heli = h;
  }
  /* espreguiçadeiras e guarda-sóis na piscina */ for (let i = 0; i < 5; i++) {
    const c = new THREE.Group();
    c.position.copy(hp(-12 + i * 4.5, -17, HY + 1));
    g.add(c);
    hbx(c, 0.8, 0.2, 2, 0xf4f4f4, 0, 0.35, 0);
    const bk = hbx(c, 0.8, 0.12, 0.8, 0xf4f4f4, 0, 0.62, -0.85);
    bk.rotation.x = -0.8;
    hbx(c, 0.82, 0.06, 1.6, i % 2 ? 0x1d8fd8 : 0xffffff, 0, 0.48, 0.1);
    for (const [x, z] of [
      [-0.35, 0.8],
      [0.35, 0.8],
      [-0.35, -0.8],
      [0.35, -0.8],
    ])
      hbx(c, 0.06, 0.3, 0.06, 0xcccccc, x, 0.15, z);
    if (i % 2 === 0) {
      const um = new THREE.Mesh(
        new THREE.ConeGeometry(1.6, 0.6, 12),
        new THREE.MeshBasicMaterial({ color: i % 4 ? 0xff7a3a : 0x1d8fd8 }),
      );
      um.position.set(1.2, 2.4, 0);
      c.add(um);
      hbx(c, 0.06, 2.2, 0.06, 0xdddddd, 1.2, 1.1, 0);
    }
  }
  /* casinha do cachorro, gol e bola do filho, carrinho de brinquedo */
  {
    const c = new THREE.Group();
    c.position.copy(hp(-12, 30, HY + 1));
    g.add(c);
    hbx(c, 1.4, 1, 1.6, 0xb5651d, 0, 0.5, 0);
    const r1 = hbx(c, 1, 0.08, 1.8, 0xc0392b, -0.38, 1.2, 0);
    r1.rotation.z = 0.75;
    const r2 = hbx(c, 1, 0.08, 1.8, 0xc0392b, 0.38, 1.2, 0);
    r2.rotation.z = -0.75;
    hbx(c, 0.6, 0.7, 0.04, 0x2a1a0a, 0, 0.4, 0.81);
  }
  {
    const c = new THREE.Group();
    c.position.copy(hp(-6, 30, HY + 1));
    g.add(c);
    for (const s of [-1, 1]) hbx(c, 0.1, 1.4, 0.1, 0xffffff, s * 1.6, 0.7, 0);
    hbx(c, 3.3, 0.1, 0.1, 0xffffff, 0, 1.4, 0);
    const nm = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const net = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4, 8, 4), nm);
    net.position.set(0, 0.7, 0.4);
    net.rotation.x = -0.3;
    c.add(net);
    I.goal = c;
  }
  {
    const tex = wtx('soccer', 64, 32, (x, w, h) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#111';
      for (let i = 0; i < 10; i++) {
        const cx = (i % 5) * 13 + (i > 4 ? 6 : 0) + 3,
          cy = i > 4 ? 22 : 8;
        x.beginPath();
        for (let a = 0; a < 5; a++) {
          const px = cx + Math.cos(a * 1.257) * 4,
            py = cy + Math.sin(a * 1.257) * 4;
          a ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.fill();
      }
    });
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 12),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    b.position.copy(hp(-6, 22, HY + 1.22));
    g.add(b);
    HO.ball = { o: b, vx: 0, vz: 0, vy: 0 };
  }
  {
    const c = new THREE.Group();
    c.position.copy(hp(-2, 24, HY + 1));
    g.add(c);
    hbx(c, 0.35, 0.18, 0.6, 0xe8261c, 0, 0.16, 0);
    hbx(c, 0.3, 0.14, 0.28, 0x223344, 0, 0.3, -0.04);
    for (const [x, z] of [
      [-0.18, 0.2],
      [0.18, 0.2],
      [-0.18, -0.2],
      [0.18, -0.2],
    ])
      hbx(c, 0.06, 0.12, 0.12, 0x111111, x, 0.07, z);
    I.toy = c;
  }
  /* família */ homeFamily();
}
/* ---------- família: esposa (limpa, cozinha, vê TV, dorme), filho (bola no jardim), filha (brinquedos do parque) ---------- */
const HN = {
  /* pontos de caminhada: [u,w,andar] — todos ligados por linhas retas que não atravessam parede nem móvel */
  lawn: [-6, 20, 0],
  fdo: [0, 13, 0],
  fdoor: [0, 8, 0],
  h1: [-1, 1, 0],
  lo: [-2, 4, 0],
  liv: [-6, 4, 0],
  sofa: [-10, 4, 0],
  ko: [1, 5, 0],
  kit: [4, 5, 0],
  kA: [4, 1, 0],
  stove: [7, 1, 0],
  h2: [-1, -3, 0],
  do: [-2, -4, 0],
  din: [-5, -5, 0],
  go: [1, -2, 0],
  game: [5, -4, 0],
  hB: [-1, -10, 0],
  bk: [-1, -14, 0],
  pool: [-2, -16, 0],
  s0: [0, -3, 0],
  s1: [0, -9, 1],
  a: [0, -10, 1],
  a2: [-1, -10, 1],
  b: [-1, -3, 1],
  c: [-1, 7, 1],
  mbd: [-6, 7, 1],
  mbed: [-11, 6, 1],
  mb: [-7, -4, 1],
  k1: [1, 7, 1],
  kids: [6, 6, 1],
  off: [5, -3, 1],
  b2: [5, -10, 1],
  pkS: [-22, 20, 0],
  pkSw: [-25, 15, 0],
  pkSl: [-23, 22, 0],
  pkW: [-23, 2, 0],
  pkC: [-23, -14, 0],
};
const HE = [
  ['lawn', 'fdo'],
  ['fdo', 'fdoor'],
  ['fdoor', 'h1'],
  ['h1', 'lo'],
  ['lo', 'liv'],
  ['liv', 'sofa'],
  ['h1', 'ko'],
  ['ko', 'kit'],
  ['kit', 'kA'],
  ['kA', 'stove'],
  ['h1', 'h2'],
  ['h2', 'do'],
  ['do', 'din'],
  ['h2', 'go'],
  ['go', 'game'],
  ['h2', 'hB'],
  ['hB', 'bk'],
  ['bk', 'pool'],
  ['h2', 's0'],
  ['s0', 's1'],
  ['s1', 'a'],
  ['a', 'a2'],
  ['a2', 'b'],
  ['b', 'c'],
  ['c', 'mbd'],
  ['mbd', 'mbed'],
  ['b', 'mb'],
  ['c', 'k1'],
  ['k1', 'kids'],
  ['b', 'off'],
  ['a2', 'b2'],
  ['lawn', 'pkS'],
  ['pkS', 'pkSw'],
  ['pkS', 'pkSl'],
  ['pkS', 'pkW'],
  ['pkW', 'pkC'],
];
function hnPos(k) {
  const n = HN[k];
  return hp(n[0], n[1], n[2] ? HY + 7 : HY + 1);
}
function hPath(a, b) {
  const adj = {};
  for (const [x, y] of HE) {
    (adj[x] = adj[x] || []).push(y);
    (adj[y] = adj[y] || []).push(x);
  }
  const prev = { [a]: null },
    q = [a];
  while (q.length) {
    const c = q.shift();
    if (c === b) break;
    for (const n of adj[c] || [])
      if (!(n in prev)) {
        prev[n] = c;
        q.push(n);
      }
  }
  if (!(b in prev)) return [b];
  const p = [];
  for (let c = b; c; c = prev[c]) p.unshift(c);
  return p;
}
function homeFamily() {
  const mk = (fem, scale, name, at) => {
    const p = mkPerson(null, 'rico', { fem });
    const n = Object.assign(p, {
      t: Math.random() * 9,
      seed: Math.random() * 9,
      pos: hnPos(at),
      node: at,
      path: [],
      act: 'idle',
      actT: 0,
      name,
      scale,
      pose: 'idle',
      yaw: 0,
    });
    p.g.scale.setScalar(scale);
    p.g.position.copy(n.pos);
    HO.g.add(p.g);
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 64;
    const x = cv.getContext('2d');
    x.fillStyle = 'rgba(0,0,0,.45)';
    x.fillRect(0, 10, 256, 44);
    x.font = 'bold 30px Arial';
    x.textAlign = 'center';
    x.fillStyle = '#ffe08a';
    x.fillText(name, 128, 42);
    const tg = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }),
    );
    tg.scale.set(1.4 / scale, 0.35 / scale, 1);
    tg.position.y = 2.3;
    p.g.add(tg);
    n.tag = tg;
    return n;
  };
  const wife = mk(true, 1, 'Esposa', 'kit'),
    son = mk(false, 0.62, 'Filho', 'lawn'),
    dau = mk(true, 0.6, 'Filha', 'pkS');
  wife.role = 'wife';
  son.role = 'son';
  dau.role = 'dau';
  const br = new THREE.Group();
  br.position.set(0, -0.33, 0.08);
  wife.A[1].el.add(br);
  cbox(0.04, 1.2, 0.04, 0x9a6a32, 0, -0.3, 0.2, br);
  cbox(0.34, 0.1, 0.14, 0xd8b040, 0, -0.9, 0.2, br);
  br.visible = false;
  wife.broom = br;
  HO.fam = [wife, son, dau];
}
function famGo(n, to) {
  if (n.node === to && !n.path.length) return;
  n.path = hPath(n.node, to).slice(1);
  n.dest = to;
}
function famStep(n, dt, sp) {
  if (!n.path.length) return true;
  const tgt = hnPos(n.path[0]),
    dx = tgt.x - n.pos.x,
    dy = tgt.y - n.pos.y,
    dz = tgt.z - n.pos.z,
    L = Math.hypot(dx, dy, dz);
  if (L < 0.08) {
    n.node = n.path.shift();
    return !n.path.length;
  }
  if (typeof pedDoorAt === 'function')
    MXsafe(
      () => pedDoorAt(n.pos.x + (dx / L) * 0.75, n.pos.z + (dz / L) * 0.75, { y: Math.round(n.pos.y) }),
      'porta-fam',
    );
  const s = Math.min(L, sp * dt) / L;
  n.pos.x += dx * s;
  n.pos.y += dy * s;
  n.pos.z += dz * s;
  n.yaw = Math.atan2(dx, dz);
  n.pose = 'walk';
  return false;
}
function famTick(dt) {
  const night = daylight() < 0.3,
    dP = (n) => Math.hypot(P.x - n.pos.x, P.z - n.pos.z);
  for (const n of HO.fam) {
    n.t += dt;
    n.actT -= dt;
    let fixY = null;
    if (night && n.act !== 'sleep' && n.act !== 'tobed') {
      n.act = 'tobed';
      n.broom && (n.broom.visible = false);
      famGo(n, n.role === 'wife' ? 'mbed' : 'kids');
    }
    if (n.act === 'tobed') {
      if (famStep(n, dt, 1.4)) {
        n.act = 'sleep';
      }
    } else if (n.act === 'sleep') {
      n.pose = 'sleep';
      const b =
        n.role === 'wife'
          ? hp(-14.5, 4, HY + 7.05)
          : n.role === 'son'
            ? hp(10.5, 2, HY + 7.05)
            : hp(10.5, 8, HY + 7.05);
      n.pos.copy(b);
      n.yaw = n.role === 'wife' ? Math.PI / 2 : -Math.PI / 2;
      if (!night) {
        n.act = 'idle';
        n.actT = 0;
      }
    } else if (n.path.length) {
      famStep(n, dt, n.role === 'wife' ? 1.25 : 2);
    } else if (n.role === 'wife') {
      if (n.actT <= 0) {
        const r = Math.random();
        n.broom.visible = false;
        if (r < 0.4) {
          n.act = 'clean';
          n.actT = rr(14, 24);
          famGo(n, pick(['liv', 'kit', 'game', 'din', 'mbed', 'mb', 'kids', 'off', 'h1']));
        } else if (r < 0.6) {
          n.act = 'cook';
          n.actT = rr(15, 25);
          famGo(n, 'stove');
        } else if (r < 0.8) {
          n.act = 'tv';
          n.actT = rr(18, 30);
          famGo(n, 'sofa');
        } else {
          n.act = 'pool';
          n.actT = rr(12, 20);
          famGo(n, 'pool');
        }
      } else if (n.act === 'clean') {
        n.broom.visible = true;
        n.pose = 'sweep';
        n.cl = (n.cl || 0) + dt;
        n.pos.x += Math.sin(n.cl * 0.6) * dt * 0.25;
        n.pos.z += Math.cos(n.cl * 0.45) * dt * 0.25;
        n.yaw += Math.sin(n.cl * 0.8) * dt * 0.4;
      } else if (n.act === 'cook') {
        n.pose = 'cook';
        n.yaw = Math.PI;
      } else if (n.act === 'tv') {
        n.pose = 'sit';
        n.yaw = -Math.PI / 2;
      } else n.pose = 'idle';
    } else if (n.role === 'son') {
      const B = HO.ball;
      if (!B) {
        n.pose = 'idle';
      } else {
        const bx = B.o.position.x,
          bz = B.o.position.z,
          d = Math.hypot(bx - n.pos.x, bz - n.pos.z);
        if (d > 0.55) {
          const s = Math.min(d, 2.6 * dt);
          n.pos.x += ((bx - n.pos.x) / d) * s;
          n.pos.z += ((bz - n.pos.z) / d) * s;
          n.yaw = Math.atan2(bx - n.pos.x, bz - n.pos.z);
          n.pose = 'run';
        } else {
          n.pose = 'idle';
          const gp = HO.items.goal.position,
            tx = gp.x + rr(-1.2, 1.2) - bx,
            tz = gp.z - bz,
            tl = Math.hypot(tx, tz) || 1,
            k = Math.random() < 0.6 ? rr(4, 7) : rr(2, 3);
          B.vx = (tx / tl) * k;
          B.vz = (tz / tl) * k;
          B.vy = Math.random() < 0.3 ? 3 : 0;
          n.kick = 0.3;
          if (AC && dP(n) < 20) tone(160, 0.08, 'sine', 0.12 * (1 - dP(n) / 20), 0, 90);
        }
      }
      if (n.kick > 0) {
        n.kick -= dt;
        n.L[1].th.rotation.x = -1.2 * Math.sin((n.kick / 0.3) * Math.PI);
      }
    } else if (n.role === 'dau') {
      if (n.actT <= 0 || !n.ride) {
        const r = Math.random();
        n.ride = r < 0.35 ? 'car' : r < 0.6 ? 'fw' : r < 0.85 ? 'sw' : 'sl';
        n.actT = rr(15, 26);
        n.rideI = ri(6);
      }
      const I = HO.items;
      let p = null;
      if (n.ride === 'car') {
        const h = I.horses[n.rideI % 6];
        h.updateMatrixWorld(true);
        p = new THREE.Vector3(0, 1.55, 0).applyMatrix4(h.matrixWorld);
        n.yaw = I.car.rot.rotation.y + ((n.rideI % 6) / 6) * 6.283 * -1 + Math.PI;
        n.pose = 'sit';
      } else if (n.ride === 'fw') {
        const gd = I.gond[n.rideI % 8];
        gd.updateMatrixWorld(true);
        p = new THREE.Vector3(0, -0.85, 0).applyMatrix4(gd.matrixWorld);
        n.yaw = Math.PI / 2;
        n.pose = 'sit';
      } else if (n.ride === 'sw') {
        const s = I.sw[0];
        s.updateMatrixWorld(true);
        p = new THREE.Vector3(0, -2.35, 0).applyMatrix4(s.matrixWorld);
        n.yaw = 0;
        n.pose = 'sit';
      } else {
        const c = I.slide.c.position,
          k = (n.t * 0.35) % 1;
        if (k < 0.45) {
          p = new THREE.Vector3(c.x, c.y + (k / 0.45) * 2.3, c.z - 1.75);
          n.pose = 'walk';
          n.yaw = Math.PI;
        } else if (k < 0.55) {
          p = new THREE.Vector3(c.x, c.y + 2.35, c.z - 1);
          n.pose = 'idle';
          n.yaw = 0;
        } else {
          const q = (k - 0.55) / 0.45;
          p = new THREE.Vector3(c.x, c.y + 2.3 - q * 2.2, c.z - 0.4 + q * 2.6);
          n.pose = 'sit';
          n.yaw = 0;
        }
      }
      if (p) {
        n.pos.lerp(p, Math.min(1, dt * 10));
      }
    }
    /* cumprimenta você quando chega perto */
    const d = dP(n);
    if (d < 3.2 && n.act !== 'sleep' && !n.ride && n.role === 'wife') {
      n.yaw = Math.atan2(P.x - n.pos.x, P.z - n.pos.z);
      if (!n.hi) {
        n.hi = 1;
        n.pose = 'wave';
        toast(
          [
            '❤ Oi, amor! Que bom que você chegou!',
            '❤ Amor, o jantar já está quase pronto!',
            '❤ Saudade de você!',
          ][ri(3)],
        );
        if (AC)
          VX({
            d: 0.5,
            f: [260, 330, 280],
            F1: [600, 800, 650],
            F2: [1800, 2200, 1900],
            q: 5,
            v: 0.35,
            att: 0.03,
          });
      }
    } else if (d > 8) n.hi = 0;
    if ((n.role === 'son' || n.role === 'dau') && d < 2.6 && !n.hey) {
      n.hey = 1;
      toast(n.role === 'son' ? '⚽ Pai, joga bola comigo!' : '🎠 Pai, olha eu no brinquedo!');
    } else if (d > 8) n.hey = 0;
    n.g.position.copy(n.pos);
    n.g.rotation.y = n.yaw;
    poseP(n, n.pose, n.t, 1);
    n.tag.visible = d < 14;
    const bv = lerp(0.45, 1, daylight());
    n.mat.color.setRGB(bv, bv, bv);
  }
  /* bola do filho */ const B = HO.ball;
  if (B) {
    B.vy -= 18 * dt;
    B.o.position.x += B.vx * dt;
    B.o.position.z += B.vz * dt;
    B.o.position.y += B.vy * dt;
    const gy = HY + 1.22;
    if (B.o.position.y < gy) {
      B.o.position.y = gy;
      B.vy = Math.abs(B.vy) > 1.5 ? -B.vy * 0.45 : 0;
    }
    const f = Math.pow(0.35, dt);
    B.vx *= f;
    B.vz *= f;
    const sp = Math.hypot(B.vx, B.vz);
    B.o.rotation.x += (B.vz * dt) / 0.22;
    B.o.rotation.z -= (B.vx * dt) / 0.22;
    const lo = hp(-15, 15, 0),
      hi = hp(10, 32, 0);
    if (B.o.position.x < lo.x) {
      B.o.position.x = lo.x;
      B.vx = Math.abs(B.vx);
    }
    if (B.o.position.x > hi.x) {
      B.o.position.x = hi.x;
      B.vx = -Math.abs(B.vx);
    }
    if (B.o.position.z < lo.z) {
      B.o.position.z = lo.z;
      B.vz = Math.abs(B.vz);
    }
    if (B.o.position.z > hi.z) {
      B.o.position.z = hi.z;
      B.vz = -Math.abs(B.vz);
    }
    const pd = Math.hypot(P.x - B.o.position.x, P.z - B.o.position.z);
    if (pd < 0.8 && sp < 6) {
      const k = Math.max(4, Math.hypot(P.vx, P.vz) * 1.6);
      B.vx = ((B.o.position.x - P.x) / (pd || 1)) * k;
      B.vz = ((B.o.position.z - P.z) / (pd || 1)) * k;
      B.vy = 2;
    }
  }
}
function homeAnim(dt) {
  const I = HO.items,
    t = G.time;
  if (I.car) {
    I.car.rot.rotation.y += dt * 0.55;
    I.horses.forEach((h) => (h.position.y = Math.sin(t * 2.2 + h.userData.ph * 1.1) * 0.35));
  }
  if (I.fw) {
    I.fw.wh.rotation.x += dt * 0.12;
    for (const gd of I.gond) {
      const a = gd.userData.a + I.fw.wh.rotation.x;
      gd.position.set(0, 7 + Math.cos(a) * 5, Math.sin(a) * 5);
    }
    const night = daylight() < 0.4;
    I.fw.lt.forEach((l, i) => (l.visible = night && Math.sin(t * 4 + i) > -0.3));
  }
  if (I.sw) {
    I.sw[0].rotation.x = Math.sin(t * 1.9) * 0.55;
    I.sw[1].rotation.x = Math.sin(t * 1.7 + 1) * 0.12;
  }
  if (I.heli) {
    I.heli.userData.rot.rotation.y += dt * 0.6;
  }
}
/* bichos da casa: um cachorro caramelo e um gato laranja que são seus */
let petT = 0;
function homePets() {
  if (MOBS.some((m) => m.homeP)) return;
  if (performance.now() < petT) return;
  petT = performance.now() + 12000;
  const d = spawnMob('dog', HM.x + 2.5, HY + 1.05, HM.z + 16.5, { v: 1 });
  if (d) {
    d.owner = 1;
    d.homeP = 1;
    d.v = 1;
  }
  const c = spawnMob('cat', HM.x - 8.5, HY + 1.05, HM.z + 0.5, { v: 0 });
  if (c) {
    c.owner = 1;
    c.homeP = 1;
  }
}
function homeTick(dt) {
  const d = Math.max(Math.abs(P.x - HM.x), Math.abs(P.z - HM.z));
  if (G.dim) return;
  if (!HO.on && d < 110) {
    HO.on = true;
    MXsafe(homeBuild, 'casa');
  }
  if (HO.on && d > 170) {
    HO.on = false;
    SC.remove(HO.g);
    HO.g = null;
    HO.items = {};
    HO.fam = [];
    HO.ball = null;
  }
  if (!HO.on) return;
  homeAnim(dt);
  MXsafe(() => famTick(dt), 'família');
  if (d < 60) homePets();
}
function goHome() {
  P.x = HM.x + 0.5;
  P.z = HM.z + 31.5;
  P.y = WH - 2;
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  SKTP = 12;
  P.yaw = 0;
  return true;
}
/* gatos e cachorros pelo mundo: vira-latas na cidade, gatos nas fazendas e na cidade */
function petSpawn() {
  if (!G.run || G.dim) return;
  if (MOBN('dog') + MOBN('cat') >= 6) return;
  const a = rr(0, 6.28),
    dd = rr(16, 32),
    x = Math.floor(P.x + Math.cos(a) * dd),
    z = Math.floor(P.z + Math.sin(a) * dd);
  const city = cityK(x, z) > 0.9,
    y = surfaceY(x, z);
  if (y < 0 || getB(x, y + 1, z) !== 0) return;
  const top = getB(x, y, z);
  if (!city && top !== B.GRASS) return;
  if (!city && Math.random() > 0.12) return;
  if (Math.random() < 0.55)
    spawnMob('dog', x + 0.5, y + 1.02, z + 0.5, { v: city ? (Math.random() < 0.6 ? 1 : ri(5)) : ri(5) });
  else spawnMob('cat', x + 0.5, y + 1.02, z + 0.5, { v: ri(5) });
}
/* chega de bicho perigoso nascendo dentro da sua casa */
const _trySpawn8 = trySpawn;
trySpawn = function () {
  if (G.run && !G.dim && Math.max(Math.abs(P.x - HM.x), Math.abs(P.z - HM.z)) < HM.R + 24) return;
  _trySpawn8();
  MXsafe(petSpawn, 'pets');
};
/* acorda e volta para o lugar de brincar */
const _famTick8 = famTick;
famTick = function (dt) {
  for (const n of HO.fam) {
    if (n.act === 'sleep' && daylight() >= 0.3) {
      n.act = 'idle';
      n.actT = 0;
      n.ride = null;
      n.node = n.role === 'wife' ? 'mbed' : 'kids';
      famGo(n, n.role === 'son' ? 'lawn' : n.role === 'dau' ? 'pkS' : 'kit');
    }
  }
  _famTick8(dt);
};
function home8UI() {
  const pl = $('tPl');
  if (pl && !$('bHome')) {
    const b = document.createElement('button');
    b.className = 'btn';
    b.id = 'bHome';
    b.textContent = '🏡 Minha mansão';
    b.onclick = () => {
      audioInit();
      SND.click();
      if (G.dim) {
        modMsg('Saia do Nether primeiro');
        return;
      }
      goHome();
      modMsg('🏡 Bem-vindo à sua mansão! Sua família está te esperando.');
    };
    const g = $('bSkull') && $('bSkull').parentNode;
    if (g) g.insertBefore(b, g.firstChild);
    else pl.insertBefore(b, pl.firstChild);
  }
  const ch = $('cGuns');
  if (ch && !$('cHome')) {
    const b = document.createElement('button');
    b.className = 'btn';
    b.id = 'cHome';
    b.textContent = '🏡 Minha mansão';
    b.onclick = () => {
      goHome();
      modMsg('🏡 Mansão');
    };
    ch.parentNode.insertBefore(b, ch);
  }
  const wg = $('wildGrid');
  if (wg && !$('spDog')) {
    for (const [k, e, id] of [
      ['dog', '🐕', 'spDog'],
      ['cat', '🐈', 'spCat'],
    ]) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = id;
      b.textContent = e + ' ' + WSPEC[k].n;
      b.onclick = () => {
        audioInit();
        const m = spawnMob(k, P.x - Math.sin(P.yaw) * 2.5, P.y + 0.5, P.z - Math.cos(P.yaw) * 2.5, {
          v: ri(5),
        });
        if (m) {
          m.owner = 1;
        }
        SND.pop();
        modMsg(WSPEC[k].n + ' agora é seu! Ele vai te seguir.');
      };
      wg.insertBefore(b, wg.firstChild);
    }
  }
  if (!$('tPl') || !$('wildGrid') || !$('cGuns')) setTimeout(() => MXsafe(home8UI, 'casa-ui'), 400);
}
setTimeout(() => MXsafe(home8UI, 'casa-ui'), 400);

const _bn9 = biomeName;
biomeName = function (x, z) {
  if (G.dim !== 1 && homeIn(Math.floor(x), Math.floor(z))) return 'Mansão do Luiz';
  return _bn9(x, z);
};
