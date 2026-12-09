'use strict';
/* ================= MINE LUIZ 14: braços e armas, água viva, pássaros, aviões, veículos, sons da natureza, climas, cheats ================= */
/* ---- 1. tudo que fica preso na câmera (arma, braços, item) é desenhado por cima da água ---- */
heldFix = function () {
  if (typeof CAM === 'undefined' || !CAM) return;
  for (const ch of CAM.children)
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
};
/* ---- 2. braços com cotovelo (2 segmentos), mãos com dedos segurando a arma ---- */
const AY = new THREE.Vector3(0, 1, 0),
  AV1 = new THREE.Vector3(),
  AV2 = new THREE.Vector3(),
  AV3 = new THREE.Vector3();
function aSeg(o, a, b) {
  AV1.subVectors(b, a);
  const L = AV1.length();
  o.position.copy(a);
  o.quaternion.setFromUnitVectors(AY, AV1.multiplyScalar(1 / (L || 1)));
  o.scale.set(1, L, 1);
}
function aIK(S, H, a, b, pole) {
  const d = AV2.subVectors(H, S),
    L = Math.min(d.length(), (a + b) * 0.995),
    dir = d.normalize();
  const x = (a * a - b * b + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, a * a - x * x));
  const p = AV3.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  return S.clone().addScaledVector(dir, x).addScaledVector(p, h);
}
armsBuild = function () {
  if (ARMS.g || !CAM) return;
  const g = new THREE.Group();
  CAM.add(g);
  ARMS.g = g;
  const mat = (ARMS.mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  }));
  const SL = 0x46533a,
    SL2 = 0x39452f,
    SK = 0xd6a47c,
    GL = 0x24262b,
    CF = 0x2c3324;
  const limb = (r0, r1, c, skin) => {
    const o = new THREE.Group();
    const geo = shadeG(new THREE.CylinderGeometry(r1, r0, skin ? 0.62 : 1, 10), c);
    geo.translate(0, skin ? 0.31 : 0.5, 0);
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 998;
    o.add(m);
    if (skin) {
      const cuff = shadeG(new THREE.CylinderGeometry(r1 * 1.12, r1 * 1.12, 0.08, 10), CF);
      cuff.translate(0, 0.62, 0);
      const c2 = new THREE.Mesh(cuff, mat);
      c2.renderOrder = 998;
      o.add(c2);
      const sk = shadeG(new THREE.CylinderGeometry(r1 * 0.74, r1 * 0.86, 0.36, 10), SK);
      sk.translate(0, 0.82, 0);
      const s2 = new THREE.Mesh(sk, mat);
      s2.renderOrder = 998;
      o.add(s2);
    }
    g.add(o);
    return o;
  };
  const B = (par, w, h, d, c, x, y, z, rx) => {
    const m = new THREE.Mesh(gbox(w, h, d, c), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    m.renderOrder = 1001;
    par.add(m);
    return m;
  };
  const handR = () => {
    const h = new THREE.Group();
    B(h, 0.034, 0.085, 0.075, GL, 0.028, -0.01, 0); /* palma (luva) do lado direito do cabo */
    for (let k = 0; k < 3; k++) {
      B(h, 0.058, 0.017, 0.02, GL, 0, -0.03 - k * 0.021, -0.036);
      B(h, 0.02, 0.016, 0.022, SK, -0.032, -0.03 - k * 0.021, -0.028);
    } /* dedos fechados em volta do cabo */
    B(h, 0.018, 0.016, 0.05, GL, 0.0, 0.008, -0.05);
    B(h, 0.016, 0.014, 0.022, SK, 0.0, 0.008, -0.083);
    /* indicador no gatilho */ B(h, 0.016, 0.018, 0.06, GL, -0.026, 0.022, -0.01);
    B(h, 0.014, 0.016, 0.02, SK, -0.026, 0.024, -0.048); /* polegar */
    g.add(h);
    return h;
  };
  const handL = () => {
    const h = new THREE.Group();
    B(h, 0.082, 0.026, 0.095, GL, 0, -0.034, 0); /* palma por baixo do guarda-mão */
    for (let k = 0; k < 4; k++) {
      B(h, 0.018, 0.05, 0.02, GL, -0.04, -0.01, -0.035 + k * 0.023);
      B(h, 0.017, 0.022, 0.019, SK, -0.04, 0.024, -0.035 + k * 0.023);
    } /* dedos subindo pelo lado */
    B(h, 0.016, 0.04, 0.05, GL, 0.04, -0.012, 0.005);
    B(h, 0.015, 0.02, 0.022, SK, 0.04, 0.016, -0.02); /* polegar do outro lado */
    g.add(h);
    return h;
  };
  ARMS.lu = limb(0.064, 0.058, SL);
  ARMS.ru = limb(0.064, 0.058, SL);
  ARMS.lf = limb(0.056, 0.048, SL2, true);
  ARMS.rf = limb(0.056, 0.048, SL2, true);
  ARMS.lh = handL();
  ARMS.rh = handR();
  const sh = new THREE.Mesh(gbox(0.026, 0.026, 0.065, 0xb51d1d), mat);
  sh.renderOrder = 1002;
  sh.position.set(0, -0.005, -0.01);
  ARMS.lh.add(sh);
  ARMS.shell = sh;
};
const SHL = new THREE.Vector3(-0.24, -0.46, 0.16),
  SHR = new THREE.Vector3(0.3, -0.44, 0.2),
  POLEL = new THREE.Vector3(-0.9, -1, 0.35),
  POLER = new THREE.Vector3(1, -1, 0.4),
  WOFF = new THREE.Vector3();
