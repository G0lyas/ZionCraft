'use strict';
/* ================= MINE LUIZ 20: braço e itens iguais ao Minecraft • arma por cima de tudo sem defeito • mira/luneta • recuo real • armas novas • som que não some ================= */
const ZX13 = {
  knife: {
    n: 'Faca',
    cls: 'melee',
    dmg: 30,
    rate: 0.34,
    range: 19,
    throwable: 1,
    throwDmg: 54,
    m: {
      body: [
        [-2, -1, 5, 3, '#2a1a10'],
        [-2, -1, 5, 1, '#4a3020'],
        [3, -1, 13, 3, '#c8ccd6'],
        [3, -1, 13, 1, '#f4f6fa'],
        [3, 1, 11, 1, '#7a808c'],
        [15, 0, 2, 1, '#c8ccd6'],
      ],
      tip: [17, 0],
    },
  },
  machete: {
    n: 'Facão',
    cls: 'melee',
    dmg: 48,
    rate: 0.48,
    range: 23,
    m: {
      body: [
        [-2, -1, 6, 3, '#2a1a10'],
        [-2, -1, 6, 1, '#4a3020'],
        [4, -1, 20, 4, '#bcc2cc'],
        [4, -1, 20, 1, '#eef2f8'],
        [4, 3, 19, 1, '#6a707c'],
      ],
      tip: [24, 1],
    },
  },
  axe: {
    n: 'Machado',
    cls: 'melee',
    dmg: 90,
    rate: 0.8,
    range: 24,
    throwable: 1,
    throwDmg: 105,
    m: {
      body: [
        [-3, -1, 19, 2, '#6a4a22'],
        [-3, -1, 19, 1, '#8a6a3a'],
        [12, -8, 7, 12, '#9aa0ae'],
        [12, -8, 7, 2, '#d8dce8'],
        [18, -7, 2, 10, '#c8ccd8'],
      ],
      tip: [19, 0],
    },
  },
  bat: {
    n: 'Bastão reforçado',
    cls: 'melee',
    dmg: 42,
    rate: 0.4,
    range: 26,
    swingDur: 0.38,
    swingStyle: 'quick',
    m: {
      body: [
        [-3, -2, 6, 4, '#4b3020'],
        [2, -2, 19, 4, '#785334'],
        [2, -2, 19, 1, '#bd9363'],
        [18, -3, 3, 6, '#303b46'],
        [20, -2, 2, 4, '#b5c1c8'],
      ],
      tip: [23, 0],
    },
  },
  scythe: {
    n: 'Foice de impacto',
    cls: 'melee',
    dmg: 78,
    rate: 0.66,
    range: 30,
    swingDur: 0.52,
    swingStyle: 'heavy',
    m: {
      body: [
        [-3, -2, 5, 4, '#50351e'],
        [1, -2, 18, 3, '#6d4a29'],
        [15, -8, 7, 2, '#c6d0d8'],
        [20, -11, 5, 3, '#e8f0f4'],
        [23, -10, 3, 5, '#9caab8'],
      ],
      tip: [25, -4],
    },
  },
  katana: {
    n: 'Katana',
    cls: 'melee',
    dmg: 86,
    rate: 0.62,
    range: 34,
    swingDur: 0.56,
    swingStyle: 'heavy',
    m: {
      body: [
        [-3, -2, 7, 4, '#29201a'],
        [2, -1, 30, 3, '#9daab8'],
        [2, -1, 30, 1, '#f0f5ff'],
        [5, 2, 24, 1, '#657686'],
        [29, -1, 5, 2, '#dce9f5'],
        [-2, -3, 7, 2, '#e0c28c'],
        [-4, -2, 2, 4, '#b99a64'],
      ],
      tip: [34, -1],
    },
  },
  pulse: {
    n: 'Pistola de pulso',
    cls: 'sec',
    dmg: 38,
    rate: 0.3,
    mag: 10,
    reload: 1.6,
    spread: 0.012,
    spd: 520,
    snd: 'plasma',
    rl: 'mag',
    inf: 1,
    energy: 1,
    m: {
      body: [
        [-3, -1, 5, 9, '#17202c'],
        [-2, 0, 3, 8, '#35495c'],
        [0, -3, 15, 5, '#263d52'],
        [2, -5, 9, 2, '#55d8ee'],
        [10, -2, 5, 2, '#72efff'],
      ],
      mag: [
        [-2, 5, 4, 8, '#1b3347'],
        [-2, 6, 4, 2, '#5deaff'],
      ],
      mov: [
        [1, -7, 15, 4, '#31566a'],
        [1, -7, 15, 1, '#9af5ff'],
      ],
      fore: [8, -2],
      tip: [20, -5],
      well: [-1, 8],
      slide: 3,
    },
  },
  flame: {
    n: 'Lança-chamas',
    cls: 'pri',
    dmg: 9,
    rate: 0.05,
    mag: 120,
    reload: 3,
    spread: 0.2,
    spd: 150,
    range: 130,
    flame: 1,
    snd: 'flame',
    rl: 'tank',
    m: {
      body: [
        [-3, 0, 4, 6, '#1a1a1c'],
        [0, -5, 18, 5, '#3a3a42'],
        [0, -5, 18, 1, '#5a5a64'],
        [18, -6, 6, 7, '#6a6a72'],
        [24, -4, 2, 3, '#ee7a20'],
        [5, -7, 6, 2, '#22222a'],
      ],
      mag: [
        [-12, -10, 10, 15, '#8a2a1a'],
        [-12, -10, 10, 2, '#c8442a'],
        [-10, -12, 6, 2, '#555'],
        [-8, 0, 6, 1, '#3a1008'],
      ],
      fore: [14, 0],
      tip: [26, -3],
      well: [-2, -4],
    },
  },
  bazooka: {
    n: 'Bazuca',
    cls: 'pri',
    dmg: 620,
    rate: 0.9,
    mag: 3,
    reload: 3.1,
    spread: 0.008,
    spd: 285,
    range: 360,
    snd: 'rocket',
    rl: 'tank',
    rocket: 1,
    m: {
      body: [
        [-16, -7, 12, 10, '#3a4b39'],
        [-15, -6, 34, 8, '#465b43'],
        [-15, -6, 34, 1, '#98b18b'],
        [18, -5, 17, 6, '#283b36'],
        [34, -7, 4, 10, '#d3a34b'],
        [-8, 3, 9, 4, '#252b2e'],
        [3, -9, 13, 2, '#1d2a25'],
      ],
      mag: [
        [-10, -9, 12, 7, '#596e50'],
        [-9, -8, 10, 2, '#c2a45d'],
      ],
      mov: [
        [8, -10, 12, 3, '#788c70'],
        [8, -10, 12, 1, '#d2dfc9'],
      ],
      fore: [13, -1],
      tip: [39, -3],
      well: [-8, 0],
    },
  },
};

/* ---------- 1) ARMA/ITEM/BRAÇO com profundidade própria: nada atravessa, nada some, sem "textura bugada" ---------- */
/* antes tudo na mão era desenhado sem teste de profundidade (peças apareciam umas por cima das outras).
   agora cada material da mão usa profundidade comprimida bem perto da câmera: as peças se escondem certinho
   entre si e a arma continua sempre por cima do mundo, da água e do vidro */
const VM13 = new WeakMap();
function vmMat(m) {
  if (!m || m.__vm) return m;
  if (m.isShaderMaterial || m.isRawShaderMaterial) return hfMat(m);
  let c = VM13.get(m);
  if (!c) {
    c = m.clone();
    c.__vm = 1;
    const add =
      m.blending === THREE.AdditiveBlending ||
      m.isSpriteMaterial ||
      (m.transparent && m.opacity < 0.995 && !m.alphaTest);
    c.depthTest = true;
    c.depthWrite = !add;
    c.transparent = !!add;
    c.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace(
        '#include <logdepthbuf_vertex>',
        'gl_Position.z=.02*(gl_Position.z+gl_Position.w)-gl_Position.w;\n#include <logdepthbuf_vertex>',
      );
    };
    c.customProgramCacheKey = () => 'vm13';
    VM13.set(m, c);
  }
  if (c.opacity !== m.opacity) {
    c.opacity = m.opacity;
    if (m.opacity < 0.995 && !c.transparent) {
      c.transparent = true;
      c.depthWrite = false;
      c.needsUpdate = true;
    }
  }
  if (m.color && c.color && !c.color.equals(m.color)) c.color.copy(m.color);
  if (m.emissive && c.emissive) c.emissive.copy(m.emissive);
  if (c.map !== m.map) {
    c.map = m.map;
    c.needsUpdate = true;
  }
  c.visible = m.visible;
  return c;
}
function vmTree(root) {
  if (!root) return;
  root.traverse((o) => {
    if (!(o.isMesh || o.isSprite || o.isLine || o.isPoints)) return;
    o.renderOrder = Math.max(o.renderOrder || 0, 1000);
    o.frustumCulled = false;
    if (o.__vmSrc !== o.material) {
      const src = o.material;
      o.material = Array.isArray(src) ? src.map(vmMat) : vmMat(src);
      o.__vmSrc = o.material;
      o.__vmOrig = src;
    } else if (o.__vmOrig) {
      if (Array.isArray(o.__vmOrig)) o.__vmOrig.forEach(vmMat);
      else vmMat(o.__vmOrig);
    }
  });
}
heldFix = function () {
  if (typeof CAM === 'undefined' || !CAM) return;
  const VMR = [
    typeof heldG !== 'undefined' ? heldG : null,
    typeof ARMS !== 'undefined' ? ARMS.g : null,
    MCA.g,
  ];
  for (const ch of CAM.children) {
    if (VMR.includes(ch)) {
      vmTree(ch);
      continue;
    }
    ch.traverse((o) => {
      if (!(o.isMesh || o.isSprite || o.isLine || o.isPoints)) return;
      o.renderOrder = Math.max(o.renderOrder || 0, 1000);
      if (o.__hfSrc !== o.material) {
        const src = o.material;
        o.material = Array.isArray(src) ? src.map(hfMat) : hfMat(src);
        o.__hfSrc = o.material;
        o.__hfOrig = src;
      } else if (o.__hfOrig && !Array.isArray(o.__hfOrig)) hfMat(o.__hfOrig);
    });
  }
};
/* o reflexo da água não desenha a mão do jogador */
if (typeof FX !== 'undefined' && FX && FX.reflPass) {
  const _rp13 = FX.reflPass;
  FX.reflPass = function () {
    const vis = CAM ? CAM.children.map((c) => c.visible) : [];
    if (CAM) CAM.children.forEach((c) => (c.visible = false));
    try {
      return _rp13.apply(this, arguments);
    } finally {
      if (CAM) CAM.children.forEach((c, i) => (c.visible = vis[i]));
    }
  };
}

