'use strict';
/* ================= MINE LUIZ 20: MODO SOBREVIVÊNCIA ZUMBI (estilo DayZ) =================
   mundo apocalíptico: cidades destruídas, casas em ruínas com mantimentos, vegetação seca e árvores mortas,
   só zumbis (6 tipos), sede, fome, sangramento, infecção, mochila, remédios, munição contada e menu de trapaças */
G.zm = false;
const ZDEF = { th: 20, bl: 0, inf: 0, imm: 0, kills: 0, days: 0, bag: false, bagSlots: null, en: 0 };
P.zs = Object.assign({}, ZDEF, { bagSlots: Array(27).fill(null) });
G.zc = { god: 0, needs: 0, bleed: 0, invis: 0, ammo: 0 };

/* ---------- 1) ITENS DE SOBREVIVÊNCIA ---------- */
const ZI = {};
const zItem = (id, n, o, draw) => {
  item(id, n, Object.assign({ stack: o.stack || 16 }, o.food ? { food: o.food } : {}));
  ZI[id] = Object.assign({ n }, o);
  ZI[id].draw = draw;
};
/* comida e bebida: [id, nome, fome, sede, cor principal, cor detalhe, formato] */
[
  [330, 'Água mineral', 0, 8, '#bfe6ff', '#2a7ad8', 'garrafa'],
  [331, 'Refrigerante (lata)', 1, 5, '#d8262c', '#f4f4f4', 'lata'],
  [332, 'Suco de caixinha', 1, 6, '#f2a81e', '#2a9a3a', 'caixa'],
  [333, 'Energético', 1, 5, '#1c2a5a', '#9af02a', 'lata'],
  [334, 'Leite de caixinha', 2, 5, '#f4f4f4', '#2a6ad8', 'caixa'],
  [335, 'Feijão enlatado', 7, 0, '#a8a8b0', '#8a3a1a', 'pote'],
  [336, 'Sardinha em lata', 6, -1, '#c8ccd4', '#2a5ac8', 'sardinha'],
  [337, 'Pêssego em calda', 5, 2, '#b8bcc4', '#f0a030', 'pote'],
  [338, 'Biscoito', 3, -1, '#e8c070', '#c8402a', 'pacote'],
  [339, 'Chocolate', 3, 0, '#5a3218', '#d8b030', 'barra'],
  [340, 'Barra de cereal', 3, 0, '#d8b060', '#4aa02a', 'barra'],
  [341, 'Salgadinho', 2, -1, '#f0d020', '#d8302a', 'pacote'],
  [342, 'Miojo', 5, -1, '#f0d070', '#d82a2a', 'pacote'],
  [343, 'Carne seca', 6, -2, '#8a3a22', '#5a2212', 'carne'],
  [344, 'Ração militar', 10, 2, '#5a6a3a', '#2a3218', 'pacote'],
  [345, 'Pão de forma', 4, 0, '#e8c890', '#a8743a', 'pao'],
  [346, 'Atum em lata', 6, 0, '#c0c4cc', '#2aa0c8', 'sardinha'],
].forEach(([id, n, f, d, c1, c2, k]) =>
  zItem(id, n, { food: Math.max(0, f), fd: f, drink: d, c1, c2, k, use: 'eat' }),
);
/* remédios */
[
  [350, 'Bandagem', 'band', '#f2f2ec', '#c82a2a'],
  [351, 'Antibiótico (pílulas)', 'pill', '#f4f4f4', '#2a8ad8'],
  [352, 'Analgésico', 'pain', '#f4f4f4', '#d8302a'],
  [353, 'Kit médico', 'kit', '#d82a2a', '#f4f4f4'],
  [354, 'Vitaminas', 'vit', '#f0a020', '#f4f4f4'],
  [356, 'Trapos', 'rag', '#9a8a6a', '#6a5a3a'],
].forEach(([id, n, u, c1, c2]) => zItem(id, n, { use: u, c1, c2, k: u, stack: u === 'kit' ? 4 : 16 }));
zItem(360, 'Mochila', { use: 'bag', c1: '#4a5a32', c2: '#2a3218', k: 'bag', stack: 1 });
zItem(365, 'Munição', { use: 'ammo', c1: '#c8a03a', c2: '#6a5a2a', k: 'ammo', stack: 240 });
/* ícones desenhados à mão (pixel art 16×16 ampliado) */
const _icon13z = icon;
icon = function (id) {
  const z = ZI[id];
  if (!z) return _icon13z(id);
  if (ICON[id]) return ICON[id];
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.scale(2, 2);
  const F = (col, a, b, w, h) => {
      x.fillStyle = col;
      x.fillRect(a, b, w, h);
    },
    A = z.c1,
    Bc = z.c2,
    dk = 'rgba(0,0,0,.35)',
    hl = 'rgba(255,255,255,.45)';
  switch (z.k) {
    case 'garrafa':
      F(Bc, 6, 1, 4, 2);
      F(A, 5, 3, 6, 12);
      F('#7ac0f0', 5, 7, 6, 8);
      F(Bc, 5, 8, 6, 3);
      F(hl, 6, 4, 1, 10);
      F(dk, 10, 4, 1, 11);
      break;
    case 'lata':
      F('#c8ccd4', 5, 2, 6, 1);
      F(A, 4, 3, 8, 11);
      F(Bc, 4, 7, 8, 2);
      F(hl, 5, 3, 1, 11);
      F(dk, 11, 3, 1, 11);
      F('#c8ccd4', 5, 14, 6, 1);
      break;
    case 'caixa':
      F(A, 4, 3, 8, 11);
      F(Bc, 4, 6, 8, 4);
      F('#fff', 5, 4, 2, 1);
      F('#2a2a2a', 10, 1, 1, 3);
      F(dk, 11, 3, 1, 11);
      F(hl, 4, 3, 1, 11);
      break;
    case 'pote':
      F('#d8dce4', 4, 3, 8, 1);
      F(A, 4, 4, 8, 10);
      F(Bc, 4, 6, 8, 5);
      F(hl, 5, 4, 1, 10);
      F(dk, 11, 4, 1, 10);
      F('#d8dce4', 4, 14, 8, 1);
      break;
    case 'sardinha':
      F(A, 2, 6, 12, 6);
      F(Bc, 3, 7, 10, 4);
      F('#e8e8e8', 4, 8, 5, 2);
      F(dk, 2, 11, 12, 1);
      F('#888', 12, 5, 2, 2);
      break;
    case 'pacote':
      F(A, 3, 2, 10, 12);
      F(Bc, 4, 5, 8, 5);
      F('#fff', 5, 6, 3, 1);
      F(dk, 3, 2, 10, 1);
      F(dk, 3, 13, 10, 1);
      F(hl, 4, 3, 1, 9);
      break;
    case 'barra':
      F(A, 2, 6, 12, 5);
      F(Bc, 5, 6, 6, 5);
      F(hl, 2, 6, 12, 1);
      F(dk, 2, 10, 12, 1);
      break;
    case 'carne':
      F(A, 3, 4, 10, 8);
      F(Bc, 4, 5, 8, 6);
      F('#d8b0a0', 5, 6, 2, 1);
      F('#d8b0a0', 9, 8, 2, 1);
      break;
    case 'pao':
      F(Bc, 3, 4, 10, 10);
      F(A, 4, 5, 8, 8);
      F(Bc, 3, 3, 10, 2);
      F(dk, 3, 13, 10, 1);
      break;
    case 'band':
      F(A, 3, 4, 10, 8);
      F('#d8d8d0', 3, 7, 10, 2);
      F(Bc, 7, 5, 2, 6);
      F(Bc, 5, 7, 6, 2);
      F(dk, 3, 11, 10, 1);
      break;
    case 'pill':
      F('#e8e8e8', 4, 2, 8, 2);
      F(A, 4, 4, 8, 10);
      F(Bc, 4, 6, 8, 4);
      F('#fff', 5, 7, 2, 2);
      F(dk, 11, 4, 1, 10);
      break;
    case 'pain':
      F(A, 3, 5, 10, 6);
      F(Bc, 3, 5, 5, 6);
      F(hl, 4, 6, 8, 1);
      F(dk, 3, 10, 10, 1);
      break;
    case 'kit':
      F(A, 2, 4, 12, 10);
      F('#8a1a1a', 6, 2, 4, 2);
      F(Bc, 7, 6, 2, 6);
      F(Bc, 5, 8, 6, 2);
      F(dk, 2, 13, 12, 1);
      F(hl, 2, 4, 12, 1);
      break;
    case 'vit':
      F('#f4f4f4', 5, 2, 6, 2);
      F(A, 4, 4, 8, 10);
      F('#fff', 5, 7, 6, 3);
      F(dk, 11, 4, 1, 10);
      break;
    case 'rag':
      F(A, 2, 5, 12, 7);
      F(Bc, 4, 7, 3, 2);
      F(Bc, 9, 6, 2, 4);
      F(dk, 2, 11, 12, 1);
      break;
    case 'bag':
      F(A, 3, 3, 10, 11);
      F(Bc, 4, 8, 8, 5);
      F(Bc, 5, 1, 6, 3);
      F(A, 6, 2, 4, 1);
      F(dk, 3, 13, 10, 1);
      F('#c8a03a', 7, 9, 2, 1);
      break;
    case 'ammo':
      for (let i = 0; i < 4; i++) {
        F('#b88a2a', 3 + i * 3, 6, 2, 7);
        F('#e8c060', 3 + i * 3, 4, 2, 2);
        F('#8a6a1a', 3 + i * 3, 12, 2, 1);
      }
      break;
  }
  return (ICON[id] = c.toDataURL());
};