armsPose = function (g, LHg, RHg, shell) {
  armsBuild();
  if (!ARMS.g) return;
  const T = heldG.matrix,
    lh = LHg.clone().applyMatrix4(T),
    rh = RHg.clone().applyMatrix4(T);
  ARMS.g.visible = !!GS.model && GS.model.visible;
  ARMS.shell.visible = !!shell;
  ARMS.lh.position.copy(lh);
  ARMS.rh.position.copy(rh);
  ARMS.lh.quaternion.copy(heldG.quaternion);
  ARMS.rh.quaternion.copy(heldG.quaternion);
  const wl = lh.clone().add(WOFF.set(-0.01, -0.04, 0.055).applyQuaternion(heldG.quaternion)),
    wr = rh.clone().add(WOFF.set(0.03, -0.035, 0.05).applyQuaternion(heldG.quaternion));
  const el = aIK(SHL, wl, 0.4, 0.42, POLEL),
    er = aIK(SHR, wr, 0.36, 0.38, POLER);
  aSeg(ARMS.lu, SHL, el);
  aSeg(ARMS.lf, el, wl);
  aSeg(ARMS.ru, SHR, er);
  aSeg(ARMS.rf, er, wr);
  MXsafe(() => reloadExtra(g, LHg), 'recarga');
};
/* mão de apoio embaixo do guarda-mão (antes ficava em cima do cano); nas pistolas ela segura por baixo da outra mão */
function fixFore(id) {
  const g = GUNS[id];
  if (!g || !GS.pts) return;
  const R = gunRects(g);
  let L = 1e9,
    Rr = -1e9;
  R.forEach((r) => {
    L = Math.min(L, r[0]);
    Rr = Math.max(Rr, r[0] + r[2]);
  });
  const S = clamp(0.5 / (Rr - L), 0.0075, 0.0125),
    V = (x, y) => new THREE.Vector3(0, -y * S, -x * S);
  if (g.cat === 'Pistolas' || g.cat === 'Revólveres') {
    GS.pts.F = V(0.5, 7).add(new THREE.Vector3(-0.03, -0.005, 0));
    return;
  }
  const tip = g.m.tip || [Rr, 0],
    fx = g.m.fore ? g.m.fore[0] : L + (tip[0] - L) * 0.6;
  let bot = -1e9;
  for (const r of g.m.body) {
    if (!Array.isArray(r)) continue;
    if (r[0] <= fx && r[0] + r[2] >= fx) bot = Math.max(bot, r[1] + r[3]);
  }
  if (bot < -1e8) bot = tip[1] + 2;
  GS.pts.F = V(fx, bot + 0.4);
  GS.pts.TOP = (() => {
    let t = 1e9;
    for (const r of g.m.body) if (Array.isArray(r) && r[0] <= fx && r[0] + r[2] >= fx) t = Math.min(t, r[1]);
    return t;
  })();
  GS.S = S;
}
/* detalhes no modelo: cano redondo, quebra-chama, alça de mira, massa de mira, trilho e guarda-mato */
function gunDetail(root, id) {
  const g = GUNS[id];
  if (!g) return;
  const R = gunRects(g);
  let L = 1e9,
    Rr = -1e9;
  R.forEach((r) => {
    L = Math.min(L, r[0]);
    Rr = Math.max(Rr, r[0] + r[2]);
  });
  const S = clamp(0.5 / (Rr - L), 0.0075, 0.0125),
    tip = g.m.tip || [Rr, 0];
  const add = (geo, col, x, y, z, rx) => {
    const m = new THREE.Mesh(geo, gmat(col));
    m.position.set(0, -y * S, -x * S);
    if (rx) m.rotation.x = rx;
    m.renderOrder = 1000;
    m.material.depthTest = false;
    root.add(m);
    return m;
  };
  const topAt = (x) => {
    let t = 1e9;
    for (const r of g.m.body) if (Array.isArray(r) && r[0] <= x && r[0] + r[2] >= x) t = Math.min(t, r[1]);
    return t > 1e8 ? tip[1] - 1 : t;
  };
  const pis = g.cat === 'Pistolas' || g.cat === 'Revólveres',
    len = pis ? 4 : Math.max(5, (tip[0] - L) * 0.28),
    br = Math.max(0.009, 1.05 * S);
  const bar = shadeG(new THREE.CylinderGeometry(br, br, len * S, 12), 0xffffff);
  add(bar, '#26262a', tip[0] - len / 2, tip[1] + 0.5, 0, Math.PI / 2);
  if (!pis) {
    const mb = shadeG(new THREE.CylinderGeometry(br * 1.45, br * 1.45, 1.8 * S, 8), 0xffffff);
    add(mb, '#1c1c1f', tip[0] + 0.4, tip[1] + 0.5, 0, Math.PI / 2);
    const ty = topAt(tip[0] - 3);
    add(gshade(0.6 * S, 2.2 * S, 0.6 * S), '#1a1a1c', tip[0] - 3, ty - 1.1, 0);
    const rx0 = L + (tip[0] - L) * 0.25,
      rx1 = L + (tip[0] - L) * 0.5,
      ry = topAt((rx0 + rx1) / 2);
    for (let x = rx0; x < rx1; x += 1.4) add(gshade(0.7 * S, 0.7 * S, 1.2 * S), '#2a2a2e', x, ry - 0.35, 0);
    add(gshade(0.8 * S, 1.6 * S, 1.0 * S), '#1a1a1c', rx0, ry - 0.9, 0);
  } else {
    const ty = topAt(tip[0] - 1.5);
    add(gshade(0.5 * S, 1 * S, 0.5 * S), '#111', tip[0] - 1.5, ty - 0.5, 0);
    add(gshade(0.5 * S, 1 * S, 1.2 * S), '#111', 1, topAt(1) - 0.5, 0);
  }
  /* guarda-mato */ const gx = pis ? 2.2 : Math.max(2, (g.m.well || [7])[0] - 2.5),
    gy = pis ? 3.2 : 4.2;
  add(gshade(3.2 * S, 0.5 * S, 0.7 * S), '#1c1c1f', gx, gy, 0);
  add(gshade(0.5 * S, 1.6 * S, 0.7 * S), '#1c1c1f', gx + 1.4, gy - 0.8, 0);
}
const _buildGun8 = buildGun;
buildGun = function (id) {
  const root = _buildGun8(id);
  try {
    fixFore(id);
    gunDetail(root, id);
  } catch (e) {
    console.warn('arma', e);
  }
  return root;
};
/* recarga: o pente velho cai no chão, a mão traz o novo da cintura e encaixa; fumaça no cano depois do tiro */
const DROPS = [];
function reloadExtra(g, LH) {
  const Pp = GS.parts,
    K = GS.pts || {};
  if (!Pp.mag || GS.rel <= 0 || g.k === 'pump' || g.k === 'rev') {
    GS.dropT = 0;
    return;
  }
  const r = 1 - GS.rel / GS.relT;
  if (r > 0.26 && !GS.dropT && Pp.mag.children.length) {
    GS.dropT = 1;
    Pp.mag.updateMatrixWorld(true);
    const cl = Pp.mag.clone(true);
    cl.traverse((o) => {
      if (o.material) {
        o.material = o.material.clone();
        o.material.depthTest = true;
        o.material.depthWrite = true;
        o.material.transparent = false;
        o.renderOrder = 0;
      }
    });
    const p = new THREE.Vector3(),
      q = new THREE.Quaternion(),
      s = new THREE.Vector3();
    Pp.mag.matrixWorld.decompose(p, q, s);
    cl.position.copy(p);
    cl.quaternion.copy(q);
    cl.scale.copy(s);
    SC.add(cl);
    DROPS.push({ o: cl, vx: P.vx * 0.5, vy: -0.5, vz: P.vz * 0.5, t: 0, rs: rr(-6, 6) });
  }
  if (r < 0.2) GS.dropT = 0;
  if (r > 0.36 && r < 0.54 && K.MB) {
    Pp.mag.visible = true;
    Pp.mag.position
      .copy(LH)
      .sub(K.MB)
      .add(AV1.set(0, 0.035, 0));
  } else if (r > 0.26 && r <= 0.36) Pp.mag.visible = false;
}
function dropTick(dt) {
  for (let i = DROPS.length - 1; i >= 0; i--) {
    const d = DROPS[i];
    d.t += dt;
    if (!d.rest) {
      d.vy -= 18 * dt;
      d.o.position.x += d.vx * dt;
      d.o.position.y += d.vy * dt;
      d.o.position.z += d.vz * dt;
      d.o.rotation.x += d.rs * dt;
      d.o.rotation.z += d.rs * 0.6 * dt;
      const p = d.o.position;
      if (solidAt(Math.floor(p.x), Math.floor(p.y - 0.03), Math.floor(p.z))) {
        d.rest = 1;
        p.y = Math.floor(p.y - 0.03) + 1.02;
        d.o.rotation.x = Math.PI / 2;
        if (AC) clack(1200, 0.25);
      }
    }
    if (d.t > 12) {
      SC.remove(d.o);
      DROPS.splice(i, 1);
    }
  }
}
const SMOKE = [];
let SMKT = null;
function smokeTex() {
  if (SMKT) return SMKT;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    gr = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(220,220,220,.7)');
  gr.addColorStop(1, 'rgba(220,220,220,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  SMKT = new THREE.CanvasTexture(c);
  return SMKT;
}
const _fireGun8 = fireGun;
fireGun = function (s, g, ex, ey, ez, dx, dy, dz) {
  const r = _fireGun8(s, g, ex, ey, ez, dx, dy, dz);
  MXsafe(() => {
    if (GS.model && GS.parts && GS.parts.mz) {
      const p = GS.model.localToWorld(GS.parts.mz.clone());
      for (let i = 0; i < (g.pel > 1 ? 3 : 1); i++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, opacity: 0.35 }),
        );
        sp.position.copy(p);
        sp.scale.setScalar(0.15);
        SC.add(sp);
        SMOKE.push({
          o: sp,
          t: 0,
          vx: dx * 0.6 + rr(-0.2, 0.2),
          vy: 0.5 + rr(0, 0.3),
          vz: dz * 0.6 + rr(-0.2, 0.2),
        });
      }
    }
    G.shake = Math.max(G.shake || 0, Math.min(0.12, (g.kick || 0.03) * 0.9));
    if (G.chExpl) {
      const h = raycast(ex, ey, ez, dx, dy, dz, 90);
      if (h) explode(h.x + 0.5, h.y + 0.5, h.z + 0.5, 2.2);
    }
    if (G.chRapid) GS.cd = Math.min(GS.cd, 0.04);
  }, 'tiro+');
  return r;
};
function smokeTick(dt) {
  for (let i = SMOKE.length - 1; i >= 0; i--) {
    const s = SMOKE[i];
    s.t += dt;
    s.o.position.x += s.vx * dt;
    s.o.position.y += s.vy * dt;
    s.o.position.z += s.vz * dt;
    s.vx *= 0.95;
    s.vz *= 0.95;
    s.o.scale.setScalar(0.15 + s.t * 0.9);
    s.o.material.opacity = 0.35 * (1 - s.t / 1.4);
    if (s.t > 1.4) {
      SC.remove(s.o);
      s.o.material.dispose();
      SMOKE.splice(i, 1);
    }
  }
}