/* ---------- 2) BRAÇO E ITENS IGUAIS AO MINECRAFT (mesmas contas do jogo: golpe, troca de item, balanço ao andar, comer) ---------- */
const MCA = {
  g: null,
  arm: null,
  mats: [],
  sw: 0,
  swOn: false,
  swDur: 0.3,
  eq: 0,
  key: -2,
  pSw: 0,
  lastHold: false,
  walk: 0,
  bob: 0,
  lx: 0,
  ly: 0,
  eatT: 0,
  thrT: 0,
  lt: 0,
  kind: 'item',
  fix: null,
};
const MCSH = [
  0.6, 0.6, 1, 0.5, 0.8, 0.8,
]; /* luz por face, igual ao Minecraft: lados X .6, frente/trás .8, cima 1, baixo .5 */
function mcaTex() {
  const W = 8,
    H = 24,
    cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d');
  const n = (i, j, k) => {
    const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      let c;
      const sleeve = j >= 15;
      if (sleeve) {
        const v = (n(i, j, 1) - 0.5) * 16;
        c = [46 + v, 92 + v, 172 + v * 0.6];
        if (j === 15) c = [32, 66, 128];
        if (j === 16) c = [40, 80, 150];
        if ((i + j) % 5 === 0) c = c.map((q) => q * 0.93);
      } else {
        const v = (n(i, j, 2) - 0.5) * 14;
        c = [214 + v, 160 + v * 0.9, 124 + v * 0.8];
        if (j < 2) c = c.map((q) => q * 0.92);
        if (j === 2 && i % 2 === 0) c = c.map((q) => q * 0.9);
        /* dedos */ if (j > 11) c = c.map((q) => q * 0.97);
      }
      x.fillStyle = `rgb(${c.map((q) => Math.max(0, Math.min(255, q | 0))).join(',')})`;
      x.fillRect(i, j, 1, 1);
    }
  const end = (sl) => {
    const c2 = document.createElement('canvas');
    c2.width = c2.height = 8;
    const y = c2.getContext('2d');
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const v = (n(i, j, sl ? 3 : 4) - 0.5) * 14;
        const c = sl ? [42 + v, 86 + v, 160 + v] : [206 + v, 152 + v, 118 + v];
        y.fillStyle = `rgb(${c.map((q) => q | 0).join(',')})`;
        y.fillRect(i, j, 1, 1);
      }
    return c2;
  };
  const T = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    return t;
  };
  return { side: T(cv), hand: T(end(false)), sl: T(end(true)) };
}
function mcaBuild() {
  if (MCA.g || !CAM) return;
  const t = mcaTex();
  const geo = new THREE.BoxGeometry(4 / 16, 12 / 16, 4 / 16);
  geo.translate(-1 / 16, 4 / 16, 0);
  MCA.mats = [0, 1, 2, 3, 4, 5].map(
    (f) => new THREE.MeshBasicMaterial({ map: f === 2 ? t.hand : f === 3 ? t.sl : t.side }),
  );
  const m = new THREE.Mesh(geo, MCA.mats);
  m.renderOrder = 1001;
  m.frustumCulled = false;
  const g = new THREE.Group();
  g.matrixAutoUpdate = false;
  g.add(m);
  CAM.add(g);
  MCA.g = g;
  MCA.arm = m;
}
/* item plano com espessura de verdade (cada pixel vira um "voxel", igual ao Minecraft) */
const XITEM = {};
function itemExtrude(id, img) {
  if (XITEM[id]) return XITEM[id];
  const N = 32,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(img, 0, 0, N, N);
  let D;
  try {
    D = x.getImageData(0, 0, N, N).data;
  } catch (e) {
    return null;
  }
  const A = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? 0 : D[(j * N + i) * 4 + 3]);
  const th = 1 / 16,
    p = [],
    col = [],
    ix = [];
  const quad = (a, b, cc, d, r, g, bl, s) => {
    const o = p.length / 3;
    p.push(...a, ...b, ...cc, ...d);
    for (let k = 0; k < 4; k++) col.push(r * s, g * s, bl * s);
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      if (A(i, j) < 128) continue;
      const o = (j * N + i) * 4,
        r = D[o] / 255,
        g = D[o + 1] / 255,
        b = D[o + 2] / 255;
      const x0 = -0.5 + i / N,
        x1 = x0 + 1 / N,
        y1 = 0.5 - j / N,
        y0 = y1 - 1 / N,
        z0 = -th / 2,
        z1 = th / 2;
      if (A(i, j - 1) < 128) quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], r, g, b, 1);
      if (A(i, j + 1) < 128) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], r, g, b, 0.5);
      if (A(i - 1, j) < 128) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], r, g, b, 0.6);
      if (A(i + 1, j) < 128) quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], r, g, b, 0.6);
    }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  sg.setIndex(ix);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return (XITEM[id] = { sg, tex });
}
const XMAT = { side: null };
function itemMesh(id, img) {
  const X = itemExtrude(id, img);
  if (!X) return null;
  const g = new THREE.Group();
  if (!XMAT.side) XMAT.side = new THREE.MeshBasicMaterial({ vertexColors: true });
  const fm = new THREE.MeshBasicMaterial({ map: X.tex, alphaTest: 0.5, side: THREE.FrontSide });
  fm.userData.xi = 1;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fm);
  f.position.z = 1 / 32;
  g.add(f);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fm);
  b.rotation.y = Math.PI;
  b.position.z = -1 / 32;
  g.add(b);
  g.add(new THREE.Mesh(X.sg, XMAT.side));
  g.userData.unit = 1;
  return g;
}
/* bloco: centraliza e deixa com 1 de lado (o Minecraft usa o cubo inteiro e escala 0,4) */
function unitFix() {
  if (!heldG || !heldG.children.length) return MCM.I();
  const bb = new THREE.Box3();
  heldG.children.forEach((c) => {
    c.updateMatrix();
    const b = new THREE.Box3().setFromObject(c);
    bb.union(b);
  });
  const sz = new THREE.Vector3(),
    cc = new THREE.Vector3();
  bb.getSize(sz);
  bb.getCenter(cc);
  const s = 1 / Math.max(0.05, sz.x, sz.y, sz.z);
  return MCM.mul(MCM.S(s), MCM.T(-cc.x, -cc.y, -cc.z));
}
const _bh13 = buildHeld;
buildHeld = function (s) {
  _bh13(s);
  MXsafe(() => {
    MCA.fix = null;
    MCA.kind = 'item';
    if (!s || GUNS[s.id]) {
      heldG.matrixAutoUpdate = true;
      return;
    }
    heldG.matrixAutoUpdate = false;
    heldG.position.set(0, 0, 0);
    heldG.rotation.set(0, 0, 0);
    heldG.scale.set(1, 1, 1);
    heldG.updateMatrix();
    if (MEL13[s.id]) {
      while (heldG.children.length) heldG.remove(heldG.children[0]);
      heldG.add(meleeModel(s.id));
      MCA.kind = 'item';
      MCA.fix = MCM.I();
      return;
    }
    const blk = BD[s.id] && !BD[s.id].cross;
    if (blk) {
      MCA.kind = 'block';
      MCA.fix = unitFix();
      return;
    }
    /* item plano: troca o quadrado pelo item com espessura assim que a imagem carregar */
    const plane =
      heldG.children.length === 1 &&
      heldG.children[0].geometry &&
      heldG.children[0].geometry.type === 'PlaneGeometry';
    if (!plane) {
      MCA.fix = unitFix();
      return;
    }
    heldG.children.forEach((c) => {
      c.rotation.set(0, 0, 0);
      c.position.set(0, 0, 0);
      c.scale.set(2, 2, 2);
    });
    MCA.fix = MCM.I();
    const id = s.id,
      img = new Image();
    img.onload = () =>
      MXsafe(() => {
        const cur = heldItem();
        if (!cur || cur.id !== id) return;
        const m = itemMesh(id, img);
        if (!m) return;
        while (heldG.children.length) heldG.remove(heldG.children[0]);
        heldG.add(m);
      }, 'item3d');
    img.src = icon(id);
  }, 'mão');
};
const _eat13 = eat;
eat = function () {
  const r = _eat13.apply(this, arguments);
  if (r) MCA.eatT = 0.62;
  return r;
};
function mcLight() {
  const day = daylight(),
    open = skyAt(Math.floor(P.x), Math.floor(P.y + 1.6), Math.floor(P.z)) >= 1;
  return open ? Math.max(0.24, day) : Math.max(0.42, 0.34 + 0.46 * day);
}
armUpdate = function (dt) {
  if (!G.run || !CAM) return;
  if (!MCA.g) mcaBuild();
  if (!MCA.g) return;
  const s = heldItem(),
    id = s ? s.id : 0,
    gun = s && GUNS[s.id];
  const third = typeof DRV !== 'undefined' && DRV && DRV.v;
  const vis = !P.dead && !third && G.mode !== 'spectator' && !G.ui;
  /* troca de item: o novo sobe de baixo (Minecraft) */
  if (id !== MCA.key) {
    MCA.key = id;
    MCA.eq = 1;
    if (GS.ads && !gun) GS.ads = 0;
    if (gun) {
      GS.ads = 0;
      SPR.y = -0.16;
      SPR.vy = 0;
    }
  }
  MCA.eq = Math.max(0, MCA.eq - dt / 0.17);
  const eqv = MCA.eq * MCA.eq * (3 - 2 * MCA.eq);
  /* golpe: 6 ticks (0,3 s) como no Minecraft; arma branca usa o tempo dela */
  const mel = s && MEL13[s.id],
    dur = mel ? mel.swing : 0.3,
    mineHold = typeof mining !== 'undefined' && mining && inp.hold && !gun;
  const rise = P.swing > MCA.pSw + 0.25;
  MCA.pSw = P.swing;
  const press = inp.hold && !MCA.lastHold;
  MCA.lastHold = inp.hold;
  if (typeof MCARM !== 'undefined' && MCARM.throwT > MCA.thrT + 0.1) {
    MCA.swOn = false;
  }
  MCA.thrT = typeof MCARM !== 'undefined' ? MCARM.throwT : 0;
  if (!gun && (rise || press || mineHold) && (!MCA.swOn || (MCA.sw > 0.55 && (rise || press)))) {
    MCA.swOn = true;
    MCA.sw = 0;
    MCA.swDur = dur;
    if (press && mel) melWhoosh(mel);
  }
  if (MCA.swOn) {
    MCA.sw += dt / MCA.swDur;
    if (MCA.sw >= 1) {
      MCA.sw = 0;
      MCA.swOn = !!mineHold;
    }
  }
  const sw = MCA.swOn ? MCA.sw : 0;
  /* balanço ao andar (bobView) e atraso da mão ao virar (renderHandsWithItems) */
  const sp = P.onG ? Math.min(1, Math.hypot(P.vx, P.vz) / 4.3) : 0;
  MCA.walk += (Math.hypot(P.vx, P.vz) * dt * 0.6) / 2;
  MCA.bob += (sp * 0.1 - MCA.bob) * Math.min(1, dt * 8);
  const f = MCA.walk,
    bb = MCA.bob,
    pd = -P.pitch * 57.3,
    yd = P.yaw * 57.3;
  MCA.lx += (pd - MCA.lx) * Math.min(1, dt * 10);
  MCA.ly += (yd - MCA.ly) * Math.min(1, dt * 10);
  const M = MCM,
    kf = Math.tan(((CAM.fov || 70) * Math.PI) / 360) / Math.tan((35 * Math.PI) / 180);
  let pre = M.S(kf, kf, 1);
  pre = M.mul(pre, M.T(Math.sin(f * Math.PI) * bb * 0.5, -Math.abs(Math.cos(f * Math.PI) * bb), 0));
  pre = M.mul(pre, M.RZ(Math.sin(f * Math.PI) * bb * 3));
  pre = M.mul(pre, M.RX(Math.abs(Math.cos(f * Math.PI - 0.2) * bb) * 5));
  pre = M.mul(pre, M.RX(clamp(pd - MCA.lx, -40, 40) * 0.1));
  pre = M.mul(pre, M.RY(clamp(yd - MCA.ly, -60, 60) * 0.1));
  const lk = mcLight();
  /* braço: só com a mão vazia (no Minecraft o braço some quando segura item) */
  const showArm = vis && !s;
  MCA.g.visible = showArm;
  if (showArm) {
    MCA.g.matrix.fromArray(M.mul(pre, mcArmMatrix(sw, eqv)));
    MCA.g.matrixWorldNeedsUpdate = true;
    MCA.mats.forEach((m, i) => {
      const k = lk * MCSH[i] * 1.25;
      m.color.setRGB(k, k, k);
    });
  }
  if (!heldG) return;
  if (gun) {
    heldG.matrixAutoUpdate = true;
    return;
  }
  if (!s) {
    return;
  }
  heldG.matrixAutoUpdate = false;
  let im = mcItemMatrix(sw, eqv);
  if (MCA.eatT > 0) {
    MCA.eatT = Math.max(0, MCA.eatT - dt);
    const t = 1 - MCA.eatT / 0.62,
      f1 = 1 - t;
    let e = M.I();
    if (f1 < 0.8) {
      e = M.mul(e, M.T(0, Math.abs(Math.cos(((t * 0.62 * 20) / 4) * Math.PI) * 0.1), 0));
    }
    const f3 = 1 - Math.pow(f1, 27);
    e = M.mul(e, M.T(f3 * 0.6, f3 * -0.5, 0));
    e = M.mul(e, M.RY(f3 * 90));
    e = M.mul(e, M.RX(f3 * 10));
    e = M.mul(e, M.RZ(f3 * 30));
    im = M.mul(e, im);
    if (Math.random() < dt * 14 && t > 0.2) eatCrumbs(s.id);
  }
  const disp = mcDisplay(MCA.kind === 'block' ? 'block' : 'item');
  heldG.matrix.fromArray(M.mul(M.mul(M.mul(pre, im), disp), MCA.fix || M.I()));
  heldG.matrixWorldNeedsUpdate = true;
  if (XMAT.side) XMAT.side.color.setRGB(lk * 1.1, lk * 1.1, lk * 1.1);
  heldG.traverse((o) => {
    if (o.material && o.material.userData && o.material.userData.xi)
      o.material.color.setRGB(lk * 1.15, lk * 1.15, lk * 1.15);
  });
};
function eatCrumbs(id) {
  const v = new THREE.Vector3(0, -0.18, -0.45).applyQuaternion(CAM.quaternion).add(CAM.position);
  const a = AVG && BD[id] ? AVG[BD[id].t[2]] : [200, 150, 90];
  for (let i = 0; i < 2; i++)
    FXP.emit('nrm', {
      x: v.x,
      y: v.y,
      z: v.z,
      vx: rr(-0.8, 0.8),
      vy: rr(0.5, 1.5),
      vz: rr(-0.8, 0.8),
      g: 9,
      life: 0.5,
      s0: 0.05,
      s1: 0.04,
      c0: [(a ? a[0] : 200) / 255, (a ? a[1] : 150) / 255, (a ? a[2] : 90) / 255],
      a0: 1,
      a1: 0.8,
    });
}