/* ---------- 2) ZUMBIS: 6 tipos com sangue, roupas rasgadas e feridas ---------- */
const ZV = {
  walker: {
    n: 'Zumbi',
    hp: 20,
    sp: 2.1,
    dmg: 3,
    sc: 1,
    skin: [104, 134, 94],
    cl: 'civ',
    xp: 5,
    w: 44,
    bleed: 0.3,
    inf: 0.12,
  },
  runner: {
    n: 'Zumbi corredor',
    hp: 14,
    sp: 4.7,
    dmg: 2.5,
    sc: 0.96,
    skin: [142, 146, 118],
    cl: 'sport',
    xp: 6,
    w: 20,
    bleed: 0.25,
    inf: 0.1,
    lean: 0.25,
  },
  brute: {
    n: 'Brutamonte',
    hp: 64,
    sp: 1.75,
    dmg: 7,
    sc: 1.38,
    skin: [100, 116, 86],
    cl: 'work',
    xp: 16,
    w: 7,
    bleed: 0.6,
    inf: 0.15,
    kb: 0.35,
  },
  toxic: {
    n: 'Zumbi tóxico',
    hp: 24,
    sp: 2.2,
    dmg: 3,
    sc: 1,
    skin: [118, 170, 58],
    cl: 'haz',
    xp: 8,
    w: 12,
    bleed: 0.15,
    inf: 1,
    tox: 1,
  },
  soldier: {
    n: 'Soldado zumbi',
    hp: 34,
    sp: 2.35,
    dmg: 4,
    sc: 1.02,
    skin: [118, 128, 104],
    cl: 'mil',
    xp: 10,
    w: 9,
    bleed: 0.35,
    inf: 0.12,
    armor: 0.35,
  },
  cop: {
    n: 'Policial zumbi',
    hp: 26,
    sp: 2.45,
    dmg: 3.5,
    sc: 1,
    skin: [126, 138, 112],
    cl: 'cop',
    xp: 8,
    w: 8,
    bleed: 0.3,
    inf: 0.12,
  },
};
const ZTX = {};
function zTex(key, w, h, draw) {
  if (ZTX[key]) return ZTX[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.__cv = c;
  return (ZTX[key] = t);
}
function zR(s) {
  let a = s | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const zrgb = (c, k) =>
  `rgb(${Math.max(0, Math.min(255, (c[0] * k) | 0))},${Math.max(0, Math.min(255, (c[1] * k) | 0))},${Math.max(0, Math.min(255, (c[2] * k) | 0))})`;
function zNoiseFill(g, w, h, base, v, r) {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      g.fillStyle = zrgb(base, 1 + (r() - 0.5) * v);
      g.fillRect(x, y, 1, 1);
    }
}
function zBlood(g, w, h, r, n, drip) {
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * w),
      y = Math.floor(r() * h * 0.8),
      s = 1 + Math.floor(r() * 3);
    g.fillStyle = r() < 0.5 ? '#5a0808' : '#7a0e0e';
    g.fillRect(x, y, s, s);
    if (drip && r() < 0.6) {
      g.fillStyle = '#4a0606';
      g.fillRect(x + Math.floor(s / 2), y + s, 1, 2 + Math.floor(r() * 5));
    }
  }
}
const ZCL = {
  civ: [
    [70, 90, 140],
    [150, 60, 50],
    [90, 110, 70],
    [200, 190, 170],
    [60, 60, 70],
  ],
  sport: [
    [200, 60, 40],
    [40, 90, 180],
    [230, 230, 230],
    [40, 40, 40],
  ],
  work: [
    [200, 130, 40],
    [70, 80, 110],
  ],
  haz: [[210, 190, 40]],
  mil: [[86, 96, 64]],
  cop: [[30, 44, 80]],
};
const ZPN = {
  civ: [
    [50, 60, 100],
    [60, 55, 50],
    [90, 80, 60],
  ],
  sport: [
    [40, 40, 50],
    [60, 60, 140],
  ],
  work: [[60, 70, 100]],
  haz: [[200, 180, 40]],
  mil: [[76, 84, 58]],
  cop: [[26, 32, 56]],
};
function zLook(v, seed) {
  const d = ZV[v],
    r = zR(seed * 7919 + v.length * 131),
    cl = ZCL[d.cl][Math.floor(r() * ZCL[d.cl].length)],
    pn = ZPN[d.cl][Math.floor(r() * ZPN[d.cl].length)],
    sk = d.skin,
    key = v + seed;
  const face = zTex(key + 'f', 16, 16, (g, w, h) => {
    zNoiseFill(g, w, h, sk, 0.22, r);
    /* olhos fundos */ g.fillStyle = '#1a1a12';
    g.fillRect(3, 6, 4, 3);
    g.fillRect(9, 6, 4, 3);
    g.fillStyle = d.tox ? '#c8ff3a' : v === 'runner' ? '#ff3a2a' : '#d8d0a0';
    g.fillRect(4, 7, 2, 1);
    g.fillRect(10, 7, 2, 1);
    g.fillStyle = zrgb(sk, 0.6);
    g.fillRect(7, 9, 2, 2);
    /* boca rasgada */ g.fillStyle = '#2a0a08';
    g.fillRect(4, 12, 8, 2);
    g.fillStyle = '#d8d0b0';
    g.fillRect(5, 12, 1, 1);
    g.fillRect(8, 12, 1, 1);
    g.fillRect(10, 13, 1, 1);
    zBlood(g, w, h, r, 6, 1);
    g.fillStyle = '#6a0a0a';
    g.fillRect(4, 14, 8, 1);
    if (d.cl === 'mil') {
      g.fillStyle = '#4a5634';
      g.fillRect(0, 0, 16, 4);
    }
    if (d.cl === 'cop') {
      g.fillStyle = '#1a2442';
      g.fillRect(0, 0, 16, 3);
      g.fillStyle = '#d8b030';
      g.fillRect(7, 1, 2, 1);
    }
    if (d.cl === 'haz') {
      g.fillStyle = 'rgba(200,230,255,.35)';
      g.fillRect(2, 4, 12, 9);
      g.fillStyle = '#2a2a2a';
      g.fillRect(5, 13, 6, 2);
    }
  });
  const head = zTex(key + 'h', 16, 16, (g, w, h) => {
    zNoiseFill(g, w, h, sk, 0.22, r);
    g.fillStyle = zrgb([40, 32, 24], 1);
    for (let i = 0; i < 10; i++) g.fillRect(Math.floor(r() * 16), Math.floor(r() * 5), 2, 1);
    zBlood(g, w, h, r, 4, 1);
    if (d.cl === 'mil') {
      g.fillStyle = '#4a5634';
      g.fillRect(0, 0, 16, 5);
    }
    if (d.cl === 'cop') {
      g.fillStyle = '#1a2442';
      g.fillRect(0, 0, 16, 4);
    }
  });
  const top = zTex(key + 't', 16, 16, (g, w, h) => {
    zNoiseFill(g, w, h, d.cl === 'mil' ? [74, 86, 52] : d.cl === 'cop' ? [26, 36, 66] : [52, 40, 30], 0.3, r);
    if (r() < 0.5) {
      g.fillStyle = zrgb(sk, 0.9);
      g.fillRect(4, 4, 6, 5);
      zBlood(g, w, h, r, 4);
    }
  });
  const body = zTex(key + 'b', 16, 24, (g, w, h) => {
    zNoiseFill(g, w, h, cl, 0.25, r);
    if (d.cl === 'mil') {
      for (let i = 0; i < 40; i++) {
        g.fillStyle = ['#3a4628', '#6a7448', '#2a3020'][Math.floor(r() * 3)];
        g.fillRect(Math.floor(r() * 14), Math.floor(r() * 22), 2 + Math.floor(r() * 2), 2);
      }
      g.fillStyle = '#2a3020';
      g.fillRect(0, 14, 16, 2);
    }
    if (d.cl === 'cop') {
      g.fillStyle = '#d8b030';
      g.fillRect(3, 5, 2, 2);
      g.fillStyle = '#111';
      g.fillRect(0, 15, 16, 2);
      g.fillStyle = '#d8d8d8';
      g.fillRect(10, 5, 3, 1);
    }
    if (d.cl === 'haz') {
      g.fillStyle = '#2a2a2a';
      g.fillRect(0, 9, 16, 1);
      g.fillRect(0, 18, 16, 1);
      g.fillStyle = '#111';
      g.fillRect(6, 3, 4, 3);
      g.fillStyle = '#f0d020';
      g.fillRect(7, 4, 2, 1);
    }
    if (d.cl === 'work') {
      g.fillStyle = '#d8d8d8';
      g.fillRect(0, 8, 16, 1);
      g.fillRect(0, 13, 16, 1);
    }
    /* rasgos mostrando a pele e ferida */ for (let i = 0; i < 3; i++) {
      const x = Math.floor(r() * 12),
        y = Math.floor(r() * 18),
        ww = 2 + Math.floor(r() * 4),
        hh = 1 + Math.floor(r() * 3);
      g.fillStyle = zrgb(sk, 0.95);
      g.fillRect(x, y, ww, hh);
      g.fillStyle = '#5a0a0a';
      g.fillRect(x + 1, y, 1, hh);
    }
    zBlood(g, w, h, r, 18, 1);
    if (d.tox) {
      g.fillStyle = '#9af02a';
      for (let i = 0; i < 6; i++) g.fillRect(Math.floor(r() * 15), Math.floor(r() * 22), 1, 1);
    }
  });
  const arm = zTex(key + 'a', 8, 24, (g, w, h) => {
    zNoiseFill(g, w, h, sk, 0.2, r);
    g.fillStyle = zrgb(cl, 1);
    g.fillRect(0, 0, 8, v === 'runner' ? 6 : 10);
    if (d.cl === 'haz') {
      g.fillStyle = zrgb(cl, 1);
      g.fillRect(0, 0, 8, 20);
      g.fillStyle = '#2a2a2a';
      g.fillRect(0, 20, 8, 4);
    }
    zBlood(g, w, h, r, 9, 1);
    g.fillStyle = '#2a1a12';
    g.fillRect(0, 22, 8, 2);
  });
  const leg = zTex(key + 'l', 8, 24, (g, w, h) => {
    zNoiseFill(g, w, h, pn, 0.25, r);
    g.fillStyle = '#1e1a16';
    g.fillRect(0, 20, 8, 4);
    if (r() < 0.6) {
      g.fillStyle = zrgb(sk, 0.95);
      g.fillRect(1, 8 + Math.floor(r() * 6), 4, 3);
    }
    zBlood(g, w, h, r, 6, 1);
  });
  return { face, head, top, body, arm, leg };
}
function buildZ(v, seed) {
  const d = ZV[v],
    L = zLook(v, seed),
    g = new THREE.Group(),
    legs = [],
    arms = [],
    M = (t) => TM(t);
  const hm = [M(L.head), M(L.head), M(L.top), M(L.head), M(L.face), M(L.head)];
  const body = tbox(0.5, 0.72, 0.28, M(L.body), 0, 1.06, 0, g);
  const head = tbox(0.5, 0.5, 0.5, hm, 0, 1.67, 0, g);
  head.rotation.z = ((seed % 5) - 2) * 0.06;
  head.rotation.x = v === 'runner' ? 0.25 : 0.08;
  [-1, 1].forEach((sd) => {
    const a = tlimb(g, 0.22, 0.68, 0.22, M(L.arm), sd * 0.36, 1.4, 0);
    a.rotation.x = v === 'runner' ? -0.7 : v === 'brute' ? -1.1 : -1.35 - ((seed + sd) % 3) * 0.08;
    a.rotation.z = sd * 0.06;
    arms.push(a);
    legs.push(tlimb(g, 0.24, 0.7, 0.24, M(L.leg), sd * 0.13, 0.7, 0));
  });
  if (d.cl === 'mil') {
    const hm2 = new THREE.MeshBasicMaterial({ color: 0x4a5634 });
    tbox(0.56, 0.16, 0.56, hm2, 0, 1.97, 0, g);
    const vest = new THREE.MeshBasicMaterial({ color: 0x3a4428 });
    tbox(0.54, 0.4, 0.33, vest, 0, 1.18, 0, g);
  }
  if (d.cl === 'cop') {
    tbox(0.54, 0.1, 0.54, new THREE.MeshBasicMaterial({ color: 0x1a2442 }), 0, 1.95, 0, g);
    tbox(0.58, 0.04, 0.58, new THREE.MeshBasicMaterial({ color: 0x111111 }), 0, 1.9, 0.03, g);
  }
  if (d.cl === 'haz') {
    tbox(0.4, 0.22, 0.18, new THREE.MeshBasicMaterial({ color: 0x2a2a2a }), 0, 1.55, 0.3, g);
  }
  if (d.sc !== 1) g.scale.setScalar(d.sc);
  return { g, legs, arms };
}