/* ---- 3. debaixo d'água: bolhas, algas que balançam, corais, estrelas-do-mar ---- */
const BUB = [];
let bubT = 0;
const bubM = new THREE.MeshBasicMaterial({
  color: 0xcfefff,
  transparent: true,
  opacity: 0.55,
  depthWrite: false,
});
const bubG = new THREE.SphereGeometry(1, 8, 6);
function bubbleTick(dt) {
  if (P.head) {
    bubT -= dt;
    if (bubT <= 0) {
      bubT = rr(0.3, 1.2);
      const n = 1 + ri(4);
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(bubG, bubM);
        const f = new THREE.Vector3(rr(-0.15, 0.15), rr(-0.2, -0.05), -0.45).applyQuaternion(CAM.quaternion);
        m.position.copy(CAM.position).add(f);
        m.scale.setScalar(rr(0.02, 0.05));
        SC.add(m);
        BUB.push({ o: m, t: 0, vy: rr(0.8, 1.6), ph: rr(0, 6) });
      }
      if (AC && Math.random() < 0.6)
        for (let i = 0; i < n; i++) tone(rr(500, 900), 0.05, 'sine', 0.03, i * 0.06, rr(1100, 1600), AMBG);
    }
  }
  for (let i = BUB.length - 1; i >= 0; i--) {
    const b = BUB[i];
    b.t += dt;
    b.o.position.y += b.vy * dt;
    b.o.position.x += Math.sin(b.t * 7 + b.ph) * 0.006;
    const p = b.o.position;
    if (b.t > 6 || liquidAt(p.x, p.y, p.z) !== 1) {
      SC.remove(b.o);
      BUB.splice(i, 1);
    }
  }
}
const AQ = { map: new Map(), t: 0, mats: null };
function aqMats() {
  if (AQ.mats) return AQ.mats;
  const kc = document.createElement('canvas');
  kc.width = 32;
  kc.height = 128;
  const x = kc.getContext('2d');
  for (let b = 0; b < 3; b++) {
    x.strokeStyle = ['#2f7a2a', '#3f9a34', '#2a6a24'][b];
    x.lineWidth = 5;
    x.beginPath();
    const ox = 8 + b * 8;
    x.moveTo(ox, 128);
    for (let y = 128; y > 0; y -= 8) x.lineTo(ox + Math.sin(y * 0.09 + b) * 4, y);
    x.stroke();
    for (let y = 120; y > 8; y -= 14) {
      x.fillStyle = 'rgba(120,180,60,.8)';
      x.beginPath();
      x.ellipse(ox + Math.sin(y * 0.09 + b) * 4 + 4, y, 4, 2, 0.5, 0, 7);
      x.fill();
    }
  }
  const kt = new THREE.CanvasTexture(kc);
  const M = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  AQ.mats = {
    kelp: new THREE.MeshBasicMaterial({ map: kt, alphaTest: 0.35, side: THREE.DoubleSide }),
    cor: [M(0xff6a8a), M(0xff9a3a), M(0xb05aff), M(0xffd84a), M(0x4ad8c8)],
    star: M(0xe8642a),
    sand: M(0xd8c89a),
  };
  return AQ.mats;
}
function aqMake(x, y, z, dep, h) {
  const ms = aqMats(),
    g = new THREE.Group();
  g.position.set(x + 0.5, y + 1, z + 0.5);
  const r = ih(x, 93, z);
  if (h < 0.03 && dep >= 3) {
    const H = Math.min(dep - 0.8, 2 + r * 6),
      pg = new THREE.PlaneGeometry(0.7, H);
    pg.translate(0, H / 2, 0);
    for (const a of [0, 1.57]) {
      const p = new THREE.Mesh(pg, ms.kelp);
      p.rotation.y = a + r;
      g.add(p);
    }
    g.userData.sway = 1;
  } else if (h < 0.06) {
    const c = ms.cor[Math.floor(r * 5)];
    if (r < 0.33) {
      for (let i = 0; i < 5; i++) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.35 + ih(x, i, z) * 0.4, 5), c);
        b.position.set(rr(-0.2, 0.2), 0.2, rr(-0.2, 0.2));
        b.rotation.set(rr(-0.5, 0.5), 0, rr(-0.5, 0.5));
        g.add(b);
      }
    } else if (r < 0.66) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8, 0, 6.28, 0, 1.7), c);
      b.scale.y = 0.7;
      g.add(b);
    } else {
      const f = new THREE.Mesh(new THREE.CircleGeometry(0.4, 10, 0, 3.14), c);
      f.material = c.clone();
      f.material.side = THREE.DoubleSide;
      f.position.y = 0.05;
      f.rotation.y = r * 6;
      g.add(f);
    }
  } else {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 5), ms.star);
    s.position.y = -0.47;
    g.add(s);
  }
  SC.add(g);
  return g;
}
function aqTick(dt) {
  AQ.t -= dt;
  const near = P.head || (ENV && ENV.water > 6) || Math.abs(P.y - SEA) < 6;
  if (AQ.t <= 0) {
    AQ.t = 1.2;
    const R = 22,
      px = Math.floor(P.x),
      pz = Math.floor(P.z),
      keep = new Set();
    if (near && !G.dim) {
      for (let z = pz - R; z <= pz + R; z++)
        for (let x = px - R; x <= px + R; x++) {
          if ((x - px) * (x - px) + (z - pz) * (z - pz) > R * R) continue;
          const h = ih(x, 91, z);
          if (h > 0.075) continue;
          const k = x + ',' + z;
          keep.add(k);
          if (AQ.map.has(k)) continue;
          const y = surfaceY(x, z);
          if (y < 0 || getB(x, y + 1, z) !== B.WATER) {
            AQ.map.set(k, null);
            continue;
          }
          let dep = 0;
          for (let q = 1; q < 12; q++) {
            if (getB(x, y + q, z) === B.WATER) dep++;
            else break;
          }
          if (dep < 2) {
            AQ.map.set(k, null);
            continue;
          }
          AQ.map.set(k, aqMake(x, y, z, dep, h));
        }
    }
    for (const [k, g] of AQ.map)
      if (!keep.has(k)) {
        if (g) SC.remove(g);
        AQ.map.delete(k);
      }
  }
  const t = G.time,
    day = lerp(0.25, 1, daylight());
  if (AQ.mats) AQ.mats.kelp.color.setScalar(day);
  for (const g of AQ.map.values())
    if (g && g.userData.sway) {
      g.rotation.z = Math.sin(t * 0.9 + g.position.x * 0.3) * 0.12;
      g.rotation.x = Math.cos(t * 0.7 + g.position.z * 0.3) * 0.1;
    }
}
/* cor da água por dentro: turquesa e clara de dia, azul-escuro de noite */
function uwColor() {
  const d = daylight();
  WATERC.setRGB(lerp(0.01, 0.05, d), lerp(0.04, 0.36, d), lerp(0.09, 0.46, d));
  if (FX && FX.U && FX.U.uUnderCol) FX.U.uUnderCol.value.set(WATERC.r, WATERC.g, WATERC.b);
}