/* ---------- 3) ARMAS BRANCAS DO ZOMBIE DEFENSE (faca, facão, machado, taco, foice, katana + pé-de-cabra) ---------- */
const MEL13 = {};
ZX13.crowbar = {
  n: 'Pé-de-cabra',
  cls: 'melee',
  dmg: 50,
  rate: 0.5,
  range: 22,
  m: {
    body: [
      [-3, -1, 22, 2, '#7a1d14'],
      [-3, -1, 22, 1, '#a83a2a'],
      [18, -6, 2, 6, '#7a1d14'],
      [18, -6, 2, 1, '#a83a2a'],
      [15, -7, 5, 2, '#5a5f66'],
      [-5, -1, 3, 2, '#4a4e55'],
    ],
    tip: [20, -6],
  },
};
[
  ['knife', 310, 'Faca'],
  ['machete', 311, 'Facão'],
  ['axe', 312, 'Machado de combate'],
  ['bat', 313, 'Taco reforçado'],
  ['scythe', 314, 'Foice de impacto'],
  ['katana', 315, 'Katana'],
  ['crowbar', 316, 'Pé-de-cabra'],
].forEach(([k, id, n]) => {
  const z = ZX13[k];
  if (!z) return;
  const blade = k !== 'bat' && k !== 'crowbar';
  MEL13[id] = {
    k,
    n,
    dmg: Math.round(z.dmg * 0.13 * 10) / 10,
    cd: clamp(z.rate * 1.25, 0.36, 1),
    swing: clamp(z.swingDur || z.rate * 0.8, 0.28, 0.56),
    blade,
    m: z.m,
  };
  item(
    id,
    n,
    Object.assign(
      { stack: 1, dmg: MEL13[id].dmg, cd: MEL13[id].cd, melee: 1 },
      k === 'axe'
        ? { tool: 'axe', tier: 3, spd: 6 }
        : k === 'crowbar'
          ? { tool: 'pick', tier: 1, spd: 3 }
          : {},
    ),
  );
  (GCAT['Armas brancas'] = GCAT['Armas brancas'] || []).push(id);
});
/* ícone na diagonal (do jeito que o Minecraft desenha espadas) */
const _icon13 = icon;
icon = function (id) {
  if (!MEL13[id]) return _icon13(id);
  if (ICON[id]) return ICON[id];
  const R = MEL13[id].m.body,
    c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  let a = 1e9,
    b = 1e9,
    A = -1e9,
    Bm = -1e9;
  R.forEach((r) => {
    a = Math.min(a, r[0]);
    b = Math.min(b, r[1]);
    A = Math.max(A, r[0] + r[2]);
    Bm = Math.max(Bm, r[1] + r[3]);
  });
  const L = Math.hypot(A - a, Bm - b),
    s = 40 / L;
  x.translate(16, 16);
  x.rotate(-Math.PI / 4);
  x.scale(s, s);
  x.translate(-(a + A) / 2, -(b + Bm) / 2);
  R.forEach((r) => {
    x.fillStyle = r[4];
    x.fillRect(r[0], r[1], r[2], r[3]);
  });
  return (ICON[id] = c.toDataURL());
};
function meleeModel(id) {
  const d = MEL13[id],
    R = d.m.body,
    g = new THREE.Group();
  let a = 1e9,
    A = -1e9,
    b = 1e9,
    Bm = -1e9;
  R.forEach((r) => {
    a = Math.min(a, r[0]);
    A = Math.max(A, r[0] + r[2]);
    b = Math.min(b, r[1]);
    Bm = Math.max(Bm, r[1] + r[3]);
  });
  const len = A - a,
    Lw = clamp(0.75 + len * 0.024, 1, 1.55),
    S = Lw / len,
    inner = new THREE.Group();
  R.forEach((r) => {
    const [x, y, w, h, c] = r;
    const cl = gclass(c),
      th = (cl === 'steel' || cl === 'blued') && d.blade ? 0.022 : 0.055;
    const m = new THREE.Mesh(gshade(w * S, h * S, th), gmat(c));
    m.position.set((x + w / 2 - a) * S, -(y + h / 2) * S, 0);
    inner.add(m);
  });
  /* cabo embaixo-esquerda, ponta para cima-direita (igual item do Minecraft) */
  inner.position.set(0, ((b + Bm) / 2) * S, 0);
  const piv = new THREE.Group();
  piv.add(inner);
  piv.rotation.z = Math.PI / 4;
  piv.position.set(-0.42, -0.42, 0);
  g.add(piv);
  return g;
}
const MELS = { t: 0 };
function melWhoosh(d) {
  if (!AC) return;
  const k = d.k;
  burst(
    d.swing * 0.7,
    k === 'bat' || k === 'crowbar' ? 900 : 2400,
    0.9,
    0.16,
    0,
    'bandpass',
    SFXG,
    k === 'bat' ? 380 : 900,
    0.08,
  );
  if (d.blade) burst(0.12, 5200, 1.2, 0.05, 0.05, 'highpass', SFXG);
}
function melHitFx(m, d, px, py, pz) {
  const x = m ? m.x : px,
    y = m ? m.y + (m.h || 1.6) * 0.62 : py,
    z = m ? m.z : pz;
  for (let i = 0; i < (d && d.blade ? 14 : 8); i++)
    FXP.emit('nrm', {
      x,
      y,
      z,
      vx: rr(-1.6, 1.6),
      vy: rr(0.5, 2.6),
      vz: rr(-1.6, 1.6),
      g: 14,
      life: rr(0.5, 0.9),
      s0: rr(0.05, 0.1),
      s1: 0.04,
      c0: [0.55, 0.02, 0.02],
      c1: [0.32, 0, 0],
      a0: 1,
      a1: 0.85,
      wat: 1,
    });
  if (AC) {
    if (d && d.blade) {
      burst(0.09, 3200, 2, 0.22, 0, 'bandpass', SFXG, 1600);
      tone(140, 0.12, 'sine', 0.18, 0, 70);
    } else {
      burst(0.12, 420, 1, 0.35, 0, 'lowpass', SFXG, 160);
      tone(90, 0.16, 'sine', 0.3, 0, 45);
    }
  }
}