/* ---------- 3) SÓ ZUMBIS NO MODO ZUMBI ---------- */
function zPickV() {
  let t = 0;
  for (const k in ZV) t += ZV[k].w;
  let r = Math.random() * t;
  for (const k in ZV) {
    r -= ZV[k].w;
    if (r <= 0) return k;
  }
  return 'walker';
}
function zMake(m, v) {
  const d = ZV[v];
  m.zv = v;
  m.s = Object.assign({}, SPEC.zombie, {
    hp: d.hp,
    sp: d.sp,
    dmg: d.dmg,
    xp: d.xp,
    w: 0.6 * d.sc,
    h: 1.8 * d.sc,
  });
  m.hp = d.hp;
  m.w = m.s.w;
  m.h = m.s.h;
  const b = buildZ(v, Math.floor(Math.random() * 6));
  b.g.rotation.order = 'YXZ';
  b.g.traverse((o) => {
    if (o.isMesh) o.layers.enable(2);
  });
  SC.remove(m.g);
  m.g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
  });
  SC.add(b.g);
  m.g = b.g;
  m.legs = b.legs;
  m.arms = b.arms;
  b.g.position.set(m.x, m.y, m.z);
  return m;
}
const _spawnMob13 = spawnMob;
spawnMob = function (type, x, y, z, o) {
  if (G.zm && G.dim === 0 && !(o && o.zAllow)) {
    if (type !== 'zombie' && type !== 'skeleton' && type !== 'creeper' && type !== 'spider') return null;
    if (!(o && o.zv) && zCount() >= zCap()) return null;
    try {
      MANUAL = performance.now();
    } catch (e) {} /* zumbi do apocalipse anda de dia também */
    const m = _spawnMob13('zombie', x, y, z, o);
    if (m) MXsafe(() => zMake(m, (o && o.zv) || zPickV()), 'zumbi');
    return m;
  }
  const m = _spawnMob13.apply(this, arguments);
  if (m && o && o.zv) MXsafe(() => zMake(m, o.zv), 'zumbi');
  return m;
};
function zCount() {
  let n = 0;
  for (const m of MOBS) if (m.zv) n++;
  return n;
}
function zCap() {
  const base = CFG.q === 'min' ? 14 : CFG.q === 'low' ? 20 : 28;
  return base + (mxNight() ? 8 : 0);
}
/* dano: blindagem do soldado, empurrão menor no brutamonte */
const _hurtMob13 = hurtMob;
hurtMob = function (m, dmg, kx, kz) {
  const d = m && m.zv && ZV[m.zv];
  if (d && d.armor) dmg *= 1 - d.armor;
  const r = _hurtMob13.call(this, m, dmg, kx, kz);
  if (d && d.kb && !m.dead) {
    m.vx *= d.kb;
    m.vz *= d.kb;
    m.vy = Math.min(m.vy, 2);
  }
  if (d) {
    m.zr = Math.max(m.zr || 0, 10);
    if (MOBS.includes(m)) zBloodFx(m.x, m.y + m.h * 0.6, m.z, 4);
  }
  return r;
};
const _killMob13 = killMob;
killMob = function (m, byPlayer) {
  if (m && m.zv) {
    MXsafe(() => {
      zBloodFx(m.x, m.y + 0.6, m.z, 12);
      zPool(m.x, m.y, m.z);
      if (byPlayer) zKill(m);
    }, 'zmorte');
  }
  return _killMob13.apply(this, arguments);
};
function zBloodFx(x, y, z, n) {
  for (let i = 0; i < n; i++)
    FXP.emit('nrm', {
      x,
      y,
      z,
      vx: rr(-1.8, 1.8),
      vy: rr(0.4, 3),
      vz: rr(-1.8, 1.8),
      g: 15,
      life: rr(0.5, 1),
      s0: rr(0.05, 0.12),
      s1: 0.04,
      c0: [0.5, 0.02, 0.02],
      c1: [0.28, 0, 0],
      a0: 1,
      a1: 0.85,
      wat: 1,
    });
}
const ZPOOL = [];
let zPoolM = null;
function zPool(x, y, z) {
  if (!zPoolM) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * 6.28,
        r = Math.random() * 14;
      const gr = g.createRadialGradient(
        32 + Math.cos(a) * r,
        32 + Math.sin(a) * r,
        0,
        32 + Math.cos(a) * r,
        32 + Math.sin(a) * r,
        8 + Math.random() * 12,
      );
      gr.addColorStop(0, 'rgba(90,4,4,.95)');
      gr.addColorStop(0.7, 'rgba(70,2,2,.8)');
      gr.addColorStop(1, 'rgba(60,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    }
    zPoolM = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  }
  let gy = Math.floor(y);
  while (gy > 1 && !solidAt(Math.floor(x), gy - 1, Math.floor(z))) gy--;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), zPoolM);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = Math.random() * 6;
  m.position.set(x, gy + 0.02, z);
  m.renderOrder = 3;
  SC.add(m);
  ZPOOL.push({ m, t: 0 });
  if (ZPOOL.length > 24) {
    const o = ZPOOL.shift();
    SC.remove(o.m);
    o.m.geometry.dispose();
  }
}
function zKill(m) {
  P.zs.kills = (P.zs.kills || 0) + 1;
  const v = m.zv,
    r = Math.random();
  let got = '';
  const add = (id, n) => {
    if (give(id, n, 0) === 0) got += (got ? ', ' : '') + n + '× ' + IT[id].name;
  };
  if (v === 'soldier') {
    if (r < 0.55) add(365, 6 + ri(14));
    if (Math.random() < 0.08) zGiveGun(['Fuzis', 'Submetralhadoras']);
    if (Math.random() < 0.12) add(350, 1);
    if (Math.random() < 0.08) add(300, 1);
  } else if (v === 'cop') {
    if (r < 0.45) add(365, 4 + ri(8));
    if (Math.random() < 0.07) zGiveGun(['Pistolas']);
    if (Math.random() < 0.1) add(350, 1);
  } else if (v === 'toxic') {
    if (r < 0.15) add(351, 1);
  } else if (r < 0.07) add([330, 338, 335, 356, 350][ri(5)], 1);
  if (got) toast('🧟 Saqueou: ' + got);
  hudKey = '';
}
function zGiveGun(cats) {
  const L = [];
  cats.forEach((c) => (GCAT[c] || []).forEach((id) => L.push(id)));
  if (!L.length) return;
  const id = L[ri(L.length)],
    g = GUNS[id];
  const left = give(id, 1, 0);
  if (left === 0) {
    const s = P.inv.find((q) => q && q.id === id && q.a == null);
    if (s) s.a = Math.floor(g.mag * rr(0.1, 0.6));
  }
  toast('🔫 Achou: ' + g.n);
}
/* barulho atrai zumbis de longe */
function zNoise(x, z, r) {
  for (const m of MOBS)
    if (m.zv && Math.hypot(m.x - x, m.z - z) < r) {
      m.zr = 12;
      m.angry = 12;
    }
}

