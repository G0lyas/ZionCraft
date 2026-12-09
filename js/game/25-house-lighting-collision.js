'use strict';
/* ================= MINE 17: luz de verdade dentro das casas, colisão nos móveis, degraus, TVs ligadas, ventiladores ================= */
let LFcur = null;
/* ---------- campo de luz: luminárias com sombra (não atravessam parede) + luz do dia que entra pelas janelas ---------- */
const LFM = 11,
  LFS = 16 + 2 * LFM,
  LFD8 = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 0.8],
    [1, -1, 0.8],
    [-1, 1, 0.8],
    [-1, -1, 0.8],
  ];
let LF_OP = null,
  LF_HM = null,
  LF_SK = null,
  LF_LV = null,
  LF_LS = null;
function lightField(ch, ox, oz) {
  if (!LF_OP) {
    const n = LFS * LFS * WH;
    LF_OP = new Uint8Array(n);
    LF_HM = new Int16Array(LFS * LFS);
    LF_SK = new Float32Array(n);
    LF_LV = new Uint8Array(n);
    LF_LS = new Float32Array(n * 4);
  }
  const X0 = ox - LFM,
    Z0 = oz - LFM,
    S = LFS,
    src = [];
  LF_OP.fill(0);
  LF_HM.fill(-1);
  LF_SK.fill(-1);
  LF_LV.fill(0);
  for (let cz = Z0 >> 4; cz <= (Z0 + S - 1) >> 4; cz++)
    for (let cx = X0 >> 4; cx <= (X0 + S - 1) >> 4; cx++) {
      const c = chunks.get(ck(cx, cz));
      if (!c) continue;
      const d = c.d,
        hm = c.hm;
      const xa = Math.max(X0, cx * 16),
        xb = Math.min(X0 + S - 1, cx * 16 + 15),
        za = Math.max(Z0, cz * 16),
        zb = Math.min(Z0 + S - 1, cz * 16 + 15);
      for (let wz = za; wz <= zb; wz++)
        for (let wx = xa; wx <= xb; wx++) {
          const l = (wx & 15) + (wz & 15) * 16,
            gx = wx - X0,
            gz = wz - Z0,
            col = gx + gz * S,
            base = col * WH;
          LF_HM[col] = hm[l];
          for (let y = 0; y < WH; y++) {
            const id = d[l + y * 256];
            if (!id) continue;
            const bd = BD[id];
            if (!bd) continue;
            if (!bd.tr && !bd.cross && !bd.liquid) LF_OP[base + y] = 1;
            if (bd.lamp && !LOFF.has(bk(wx, y, wz)))
              src.push([
                gx + 0.5,
                y + (bd.lyF ? bd.lyF(wx, y, wz) : bd.ly || 0.5),
                gz + 0.5,
                bd.lamp,
                gx,
                y,
                gz,
              ]);
          }
        }
    }
  const clear = (ax, ay, az, bx, by, bz, tx, ty, tz) => {
    let x = Math.floor(ax),
      y = Math.floor(ay),
      z = Math.floor(az);
    const dx = bx - ax,
      dy = by - ay,
      dz = bz - az,
      sx = Math.sign(dx),
      sy = Math.sign(dy),
      sz = Math.sign(dz);
    const tdx = sx ? Math.abs(1 / dx) : 1e30,
      tdy = sy ? Math.abs(1 / dy) : 1e30,
      tdz = sz ? Math.abs(1 / dz) : 1e30;
    let mx = sx > 0 ? (x + 1 - ax) * tdx : sx < 0 ? (ax - x) * tdx : 1e30,
      my = sy > 0 ? (y + 1 - ay) * tdy : sy < 0 ? (ay - y) * tdy : 1e30,
      mz = sz > 0 ? (z + 1 - az) * tdz : sz < 0 ? (az - z) * tdz : 1e30;
    for (let n = 0; n < 48; n++) {
      const t = Math.min(mx, my, mz);
      if (t >= 1) return true;
      if (mx <= my && mx <= mz) {
        x += sx;
        mx += tdx;
      } else if (my <= mz) {
        y += sy;
        my += tdy;
      } else {
        z += sz;
        mz += tdz;
      }
      if (x === tx && y === ty && z === tz) return true;
      if (x < 0 || z < 0 || x >= S || z >= S || y < 0 || y >= WH) return true;
      if (LF_OP[(x + z * S) * WH + y]) return false;
    }
    return true;
  };
  return {
    n: src.length,
    sky(x, y, z) {
      const gx = x - X0,
        gz = z - Z0;
      if (gx < 0 || gz < 0 || gx >= S || gz >= S || y < 0) return 0;
      if (y >= WH) return 1;
      const i = (gx + gz * S) * WH + y;
      let v = LF_SK[i];
      if (v >= 0) return v;
      v = 0;
      for (const D of LFD8) {
        let px = gx,
          pz = gz;
        for (let j = 1; j <= 10; j++) {
          px += D[0];
          pz += D[1];
          if (px < 0 || pz < 0 || px >= S || pz >= S) break;
          const c = px + pz * S;
          if (LF_OP[c * WH + y]) break;
          if (y > LF_HM[c]) {
            const q = 1 - (j - 1) / 10;
            v = Math.max(v, 0.7 * q * q * D[2]);
            break;
          }
        }
      }
      return (LF_SK[i] = v);
    },
    lamp(x, y, z, nr) {
      if (!src.length) return 0;
      const gx = x - X0,
        gz = z - Z0;
      if (gx < 0 || gz < 0 || gx >= S || gz >= S || y < 0 || y >= WH) return 0;
      const i = (gx + gz * S) * WH + y,
        j = i * 4;
      if (!LF_LV[i]) {
        LF_LV[i] = 1;
        let Ls = 0,
          Lx = 0,
          Ly = 0,
          Lz = 0;
        const cx = gx + 0.5,
          cy = y + 0.5,
          cz = gz + 0.5;
        for (const s of src) {
          const dx = s[0] - cx,
            dy = s[1] - cy,
            dz = s[2] - cz,
            d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 90) continue;
          const d = Math.sqrt(d2);
          if (d > 0.7 && !clear(cx, cy, cz, s[0], s[1], s[2], s[4], s[5], s[6])) continue;
          const f = (s[3] / (1 + 0.12 * d2)) * (d > 7 ? 1 - (d - 7) / 2.5 : 1);
          Ls += f;
          if (d > 0.01) {
            Lx += (f * dx) / d;
            Ly += (f * dy) / d;
            Lz += (f * dz) / d;
          }
        }
        LF_LS[j] = Ls;
        LF_LS[j + 1] = Lx;
        LF_LS[j + 2] = Ly;
        LF_LS[j + 3] = Lz;
      }
      const Ls = LF_LS[j];
      if (Ls <= 0.004) return 0;
      const v =
        Ls * 0.38 + Math.max(0, LF_LS[j + 1] * nr[0] + LF_LS[j + 2] * nr[1] + LF_LS[j + 3] * nr[2]) * 0.72;
      return v > 1 ? 1 : v;
    },
  };
}