/* ---------- 4) ARMAS ESPECIAIS DO ZOMBIE: pistola de pulso, lança-chamas e bazuca ---------- */
[
  [320, 'pulse', 'Pistola de pulso', 'Pistolas'],
  [321, 'flame', 'Lança-chamas', 'Especiais'],
  [322, 'bazooka', 'Bazuca', 'Especiais'],
].forEach(([id, k, n, cat]) => {
  const z = ZX13[k];
  if (!z) return;
  const m = Object.assign({ body: [], mag: [], mov: [] }, z.m);
  GUNS[id] = {
    n,
    z: k,
    k: 'mag',
    cat,
    mag: z.mag,
    dmg: k === 'pulse' ? 10.5 : k === 'flame' ? 0.9 : 40,
    rate: z.rate,
    auto: k === 'flame' ? 1 : 0,
    pel: 1,
    spr: z.spread * 0.42,
    rel: clamp(z.reload * 1.1, 1.5, 3.6),
    rng: k === 'flame' ? 7.5 : k === 'bazooka' ? 220 : 90,
    kick: k === 'bazooka' ? 0.07 : k === 'pulse' ? 0.022 : 0.004,
    shot: null,
    rl: k === 'pulse' ? 'g27r' : k === 'bazooka' ? 'g33r' : 'g17r',
    act: null,
    zoom: 0,
    pierce: k === 'pulse' ? 2 : 0,
    m,
    v: 1,
    sp: k,
  };
  item(id, n, { stack: 1, gun: 1 });
  (GCAT[cat] = GCAT[cat] || []).push(id);
});

/* ---------- 5) SONS: sniper potente (áudio que você mandou) + sons das especiais ---------- */
const _gss13 = gunShotSnd;
gunShotSnd = function (g) {
  if (!AC) return;
  if (g.sp === 'pulse') {
    tone(980, 0.18, 'sawtooth', 0.26, 0, 190, SFXG, 0.25);
    tone(460, 0.24, 'sine', 0.24, 0.02, 120, SFXG, 0.2);
    burst(0.08, 3600, 1, 0.12, 0, 'highpass');
    return;
  }
  if (g.sp === 'bazooka') {
    burst(0.42, 520, 0.8, 0.55, 0, 'bandpass', SFXG, 180, 0.35);
    burst(0.65, 180, 0.7, 0.72, 0, 'lowpass', SFXG, 45, 0.55);
    tone(72, 0.48, 'sawtooth', 0.18, 0, 34, SFXG, 0.24);
    tone(40, 0.7, 'sine', 0.5, 0, 22);
    return;
  }
  if (g.k === 'bolt' && GUNB.snp) {
    const r = 0.95 + ((g.z || '').charCodeAt((g.z || 'a').length - 1) % 5) * 0.025;
    if (gunPlay('snp', 1.1 * (g.v || 1), r, 0.5)) {
      tone(46, 0.6, 'sine', 0.55, 0, 24);
      burst(1.1, 260, 0.5, 0.14, 0.06, 'lowpass', null, 80, 0.7);
      return;
    }
  }
  _gss13(g);
};

/* lança-chamas: chiado contínuo enquanto aperta */
const FLS = { n: null, t: 0 };
function flameSnd(on) {
  if (!AC) return;
  if (on) {
    FLS.t = 0.14;
    if (!FLS.n) {
      const s = AC.createBufferSource();
      s.buffer = NB.white;
      s.loop = true;
      const b = AC.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = 700;
      b.Q.value = 0.7;
      const l = AC.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = 2600;
      const g = AC.createGain();
      g.gain.value = 0;
      s.connect(b);
      b.connect(l);
      l.connect(g);
      g.connect(SFXG);
      rsend(g, 0.15);
      s.start();
      g.gain.setTargetAtTime(0.42, AC.currentTime, 0.05);
      FLS.n = { s, g, b };
    } else FLS.n.b.frequency.setTargetAtTime(600 + Math.random() * 300, AC.currentTime, 0.05);
  }
}
function flameSndTick(dt) {
  if (!FLS.n) return;
  FLS.t -= dt;
  if (FLS.t <= 0) {
    const n = FLS.n;
    FLS.n = null;
    try {
      n.g.gain.setTargetAtTime(0, AC.currentTime, 0.06);
      n.s.stop(AC.currentTime + 0.4);
    } catch (e) {}
  }
}

