'use strict';
/* ===== CIDADE VIVA 2: pedestres com IA (calçadas, faixa de pedestre, semáforo, portas), moradores dentro das casas,
   fazendeiro, carros que só andam na rua e respeitam semáforo e pedestre, dá pra atacar as pessoas ===== */
const CITY = {
  npc: [],
  car: [],
  acc: 0,
  alarm: 0,
  mat: null,
  res: new Map(),
  tl: new Map(),
  doorT: new Map(),
  cap: 18,
  freezeCars: 0,
  freezeNpc: 0,
  farm: null,
};
function cityMat() {
  return CITY.mat || (CITY.mat = new THREE.MeshBasicMaterial({ vertexColors: true }));
}
function cbox(w, h, d, col, x, y, z, par, mat) {
  const m = new THREE.Mesh(gbox(w, h, d, col), mat || cityMat());
  m.position.set(x, y, z);
  par.add(m);
  m.layers.enable(2);
  return m;
}
const SKINS = [0xf1c9a5, 0xe0ac69, 0xc68642, 0x8d5524, 0x5a3a22, 0xffdbac],
  SHIRTS = [
    0x2a5db0, 0xc0392b, 0x27ae60, 0xf1c40f, 0x8e44ad, 0xecf0f1, 0x34495e, 0xe67e22, 0x16a085, 0xd35400,
    0xe84393, 0x6c5ce7,
  ],
  PANTS = [0x1f2a44, 0x2c2c2c, 0x5d4037, 0x3b5998, 0x7f8c8d, 0x2d3436],
  HAIR = [0x1a120c, 0x3a2412, 0x7a5230, 0xd6b46a, 0x0c0c0c, 0x8a3a1a],
  SHOES = [0x111111, 0x3a2a1a, 0xeeeeee, 0x6a1a1a, 0x1a2a4a];
const pk = (a) => a[ri(a.length)];
/* ---------- modelo de pessoa: quadril, coxa/canela com joelho, braço/antebraço com cotovelo, mãos, rosto com olhos, sobrancelha, nariz e boca ---------- */
function mkPerson(job, dist, opt) {
  opt = opt || {};
  const g = new THREE.Group(),
    mat = new THREE.MeshBasicMaterial({ vertexColors: true }),
    fem = opt.fem != null ? opt.fem : Math.random() < 0.5,
    rich = dist === 'rico' && !job,
    sk = pk(SKINS),
    sh =
      job === 'builder'
        ? 0xff7a1a
        : job === 'sweeper'
          ? 0x1e8f4e
          : job === 'farmer'
            ? 0x3a6ab0
            : job === 'office'
              ? pk([0xf2f2f2, 0xdfe6f0, 0x2a3a5a])
              : rich
                ? pk([0x15151f, 0xf2f2f2, 0x22324e, 0x5a1020])
                : pk(SHIRTS),
    pa =
      job === 'farmer' ? 0x2a4a7a : rich || job === 'office' ? pk([0x111111, 0x2a2a2a, 0x22283a]) : pk(PANTS),
    ha = pk(HAIR),
    shoe = pk(SHOES),
    dress = fem && !job && Math.random() < 0.35,
    C = (w, h, d, c, x, y, z, p) => cbox(w, h, d, c, x, y, z, p, mat);
  const root = new THREE.Group();
  g.add(root); /* root gira para deitar/cair */
  const hip = new THREE.Group();
  hip.position.y = 0.9;
  root.add(hip);
  const leg = (sd) => {
    const th = new THREE.Group();
    th.position.set(sd * 0.1, 0, 0);
    hip.add(th);
    C(0.17, 0.44, 0.19, dress ? sk : pa, 0, -0.22, 0, th);
    const kn = new THREE.Group();
    kn.position.y = -0.44;
    th.add(kn);
    C(0.15, 0.4, 0.17, dress ? sk : pa, 0, -0.2, 0, kn);
    C(0.16, 0.08, 0.27, shoe, 0, -0.42, 0.04, kn);
    return { th, kn };
  };
  const L = [leg(-1), leg(1)];
  C(0.36, 0.16, 0.21, dress ? sh : pa, 0, 0.02, 0, hip); /* quadril */
  if (dress) C(0.44, 0.34, 0.3, sh, 0, -0.18, 0, hip); /* saia */
  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hip.add(torso);
  C(0.4, 0.5, 0.22, sh, 0, 0.27, 0, torso);
  C(fem ? 0.34 : 0.42, 0.12, 0.23, sh, 0, 0.48, 0, torso);
  if (fem) C(0.3, 0.1, 0.08, sh, 0, 0.36, 0.12, torso);
  if (job === 'builder') {
    C(0.42, 0.36, 0.24, 0xffd21f, 0, 0.3, 0, torso);
    C(0.43, 0.04, 0.25, 0xd0d0d0, 0, 0.22, 0, torso);
  }
  if (job === 'office') {
    C(0.06, 0.3, 0.02, pk([0x8a1a1a, 0x1a2a6a, 0x222222]), 0, 0.33, 0.115, torso);
  }
  if (job === 'farmer') {
    C(0.1, 0.5, 0.02, 0x2a4a7a, -0.12, 0.3, 0.115, torso);
    C(0.1, 0.5, 0.02, 0x2a4a7a, 0.12, 0.3, 0.115, torso);
  }
  C(0.13, 0.08, 0.13, sk, 0, 0.58, 0, torso); /* pescoço */
  const head = new THREE.Group();
  head.position.y = 0.62;
  torso.add(head);
  C(0.3, 0.32, 0.29, sk, 0, 0.16, 0, head);
  C(0.06, 0.04, 0.015, 0xffffff, -0.07, 0.18, 0.148, head);
  C(0.06, 0.04, 0.015, 0xffffff, 0.07, 0.18, 0.148, head);
  C(0.028, 0.034, 0.015, 0x2a1a10, -0.065, 0.18, 0.155, head);
  C(0.028, 0.034, 0.015, 0x2a1a10, 0.075, 0.18, 0.155, head);
  C(0.07, 0.016, 0.012, ha, -0.07, 0.225, 0.15, head);
  C(0.07, 0.016, 0.012, ha, 0.07, 0.225, 0.15, head);
  C(0.04, 0.06, 0.04, ((sk & 0xfefefe) >> 1) | 0x101010, 0, 0.12, 0.16, head);
  C(0.09, 0.018, 0.012, 0x8a3a3a, 0, 0.065, 0.148, head);
  C(0.04, 0.08, 0.05, sk, -0.16, 0.16, 0, head);
  C(0.04, 0.08, 0.05, sk, 0.16, 0.16, 0, head);
  C(0.32, 0.08, 0.31, ha, 0, 0.33, -0.005, head);
  C(0.32, 0.2, 0.06, ha, 0, 0.24, -0.13, head);
  if (fem) {
    C(0.34, 0.36, 0.08, ha, 0, 0.12, -0.15, head);
    C(0.06, 0.3, 0.2, ha, -0.16, 0.12, -0.04, head);
    C(0.06, 0.3, 0.2, ha, 0.16, 0.12, -0.04, head);
  } else if (Math.random() < 0.3) C(0.24, 0.05, 0.02, ha, 0, 0.04, 0.15, head); /* bigode */
  if (job === 'builder') {
    C(0.36, 0.12, 0.36, 0xffd21f, 0, 0.36, 0, head);
    C(0.4, 0.02, 0.42, 0xffd21f, 0, 0.31, 0.02, head);
  }
  if (job === 'sweeper') {
    C(0.34, 0.08, 0.34, 0x1e8f4e, 0, 0.35, 0.01, head);
    C(0.3, 0.02, 0.14, 0x1e8f4e, 0, 0.32, 0.2, head);
  }
  if (job === 'farmer') {
    C(0.5, 0.03, 0.5, 0xd8c070, 0, 0.33, 0, head);
    C(0.3, 0.12, 0.3, 0xd8c070, 0, 0.39, 0, head);
  }
  if (job === 'vendor') {
    C(0.34, 0.1, 0.34, 0xffffff, 0, 0.35, 0, head);
  }
  const arm = (sd) => {
    const sp = new THREE.Group();
    sp.position.set(sd * 0.25, 0.47, 0);
    torso.add(sp);
    C(0.12, 0.28, 0.13, job === 'builder' ? 0xff7a1a : sh, 0, -0.13, 0, sp);
    const el = new THREE.Group();
    el.position.y = -0.28;
    sp.add(el);
    C(0.1, 0.26, 0.11, job === 'office' || rich ? sh : sk, 0, -0.13, 0, el);
    C(0.1, 0.1, 0.1, sk, 0, -0.3, 0, el);
    return { sp, el };
  };
  const A = [arm(-1), arm(1)];
  let tool = null;
  if (job === 'builder') {
    tool = new THREE.Group();
    tool.position.set(0, -0.33, 0.05);
    A[1].el.add(tool);
    C(0.04, 0.32, 0.04, 0x7a4a22, 0, -0.05, 0.1, tool);
    C(0.07, 0.07, 0.16, 0x555a60, 0, 0.1, 0.16, tool);
  }
  if (job === 'sweeper') {
    tool = new THREE.Group();
    tool.position.set(0, -0.33, 0.08);
    A[1].el.add(tool);
    C(0.04, 1.2, 0.04, 0x9a6a32, 0, -0.3, 0.2, tool);
    C(0.34, 0.1, 0.14, 0x3a3a3a, 0, -0.9, 0.2, tool);
  }
  if (job === 'farmer') {
    tool = new THREE.Group();
    tool.position.set(0, -0.33, 0.05);
    A[1].el.add(tool);
    C(0.04, 1.1, 0.04, 0x8a6a3a, 0, -0.2, 0.12, tool);
    C(0.22, 0.04, 0.12, 0x666a70, 0, -0.74, 0.18, tool);
  }
  if (job === 'office') {
    const bc = new THREE.Group();
    bc.position.set(0, -0.36, 0);
    A[0].el.add(bc);
    C(0.08, 0.24, 0.32, 0x3a2414, 0, -0.12, 0, bc);
  }
  let stall = null;
  if (job === 'vendor') {
    stall = new THREE.Group();
    stall.position.set(0, 0, 0.9);
    g.add(stall);
    C(1.4, 0.9, 0.7, 0xd35400, 0, 0.45, 0, stall);
    C(1.5, 0.06, 0.8, 0xffffff, 0, 0.92, 0, stall);
    C(0.05, 1.4, 0.05, 0x888888, 0, 1.6, 0, stall);
    const um = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 0.5, 8),
      new THREE.MeshBasicMaterial({ color: 0xe74c3c }),
    );
    um.position.set(0, 2.35, 0);
    stall.add(um);
    for (let i = 0; i < 4; i++)
      C(0.18, 0.14, 0.18, [0xf1c40f, 0x2ecc71, 0xe74c3c, 0xffffff][i], -0.5 + i * 0.33, 1.0, 0, stall);
  }
  return { g, root, hip, torso, L, A, head, mat, tool, stall, fem };
}