/* ---- 4. pássaros voando em bandos (gaivotas na praia, urubus na savana, araras na selva, passarinhos no resto) ---- */
const BIRDS = [];
let birdT = 4;
function mkBird(kind) {
  const g = new THREE.Group(),
    C = {
      gull: [0xf2f2f2, 0x8a9098, 0xf0b030],
      vul: [0x2a2522, 0x1a1614, 0xd8b0a0],
      par: [0xd8261c, 0x1d5fd8, 0xf0d040],
      spa: [0x6a4a30, 0x4a3420, 0xe0a030],
      pig: [0x8a8e98, 0x5a5e68, 0xd0a080],
    }[kind],
    sc = { gull: 1.3, vul: 2, par: 0.9, spa: 0.55, pig: 0.8 }[kind],
    m = wmat(null),
    wm = wmat(null, { side: THREE.DoubleSide });
  wE(g, m, C[0], 0.09, 0.09, 0.24, 0, 0, 0, 10);
  wE(g, m, C[0], 0.07, 0.07, 0.08, 0, 0.05, 0.22, 8);
  wC(g, m, C[2], 0.025, 0, 0.08, 0, 0.04, 0.31, 5).rotation.x = Math.PI / 2;
  wB(g, m, C[1], 0.12, 0.02, 0.12, 0, 0, -0.26);
  const W = [];
  for (const s of [-1, 1]) {
    const p = wG(g, s * 0.06, 0.03, 0);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(s * 0.55, -0.05);
    sh.lineTo(s * 0.42, -0.17);
    sh.lineTo(0, -0.12);
    const w = new THREE.Mesh(
      shadeG(new THREE.ShapeGeometry(sh), kind === 'par' && s > 0 ? C[1] : C[kind === 'gull' ? 0 : 1]),
      wm,
    );
    w.rotation.x = Math.PI / 2;
    w.position.z = 0.08;
    p.add(w);
    W.push(p);
  }
  g.scale.setScalar(sc);
  g.traverse((o) => {
    if (o.material) o.material.fog = true;
  });
  return { g, W };
}
function birdTick(dt) {
  birdT -= dt;
  const dl = daylight();
  if (birdT <= 0 && !G.dim) {
    birdT = rr(6, 14);
    if (BIRDS.length < (CFG.dBirds == null ? 4 : +CFG.dBirds) && dl > 0.25 && !G.wx.storm) {
      const bi = wbio(Math.floor(P.x), Math.floor(P.z)),
        city = cityK(P.x, P.z) > 0.8;
      const kind = bi.ocean || bi.beach ? 'gull' : bi.sav ? 'vul' : bi.jungle ? 'par' : city ? 'pig' : 'spa';
      const n =
        kind === 'vul' ? 1 + ri(3) : kind === 'gull' ? 2 + ri(3) : kind === 'par' ? 3 + ri(4) : 5 + ri(8);
      const a = rr(0, 6.28),
        R = 60,
        cx = P.x + Math.cos(a) * R,
        cz = P.z + Math.sin(a) * R,
        dir = a + Math.PI + rr(-0.6, 0.6),
        gy =
          Math.max(groundY(P.x, P.z), SEA) +
          (kind === 'vul' ? 28 : kind === 'gull' ? 14 : city ? CITY_H + 26 - groundY(P.x, P.z) : 16) +
          rr(0, 8);
      const F = {
        kind,
        x: cx,
        z: cz,
        y: gy,
        dir,
        sp: kind === 'vul' ? 5 : kind === 'gull' ? 7 : kind === 'par' ? 9 : 8,
        b: [],
        t: 0,
        life: rr(25, 45),
        call: rr(1, 4),
      };
      for (let i = 0; i < n; i++) {
        const b = mkBird(kind);
        const row = Math.ceil(i / 2),
          side = i % 2 ? 1 : -1;
        b.off = new THREE.Vector3(
          side * row * 1.1 + rr(-0.3, 0.3),
          rr(-0.6, 0.6),
          -row * 1.2 + rr(-0.3, 0.3),
        );
        b.ph = rr(0, 6.28);
        SC.add(b.g);
        F.b.push(b);
      }
      BIRDS.push(F);
    }
  }
  for (let i = BIRDS.length - 1; i >= 0; i--) {
    const F = BIRDS[i];
    F.t += dt;
    if (F.kind === 'vul') {
      F.dir += dt * 0.35;
    } else F.dir += Math.sin(F.t * 0.3) * dt * 0.15;
    F.x += Math.sin(F.dir) * F.sp * dt;
    F.z += Math.cos(F.dir) * F.sp * dt;
    F.y += Math.sin(F.t * 0.5) * dt * 0.6;
    const c = Math.cos(F.dir),
      s = Math.sin(F.dir),
      bv = lerp(0.35, 1, dl);
    F.b.forEach((b, k) => {
      const ox = b.off.x * c + b.off.z * s,
        oz = -b.off.x * s + b.off.z * c;
      b.g.position.set(F.x + ox, F.y + b.off.y + Math.sin(F.t * 1.3 + b.ph) * 0.3, F.z + oz);
      b.g.rotation.y = F.dir;
      b.g.rotation.z = F.kind === 'vul' ? -0.3 : Math.sin(F.t * 0.8 + b.ph) * 0.1;
      const glide = F.kind === 'vul' || (F.kind === 'gull' && Math.sin(F.t * 0.7 + b.ph) > 0),
        f = glide
          ? Math.sin(F.t * 1.5 + b.ph) * 0.08
          : Math.sin(F.t * (F.kind === 'spa' ? 24 : F.kind === 'par' ? 16 : 12) + b.ph) * 0.75;
      b.W[0].rotation.z = f;
      b.W[1].rotation.z = -f;
      b.g.traverse((o) => {
        if (o.material && o.material.color) o.material.color.setScalar(bv);
      });
    });
    F.call -= dt;
    const d = Math.hypot(F.x - P.x, F.z - P.z);
    if (F.call <= 0 && AC) {
      F.call = rr(2, 6);
      if (d < 55) birdCall(F.kind, clamp(1 - d / 55, 0, 1));
    }
    if (F.t > F.life && d > 70) {
      F.b.forEach((b) => SC.remove(b.g));
      BIRDS.splice(i, 1);
    }
  }
}
function birdCall(k, v) {
  if (!AC || v <= 0) return;
  const D = AMBG;
  if (k === 'gull') {
    for (let i = 0; i < 2 + ri(3); i++)
      VX({
        d: 0.35,
        f: [1400, 1900, 1300],
        F1: [1800, 2600, 1700],
        F2: [3600, 4200, 3400],
        q: 5,
        v: 0.25 * v,
        att: 0.02,
        nz: 0.15,
        nzf: 3000,
        delay: i * 0.32,
        dest: D,
      });
  } else if (k === 'par') {
    VX({
      d: 0.45,
      f: [900, 1400, 1000],
      F1: [1600, 2400, 1800],
      F2: [3200, 3800, 3000],
      q: 3,
      v: 0.3 * v,
      att: 0.01,
      nz: 0.4,
      nzf: 2500,
      dest: D,
    });
  } else if (k === 'pig') {
    VX({
      d: 0.8,
      f: [300, 360, 280],
      F1: [500, 600, 480],
      q: 6,
      v: 0.25 * v,
      att: 0.1,
      vd: 0.03,
      vr: 8,
      dest: D,
    });
  } else if (k === 'spa') {
    natBird(v * 0.8);
  }
}