/* ---------- 6) TIRO: recuo com mola, câmera volta sozinha, luz no cano, e as especiais ---------- */
const SPR = { z: 0, vz: 0, r: 0, vr: 0, y: 0, vy: 0, rz: 0, vrz: 0 };
function sprStep(dt) {
  let n = Math.max(1, Math.ceil(dt / 0.008)),
    h = dt / n;
  for (let i = 0; i < n; i++) {
    SPR.vz += (-230 * SPR.z - 19 * SPR.vz) * h;
    SPR.z += SPR.vz * h;
    SPR.vr += (-280 * SPR.r - 21 * SPR.vr) * h;
    SPR.r += SPR.vr * h;
    SPR.vy += (-160 * SPR.y - 18 * SPR.vy) * h;
    SPR.y += SPR.vy * h;
    SPR.vrz += (-200 * SPR.rz - 17 * SPR.vrz) * h;
    SPR.rz += SPR.vrz * h;
  }
  GS.spZ = SPR.z;
  GS.spR = SPR.r;
  GS.spY = SPR.y;
  GS.spRz = SPR.rz;
}
function muzzleW() {
  const v = new THREE.Vector3().copy((GS.parts && GS.parts.mz) || new THREE.Vector3(0, 0, -0.5));
  if (GS.model) {
    GS.model.updateMatrixWorld(true);
    GS.model.localToWorld(v);
  } else v.applyQuaternion(CAM.quaternion).add(CAM.position);
  return v;
}
const _fire13 = fireGun;
fireGun = function (s, g, ex, ey, ez, dx, dy, dz) {
  if (g.sp === 'flame') return flameFire(s, g, ex, ey, ez, dx, dy, dz);
  if (g.sp === 'bazooka') return rocketFire(s, g, ex, ey, ez, dx, dy, dz);
  const p0 = P.pitch,
    y0 = P.yaw,
    nt = GS.tr.length;
  const r = _fire13.apply(this, arguments);
  MXsafe(() => {
    const pis = g.cat === 'Pistolas' || g.cat === 'Revólveres',
      heavy = g.pel > 1 || g.zoom,
      ak = GS.adsK;
    SPR.vz += (heavy ? 1.35 : pis ? 0.8 : 0.62) * (1 - ak * 0.35);
    SPR.vr += (heavy ? 5.2 : pis ? 3.6 : 2.3) * (1 - ak * 0.45);
    SPR.vrz += rr(-1, 1) * (heavy ? 1.4 : 0.7);
    SPR.vy += heavy ? 0.25 : 0.12;
    GS.rcP = (GS.rcP || 0) + (P.pitch - p0) * 0.72;
    GS.rcY = (GS.rcY || 0) + (P.yaw - y0) * 0.6;
    GS.rcT = 0.06 + g.rate * 0.4;
    if (!liquidAt(ex, ey, ez)) {
      const m = muzzleW();
      FXP.light(
        m.x,
        m.y,
        m.z,
        heavy ? 3.2 : 2.2,
        g.sp === 'pulse' ? [0.4, 0.9, 1] : [1, 0.72, 0.36],
        0.055,
        0,
      );
      for (let i = 0; i < (heavy ? 5 : 3); i++)
        FXP.emit('add', {
          x: m.x,
          y: m.y,
          z: m.z,
          vx: dx * rr(4, 9) + rr(-0.6, 0.6),
          vy: dy * rr(4, 9) + rr(-0.3, 0.6),
          vz: dz * rr(4, 9) + rr(-0.6, 0.6),
          dr: 4,
          life: rr(0.05, 0.12),
          s0: rr(0.05, 0.12),
          s1: 0.02,
          c0: g.sp === 'pulse' ? [0.6, 1, 1] : [1, 0.9, 0.55],
          c1: g.sp === 'pulse' ? [0.1, 0.6, 1] : [1, 0.4, 0.08],
          a0: 1,
          a1: 0,
        });
    }
    if (g.sp === 'pulse') {
      for (let i = nt; i < GS.tr.length; i++) {
        const t = GS.tr[i];
        if (t && t.m && t.m.material) {
          t.m.material = t.m.material.clone();
          t.m.material.color.setHex(0x7ff6ff);
        }
      }
    }
    if (G.zm) zNoise(ex, ez, g.sp === 'pulse' ? 28 : heavy ? 70 : 48);
  }, 'tiro13');
  return r;
};
function flameFire(s, g, ex, ey, ez, dx, dy, dz) {
  if (!GS.inf) s.a--;
  GS.cd = g.rate;
  GS.rec = 0.25;
  GS.flash = 0;
  SPR.vz += 0.08;
  SPR.vr += 0.12;
  const m = muzzleW();
  if (liquidAt(m.x, m.y, m.z)) {
    FXP.emit('nrm', {
      x: m.x,
      y: m.y,
      z: m.z,
      vy: 1.4,
      life: 0.6,
      s0: 0.06,
      s1: 0.12,
      c0: [0.8, 0.9, 1],
      a0: 0.6,
      a1: 0,
    });
    return;
  }
  flameSnd(true);
  FXP.light(m.x + dx * 2, m.y + dy * 2, m.z + dz * 2, 3.4, [1, 0.55, 0.2], 0.09, 0.4);
  for (let i = 0; i < 4; i++) {
    const v = rr(10, 14);
    FXP.emit('add', {
      x: m.x,
      y: m.y,
      z: m.z,
      vx: (dx + rr(-0.1, 0.1)) * v + P.vx,
      vy: (dy + rr(-0.08, 0.1)) * v + 0.4,
      vz: (dz + rr(-0.1, 0.1)) * v + P.vz,
      dr: 2.2,
      up: 2,
      life: rr(0.38, 0.55),
      s0: 0.12,
      s1: rr(1.1, 1.8),
      c0: [1, 0.95, 0.75],
      c1: [1, 0.22, 0.02],
      a0: 0.95,
      a1: 0,
    });
  }
  if (Math.random() < 0.35)
    FXP.emit('nrm', {
      x: m.x + dx * 5,
      y: m.y + dy * 5 + 0.4,
      z: m.z + dz * 5,
      vx: dx * 2,
      vy: 1.4,
      vz: dz * 2,
      up: 0.5,
      dr: 0.5,
      life: rr(1.2, 2),
      s0: 0.6,
      s1: 2.2,
      c0: [0.16, 0.14, 0.13],
      a0: 0.4,
      a1: 0,
    });
  const hit = raycast(ex, ey, ez, dx, dy, dz, g.rng),
    maxD = hit ? hit.t : g.rng;
  for (const mb of MOBS.slice()) {
    const vx = mb.x - ex,
      vy = mb.y + (mb.h || 1.6) / 2 - ey,
      vz = mb.z - ez,
      d = Math.hypot(vx, vy, vz);
    if (d > maxD + 0.8 || d < 0.2) continue;
    if ((vx * dx + vy * dy + vz * dz) / d < 0.9) continue;
    mb.hp -= g.dmg * (GS.inf ? 1 : 1);
    mb.hurt = 0.25;
    MOBANGER && MOBANGER(mb);
    FXP.fireOn(mb, 3.5);
    if (mb.hp <= 0) {
      SND.mobv(mb, 'die');
      killMob(mb, true);
    }
  }
  if (hit && G.mode !== 'adventure' && Math.random() < 0.06) {
    const b = hit.id;
    if (
      b === B.TALLGRASS ||
      b === B.LEAVES ||
      b === B.SLEAVES ||
      b === B.DRYGRASS ||
      b === B.FLOWER_R ||
      b === B.FLOWER_Y ||
      b === B.FERN ||
      b === B.BUSH
    ) {
      MXsafe(() => breakBlock2(hit.x, hit.y, hit.z));
      FXP.emit('add', {
        x: hit.x + 0.5,
        y: hit.y + 0.6,
        z: hit.z + 0.5,
        vy: 1.5,
        life: 0.5,
        s0: 0.5,
        s1: 1,
        c0: [1, 0.7, 0.3],
        c1: [1, 0.2, 0],
        a0: 1,
        a1: 0,
      });
    }
  }
  if (G.zm) zNoise(ex, ez, 20);
}
const ROCK = [];
function rocketFire(s, g, ex, ey, ez, dx, dy, dz) {
  if (!GS.inf) s.a--;
  GS.cd = g.rate;
  GS.rec = 1;
  GS.flash = 0.09;
  SPR.vz += 1.6;
  SPR.vr += 3.4;
  G.shake = Math.max(G.shake || 0, 0.5);
  P.pitch = Math.min(1.55, P.pitch + 0.035);
  GS.rcP = (GS.rcP || 0) + 0.025;
  let m = muzzleW();
  const cp0 = CAM.position;
  if (!isFinite(m.x) || Math.hypot(m.x - cp0.x, m.y - cp0.y, m.z - cp0.z) > 1.6)
    m = new THREE.Vector3(cp0.x + dx * 0.8, cp0.y + dy * 0.8 - 0.1, cp0.z + dz * 0.8);
  const gr = new THREE.Group();
  const M = (c) => new THREE.MeshBasicMaterial({ color: c });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 10), M(0x4f5e43));
  body.rotation.x = Math.PI / 2;
  gr.add(body);
  const war = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 10), M(0x7c8a6c));
  war.rotation.x = -Math.PI / 2;
  war.position.z = -0.33;
  gr.add(war);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.05, 10), M(0xc9a24a));
  band.rotation.x = Math.PI / 2;
  band.position.z = -0.2;
  gr.add(band);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.12, 0.1), M(0x2d3528));
    f.position.z = 0.2;
    f.rotation.z = (i * Math.PI) / 2;
    f.translateY(0.07);
    gr.add(f);
  }
  gr.position.copy(m);
  gr.lookAt(m.x + dx, m.y + dy, m.z + dz);
  SC.add(gr);
  ROCK.push({ g: gr, x: m.x, y: m.y, z: m.z, vx: dx * 48, vy: dy * 48, vz: dz * 48, t: 0 });
  /* sopro traseiro */ const bx = CAM.position.x - dx * 1.2,
    by = CAM.position.y - dy * 1.2,
    bz = CAM.position.z - dz * 1.2;
  for (let i = 0; i < 14; i++)
    FXP.emit('nrm', {
      x: bx,
      y: by,
      z: bz,
      vx: -dx * rr(3, 7) + rr(-1.5, 1.5),
      vy: rr(-0.2, 1.6),
      vz: -dz * rr(3, 7) + rr(-1.5, 1.5),
      dr: 1.4,
      up: 0.3,
      life: rr(1.2, 2.4),
      s0: 0.4,
      s1: rr(1.6, 2.6),
      c0: [0.75, 0.73, 0.7],
      a0: 0.55,
      a1: 0,
    });
  for (let i = 0; i < 8; i++)
    FXP.emit('add', {
      x: m.x,
      y: m.y,
      z: m.z,
      vx: dx * rr(2, 6) + rr(-1, 1),
      vy: dy * rr(2, 6) + rr(-1, 1),
      vz: dz * rr(2, 6) + rr(-1, 1),
      dr: 3,
      life: rr(0.08, 0.18),
      s0: 0.3,
      s1: 0.05,
      c0: [1, 0.95, 0.6],
      c1: [1, 0.4, 0.05],
      a0: 1,
      a1: 0,
    });
  FXP.light(m.x, m.y, m.z, 4, [1, 0.6, 0.25], 0.12, 0);
  gunShotSnd(g);
  if (G.zm) zNoise(ex, ez, 90);
}
function rocketTick(dt) {
  for (let i = ROCK.length - 1; i >= 0; i--) {
    const r = ROCK[i];
    r.t += dt;
    let boom = false;
    const n = Math.max(1, Math.ceil((Math.hypot(r.vx, r.vy, r.vz) * dt) / 0.25)),
      h = dt / n;
    for (let k = 0; k < n && !boom; k++) {
      r.vy -= 2.2 * h;
      const nx = r.x + r.vx * h,
        ny = r.y + r.vy * h,
        nz = r.z + r.vz * h;
      if (solidAt(Math.floor(nx), Math.floor(ny), Math.floor(nz))) {
        boom = true;
        break;
      }
      r.x = nx;
      r.y = ny;
      r.z = nz;
      for (const m of MOBS)
        if (Math.hypot(m.x - r.x, m.y + (m.h || 1.6) / 2 - r.y, m.z - r.z) < (m.w || 0.8) * 0.6 + 0.45) {
          boom = true;
          break;
        }
      if (typeof CITY !== 'undefined' && CITY.npc)
        for (const p of CITY.npc)
          if (!p.dead && Math.hypot(p.x - r.x, (p.y || 0) + 0.9 - r.y, p.z - r.z) < 0.8) {
            boom = true;
            break;
          }
    }
    if (!boom && r.t > 7) boom = true;
    if (boom) {
      SC.remove(r.g);
      r.g.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      ROCK.splice(i, 1);
      MXsafe(() => grenadeBoom({ x: r.x, y: r.y, z: r.z }), 'bazuca');
      if (G.zm) zNoise(r.x, r.z, 90);
      continue;
    }
    r.g.position.set(r.x, r.y, r.z);
    r.g.lookAt(r.x + r.vx, r.y + r.vy, r.z + r.vz);
    r.g.rotateZ(r.t * 14);
    const bx = r.x - r.vx * 0.012,
      by = r.y - r.vy * 0.012,
      bz = r.z - r.vz * 0.012;
    FXP.emit('add', {
      x: bx,
      y: by,
      z: bz,
      vx: rr(-0.3, 0.3),
      vy: rr(-0.3, 0.3),
      vz: rr(-0.3, 0.3),
      dr: 4,
      life: rr(0.07, 0.14),
      s0: 0.35,
      s1: 0.1,
      c0: [1, 0.92, 0.6],
      c1: [1, 0.35, 0.05],
      a0: 1,
      a1: 0,
    });
    FXP.emit('nrm', {
      x: bx,
      y: by,
      z: bz,
      vx: rr(-0.3, 0.3),
      vy: rr(0.1, 0.6),
      vz: rr(-0.3, 0.3),
      dr: 0.8,
      up: 0.15,
      life: rr(1.6, 2.8),
      s0: 0.25,
      s1: rr(1, 1.6),
      c0: [0.82, 0.8, 0.78],
      a0: 0.5,
      a1: 0,
    });
  }
}