/* ---------- colisão com o formato real dos móveis (cama baixa, cadeira, degrau, vaso...) ---------- */
const CBC = {};
function cbBoxes(id, m, x, y, z) {
  const bd = BD[id];
  let src;
  if (bd.cbDyn && bd.dyn) src = bd.dyn(x, y, z, m);
  else {
    const k = id * 8 + m;
    if (CBC[k]) return CBC[k];
    src = bd.cb || bd.boxes;
  }
  const r = src.map((b) => {
    const c0 = rotXZ(b[0], b[2], m),
      c1 = rotXZ(b[3], b[5], m);
    return [
      Math.min(c0[0], c1[0]),
      b[1],
      Math.min(c0[1], c1[1]),
      Math.max(c0[0], c1[0]),
      Math.min(b[4], 1),
      Math.max(c0[1], c1[1]),
    ];
  });
  if (!(bd.cbDyn && bd.dyn)) CBC[id * 8 + m] = r;
  return r;
}
const PROPC = []; /* caixas de colisão de objetos 3D (parquinho, carros parados, casinha do cachorro) */
boxHit = function (b) {
  const hw = b.w / 2,
    X0 = b.x - hw,
    X1 = b.x + hw,
    Y0 = b.y,
    Y1 = b.y + b.h,
    Z0 = b.z - hw,
    Z1 = b.z + hw,
    e = 1e-4,
    x0 = Math.floor(X0),
    x1 = Math.floor(X1 - 1e-6),
    y0 = Math.floor(Y0),
    y1 = Math.floor(Y1 - 1e-6),
    z0 = Math.floor(Z0),
    z1 = Math.floor(Z1 - 1e-6);
  for (let y = y0; y <= y1; y++)
    for (let z = z0; z <= z1; z++)
      for (let x = x0; x <= x1; x++) {
        const id = getB(x, y, z);
        if (id === 0) continue;
        if (id === -1) return true;
        const bd = BD[id];
        if (!bd || !bd.solid) continue;
        if ((bd.boxes || bd.dyn) && !bd.door) {
          let m = metaB.get(bk(x, y, z));
          if (m === undefined || m > 5 || m === 2 || m === 3) m = 4;
          for (const q of cbBoxes(id, m, x, y, z))
            if (
              X1 > x + q[0] + e &&
              X0 < x + q[3] - e &&
              Y1 > y + q[1] + e &&
              Y0 < y + q[4] - e &&
              Z1 > z + q[2] + e &&
              Z0 < z + q[5] - e
            )
              return true;
          continue;
        }
        return true;
      }
  if (!G.dim)
    for (let i = 0; i < PROPC.length; i++) {
      const c = PROPC[i];
      if (X1 > c[0] && X0 < c[3] && Y1 > c[1] && Y0 < c[4] && Z1 > c[2] && Z0 < c[5]) return true;
    }
  return false;
};
/* sobe degrau de meio bloco sozinho (escada, cama, banqueta) — jogador e bichos */
function stepUp(b) {
  const y0 = b.y;
  for (let s = 0.1; s <= 0.58; s += 0.12) {
    b.y = y0 + s;
    if (!boxHit(b)) {
      let lo = y0,
        hi = b.y;
      for (let k = 0; k < 6; k++) {
        const md = (lo + hi) / 2;
        b.y = md;
        if (boxHit(b)) lo = md;
        else hi = md;
      }
      b.y = hi;
      b._stp = (b._stp || 0) + (hi - y0);
      return true;
    }
  }
  b.y = y0;
  return false;
}
moveBody = function (b, dt, noclip) {
  if (noclip) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    return;
  }
  const n = Math.max(1, Math.ceil((Math.max(Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.vz)) * dt) / 0.3)),
    h = dt / n,
    wasG = b.onG || b.vy === 0;
  b.onG = false;
  for (let i = 0; i < n; i++) {
    b.x += b.vx * h;
    if (boxHit(b)) {
      if (!((wasG || b.onG) && b.vy <= 0.5 && stepUp(b))) {
        b.x -= b.vx * h;
        b.vx = 0;
        b.hitX = true;
      }
    }
    b.z += b.vz * h;
    if (boxHit(b)) {
      if (!((wasG || b.onG) && b.vy <= 0.5 && stepUp(b))) {
        b.z -= b.vz * h;
        b.vz = 0;
        b.hitX = true;
      }
    }
    b.y += b.vy * h;
    if (boxHit(b)) {
      b.y -= b.vy * h;
      if (b.vy < 0) b.onG = true;
      b.vy = 0;
    }
  }
};
/* câmera suave ao subir degrau */
let _ucT = 0;
const _updCam10 = updCamera;
updCamera = function () {
  _updCam10.apply(this, arguments);
  const now = performance.now(),
    dt = Math.min(0.1, (now - (_ucT || now)) / 1000);
  _ucT = now;
  P._so = (P._so || 0) + (P._stp || 0);
  P._stp = 0;
  P._so *= Math.pow(0.0004, dt);
  if (P._so < 0.002) P._so = 0;
  if (P._so > 0 && !(typeof DRV !== 'undefined' && DRV && DRV.v)) CAM.position.y -= P._so;
};