/* ---- 5. aviões, aviões de hélice e helicópteros no céu ---- */
const AIR = [];
let airT = 25;
function airSound(kind) {
  if (!AC) return null;
  const n = AC.createBufferSource();
  n.buffer = NB.brown;
  n.loop = true;
  const f = AC.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = kind === 'jet' ? 500 : kind === 'heli' ? 380 : 900;
  const g = AC.createGain();
  g.gain.value = 0;
  n.connect(f);
  f.connect(g);
  let o = null,
    lfo = null;
  if (kind === 'prop') {
    o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 92;
    const og = AC.createGain();
    og.gain.value = 0.08;
    o.connect(og);
    og.connect(g);
    o.start();
  }
  if (kind === 'heli') {
    lfo = AC.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 11.5;
    const lg = AC.createGain();
    lg.gain.value = 0.5;
    const am = AC.createGain();
    am.gain.value = 0.5;
    lfo.connect(lg);
    lg.connect(am.gain);
    f.disconnect();
    f.connect(am);
    am.connect(g);
    lfo.start();
  }
  const p = AC.createStereoPanner ? AC.createStereoPanner() : null;
  if (p) {
    g.connect(p);
    p.connect(AMBG);
  } else g.connect(AMBG);
  n.start();
  return { n, f, g, p, o, lfo };
}
function mkPlane(kind) {
  const g = new THREE.Group(),
    m = wmat(null, { fog: false });
  const W = kind === 'jet' ? 1 : 0.45,
    body = kind === 'jet' ? 0xf2f4f6 : pick([0xd83a2a, 0xf2c22a, 0x2a7ad8]);
  wE(g, m, body, 1.1 * W, 1.1 * W, 9 * W, 0, 0, 0, 14);
  wE(g, wmat(null, { fog: false }), 0x1a2a3a, 0.7 * W, 0.45 * W, 1.4 * W, 0, 0.45 * W, 7.6 * W, 10);
  const wing = wB(g, m, body, 16 * W, 0.25 * W, 2.6 * W, 0, -0.2 * W, 0.6 * W);
  if (kind === 'jet')
    for (const s of [-1, 1])
      wC(g, m, 0x9aa2aa, 0.55, 0.5, 2.2, s * 3.4, -0.8, 1.2, 10).rotation.x = Math.PI / 2;
  wB(g, m, body, 5.6 * W, 0.2 * W, 1.6 * W, 0, 0.2 * W, -8 * W);
  const fin = wB(g, m, kind === 'jet' ? 0x1d4fa8 : body, 0.2 * W, 2.6 * W, 2 * W, 0, 1.4 * W, -8 * W);
  if (kind === 'prop') {
    const pr = wG(g, 0, 0, 9.2 * W);
    wB(pr, m, 0x222222, 0.15, 2.4, 0.08, 0, 0, 0);
    g.userData.prop = pr;
  }
  const lt = [];
  for (const [x, c] of [
    [-8 * W, 0xff2020],
    [8 * W, 0x20ff40],
  ]) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTex(),
        color: c,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        fog: false,
      }),
    );
    sp.position.set(x, -0.2 * W, 0.6 * W);
    sp.scale.setScalar(3);
    g.add(sp);
    lt.push(sp);
  }
  g.userData.lt = lt;
  if (kind === 'jet') {
    const cm = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      fog: false,
    });
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 70), cm);
      c.position.set(s * 3.4, -0.8, -38);
      g.add(c);
    }
  }
  return g;
}
function mkHeli() {
  const g = new THREE.Group(),
    m = wmat(null, { fog: false }),
    col = pick([0x1f3a5a, 0xd83a2a, 0xf0f0f0, 0x2a4a2a]);
  wE(g, m, col, 1.2, 1.1, 2.2, 0, 0, 0, 14);
  wE(g, wmat(null, { fog: false }), 0x2a3a4a, 0.95, 0.75, 1.0, 0, 0.15, 1.4, 12);
  wC(g, m, col, 0.35, 0.18, 4.5, 0, 0.3, -3.2, 8).rotation.x = Math.PI / 2;
  wB(g, m, col, 0.15, 1.2, 0.8, 0, 0.9, -5.3);
  for (const s of [-1, 1]) {
    wB(g, m, 0x222222, 0.1, 0.1, 3, s * 0.8, -1.2, 0);
    wB(g, m, 0x222222, 0.08, 0.5, 0.08, s * 0.8, -0.9, 0.6);
    wB(g, m, 0x222222, 0.08, 0.5, 0.08, s * 0.8, -0.9, -0.6);
  }
  const rot = wG(g, 0, 1.25, 0);
  for (let i = 0; i < 4; i++) {
    const b = wB(rot, m, 0x1a1a1a, 0.35, 0.05, 5.5, 0, 0, 2.75);
    b.parent.remove(b);
    const p = wG(rot, 0, 0, 0);
    p.rotation.y = i * 1.5708;
    p.add(b);
  }
  wC(g, m, 0x333333, 0.12, 0.12, 0.5, 0, 1.0, 0);
  const tr = wG(g, 0.25, 0.9, -5.4);
  wB(tr, m, 0x1a1a1a, 0.04, 1.4, 0.2, 0, 0, 0);
  g.userData.rot = rot;
  g.userData.tr = tr;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flashTex(),
      color: 0xff2020,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fog: false,
    }),
  );
  sp.position.set(0, -0.6, -2);
  sp.scale.setScalar(2.4);
  g.add(sp);
  g.userData.lt = [sp];
  return g;
}
function airTick(dt) {
  airT -= dt;
  if (airT <= 0 && !G.dim) {
    airT = rr(35, 90);
    if (AIR.length < 2) {
      const r = Math.random(),
        city = cityK(P.x, P.z) > 0.5;
      const kind = city && r < 0.5 ? 'heli' : r < 0.55 ? 'jet' : r < 0.85 ? 'prop' : 'heli';
      const g = kind === 'heli' ? mkHeli() : mkPlane(kind);
      const a = rr(0, 6.28),
        R = kind === 'heli' ? 150 : 190;
      const A = {
        kind,
        g,
        x: P.x + Math.cos(a) * R,
        z: P.z + Math.sin(a) * R,
        y:
          kind === 'jet'
            ? P.y + 95
            : kind === 'prop'
              ? Math.max(SEA, P.y) + 55
              : Math.max(groundY(P.x, P.z), CITY_H) + 30,
        dir: a + Math.PI + rr(-0.35, 0.35),
        sp: kind === 'jet' ? 42 : kind === 'prop' ? 24 : 16,
        t: 0,
        snd: airSound(kind),
      };
      if (kind === 'heli') {
        A.cx = P.x + rr(-30, 30);
        A.cz = P.z + rr(-30, 30);
      }
      SC.add(g);
      AIR.push(A);
    }
  }
  for (let i = AIR.length - 1; i >= 0; i--) {
    const A = AIR[i];
    A.t += dt;
    if (A.kind === 'heli') {
      const dx = A.cx - A.x,
        dz = A.cz - A.z,
        d = Math.hypot(dx, dz);
      if (A.t < 40) {
        if (d > 25) A.dir += ang(Math.atan2(dx, dz) - A.dir) * Math.min(1, dt * 0.6);
        else A.dir += dt * 0.25;
      }
      A.g.rotation.x = 0.12;
      A.g.userData.rot.rotation.y += dt * 28;
      A.g.userData.tr.rotation.x += dt * 40;
    }
    if (A.g.userData.prop) A.g.userData.prop.rotation.z += dt * 40;
    A.x += Math.sin(A.dir) * A.sp * dt;
    A.z += Math.cos(A.dir) * A.sp * dt;
    A.g.position.set(A.x, A.y + Math.sin(A.t * 0.4) * 0.6, A.z);
    A.g.rotation.y = A.dir;
    const night = daylight() < 0.4,
      bl = Math.sin(A.t * 6) > 0.6;
    A.g.userData.lt.forEach((l) => (l.visible = night ? bl : Math.sin(A.t * 3) > 0.85));
    const dx = A.x - P.x,
      dy = A.y - P.y,
      dz = A.z - P.z,
      d = Math.hypot(dx, dy, dz);
    if (A.snd) {
      const v = clamp(1 - d / (A.kind === 'jet' ? 320 : 220), 0, 1);
      A.snd.g.gain.setTargetAtTime(v * v * (A.kind === 'jet' ? 0.9 : 0.7), AC.currentTime, 0.3);
      if (A.snd.p) A.snd.p.pan.value = clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / (d || 1), -1, 1);
      const rv = (Math.sin(A.dir) * dx + Math.cos(A.dir) * dz) / (d || 1);
      A.snd.f.frequency.setTargetAtTime(
        (A.kind === 'jet' ? 500 : A.kind === 'heli' ? 380 : 900) * (1 - rv * 0.25),
        AC.currentTime,
        0.3,
      );
      if (A.snd.o) A.snd.o.frequency.setTargetAtTime(92 * (1 - rv * 0.08), AC.currentTime, 0.3);
    }
    if ((A.kind !== 'heli' || A.t > 40) && Math.hypot(A.x - P.x, A.z - P.z) > 260) {
      SC.remove(A.g);
      if (A.snd)
        try {
          A.snd.n.stop();
          A.snd.o && A.snd.o.stop();
          A.snd.lfo && A.snd.lfo.stop();
        } catch (e) {}
      AIR.splice(i, 1);
    }
  }
}