/* ---------- 4) MUNDO APOCALÍPTICO: geração ---------- */
function zHash(a, b, c) {
  let h =
    Math.imul(a | 0, 374761393) ^
    Math.imul(b | 0, 668265263) ^
    Math.imul(c | 0, 1274126177) ^
    Math.imul(SEED | 0, 1013904223);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const ZLEAF = new Set([9, 30, 72, 73, 74, 75]),
  ZFLOW = new Set([25, 26, 116, 117, 118, 119, 145]),
  ZGRASS = new Set([24, 80, 242]),
  ZSTREET = new Set([37, 38, 40, 56]),
  ZWALL = new Set([39, 41, 44, 47, 48, 49, 50, 86]);
const LOOT = {
  house: [
    [335, 1, 2, 0.45],
    [336, 1, 2, 0.3],
    [337, 1, 1, 0.25],
    [338, 1, 3, 0.4],
    [339, 1, 2, 0.25],
    [341, 1, 2, 0.3],
    [342, 1, 3, 0.3],
    [345, 1, 1, 0.25],
    [346, 1, 2, 0.25],
    [330, 1, 2, 0.5],
    [331, 1, 3, 0.4],
    [332, 1, 2, 0.3],
    [334, 1, 1, 0.2],
    [350, 1, 2, 0.35],
    [351, 1, 1, 0.18],
    [352, 1, 2, 0.25],
    [356, 1, 3, 0.4],
    [354, 1, 1, 0.12],
    [310, 1, 1, 0.1],
    [311, 1, 1, 0.05],
    [313, 1, 1, 0.08],
    [316, 1, 1, 0.07],
    [365, 6, 16, 0.12],
    [140, 1, 3, 0.25],
    [150, 1, 1, 0.1],
    [360, 1, 1, 0.05],
    ['gun:Pistolas', 1, 1, 0.04],
  ],
  shop: [
    [330, 2, 6, 0.8],
    [331, 2, 6, 0.7],
    [332, 1, 4, 0.6],
    [333, 1, 3, 0.4],
    [334, 1, 3, 0.4],
    [335, 1, 4, 0.6],
    [336, 1, 4, 0.5],
    [337, 1, 3, 0.4],
    [338, 2, 5, 0.6],
    [339, 1, 4, 0.5],
    [340, 1, 4, 0.5],
    [341, 1, 4, 0.5],
    [342, 1, 4, 0.5],
    [343, 1, 3, 0.3],
    [345, 1, 2, 0.4],
    [346, 1, 3, 0.4],
    [356, 1, 2, 0.2],
  ],
  city: [
    [330, 1, 3, 0.5],
    [331, 1, 3, 0.4],
    [335, 1, 2, 0.35],
    [338, 1, 3, 0.35],
    [339, 1, 2, 0.3],
    [342, 1, 2, 0.3],
    [350, 1, 3, 0.4],
    [351, 1, 2, 0.25],
    [352, 1, 2, 0.3],
    [353, 1, 1, 0.08],
    [356, 1, 3, 0.3],
    [365, 8, 24, 0.25],
    [300, 1, 2, 0.06],
    [301, 1, 2, 0.06],
    [312, 1, 1, 0.05],
    [315, 1, 1, 0.03],
    [314, 1, 1, 0.03],
    ['gun:Pistolas', 1, 1, 0.1],
    ['gun:Submetralhadoras', 1, 1, 0.05],
    ['gun:Escopetas', 1, 1, 0.05],
    [360, 1, 1, 0.06],
  ],
  mil: [
    [365, 20, 60, 0.9],
    [344, 1, 3, 0.6],
    [330, 1, 3, 0.5],
    [350, 1, 4, 0.5],
    [353, 1, 1, 0.3],
    [351, 1, 2, 0.3],
    [300, 1, 3, 0.4],
    [301, 1, 2, 0.25],
    ['gun:Fuzis', 1, 1, 0.55],
    ['gun:Submetralhadoras', 1, 1, 0.3],
    ['gun:Escopetas', 1, 1, 0.25],
    ['gun:Precisão', 1, 1, 0.12],
    ['gun:Metralhadoras', 1, 1, 0.06],
    ['gun:Especiais', 1, 1, 0.05],
    [360, 1, 1, 0.2],
    [315, 1, 1, 0.06],
  ],
  med: [
    [350, 2, 6, 0.8],
    [351, 1, 4, 0.7],
    [352, 1, 4, 0.6],
    [353, 1, 2, 0.4],
    [354, 1, 3, 0.5],
    [356, 1, 4, 0.4],
    [330, 1, 3, 0.4],
  ],
  police: [
    [365, 10, 30, 0.8],
    ['gun:Pistolas', 1, 1, 0.5],
    ['gun:Escopetas', 1, 1, 0.3],
    ['gun:Revólveres', 1, 1, 0.25],
    [350, 1, 3, 0.4],
    [352, 1, 2, 0.3],
    [313, 1, 1, 0.2],
    [331, 1, 2, 0.3],
  ],
};
function zLoot(kind, r) {
  const sl = Array(27).fill(null),
    T = LOOT[kind];
  let n = 0;
  for (const [id, a, b, p] of T) {
    if (r() > p) continue;
    let i = Math.floor(r() * 27),
      tries = 0;
    while (sl[i] && tries < 27) {
      i = (i + 1) % 27;
      tries++;
    }
    if (sl[i]) break;
    if (typeof id === 'string') {
      const L = GCAT[id.slice(4)] || [];
      if (!L.length) continue;
      const gid = L[Math.floor(r() * L.length)],
        g = GUNS[gid];
      sl[i] = { id: gid, n: 1, d: 0, a: Math.floor(g.mag * (0.1 + r() * 0.6)) };
      n++;
      continue;
    }
    if (!IT[id] && !BD[id]) continue;
    sl[i] = { id, n: Math.min(maxStack(id), a + Math.floor(r() * (b - a + 1))), d: 0 };
    n++;
  }
  if (!n) sl[Math.floor(r() * 27)] = { id: [330, 338, 356][Math.floor(r() * 3)], n: 1, d: 0 };
  return sl;
}
function zChest(ch, lx, y, lz, kind, r) {
  const d = ch.d,
    X = ch.cx * 16 + lx,
    Z = ch.cz * 16 + lz;
  d[lx + lz * 16 + y * 256] = B.CHEST;
  const k = bk(X, y, Z);
  if (!ents.has(k)) ents.set(k, { type: 'chest', slots: zLoot(kind, r) });
  metaB.set(k, ri4(r));
}
const ri4 = (r) => [0, 1, 4, 5][Math.floor(r() * 4)];
function zPost(ch) {
  const d = ch.d,
    cx = ch.cx,
    cz = ch.cz,
    ox = cx * 16,
    oz = cz * 16,
    r = zR(Math.floor(zHash(cx, cz, 77) * 4294967296)),
    I = (x, y, z) => x + z * 16 + y * 256,
    get = (x, y, z) => (x < 0 || z < 0 || x > 15 || z > 15 || y < 0 || y >= WH ? 0 : d[I(x, y, z)]),
    set = (x, y, z, v) => {
      if (x < 0 || z < 0 || x > 15 || z > 15 || y < 1 || y >= WH) return;
      const c = d[I(x, y, z)];
      if (c === B.BEDROCK) return;
      d[I(x, y, z)] = v;
    };
  const urb = cityK(ox + 8, oz + 8) > 0.3,
    LKR = P.zs && P.zs.v16 ? 0.42 : 0.72;
  /* vegetação seca, árvores mortas, chão de terra batida (na cidade nova a vegetação fica verde e tomando conta) */
  const V20 = urb && P.zs && P.zs.v20;
  if (!V20)
    for (let z = 0; z < 16; z++)
      for (let x = 0; x < 16; x++) {
        const wx = ox + x,
          wz = oz + z,
          bar = fbm(wx * 0.03 + 91, wz * 0.03 - 17, 2);
        for (let y = WH - 1; y > 0; y--) {
          const id = d[I(x, y, z)];
          if (!id) continue;
          if (ZLEAF.has(id)) {
            if (zHash(wx, y, wz) < LKR) d[I(x, y, z)] = 0;
            continue;
          }
          const gnd = () => {
            const u = y > 0 ? d[I(x, y - 1, z)] : 0;
            return u > 0 && BD[u] && BD[u].solid && !ZLEAF.has(u) && !BD[u].tr;
          };
          if (id === B.VINE) {
            d[I(x, y, z)] = 0;
            continue;
          }
          if (ZFLOW.has(id)) {
            d[I(x, y, z)] = zHash(wx, y, wz) < 0.35 && gnd() ? B.DRYGRASS : 0;
            continue;
          }
          if (ZGRASS.has(id) || id === B.BUSH) {
            d[I(x, y, z)] = zHash(wx, y, wz) < 0.5 && gnd() ? B.DRYGRASS : 0;
            continue;
          }
          if (id === B.WHEAT) {
            d[I(x, y, z)] = zHash(wx, y, wz) < 0.4 && gnd() ? B.DRYGRASS : 0;
            continue;
          }
          if (id === B.FARMLAND) {
            d[I(x, y, z)] = B.DIRT;
            continue;
          }
          if (id === B.GRASS) {
            d[I(x, y, z)] =
              bar > 0.6 ? (zHash(wx, 1, wz) < 0.5 ? B.DIRT : B.MUD) : bar > 0.53 ? B.DIRT : B.GRASS_DRY;
            if (!urb && zHash(wx, 2, wz) < 0.012 && get(x, y + 1, z) === 0) set(x, y + 1, z, B.LITTER);
            if (!urb && zHash(wx, 3, wz) < 0.004 && get(x, y + 1, z) === 0) {
              /* osso/entulho */ set(x, y + 1, z, B.GRAVEL);
            }
          }
          if (BD[id] && BD[id].solid && !ZLEAF.has(id)) break;
        }
      }
  /* cidade: vidros quebrados, buracos de explosão, prédios desabando, entulho, carros queimados e baús de saque */
  if (V20) return;
  if (urb) {
    let wallN = 0;
    for (let i = 0; i < d.length; i++) {
      const v = d[i];
      if (v === B.GLASS || v === B.WINDOW) {
        if (zHash(i, ox, oz) < 0.72) d[i] = 0;
      } else if (ZWALL.has(v)) {
        wallN++;
        if (zHash(i, oz, ox) < 0.035) d[i] = zHash(i, 1, 1) < 0.5 ? B.COBBLE : B.GRAVEL;
      }
    }
    const nc = wallN > 200 ? 1 + Math.floor(r() * 3) : r() < 0.4 ? 1 : 0;
    for (let k = 0; k < nc; k++) {
      const x0 = Math.floor(r() * 16),
        z0 = Math.floor(r() * 16);
      let top = 0;
      for (let y = WH - 1; y > 0; y--)
        if (d[I(x0, y, z0)]) {
          top = y;
          break;
        }
      if (top < CITY_H + 3) continue;
      const y0 = CITY_H + 3 + Math.floor(r() * Math.max(1, top - CITY_H - 2)),
        R = 2.4 + r() * 2.6;
      for (let y = Math.floor(y0 - R); y <= y0 + R; y++)
        for (let z = Math.floor(z0 - R); z <= z0 + R; z++)
          for (let x = Math.floor(x0 - R); x <= x0 + R; x++) {
            const dd = Math.hypot(x - x0, (y - y0) * 1.1, z - z0);
            if (dd <= R * (0.82 + zHash(x + ox, y, z + oz) * 0.3)) set(x, y, z, 0);
          }
      /* topo desabado */ if (top > CITY_H + 16 && r() < 0.5) {
        const cut = top - 3 - Math.floor(r() * 8);
        for (let z = 0; z < 16; z++)
          for (let x = 0; x < 16; x++) {
            const yy = cut + Math.floor((x * 0.4 + z * 0.25) * (r() < 0.5 ? 1 : -1));
            for (let y = Math.max(CITY_H + 6, yy); y < WH; y++)
              if (get(x, y, z) && zHash(x + ox, y, z + oz) < 0.85) set(x, y, z, 0);
          }
      }
    }
    for (let z = 0; z < 16; z++)
      for (let x = 0; x < 16; x++) {
        const g0 = get(x, CITY_H, z);
        if (!ZSTREET.has(g0) || get(x, CITY_H + 1, z)) continue;
        const h = zHash(ox + x, 7, oz + z);
        if (h < 0.045) set(x, CITY_H + 1, z, B.LITTER);
        else if (h < 0.065) {
          set(x, CITY_H + 1, z, h < 0.055 ? B.COBBLE : B.GRAVEL);
          if (h < 0.05) set(x, CITY_H + 2, z, B.GRAVEL);
        }
      }
    if (r() < 0.35) {
      /* carro queimado */ const ax = r() < 0.5,
        x0 = 2 + Math.floor(r() * 10),
        z0 = 2 + Math.floor(r() * 10);
      let ok = true;
      for (let a = 0; a < 4 && ok; a++)
        for (let b = 0; b < 2 && ok; b++) {
          const x = ax ? x0 + a : x0 + b,
            z = ax ? z0 + b : z0 + a;
          if (!ZSTREET.has(get(x, CITY_H, z)) || get(x, CITY_H + 1, z)) ok = false;
        }
      if (ok) {
        for (let a = 0; a < 4; a++)
          for (let b = 0; b < 2; b++) {
            const x = ax ? x0 + a : x0 + b,
              z = ax ? z0 + b : z0 + a;
            set(x, CITY_H + 1, z, B.METAL);
            if (a > 0 && a < 3) set(x, CITY_H + 2, z, r() < 0.7 ? B.METAL : B.BLACKGLOSS || B.METAL);
          }
        if (r() < 0.4) {
          const a = 1 + Math.floor(r() * 2),
            x = ax ? x0 + a : x0,
            z = ax ? z0 : z0 + a;
          set(x, CITY_H + 2, z, 0);
          zChest(ch, x, CITY_H + 1, z, r() < 0.5 ? 'police' : 'city', r);
        }
      }
    }
    /* saque dentro dos prédios: chão firme, teto em cima e parede do lado */
    const cand = [];
    for (let z = 1; z < 15; z++)
      for (let x = 1; x < 15; x++)
        for (let y = CITY_H + 1; y < WH - 3; y++) {
          if (get(x, y, z) || get(x, y + 1, z)) continue;
          const f = get(x, y - 1, z);
          if (!f || !BD[f] || !BD[f].solid || ZLEAF.has(f)) continue;
          let ceil = false;
          for (let k = 2; k < 7; k++)
            if (get(x, y + k, z) && BD[get(x, y + k, z)].solid) {
              ceil = true;
              break;
            }
          if (!ceil) continue;
          if (
            (BD[get(x + 1, y, z)] || {}).solid ||
            (BD[get(x - 1, y, z)] || {}).solid ||
            (BD[get(x, y, z + 1)] || {}).solid ||
            (BD[get(x, y, z - 1)] || {}).solid
          )
            cand.push([x, y, z]);
        }
    const nl = Math.min(cand.length, wallN > 300 ? 3 : 2);
    for (let k = 0; k < nl; k++) {
      const c = cand.splice(Math.floor(r() * cand.length), 1)[0];
      if (!c) break;
      const roll = r();
      zChest(
        ch,
        c[0],
        c[1],
        c[2],
        roll < 0.12 ? 'med' : roll < 0.2 ? 'police' : roll < 0.3 ? 'shop' : 'city',
        r,
      );
    }
    return;
  }
  /* campo: casas em ruínas, mercadinhos, acampamentos militares, carros abandonados */
  const h = zHash(cx, cz, 991);
  if (h > 0.2) return;
  let mn = 99,
    mx = 0;
  for (let z = 3; z < 13; z++)
    for (let x = 3; x < 13; x++) {
      let t = 0;
      for (let y = WH - 2; y > 0; y--) {
        const v = d[I(x, y, z)];
        if (v && BD[v].solid && !ZLEAF.has(v) && v !== B.LOG) {
          t = y;
          break;
        }
      }
      mn = Math.min(mn, t);
      mx = Math.max(mx, t);
    }
  if (mx - mn > 3 || mn <= SEA || get(8, mn + 1, 8) === B.WATER) return;
  const y0 = mn;
  if (h < 0.1) zHouse(ch, y0, r, get, set);
  else if (h < 0.135) zShop(ch, y0, r, get, set);
  else if (h < 0.16) zCamp(ch, y0, r, get, set);
  else zWreck(ch, y0, r, get, set);
}
function zFlat(x0, z0, x1, z1, y0, get, set, fl) {
  for (let z = z0; z <= z1; z++)
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y > y0 - 4; y--) if (!get(x, y, z) || !BD[get(x, y, z)].solid) set(x, y, z, B.DIRT);
      set(x, y0, z, fl);
      for (let y = y0 + 1; y < y0 + 8; y++) set(x, y, z, 0);
    }
}
function zHouse(ch, y0, r, get, set) {
  const W = [B.BRICK, B.PLASTER, B.PLANKS, B.COBBLE, B.PLASTER_Y, B.PLASTER_B][Math.floor(r() * 6)],
    x0 = 3,
    z0 = 3,
    x1 = 12,
    z1 = 11,
    H = 4;
  zFlat(x0 - 1, z0 - 1, x1 + 1, z1 + 1, y0, get, set, B.GRAVEL);
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y0, z, B.PLANKS);
  for (let y = y0 + 1; y <= y0 + H; y++)
    for (let z = z0; z <= z1; z++)
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (!edge) continue;
        const top = (y - y0) / H;
        if (r() < 0.12 + top * 0.35) continue;
        const win =
          y === y0 + 2 &&
          (((x - x0) % 3 === 2 && (z === z0 || z === z1)) || ((z - z0) % 3 === 2 && (x === x0 || x === x1)));
        set(x, y, z, win ? (r() < 0.25 ? B.WINDOW : 0) : W);
      }
  /* porta */ set(7, y0 + 1, z0, 0);
  set(7, y0 + 2, z0, 0);
  set(8, y0 + 1, z0, 0);
  /* paredes internas */ for (let y = y0 + 1; y <= y0 + 3; y++)
    for (let z = z0 + 1; z < z1; z++) if (z !== z0 + 3 && r() > 0.25) set(8, y, z, W);
  /* telhado meio desabado */ for (let z = z0 - 1; z <= z1 + 1; z++)
    for (let x = x0 - 1; x <= x1 + 1; x++)
      if (r() < 0.45) set(x, y0 + H + 1, z, r() < 0.75 ? B.ROOF : B.DARKWOOD);
  /* móveis, entulho e saque */ const fur = [
    B.BOOKSHELF,
    B.DTABLE,
    B.CHAIR,
    B.SOFA,
    B.WARDROBE,
    B.FRIDGE,
    B.STOVE,
  ];
  for (let i = 0; i < 4; i++) {
    const x = x0 + 1 + Math.floor(r() * (x1 - x0 - 1)),
      z = z0 + 1 + Math.floor(r() * (z1 - z0 - 1));
    if (!get(x, y0 + 1, z)) set(x, y0 + 1, z, fur[Math.floor(r() * fur.length)]);
  }
  for (let i = 0; i < 6; i++) {
    const x = x0 + Math.floor(r() * (x1 - x0 + 1)),
      z = z0 + Math.floor(r() * (z1 - z0 + 1));
    if (!get(x, y0 + 1, z)) set(x, y0 + 1, z, r() < 0.5 ? B.LITTER : B.GRAVEL);
  }
  const nc = 1 + (r() < 0.55 ? 1 : 0);
  for (let i = 0; i < nc; i++) {
    const x = x0 + 1 + Math.floor(r() * (x1 - x0 - 1)),
      z = z0 + 1 + Math.floor(r() * (z1 - z0 - 1));
    if (!get(x, y0 + 1, z)) zChest(ch, x, y0 + 1, z, r() < 0.12 ? 'med' : 'house', r);
  }
  if (r() < 0.3) {
    set(13, y0 + 1, 13, B.METAL);
    set(14, y0 + 1, 13, B.METAL);
    set(13, y0 + 1, 14, B.METAL);
  }
}
function zShop(ch, y0, r, get, set) {
  const x0 = 3,
    z0 = 4,
    x1 = 12,
    z1 = 11;
  zFlat(x0 - 2, z0 - 3, x1 + 2, z1 + 1, y0, get, set, B.CONCRETE);
  for (let z = z0 - 3; z < z0; z++) for (let x = x0 - 2; x <= x1 + 2; x++) set(x, y0, z, B.ASPHALT);
  for (let y = y0 + 1; y <= y0 + 4; y++)
    for (let z = z0; z <= z1; z++)
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (!edge) continue;
        if (z === z0 && y <= y0 + 3 && x > x0 && x < x1) {
          set(x, y, z, r() < 0.2 ? B.GLASS : 0);
          continue;
        }
        if (r() < 0.15 + (y - y0) * 0.06) continue;
        set(x, y, z, B.CONCRETE);
      }
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (r() < 0.6) set(x, y0 + 5, z, B.CONCRETE);
  for (let x = x0 + 2; x <= x1 - 2; x += 3) for (let z = z0 + 3; z < z1; z++) set(x, y0 + 1, z, B.BOOKSHELF);
  zChest(ch, x0 + 1, y0 + 1, z1 - 1, 'shop', r);
  zChest(ch, x1 - 1, y0 + 1, z0 + 2, r() < 0.3 ? 'med' : 'shop', r);
  if (r() < 0.5) zChest(ch, x0 + 4, y0 + 1, z1 - 1, 'shop', r);
  /* bomba de gasolina */ set(6, y0 + 1, z0 - 2, B.METAL);
  set(6, y0 + 2, z0 - 2, B.METAL);
  set(9, y0 + 1, z0 - 2, B.METAL);
  set(9, y0 + 2, z0 - 2, B.METAL);
  for (let x = 4; x <= 11; x++) set(x, y0 + 4, z0 - 2, r() < 0.7 ? B.METAL : 0);
}
function zCamp(ch, y0, r, get, set) {
  zFlat(2, 2, 13, 13, y0, get, set, B.GRAVEL);
  for (let z = 2; z <= 13; z++)
    for (let x = 2; x <= 13; x++) {
      const e = x === 2 || x === 13 || z === 2 || z === 13;
      if (e && !(x >= 7 && x <= 8 && z === 2) && r() < 0.85) {
        set(x, y0 + 1, z, B.SAND);
        if (r() < 0.5) set(x, y0 + 2, z, B.SAND);
      }
    }
  /* barracas */ for (const [a, b] of [
    [4, 5],
    [9, 9],
  ]) {
    for (let z = b; z < b + 3; z++) {
      for (let x = a; x < a + 3; x++) {
        set(x, y0 + 2, z, B.WOOL);
      }
      set(a - 1, y0 + 1, z, B.WOOL);
      set(a + 3, y0 + 1, z, B.WOOL);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = 4 + Math.floor(r() * 8),
      z = 4 + Math.floor(r() * 8);
    if (!get(x, y0 + 1, z)) zChest(ch, x, y0 + 1, z, i === 0 ? 'mil' : r() < 0.5 ? 'mil' : 'med', r);
  }
  set(11, y0 + 1, 4, B.BARNWOOD);
  set(12, y0 + 1, 4, B.BARNWOOD);
  set(11, y0 + 2, 4, B.BARNWOOD);
}
function zWreck(ch, y0, r, get, set) {
  const ax = r() < 0.5;
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 2; b++) {
      const x = ax ? 6 + a : 6 + b,
        z = ax ? 7 + b : 7 + a;
      set(x, y0 + 1, z, B.METAL);
      if (a > 0 && a < 3) set(x, y0 + 2, z, r() < 0.8 ? B.METAL : 0);
    }
  if (r() < 0.6) zChest(ch, ax ? 10 : 8, y0 + 1, ax ? 7 : 11, r() < 0.3 ? 'police' : 'house', r);
}
const _gen13 = genChunk;
genChunk = function (cx, cz) {
  const fresh = G.zm && G.dim === 0 && !savedChunks.has(ck(cx, cz));
  const ch = _gen13(cx, cz);
  if (fresh && ch && ch.d && !ch.zp) {
    ch.zp = 1;
    MXsafe(() => {
      zPost(ch);
      calcHM(ch);
    }, 'ruínas');
  }
  return ch;
};
/* nada de bicho/pessoa normal no modo zumbi (gente da cidade, carros, pássaros) */
if (typeof cityTick === 'function') {
  const _ct13 = cityTick;
  cityTick = function (dt) {
    if (G.zm) {
      if (CITY.npc.length) {
        for (const n of CITY.npc) if (n.g) SC.remove(n.g);
        CITY.npc.length = 0;
      }
      if (CITY.car && CITY.car.length) {
        for (const c of CITY.car) {
          if (c.g) SC.remove(c.g);
          if (c.mesh) SC.remove(c.mesh);
        }
        CITY.car.length = 0;
      }
      return;
    }
    return _ct13.apply(this, arguments);
  };
}