/* ---------- TVs ligadas com programação animada e ventiladores girando ---------- */
const TVC = (() => {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 108;
    return c;
  })(),
  TVX = TVC.getContext('2d');
let TVTEX = null,
  tvT = 0,
  tvProg = 0,
  tvPT = 0;
function tvDraw(t) {
  const x = TVX,
    W = 192,
    H = 108;
  if (t - tvPT > 14) {
    tvPT = t;
    tvProg = (tvProg + 1) % 4;
  }
  if (tvProg === 0) {
    /* futebol */ x.fillStyle = '#2f8a3a';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#36a046';
    for (let i = 0; i < 8; i++) if (i % 2) x.fillRect(i * 24, 0, 24, H);
    x.strokeStyle = '#eee';
    x.lineWidth = 1.5;
    x.strokeRect(6, 10, W - 12, H - 20);
    x.beginPath();
    x.moveTo(W / 2, 10);
    x.lineTo(W / 2, H - 10);
    x.stroke();
    x.beginPath();
    x.arc(W / 2, H / 2, 14, 0, 7);
    x.stroke();
    const bx = W / 2 + Math.sin(t * 0.9) * 60,
      by = H / 2 + Math.sin(t * 1.7) * 28;
    for (let i = 0; i < 10; i++) {
      const a = i * 0.7 + t * (0.4 + i * 0.03);
      x.fillStyle = i < 5 ? '#e8332a' : '#2a56e8';
      x.fillRect(bx + Math.sin(a) * (20 + i * 6) - 2, by + Math.cos(a * 1.3) * (10 + i * 3) - 4, 4, 7);
    }
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(bx, by, 2.2, 0, 7);
    x.fill();
    x.fillStyle = 'rgba(0,0,0,.7)';
    x.fillRect(6, 4, 60, 11);
    x.fillStyle = '#fff';
    x.font = 'bold 9px Arial';
    x.fillText('LUZ 2 x 1 MIN', 9, 13);
  } else if (tvProg === 1) {
    /* jornal */ const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#123a7a');
    g.addColorStop(1, '#0a1a3a');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#2a2a30';
    x.fillRect(60, 62, 72, 46);
    x.fillStyle = '#d8a07a';
    x.beginPath();
    x.arc(96, 46, 14, 0, 7);
    x.fill();
    x.fillStyle = '#2a1a10';
    x.fillRect(82, 30, 28, 9);
    x.fillStyle = '#1e2a44';
    x.fillRect(74, 60, 44, 48);
    x.fillStyle = '#fff';
    x.fillRect(93, 60, 6, 16);
    x.fillStyle = '#c81e1e';
    x.fillRect(0, 86, W, 12);
    x.fillStyle = '#fff';
    x.font = 'bold 9px Arial';
    const s = '  JORNAL DO LUIZÃO  •  Tempo bom na cidade  •  Trânsito tranquilo  •  ';
    x.fillText(s + s, -((t * 30) % 300), 95);
    x.fillStyle = '#fff';
    x.fillRect(0, 98, W, 10);
    x.fillStyle = '#111';
    x.fillText('AO VIVO', 4, 106);
  } else if (tvProg === 2) {
    /* desenho */ x.fillStyle = '#8ad8ff';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffe24a';
    x.beginPath();
    x.arc(160, 20, 12, 0, 7);
    x.fill();
    x.fillStyle = '#5ac85a';
    x.fillRect(0, 80, W, 28);
    const px = ((t * 40) % (W + 40)) - 20,
      jy = Math.abs(Math.sin(t * 5)) * 16;
    x.fillStyle = '#ff6a3a';
    x.beginPath();
    x.arc(px, 72 - jy, 9, 0, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(px + 3, 70 - jy, 3, 0, 7);
    x.fill();
    x.fillStyle = '#000';
    x.beginPath();
    x.arc(px + 4, 70 - jy, 1.4, 0, 7);
    x.fill();
    for (let i = 0; i < 4; i++) {
      x.fillStyle = '#fff';
      const cx = ((i * 60 + t * 12) % (W + 60)) - 30;
      x.beginPath();
      x.arc(cx, 24 + i * 6, 8, 0, 7);
      x.arc(cx + 9, 22 + i * 6, 10, 0, 7);
      x.arc(cx + 19, 24 + i * 6, 7, 0, 7);
      x.fill();
    }
  } else {
    /* natureza: mar ao pôr do sol */ const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ff9a5a');
    g.addColorStop(0.55, '#ffd27a');
    g.addColorStop(0.56, '#2a6a9a');
    g.addColorStop(1, '#0a2a4a');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#fff2c0';
    x.beginPath();
    x.arc(W / 2, 58, 13, Math.PI, 0);
    x.fill();
    x.strokeStyle = 'rgba(255,240,200,.6)';
    for (let i = 0; i < 12; i++) {
      const y = 64 + i * 3.5,
        w = 30 - i * 1.5 + Math.sin(t * 2 + i) * 4;
      x.beginPath();
      x.moveTo(W / 2 - w, y);
      x.lineTo(W / 2 + w, y);
      x.stroke();
    }
    x.fillStyle = '#222';
    const bx = ((t * 8) % (W + 40)) - 20;
    x.beginPath();
    x.moveTo(bx - 8, 40 - Math.sin(t * 6) * 3);
    x.lineTo(bx, 44);
    x.lineTo(bx + 8, 40 - Math.sin(t * 6) * 3);
    x.lineTo(bx, 42);
    x.fill();
  }
  if (TVTEX) TVTEX.needsUpdate = true;
}
const PRP = { m: new Map(), scanT: 0 };
function propMake(p) {
  const [x, y, z, id] = p;
  let m = metaB.get(bk(x, y, z));
  if (m === undefined || m > 5 || m === 2 || m === 3) m = 4;
  const g = new THREE.Group();
  const fd = rotXZ(0.5, 1, m),
    o = rotXZ(0.5, 0.5, m),
    fx = fd[0] - o[0],
    fz = fd[1] - o[1];
  g.position.set(x + 0.5, y, z + 0.5);
  g.rotation.y = Math.atan2(fx, fz);
  if (id === B.FAN) {
    const r = new THREE.Group();
    r.position.y = 0.7;
    g.add(r);
    const mt = new THREE.MeshBasicMaterial({ color: 0x6a4426 }),
      mh = new THREE.MeshBasicMaterial({ color: 0x2a2a2e });
    r.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12), mh));
    for (let i = 0; i < 4; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.72), mt);
      bl.position.set(Math.sin((i * Math.PI) / 2) * 0.46, 0, Math.cos((i * Math.PI) / 2) * 0.46);
      bl.rotation.y = (i * Math.PI) / 2;
      bl.rotation.z = 0.08;
      r.add(bl);
    }
    g.userData = {
      kind: 'fan',
      r,
      mats: [mt, mh],
      base: [
        [0.42, 0.27, 0.15],
        [0.16, 0.16, 0.18],
      ],
    };
  } else {
    if (!TVTEX) {
      TVTEX = new THREE.CanvasTexture(TVC);
      tvDraw(0);
    }
    const lux = id === B.TVLUX_M,
      two = lux && getB(x, y + 1, z) === B.TVLUX_M;
    const w = lux ? 2.84 : 1.2,
      h = lux ? (two ? 1.86 : 0.92) : 0.66,
      mt = new THREE.MeshBasicMaterial({ map: TVTEX, color: 0xdddddd });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt);
    if (lux) pl.position.set(0, two ? 1 : 0.5, -0.5 + 0.072);
    else if (id === B.TV) pl.position.set(0, 0.66, 0.021);
    else pl.position.set(0, 1.07, -0.5 + 0.145);
    if (id === B.DESK) {
      pl.geometry.dispose();
      pl.geometry = new THREE.PlaneGeometry(0.58, 0.38);
      mt.map = null;
      mt.color.setHex(0x3a7ad8);
    }
    g.add(pl);
    g.userData = { kind: 'tv', mt };
  }
  SC.add(g);
  return g;
}
function propsTick(dt) {
  tvT += dt;
  if (TVTEX && PRP.m.size && Math.floor(tvT * 10) !== Math.floor((tvT - dt) * 10)) tvDraw(tvT);
  PRP.scanT -= dt;
  if (PRP.scanT <= 0 && !G.dim) {
    PRP.scanT = 0.6;
    const seen = new Set(),
      pcx = Math.floor(P.x) >> 4,
      pcz = Math.floor(P.z) >> 4;
    for (let cz = pcz - 2; cz <= pcz + 2; cz++)
      for (let cx = pcx - 2; cx <= pcx + 2; cx++) {
        const c = chunks.get(ck(cx, cz));
        if (!c || !c.props) continue;
        for (const p of c.props) {
          if (Math.abs(p[0] + 0.5 - P.x) > 26 || Math.abs(p[2] + 0.5 - P.z) > 26 || Math.abs(p[1] - P.y) > 14)
            continue;
          if (getB(p[0], p[1], p[2]) !== p[3]) continue;
          if (p[3] === B.TVLUX_M && getB(p[0], p[1] - 1, p[2]) === B.TVLUX_M) continue;
          const k = p.join(',');
          seen.add(k);
          if (!PRP.m.has(k)) PRP.m.set(k, propMake(p));
        }
      }
    for (const [k, g] of PRP.m)
      if (!seen.has(k)) {
        SC.remove(g);
        g.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
        });
        PRP.m.delete(k);
      }
  }
  if (G.dim && PRP.m.size) {
    for (const [k, g] of PRP.m) SC.remove(g);
    PRP.m.clear();
  }
  const day = daylight();
  for (const g of PRP.m.values()) {
    const u = g.userData;
    if (u.kind === 'fan') {
      u.r.rotation.y += dt * 7.5;
    }
  }
}