/* ---- 6. trânsito novo: motos com piloto, ônibus, caminhões e viaturas de polícia com sirene ---- */
function vWheel(g, x, y, z, r, w) {
  const W = new THREE.Group();
  W.position.set(x, y, z);
  g.add(W);
  const t = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, w, 16),
    new THREE.MeshBasicMaterial({ color: 0x121212 }),
  );
  t.rotation.z = Math.PI / 2;
  W.add(t);
  const hb = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.01, 10),
    new THREE.MeshBasicMaterial({ color: 0x9aa0a6 }),
  );
  hb.rotation.z = Math.PI / 2;
  W.add(hb);
  return W;
}
function vLights(g, W, y, z) {
  const fl = [];
  [-1, 1].forEach((s) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTex(),
        color: 0xfff1c0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    sp.position.set(s * W, y, z);
    sp.scale.set(0.9, 0.9, 0.9);
    g.add(sp);
    fl.push(sp);
  });
  return fl;
}
function mkMoto() {
  const g = new THREE.Group(),
    col = pick([0xc0392b, 0x1a1a1a, 0x2980b9, 0xf1c40f, 0x27ae60]);
  const wh = [vWheel(g, 0, 0.33, 0.75, 0.33, 0.14), vWheel(g, 0, 0.33, -0.75, 0.33, 0.14)];
  cbox(0.26, 0.3, 1.1, col, 0, 0.62, 0, g);
  cbox(0.3, 0.22, 0.55, 0x222222, 0, 0.82, -0.25, g);
  cbox(0.22, 0.28, 0.4, col, 0, 0.78, 0.45, g);
  cbox(0.5, 0.05, 0.05, 0x888888, 0, 1.05, 0.62, g);
  cbox(0.06, 0.4, 0.06, 0x888888, 0, 0.6, 0.72, g);
  cbox(0.2, 0.12, 0.12, 0x333333, 0, 0.4, -0.2, g);
  /* piloto de capacete */ const sh = pick([0x2a5db0, 0xc0392b, 0x111111, 0x27ae60]),
    pn = 0x1f2a44;
  cbox(0.36, 0.5, 0.25, sh, 0, 1.25, -0.15, g);
  cbox(0.3, 0.3, 0.3, pick([0xffffff, 0x111111, 0xc0392b]), 0, 1.65, -0.05, g);
  cbox(0.26, 0.1, 0.05, 0x223344, 0, 1.66, 0.11, g);
  for (const s of [-1, 1]) {
    cbox(0.12, 0.4, 0.12, sh, s * 0.22, 1.18, 0.15, g).rotation.x = -0.9;
    cbox(0.13, 0.45, 0.13, pn, s * 0.14, 0.85, 0, g).rotation.x = -1.2;
    cbox(0.12, 0.35, 0.12, pn, s * 0.16, 0.55, 0.2, g);
  }
  return { g, wheels: wh, fl: vLights(g, 0.05, 0.8, 0.7), len: 2.2, type: 'moto', max: 9.5 };
}
function mkBus() {
  const g = new THREE.Group(),
    col = pick([0x1d6fd8, 0xd8261c, 0x2a9a4a, 0xf0f0f0]),
    L = 10;
  cbox(2.4, 2.6, L, col, 0, 1.75, 0, g);
  cbox(2.42, 0.9, L * 0.92, 0x1d2a36, 0, 2.3, 0, g);
  cbox(2.3, 0.8, 0.06, 0x1d2a36, 0, 2.2, L / 2 + 0.01, g);
  cbox(2.3, 0.4, 0.08, 0x111111, 0, 3.15, L / 2, g);
  cbox(2.42, 0.25, L, 0xffffff, 0, 1.4, 0, g);
  const wh = [];
  for (const z of [L / 2 - 1.6, -L / 2 + 2.2])
    for (const s of [-1, 1]) wh.push(vWheel(g, s * 1.05, 0.5, z, 0.5, 0.3));
  return { g, wheels: wh, fl: vLights(g, 0.85, 1, L / 2 + 0.05), len: L, type: 'onibus', max: 6 };
}
function mkTruck() {
  const g = new THREE.Group(),
    col = pick([0xd8d8d8, 0xc0392b, 0x2c3e50, 0xe67e22]);
  cbox(2.3, 2, 1.9, col, 0, 1.6, 2.6, g);
  cbox(2.1, 0.8, 0.06, 0x1d2a36, 0, 2.1, 3.56, g);
  cbox(2.4, 2.7, 5.2, 0xf0f0f0, 0, 2, -0.9, g);
  cbox(2.42, 0.4, 5.2, col, 0, 1.0, -0.9, g);
  const wh = [];
  for (const z of [2.6, -1.2, -2.6])
    for (const s of [-1, 1]) wh.push(vWheel(g, s * 1.05, 0.48, z, 0.48, 0.3));
  return { g, wheels: wh, fl: vLights(g, 0.8, 1.1, 3.6), len: 7.4, type: 'caminhao', max: 6.5 };
}
function mkPolice() {
  const g = new THREE.Group(),
    W = 1.9,
    L = 4.6;
  cbox(W, 0.42, L, 0x111418, 0, 0.52, 0, g);
  cbox(W * 1.01, 0.3, L * 0.5, 0xf4f4f6, 0, 0.6, 0.1, g);
  cbox(W * 0.84, 0.5, 2.1, 0x1d2a36, 0, 1.0, -0.15, g);
  cbox(W * 0.86, 0.06, 1.9, 0xf4f4f6, 0, 1.28, -0.15, g);
  cbox(W, 0.17, 0.14, 0x222222, 0, 0.3, L / 2, g);
  cbox(W, 0.17, 0.14, 0x222222, 0, 0.3, -L / 2, g);
  const bar = new THREE.Group();
  bar.position.set(0, 1.38, -0.15);
  g.add(bar);
  const red = cbox(0.55, 0.12, 0.25, 0xff2020, -0.3, 0, 0, bar),
    blue = cbox(0.55, 0.12, 0.25, 0x2050ff, 0.3, 0, 0, bar);
  const sr = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTex(),
        color: 0xff2020,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    ),
    sb = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTex(),
        color: 0x2050ff,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
  sr.position.set(-0.3, 1.45, -0.15);
  sb.position.set(0.3, 1.45, -0.15);
  sr.scale.setScalar(1.6);
  sb.scale.setScalar(1.6);
  g.add(sr, sb);
  const wh = [];
  for (const z of [L / 2 - 0.8, -L / 2 + 0.8])
    for (const s of [-1, 1]) wh.push(vWheel(g, s * (W / 2 - 0.04), 0.36, z, 0.36, 0.26));
  return {
    g,
    wheels: wh,
    fl: vLights(g, 0.65, 0.6, L / 2 + 0.1),
    len: L,
    type: 'policia',
    max: 11,
    siren: [sr, sb],
  };
}
const _mkCar8 = mkCar;
mkCar = function (cls) {
  const r = Math.random();
  if (r < 0.16) return mkMoto();
  if (r < 0.22 && cls !== 'rico') return mkBus();
  if (r < 0.28) return mkTruck();
  if (r < 0.33) return mkPolice();
  return _mkCar8(cls);
};
let sirT = 0;
function sirenTick(dt) {
  sirT += dt;
  for (const c of CITY.car) {
    if (!c.siren) continue;
    const a = Math.sin(sirT * 14) > 0;
    c.siren[0].visible = a;
    c.siren[1].visible = !a;
    const d = Math.hypot(c.x - P.x, c.z - P.z);
    if (AC && d < 40 && c.sp > 2) {
      c.sT = (c.sT || 0) - dt;
      if (c.sT <= 0) {
        c.sT = 0.9;
        const v = 0.12 * (1 - d / 40);
        tone(720, 0.42, 'sawtooth', v, 0, 960, AMBG);
        tone(960, 0.42, 'sawtooth', v, 0.45, 720, AMBG);
      }
    }
  }
}

/* ---- 7. sons da natureza que mudam com a hora: manhã (pássaros), tarde (cigarras), noite (grilos, sapos, coruja), vento e mar ---- */
function natBird(v) {
  v = v == null ? 1 : v;
  if (!AC) return;
  const t = ri(5),
    D = AMBG,
    b = rr(2200, 4200);
  if (t === 0) {
    for (let i = 0; i < 3 + ri(5); i++)
      tone(b * (1 + (i % 2) * 0.15), 0.07, 'sine', 0.045 * v, i * 0.09, b * 1.35, D);
  } else if (t === 1) {
    tone(b, 0.4, 'sine', 0.05 * v, 0, b * 0.6, D);
    tone(b * 0.7, 0.3, 'sine', 0.04 * v, 0.45, b * 1.1, D);
  } else if (t === 2) {
    for (let i = 0; i < 10; i++) tone(b * 1.2, 0.03, 'triangle', 0.035 * v, i * 0.045, b * 1.25, D);
  } else if (t === 3) {
    tone(1800, 0.25, 'sine', 0.05 * v, 0, 2600, D);
    tone(2600, 0.2, 'sine', 0.05 * v, 0.27, 1900, D);
    tone(1900, 0.35, 'sine', 0.045 * v, 0.5, 1500, D);
  } else {
    VX({
      d: 0.5,
      f: [2600, 3400, 2400],
      F1: [3000, 3800, 2800],
      q: 6,
      v: 0.12 * v,
      att: 0.01,
      vd: 0.05,
      vr: 40,
      dest: D,
    });
  }
}
const NAT = { on: false, t: { bird: 2, cric: 1, frog: 3, owl: 20, cic: 2, surf: 0, leaf: 2 } };
function natBeds() {
  if (NAT.on || !AC) return;
  NAT.on = true;
  const bed = (buf, type, f, q) => {
    const s = AC.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    const fl = AC.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q || 0.7;
    const g = AC.createGain();
    g.gain.value = 0;
    s.connect(fl);
    fl.connect(g);
    g.connect(AMBG);
    s.start(0, Math.random() * 3);
    return { s, fl, g };
  };
  NAT.wind = bed(NB.brown, 'lowpass', 500, 0.6);
  NAT.whi = bed(NB.white, 'bandpass', 900, 0.5);
  NAT.surf = bed(NB.brown, 'lowpass', 700, 0.5);
  NAT.cic = bed(NB.white, 'bandpass', 5200, 6);
  const lfo = AC.createOscillator();
  lfo.frequency.value = 38;
  const lg = AC.createGain();
  lg.gain.value = 0.5;
  const am = AC.createGain();
  am.gain.value = 0.5;
  lfo.connect(lg);
  lg.connect(am.gain);
  NAT.cic.fl.disconnect();
  NAT.cic.fl.connect(am);
  am.connect(NAT.cic.g);
  lfo.start();
  NAT.uw = bed(NB.brown, 'lowpass', 180, 0.5);
}
function natTick(dt) {
  if (!AC || !G.run || G.paused) return;
  natBeds();
  const W = G.wx,
    dl = daylight(),
    tod = G.tod,
    T = AC.currentTime,
    set = (b, v, tc) => b.g.gain.setTargetAtTime(v, T, tc || 0.8);
  const x = Math.floor(P.x),
    z = Math.floor(P.z),
    out = !(ENV && ENV.under),
    uw = P.head,
    alt = clamp((P.y - SEA) / 30, 0, 1);
  NAT.ck = (NAT.ck || 0) - dt;
  if (NAT.ck <= 0) {
    NAT.ck = 1.5;
    NAT.bi = G.dim ? null : wbio(x, z);
    let sea = 0;
    for (let k = 0; k < 8; k++) {
      const a = k * 0.785;
      const b = getB(Math.floor(P.x + Math.cos(a) * 14), SEA, Math.floor(P.z + Math.sin(a) * 14));
      if (b === B.WATER) sea++;
    }
    NAT.sea = sea;
  }
  const bi = NAT.bi;
  /* vento: rajadas */ const wind = (W.wind || 0) + (W.storm ? 0.8 : W.rain ? 0.25 : 0.06) + alt * 0.25;
  NAT.gust = (NAT.gust || 0) + dt * (0.3 + Math.random() * 0.4);
  const gst = 0.55 + 0.45 * Math.sin(NAT.gust) * Math.sin(NAT.gust * 0.37 + 1);
  set(NAT.wind, uw ? 0 : clamp(wind, 0, 1.4) * 0.55 * gst * (out ? 1 : 0.25), 0.5);
  NAT.wind.fl.frequency.setTargetAtTime(300 + wind * 500 * gst, T, 0.5);
  set(NAT.whi, uw ? 0 : clamp(wind - 0.3, 0, 1) * 0.12 * gst * (out ? 1 : 0.2), 0.5);
  NAT.whi.fl.frequency.setTargetAtTime(700 + gst * 900, T, 0.4);
  /* mar batendo na praia */ const sv = (NAT.sea || 0) / 8;
  NAT.sw = (NAT.sw || 0) + dt;
  const swell = Math.pow(0.5 + 0.5 * Math.sin(NAT.sw * 0.85), 3);
  set(NAT.surf, uw ? 0 : sv * (0.12 + swell * 0.55) * (1 + (W.storm ? 1 : 0)), 0.25);
  NAT.surf.fl.frequency.setTargetAtTime(500 + swell * 900, T, 0.3);
  set(NAT.uw, uw ? 0.55 : 0, 0.3);
  if (G.dim || uw || !out || !bi) {
    set(NAT.cic, 0);
    return;
  }
  const warm = bi.temp > 0.45 && !bi.cold,
    rain = W.rain;
  /* tarde quente: cigarras */ const aft = tod > 0.27 && tod < 0.5;
  set(
    NAT.cic,
    aft && warm && !rain && (bi.forest || bi.jungle || bi.sav) && dl > 0.6
      ? 0.05 + 0.03 * Math.sin(G.time * 0.3)
      : 0,
    1.5,
  );
  const morning = tod > 0.95 || tod < 0.15,
    night = dl < 0.3,
    dusk = tod > 0.47 && tod < 0.57;
  NAT.t.bird -= dt;
  if (NAT.t.bird <= 0) {
    NAT.t.bird = morning ? rr(0.3, 1.2) : dl > 0.5 ? rr(2, 6) : rr(8, 16);
    if (!night && !rain && !bi.desert && !bi.ocean) natBird(morning ? 1 : 0.7);
  }
  NAT.t.cric -= dt;
  if (NAT.t.cric <= 0) {
    NAT.t.cric = rr(0.15, 0.5);
    if ((night || dusk) && !bi.cold && !rain) {
      const f = rr(4200, 4800);
      for (let i = 0; i < 3; i++) tone(f, 0.03, 'sine', 0.016, i * 0.045, 0, AMBG);
    }
  }
  NAT.t.frog -= dt;
  if (NAT.t.frog <= 0) {
    NAT.t.frog = rr(1.5, 4);
    if (night && ENV && ENV.water > 4 && !bi.cold)
      for (let i = 0; i < 1 + ri(3); i++)
        VX({
          d: 0.22,
          f: [150, 120],
          F1: [400, 350],
          F2: [1100, 900],
          q: 6,
          v: 0.18,
          att: 0.01,
          nz: 0.1,
          nzf: 800,
          delay: i * 0.28,
          dest: AMBG,
        });
  }
  NAT.t.owl -= dt;
  if (NAT.t.owl <= 0) {
    NAT.t.owl = rr(18, 40);
    if (night && (bi.forest || bi.cold)) {
      tone(380, 0.35, 'sine', 0.07, 0, 340, AMBG);
      tone(400, 0.55, 'sine', 0.07, 0.55, 330, AMBG);
    }
  }
  NAT.t.leaf -= dt;
  if (NAT.t.leaf <= 0) {
    NAT.t.leaf = rr(1, 3);
    if ((bi.forest || bi.jungle) && wind > 0.3)
      burst(rr(0.8, 1.6), rr(2500, 4000), 0.4, 0.05 * wind, 0, 'bandpass', AMBG);
  }
  if (bi.jungle && !night && Math.random() < dt * 0.06) birdCall('par', 0.6);
}

