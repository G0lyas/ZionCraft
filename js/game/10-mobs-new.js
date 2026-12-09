'use strict';
/* ================= MOBS NOVOS: modelos, IA, projéteis, geração ================= */
function NEWMOB(type, s, g, legs, arms, T, M) {
  const sx = (c, rows, p) => stampPx(c, rows, p);
  const quadLegs = (mat, w, lh, xs, zs) => {
    for (const x of xs) for (const z of zs) legs.push(tlimb(g, w, lh, w, mat, x, lh, z));
  };
  if (type === 'wolf') {
    const fur = [212, 208, 202],
      dk = [150, 146, 142],
      lh = 0.42;
    const bm = M(
      T('s', 8, 8, fur, 8, (c) => {
        fillR(c, '#b6b2ac', 0, 0, 8, 2);
      }),
    );
    tbox(0.46, 0.46, 0.86, bm, 0, lh + 0.25, 0, g);
    const face = T('f', 8, 8, fur, 7, (c) =>
      sx(
        c,
        ['........', '........', '.k....k.', '.eE..Ee.', '........', '..SSSS..', '..SnnS..', '...nn...'],
        { k: '#8a867f', e: '#e0b030', E: '#1a1a1a', S: '#ece8e2', n: '#222222' },
      ),
    );
    tbox(0.42, 0.4, 0.36, faces6(face, T('hs', 8, 8, fur, 7)), 0, lh + 0.45, 0.56, g);
    tbox(0.22, 0.18, 0.24, M(T('sn', 4, 4, [236, 232, 226], 5)), 0, lh + 0.38, 0.84, g);
    tbox(0.09, 0.07, 0.05, M(T('nz', 2, 2, [20, 20, 20], 0)), 0, lh + 0.45, 0.97, g);
    const ear = M(T('e', 4, 4, dk, 6));
    [-1, 1].forEach((sd) => tbox(0.1, 0.15, 0.06, ear, sd * 0.14, lh + 0.72, 0.5, g));
    const tail = new THREE.Group();
    tail.position.set(0, lh + 0.4, -0.45);
    tail.rotation.x = -0.7;
    g.add(tail);
    tbox(0.1, 0.1, 0.5, M(T('t', 4, 4, dk, 6)), 0, 0, -0.25, tail);
    quadLegs(
      M(T('l', 4, 8, fur, 8, (c) => fillR(c, '#a8a49e', 0, 6, 4, 2))),
      0.14,
      lh,
      [-0.15, 0.15],
      [-0.3, 0.3],
    );
  } else if (type === 'ocelot') {
    const fur = [224, 190, 98],
      lh = 0.28;
    const spots = (c) => {
      for (let i = 0; i < 14; i++)
        fillR(c, '#7a5a1c', Math.floor(Math.random() * 8), Math.floor(Math.random() * 8), 1 + (i % 2), 1);
    };
    tbox(0.28, 0.28, 0.82, M(T('s', 8, 8, fur, 8, spots)), 0, lh + 0.2, 0, g);
    const face = T('f', 8, 8, fur, 7, (c) =>
      sx(
        c,
        ['........', '.t....t.', '.k....k.', '.gG..Gg.', '...nn...', '..mnnm..', '..wmmw..', '........'],
        { t: '#8a5a1a', k: '#d8b060', g: '#7ad050', G: '#101010', n: '#d08080', m: '#f4ecd8', w: '#e8dcc0' },
      ),
    );
    tbox(0.32, 0.28, 0.3, faces6(face, T('hs', 8, 8, fur, 7)), 0, lh + 0.34, 0.5, g);
    const ear = M(T('e', 4, 4, fur, 6));
    [-1, 1].forEach((sd) => tbox(0.08, 0.1, 0.05, ear, sd * 0.11, lh + 0.52, 0.45, g));
    const tail = tlimb(
      g,
      0.07,
      0.55,
      0.07,
      M(
        T('t', 4, 8, fur, 6, (c) => {
          fillR(c, '#6a4a18', 0, 2, 4, 1);
          fillR(c, '#6a4a18', 0, 5, 4, 1);
        }),
      ),
      0,
      lh + 0.3,
      -0.42,
    );
    tail.rotation.x = 1.05;
    quadLegs(M(T('l', 4, 8, fur, 8)), 0.1, lh, [-0.09, 0.09], [-0.3, 0.3]);
  } else if (type === 'golem') {
    const st = [196, 196, 186];
    const vines = (c) => {
      for (let i = 0; i < 9; i++)
        fillR(c, '#5a8a46', Math.floor(Math.random() * 8), Math.floor(Math.random() * 12), 1 + (i % 3), 2);
    };
    const bd = M(T('b', 8, 12, st, 10, vines));
    tbox(1.05, 0.9, 0.6, bd, 0, 1.8, 0, g);
    tbox(0.62, 0.42, 0.42, M(T('w', 8, 8, [176, 176, 166], 9)), 0, 1.15, 0, g);
    const face = T('f', 8, 8, st, 8, (c) => {
      sx(
        c,
        ['........', '.bbbbbb.', '.kk..kk.', '.kk..kk.', '........', '........', '........', '........'],
        { b: '#6a6a60', k: '#1a1a1a' },
      );
      fillR(c, '#c03020', 2, 3, 1, 1);
      fillR(c, '#c03020', 5, 3, 1, 1);
    });
    tbox(0.5, 0.5, 0.5, faces6(face, T('hs', 8, 8, st, 8)), 0, 2.46, 0.02, g);
    tbox(0.13, 0.3, 0.14, M(T('n', 4, 4, [160, 116, 86], 6)), 0, 2.38, 0.3, g);
    const am = M(
      T('a', 4, 12, st, 9, (c) => {
        fillR(c, '#5a8a46', 0, 2, 2, 3);
        fillR(c, '#a8a89c', 0, 9, 4, 3);
      }),
    );
    [-1, 1].forEach((sd) => arms.push(tlimb(g, 0.3, 1.5, 0.3, am, sd * 0.7, 2.22, 0)));
    const lm = M(T('l', 4, 12, [180, 180, 170], 9));
    [-1, 1].forEach((sd) => legs.push(tlimb(g, 0.36, 0.95, 0.36, lm, sd * 0.25, 0.95, 0)));
  } else if (type === 'ender') {
    const bk = [26, 22, 32];
    const face = T('f', 8, 8, bk, 3, (c) => {
      fillR(c, '#e43cff', 1, 3, 2, 1);
      fillR(c, '#ffffff', 1, 3, 1, 1);
      fillR(c, '#e43cff', 5, 3, 2, 1);
      fillR(c, '#ffffff', 6, 3, 1, 1);
      fillR(c, '#0a0810', 0, 5, 8, 1);
    });
    tbox(0.5, 0.5, 0.5, faces6(face, T('hs', 8, 8, bk, 3)), 0, 2.58, 0, g);
    tbox(0.46, 0.85, 0.26, M(T('b', 8, 12, bk, 3)), 0, 1.88, 0, g);
    const am = M(T('a', 4, 12, bk, 3));
    [-1, 1].forEach((sd) => arms.push(tlimb(g, 0.13, 1.45, 0.13, am, sd * 0.31, 2.28, 0)));
    const lm = M(T('l', 4, 12, [20, 18, 26], 3, (c) => fillR(c, '#6a2a8a', 0, 10, 4, 2)));
    [-1, 1].forEach((sd) => legs.push(tlimb(g, 0.15, 1.46, 0.15, lm, sd * 0.12, 1.46, 0)));
  } else if (type === 'slime' || type === 'magma') {
    const mg = type === 'magma';
    const base = mg ? [96, 28, 18] : [100, 206, 88];
    const face = T('f', 8, 8, base, 10, (c) => {
      if (mg) {
        for (let i = 0; i < 10; i++)
          fillR(c, '#ff9a20', Math.floor(Math.random() * 8), Math.floor(Math.random() * 8), 1, 1);
        sx(
          c,
          ['........', '........', '.yy..yy.', '.yk..ky.', '........', '..kkkk..', '........', '........'],
          { y: '#ffd040', k: '#1a0804' },
        );
      } else
        sx(
          c,
          ['........', '........', '.kk..kk.', '.kk..kk.', '........', '...kk...', '........', '........'],
          { k: '#1c4a1c' },
        );
    });
    const sd = T('sd', 8, 8, base, 10, (c) => {
      if (mg) {
        for (let i = 0; i < 12; i++)
          fillR(c, '#ff7a10', Math.floor(Math.random() * 8), Math.floor(Math.random() * 8), 1, 1);
      }
    });
    const core = M(T('c', 4, 4, mg ? [255, 140, 20] : [60, 150, 52], 12));
    tbox(0.5, 0.5, 0.5, core, 0, 0.5, 0, g);
    const shell = tbox(1, 1, 1, faces6(face, sd), 0, 0.5, 0, g);
    shell.material.forEach((x) => {
      x.transparent = !mg;
      x.opacity = mg ? 1 : 0.84;
    });
  } else if (type === 'sfish') {
    const gr = [122, 124, 134],
      sg = M(T('s', 4, 4, gr, 10, (c) => fillR(c, '#6a6c78', 0, 0, 4, 1)));
    [
      [0.2, 0.18, 0.22, 0.22],
      [0.28, 0.22, 0.26, 0.02],
      [0.24, 0.25, 0.3, -0.2],
      [0.17, 0.2, 0.2, -0.38],
      [0.1, 0.1, 0.18, -0.52],
    ].forEach((q, i) => {
      if (i === 0) {
        const face = T('f', 4, 4, gr, 8, (c) => {
          fillR(c, '#101010', 0, 1, 1, 1);
          fillR(c, '#101010', 3, 1, 1, 1);
        });
        tbox(q[0], q[1], q[2], faces6(face, T('hs', 4, 4, gr, 8)), 0, q[1] / 2, q[3], g);
      } else tbox(q[0], q[1], q[2], sg, 0, q[1] / 2, q[3], g);
    });
  } else if (type === 'zpig') {
    const sk = [226, 152, 140];
    const face = T('f', 8, 8, sk, 9, (c) =>
      sx(
        c,
        ['........', '........', '........', '.kk..kk.', '.ke..ek.', '..SSSS..', '..SnnS..', '........'],
        { k: '#4a2a2a', e: '#e8e8e8', S: '#c87a70', n: '#5a2a2a' },
      ),
    );
    tbox(
      0.5,
      0.7,
      0.28,
      M(
        T('b', 8, 12, sk, 9, (c) => {
          fillR(c, '#6a3a2a', 0, 9, 8, 3);
          fillR(c, '#e0b030', 0, 9, 8, 1);
        }),
      ),
      0,
      1.05,
      0,
      g,
    );
    tbox(0.5, 0.5, 0.5, faces6(face, T('hs', 8, 8, sk, 9)), 0, 1.65, 0, g);
    const arm = M(T('a', 4, 12, sk, 8)),
      leg = M(T('l', 4, 12, [200, 130, 120], 8, (c) => fillR(c, '#6a3a2a', 0, 6, 4, 6)));
    [-1, 1].forEach((sd) => {
      const a = tlimb(g, 0.22, 0.65, 0.22, arm, sd * 0.36, 1.4, 0);
      a.rotation.x = -1.4;
      arms.push(a);
      if (sd === 1) tbox(0.08, 0.7, 0.08, M(T('sw', 2, 2, [240, 200, 40], 6)), 0, -0.7, 0, a);
      legs.push(tlimb(g, 0.24, 0.7, 0.24, leg, sd * 0.13, 0.7, 0));
    });
  } else if (type === 'ghast') {
    const wh = [238, 238, 240];
    const f1 = T('f', 16, 16, wh, 5, (c) => {
      fillR(c, '#2a2a2a', 2, 6, 4, 1);
      fillR(c, '#2a2a2a', 10, 6, 4, 1);
      fillR(c, '#c8c8c8', 5, 12, 6, 1);
    });
    const f2 = T('f2', 16, 16, wh, 5, (c) => {
      fillR(c, '#e83020', 2, 5, 4, 3);
      fillR(c, '#ffd0a0', 3, 6, 2, 1);
      fillR(c, '#e83020', 10, 5, 4, 3);
      fillR(c, '#ffd0a0', 11, 6, 2, 1);
      fillR(c, '#3a1010', 5, 11, 6, 3);
    });
    const mats = faces6(f1, T('hs', 16, 16, wh, 5));
    tbox(3, 3, 3, mats, 0, 2.1, 0, g);
    g.userData.fm = mats[4];
    g.userData.ft = [f1, f2];
    const tm = M(T('t', 4, 12, [226, 226, 230], 6, (c) => fillR(c, '#b8b8c0', 0, 8, 4, 4)));
    g.userData.tent = [];
    [-1, 0, 1].forEach((a) =>
      [-1, 0, 1].forEach((b) => {
        const L = 0.8 + (((a + 2) * 3 + (b + 2)) % 4) * 0.25;
        g.userData.tent.push(tlimb(g, 0.34, L, 0.34, tm, a * 0.95, 0.7, b * 0.95));
      }),
    );
  } else if (type === 'blaze') {
    const face = T('f', 8, 8, [236, 176, 40], 10, (c) => {
      fillR(c, '#e8541c', 0, 0, 8, 2);
      sx(
        c,
        ['........', '........', '.kk..kk.', '.kk..kk.', '........', '..kkkk..', '........', '........'],
        { k: '#2a1208' },
      );
    });
    tbox(0.5, 0.5, 0.5, faces6(face, T('hs', 8, 8, [226, 150, 30], 10)), 0, 1.52, 0, g);
    tbox(0.22, 0.6, 0.22, M(T('c', 4, 4, [60, 40, 24], 6)), 0, 0.9, 0, g);
    const rm = M(
      T('r', 2, 8, [250, 196, 40], 10, (c) => {
        fillR(c, '#ff7a10', 0, 0, 2, 2);
        fillR(c, '#ff7a10', 0, 5, 2, 2);
      }),
    );
    g.userData.rings = [];
    [
      [1.15, 0.42],
      [0.78, 0.5],
      [0.4, 0.46],
    ].forEach(([y, r], k) => {
      const rg = new THREE.Group();
      rg.position.set(0, y, 0);
      rg.userData.y = y;
      g.add(rg);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + k * 0.4;
        tbox(0.1, 0.42, 0.1, rm, Math.cos(a) * r, 0, Math.sin(a) * r, rg);
      }
      g.userData.rings.push(rg);
    });
  }
}
Object.assign(SPEC, {
  wolf: { hp: 8, w: 0.6, h: 0.85, sp: 2.5, kind: 'quad', ai: 'wolf', dmg: 3, xp: 2, snd: 'wolf' },
  ocelot: { hp: 10, w: 0.6, h: 0.7, sp: 2.7, kind: 'quad', ai: 'ocelot', xp: 1, snd: 'meow' },
  golem: { hp: 100, w: 1.3, h: 2.7, sp: 1.6, kind: 'biped', ai: 'golem', dmg: 9, xp: 0, snd: 'golem' },
  ender: { hp: 40, w: 0.6, h: 2.9, sp: 3.2, kind: 'biped', ai: 'ender', dmg: 6, xp: 10, snd: 'ender' },
  slime: {
    hp: 8,
    w: 1,
    h: 1,
    sp: 1.7,
    kind: 'hop',
    ai: 'hop',
    host: 1,
    hop: 1,
    split: 1,
    dmg: 1,
    xp: 2,
    snd: 'slime',
  },
  magma: {
    hp: 8,
    w: 1,
    h: 1,
    sp: 1.9,
    kind: 'hop',
    ai: 'hop',
    host: 1,
    hop: 1,
    split: 1,
    dmg: 2,
    xp: 3,
    fire: 1,
    snd: 'magma',
  },
  sfish: { hp: 8, w: 0.4, h: 0.3, sp: 3.4, kind: 'worm', host: 1, dmg: 1, xp: 2, snd: 'sfish' },
  zpig: { hp: 20, w: 0.6, h: 1.8, sp: 2.3, kind: 'biped', ai: 'zpig', dmg: 5, xp: 6, fire: 1, snd: 'zpig' },
  ghast: {
    hp: 10,
    w: 3,
    h: 3.4,
    sp: 1.5,
    kind: 'ghast',
    ai: 'ghast',
    host: 1,
    fly: 1,
    fire: 1,
    xp: 8,
    snd: 'ghast',
  },
  blaze: {
    hp: 20,
    w: 0.6,
    h: 1.8,
    sp: 2,
    kind: 'blaze',
    ai: 'blaze',
    host: 1,
    fly: 1,
    fire: 1,
    xp: 10,
    snd: 'blaze',
  },
});
Object.assign(MOBPT, {
  wolf: 'Lobo',
  ocelot: 'Jaguatirica',
  golem: 'Golem de Ferro',
  ender: 'Enderman',
  slime: 'Slime',
  magma: 'Cubo de Magma',
  sfish: 'Traça-prateada',
  zpig: 'Porco-zumbi',
  ghast: 'Ghast',
  blaze: 'Blaze',
});
const MOBN = (t) => {
  let n = 0;
  for (const m of MOBS) if (m.type === t) n++;
  return n;
};
function MOBINIT(m, o) {
  const s = m.s;
  m.cd = 0;
  m.angry = 0;
  m.hopT = rr(0.2, 1);
  if (s.hop) {
    const sz = (o && o.size) || 2,
      sc = [0.5, 0.9, 1.5][sz - 1];
    m.size = sz;
    m.w = s.w * sc;
    m.h = s.h * sc;
    m.hp = [4, 8, 16][sz - 1];
    m.g.scale.set(sc, sc, sc);
    m.sq = 0;
  }
  if (s.fly) {
    m.fy = 0;
    m.fc = rr(2, 4);
  }
}
function MOBSPLIT(m) {
  if (m.size <= 1) return;
  const n = 2 + ri(2);
  for (let i = 0; i < n; i++) {
    const a = rr(0, 6.28),
      k = spawnMob(m.type, m.x + Math.cos(a) * 0.5, m.y + 0.2, m.z + Math.sin(a) * 0.5, { size: m.size - 1 });
    k.vx = Math.cos(a) * 3;
    k.vz = Math.sin(a) * 3;
    k.vy = 5;
  }
}
function MOBDROP(m) {
  const t = m.type;
  if (t === 'golem') give(102, 3 + ri(3));
  else if (t === 'zpig' && Math.random() < 0.45) give(103, 1);
  else if (t === 'ghast') give(101, 1 + ri(2));
  else if (t === 'blaze' && Math.random() < 0.5) give(101, 1);
  else if (t === 'ender' && Math.random() < 0.5) give(104, 1);
  else if (t === 'wolf' && Math.random() < 0.3) give(100, 1);
}
function MOBHURT(m, d) {
  if (m.dead) return;
  m.hp -= d;
  m.hurt = 0.4;
  m.vy = Math.max(m.vy, 4);
  if (m.hp <= 0) m.dead = 1;
  else SND.mobv(m, 'hurt');
}
function MOBANGER(m) {
  const s = m.s;
  if (!s.ai || s.ai === 'hop' || s.ai === 'ocelot') return;
  m.angry = s.ai === 'ender' ? 40 : s.ai === 'golem' ? 30 : 20;
  if (s.ai === 'zpig' || s.ai === 'wolf') {
    for (const o of MOBS)
      if (o !== m && o.type === m.type && Math.hypot(o.x - m.x, o.z - m.z) < 16)
        o.angry = Math.max(o.angry || 0, 20);
  }
  if (s.ai === 'ender' && Math.random() < 0.5) ENDTP(m, m.x + rr(-10, 10), m.z + rr(-10, 10));
}
function ENDTP(m, x, z) {
  const bx = Math.floor(x),
    bz = Math.floor(z);
  for (let y = Math.floor(m.y) + 8; y > Math.floor(m.y) - 10; y--) {
    if (
      solidAt(bx, y - 1, bz) &&
      !solidAt(bx, y, bz) &&
      !solidAt(bx, y + 1, bz) &&
      !solidAt(bx, y + 2, bz) &&
      !liquidAt(bx + 0.5, y, bz + 0.5)
    ) {
      SND.mobv(m, 'tele');
      m.x = bx + 0.5;
      m.y = y + 0.01;
      m.z = bz + 0.5;
      m.vx = m.vz = 0;
      m.vy = 0;
      SND.mobv(m, 'tele');
      return true;
    }
  }
  return false;
}
function FIRE(x, y, z, tx, ty, tz, sp, big) {
  const dx = tx - x,
    dy = ty - y,
    dz = tz - z,
    d = Math.hypot(dx, dy, dz) || 1,
    sz = big ? 0.9 : 0.32,
    g = new THREE.Group();
  mbox(sz, sz, sz, big ? '#ffa030' : '#ffd040', 0, 0, 0, g);
  const gl = mbox(sz * 1.7, sz * 1.7, sz * 1.7, big ? '#ff4010' : '#ff7010', 0, 0, 0, g);
  gl.material.transparent = true;
  gl.material.opacity = 0.4;
  g.position.set(x, y, z);
  SC.add(g);
  FBALLS.push({ g, x, y, z, vx: (dx / d) * sp, vy: (dy / d) * sp, vz: (dz / d) * sp, t: 0, big });
}
function updFire(dt) {
  for (let i = FBALLS.length - 1; i >= 0; i--) {
    const f = FBALLS[i];
    f.t += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    f.g.position.set(f.x, f.y, f.z);
    f.g.rotation.x += dt * 5;
    f.g.rotation.y += dt * 7;
    const dd = Math.hypot(f.x - P.x, f.y - (P.y + 0.9), f.z - P.z);
    let hit =
      f.t > 9 ||
      solidAt(Math.floor(f.x), Math.floor(f.y), Math.floor(f.z)) ||
      Math.hypot(f.x - P.x, f.z - P.z) > 90;
    if (!hit && !P.dead && dd < (f.big ? 1.4 : 0.85)) hit = true;
    if (hit) {
      if (f.big) explode(f.x, f.y, f.z, 2.4, 0.45);
      else if (dd < 1.3) hurtPlayer(3 * [0, 0.5, 1, 1.5][G.diff], f.vx / 12, f.vz / 12);
      SC.remove(f.g);
      f.g.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      FBALLS.splice(i, 1);
    }
  }
}
function MOBAI(m, s, dt, dx, dz, dy, dist, dmgM) {
  const plOK = !P.dead && G.mode !== 'creative' && G.mode !== 'spectator';
  let face = m.yaw,
    sp = 0;
  m.angry = Math.max(0, (m.angry || 0) - dt);
  m.hopT -= dt;
  m.cd -= dt;
  const idle = () => {
    if (m.t <= 0) {
      m.t = rr(2, 6);
      m.dir = Math.random() < 0.55 ? rr(0, 6.28) : -1;
    }
    if (m.dir >= 0) {
      face = m.dir;
      sp = s.sp * 0.45;
    }
  };
  const angrySnd = () => {
    m.at = (m.at || 0) - dt;
    if (m.angry > 0 && m.at <= 0 && dist < 30) {
      m.at = rr(2.5, 5);
      SND.mobv(m, 'angry');
    }
  };
  switch (s.ai) {
    case 'wolf':
      if (m.angry > 0 && plOK && dist < 28) {
        face = Math.atan2(dx, dz);
        sp = s.sp * 1.15;
        if (dist < 1.5 && Math.abs(dy) < 1.6 && m.cd <= 0) {
          m.cd = 1;
          hurtPlayer(s.dmg * dmgM, dx / dist, dz / dist);
          SND.mobv(m, 'bark');
        }
        m.gt = (m.gt || 0) - dt;
        if (m.gt <= 0 && dist < 20) {
          m.gt = rr(2.5, 4.5);
          SND.mobv(m, 'growl');
        }
      } else {
        idle();
        if (daylight() < 0.25 && Math.random() < dt * 0.004 && dist < 40) SND.mobv(m, 'howl');
      }
      break;
    case 'ocelot':
      if (dist < 7 && !P.dead) {
        face = Math.atan2(-dx, -dz);
        sp = s.sp * 1.5;
        if (!m.hs) {
          m.hs = 1;
          SND.mobv(m, 'hiss');
        }
      } else {
        m.hs = 0;
        idle();
      }
      break;
    case 'golem': {
      let tg = null,
        bd = 16;
      for (const h of MOBS)
        if (h !== m && h.s.host && !h.dead) {
          const d2 = Math.hypot(h.x - m.x, h.z - m.z);
          if (d2 < bd) {
            bd = d2;
            tg = h;
          }
        }
      if (m.angry > 0 && plOK && dist < 24) {
        face = Math.atan2(dx, dz);
        sp = s.sp * 1.3;
        if (dist < 2.4 && Math.abs(dy) < 2.2 && m.cd <= 0) {
          m.cd = 1.3;
          hurtPlayer(s.dmg * dmgM, dx / dist, dz / dist);
          P.vy = Math.max(P.vy, 7);
          SND.mobv(m, 'atk');
          m.swing = 0.6;
        }
      } else if (tg) {
        const ex = tg.x - m.x,
          ez = tg.z - m.z,
          dd = Math.hypot(ex, ez) || 1;
        face = Math.atan2(ex, ez);
        sp = s.sp * 1.3;
        if (dd < 2.5 && m.cd <= 0) {
          m.cd = 1;
          MOBHURT(tg, 9);
          tg.vy = 7;
          tg.vx += (ex / dd) * 5;
          tg.vz += (ez / dd) * 5;
          SND.mobv(m, 'atk');
          m.swing = 0.6;
        }
      } else idle();
      break;
    }
    case 'ender': {
      m.tt = (m.tt || 0) - dt;
      if (!m.angry && plOK && dist < 28) {
        const cp = Math.cos(P.pitch),
          lx = -Math.sin(P.yaw) * cp,
          ly = Math.sin(P.pitch),
          lz = -Math.cos(P.yaw) * cp,
          ex = m.x - P.x,
          ey = m.y + 2.4 - (P.y + 1.62),
          ez = m.z - P.z,
          el = Math.hypot(ex, ey, ez) || 1;
        if ((lx * ex + ly * ey + lz * ez) / el > 0.985) {
          m.st = (m.st || 0) + dt;
          if (m.st > 0.6) {
            m.angry = 40;
            m.st = 0;
            SND.mobv(m, 'angry');
          }
        } else m.st = Math.max(0, (m.st || 0) - dt * 2);
      }
      if (m.angry > 0 && plOK) {
        face = Math.atan2(dx, dz);
        sp = s.sp;
        if (dist < 1.8 && Math.abs(dy) < 2.6 && m.cd <= 0) {
          m.cd = 1;
          hurtPlayer(s.dmg * dmgM, dx / dist, dz / dist);
        }
        if (m.tt <= 0 && dist > 6) {
          m.tt = rr(3, 6);
          ENDTP(m, P.x + rr(-3, 3), P.z + rr(-3, 3));
        }
        angrySnd();
      } else {
        idle();
        if (m.tt <= 0) {
          m.tt = rr(10, 24);
          if (Math.random() < 0.35) ENDTP(m, m.x + rr(-9, 9), m.z + rr(-9, 9));
        }
      }
      break;
    }
    case 'hop': {
      const near = plOK && dist < 18;
      if (near) face = Math.atan2(dx, dz);
      else {
        if (m.t <= 0) {
          m.t = rr(2, 5);
          m.dir = Math.random() < 0.7 ? rr(0, 6.28) : -1;
        }
        if (m.dir >= 0) face = m.dir;
      }
      if (m.onG) {
        if (m.wasG === false) {
          m.sq = 0.32;
        }
        if (m.hopT <= 0 && (near || m.dir >= 0)) {
          m.hopT = rr(0.5, 1.1);
          m.vy = 7.6;
          m.vx = Math.sin(face) * s.sp * 1.7;
          m.vz = Math.cos(face) * s.sp * 1.7;
          m.sq = -0.28;
          SND.mobv(m, 'jump');
        }
      }
      m.wasG = m.onG;
      const rch = 0.4 + m.w * 0.55;
      if (plOK && dist < rch + 0.4 && Math.abs(dy) < m.h + 0.7 && m.cd <= 0) {
        m.cd = 1;
        hurtPlayer(s.dmg * (m.size || 2) * 0.8 * dmgM, dx / dist, dz / dist);
        SND.mobv(m, 'att');
      }
      m.sq *= Math.exp(-dt * 7);
      const sc = [0.5, 0.9, 1.5][(m.size || 2) - 1];
      m.g.scale.set(sc * (1 + m.sq * 0.6), sc * (1 - m.sq), sc * (1 + m.sq * 0.6));
      return { face, sp: 0 };
    }
    case 'zpig':
      if (m.angry > 0 && plOK && dist < 30) {
        face = Math.atan2(dx, dz);
        sp = s.sp * 1.35;
        if (dist < 1.5 && Math.abs(dy) < 1.8 && m.cd <= 0) {
          m.cd = 1;
          hurtPlayer(s.dmg * dmgM, dx / dist, dz / dist);
        }
        angrySnd();
      } else idle();
      break;
    case 'ghast':
      m.fy = 0;
      if (plOK && dist < 58) {
        face = Math.atan2(dx, dz);
        m.fy = clamp((P.y + 9 - m.y) * 0.5, -2.5, 2.5);
        if (dist > 24) sp = s.sp;
        else if (dist < 13) sp = -s.sp * 0.8;
        else sp = Math.sin(G.time * 0.4 + m.t) * s.sp * 0.25;
        m.fc -= dt;
        if (m.fc <= 1.1 && !m.ch && dist < 46) {
          m.ch = 1;
          SND.mobv(m, 'charge');
        }
        if (m.fc <= 0) {
          m.fc = rr(3, 5);
          m.ch = 0;
          FIRE(m.x, m.y + 2, m.z, P.x, P.y + 1, P.z, 11, true);
          SND.mobv(m, 'fire');
        }
      } else {
        idle();
        m.fy = Math.sin(G.time * 0.5 + m.snd) * 0.6;
        m.ch = 0;
      }
      break;
    case 'blaze':
      m.fy = 0;
      if (plOK && dist < 42) {
        face = Math.atan2(dx, dz);
        m.fy = clamp((P.y + 1.8 + Math.sin(G.time * 1.1 + m.snd) * 1.2 - m.y) * 0.7, -3, 3);
        if (dist > 10) sp = s.sp;
        else if (dist < 5) sp = -s.sp;
        m.fc -= dt;
        if (m.fc <= 0 && !m.burst) {
          m.burst = 3;
          m.bt = 0;
        }
        if (m.burst > 0) {
          m.bt -= dt;
          if (m.bt <= 0) {
            m.bt = 0.3;
            m.burst--;
            FIRE(m.x, m.y + 1.4, m.z, P.x + rr(-0.4, 0.4), P.y + 1.1, P.z + rr(-0.4, 0.4), 13, false);
            SND.mobv(m, 'fire');
            if (m.burst === 0) m.fc = rr(2.5, 4);
          }
        }
      } else {
        idle();
        m.fy = Math.sin(G.time * 0.8 + m.snd) * 0.8;
      }
      break;
  }
  return { face, sp };
}
function MOBANIM(m, dt, sp) {
  const u = m.g.userData;
  if (u.rings) {
    m.rt = (m.rt || 0) + dt * 2.4;
    u.rings.forEach((r, k) => {
      r.rotation.y = m.rt * (k % 2 ? -1 : 1) * (1 + k * 0.3);
      r.position.y = r.userData.y + Math.sin(m.rt * 1.4 + k) * 0.05;
    });
  }
  if (u.fm) {
    const t = m.ch ? u.ft[1] : u.ft[0];
    if (u.fm.map !== t) {
      u.fm.map = t;
      u.fm.needsUpdate = true;
    }
  }
  if (u.tent)
    u.tent.forEach((t, k) => {
      t.rotation.x = Math.sin(G.time * 1.8 + k * 1.3) * 0.14;
      t.rotation.z = Math.cos(G.time * 1.5 + k) * 0.1;
    });
  if (m.swing > 0) {
    m.swing -= dt;
    m.arms.forEach((a) => (a.rotation.x = -2.3 * Math.min(1, m.swing * 3)));
  } else if (m.type === 'ender' && m.angry > 0)
    m.arms.forEach((a, k) => (a.rotation.x = -1.2 + Math.sin(G.time * 14 + k * 2) * 0.4));
  if (m.type === 'sfish')
    m.g.children.forEach((c, k) => {
      c.position.x = Math.sin(m.wt * 2.2 + k * 0.9) * 0.045 * Math.min(1, sp);
    });
  if (m.s.fly) m.g.rotation.x = 0;
}
/* ---------- geração no mundo comum e no Nether ---------- */
function trySpawnX() {
  if (!G.run || G.dim) return;
  const a = rr(0, 6.28),
    d = rr(18, 36),
    x = Math.floor(P.x + Math.cos(a) * d),
    z = Math.floor(P.z + Math.sin(a) * d),
    y = surfaceY(x, z);
  if (y < 0) return;
  const b = getB(x, y, z),
    dl = daylight(),
    free = G.diff > 0 && !G.noHost;
  if (getB(x, y + 1, z) === 0 && (b === B.GRASS || b === B.SNOW)) {
    const bi = biomeAt(x, z);
    if (dl > 0.35 && (bi.temp < 0.4 || bi.hum > 0.55) && MOBN('wolf') < 6 && Math.random() < 0.12) {
      const n = 2 + ri(3);
      for (let k = 0; k < n; k++) spawnMob('wolf', x + 0.5 + rr(-2, 2), y + 1.01, z + 0.5 + rr(-2, 2));
    }
    if (dl > 0.35 && bi.hum > 0.55 && MOBN('ocelot') < 2 && Math.random() < 0.08)
      spawnMob('ocelot', x + 0.5, y + 1.01, z + 0.5);
    if (dl > 0.5 && !MOBN('golem') && Math.random() < 0.012) spawnMob('golem', x + 0.5, y + 1.01, z + 0.5);
    if (dl < 0.3 && MOBN('ender') < 2 && Math.random() < 0.05) spawnMob('ender', x + 0.5, y + 1.01, z + 0.5);
  }
  if (free && surfaceY(Math.floor(P.x), Math.floor(P.z)) > P.y + 6) {
    const sx = Math.floor(P.x + rr(-22, 22)),
      sz = Math.floor(P.z + rr(-22, 22));
    let sy = -1;
    for (let yy = Math.floor(P.y) + 8; yy > Math.floor(P.y) - 12; yy--) {
      if (
        getB(sx, yy, sz) === 0 &&
        getB(sx, yy + 1, sz) === 0 &&
        solidAt(sx, yy - 1, sz) &&
        skyAt(sx, yy, sz) < 1
      ) {
        sy = yy;
        break;
      }
    }
    if (sy >= 0 && Math.hypot(sx + 0.5 - P.x, sz + 0.5 - P.z) > 12) {
      if (MOBN('slime') < 4 && Math.random() < 0.22)
        spawnMob('slime', sx + 0.5, sy + 0.01, sz + 0.5, { size: 1 + ri(3) });
      else if (MOBN('sfish') < 3 && Math.random() < 0.2) {
        const n = 1 + ri(3);
        for (let k = 0; k < n; k++) spawnMob('sfish', sx + 0.5 + rr(-1, 1), sy + 0.01, sz + 0.5 + rr(-1, 1));
      }
    }
  }
}
function trySpawnN() {
  if (!G.run) return;
  const a = rr(0, 6.28),
    d = rr(16, 36),
    x = Math.floor(P.x + Math.cos(a) * d),
    z = Math.floor(P.z + Math.sin(a) * d),
    peace = G.diff === 0 || G.noHost;
  let sy = -1;
  for (let y = Math.floor(P.y) + 14; y > Math.max(4, Math.floor(P.y) - 24); y--) {
    const bb = getB(x, y - 1, z);
    if (
      bb > 0 &&
      BD[bb].solid &&
      !BD[bb].liquid &&
      getB(x, y, z) === 0 &&
      getB(x, y + 1, z) === 0 &&
      getB(x, y + 2, z) === 0
    ) {
      sy = y;
      break;
    }
  }
  if (sy >= 0) {
    const r = Math.random();
    if (MOBN('zpig') < 8 && r < 0.5) {
      const n = 1 + ri(3);
      for (let k = 0; k < n; k++)
        spawnMob('zpig', x + 0.5 + rr(-1.5, 1.5), sy + 0.01, z + 0.5 + rr(-1.5, 1.5));
    } else if (!peace && MOBN('magma') < 4 && r < 0.75)
      spawnMob('magma', x + 0.5, sy + 0.01, z + 0.5, { size: 1 + ri(3) });
    else if (!peace && MOBN('blaze') < 2 && r < 0.88) spawnMob('blaze', x + 0.5, sy + 2.5, z + 0.5);
  }
  if (!peace && MOBN('ghast') < 2 && Math.random() < 0.18) {
    const gy = 26 + ri(24);
    let ok = true;
    for (let dx = -2; dx <= 2 && ok; dx += 2)
      for (let dz = -2; dz <= 2 && ok; dz += 2)
        for (let dy = 0; dy <= 4 && ok; dy += 2) if (getB(x + dx, gy + dy, z + dz) !== 0) ok = false;
    if (ok) spawnMob('ghast', x + 0.5, gy, z + 0.5);
  }
}