/* ---------- inimigo não nasce dentro de casa/prédio coberto na cidade nem perto de luz ---------- */
const _spawnMob10 = spawnMob;
spawnMob = function (type, x, y, z, o) {
  const s = SPEC[type];
  if (s && s.host && !G.dim) {
    const X = Math.floor(x),
      Z = Math.floor(z);
    if ((cityK(X, Z) > 0.5 || homeIn(X, Z)) && !skyB(X, Math.floor(y) + 2, Z)) return null;
    if (homeIn(X, Z)) return null;
  }
  return _spawnMob10(type, x, y, z, o);
};

/* ---------- mansão nova: pedaço salvo com a planta antiga da casa é refeito com a planta nova ---------- */
function homeOldSaved(key, d) {
  if (G.dim) return false;
  const [cx, cz] = key.split(',').map(Number);
  const x0 = HM.x - HM.R,
    z0 = HM.z - HM.R,
    x1 = HM.x + HM.R,
    z1 = HM.z + HM.R;
  const mx = Math.max(cx * 16, x0),
    mz = Math.max(cz * 16, z0);
  if (mx > Math.min(cx * 16 + 15, x1) || mz > Math.min(cz * 16 + 15, z1)) return false;
  return d[(mx & 15) + (mz & 15) * 16 + 256] !== B.MARBLE;
}