/* ---------- 5) NECESSIDADES: sede, fome, sangramento, infecção ---------- */
const ZS = { t: 0, bt: 0, it: 0, tt: 0, vom: 0, cough: 0, amb: 0, hordeT: 240, todP: 0.3, spT: 0 };
const _hurtP13 = hurtPlayer;
hurtPlayer = function (d, kx, kz) {
  const hp0 = P.hp;
  _hurtP13.apply(this, arguments);
  if (!G.zm || P.hp >= hp0 || G.zc.god) return;
  let best = null,
    bd = 3.4;
  for (const m of MOBS)
    if (m.zv) {
      const q = Math.hypot(m.x - P.x, m.z - P.z);
      if (q < bd) {
        bd = q;
        best = m;
      }
    }
  if (!best) return;
  const v = ZV[best.zv],
    z = P.zs;
  if (!G.zc.bleed && Math.random() < v.bleed && z.bl < 3) {
    z.bl++;
    toast(z.bl > 1 ? '🩸 Sangrando muito! Use bandagem' : '🩸 Você está sangrando! Use bandagem ou trapos');
  }
  if (!G.zc.bleed && z.imm <= 0 && Math.random() < v.inf) {
    z.inf = Math.min(100, z.inf + (v.tox ? 38 : 22));
    toast(
      v.tox ? '☣ Envenenado pelo zumbi tóxico! Tome antibiótico' : '☣ Mordida infectada! Tome antibiótico',
    );
  }
};
function zNeeds(dt) {
  const z = P.zs;
  if (G.mode !== 'survival' || P.dead) return;
  const run = inp.sprint && Math.hypot(P.vx, P.vz) > 4.5;
  if (!G.zc.needs) {
    const bi = biomeAt(P.x, P.z),
      hot = bi.temp > 0.6 && bi.hum < 0.46 ? 1.35 : 1;
    z.th = Math.max(0, z.th - dt * 0.021 * (run ? 1.7 : 1) * hot);
    P.food = Math.max(0, P.food - dt * 0.008 * (run ? 1.5 : 1));
  } else {
    z.th = 20;
    P.food = Math.max(P.food, 18);
  }
  if (z.th <= 0) {
    ZS.tt += dt;
    if (ZS.tt > 3) {
      ZS.tt = 0;
      zHurt(1, 'sede');
    }
  }
  if (z.bl > 0 && !G.zc.bleed) {
    ZS.bt += dt;
    if (ZS.bt > 4.5 / z.bl) {
      ZS.bt = 0;
      zHurt(1, 'sangue');
    }
    if (Math.random() < dt * 2.5 * z.bl)
      FXP.emit('nrm', {
        x: P.x + rr(-0.2, 0.2),
        y: P.y + rr(0.6, 1.1),
        z: P.z + rr(-0.2, 0.2),
        vy: -0.5,
        g: 12,
        life: 0.8,
        s0: 0.05,
        s1: 0.04,
        c0: [0.5, 0.02, 0.02],
        a0: 1,
        a1: 0.9,
        wat: 1,
      });
  } else if (G.zc.bleed) z.bl = 0;
  if (z.inf > 0 && !G.zc.bleed) {
    z.inf = Math.min(100, z.inf + dt * 0.35);
    if (z.inf > 30) {
      ZS.it += dt;
      if (ZS.it > (z.inf > 70 ? 4 : 7)) {
        ZS.it = 0;
        zHurt(1, 'infecção');
      }
    }
    if (z.inf > 55) {
      ZS.vom -= dt;
      if (ZS.vom <= 0) {
        ZS.vom = rr(25, 50);
        z.th = Math.max(0, z.th - 3);
        P.food = Math.max(0, P.food - 3);
        toast('🤢 Você vomitou (infecção)');
        if (AC) {
          burst(0.6, 500, 1, 0.3, 0, 'lowpass', SFXG, 180);
          burst(0.4, 900, 2, 0.12, 0.2, 'bandpass');
        }
        for (let i = 0; i < 14; i++) {
          const v = new THREE.Vector3(0, -0.1, -0.6).applyQuaternion(CAM.quaternion).add(CAM.position);
          FXP.emit('nrm', {
            x: v.x,
            y: v.y,
            z: v.z,
            vx: rr(-0.6, 0.6),
            vy: rr(-1, 0.5),
            vz: rr(-0.6, 0.6),
            g: 12,
            life: 0.9,
            s0: 0.06,
            s1: 0.05,
            c0: [0.55, 0.6, 0.2],
            a0: 1,
            a1: 0.8,
            wat: 1,
          });
        }
      }
    }
    ZS.cough -= dt;
    if (ZS.cough <= 0) {
      ZS.cough = rr(9, 18);
      if (AC) for (let i = 0; i < 2; i++) burst(0.14, 700, 1.2, 0.22, i * 0.22, 'bandpass', SFXG, 300);
    }
  } else if (G.zc.bleed) z.inf = 0;
  z.imm = Math.max(0, z.imm - dt);
  if (z.en > 0) {
    z.en = Math.max(0, z.en - dt);
  }
  /* dias sobrevividos */ if (ZS.todP > 0.9 && G.tod < 0.1) {
    z.days = (z.days || 0) + 1;
    toast('📅 Você sobreviveu ao dia ' + z.days + '!');
  }
  ZS.todP = G.tod;
}
function zHurt(d, why) {
  if (G.zc.god || G.god || P.dead || G.mode === 'creative') return;
  P.hp -= d;
  P.hurtT = 0.3;
  SND.hurt();
  hudKey = '';
  if (P.hp <= 0) {
    toast('💀 Morreu de ' + why);
    die();
  }
}