/* ---------- poses ---------- */
function poseP(n, kind, t, sp) {
  const L = n.L,
    A = n.A,
    P = Math.sin;
  n.root.rotation.set(0, 0, 0);
  n.root.position.set(0, 0, 0);
  n.hip.position.y = 0.9;
  n.torso.rotation.set(0, 0, 0);
  n.head.rotation.x = 0;
  const legs = (a, b, k1, k2) => {
      L[0].th.rotation.x = a;
      L[1].th.rotation.x = b;
      L[0].kn.rotation.x = k1;
      L[1].kn.rotation.x = k2;
    },
    arms = (a, b, e1, e2) => {
      A[0].sp.rotation.x = a;
      A[1].sp.rotation.x = b;
      A[0].el.rotation.x = e1;
      A[1].el.rotation.x = e2;
      A[0].sp.rotation.z = 0;
      A[1].sp.rotation.z = 0;
    };
  if (kind === 'walk' || kind === 'run') {
    const r = kind === 'run',
      f = t * (r ? 11 : 7.2),
      s = P(f),
      amp = r ? 0.75 : 0.5;
    legs(
      s * amp,
      -s * amp,
      Math.max(0, -P(f - 0.6)) * (r ? 1.3 : 0.8),
      Math.max(0, P(f - 0.6)) * (r ? 1.3 : 0.8),
    );
    arms(-s * amp * 0.9, s * amp * 0.9, r ? -1.3 : -0.25, r ? -1.3 : -0.25);
    n.hip.position.y = 0.9 + Math.abs(P(f)) * (r ? 0.06 : 0.03);
    n.torso.rotation.x = r ? 0.22 : 0.04;
    return;
  }
  if (kind === 'sit') {
    legs(-1.57, -1.57, 1.57, 1.57);
    n.hip.position.y = 0.52;
    arms(-0.4, -0.4, -0.6, -0.6);
    n.head.rotation.y = P(t * 0.3) * 0.2;
    return;
  }
  if (kind === 'sleep') {
    n.root.rotation.x = -1.5;
    n.root.position.set(0, 0.62, 0);
    legs(0, 0, 0, 0);
    arms(0, 0, 0, 0);
    return;
  }
  if (kind === 'dead') {
    legs(0.2, -0.1, 0.3, 0.1);
    arms(-2.6, -2.2, 0, 0);
    return;
  }
  if (kind === 'cook') {
    legs(0, 0, 0, 0);
    arms(-1.1 + P(t * 3) * 0.15, -1.2, -0.6 + P(t * 6) * 0.3, -0.5);
    n.torso.rotation.x = 0.12;
    return;
  }
  if (kind === 'hammer') {
    legs(0, 0, 0, 0);
    const k = Math.max(0, P(t * 5));
    arms(-0.6, -2.4 + k * 1.6, -0.4, -0.3);
    n.torso.rotation.x = 0.1;
    return;
  }
  if (kind === 'sweep') {
    legs(P(t * 2.4) * 0.1, -P(t * 2.4) * 0.1, 0, 0);
    arms(-0.5, -0.6 + P(t * 2.4) * 0.35, -0.6, -0.4);
    A[1].sp.rotation.z = P(t * 2.4) * 0.3;
    n.torso.rotation.x = 0.15;
    return;
  }
  if (kind === 'hoe') {
    legs(-0.15, 0.1, 0.25, 0.1);
    const k = Math.max(0, P(t * 3));
    arms(-0.9 - k * 0.8, -1 - k * 0.8, -0.4, -0.4);
    n.torso.rotation.x = 0.25 + k * 0.15;
    return;
  }
  if (kind === 'phone') {
    legs(0, 0, 0, 0);
    arms(0, -0.3, 0, -2.5);
    n.head.rotation.y = P(t * 0.4) * 0.2;
    return;
  }
  if (kind === 'wave') {
    legs(0, 0, 0, 0);
    arms(0, -2.8, 0, P(t * 8) * 0.4);
    return;
  }
  if (kind === 'read') {
    legs(0, 0, 0, 0);
    arms(-1, -1, -0.8, -0.8);
    n.head.rotation.x = 0.35;
    return;
  }
  if (kind === 'panic') {
    const f = t * 12,
      s = P(f);
    legs(s * 0.8, -s * 0.8, Math.max(0, -s) * 1.4, Math.max(0, s) * 1.4);
    arms(-2.6 + s * 0.4, -2.6 - s * 0.4, -0.5, -0.5);
    n.torso.rotation.x = 0.25;
    return;
  }
  /* parado: respira, troca o peso, olha em volta */
  const b = P(t * 1.6) * 0.015;
  legs(0, 0, 0, 0);
  arms(0.05 + b, -0.05 - b, -0.1, -0.1);
  n.hip.position.y = 0.9 + b;
  n.head.rotation.y = P(t * 0.45 + (n.seed || 0)) * 0.5;
  n.torso.rotation.z = P(t * 0.3) * 0.03;
}

/* ---------- ruas, calçadas e cruzamentos ---------- */
const CN = [
  [6.5, 6.5],
  [23.5, 6.5],
  [23.5, 23.5],
  [6.5, 23.5],
];
const nodePos = (n) => [n.lx * CITY_L + CN[n.c][0], n.lz * CITY_L + CN[n.c][1]];
const walkable = (x, z) => {
  const X = Math.floor(x),
    Z = Math.floor(z);
  if (!cityRoadCol(X, Z)) return false;
  const b = getB(X, CITY_H + 1, Z),
    c = getB(X, CITY_H + 2, Z);
  return (b === 0 || b === -1 || (b > 0 && !BD[b].solid)) && (c === 0 || c === -1 || (c > 0 && !BD[c].solid));
};
function isRoad(x, z) {
  const X = Math.floor(x),
    Z = Math.floor(z);
  if (!cityRoadCol(X, Z)) return false;
  const gx = cmod(X, CITY_L),
    gz = cmod(Z, CITY_L);
  if (!(gx < 6 || gz < 6)) return false;
  const b = getB(X, CITY_H, Z);
  if (b === -1) return true;
  if (!(b === B.ASPHALT || b === B.ROADLINE || b === B.ZEBRA || b === B.GRAVEL)) return false;
  const a = getB(X, CITY_H + 1, Z);
  return a === 0 || a === -1 || (a > 0 && !BD[a].solid);
}
const nodeOK = (n) => {
  const p = nodePos(n);
  return walkable(p[0], p[1]);
};
function edges(n) {
  const { lx, lz, c } = n,
    E = [];
  const add = (a, b, cc, ax) => E.push({ n: { lx: a, lz: b, c: cc }, ax });
  add(lx, lz, (c + 1) % 4, null);
  add(lx, lz, (c + 3) % 4, null);
  if (c === 0) {
    add(lx - 1, lz, 1, 'z');
    add(lx, lz - 1, 3, 'x');
  }
  if (c === 1) {
    add(lx + 1, lz, 0, 'z');
    add(lx, lz - 1, 2, 'x');
  }
  if (c === 2) {
    add(lx, lz + 1, 1, 'x');
    add(lx + 1, lz, 3, 'z');
  }
  if (c === 3) {
    add(lx, lz + 1, 0, 'x');
    add(lx - 1, lz, 2, 'z');
  }
  return E.filter((e) => nodeOK(e.n));
}
/* semáforo: fase por cruzamento; 'x' = verde para quem anda no eixo x */
const TLP = 14;
function tlState(ix, iz, axis) {
  const ph = (G.time + ih(ix, 401, iz) * TLP * 2) % (TLP * 2);
  const xg = ph < TLP;
  const yel = ph % TLP > TLP - 2.5;
  const g = axis === 'x' ? xg : !xg;
  return g ? (yel ? 'y' : 'g') : 'r';
}