/* ---------- colisão no parquinho, carros da garagem, casinha do cachorro, espreguiçadeiras e helicóptero ---------- */
function homeColliders() {
  const out = [],
    Y = HY + 1,
    c = (u, w) => [HM.x + u + 0.5, HM.z + w + 0.5],
    bx = (x0, y0, z0, x1, y1, z1) => out.push([x0, y0, z0, x1, y1, z1]);
  {
    const [x, z] = c(-27, -18);
    bx(x - 3.6, Y, z - 3.6, x + 3.6, Y + 0.5, z + 3.6);
    bx(x - 0.35, Y, z - 0.35, x + 0.35, Y + 5.4, z + 0.35);
  } /* carrossel: dá para subir na plataforma */
  {
    const [x, z] = c(-27, 0);
    bx(x - 0.95, Y, z - 5.3, x + 0.95, Y + 12.3, z + 5.3);
  } /* roda-gigante */
  {
    const [x, z] = c(-27, 15);
    bx(x - 2.45, Y, z - 1.15, x + 2.45, Y + 2.9, z + 1.15);
  } /* balanços */
  {
    const [x, z] = c(-24, 25);
    bx(x - 0.72, Y, z - 1.85, x + 0.72, Y + 2.36, z - 0.3);
    bx(x - 0.55, Y, z - 0.3, x + 0.55, Y + 1.9, z + 0.4);
    bx(x - 0.55, Y, z + 0.4, x + 0.55, Y + 1.35, z + 1.1);
    bx(x - 0.55, Y, z + 1.1, x + 0.55, Y + 0.8, z + 1.8);
    bx(x - 0.55, Y, z + 1.8, x + 0.55, Y + 0.3, z + 2.5);
  } /* escorregador (dá para subir pela rampa) */
  {
    const [x, z] = c(-12, 30);
    bx(x - 0.72, Y, z - 0.82, x + 0.72, Y + 1.55, z + 0.82);
  } /* casinha do cachorro */
  {
    const [x, z] = c(-6, 30);
    for (const s of [-1, 1]) bx(x + s * 1.6 - 0.07, Y, z - 0.07, x + s * 1.6 + 0.07, Y + 1.45, z + 0.07);
    bx(x - 1.65, Y + 1.33, z - 0.07, x + 1.65, Y + 1.47, z + 0.07);
  } /* gol */
  for (let i = 0; i < 5; i++) {
    const [x, z] = c(-12 + i * 4.5, -17);
    bx(x - 0.42, Y, z - 1.02, x + 0.42, Y + 0.5, z + 1.02);
    if (i % 2 === 0) bx(x + 1.15, Y, z - 0.06, x + 1.27, Y + 2.3, z + 0.06);
  } /* espreguiçadeiras e guarda-sol */
  for (const [u, hw, hl] of [
    [17, 1.03, 2.25],
    [21, 1.06, 2.5],
  ]) {
    const x = HM.x + u,
      z = HM.z + 3.5;
    bx(x - hw, Y, z - hl, x + hw, Y + 1.42, z + hl);
  } /* carros na garagem */
  {
    const [x, z] = c(-3, -1);
    bx(x - 1.6, HY + 12, z - 1.6, x + 1.6, HY + 14.2, z + 1.6);
  } /* helicóptero */
  return out;
}
const _homeBuild10 = homeBuild;
homeBuild = function () {
  _homeBuild10.apply(this, arguments);
  PROPC.length = 0;
  PROPC.push(...homeColliders());
};
const _homeTick10 = homeTick;
homeTick = function (dt) {
  _homeTick10(dt);
  if (!HO.on && PROPC.length) PROPC.length = 0;
};
LIVE.forEach((e) => {
  if (e[1] === 'casa') e[0] = homeTick;
});