/* ---- 8. climas novos e clima aleatório no mundo ---- */
const _setWeather8 = setWeather;
setWeather = function (k) {
  const w = G.wx;
  w.cloudy = false;
  w.wind = 0;
  if (k === 'cloudy') {
    _setWeather8('sun');
    w.cloudy = true;
  } else if (k === 'wind') {
    _setWeather8('sun');
    w.cloudy = true;
    w.wind = 1;
  } else if (k === 'fog') {
    _setWeather8('sun');
    w.cloudy = true;
    w.fog = 0.75;
  } else if (k === 'drizzle') {
    _setWeather8('rain');
    w.ri = 0.25;
  } else if (k === 'gale') {
    _setWeather8('storm');
    w.wind = 1.3;
  } else {
    _setWeather8(k);
    if (k === 'sun') w.fog = 0;
  }
};
function wxRandom(w) {
  const r = Math.random(),
    cold = wbio(Math.floor(P.x), Math.floor(P.z)).cold;
  const k =
    r < 0.36
      ? 'sun'
      : r < 0.5
        ? 'cloudy'
        : r < 0.6
          ? 'wind'
          : r < 0.67
            ? 'fog'
            : r < 0.77
              ? 'drizzle'
              : r < 0.87
                ? cold
                  ? 'snow'
                  : 'rain'
                : r < 0.96
                  ? 'storm'
                  : 'gale';
  setWeather(k);
  w.t = w.rain ? rr(60, 150) : rr(150, 380);
  if (k !== 'fog') w.fog = Math.max(0, (w.fog || 0) * 0.3);
}