/* ---------- pedestres na rua ---------- */
function pedNew(job, dist, x, z, opt) {
  const p = mkPerson(job, dist, opt);
  const n = Object.assign(p, {
    job,
    x,
    z,
    y: cityY(),
    yaw: 0,
    t: Math.random() * 9,
    seed: Math.random() * 9,
    hp: 10,
    isPed: 1,
    w: 0.6,
    h: 1.85,
    sp: job ? 0 : 1.15 + Math.random() * 0.45,
    state: 'walk',
    wait: 0,
    hurt: 0,
    flee: 0,
    dead: 0,
    pose: 'idle',
  });
  p.g.position.set(x, n.y, z);
  SC.add(p.g);
  CITY.npc.push(n);
  return n;
}
function spawnStreet() {
  const a = Math.random() * 6.283,
    r = 18 + Math.random() * 22,
    x = P.x + Math.cos(a) * r,
    z = P.z + Math.sin(a) * r,
    lx = Math.floor(x / CITY_L),
    lz = Math.floor(z / CITY_L);
  const node = { lx, lz, c: ri(4) };
  if (!nodeOK(node)) return;
  const E = edges(node).filter((e) => !e.ax);
  if (!E.length) return;
  const nx = E[ri(E.length)].n;
  const p0 = nodePos(node),
    p1 = nodePos(nx),
    k = Math.random(),
    px = p0[0] + (p1[0] - p0[0]) * k,
    pz = p0[1] + (p1[1] - p0[1]) * k;
  if (!walkable(px, pz)) return;
  for (const o of CITY.npc) if (Math.hypot(o.x - px, o.z - pz) < 2) return;
  const dist = cityDistAt(px, pz),
    r2 = Math.random(),
    job = r2 < 0.12 ? 'sweeper' : r2 < 0.2 ? 'vendor' : r2 < 0.3 ? 'builder' : r2 < 0.45 ? 'office' : null;
  const n = pedNew(job, dist, px, pz);
  n.from = node;
  n.to = nx;
  n.edgeAx = null;
  if (job === 'vendor' || job === 'builder') {
    n.state = 'work';
    const gx = cmod(px, CITY_L),
      gz = cmod(pz, CITY_L);
    n.yaw = Math.abs(p1[1] - p0[1]) < 0.1 ? (gz < 12 ? 0 : Math.PI) : gx < 12 ? Math.PI / 2 : -Math.PI / 2;
  }
}
function carNear(x, z, ax, r) {
  for (const c of CITY.car) {
    if (c.axis !== ax && !c.turn) continue;
    const d = Math.hypot(c.x - x, c.z - z);
    if (d < r) {
      const fx = c.axis === 'x' ? c.dir : 0,
        fz = c.axis === 'z' ? c.dir : 0;
      if ((x - c.x) * fx + (z - c.z) * fz > -2 || d < 4) return true;
    }
  }
  return false;
}
function stepToward(n, tx, tz, sp, dt) {
  const dx = tx - n.x,
    dz = tz - n.z,
    d = Math.hypot(dx, dz);
  if (d < 0.05) return true;
  const s = Math.min(d, sp * dt),
    nx = n.x + (dx / d) * s,
    nz = n.z + (dz / d) * s;
  n.yaw = Math.atan2(dx, dz);
  if (n.free !== 1 && !walkable(nx, nz) && !pedDoorAt(nx, nz, n)) {
    n.blocked = (n.blocked || 0) + dt;
    return false;
  }
  n.blocked = 0;
  n.x = nx;
  n.z = nz;
  return d - s < 0.05;
}
function pedDoorAt(x, z, n) {
  const X = Math.floor(x),
    Z = Math.floor(z),
    y = Math.round(n.y);
  const b = getB(X, y, Z);
  if (b === B.DOOR || b === B.DOOR_OPEN) {
    if (b === B.DOOR) setDoor(X, y, Z, true);
    CITY.doorT.set(X + ',' + y + ',' + Z, 3);
    return true;
  }
  return false;
}
function streetTick(n, dt) {
  if (n.state === 'work') {
    n.pose =
      n.job === 'builder'
        ? 'hammer'
        : n.job === 'vendor'
          ? Math.sin(n.t * 0.4) > 0.6
            ? 'wave'
            : 'idle'
          : 'idle';
    if (n.job === 'builder' && Math.sin(n.t * 5) > 0.97 && !n.hit) {
      n.hit = 1;
      const d = Math.hypot(n.x - P.x, n.z - P.z);
      if (d < 14 && AC) burst(0.05, 2800, 1.4, 0.25 * (1 - d / 14), 0, 'bandpass');
    } else if (Math.sin(n.t * 5) < 0.5) n.hit = 0;
    return;
  }
  if (n.state === 'path') {
    const w = n.path[0];
    if (!w) {
      n.state = n.after || 'gone';
      return;
    }
    const sp = n.flee > 0 ? 3.8 : n.sp || 1.2;
    n.pose = n.flee > 0 ? 'panic' : 'walk';
    if (w.door) {
      pedDoorAt(w.x, w.z, n);
    }
    if (stepToward(n, w.x, w.z, sp, dt) || n.blocked > 2) {
      n.path.shift();
      n.blocked = 0;
    }
    return;
  }
  if (n.state === 'wait') {
    n.pose = 'idle';
    n.head.rotation.y = Math.sin(n.t * 2) * 0.8;
    const p = nodePos(n.from),
      q = nodePos(n.to),
      mx = (p[0] + q[0]) / 2,
      mz = (p[1] + q[1]) / 2,
      ix = Math.floor(mx / CITY_L),
      iz = Math.floor(mz / CITY_L);
    const ok = tlState(ix, iz, n.edgeAx) === 'r' && !carNear(mx, mz, n.edgeAx, 14);
    n.wait += dt;
    if (ok || n.wait > 25 || n.flee > 0) {
      n.state = 'walk';
      n.wait = 0;
      n.crossing = 1;
    }
    return;
  }
  /* andando entre esquinas */
  const q = nodePos(n.to),
    sp = n.flee > 0 ? 3.8 : n.crossing ? n.sp * 1.25 : n.sp;
  n.pose = n.flee > 0 ? 'panic' : n.job === 'sweeper' ? 'sweep' : 'walk';
  if (n.job === 'sweeper' && n.flee <= 0) {
    if (stepToward(n, q[0], q[1], 0.45, dt)) pickNext(n);
    return;
  }
  if (stepToward(n, q[0], q[1], sp, dt)) pickNext(n);
  else if (n.blocked > 1.2) {
    const t = n.from;
    n.from = n.to;
    n.to = t;
    n.blocked = 0;
  }
  /* entra num prédio/casa pelo caminho até a porta */
  if (!n.crossing && !n.job && n.flee <= 0 && Math.random() < dt * 0.05) {
    const dd = doorNear(n);
    if (dd) {
      n.state = 'path';
      n.path = dd;
      n.after = 'gone';
    }
  }
}
function pickNext(n) {
  n.crossing = 0;
  const E = edges(n.to).filter((e) => !(e.n.lx === n.from.lx && e.n.lz === n.from.lz && e.n.c === n.from.c));
  const pool = E.length ? E : edges(n.to);
  if (!pool.length) {
    n.state = 'gone';
    return;
  }
  let e = pool[ri(pool.length)];
  const cr = pool.filter((x) => x.ax);
  if (cr.length && Math.random() < 0.35) e = cr[ri(cr.length)];
  n.from = n.to;
  n.to = e.n;
  n.edgeAx = e.ax;
  if (e.ax) {
    n.state = 'wait';
    n.wait = 0;
  }
}
/* portas acessíveis da calçada: casa (porta em gz=11), prédio (entrada gz=9), mansão (portão gz=8 e porta gz=12) */
function doorNear(n) {
  const lx = Math.floor(n.x / CITY_L),
    lz = Math.floor(n.z / CITY_L),
    gx = cmod(n.x, CITY_L),
    gz = cmod(n.z, CITY_L);
  if (Math.abs(gz - 6.5) > 0.3 || gx < 13 || gx > 16) return null;
  const lot = cityLot(lx, lz);
  if (!lot) return null;
  const X = lx * CITY_L,
    Z = lz * CITY_L,
    x = X + 14.5;
  if (lot.type === 'house')
    return [
      { x, z: Z + 8.5 },
      { x, z: Z + 10.5 },
      { x, z: Z + 11.5, door: 1 },
      { x, z: Z + 12.6 },
    ];
  if (lot.type === 'tower' || lot.type === 'luxtower')
    return [
      { x, z: Z + 8.5 },
      { x, z: Z + 10.2 },
    ];
  if (lot.type === 'mansion')
    return [
      { x, z: Z + 9.5 },
      { x, z: Z + 11.5 },
      { x, z: Z + 12.5, door: 1 },
      { x, z: Z + 13.6 },
    ];
  return null;
}