/* ---------- 6) USAR ITENS (comer, beber, curar, mochila) e beber água do rio ---------- */
function zUse(s) {
  const z = ZI[s.id];
  if (!z) return false;
  const ps = P.zs;
  let ok = true,
    msg = '';
  switch (z.use) {
    case 'eat': {
      if (z.fd <= 0 && z.drink <= 0) break;
      if (P.food >= 20 && (z.drink <= 0 || ps.th >= 20)) {
        toast('Você está satisfeito');
        return true;
      }
      P.food = clamp(P.food + Math.max(0, z.fd), 0, 20);
      P.sat = Math.min(P.food, (P.sat || 0) + Math.max(0, z.fd) * 0.6);
      ps.th = clamp(ps.th + z.drink, 0, 20);
      if (s.id === 333) {
        P.hp = Math.min(20, P.hp + 2);
        ps.en = 60;
      }
      if (z.drink > z.fd) {
        if (AC) for (let i = 0; i < 4; i++) tone(rr(180, 260), 0.09, 'sine', 0.12, i * 0.13, rr(120, 160));
      } else SND.eat();
      msg = (z.drink > 0 ? '💧 +' + z.drink + ' ' : '') + (z.fd > 0 ? '🍖 +' + z.fd : '');
      break;
    }
    case 'band':
      if (!ps.bl) {
        toast('Você não está sangrando');
        return true;
      }
      ps.bl = 0;
      msg = '🩹 Sangramento estancado';
      break;
    case 'rag':
      if (!ps.bl) {
        toast('Você não está sangrando');
        return true;
      }
      if (Math.random() < 0.65) {
        ps.bl = Math.max(0, ps.bl - 1);
        msg = '🩹 Trapos amarrados: ' + (ps.bl ? 'ainda sangrando' : 'sangramento parou');
      } else msg = 'Os trapos não seguraram o sangue';
      break;
    case 'pill':
      ps.inf = 0;
      ps.imm = 240;
      msg = '💊 Infecção curada (imune por 4 min)';
      break;
    case 'pain':
      P.hp = Math.min(20, P.hp + 4);
      msg = '💊 +2 ❤';
      break;
    case 'kit':
      ps.bl = 0;
      ps.inf = 0;
      P.hp = Math.min(20, P.hp + 10);
      msg = '⛑ Curado: sem sangramento, sem infecção, +5 ❤';
      break;
    case 'vit':
      ps.imm = Math.max(ps.imm, 300);
      P.hp = Math.min(20, P.hp + 1);
      msg = '💊 Imunidade reforçada por 5 min';
      break;
    case 'bag':
      if (ps.bag) {
        toast('Você já tem mochila (botão 🎒 ou tecla B)');
        return true;
      }
      ps.bag = true;
      if (!ps.bagSlots) ps.bagSlots = Array(27).fill(null);
      msg = '🎒 Mochila equipada! +27 espaços (botão 🎒 ou tecla B)';
      break;
    case 'ammo': {
      const g = GUNS[(heldItem() || {}).id];
      toast(g ? 'Recarregue a arma (R ou ⟳)' : 'Munição serve para todas as armas de fogo');
      return true;
    }
    default:
      ok = false;
  }
  if (!ok) return false;
  if (G.mode !== 'creative') {
    s.n--;
    if (s.n <= 0) P.inv[G.hot || 0] = null;
  }
  MCA.eatT = 0.62;
  P.swing = 1;
  hudKey = '';
  if (msg) toast(msg);
  zHudKey = '';
  return true;
}
const _inter13 = interact;
interact = function (dt) {
  if (inp.plc && !P.dead && !G.ui && !G.paused && G.mode !== 'spectator') {
    const s = heldItem();
    const ex = P.x,
      ey = P.y + 1.62,
      ez = P.z,
      cp = Math.cos(P.pitch),
      dx = -Math.sin(P.yaw) * cp,
      dy = Math.sin(P.pitch),
      dz = -Math.cos(P.yaw) * cp;
    const hit = raycast(ex, ey, ez, dx, dy, dz, 5),
      inter = hit && [B.DOOR, B.DOOR_OPEN, B.TABLE, B.FURNACE, B.CHEST].includes(hit.id);
    if (s && ZI[s.id] && !inter && !inp.sneak) {
      inp.plc = false;
      MXsafe(() => zUse(s), 'usar');
    } else if (!s && G.zm && !inter) {
      for (let t = 0.4; t < 3.2; t += 0.25) {
        const b = getB(Math.floor(ex + dx * t), Math.floor(ey + dy * t), Math.floor(ez + dz * t));
        if (b === B.WATER) {
          inp.plc = false;
          const ps = P.zs;
          ps.th = Math.min(20, ps.th + 3);
          if (AC) for (let i = 0; i < 3; i++) tone(rr(170, 240), 0.09, 'sine', 0.12, i * 0.14, 130);
          if (ps.imm <= 0 && Math.random() < 0.2 && !G.zc.bleed) {
            ps.inf = Math.min(100, ps.inf + 14);
            toast('🤢 Água contaminada! Tome antibiótico');
          } else toast('💧 Bebeu água do rio (+3)');
          P.swing = 1;
          zHudKey = '';
          break;
        }
        if (b > 0 && b !== B.WATER && BD[b] && BD[b].solid) break;
      }
    }
  }
  return _inter13.apply(this, arguments);
};
/* munição contada no modo zumbi: recarregar gasta "Munição" do inventário */
function zRefund() {
  if (GS.relFill != null && GS.relS && G.zm) {
    const n = GS.relFill - Math.max(0, GS.relS.a);
    if (n > 0) give(365, n, 0);
    hudKey = '';
  }
  GS.relFill = null;
}
function invCount(id) {
  let n = 0;
  for (const s of P.inv) if (s && s.id === id) n += s.n;
  return n;
}
function invTake(id, n) {
  for (let i = 35; i >= 0 && n > 0; i--) {
    const s = P.inv[i];
    if (s && s.id === id) {
      const a = Math.min(n, s.n);
      s.n -= a;
      n -= a;
      if (s.n <= 0) P.inv[i] = null;
    }
  }
  hudKey = '';
}
const _sr13 = startReload;
startReload = function (s, g) {
  if (GS.rel > 0 || s.a >= g.mag || GS.inf) {
    GS.relFill = null;
    return _sr13(s, g);
  }
  if (G.zm && G.mode !== 'creative' && !G.zc.ammo) {
    const have = invCount(365);
    if (have <= 0) {
      GS.relFill = null;
      if (!GS.noAmmoT || performance.now() - GS.noAmmoT > 1500) {
        GS.noAmmoT = performance.now();
        toast('Sem munição! Procure caixas de munição nos baús');
      }
      return;
    }
    const n = Math.min(g.mag - Math.max(0, s.a), have);
    invTake(365, n);
    GS.relFill = Math.max(0, s.a) + n;
  } else GS.relFill = null;
  return _sr13(s, g);
};
/* mochila */
const BAGK = { x: 0, y: -77, z: 0 };
function bagOpen() {
  if (!G.zm || !P.zs.bag || P.dead) return;
  if (G.ui === 'chest' && UI.ent && UI.ent.bag) {
    closeUI();
    return;
  }
  if (G.ui) return;
  if (!P.zs.bagSlots) P.zs.bagSlots = Array(27).fill(null);
  ents.set(bk(BAGK.x, BAGK.y, BAGK.z), { type: 'chest', slots: P.zs.bagSlots, bag: 1 });
  openUI('chest', BAGK);
}
const _closeUI13 = closeUI;
closeUI = function () {
  const was = UI.ent && UI.ent.bag;
  const r = _closeUI13.apply(this, arguments);
  if (was) ents.delete(bk(BAGK.x, BAGK.y, BAGK.z));
  return r;
};
const _rUI13 = renderUI;
renderUI = function () {
  _rUI13.apply(this, arguments);
  if (UI.ent && UI.ent.bag) {
    const h = $('uiBox').querySelector('h3');
    if (h) h.textContent = '🎒 Mochila';
  }
};
addEventListener('keydown', (e) => {
  if (!G.run || !G.zm) return;
  if (e.code === 'KeyB') {
    bagOpen();
    e.preventDefault();
  }
  if (e.code === 'KeyN' && !G.ui) {
    zCheatOpen();
  }
});