/* ---------- móvel colocado pelo jogador fica virado para ele (escada sobe para onde você olha); cama infantil coloca os pés ---------- */
const _placeB10 = placeBlock;
placeBlock = function (x, y, z, id) {
  const r = _placeB10(x, y, z, id);
  if (!r) return r;
  const bd = BD[id];
  if (bd && (bd.boxes || bd.dyn) && !bd.door) {
    const fx = -Math.sin(P.yaw),
      fz = -Math.cos(P.yaw);
    let m = Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 1 : 0) : fz > 0 ? 5 : 4;
    if (id === B.STAIR_W || id === B.STAIR_M || id === B.STAIR_C) m = { 1: 0, 0: 1, 5: 4, 4: 5 }[m];
    metaB.set(bk(x, y, z), m);
    if (id === B.KBED_H) {
      const dx = -Math.round(Math.sin(P.yaw)),
        dz = -Math.round(Math.cos(P.yaw));
      if (getB(x - dx, y, z - dz) === 0) setB(x - dx, y, z - dz, B.KBED_F);
    }
    if (id === B.BED_HEAD || id === B.KBED_H)
      for (const [a, c] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const n = getB(x + a, y, z + c);
        if (n === B.BED_FOOT || n === B.KBED_F) metaB.set(bk(x + a, y, z + c), m);
      }
  }
  return r;
};
LIVE.push([propsTick, 'tv-ventilador']);