/* ---------- moradores dentro de casa ---------- */
const HSPOT = {
  house: {
    hub: [14.5, 13.5],
    door: [
      [14.5, 12.5],
      [14.5, 11.5, 1],
      [14.5, 10.5],
      [14.5, 8.5],
      [14.5, 6.5],
    ],
    spots: {
      cook: {
        p: [
          [15.5, 12.5],
          [17.5, 12.5],
          [17.5, 13.5],
        ],
        yaw: Math.PI / 2,
        pose: 'cook',
      },
      tv: { p: [[14.5, 13.5]], seat: [13.5, 13.5, -Math.PI / 2], pose: 'sit' },
      eat: { p: [[15.5, 13.5]], seat: [16.5, 13.5, 0], pose: 'sit' },
      read: {
        p: [
          [14.5, 15.5],
          [12.5, 15.5],
        ],
        yaw: -Math.PI / 2,
        pose: 'read',
      },
      dress: {
        p: [
          [14.5, 15.5],
          [13.5, 15.5],
          [13.5, 16.5, 1],
          [13.5, 17.5],
          [14.5, 18.5],
        ],
        yaw: Math.PI / 2,
        pose: 'idle',
      },
      sleep: {
        p: [
          [14.5, 15.5],
          [13.5, 15.5],
          [13.5, 16.5, 1],
          [13.5, 17.5],
          [13.5, 18.5],
        ],
        bed: [12.0, 18.5, Math.PI / 2],
        pose: 'sleep',
      },
      phone: { p: [[15.5, 14.5]], yaw: Math.PI, pose: 'phone' },
    },
  },
  mansion: {
    hub: [14.5, 13.5],
    door: [
      [14.5, 12.5, 1],
      [14.5, 11.5],
      [14.5, 9.5],
      [14.5, 6.5],
    ],
    spots: {
      cook: {
        p: [
          [15.5, 14.5],
          [17.5, 15.5],
        ],
        yaw: 0,
        pose: 'cook',
      },
      tv: { p: [[14.5, 14.5]], seat: [13.5, 14.5, -Math.PI / 2], pose: 'sit' },
      eat: { p: [[15.5, 13.5]], seat: [16.5, 13.5, Math.PI / 2], pose: 'sit' },
      phone: { p: [[14.5, 15.5]], yaw: Math.PI, pose: 'phone' },
      sleep: { p: [[14.5, 15.5]], seat: [13.5, 15.5, -Math.PI / 2], pose: 'sit' },
    },
  },
};
function resTick(n, dt) {
  const H = HSPOT[n.home.type],
    ox = n.home.ox,
    oz = n.home.oz;
  if (n.state === 'path') {
    const w = n.path[0];
    if (!w) {
      n.state = n.after;
      return;
    }
    n.pose = 'walk';
    if (w.door) pedDoorAt(w.x, w.z, n);
    n.free = 1;
    if (stepToward(n, w.x, w.z, 1.1, dt)) {
      n.path.shift();
    }
    n.free = 0;
    return;
  }
  if (n.state === 'act') {
    n.actT -= dt;
    n.pose = n.act.pose;
    if (n.act.seat || n.act.bed) {
      const s = n.act.seat || n.act.bed;
      n.x = ox + s[0];
      n.z = oz + s[1];
      n.yaw = s[2];
    } else n.yaw = n.act.yaw;
    if (n.actT <= 0) {
      n.state = 'path';
      n.path = n.act.p
        .slice()
        .reverse()
        .map((p) => ({ x: ox + p[0], z: oz + p[1], door: p[2] }));
      n.path.push({ x: ox + H.hub[0], z: oz + H.hub[1] });
      n.after = 'idle';
    }
    return;
  }
  /* escolhe a próxima atividade */
  n.pose = 'idle';
  n.idleT = (n.idleT || 0) - dt;
  if (n.idleT > 0) return;
  n.idleT = rr(1, 3);
  const night = daylight() < 0.35;
  if (Math.random() < (night ? 0.02 : 0.12) && n.home.type === 'house') {
    n.state = 'path';
    n.path = H.door.map((p) => ({ x: ox + p[0], z: oz + p[1], door: p[2] }));
    n.after = 'leave';
    return;
  }
  const keys = Object.keys(H.spots).filter((k) => (night ? k === 'sleep' || k === 'tv' : k !== 'sleep')),
    k = night && H.spots.sleep && Math.random() < 0.8 ? 'sleep' : keys[ri(keys.length)],
    a = H.spots[k];
  n.act = a;
  n.actT = k === 'sleep' ? rr(30, 60) : rr(8, 22);
  n.state = 'path';
  n.path = a.p.map((p) => ({ x: ox + p[0], z: oz + p[1], door: p[2] }));
  n.after = 'act';
  if (a.seat || a.bed) {
    const s = a.seat || a.bed;
    n.path.push({ x: ox + s[0] - (s[0] > a.p[a.p.length - 1][0] ? 0.0 : 0), z: oz + s[1] });
  }
}
function resSpawn(lot, lx, lz) {
  const key = lx + ',' + lz;
  if (CITY.res.has(key)) return;
  const T = lot.type === 'mansion' ? 'mansion' : 'house',
    H = HSPOT[T],
    ox = lx * CITY_L,
    oz = lz * CITY_L,
    list = [];
  const n0 = T === 'mansion' ? 2 : 1 + ri(2);
  for (let i = 0; i < n0; i++) {
    const n = pedNew(null, lot.d, ox + H.hub[0] + rr(-0.3, 0.3), oz + H.hub[1] + rr(-0.3, 0.3), {
      fem: i === 1 ? true : undefined,
    });
    n.res = 1;
    n.home = { type: T, ox, oz, key };
    n.state = 'idle';
    n.idleT = rr(0, 3);
    list.push(n);
  }
  CITY.res.set(key, list);
}
/* ---------- fazendeiro ---------- */
function farmY(n) {
  const f = n.farm,
    u = n.x - f.cx,
    v = n.z - f.cz;
  if (u >= 5 && u <= 14 && v >= -15 && v <= -7) n.y = f.hb + 1;
  else {
    const s = surfaceY(Math.floor(n.x), Math.floor(n.z));
    if (s > 0) {
      const b = getB(Math.floor(n.x), s, Math.floor(n.z));
      n.y = b === B.WHEAT ? s : s + 1;
    }
  }
}
function farmTick(n, dt) {
  const f = n.farm,
    ox = f.cx,
    oz = f.cz,
    night = daylight() < 0.35;
  if (n.state === 'path') {
    const w = n.path[0];
    if (!w) {
      n.state = n.after;
      return;
    }
    n.pose = 'walk';
    if (w.door) pedDoorAt(w.x, w.z, n);
    n.free = 1;
    if (stepToward(n, w.x, w.z, 1.2, dt)) n.path.shift();
    n.free = 0;
    farmY(n);
    return;
  }
  if (n.state === 'work') {
    n.pose = 'hoe';
    n.actT -= dt;
    if (n.actT <= 0) n.state = 'field';
    return;
  }
  if (n.state === 'sleep') {
    n.pose = 'sleep';
    n.x = ox + 12.5;
    n.z = oz - 12.1;
    n.yaw = 0;
    if (!night) {
      n.state = 'path';
      n.path = [
        { x: ox + 11.5, z: oz - 12.5 },
        { x: ox + 11.5, z: oz - 9.5 },
        { x: ox + 9.5, z: oz - 9.5 },
        { x: ox + 9.5, z: oz - 7.5, door: 1 },
        { x: ox + 9.5, z: oz - 6.5 },
      ];
      n.after = 'field';
    }
    return;
  }
  if (night && n.state !== 'inside') {
    n.state = 'path';
    n.path = [
      { x: ox + 9.5, z: oz - 6.5 },
      { x: ox + 9.5, z: oz - 7.5, door: 1 },
      { x: ox + 9.5, z: oz - 9.5 },
      { x: ox + 11.5, z: oz - 9.5 },
      { x: ox + 11.5, z: oz - 12.5 },
    ];
    n.after = 'sleep';
    return;
  }
  /* escolhe um canteiro de trigo */
  const u = 2 + ri(15),
    v = -4 + ri(9),
    uu = cmod(u, 5) === 2 ? u + 1 : u;
  n.state = 'path';
  n.path = [{ x: ox + uu + 0.5, z: oz + v + 0.5 }];
  n.after = 'work';
  n.actT = rr(5, 10);
}