/* ---------- 7) MIRA: sem pisca-pisca, mira holográfica (red dot) em todas as armas e luneta nova na sniper com 2 zooms ---------- */
const AIM = { dom: null, ret: null, sc: null, scg: null, zl: 0, zbtn: null, w: 0, h: 0, tapT: 0 };
function adsToggle() {
  const n = performance.now();
  if (n - (GS.adsT || 0) < 230) return;
  GS.adsT = n;
  const s = heldItem(),
    g = s && GUNS[s.id];
  if (!g) return;
  if (GS.rel > 0) {
    GS.ads = 0;
    return;
  }
  GS.ads = GS.ads ? 0 : 1;
  if (!GS.ads) AIM.zl = 0;
  if (AC) burst(0.06, 1800, 1, 0.06, 0, 'bandpass');
}
/* visor holográfico/red dot montado no trilho (a mira fica DENTRO da janela, alinhada com o centro da tela) */
const _bg13 = buildGun;
buildGun = function (id) {
  const root = _bg13(id);
  MXsafe(() => {
    const g = GUNS[id];
    GS.sightY = null;
    GS.holo = 0;
    const R = gunRects(g);
    let L = 1e9,
      Rr = -1e9;
    R.forEach((r) => {
      L = Math.min(L, r[0]);
      Rr = Math.max(Rr, r[0] + r[2]);
    });
    const S = clamp(0.5 / (Rr - L), 0.0075, 0.0125),
      tip = g.m.tip || [Rr, 0];
    const topAt = (x) => {
      let t = 1e9;
      for (const r of g.m.body) if (Array.isArray(r) && r[0] <= x && r[0] + r[2] >= x) t = Math.min(t, r[1]);
      for (const r of g.m.mov) if (Array.isArray(r) && r[0] <= x && r[0] + r[2] >= x) t = Math.min(t, r[1]);
      return t > 1e8 ? tip[1] - 1 : t;
    };
    const pis = g.cat === 'Pistolas' || g.cat === 'Revólveres';
    const dark = gmat('#17181b'),
      glass = new THREE.MeshBasicMaterial({
        color: 0x6fb6c8,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
    const add = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(gshade(w, h, d), mat);
      m.position.set(x, y, z);
      m.renderOrder = 1000;
      root.add(m);
      return m;
    };
    if (g.zoom) {
      /* luneta 3D em cima do ferrolho */ const x0 = L + (tip[0] - L) * 0.22,
        x1 = L + (tip[0] - L) * 0.6,
        ty = Math.min(topAt(x0), topAt(x1)),
        r = 1.7 * S,
        cy = -(ty - 2.6) * S;
      const tube = new THREE.Mesh(
        shadeG(new THREE.CylinderGeometry(r, r, (x1 - x0) * S, 14), 0xffffff),
        gmat('#1b1c1f'),
      );
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, cy, (-(x0 + x1) / 2) * S);
      root.add(tube);
      for (const [xx, rr2] of [
        [x0, 2.3],
        [x1, 2.6],
      ]) {
        const b = new THREE.Mesh(
          shadeG(new THREE.CylinderGeometry(rr2 * S, rr2 * S, 2.2 * S, 14), 0xffffff),
          gmat('#141518'),
        );
        b.rotation.x = Math.PI / 2;
        b.position.set(0, cy, -xx * S);
        root.add(b);
      }
      const turret = add(
        1.6 * S,
        1.4 * S,
        1.6 * S,
        gmat('#222326'),
        0,
        cy + r + 0.6 * S,
        (-(x0 + x1) / 2) * S,
      );
      turret.rotation.y = 0.0;
      for (const xx of [x0 + 2, x1 - 2]) add(1 * S, 1.6 * S, 1.2 * S, dark, 0, -(ty - 0.9) * S, -xx * S);
      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(r * 0.92, 16),
        new THREE.MeshBasicMaterial({ color: 0x2a6070, transparent: true, opacity: 0.55, depthWrite: false }),
      );
      lens.position.set(0, cy, -(x1 + 1.1) * S);
      root.add(lens);
      GS.sightY = (ty - 2.6) * S;
    } else if (g.sp === 'flame') {
      GS.sightY = (topAt(tip[0] * 0.5) - 1.5) * S;
    } else {
      /* holográfico */ const hx = pis ? Math.max(L + 1, 1.5) : L + (tip[0] - L) * 0.34,
        ty = topAt(hx),
        W = (pis ? 2.6 : 3.8) * S,
        Hh = (pis ? 2.2 : 3.2) * S,
        cy = -(ty - (pis ? 1.9 : 2.9)) * S,
        z = -hx * S,
        bar = 0.45 * S;
      add(W * 0.9, 0.9 * S, (pis ? 2.2 : 3.2) * S, dark, 0, -(ty - 0.45) * S, z); /* base */
      add(bar, Hh, (pis ? 1.6 : 2.4) * S, dark, -W / 2, cy, z);
      add(bar, Hh, (pis ? 1.6 : 2.4) * S, dark, W / 2, cy, z);
      add(W + bar, bar, (pis ? 1.6 : 2.6) * S, dark, 0, cy + Hh / 2, z);
      if (!pis)
        add(
          0.9 * S,
          1.2 * S,
          1.2 * S,
          gmat('#2b2d31'),
          W / 2 + 0.6 * S,
          cy - 0.3 * S,
          z + 0.3 * S,
        ); /* botão */
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), glass);
      gl.position.set(0, cy, z - (pis ? 0.75 : 1.15) * S);
      root.add(gl);
      GS.sightY = (ty - (pis ? 1.9 : 2.9)) * S;
      GS.holo = 1;
    }
    root.traverse((o) => {
      if (o.material) o.material.depthTest = false;
    });
  }, 'visor');
  return root;
};
function aimUI() {
  if (AIM.dom) return;
  const st = document.createElement('style');
  st.textContent = `
#aimRet{position:fixed;left:50%;top:50%;width:0;height:0;z-index:9;pointer-events:none;opacity:0}
#aimRet i{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:#ff2a2a;box-shadow:0 0 6px 2px rgba(255,40,40,.75),0 0 1px 1px #ff8080 inset}
#aimRet b{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;border:1.5px solid rgba(255,60,60,.72);box-shadow:0 0 4px rgba(255,40,40,.5)}
#aimRet u{position:absolute;background:rgba(255,60,60,.8);box-shadow:0 0 3px rgba(255,40,40,.6)}
#aimSc{position:fixed;inset:0;z-index:9;pointer-events:none;display:none}
#aimZ{position:fixed;z-index:12;right:max(160px,calc(148px + env(safe-area-inset-right)));bottom:max(190px,calc(174px + env(safe-area-inset-bottom)));display:none;font:bold 16px monospace}
#aimZK{position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:10;color:#cfe;font:bold 14px monospace;text-shadow:1px 1px 0 #000;pointer-events:none;display:none}`;
  document.head.appendChild(st);
  const r = document.createElement('div');
  r.id = 'aimRet';
  r.innerHTML =
    '<b></b><i></i><u style="left:-1px;top:-36px;width:2px;height:8px"></u><u style="left:-1px;top:28px;width:2px;height:8px"></u><u style="top:-1px;left:-36px;height:2px;width:8px"></u><u style="top:-1px;left:28px;height:2px;width:8px"></u>';
  document.body.appendChild(r);
  AIM.ret = r;
  const c = document.createElement('canvas');
  c.id = 'aimSc';
  document.body.appendChild(c);
  AIM.sc = c;
  AIM.scg = c.getContext('2d');
  const k = document.createElement('div');
  k.id = 'aimZK';
  document.body.appendChild(k);
  AIM.zk = k;
  const b = document.createElement('div');
  b.className = 'tb';
  b.id = 'aimZ';
  b.textContent = '🔍';
  const tc = $('touch');
  (tc || document.body).appendChild(b);
  AIM.zbtn = b;
  b.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    aimZoom();
  });
  addEventListener(
    'wheel',
    (e) => {
      const s = heldItem(),
        g = s && GUNS[s.id];
      if (g && g.zoom && GS.adsK > 0.5) {
        aimZoom(e.deltaY < 0 ? 1 : 0);
      }
    },
    { passive: true },
  );
  const old = $('mxScope');
  if (old) old.style.background = 'none';
  AIM.dom = 1;
}
function aimZoom(v) {
  AIM.zl = v == null ? (AIM.zl ? 0 : 1) : v;
  if (AC) burst(0.04, 2600, 1.5, 0.08, 0, 'bandpass');
  AIM.zt = 1.2;
}
function drawScope() {
  const c = AIM.sc,
    W = innerWidth,
    H = innerHeight,
    dpr = Math.min(2, devicePixelRatio || 1);
  if (AIM.w === W && AIM.h === H && AIM.drawn) return;
  AIM.w = W;
  AIM.h = H;
  AIM.drawn = 1;
  c.width = W * dpr;
  c.height = H * dpr;
  c.style.width = W + 'px';
  c.style.height = H + 'px';
  const g = AIM.scg;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = W / 2,
    cy = H / 2,
    R = Math.min(W, H) * 0.47;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.2832);
  g.fill();
  g.globalCompositeOperation = 'source-over';
  /* sombra da borda da lente e reflexo */ let gr = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(0.8, 'rgba(0,0,0,.25)');
  gr.addColorStop(1, 'rgba(0,0,0,.95)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.2832);
  g.fill();
  gr = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, 0, cx - R * 0.35, cy - R * 0.4, R * 0.9);
  gr.addColorStop(0, 'rgba(170,220,255,.07)');
  gr.addColorStop(1, 'rgba(170,220,255,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.2832);
  g.fill();
  g.strokeStyle = 'rgba(30,30,30,.9)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, R - 1.5, 0, 6.2832);
  g.stroke();
  /* retículo mil-dot: postes grossos nas bordas, linhas finas no centro */ g.fillStyle = '#050505';
  const post = Math.max(3, R * 0.018),
    thin = Math.max(1, R * 0.0035),
    gap = R * 0.42;
  g.fillRect(cx - R, cy - post / 2, R - gap, post);
  g.fillRect(cx + gap, cy - post / 2, R - gap, post);
  g.fillRect(cx - post / 2, cy + gap, post, R - gap);
  g.fillRect(cx - post / 2, cy - R, post, R - gap);
  g.fillRect(cx - gap, cy - thin / 2, gap * 2, thin);
  g.fillRect(cx - thin / 2, cy - gap, thin, gap * 2);
  const md = R * 0.082;
  for (let i = 1; i <= 4; i++)
    for (const s of [-1, 1]) {
      const r = Math.max(1.6, R * 0.009);
      g.beginPath();
      g.ellipse(cx + s * i * md, cy, r * 1.25, r, 0, 0, 6.2832);
      g.fill();
      g.beginPath();
      g.ellipse(cx, cy + s * i * md, r, r * 1.25, 0, 0, 6.2832);
      g.fill();
    }
  /* marcas de queda (BDC) */ for (let i = 1; i <= 3; i++) {
    g.fillRect(cx - R * 0.04 * (1 + i * 0.3), cy + i * md + md * 0.5, R * 0.08 * (1 + i * 0.3), thin);
  }
  g.fillStyle = 'rgba(255,40,30,.95)';
  g.shadowColor = 'rgba(255,40,30,.9)';
  g.shadowBlur = 6;
  g.beginPath();
  g.arc(cx, cy, Math.max(1.6, R * 0.0065), 0, 6.2832);
  g.fill();
  g.shadowBlur = 0;
}
function aimTick(dt) {
  aimUI();
  const s = heldItem(),
    g = s && GUNS[s.id],
    ak = GS.adsK || 0;
  /* troca de arma, correr ou recarregar tira a mira */
  if (g && GS.ads && (GS.rel > 0 || (inp.sprint && Math.hypot(P.vx, P.vz) > 5.2 && !g.zoom))) GS.ads = 0;
  if (!g && GS.ads) GS.ads = 0;
  const cr = $('cross');
  _sty(cr, 'opacity', g && ak > 0.25 ? String(Math.max(0, 1 - ak * 2)) : '');
  const holo = g && !g.zoom && g.sp !== 'flame';
  _sty(AIM.ret, 'opacity', holo && ak > 0.7 ? String(Math.min(1, (ak - 0.7) / 0.25)) : '0');
  if (holo) {
    const pis = g.cat === 'Pistolas' || g.cat === 'Revólveres';
    _sty(AIM.ret, 'transform', pis ? 'scale(.75)' : '');
  }
  const scoped = !!(g && g.zoom && ak > 0.82 && GS.ads);
  if (scoped) drawScope();
  _sty(AIM.sc, 'display', scoped ? 'block' : 'none');
  _sty(AIM.sc, 'opacity', scoped ? String(Math.min(1, (ak - 0.82) / 0.12)) : '0');
  _sty($('mxScope'), 'display', 'none');
  if (GS.model && g && g.zoom) GS.model.visible = !scoped;
  if (typeof ARMS !== 'undefined' && ARMS.g && scoped) ARMS.g.visible = false;
  _sty(AIM.zbtn, 'display', scoped && typeof coarse !== 'undefined' && coarse ? 'flex' : 'none');
  _sty(AIM.zk, 'display', scoped ? 'block' : 'none');
  if (scoped)
    AIM.zk.textContent =
      (AIM.zl ? '8×' : '4×') + (typeof coarse !== 'undefined' && coarse ? '' : '  • roda do mouse: zoom');
  const f0 = CFG.fov || 75,
    zm = AIM.zl ? 8 : 4;
  GS.zf = (2 * Math.atan(Math.tan((f0 * Math.PI) / 360) / zm) * 180) / Math.PI;
  /* sensibilidade proporcional ao zoom */ window.__SK =
    g && ak > 0.3 ? Math.max(0.12, (CAM ? CAM.fov : f0) / f0) : 1;
  /* respiração na luneta (agachado segura o fôlego) */ if (scoped && !P.dead) {
    AIM.br = (AIM.br || 0) + dt;
    const k = (inp.sneak ? 0.15 : 1) * 0.0011 * (AIM.zl ? 1.4 : 1);
    P.yaw += Math.cos(AIM.br * 0.9) * k * dt * 6;
    P.pitch += Math.sin(AIM.br * 1.7) * k * dt * 5;
  }
  /* câmera volta depois do coice */
  GS.rcT = (GS.rcT || 0) - dt;
  if (GS.rcT <= 0 && (GS.rcP || GS.rcY)) {
    const k = 1 - Math.exp(-dt * 10),
      a = (GS.rcP || 0) * k,
      b = (GS.rcY || 0) * k;
    P.pitch = clamp(P.pitch - a, -1.55, 1.55);
    P.yaw -= b;
    GS.rcP -= a;
    GS.rcY -= b;
    if (Math.abs(GS.rcP) < 1e-4) GS.rcP = 0;
    if (Math.abs(GS.rcY) < 1e-4) GS.rcY = 0;
  }
  if (!inp.plc) inp.tapPlc = 0;
}