/* ---------- 7) GERADOR DE ZUMBIS, HORDAS E AMBIENTE ---------- */
function zSpawnAround(n, opt) {
  opt = opt || {};
  let made = 0;
  for (let k = 0; k < n * 6 && made < n; k++) {
    const a = opt.a != null ? opt.a + rr(-0.5, 0.5) : rr(0, 6.283),
      dd = rr(opt.r0 || 18, opt.r1 || 38),
      x = Math.floor(P.x + Math.cos(a) * dd),
      z = Math.floor(P.z + Math.sin(a) * dd);
    let y = surfaceY(x, z);
    while (
      y > 1 &&
      (getB(x, y, z) === 0 || (BD[getB(x, y, z)] && BD[getB(x, y, z)].tr && getB(x, y, z) !== B.WATER))
    )
      y--;
    if (y < 1 || y >= WH - 3) continue;
    const b = getB(x, y, z);
    if (b === B.WATER || b === B.LAVA || !BD[b] || !BD[b].solid) continue;
    if (getB(x, y + 1, z) !== 0 || getB(x, y + 2, z) !== 0) continue;
    const m = spawnMob('zombie', x + 0.5, y + 1.01, z + 0.5, { zv: opt.v || zPickV() });
    if (m) {
      made++;
      if (opt.horde) {
        m.zr = 40;
        m.angry = 40;
      }
    }
  }
  return made;
}
function zSpawnTick(dt) {
  ZS.spT -= dt;
  if (ZS.spT > 0) return;
  ZS.spT = 1.1;
  if (G.diff === 0) G.diff = 1;
  const night = mxNight(),
    urb = cityK(P.x, P.z) > 0.3,
    want = Math.min(zCap(), (night ? 16 : 10) + (urb ? 8 : 0) + G.diff * 2);
  let near = 0;
  for (const m of MOBS) if (m.zv && Math.hypot(m.x - P.x, m.z - P.z) < 60) near++;
  if (near < want) zSpawnAround(Math.min(3, want - near), {});
  ZS.hordeT -= 1.1;
  if (ZS.hordeT <= 0) {
    ZS.hordeT = night ? rr(150, 260) : rr(300, 480);
    const a = rr(0, 6.283);
    const n = zSpawnAround(night ? 10 + ri(6) : 6 + ri(4), {
      a,
      r0: 34,
      r1: 50,
      horde: 1,
      v: Math.random() < 0.5 ? 'runner' : null,
    });
    if (n) {
      toast('🧟 Uma horda está vindo!');
      if (AC)
        for (let i = 0; i < 5; i++)
          MXsafe(() =>
            SND.say(
              {
                type: 'zombie',
                x: P.x + Math.cos(a) * 30,
                y: P.y,
                z: P.z + Math.sin(a) * 30,
                s: SPEC.zombie,
              },
              30,
            ),
          );
    }
  }
}
/* zumbi que ouviu barulho persegue de longe */
function zAITick(dt) {
  for (const m of MOBS) {
    if (!m.zv) continue;
    if (m.zr > 0) m.zr -= dt;
    const d = ZV[m.zv];
    if (d.tox && Math.random() < dt * 3)
      FXP.emit('nrm', {
        x: m.x + rr(-0.3, 0.3),
        y: m.y + 1.2 * (d.sc || 1),
        z: m.z + rr(-0.3, 0.3),
        vy: 0.5,
        up: 0.2,
        life: 1.4,
        s0: 0.15,
        s1: 0.5,
        c0: [0.5, 0.9, 0.2],
        a0: 0.35,
        a1: 0,
      });
  }
}
function zAmbTick(dt) {
  ZS.amb -= dt;
  if (ZS.amb > 0) return;
  ZS.amb = rr(18, 40);
  if (!AC) return;
  const a = rr(0, 6.283),
    dd = rr(25, 45);
  MXsafe(() =>
    SND.say(
      { type: 'zombie', x: P.x + Math.cos(a) * dd, y: P.y, z: P.z + Math.sin(a) * dd, s: SPEC.zombie },
      dd,
    ),
  );
  if (Math.random() < 0.35) {
    /* vento e metal rangendo ao longe */ burst(2.4, 300, 0.6, 0.05, 0, 'bandpass', AMBG, 180);
    tone(rr(330, 520), 1.4, 'triangle', 0.018, 0.3, rr(280, 420), AMBG, 0.6);
  }
}