/* ---------- carros: só no asfalto, faixa certa, semáforo, faixa de pedestre, curva suave ---------- */
const CARS = {
  pobre: ['velho', 'fusca', 'picape_velha', 'velho'],
  medio: ['sedan', 'hatch', 'suv', 'taxi', 'picape', 'sedan'],
  rico: ['esportivo', 'suv_luxo', 'sedan_luxo', 'esportivo'],
};
const laneOf = (cell, dir, ax) => cell * CITY_L + (ax === 'z' ? (dir > 0 ? 1.5 : 4.5) : dir > 0 ? 4.5 : 1.5);
function mkCar(cls) {
  const g = new THREE.Group(),
    type = pick(CARS[cls] || CARS.medio),
    lux = cls === 'rico',
    old = cls === 'pobre';
  const PAL = lux
    ? [0x0a0a0c, 0xf4f4f6, 0x8a0d12, 0x1b2a4a, 0xc9a227, 0x2b2b2e]
    : old
      ? [0x7a6a4a, 0x5a6e7a, 0x8a4a2a, 0x6a7a4a, 0xa89a7a, 0x4a5a8a]
      : [0xc0392b, 0x2c3e50, 0xecf0f1, 0x7f8c8d, 0x1a1a1a, 0x2980b9, 0x27ae60, 0xd0d3d4];
  let col = type === 'taxi' ? 0xf4c20d : pick(PAL);
  const gl = lux ? 0x0d1218 : 0x1d2a36,
    ch = lux ? 0xe8ecef : old ? 0x7a7a72 : 0xc5c8cc,
    rim = lux ? 0xd8dde2 : old ? 0x5a5550 : 0x9aa0a6;
  const D = {
    velho: [1.8, 4.2, 0.62, 0.55, 2.0, 0],
    fusca: [1.6, 3.9, 0.6, 0.62, 1.9, 0],
    picape_velha: [1.85, 4.9, 0.66, 0.56, 1.5, 1],
    sedan: [1.9, 4.5, 0.6, 0.52, 2.2, 0],
    hatch: [1.85, 3.9, 0.62, 0.55, 2.2, 0],
    suv: [2, 4.7, 0.78, 0.62, 2.5, 0],
    taxi: [1.9, 4.5, 0.6, 0.52, 2.2, 0],
    picape: [2, 5.2, 0.72, 0.58, 1.7, 1],
    esportivo: [2.05, 4.5, 0.48, 0.4, 1.7, 0],
    suv_luxo: [2.1, 5, 0.82, 0.66, 2.6, 0],
    sedan_luxo: [2, 5.2, 0.6, 0.52, 2.5, 0],
  }[type];
  const [W, len, bh, cabH, cabL, bed] = D,
    base = type === 'esportivo' ? 0.24 : old ? 0.36 : 0.3;
  /* carroceria em camadas para ficar arredondada */
  cbox(W, bh * 0.65, len, col, 0, base + bh * 0.33, 0, g);
  cbox(W * 0.97, bh * 0.35, len * 0.96, col, 0, base + bh * 0.82, 0, g);
  cbox(W * 0.9, 0.05, len * 0.9, col, 0, base + bh + 0.02, 0, g);
  /* capô e porta-malas inclinados */
  const hood = cbox(W * 0.92, 0.06, len * 0.3, col, 0, base + bh + 0.02, len * 0.32, g);
  hood.rotation.x = type === 'esportivo' ? 0.08 : 0.04;
  const cz = bed ? 0.55 : type === 'esportivo' ? -0.2 : type === 'hatch' || type === 'fusca' ? -0.35 : -0.1;
  /* cabine: para-brisa e vidro traseiro inclinados, colunas e teto */
  const ws = cbox(W * 0.84, cabH * 1.15, 0.06, gl, 0, base + bh + cabH * 0.5, cz + cabL / 2 + 0.12, g);
  ws.rotation.x = -0.55;
  const rw = cbox(W * 0.84, cabH * 1.1, 0.06, gl, 0, base + bh + cabH * 0.5, cz - cabL / 2 - 0.08, g);
  rw.rotation.x = type === 'hatch' || type === 'fusca' ? 0.25 : 0.5;
  cbox(W * 0.84, cabH, cabL, gl, 0, base + bh + cabH / 2, cz, g);
  cbox(W * 0.86, 0.06, cabL * 0.92, col, 0, base + bh + cabH + 0.03, cz, g);
  if (type === 'fusca') {
    cbox(W * 0.7, 0.12, cabL * 0.7, col, 0, base + bh + cabH + 0.1, cz, g);
    cbox(W * 0.8, 0.2, len * 0.25, col, 0, base + bh + 0.05, len * 0.35, g);
  }
  [-1, 1].forEach((sd) => {
    cbox(0.05, cabH, 0.07, col, sd * W * 0.425, base + bh + cabH / 2, cz + cabL / 2 - 0.05, g);
    cbox(0.05, cabH, 0.07, col, sd * W * 0.425, base + bh + cabH / 2, cz, g);
    cbox(0.05, cabH, 0.07, col, sd * W * 0.425, base + bh + cabH / 2, cz - cabL / 2 + 0.05, g);
    cbox(
      0.1,
      0.07,
      0.16,
      lux ? ch : col,
      sd * (W / 2 + 0.05),
      base + bh + 0.08,
      cz + cabL / 2 - 0.1,
      g,
    ); /* retrovisor */
    cbox(0.02, bh * 0.6, 0.02, 0x111111, sd * (W / 2 + 0.003), base + bh * 0.5, cz + 0.1, g);
    /* linha da porta */ cbox(
      0.02,
      0.03,
      0.14,
      ch,
      sd * (W / 2 + 0.01),
      base + bh * 0.75,
      cz + 0.35,
      g,
    ); /* maçaneta */
    if (lux) cbox(0.02, 0.03, len * 0.9, ch, sd * (W / 2 + 0.01), base + bh * 0.45, 0, g); /* friso cromado */
    for (const wz of [len / 2 - 0.8, -len / 2 + 0.8])
      cbox(0.04, 0.32, 0.95, 0x151515, sd * (W / 2 + 0.004), base + 0.05, wz, g); /* caixa de roda */
    if (old && ih(sd * 7, type.length, (len * 10) | 0) < 0.8) {
      cbox(0.02, 0.18, 0.3, 0x6a3a1a, sd * (W / 2 + 0.006), base + bh * 0.35, -len * 0.2, g);
      cbox(0.02, 0.1, 0.22, 0x7a4a22, sd * (W / 2 + 0.006), base + bh * 0.55, len * 0.25, g);
    } /* ferrugem */
  });
  if (old && Math.random() < 0.5)
    cbox(
      0.02,
      bh * 0.75,
      cabL * 0.45,
      pick([0x8a8a7a, 0x6a5a3a, 0xaa9a6a]),
      (Math.random() < 0.5 ? -1 : 1) * (W / 2 + 0.006),
      base + bh * 0.5,
      cz + 0.4,
      g,
    ); /* porta de outra cor */
  if (bed) {
    cbox(W, 0.4, len * 0.36, col, 0, base + bh + 0.2, -len * 0.3, g);
    cbox(W * 0.88, 0.04, len * 0.34, 0x2a2a2a, 0, base + bh + 0.02, -len * 0.3, g);
  }
  if (type === 'taxi') {
    cbox(0.6, 0.18, 0.28, 0xffffff, 0, base + bh + cabH + 0.15, cz, g);
    cbox(0.62, 0.04, 0.3, 0x111111, 0, base + bh + cabH + 0.06, cz, g);
  }
  if (type === 'esportivo') {
    cbox(W * 0.9, 0.05, 0.32, col, 0, base + bh + 0.42, -len / 2 + 0.2, g);
    cbox(0.06, 0.36, 0.06, 0x222222, -0.6, base + bh + 0.2, -len / 2 + 0.2, g);
    cbox(0.06, 0.36, 0.06, 0x222222, 0.6, base + bh + 0.2, -len / 2 + 0.2, g);
  } /* aerofólio */
  /* frente e traseira */
  cbox(W * 1.02, 0.17, 0.14, ch, 0, base + 0.1, len / 2 + 0.02, g);
  cbox(W * 1.02, 0.17, 0.14, ch, 0, base + 0.1, -len / 2 - 0.02, g);
  cbox(W * (lux ? 0.62 : 0.5), bh * 0.32, 0.04, lux ? ch : 0x222222, 0, base + bh * 0.52, len / 2 + 0.01, g);
  if (lux)
    for (let k = 0; k < 4; k++)
      cbox(W * 0.6, 0.012, 0.045, 0x222222, 0, base + bh * 0.4 + k * 0.045, len / 2 + 0.012, g);
  cbox(0.34, 0.12, 0.02, 0xf0f0f0, 0, base + 0.24, -len / 2 - 0.09, g);
  cbox(0.34, 0.12, 0.02, 0xf0f0f0, 0, base + 0.24, len / 2 + 0.09, g); /* placas */
  if (!lux) cbox(0.07, 0.07, 0.2, 0x333333, W * 0.3, base + 0.05, -len / 2 - 0.08, g);
  [-1, 1].forEach((s) => {
    cbox(0.34, 0.12, 0.05, lux ? 0xe6f3ff : 0xfff6d0, s * W * 0.36, base + bh * 0.66, len / 2 + 0.01, g);
    cbox(lux ? 0.5 : 0.3, 0.11, 0.05, 0xc0161b, s * W * 0.34, base + bh * 0.66, -len / 2 - 0.01, g);
  });
  const wheels = [],
    wr = type === 'esportivo' || lux ? 0.38 : old ? 0.33 : 0.36;
  for (const [sx, sz] of [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ]) {
    const w = new THREE.Group();
    w.position.set(sx * (W / 2 - 0.04), wr, sz * (len / 2 - 0.8));
    g.add(w);
    const t = new THREE.Mesh(
      new THREE.CylinderGeometry(wr, wr, 0.26, 18),
      new THREE.MeshBasicMaterial({ color: 0x121212 }),
    );
    t.rotation.z = Math.PI / 2;
    w.add(t);
    const hb = new THREE.Mesh(
      new THREE.CylinderGeometry(wr * (lux ? 0.7 : 0.55), wr * (lux ? 0.7 : 0.55), 0.27, lux ? 6 : 12),
      new THREE.MeshBasicMaterial({ color: rim }),
    );
    hb.rotation.z = Math.PI / 2;
    w.add(hb);
    for (let k = 0; k < (lux ? 5 : 0); k++) {
      const sp = cbox(0.275, 0.04, wr * 1.2, 0x9aa2aa, 0, 0, 0, w);
      sp.rotation.x = (k * Math.PI) / 5;
    }
    cbox(0.27, 0.06, 0.3, 0x2a2a2a, 0, 0, 0, w);
    wheels.push(w);
  }
  const fl = [];
  [-1, 1].forEach((s) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTex(),
        color: lux ? 0xdff0ff : 0xfff1c0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    sp.position.set(s * W * 0.36, base + bh * 0.66, len / 2 + 0.15);
    sp.scale.set(0.9, 0.9, 0.9);
    g.add(sp);
    fl.push(sp);
  });
  return { g, wheels, fl, len, type, max: lux ? (type === 'esportivo' ? 13 : 10) : old ? 5.5 : 8 };
}
function spawnCar() {
  const a = Math.random() * 6.283,
    r = 22 + Math.random() * 24,
    x = P.x + Math.cos(a) * r,
    z = P.z + Math.sin(a) * r;
  const axis = Math.random() < 0.5 ? 'x' : 'z',
    dir = Math.random() < 0.5 ? 1 : -1;
  let nx = x,
    nz = z;
  if (axis === 'z') nx = laneOf(Math.floor(x / CITY_L), dir, 'z');
  else nz = laneOf(Math.floor(z / CITY_L), dir, 'x');
  for (let k = -3; k <= 3; k++) {
    const tx = nx + (axis === 'x' ? k : 0),
      tz = nz + (axis === 'z' ? k : 0);
    if (!isRoad(tx, tz)) return;
  }
  for (const c of CITY.car) if (Math.hypot(c.x - nx, c.z - nz) < 10) return;
  if (Math.hypot(nx - P.x, nz - P.z) < 14) return;
  const c = mkCar(cityDistAt(nx, nz));
  const o = {
    ...c,
    x: nx,
    z: nz,
    axis,
    dir,
    sp: 0,
    max: c.max * (0.8 + Math.random() * 0.4),
    yaw: axis === 'x' ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : dir > 0 ? 0 : Math.PI,
    turnCD: 0,
    honk: 0,
    turn: null,
  };
  SC.add(c.g);
  CITY.car.push(o);
}
function carTick(c, dt) {
  if (c.turn) {
    const T = c.turn;
    T.k = Math.min(1, T.k + (c.sp * dt) / T.len);
    const k = T.k,
      a = 1 - k,
      px = a * a * T.p0[0] + 2 * a * k * T.p1[0] + k * k * T.p2[0],
      pz = a * a * T.p0[1] + 2 * a * k * T.p1[1] + k * k * T.p2[1],
      tx = 2 * a * (T.p1[0] - T.p0[0]) + 2 * k * (T.p2[0] - T.p1[0]),
      tz = 2 * a * (T.p1[1] - T.p0[1]) + 2 * k * (T.p2[1] - T.p1[1]);
    c.x = px;
    c.z = pz;
    c.yaw = Math.atan2(tx, tz);
    c.sp += (Math.min(c.max, 4.5) - c.sp) * Math.min(1, dt * 2);
    if (k >= 1) {
      c.axis = T.ax;
      c.dir = T.dir;
      c.turn = null;
      c.turnCD = 2;
    }
    return;
  }
  const fx = c.axis === 'x' ? c.dir : 0,
    fz = c.axis === 'z' ? c.dir : 0,
    front = c.len / 2;
  let want = CITY.freezeCars ? 0 : c.max;
  /* jogador na frente */
  const px = P.x - c.x,
    pz = P.z - c.z,
    ahead = px * fx + pz * fz,
    lat = Math.abs(px * fz - pz * fx);
  if (ahead > 0 && ahead < 10 && lat < 1.9 && Math.abs(P.y - cityY()) < 2) {
    want = 0;
    c.honk -= dt;
    if (c.honk <= 0 && ahead < 7) {
      c.honk = 2.5;
      if (AC) {
        tone(392, 0.35, 'square', 0.08, 0);
        tone(330, 0.35, 'square', 0.07, 0.02);
      }
    }
  }
  /* pedestres na frente (faixa) */
  for (const n of CITY.npc) {
    if (n.dead || n.res || n.farmer) continue;
    if (!(cmod(n.x, CITY_L) < 6 || cmod(n.z, CITY_L) < 6)) continue;
    const ax = (n.x - c.x) * fx + (n.z - c.z) * fz,
      lt = Math.abs((n.x - c.x) * fz - (n.z - c.z) * fx);
    if (ax > 0 && ax < front + 7 && lt < 1.8) {
      want = Math.min(want, ax < front + 2.5 ? 0 : c.max * 0.3);
    }
  }
  /* outros carros */
  for (const o of CITY.car)
    if (o !== c) {
      const ax = (o.x - c.x) * fx + (o.z - c.z) * fz,
        lt = Math.abs((o.x - c.x) * fz - (o.z - c.z) * fx);
      if (ax > 0 && ax < c.len + 5 && lt < 1.6) want = Math.min(want, ax < c.len + 1.5 ? 0 : o.sp * 0.8);
    }
  /* semáforo: linha de parada antes do cruzamento */
  const pos = c.axis === 'x' ? c.x : c.z,
    g = cmod(pos, CITY_L),
    cell = Math.floor(pos / CITY_L);
  let entry, icell;
  if (c.dir > 0) {
    entry = (cell + 1) * CITY_L - 2;
    icell = cell + 1;
  } else {
    entry = cell * CITY_L + 8;
    icell = cell;
  }
  {
    const dist = c.dir > 0 ? entry - (pos + front) : pos - front - entry;
    const ix = c.axis === 'x' ? icell : Math.floor(c.x / CITY_L),
      iz = c.axis === 'z' ? icell : Math.floor(c.z / CITY_L),
      st = tlState(ix, iz, c.axis);
    if (dist > -0.5 && dist < 14 && (st === 'r' || (st === 'y' && dist > 3))) {
      want = Math.min(want, dist < 1.2 ? 0 : Math.max(0, (dist - 1) * 0.9));
    }
    c.ix = ix;
    c.iz = iz;
  }
  c.sp += (want - c.sp) * Math.min(1, dt * (want < c.sp ? 4.5 : 1.2));
  const nx = c.x + fx * c.sp * dt,
    nz = c.z + fz * c.sp * dt;
  /* curva no cruzamento */
  if (c.turnCD > 0) c.turnCD -= dt;
  if (!c.turn && c.turnCD <= 0 && c.sp > 0.5) {
    const npos = c.axis === 'x' ? nx : nz,
      ic = c.dir > 0 ? Math.floor((pos + 3) / CITY_L) : Math.floor((pos - 3) / CITY_L);
    if (c.decided !== ic) {
      c.decided = ic;
      c.wantTurn = Math.random() < 0.4 ? (Math.random() < 0.5 ? 1 : -1) : 0;
    }
    if (c.wantTurn) {
      const nd = c.wantTurn,
        nax = c.axis === 'x' ? 'z' : 'x',
        laneN = laneOf(ic, nd, nax),
        p0c = laneN - c.dir * 3;
      if ((c.dir > 0 && pos < p0c && npos >= p0c) || (c.dir < 0 && pos > p0c && npos <= p0c)) {
        const cur = c.axis === 'x' ? c.z : c.x;
        const P0 = c.axis === 'x' ? [p0c, cur] : [cur, p0c],
          P1 = c.axis === 'x' ? [laneN, cur] : [cur, laneN],
          P2 = c.axis === 'x' ? [laneN, cur + nd * 3] : [cur + nd * 3, laneN];
        let ok = true;
        for (let k = 0; k <= 8; k += 2) {
          const tx = P2[0] + (nax === 'x' ? nd * k : 0),
            tz = P2[1] + (nax === 'z' ? nd * k : 0);
          if (!isRoad(tx, tz)) {
            ok = false;
            break;
          }
        }
        if (ok) {
          c.turn = { p0: P0, p1: P1, p2: P2, k: 0, len: 4.7, ax: nax, dir: nd };
          c.wantTurn = 0;
          return;
        }
        c.wantTurn = 0;
      }
    }
  }
  if (!isRoad(nx + fx * (front + 0.5), nz + fz * (front + 0.5))) {
    /* fim da rua: retorno */ if (!c.uturn) {
      c.uturn = 1;
      c.dir *= -1;
      if (c.axis === 'z') c.x = laneOf(Math.floor(c.x / CITY_L), c.dir, 'z');
      else c.z = laneOf(Math.floor(c.z / CITY_L), c.dir, 'x');
      c.sp = 0;
    }
    return;
  }
  c.uturn = 0;
  c.x = nx;
  c.z = nz;
  const ty = c.axis === 'x' ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : c.dir > 0 ? 0 : Math.PI;
  let dy = ty - c.yaw;
  while (dy > Math.PI) dy -= 6.283;
  while (dy < -Math.PI) dy += 6.283;
  c.yaw += dy * Math.min(1, dt * 6);
}
/* ---------- semáforos (cabeças com luzes) perto do jogador ---------- */
function tlMesh() {
  const g = new THREE.Group(),
    M = (c) => new THREE.MeshBasicMaterial({ color: c });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), M(0x1a1a1a));
  g.add(box);
  const L = {};
  for (const ax of ['x', 'z'])
    for (const s of [-1, 1]) {
      const lamps = [];
      ['r', 'y', 'g'].forEach((k, i) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), M(0x222222));
        const o = 0.19;
        if (ax === 'x') m.position.set(s * o, 0.12 - i * 0.12, 0);
        else m.position.set(0, 0.12 - i * 0.12, s * o);
        if (ax === 'x') m.rotation.y = Math.PI / 2;
        g.add(m);
        lamps.push(m);
      });
      L[ax + s] = lamps;
    }
  g.userData.L = L;
  return g;
}
function tlTick() {
  const R = 40,
    cx = Math.floor(P.x / CITY_L),
    cz = Math.floor(P.z / CITY_L),
    seen = new Set();
  for (let ix = cx - 2; ix <= cx + 2; ix++)
    for (let iz = cz - 2; iz <= cz + 2; iz++) {
      const k = ix + ',' + iz,
        x = ix * CITY_L + 7.5,
        z = iz * CITY_L + 7.5;
      if (Math.hypot(x - P.x, z - P.z) > R || getB(Math.floor(x), CITY_H + 4, Math.floor(z)) !== B.METAL)
        continue;
      seen.add(k);
      let m = CITY.tl.get(k);
      if (!m) {
        m = tlMesh();
        m.position.set(x, CITY_H + 5.2, z);
        SC.add(m);
        CITY.tl.set(k, m);
      }
      const sx = tlState(ix, iz, 'x'),
        sz = tlState(ix, iz, 'z'),
        col = { r: 0xff2a1a, y: 0xffc21a, g: 0x2aff5a };
      for (const s of [-1, 1]) {
        ['r', 'y', 'g'].forEach((q, i) => {
          m.userData.L['x' + s][i].material.color.setHex(sx === q ? col[q] : 0x222222);
          m.userData.L['z' + s][i].material.color.setHex(sz === q ? col[q] : 0x222222);
        });
      }
    }
  for (const [k, m] of CITY.tl)
    if (!seen.has(k)) {
      SC.remove(m);
      CITY.tl.delete(k);
    }
}