/* ---------- 8) TEXTURAS REAIS DAS ARMAS (256 px): aço escovado, oxidado com desgaste nas quinas, polímero pontilhado, madeira de nogueira, cerakote, latão ---------- */
gtex = function (cls) {
  if (GS.tex[cls]) return GS.tex[cls];
  const N = 256,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d'),
    im = x.createImageData(N, N),
    D = im.data;
  let sd = cls.length * 977 + 13;
  const rnd = () => {
    sd = (sd * 16807) % 2147483647;
    return sd / 2147483647;
  };
  const nz = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) nz[i] = rnd();
  const at = (a, b) => nz[(((b % N) + N) % N) * N + (((a % N) + N) % N)];
  const vn = (X, Y, s) => {
    const x0 = Math.floor(X / s),
      y0 = Math.floor(Y / s),
      fx = X / s - x0,
      fy = Y / s - y0,
      u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy);
    const A = at(x0 * 7, y0 * 13),
      B = at(x0 * 7 + 7, y0 * 13),
      C = at(x0 * 7, y0 * 13 + 13),
      Dd = at(x0 * 7 + 7, y0 * 13 + 13);
    return A + (B - A) * u + (C - A) * v + (A - B - C + Dd) * u * v;
  };
  const fbm = (X, Y) => vn(X, Y, 32) * 0.5 + vn(X, Y, 16) * 0.25 + vn(X, Y, 8) * 0.15 + vn(X, Y, 4) * 0.1;
  /* riscos finos de uso */ const scr = new Float32Array(N * N);
  for (let k = 0; k < (cls === 'wood' ? 6 : cls === 'poly' ? 10 : 36); k++) {
    let px = rnd() * N,
      py = rnd() * N;
    const a = (rnd() - 0.5) * (cls === 'steel' ? 0.25 : 1.6),
      l = 8 + rnd() * 40,
      w = rnd() * 0.5 + 0.3;
    for (let t = 0; t < l; t++) {
      const ix = Math.floor(px + Math.cos(a) * t),
        iy = Math.floor(py + Math.sin(a) * t);
      scr[(((iy % N) + N) % N) * N + (((ix % N) + N) % N)] = w;
    }
  }
  for (let y = 0; y < N; y++)
    for (let X = 0; X < N; X++) {
      let v = 1;
      const e = Math.min(X, N - 1 - X, y, N - 1 - y),
        edge = e < 4 ? (4 - e) / 4 : 0,
        n = at(X, y),
        f = fbm(X, y),
        s = scr[y * N + X];
      if (cls === 'wood') {
        const w = X * 0.06 + fbm(X * 0.5, y * 2.2) * 9 + Math.sin(y * 0.03) * 2;
        const ring = Math.sin(w * 2.2);
        v = 0.8 + ring * 0.07 + (f - 0.5) * 0.22 + (n - 0.5) * 0.05;
        if (ring > 0.9) v -= 0.12;
        if (at(X * 3, y) > 0.985) v -= 0.25;
        /* poros */ v += edge * 0.06;
      } else if (cls === 'steel') {
        const br = (at(X >> 2, y) + at((X >> 2) + 1, y)) * 0.5;
        v = 0.86 + (br - 0.5) * 0.2 + (f - 0.5) * 0.08 + s * 0.22 + edge * 0.22;
      } else if (cls === 'blued') {
        v = 0.82 + (f - 0.5) * 0.16 + (n - 0.5) * 0.04 + s * 0.3 + edge * (0.35 + n * 0.25);
        if (vn(X, y, 6) > 0.82) v += 0.05;
      } else if (cls === 'poly') {
        const st = n > 0.62 ? 0.12 : n < 0.2 ? -0.1 : 0;
        v = 0.9 + st * (1 - edge) + (f - 0.5) * 0.06 + edge * 0.12 + s * 0.1;
      } else if (cls === 'cera') {
        v = 0.9 + (f - 0.5) * 0.18 + (n > 0.97 ? 0.12 : 0) + edge * (n > 0.5 ? 0.32 : 0.1) + s * 0.15;
      } else if (cls === 'brass') {
        v = 0.85 + (f - 0.5) * 0.25 + (y < N * 0.22 ? 0.22 : 0) + s * 0.2 + edge * 0.1;
      }
      const o = (y * N + X) * 4,
        q = Math.max(0, Math.min(255, v * 200));
      D[o] = D[o + 1] = D[o + 2] = q;
      D[o + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  const T = new THREE.CanvasTexture(c);
  T.wrapS = T.wrapT = THREE.RepeatWrapping;
  T.magFilter = THREE.LinearFilter;
  T.minFilter = THREE.LinearMipmapLinearFilter;
  T.anisotropy = Math.min(
    8,
    R && R.capabilities && R.capabilities.getMaxAnisotropy ? R.capabilities.getMaxAnisotropy() : 4,
  );
  return (GS.tex[cls] = T);
};
/* qualidade mínima: texturas das armas em 128 px (economiza memória em celular fraco) */
const _gtex13 = gtex;
gtex = function (cls) {
  if (CFG.gfx13 === 'min' && !GS.tex[cls]) {
    const T = _gtex13(cls);
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      c.getContext('2d').drawImage(T.image, 0, 0, 64, 64);
      T.image = c;
      T.needsUpdate = true;
    } catch (e) {}
    return T;
  }
  return _gtex13(cls);
};