/* ---------- 8) HUD do modo zumbi + menu de trapaças ---------- */
let zHudKey = '';
function zUI() {
  if ($('zHud')) return;
  const st = document.createElement('style');
  st.textContent = `
#zHud{position:fixed;left:max(8px,env(safe-area-inset-left));top:max(52px,calc(44px + env(safe-area-inset-top)));z-index:11;font:bold 12px monospace;color:#fff;text-shadow:1px 1px 0 #000;pointer-events:none;display:none;min-width:150px}
#zHud .zb{height:7px;background:rgba(0,0,0,.55);border:1px solid #000;margin:2px 0 5px;width:150px}#zHud .zb i{display:block;height:100%}
#zHud .zs{margin:2px 0}#zHud .zr{color:#ff6a6a;animation:zbl .8s infinite alternate}#zHud .zg{color:#a8ff4a}
@keyframes zbl{from{opacity:.45}to{opacity:1}}
#zBtns{position:fixed;left:max(8px,env(safe-area-inset-left));top:max(150px,calc(142px + env(safe-area-inset-top)));z-index:12;display:none;gap:6px;flex-direction:column}
#zBtns button{font:bold 14px sans-serif;padding:6px 10px;border-radius:8px;border:2px solid #000;background:rgba(40,46,30,.85);color:#fff;pointer-events:auto}
#zVig{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:0;transition:opacity .4s}
#zCheat{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}
#zCheat .pn{width:min(560px,96vw);max-height:90vh;overflow:auto}#zCheat .grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}#zCheat label.f{display:flex;justify-content:space-between;align-items:center}
#zCheat .btn{font-size:14px}`;
  document.head.appendChild(st);
  const h = document.createElement('div');
  h.id = 'zHud';
  document.body.appendChild(h);
  const v = document.createElement('div');
  v.id = 'zVig';
  document.body.appendChild(v);
  const b = document.createElement('div');
  b.id = 'zBtns';
  b.innerHTML = '<button id="zBag">🎒 Mochila</button><button id="zMod">🧟 MOD</button>';
  document.body.appendChild(b);
  $('zBag').onpointerdown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    bagOpen();
  };
  $('zMod').onpointerdown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    zCheatOpen();
  };
  const c = document.createElement('div');
  c.id = 'zCheat';
  c.innerHTML = `<div class="pn"><h2>🧟 Menu de trapaças — Sobrevivência Zumbi</h2>
  <label class="f">🛡 Imortal (não leva dano)<input type="checkbox" data-zc="god"></label>
  <label class="f">🍖 Sem fome e sem sede<input type="checkbox" data-zc="needs"></label>
  <label class="f">🩹 Sem sangramento e sem infecção<input type="checkbox" data-zc="bleed"></label>
  <label class="f">👻 Invisível para os zumbis<input type="checkbox" data-zc="invis"></label>
  <label class="f">♾ Munição infinita<input type="checkbox" data-zc="ammo"></label>
  <div class="grid2">
   <button class="btn" data-zk="food">🥫 Kit comida e água</button><button class="btn" data-zk="med">⛑ Kit médico</button>
   <button class="btn" data-zk="guns">🔫 Kit armas + munição</button><button class="btn" data-zk="melee">🔪 Kit armas brancas</button>
   <button class="btn" data-zk="bag">🎒 Mochila</button><button class="btn" data-zk="ammo">📦 500 munições</button>
   <button class="btn" data-zk="heal">❤ Curar tudo</button><button class="btn" data-zk="horde">🧟 Chamar horda</button>
   <button class="btn" data-zk="kill">💥 Matar zumbis perto</button><button class="btn" data-zk="day">☀ Dia / 🌙 Noite</button>
   <button class="btn" data-zk="city">🏙 Ir para cidade destruída</button><button class="btn" data-zk="loot">📍 Baú mais perto</button>
   <button class="btn" data-zk="spawn">➕ Zumbi de cada tipo</button><button class="btn" data-zk="grn">💣 Granadas e molotovs</button></div>
  <div class="row"><button class="btn pri" id="zCx">Fechar</button></div><div id="zMsg" style="min-height:18px;font-size:13px;color:#cfe"></div></div>`;
  document.body.appendChild(c);
  c.querySelectorAll('[data-zc]').forEach(
    (i) =>
      (i.onchange = () => {
        G.zc[i.dataset.zc] = i.checked ? 1 : 0;
        if (i.dataset.zc === 'ammo') {
          GS.inf = i.checked;
        }
        zApplyCheats();
        zMsg(i.parentNode.textContent.trim() + (i.checked ? ' ✔' : ' ✖'));
      }),
  );
  c.querySelectorAll('[data-zk]').forEach(
    (b) =>
      (b.onclick = () => {
        SND.click();
        MXsafe(() => zKit(b.dataset.zk), 'kit');
      }),
  );
  $('zCx').onclick = () => zCheatClose();
  c.addEventListener('pointerdown', (e) => {
    if (e.target === c) zCheatClose();
  });
}
function zMsg(t) {
  const m = $('zMsg');
  if (m) m.textContent = t;
}
function zApplyCheats() {
  G.god = !!G.zc.god;
  G.chInv = !!G.zc.invis;
}
function zCheatOpen() {
  if (!G.zm || !G.run) return;
  zUI();
  if (G.ui) return;
  $('zCheat').style.display = 'flex';
  $('zCheat')
    .querySelectorAll('[data-zc]')
    .forEach((i) => (i.checked = !!G.zc[i.dataset.zc]));
  G.zcOpen = 1;
  G.paused = true;
  if (document.pointerLockElement) document.exitPointerLock();
}
function zCheatClose() {
  $('zCheat').style.display = 'none';
  G.zcOpen = 0;
  G.paused = false;
  if (typeof coarse !== 'undefined' && !coarse && G.run) lockPtr();
}
function zKit(k) {
  const gv = (id, n) => give(id, n, 0);
  let msg = '';
  if (k === 'food') {
    [
      [330, 6],
      [331, 3],
      [332, 2],
      [335, 4],
      [336, 2],
      [337, 2],
      [338, 4],
      [339, 2],
      [342, 3],
      [344, 2],
      [346, 2],
    ].forEach((a) => gv(a[0], a[1]));
    msg = '🥫 Comida e água no inventário';
  }
  if (k === 'med') {
    [
      [350, 6],
      [351, 3],
      [352, 3],
      [353, 2],
      [354, 2],
      [356, 4],
    ].forEach((a) => gv(a[0], a[1]));
    msg = '⛑ Remédios no inventário';
  }
  if (k === 'guns') {
    ['Pistolas', 'Fuzis', 'Escopetas', 'Submetralhadoras', 'Precisão', 'Especiais'].forEach((c) => {
      const L = GCAT[c];
      if (L && L.length) gv(L[ri(L.length)], 1);
    });
    gv(365, 240);
    msg = '🔫 Armas e munição';
  }
  if (k === 'melee') {
    (GCAT['Armas brancas'] || []).forEach((id) => gv(id, 1));
    msg = '🔪 Armas brancas';
  }
  if (k === 'bag') {
    if (!P.zs.bag) {
      P.zs.bag = true;
      if (!P.zs.bagSlots) P.zs.bagSlots = Array(27).fill(null);
      msg = '🎒 Mochila equipada';
    } else {
      gv(360, 1);
      msg = '🎒 Mochila extra no inventário';
    }
  }
  if (k === 'ammo') {
    gv(365, 240);
    gv(365, 240);
    gv(365, 20);
    msg = '📦 500 munições';
  }
  if (k === 'heal') {
    P.hp = 20;
    P.food = 20;
    P.sat = 5;
    Object.assign(P.zs, { th: 20, bl: 0, inf: 0, imm: 120 });
    msg = '❤ Tudo curado';
  }
  if (k === 'horde') {
    const n = zSpawnAround(12, { a: rr(0, 6.28), r0: 20, r1: 32, horde: 1 });
    msg = '🧟 Horda de ' + n + ' chamada';
  }
  if (k === 'kill') {
    let n = 0;
    for (const m of MOBS.slice())
      if (m.zv && Math.hypot(m.x - P.x, m.z - P.z) < 48) {
        killMob(m, true);
        n++;
      }
    msg = '💥 ' + n + ' zumbis eliminados';
  }
  if (k === 'day') {
    G.tod = mxNight() ? 0.3 : 0.8;
    msg = mxNight() ? '🌙 Noite' : '☀ Dia';
  }
  if (k === 'city') {
    const c = zFindCity(P.x, P.z, 4000);
    if (c) {
      P.x = c[0] + 0.5;
      P.z = c[1] + 0.5;
      P.y = WH - 2;
      P.vy = 0;
      P.fall = 0;
      P.invT = 3;
      msg = '🏙 Teleportado para a cidade destruída';
    } else msg = 'Nenhuma cidade encontrada';
  }
  if (k === 'loot') {
    let best = null,
      bd = 1e9;
    for (const [kk, e] of ents) {
      if (e.type !== 'chest' || e.bag) continue;
      const p = kk.replace(/^n/, '').split(',').map(Number);
      const q = Math.hypot(p[0] - P.x, p[1] - P.y, p[2] - P.z);
      if (q < bd && e.slots.some((x) => x)) {
        bd = q;
        best = p;
      }
    }
    if (best) {
      const ang = Math.atan2(best[0] - P.x, best[2] - P.z),
        dirs = ['Sul', 'Sudeste', 'Leste', 'Nordeste', 'Norte', 'Noroeste', 'Oeste', 'Sudoeste'],
        i = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
      msg = '📍 Baú com saque a ' + Math.round(bd) + ' blocos (' + dirs[i] + ')';
    } else msg = 'Nenhum baú carregado por perto — ande mais';
  }
  if (k === 'spawn') {
    for (const v in ZV) {
      const a = rr(0, 6.28);
      spawnMob('zombie', P.x + Math.cos(a) * 6, P.y + 0.5, P.z + Math.sin(a) * 6, { zv: v });
    }
    msg = '➕ Um zumbi de cada tipo';
  }
  if (k === 'grn') {
    gv(300, 8);
    gv(301, 8);
    msg = '💣 8 granadas + 8 molotovs';
  }
  hudKey = '';
  zMsg(msg);
  toast(msg);
}
function zFindCity(x0, z0, R) {
  for (let r = 0; r < R; r += 40)
    for (let a = 0; a < (r ? Math.max(8, Math.floor(r / 40)) : 1); a++) {
      const t = (a / Math.max(8, Math.floor(r / 40))) * 6.283,
        x = Math.floor(x0 + Math.cos(t) * r),
        z = Math.floor(z0 + Math.sin(t) * r);
      if (cityK(x, z) > 0.95) return [x, z];
    }
  return null;
}
function zHud(dt) {
  zUI();
  const on = G.zm && G.run;
  _sty($('zHud'), 'display', on ? 'block' : 'none');
  _sty($('zBtns'), 'display', on && !G.ui ? 'flex' : 'none');
  if (!on) {
    _sty($('zVig'), 'opacity', '0');
    return;
  }
  const z = P.zs;
  _sty($('zBag'), 'display', z.bag ? '' : 'none');
  const key = [z.th | 0, z.bl, z.inf | 0, z.kills, z.days, z.imm > 0 ? 1 : 0, invCount(365)].join('/');
  if (key !== zHudKey) {
    zHudKey = key;
    const th = z.th / 20;
    const zr = $('zHud').querySelector('.rd14');
    $('zHud').innerHTML =
      `<div class="zs">💧 Sede</div><div class="zb"><i style="width:${th * 100}%;background:${th < 0.25 ? '#e84a3a' : '#3aa8f0'}"></i></div>` +
      (z.bl ? `<div class="zs zr">🩸 Sangrando ×${z.bl}</div>` : '') +
      (z.inf > 0 ? `<div class="zs zg">☣ Infecção ${z.inf | 0}%</div>` : '') +
      (z.imm > 0 ? '<div class="zs">🛡 Imune</div>' : '') +
      `<div class="zs">📦 Munição: ${invCount(365)}</div><div class="zs">🧟 Abates: ${z.kills || 0} • 📅 Dia ${(z.days || 0) + 1}</div>`;
    if (zr) $('zHud').appendChild(zr);
  }
  const vg = $('zVig');
  let col = '',
    op = 0;
  if (z.bl) {
    op = 0.35 + 0.25 * Math.sin(performance.now() / 220);
    col = 'rgba(150,0,0,.85)';
  } else if (z.inf > 30) {
    op = 0.25 + z.inf / 300;
    col = 'rgba(70,120,0,.7)';
  } else if (z.th < 4) {
    op = 0.25;
    col = 'rgba(120,80,0,.6)';
  }
  if (col) _sty(vg, 'background', `radial-gradient(ellipse at center,transparent 45%,${col} 100%)`);
  _sty(vg, 'opacity', String(Math.round(Math.max(0, op) * 20) / 20));
}

/* ---------- 9) MENU: botão do modo, começo de jogo, salvar/carregar ---------- */
function zMenu() {
  const row = $('mRow');
  if (row && !row.querySelector('[data-m="zombie"]')) {
    /* o botão vem no HTML; aqui só garante */
  }
  const sm = $('sMenu');
  if (sm && !$('bZomb')) {
    const b = document.createElement('button');
    b.className = 'btn';
    b.id = 'bZomb';
    b.innerHTML = '🧟 Sobrevivência Zumbi';
    b.style.cssText = 'background:linear-gradient(#6a3a2a,#3a1a12);border-color:#1a0a08';
    const nb = sm.querySelector('[data-go="sNew"]');
    nb ? nb.after(b) : sm.appendChild(b);
    b.onclick = () => {
      try {
        if (typeof audioInit === 'function') audioInit();
      } catch (e) {}
      try {
        SND.click();
      } catch (e) {}
      show('sNew');
      const z = document.querySelector('#mRow [data-m="zombie"]');
      if (z) z.click();
    };
  }
}
setTimeout(() => MXsafe(zMenu, 'menu zumbi'), 50);
const _fs13 = findSpawn;
findSpawn = function () {
  if (!G.zm) return _fs13();
  const c = zFindCity(0, 0, 6000);
  if (!c) return _fs13();
  /* começa na periferia da cidade destruída */ for (let r = 20; r < 400; r += 8) {
    for (let a = 0; a < 12; a++) {
      const x = Math.floor(c[0] + Math.cos((a / 12) * 6.283) * r),
        z = Math.floor(c[1] + Math.sin((a / 12) * 6.283) * r),
        k = cityK(x, z);
      if (k > 0.05 && k < 0.4) {
        const h = heightAt(x, z);
        if (h > SEA + 1) return [x + 0.5, h + 3, z + 0.5];
      }
    }
  }
  return [c[0] + 0.5, WH - 4, c[1] + 0.5];
};
const _sg13 = startGame;
startGame = async function (o) {
  o = Object.assign({}, o || {});
  if (!o.load) {
    G.zm = o.mode === 'zombie';
    if (G.zm) {
      o.mode = 'survival';
      if (!o.diff) o.diff = 2;
    }
  } else G.zm = false; /* ao carregar, o próprio save diz (G.zm é lido junto com o modo) */
  G.zc = { god: 0, needs: 0, bleed: 0, invis: 0, ammo: 0 };
  G.god = false;
  G.chInv = false;
  if (!o.load) P.zs = Object.assign({}, ZDEF, { bagSlots: Array(27).fill(null) });
  const r = await _sg13.call(this, o);
  if (G.zm) {
    if (G.diff === 0) G.diff = 1;
    if (!o.load) {
      [
        [330, 1],
        [338, 1],
        [356, 2],
      ].forEach((a) => give(a[0], a[1], 0));
      hudKey = '';
    }
    setTimeout(
      () =>
        toast(
          o.load
            ? '🧟 Sobrevivência Zumbi: continue vivo!'
            : '🧟 SOBREVIVÊNCIA ZUMBI — procure baús nas casas e prédios. Tecla N / botão MOD = trapaças',
        ),
      1500,
    );
    ZS.hordeT = 200;
  }
  return r;
};
const _resp13 = respawn;
respawn = function () {
  _resp13.apply(this, arguments);
  if (G.zm) {
    Object.assign(P.zs, { th: 20, bl: 0, inf: 0, imm: 60 });
    zHudKey = '';
  }
};

/* ---------- 10) TIQUE DO MODO ZUMBI ---------- */
const _mt13z = monTick;
monTick = function (dt) {
  _mt13z(dt);
  if (!G.run) return;
  MXsafe(() => {
    zHud(dt);
    if (!G.zm) return;
    zApplyCheats();
    if (G.paused || G.ui === 'dead') return;
    zNeeds(dt);
    zSpawnTick(dt);
    zAITick(dt);
    zAmbTick(dt);
    for (let i = ZPOOL.length - 1; i >= 0; i--) {
      const o = ZPOOL[i];
      o.t += dt;
      if (o.t > 60) {
        SC.remove(o.m);
        o.m.geometry.dispose();
        ZPOOL.splice(i, 1);
      }
    }
  }, 'zumbi');
};