/* ---------- portas ---------- */
function setDoor(x, y, z, open) {
  let y0 = y;
  while (isDoor(getB(x, y0 - 1, z))) y0--;
  let yy = y0;
  const id = open ? B.DOOR_OPEN : B.DOOR;
  while (isDoor(getB(x, yy, z))) {
    if (getB(x, yy, z) !== id) setB(x, yy, z, id);
    yy++;
  }
}
const isDoor = (b) => b === B.DOOR || b === B.DOOR_OPEN;
function toggleDoor(x, y, z) {
  const open = getB(x, y, z) === B.DOOR;
  setDoor(x, y, z, open);
  if (AC) {
    burst(0.08, open ? 1400 : 900, 0.5, 0.18, 0, 'bandpass');
    tone(open ? 180 : 140, 0.08, 'square', 0.05, 0);
  }
}
function doorTick(dt) {
  for (const [k, t] of CITY.doorT) {
    const v = t - dt;
    if (v <= 0) {
      CITY.doorT.delete(k);
      const [x, y, z] = k.split(',').map(Number);
      let busy = false;
      for (const n of CITY.npc) if (Math.floor(n.x) === x && Math.floor(n.z) === z) busy = true;
      if (Math.floor(P.x) === x && Math.floor(P.z) === z) busy = true;
      if (busy) CITY.doorT.set(k, 1);
      else if (getB(x, y, z) === B.DOOR_OPEN) setDoor(x, y, z, false);
    } else CITY.doorT.set(k, v);
  }
}