/* ---------- 9) ÁUDIO QUE NUNCA SOME: vigia o som, conserta filtro "travado" (NaN) e reconstrói a saída ---------- */
const AFIX = { an: null, buf: null, zero: 0, last: 0, rb: 0 };
(function () {
  try {
    const AP = window.AudioParam && AudioParam.prototype;
    if (AP && !AP.__fx13) {
      AP.__fx13 = 1;
      for (const k of [
        'setValueAtTime',
        'linearRampToValueAtTime',
        'exponentialRampToValueAtTime',
        'setTargetAtTime',
      ]) {
        const o = AP[k];
        if (!o) continue;
        AP[k] = function (v, t, c) {
          if (!isFinite(v) || !isFinite(t) || (c !== undefined && !isFinite(c))) return this;
          if (k === 'exponentialRampToValueAtTime' && v === 0) v = 1e-4;
          try {
            return o.apply(this, arguments);
          } catch (e) {
            return this;
          }
        };
      }
      const d = Object.getOwnPropertyDescriptor(AP, 'value');
      if (d && d.set) {
        Object.defineProperty(AP, 'value', {
          get: d.get,
          set(v) {
            if (isFinite(v)) d.set.call(this, v);
          },
          configurable: true,
        });
      }
    }
    const PN = window.PannerNode && PannerNode.prototype;
    if (PN && PN.setPosition && !PN.__fx13) {
      PN.__fx13 = 1;
      const o = PN.setPosition;
      PN.setPosition = function (x, y, z) {
        if (isFinite(x) && isFinite(y) && isFinite(z)) return o.call(this, x, y, z);
      };
    }
    const AL = window.AudioListener && AudioListener.prototype;
    if (AL && AL.setPosition && !AL.__fx13) {
      AL.__fx13 = 1;
      const o = AL.setPosition,
        o2 = AL.setOrientation;
      AL.setPosition = function (x, y, z) {
        if (isFinite(x) && isFinite(y) && isFinite(z)) return o.call(this, x, y, z);
      };
      if (o2)
        AL.setOrientation = function () {
          for (const a of arguments) if (!isFinite(a)) return;
          return o2.apply(this, arguments);
        };
    }
  } catch (e) {}
})();
function audioRebuild(why) {
  if (!AC || !MG) return;
  try {
    const T = AC.currentTime;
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
    try {
      MG.disconnect();
    } catch (e) {}
    MG.connect(cmp);
    cmp.connect(clip);
    clip.connect(AC.destination);
    const nUW = AC.createBiquadFilter();
    nUW.type = 'lowpass';
    nUW.frequency.value = Math.min(22000, AC.sampleRate * 0.45);
    nUW.Q.value = 0.6;
    nUW.connect(MG);
    const old = UW;
    [MUSG, SFXG, MOBG, AMBG].forEach((g) => {
      if (!g) return;
      try {
        g.disconnect(old);
      } catch (e) {}
      g.connect(nUW);
    });
    try {
      old.disconnect();
    } catch (e) {}
    UW = nUW;
    if (REVG) {
      const b = REVG.buffer;
      try {
        REVG.disconnect();
      } catch (e) {}
      const r = AC.createConvolver();
      r.buffer = b;
      const rg = AC.createGain();
      rg.gain.value = 0.55;
      r.connect(rg);
      rg.connect(nUW);
      REVG = r;
    }
    if (AFIX.an) {
      try {
        MG.connect(AFIX.an);
      } catch (e) {}
    }
    AFIX.rb++;
    if (typeof audioVol === 'function') audioVol();
    console.warn('[som] saída reconstruída (' + why + ')');
  } catch (e) {
    console.warn('rebuild', e);
  }
}
function audioWatch() {
  if (!AC || !MG) return;
  if (!AFIX.an) {
    try {
      AFIX.an = AC.createAnalyser();
      AFIX.an.fftSize = 512;
      AFIX.buf = new Float32Array(512);
      MG.connect(AFIX.an);
    } catch (e) {
      return;
    }
  }
  if (AC.state !== 'running') return;
  let bad = false,
    mx = 0;
  try {
    AFIX.an.getFloatTimeDomainData(AFIX.buf);
  } catch (e) {
    return;
  }
  for (let i = 0; i < AFIX.buf.length; i++) {
    const v = AFIX.buf[i];
    if (!isFinite(v)) {
      bad = true;
      break;
    }
    const a = Math.abs(v);
    if (a > mx) mx = a;
  }
  if (bad) {
    audioRebuild('NaN');
    AFIX.zero = 0;
    return;
  }
  /* silêncio total por muito tempo com o jogo rodando e volume ligado: reconstrói por garantia */
  if (mx < 1e-7 && G.run && !document.hidden && CFG.vol > 0 && (CFG.amb > 0 || CFG.mus > 0)) {
    AFIX.zero++;
    if (AFIX.zero >= 25) {
      AFIX.zero = 0;
      audioRebuild('silêncio');
    }
  } else AFIX.zero = 0;
}
setInterval(() => MXsafe(audioWatch, 'som'), 1000);
/* filtros criados pelo jogo nunca passam do limite seguro (evita filtro instável que "mata" o som) */
(function () {
  try {
    const BP = window.BiquadFilterNode;
    if (!BP || !window.AudioContext) return;
    const AC0 = (window.AudioContext || window.webkitAudioContext).prototype;
    const o = AC0.createBiquadFilter;
    if (!o || o.__fx13) return;
    AC0.createBiquadFilter = function () {
      const f = o.call(this),
        ny = this.sampleRate * 0.45;
      const fp = f.frequency;
      for (const k of [
        'setValueAtTime',
        'linearRampToValueAtTime',
        'exponentialRampToValueAtTime',
        'setTargetAtTime',
      ]) {
        const m = fp[k].bind(fp);
        fp[k] = (v, ...r) => m(Math.min(ny, Math.max(10, +v || 10)), ...r);
      }
      const q = f.Q;
      for (const k of ['setValueAtTime', 'linearRampToValueAtTime', 'setTargetAtTime']) {
        const m = q[k].bind(q);
        q[k] = (v, ...r) => m(Math.min(30, +v || 0), ...r);
      }
      return f;
    };
    AC0.createBiquadFilter.__fx13 = 1;
  } catch (e) {}
})();

/* ---------- 10) TIQUE ---------- */
const _ucam13 = updCamera;
updCamera = function () {
  const now = performance.now(),
    dt = Math.min(0.05, (now - (MCA.lt || now)) / 1000);
  MCA.lt = now;
  MXsafe(() => sprStep(dt), 'mola');
  _ucam13.apply(this, arguments);
  MXsafe(() => aimTick(dt), 'mira');
};
const _mt13 = monTick;
monTick = function (dt) {
  _mt13(dt);
  MXsafe(() => {
    rocketTick(dt);
    flameSndTick(dt);
    /* golpe com arma branca acertou: sangue + som */ const s = heldItem(),
      d = s && MEL13[s.id];
    if (P.atkT > (MELS.t || 0) + 0.2 && d) {
      const cp = Math.cos(P.pitch),
        dx = -Math.sin(P.yaw) * cp,
        dy = Math.sin(P.pitch),
        dz = -Math.cos(P.yaw) * cp,
        mh = mobRay(P.x, P.y + 1.62, P.z, dx, dy, dz, 3.8);
      melHitFx(mh && mh.m, d, P.x + dx * 1.7, P.y + 1.62 + dy * 1.7, P.z + dz * 1.7);
    }
    MELS.t = P.atkT;
  }, 'tique13');
};