/* ---- 9. Mod Menu: climas, animais novos, Ilha da Caveira, zoológico e mais cheats ---- */
let SKTP = 0;
function goSkull() {
  P.x = SKC.x + 0.5;
  P.z = SKC.z + 38.5;
  P.y = WH - 2;
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  SKTP = 12;
  return true;
}
function skTick(dt) {
  if (SKTP > 0) {
    SKTP -= dt;
    P.vy = 0;
    P.fall = 0;
    const ch = chunks.get(ck(Math.floor(P.x) >> 4, Math.floor(P.z) >> 4));
    if (ch && ch.mesh !== undefined) {
      const gy = groundY(P.x, P.z);
      if (gy > 1 && chunks.has(ck(Math.floor(P.x) >> 4, Math.floor(P.z) >> 4))) {
        P.y = gy + 0.1;
        SKTP = 0;
      }
    } else P.y = WH - 2;
  }
}
function findBiome(test) {
  for (let r = 64; r < 6000; r += 64)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.283,
        x = Math.floor(P.x + Math.cos(a) * r),
        z = Math.floor(P.z + Math.sin(a) * r);
      const c = wbio(x, z);
      if (test(c)) {
        P.x = x + 0.5;
        P.z = z + 0.5;
        P.y = WH - 2;
        P.vx = P.vy = P.vz = 0;
        P.fall = 0;
        SKTP = 12;
        return true;
      }
    }
  return false;
}
function goZoo() {
  const lx0 = Math.floor(P.x / CITY_L),
    lz0 = Math.floor(P.z / CITY_L);
  let best = null,
    bd = 1e9;
  for (let a = -40; a <= 40; a++)
    for (let b = -40; b <= 40; b++) {
      const d = a * a + b * b;
      if (d >= bd) continue;
      const lx = lx0 + a,
        lz = lz0 + b;
      if (cityK(lx * CITY_L + 12, lz * CITY_L + 12) < 0.999) continue;
      const l = cityLot(lx, lz);
      if (l && l.type === 'zoo') {
        bd = d;
        best = [lx, lz];
      }
    }
  if (!best) return false;
  P.x = best[0] * CITY_L + 15;
  P.z = best[1] * CITY_L + 3.5;
  P.y = CITY_H + 3;
  P.vx = P.vy = P.vz = 0;
  CITY.tp = 8;
  return true;
}
function mod8UI() {
  const wx = $('tWx');
  if (!wx || $('wxMore')) return;
  const gw = document.createElement('div');
  gw.className = 'grid2';
  gw.id = 'wxMore';
  gw.innerHTML =
    '<button class="btn" data-wx2="cloudy">☁ Nublado</button><button class="btn" data-wx2="wind">🌬 Ventania</button><button class="btn" data-wx2="fog">🌫 Neblina</button><button class="btn" data-wx2="drizzle">🌦 Garoa</button><button class="btn" data-wx2="gale">🌀 Vendaval</button><button class="btn" data-wx2="rnd">🎲 Clima aleatório</button>';
  wx.insertBefore(gw, wx.children[1]);
  const NMS = {
    cloudy: 'Nublado',
    wind: 'Ventania',
    fog: 'Neblina',
    drizzle: 'Garoa',
    gale: 'Vendaval (tempestade com vento)',
  };
  gw.querySelectorAll('[data-wx2]').forEach(
    (b) =>
      (b.onclick = () => {
        audioInit();
        SND.click();
        const k = b.dataset.wx2;
        if (k === 'rnd') {
          G.wx.lock = false;
          const l = $('mLock');
          if (l) l.checked = false;
          wxRandom(G.wx);
          modMsg('🎲 Clima aleatório ligado: muda sozinho com o tempo');
        } else {
          setWeather(k);
          modMsg('Clima: ' + NMS[k]);
        }
        try {
          modRefresh();
        } catch (e) {}
      }),
  );
  const mb = $('tMb');
  if (mb && !$('wildGrid')) {
    const t = document.createElement('div');
    t.innerHTML = '<div style="margin:6px 0 2px;font-weight:bold">🌍 Animais selvagens</div>';
    const g1 = document.createElement('div');
    g1.className = 'grid2';
    g1.id = 'wildGrid';
    const E = {
      lion: '🦁',
      jaguar: '🐆',
      giraffe: '🦒',
      zebra: '🦓',
      elephant: '🐘',
      rhino: '🦏',
      croc: '🐊',
      hippo: '🦛',
      snake: '🐍',
      crab: '🦀',
      fish: '🐟',
      dolphin: '🐬',
      turtle: '🐢',
      shark: '🦈',
      jelly: '🪼',
    };
    const D = { trex: '🦖', raptor: '🦖', brachio: '🦕', trike: '🦏', stego: '🦕', ptero: '🦅' };
    const mk = (k, e) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = e + ' ' + WSPEC[k].n;
      b.onclick = () => {
        audioInit();
        const x = P.x - Math.sin(P.yaw) * (WSPEC[k].w + 3),
          z = P.z - Math.cos(P.yaw) * (WSPEC[k].w + 3);
        let y = P.y + 0.6;
        if (k === 'ptero') y += 6;
        spawnMob(
          k,
          x,
          y,
          z,
          k === 'fish' ? { v: ri(5) } : k === 'jaguar' ? { black: Math.random() < 0.2 } : {},
        );
        SND.pop();
        modMsg(WSPEC[k].n + ' criado na sua frente');
      };
      return b;
    };
    for (const k in E) g1.appendChild(mk(k, E[k]));
    const t2 = document.createElement('div');
    t2.innerHTML = '<div style="margin:6px 0 2px;font-weight:bold">🦖 Dinossauros</div>';
    const g2 = document.createElement('div');
    g2.className = 'grid2';
    for (const k in D) g2.appendChild(mk(k, D[k]));
    mb.insertBefore(g2, mb.children[2]);
    mb.insertBefore(t2, g2);
    mb.insertBefore(g1, t2);
    mb.insertBefore(t, g1);
  }
  const pl = $('tPl');
  if (pl && !$('bSkull')) {
    const g = document.createElement('div');
    g.className = 'grid2';
    const B = (id, txt, fn) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = id;
      b.textContent = txt;
      b.onclick = () => {
        audioInit();
        SND.click();
        if (G.dim) {
          modMsg('Saia do Nether primeiro');
          return;
        }
        fn();
      };
      g.appendChild(b);
    };
    B('bSkull', '💀 Ilha da Caveira', () => {
      goSkull();
      modMsg('💀 Ilha da Caveira: cuidado com os dinossauros!');
    });
    B('bZoo', '🦁 Zoológico', () => {
      if (goZoo()) modMsg('🦁 Bem-vindo ao zoológico!');
      else modMsg('Nenhum zoológico perto (procure uma cidade)');
    });
    B('bSav', '🌾 Savana', () => {
      if (findBiome((c) => c.sav && !c.ocean)) modMsg('🌾 Savana: leões, zebras, girafas e elefantes');
      else modMsg('Nenhuma savana perto');
    });
    B('bJng', '🌿 Selva', () => {
      if (findBiome((c) => c.jungle && !c.sk && !c.ocean && !c.mount)) modMsg('🌿 Selva: onças e cobras');
      else modMsg('Nenhuma selva perto');
    });
    B('bSea', '🐬 Mar aberto', () => {
      if (findBiome((c) => c.ocean && c.h < SEA - 8))
        modMsg('🐬 Mar aberto: golfinhos, tartarugas e tubarões');
      else modMsg('Nenhum mar perto');
    });
    pl.insertBefore(g, pl.firstChild);
  }
  const ch = $('tCh');
  if (ch && !$('cJump')) {
    const d = document.createElement('div');
    d.innerHTML = `<div class="grid2"><button class="btn" id="cGuns">🔫 Kit de armas</button><button class="btn" id="cHeal">❤ Curar tudo</button><button class="btn" id="cFish">🐟 Chuva de peixes</button><button class="btn" id="cTrex">🦖 T-Rex aqui</button><button class="btn" id="cKillW">🗑 Sumir animais</button><button class="btn" id="cSkull">💀 Ilha da Caveira</button></div>
    <label class="f">Super pulo <input type="checkbox" id="cJump"></label><label class="f">Super velocidade <input type="checkbox" id="cSpd"></label>
    <label class="f">Gravidade da Lua <input type="checkbox" id="cMoon"></label><label class="f">Invisível para os animais <input type="checkbox" id="cInv"></label>
    <label class="f">Tiro rápido <input type="checkbox" id="cRapid"></label><label class="f">Balas explosivas <input type="checkbox" id="cExpl"></label>
    <label class="f">Munição infinita <input type="checkbox" id="cAmmo"></label><label class="f">Vida infinita <input type="checkbox" id="cGod"></label>`;
    ch.insertBefore(d, ch.children[1]);
    const ck = (id, fn) => {
      const e = $(id);
      e.onchange = () => {
        fn(e.checked);
        SND.click();
      };
    };
    ck('cJump', (v) => (G.jumpMul = v ? 2.1 : 1));
    ck('cSpd', (v) => (G.spdMul = v ? 2.4 : 1));
    ck('cMoon', (v) => (G.grav = v ? 0.22 : 1));
    ck('cInv', (v) => (G.chInv = v));
    ck('cRapid', (v) => (G.chRapid = v));
    ck('cExpl', (v) => (G.chExpl = v));
    ck('cAmmo', (v) => (GS.inf = v));
    ck('cGod', (v) => (G.god = v));
    $('cGuns').onclick = () => {
      let n = 0;
      for (const id in GUNS) {
        if (give(+id, 1) === 0) n++;
      }
      hudKey = '';
      modMsg('🔫 ' + n + ' armas no inventário');
    };
    $('cHeal').onclick = () => {
      P.hp = 20;
      P.food = 20;
      P.sat = 5;
      P.air = 10;
      hudKey = '';
      modMsg('❤ Vida, fome e fôlego cheios');
    };
    $('cFish').onclick = () => {
      for (let i = 0; i < 12; i++)
        spawnMob('fish', P.x + rr(-6, 6), P.y + 8 + rr(0, 6), P.z + rr(-6, 6), { v: ri(5) });
      modMsg('🐟 Choveu peixe!');
    };
    $('cTrex').onclick = () => {
      spawnMob('trex', P.x - Math.sin(P.yaw) * 9, P.y + 0.5, P.z - Math.cos(P.yaw) * 9);
      modMsg('🦖 Corre!');
    };
    $('cKillW').onclick = () => {
      const l = MOBS.filter((m) => WSPEC[m.type]);
      l.forEach((m) => killMob(m, false));
      modMsg(l.length + ' animais removidos');
    };
    $('cSkull').onclick = () => {
      goSkull();
      modMsg('💀 Ilha da Caveira');
    };
  }
}
setTimeout(() => MXsafe(mod8UI, 'mod8'), 200);
/* nome do bioma no F3/HUD */
const _bn8 = biomeName;
biomeName = function (x, z) {
  if (G.dim !== 1) {
    const c = wbio(Math.floor(x), Math.floor(z));
    if (c.sk) return 'Ilha da Caveira';
    if (!c.ocean && !c.beach && !c.mount) {
      if (c.sav) return 'Savana';
      if (c.jungle) return 'Selva';
    }
  }
  return _bn8(x, z);
};
/* ---- 10. tique de tudo isso ---- */
let zooT = 0;
const LIVE = [
  [dropTick, 'pente'],
  [smokeTick, 'fumaça'],
  [bubbleTick, 'bolhas'],
  [aqTick, 'algas'],
  [uwColor, 'cor-água'],
  [birdTick, 'pássaros'],
  [airTick, 'aviões'],
  [sirenTick, 'sirene'],
  [natTick, 'natureza'],
  [skTick, 'teleporte'],
];
const _monTick8 = monTick;
monTick = function (dt) {
  _monTick8(dt);
  if (!G.run) return;
  for (const [f, n] of LIVE) MXsafe(() => f(dt), n);
  zooT -= dt;
  if (zooT <= 0) {
    zooT = 2;
    MXsafe(zooTick, 'zoo');
  }
};