/* ---------- dano nas pessoas ---------- */
function pedHurt(n, dmg, kx, kz) {
  if (n.dead) return;
  n.hp -= dmg;
  n.hurt = 0.35;
  n.x += kx * 0.5;
  n.z += kz * 0.5;
  n.flee = 8;
  CITY.alarm = Math.max(CITY.alarm, 4);
  if (AC) {
    tone(n.fem ? 620 : 300, 0.18, 'sawtooth', 0.08, 0);
    tone(n.fem ? 520 : 240, 0.25, 'square', 0.05, 0.08);
  }
  for (const o of CITY.npc)
    if (o !== n && Math.hypot(o.x - n.x, o.z - n.z) < 16) {
      o.flee = 7;
    }
  if (n.hp <= 0) {
    n.dead = 1;
    n.deadT = 0;
    SND.hit && SND.hit();
    addXp && addXp(1);
  }
}
function cityRemove(list, i) {
  const o = list[i];
  SC.remove(o.g);
  o.g.traverse((m) => {
    if (m.geometry) m.geometry.dispose();
    if (m.material && m.material !== CITY.mat) m.material.dispose();
  });
  list.splice(i, 1);
}
function cityY() {
  return CITY_H + 1;
}

/* ---------- laço principal ---------- */
function cityTick(dt) {
  CITY.alarm = Math.max(0, CITY.alarm - dt);
  CITY.acc -= dt;
  const inCity = G.dim === 0 && cityK(P.x, P.z) > 0.9,
    day = daylight(),
    night = day < 0.35;
  if (CITY.acc <= 0) {
    CITY.acc = 0.4;
    if (inCity && G.run) {
      const street = CITY.npc.filter((n) => !n.res && !n.farmer).length;
      if (street < (night ? Math.round(CITY.cap * 0.35) : CITY.cap)) spawnStreet();
      if (CITY.car.length < (CFG.dCars == null ? 8 : +CFG.dCars)) spawnCar();
      /* moradores das casas por perto */
      const lx0 = Math.floor(P.x / CITY_L),
        lz0 = Math.floor(P.z / CITY_L);
      for (let a = lx0 - 1; a <= lx0 + 1; a++)
        for (let b = lz0 - 1; b <= lz0 + 1; b++) {
          const lot = cityLot(a, b);
          if (
            lot &&
            (lot.type === 'house' || lot.type === 'mansion') &&
            Math.hypot(a * CITY_L + 14 - P.x, b * CITY_L + 14 - P.z) < 30
          )
            resSpawn(lot, a, b);
        }
    }
    /* fazendeiro */
    if (G.dim === 0 && !CITY.farm) {
      const F =
        farmOf(Math.floor(P.x), Math.floor(P.z)) ||
        (() => {
          const f = farmAt(Math.floor(P.x / FARM_L), Math.floor(P.z / FARM_L));
          return f && Math.hypot(f.cx - P.x, f.cz - P.z) < 45 ? { f } : null;
        })();
      if (F) {
        const f = F.f,
          n = pedNew('farmer', 'medio', f.cx + 9.5, f.cz - 6.5, { fem: false });
        n.farmer = 1;
        n.farm = f;
        n.y = f.hb + 1;
        n.state = 'field';
        CITY.farm = n;
      }
    }
    if (CITY.farm && Math.hypot(CITY.farm.x - P.x, CITY.farm.z - P.z) > 70) {
      const i = CITY.npc.indexOf(CITY.farm);
      if (i >= 0) cityRemove(CITY.npc, i);
      CITY.farm = null;
    }
    for (const [k, l] of CITY.res) {
      const [a, b] = k.split(',').map(Number);
      if (Math.hypot(a * CITY_L + 14 - P.x, b * CITY_L + 14 - P.z) > 48) {
        l.forEach((n) => {
          const i = CITY.npc.indexOf(n);
          if (i >= 0) cityRemove(CITY.npc, i);
        });
        CITY.res.delete(k);
      }
    }
    for (let i = CITY.npc.length - 1; i >= 0; i--) {
      const n = CITY.npc[i];
      if (n.res || n.farmer) continue;
      if (
        n.state === 'gone' ||
        Math.hypot(n.x - P.x, n.z - P.z) > 58 ||
        (!inCity && Math.hypot(n.x - P.x, n.z - P.z) > 30)
      )
        cityRemove(CITY.npc, i);
    }
    for (let i = CITY.car.length - 1; i >= 0; i--)
      if (Math.hypot(CITY.car[i].x - P.x, CITY.car[i].z - P.z) > 66) cityRemove(CITY.car, i);
    MXsafe(tlTick, 'semaforo');
  }
  doorTick(dt);
  if (!CITY.npc.length && !CITY.car.length) return;
  const br = lerp(0.5, 1, day);
  if (CITY.mat) CITY.mat.color.setRGB(br, br, br);
  /* pessoas */
  for (let i = CITY.npc.length - 1; i >= 0; i--) {
    const n = CITY.npc[i];
    n.t += dt;
    if (n.dead) {
      n.deadT += dt;
      n.pose = 'dead';
      const k = Math.min(1, n.deadT / 0.45);
      n.root.rotation.x = -1.5 * k;
      n.root.position.y = 0.15 * k;
      n.mat.transparent = n.deadT > 3;
      n.mat.opacity = Math.max(0, 1 - (n.deadT - 3) / 1.5);
      n.g.position.set(n.x, n.y, n.z);
      if (n.deadT > 4.5) {
        if (n.res && n.home) {
          const l = CITY.res.get(n.home.key);
          if (l) l.splice(l.indexOf(n), 1);
        }
        if (n === CITY.farm) CITY.farm = null;
        cityRemove(CITY.npc, i);
      }
      continue;
    }
    if (CITY.freezeNpc) {
      n.g.position.set(n.x, n.y, n.z);
      continue;
    }
    n.hurt = Math.max(0, n.hurt - dt);
    n.flee = Math.max(0, n.flee - dt);
    /* foge de tiros e de monstros perto */
    if (!n.flee) {
      for (const m of MOBS) {
        if (m.s && m.s.host && Math.hypot(m.x - n.x, m.z - n.z) < 7) {
          n.flee = 5;
          break;
        }
      }
    }
    if (CITY.alarm > 0 && !n.flee && Math.hypot(n.x - P.x, n.z - P.z) < 24) n.flee = 3;
    if (n.res) {
      if (n.state === 'leave') {
        n.res = 0;
        const lx = Math.floor(n.x / CITY_L),
          lz = Math.floor(n.z / CITY_L);
        n.from = { lx, lz, c: 0 };
        n.to = { lx, lz, c: 1 };
        n.state = 'walk';
        const l = CITY.res.get(n.home.key);
        if (l) l.splice(l.indexOf(n), 1);
      } else MXsafe(() => resTick(n, dt), 'morador');
    } else if (n.farmer) MXsafe(() => farmTick(n, dt), 'fazendeiro');
    else {
      if (n.flee > 0 && n.state === 'work') {
        n.state = 'walk';
        if (!n.to) {
          n.state = 'gone';
        }
      }
      MXsafe(() => streetTick(n, dt), 'pedestre');
    }
    poseP(n, n.pose, n.t, n.sp);
    if (n.hurt > 0) {
      n.mat.color.setRGB(1, 0.35, 0.35);
    } else n.mat.color.setRGB(br, br, br);
    n.g.position.set(n.x, n.y, n.z);
    n.g.rotation.y = n.yaw;
    if (n.stall) n.stall.visible = n.state === 'work';
  }
  /* carros */
  for (const c of CITY.car) {
    MXsafe(() => carTick(c, dt), 'carro');
    c.g.position.set(c.x, cityY(), c.z);
    c.g.rotation.y = c.yaw;
    c.wheels.forEach((w) => (w.children[0].rotation.x += (c.sp * dt) / 0.36));
    c.fl.forEach((f) => (f.visible = night));
    const px = P.x - c.x,
      pz = P.z - c.z,
      d = Math.hypot(px, pz),
      fx = Math.sin(c.yaw),
      fz = Math.cos(c.yaw);
    if (c.sp > 2 && d < 2.2 && Math.abs(P.y - cityY()) < 1.5 && G.mode !== 'spectator') {
      P.vx += fx * c.sp * 1.2 + (px / d) * 4;
      P.vz += fz * c.sp * 1.2 + (pz / d) * 4;
      P.vy = Math.max(P.vy, 5);
      hurtPlayer(Math.min(8, c.sp * 0.8), px / d, pz / d);
      c.sp = 0;
    }
    for (const n of CITY.npc)
      if (!n.dead && c.sp > 3 && Math.hypot(n.x - c.x, n.z - c.z) < 1.8) pedHurt(n, c.sp * 2, fx, fz);
  }
}
function goCity() {
  for (let r = 48; r < 6000; r += 48)
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * 6.283,
        x = Math.floor((P.x + Math.cos(a) * r) / CITY_L) * CITY_L + 6,
        z = Math.floor((P.z + Math.sin(a) * r) / CITY_L) * CITY_L + 14;
      if (
        cityK(x, z) > 0.999 &&
        heightAt(x, z) === CITY_H &&
        cityK(x + 30, z) > 0.999 &&
        cityK(x - 30, z) > 0.999
      ) {
        P.x = x + 0.5;
        P.z = z + 0.5;
        P.y = CITY_H + 3;
        P.vx = P.vy = P.vz = 0;
        return true;
      }
    }
  return false;
}
function goFarm() {
  const fx0 = Math.floor(P.x / FARM_L),
    fz0 = Math.floor(P.z / FARM_L);
  for (let r = 1; r < 90; r++)
    for (let a = -r; a <= r; a++)
      for (const [fx, fz] of [
        [fx0 + a, fz0 - r],
        [fx0 + a, fz0 + r],
        [fx0 - r, fz0 + a],
        [fx0 + r, fz0 + a],
      ]) {
        const f = farmAt(fx, fz);
        if (f) {
          P.x = f.cx + 9.5;
          P.z = f.cz - 10.5;
          P.y = f.hb + 1.2;
          P.vx = P.vy = P.vz = 0;
          P.fall = 0;
          CITY.farmTp = 8;
          CITY.farmY = f.hb;
          return true;
        }
      }
  return false;
}