function openMod() {
  if (!G.run || G.ui === 'dead') return;
  if (G.ui && G.ui !== 'pause') return;
  audioInit();
  togglePause(true);
  show('sMod');
  modRefresh();
}
function modMsg(t) {
  const e = $('modMsg');
  if (e) e.textContent = t;
}
function modRefresh() {
  const w = G.wx,
    cur = w.storm ? 'storm' : w.rain && w.snow ? 'snow' : w.rain ? 'rain' : 'sun',
    q = (s) => document.querySelectorAll(s);
  q('#sMod [data-wx]').forEach((b) => b.classList.toggle('sel', b.dataset.wx === cur));
  q('#sMod [data-gm]').forEach((b) => b.classList.toggle('sel', b.dataset.gm === G.mode));
  $('mRi').value = w.ri;
  $('mRiV').textContent = Math.round(w.ri * 100) + '%';
  $('mFog').value = w.fog;
  $('mFogV').textContent = Math.round(w.fog * 100) + '%';
  $('mLock').checked = !!w.lock;
  $('mTod').value = G.tod;
  const hh = (G.tod * 24 + 6) % 24;
  $('mTodV').textContent =
    String(Math.floor(hh)).padStart(2, '0') + ':' + String(Math.floor((hh % 1) * 60)).padStart(2, '0');
  $('mSpd').value = G.todSpd || 1;
  $('mSpdV').textContent = (G.todSpd || 1) + 'x';
  $('mTodLock').checked = !!G.todLock;
  $('mNoHost').checked = !!G.noHost;
  $('mFreeze').checked = !!G.mobFreeze;
  $('mGod').checked = !!G.god;
  $('mFly').checked = !!P.fly;
  $('mWalk').value = G.spdMul || 1;
  $('mWalkV').textContent = (G.spdMul || 1) + 'x';
  $('mJump').checked = (G.jumpMul || 1) > 1;
  [
    ['mVol', 'vol'],
    ['mMus', 'mus'],
    ['mAmb', 'amb'],
    ['mMobv', 'mobv'],
  ].forEach(([id, k]) => {
    $(id).value = CFG[k];
    $(id + 'V').textContent = Math.round(CFG[k] * 100) + '%';
  });
}
function setupMod() {
  const q = (s) => document.querySelectorAll(s);
  q('#sMod [data-tab]').forEach(
    (b) =>
      (b.onclick = () => {
        q('#sMod [data-tab]').forEach((x) => x.classList.toggle('sel', x === b));
        q('#sMod .tab').forEach((t) => t.classList.toggle('on', t.id === b.dataset.tab));
        SND.click();
      }),
  );
  $('bModOpen').onclick = () => {
    audioInit();
    show('sMod');
    modRefresh();
  };
  $('bMod').onpointerdown = (e) => {
    e.stopPropagation();
    openMod();
  };
  $('bModBack').onclick = () => show('sPause');
  $('bModPlay').onclick = () => togglePause();
  q('#sMod [data-wx]').forEach(
    (b) =>
      (b.onclick = () => {
        setWeather(b.dataset.wx);
        modRefresh();
        SND.click();
        modMsg(
          {
            sun: 'Clima: limpo',
            rain: 'Clima: chuva',
            storm: 'Clima: tempestade com raios',
            snow: 'Clima: neve',
          }[b.dataset.wx],
        );
      }),
  );
  $('mRi').oninput = () => {
    G.wx.ri = +$('mRi').value;
    $('mRiV').textContent = Math.round(G.wx.ri * 100) + '%';
  };
  $('mFog').oninput = () => {
    G.wx.fog = +$('mFog').value;
    $('mFogV').textContent = Math.round(G.wx.fog * 100) + '%';
  };
  $('mLock').onchange = () => {
    G.wx.lock = $('mLock').checked;
    modMsg(G.wx.lock ? 'Clima travado' : 'Clima automático');
  };
  $('bBoltNear').onclick = () => {
    audioInit();
    strikeLightning(true);
  };
  $('bBoltFar').onclick = () => {
    audioInit();
    strikeLightning(false);
  };
  q('#sMod [data-tod]').forEach(
    (b) =>
      (b.onclick = () => {
        G.tod = +b.dataset.tod;
        modRefresh();
        SND.click();
      }),
  );
  $('mTod').oninput = () => {
    G.tod = +$('mTod').value;
    modRefresh();
  };
  $('mSpd').oninput = () => {
    G.todSpd = +$('mSpd').value;
    $('mSpdV').textContent = G.todSpd + 'x';
  };
  $('mTodLock').onchange = () => {
    G.todLock = $('mTodLock').checked;
  };
  q('#sMod [data-sp]').forEach(
    (b) =>
      (b.onclick = () => {
        const t = b.dataset.sp;
        spawnMob(t, P.x - Math.sin(P.yaw) * 3.5, P.y + 0.6, P.z - Math.cos(P.yaw) * 3.5);
        SND.pop();
        modMsg(MOBPT[t] + ' criado na sua frente');
      }),
  );
  $('bNether').onclick = () => {
    audioInit();
    P.pcool = true;
    travel();
    modMsg(G.dim ? 'Você está no Nether' : 'Você está no Mundo comum');
  };
  $('bKit').onclick = () => {
    give(B.OBSIDIAN, 14);
    give(150, 1);
    give(B.GLOWSTONE, 4);
    SND.pop();
    modMsg('Kit: 14 obsidianas + isqueiro');
  };
  $('bKillMobs').onclick = () => {
    const n = MOBS.length;
    MOBS.slice().forEach((m) => killMob(m, false));
    modMsg(n + ' mobs removidos');
  };
  $('bKillHost').onclick = () => {
    const l = MOBS.filter((m) => m.s.host);
    l.forEach((m) => killMob(m, false));
    modMsg(l.length + ' hostis removidos');
  };
  $('mNoHost').onchange = () => {
    G.noHost = $('mNoHost').checked;
    if (G.noHost) MOBS.filter((m) => m.s.host).forEach((m) => killMob(m, false));
  };
  $('mFreeze').onchange = () => {
    G.mobFreeze = $('mFreeze').checked;
  };
  q('#sMod [data-gm]').forEach(
    (b) =>
      (b.onclick = () => {
        G.mode = b.dataset.gm;
        if (G.mode !== 'creative' && G.mode !== 'spectator') P.fly = false;
        hudKey = '';
        modRefresh();
        SND.click();
        modMsg('Modo: ' + b.textContent);
      }),
  );
  $('mGod').onchange = () => {
    G.god = $('mGod').checked;
  };
  $('mFly').onchange = () => {
    P.fly = $('mFly').checked;
  };
  $('mWalk').oninput = () => {
    G.spdMul = +$('mWalk').value;
    $('mWalkV').textContent = G.spdMul + 'x';
  };
  $('mJump').onchange = () => {
    G.jumpMul = $('mJump').checked ? 1.6 : 1;
  };
  $('bHeal').onclick = () => {
    P.hp = 20;
    P.food = 20;
    P.sat = 5;
    P.air = 10;
    hudKey = '';
    SND.eat();
    modMsg('Vida e fome restauradas');
  };
  $('bKit').onclick = () => {
    [124, 129, 134, 139].forEach((id) => give(id, 1));
    give(23, 64);
    give(8, 64);
    give(4, 64);
    if (IT[109]) give(109, 16);
    hudKey = '';
    SND.pop();
    modMsg('Kit de diamante entregue');
  };
  $('bSpawnTp').onclick = () => {
    P.x = P.spawn[0];
    P.y = P.spawn[1];
    P.z = P.spawn[2];
    P.vx = P.vy = P.vz = 0;
    modMsg('Teleportado ao spawn');
  };
  [
    ['mVol', 'vol', 'sVol'],
    ['mMus', 'mus', 'sMus'],
    ['mAmb', 'amb'],
    ['mMobv', 'mobv'],
  ].forEach(([id, k, sid]) => {
    $(id).oninput = () => {
      CFG[k] = +$(id).value;
      $(id + 'V').textContent = Math.round(CFG[k] * 100) + '%';
      audioVol();
      saveCfg();
      if (sid && $(sid)) {
        $(sid).value = CFG[k];
        $(sid + 'V').textContent = CFG[k];
      }
    };
  });
  $('bTstThunder').onclick = () => {
    audioInit();
    SND.thunder(0.2);
  };
  $('bTstBoom').onclick = () => {
    audioInit();
    SND.explode();
  };
  $('bTstMusic').onclick = () => {
    audioInit();
    playPhrase();
  };
  $('bTstCave').onclick = () => {
    audioInit();
    if (AC) caveSound();
  };
}
