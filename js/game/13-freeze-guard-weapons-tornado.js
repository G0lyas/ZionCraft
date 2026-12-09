'use strict';
/* ===== MODO SEM PROTEÇÃO GRÁFICA AUTOMÁTICA =====
   Mantém apenas o invólucro de erros usado pelo restante do jogo.
   Não reduz qualidade, não reinicia o renderer e não força modo baixo.
*/
const ERRC = {};
function SF(f, a) {
  try {
    f(a);
  } catch (e) {
    const n = f.name || '?';
    ERRC[n] = (ERRC[n] || 0) + 1;
    if (ERRC[n] < 4) console.error('[Mine Luiz] erro em ' + n + ':', e);
  }
}
const GFX = { lost: false, lostAt: 0, rebuilds: 0, winT: 0, winN: 0, winS: 0, hang: 0, grace: 0, rErr: 0, lastChk: 0, ov: null, steps: 0 };
const GFX_ORDER = ['ultra', 'high', 'med', 'low'];
function gfxSaveSafe() {}
function gfxDown() { return false; }
function gfxRender() { FX.render(); }
function gfxWatch() {}
function gfxHook() {}
function gfxRebuild() {}
function gfxFail() {}

/* ================= MINE LUIZ 7: ARMAS • FURACÃO • CHUVA NA TELA • ANIMAÇÕES ================= */
const MXsafe = (f, n) => {
  try {
    return f();
  } catch (e) {
    if ((MXsafe.c = (MXsafe.c || 0) + 1) < 12) console.error('[MX ' + (n || '') + ']', e);
  }
};
/* ---------- ARMAS DO ZOMBIE DEFENSE (mesmos nomes, modelos e sons reais) ---------- */

const GUNS = {},
  GCAT = {};
ZW.forEach((z, i) => {
  const id = 160 + i,
    sg = z.rl === 'pump',
    bolt = z.rl === 'bolt',
    rev = z.rl === 'rev',
    belt = z.rl === 'belt',
    sec = z.cls === 'sec';
  const cat = sg
    ? 'Escopetas'
    : bolt
      ? 'Precisão'
      : rev
        ? 'Revólveres'
        : belt
          ? 'Metralhadoras'
          : sec
            ? 'Pistolas'
            : /^Sub|Submetralhadora/.test(z.n)
              ? 'Submetralhadoras'
              : 'Fuzis';
  const cap = rev ? 3.2 : sec ? 3.0 : sg ? 3.3 : bolt ? 3.6 : belt ? 4.9 : 3.9;
  GUNS[id] = {
    n: z.n,
    z: z.id,
    k: z.rl,
    cat,
    mag: z.mag,
    dmg: clamp(z.dmg * 0.27, 1.2, 42),
    rate: z.rate,
    auto: z.auto && !sg && !bolt && !rev ? 1 : 0,
    pel: z.pel,
    spr: z.spread * (sg ? 0.48 : 0.42),
    rel: z.rd ? clamp(z.rd, 1.4, cap) : z.reload * 1.3,
    rng: sg ? 30 : bolt ? 170 : sec || rev ? 70 : 95,
    kick: clamp(0.012 + (z.dmg * z.pel) / 2600, 0.012, 0.12),
    shot: z.shot ? z.shot + 's' : null,
    rl: z.rlc ? z.rlc + 'r' : null,
    act: sg ? 'pump' : bolt ? 'bolt' : null,
    zoom: bolt ? 1 : 0,
    pierce: z.pierce || 0,
    m: z.m,
    v: sec ? 0.85 : belt ? 0.8 : 1,
  };
  item(id, z.n, { stack: 1, gun: 1 });
  (GCAT[cat] = GCAT[cat] || []).push(id);
});
const isGun = (id) => !!GUNS[id];
const GS = {
  cd: 0,
  rel: 0,
  relT: 1,
  act: 0,
  actT: 0.6,
  rec: 0,
  ads: 0,
  adsK: 0,
  flash: 0,
  held: false,
  wantR: 0,
  lagX: 0,
  lagY: 0,
  lastYaw: 0,
  lastPitch: 0,
  model: null,
  parts: {},
  snd: {},
  tr: [],
  btnKey: '',
  inf: false,
};
try {
  GS.inf = localStorage.getItem('mx_inf') === '1';
} catch (e) {}

function gunBuf(k) {
  if (!k) return null;
  if (GS.snd[k] !== undefined) return GS.snd[k];
  GS.snd[k] = null;
  if (!AC || !GUNB[k]) return null;
  try {
    const p = AC.decodeAudioData(
      b64buf(GUNB[k]),
      (b) => {
        GS.snd[k] = b;
      },
      () => {},
    );
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
  return null;
}
function gunPreload() {
  if (!AC) return;
  const s = heldItem(),
    g = s && GUNS[s.id];
  if (g) {
    gunBuf(g.shot);
    gunBuf(g.rl);
  }
}
function gunPlay(k, v, rate, rev, max) {
  const b = gunBuf(k);
  if (!b || !AC) return false;
  const t = AC.currentTime,
    s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = b;
  s.playbackRate.value = (rate || 1) * (1 + (Math.random() - 0.5) * 0.04);
  const vv = v == null ? 1 : v;
  g.gain.setValueAtTime(vv, t);
  if (max && max < b.duration) {
    g.gain.setValueAtTime(vv, t + Math.max(0, max - 0.2));
    g.gain.linearRampToValueAtTime(0, t + max);
  }
  s.connect(g);
  g.connect(SFXG);
  rsend(g, rev == null ? 0.35 : rev);
  s.start(t);
  if (max) s.stop(t + max + 0.05);
  GS.rlSrc = s;
  return true;
}
function gunShotSnd(g) {
  if (!AC) return;
  if (!gunPlay(g.shot, g.v)) {
    burst(0.16, 900, 0.6, 0.7, 0, 'lowpass', null, 200, 0.4);
    tone(70, 0.22, 'sine', 0.6, 0, 35);
  }
  tone(g.cat === 'Pistolas' || g.cat === 'Revólveres' ? 95 : 62, 0.28, 'sine', 0.3 * g.v, 0, 30);
  burst(0.5, 420, 0.4, 0.11 * g.v, 0.06, 'lowpass', null, 120, 0.5);
}
const clack = (f, v, d) => burst(0.035, f || 2600, 1.2, v || 0.35, d || 0, 'bandpass');
function dryClick() {
  clack(3400, 0.3);
}

/* ---------- ícones (o mesmo desenho do Zombie Defense) ---------- */
function gunRects(g) {
  const R = [...g.m.body, ...g.m.mag, ...g.m.mov];
  if (Array.isArray(g.m.cyl)) R.push(...g.m.cyl.filter((r) => Array.isArray(r)));
  return R;
}
const _iconMX = icon;
icon = function (id) {
  if (!GUNS[id]) return _iconMX(id);
  if (ICON[id]) return ICON[id];
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d'),
    R = gunRects(GUNS[id]);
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
  const s = Math.min(30 / (A - a), 30 / (Bm - b));
  x.translate(16 - ((a + A) / 2) * s, 16 - ((b + Bm) / 2) * s);
  x.scale(s, s);
  R.forEach((r) => {
    x.fillStyle = r[4];
    x.fillRect(r[0], r[1], r[2], r[3]);
  });
  return (ICON[id] = c.toDataURL());
};

/* ---------- materiais reais das armas: aço oxidado, aço escovado, polímero, madeira, latão, cerakote ---------- */
GS.mats = {};
GS.tex = {};
function gshade(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d),
    n = g.attributes.normal,
    a = [];
  for (let i = 0; i < n.count; i++) {
    const ny = n.getY(i),
      nx = n.getX(i),
      nz = n.getZ(i);
    const s = ny > 0.5 ? 1.18 : ny < -0.5 ? 0.52 : nx > 0.5 ? 0.97 : nx < -0.5 ? 0.74 : nz > 0.5 ? 0.84 : 0.9;
    a.push(s, s, s);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3));
  const uv = g.attributes.uv,
    len = Math.max(w, h, d),
    k = Math.max(1, len / 0.06);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k * 0.5, uv.getY(i) * 0.5);
  return g;
}
function gclass(hex) {
  const c = new THREE.Color(hex),
    hsl = {};
  c.getHSL(hsl);
  const L = hsl.l,
    S = hsl.s,
    H = hsl.h * 360;
  if (S > 0.28 && H > 15 && H < 45 && L > 0.12 && L < 0.55) return S > 0.55 && L > 0.38 ? 'brass' : 'wood';
  if (S > 0.25 && H >= 45 && H < 70 && L > 0.3) return 'brass';
  if (S > 0.2 && L > 0.18 && L < 0.7) return 'cera';
  if (L < 0.16) return 'poly';
  return L > 0.42 ? 'steel' : 'blued';
}
function gtex(cls) {
  if (GS.tex[cls]) return GS.tex[cls];
  const N = 128,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d'),
    im = x.createImageData(N, N),
    D = im.data;
  let sd = cls.length * 977;
  const rnd = () => {
    sd = (sd * 16807) % 2147483647;
    return sd / 2147483647;
  };
  const nz = [];
  for (let i = 0; i < N * N; i++) nz.push(rnd());
  const at = (a, b) => nz[((b + N) % N) * N + ((a + N) % N)];
  const sm = (a, b, s) => {
    let v = 0;
    for (let i = -s; i <= s; i++) for (let j = -s; j <= s; j++) v += at(a + i, b + j);
    return v / ((2 * s + 1) * (2 * s + 1));
  };
  for (let y = 0; y < N; y++)
    for (let X = 0; X < N; X++) {
      let v = 1;
      const ex = Math.min(X, N - 1 - X, y, N - 1 - y);
      const edge = ex < 3 ? 1 : 0;
      if (cls === 'wood') {
        const gr = Math.sin((y + sm(X, y, 3) * 30 + Math.sin(X * 0.05) * 6) * 0.55);
        v = 0.82 + gr * 0.12 + (at(X, y) - 0.5) * 0.1 + (sm(X * 3, y, 1) - 0.5) * 0.2;
        if (gr > 0.93) v -= 0.18;
      } else if (cls === 'steel') {
        v = 0.88 + (sm(X, y, 0) * 0.5 + sm(X + 7, y, 0) * 0.5 - 0.5) * 0.18 + (at(X >> 3, y) - 0.5) * 0.08;
        if (edge) v = 1.18;
      } else if (cls === 'blued') {
        v = 0.9 + (sm(X, y, 1) - 0.5) * 0.22 + (at(X, y) - 0.5) * 0.06;
        if (edge) v = 1.3 + at(X, y) * 0.2;
      } else if (cls === 'poly') {
        v = 0.95 + (at(X, y) - 0.5) * 0.28;
        if (at(X * 7, y * 3) > 0.97) v = 1.25;
        if (edge) v = 1.12;
      } else if (cls === 'cera') {
        v = 0.92 + (sm(X, y, 2) - 0.5) * 0.3 + (at(X, y) - 0.5) * 0.1;
        if (edge && at(X, y) > 0.5) v = 1.35;
      } else if (cls === 'brass') {
        v = 0.9 + (sm(X, y, 1) - 0.5) * 0.3;
        if (y < N * 0.25) v += 0.25;
      }
      const o = (y * N + X) * 4,
        q = Math.max(0, Math.min(255, v * 200));
      D[o] = D[o + 1] = D[o + 2] = q;
      D[o + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  if (cls !== 'wood' && cls !== 'brass') {
    x.globalAlpha = 0.25;
    x.strokeStyle = '#fff';
    for (let i = 0; i < 5; i++) {
      x.beginPath();
      const a = rnd() * N,
        b = rnd() * N;
      x.moveTo(a, b);
      x.lineTo(a + rnd() * 18 - 9, b + rnd() * 6 - 3);
      x.stroke();
    }
    x.globalAlpha = 1;
  }
  const T = new THREE.CanvasTexture(c);
  T.wrapS = T.wrapT = THREE.RepeatWrapping;
  T.magFilter = THREE.LinearFilter;
  T.minFilter = THREE.LinearMipmapLinearFilter;
  T.anisotropy = 4;
  return (GS.tex[cls] = T);
}
function gmat(hex) {
  const k = String(hex);
  if (GS.mats[k]) return GS.mats[k];
  const cls = gclass(hex),
    base = new THREE.Color(hex);
  /* os sprites vieram escuros: realça um pouco pra ler como metal/madeira de verdade */
  if (cls === 'blued' || cls === 'poly') base.offsetHSL(0, 0, 0.035);
  if (cls === 'steel') base.multiplyScalar(1.08);
  if (cls === 'wood') base.offsetHSL(0, 0.05, 0.03);
  const m = new THREE.MeshBasicMaterial({
    color: base.clone(),
    map: gtex(cls),
    vertexColors: true,
    depthTest: false,
    depthWrite: false,
  });
  m.userData.base = base;
  m.userData.cls = cls;
  return (GS.mats[k] = m);
}
function gtint(bv) {
  for (const k in GS.mats) {
    const m = GS.mats[k];
    m.color.copy(m.userData.base).multiplyScalar(bv);
  }
}
/* ---------- modelo 3D: o desenho da arma do Zombie "extrudado" em blocos ---------- */
function gbox(w, h, d, col) {
  const g = new THREE.BoxGeometry(w, h, d),
    n = g.attributes.normal,
    c = new THREE.Color(col),
    a = [];
  for (let i = 0; i < n.count; i++) {
    const ny = n.getY(i),
      nx = n.getX(i),
      nz = n.getZ(i);
    const s = ny > 0.5 ? 1.22 : ny < -0.5 ? 0.5 : nx > 0.5 ? 0.95 : nx < -0.5 ? 0.72 : nz > 0.5 ? 0.82 : 0.88;
    a.push(Math.min(1, c.r * s), Math.min(1, c.g * s), Math.min(1, c.b * s));
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3));
  return g;
}
function flashTex() {
  if (GS.ftex) return GS.ftex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,230,1)');
  g.addColorStop(0.25, 'rgba(255,210,110,.9)');
  g.addColorStop(0.6, 'rgba(255,120,30,.35)');
  g.addColorStop(1, 'rgba(255,80,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  x.globalCompositeOperation = 'lighter';
  x.fillStyle = 'rgba(255,230,150,.8)';
  for (let i = 0; i < 6; i++) {
    x.save();
    x.translate(32, 32);
    x.rotate((i * Math.PI) / 3 + 0.3);
    x.beginPath();
    x.moveTo(0, -3);
    x.lineTo(30, 0);
    x.lineTo(0, 3);
    x.fill();
    x.restore();
  }
  return (GS.ftex = new THREE.CanvasTexture(c));
}
function buildGun(id) {
  const g = GUNS[id],
    root = new THREE.Group(),
    mat = null;
  GS.parts = {};
  const R = gunRects(g);
  let L = 1e9,
    Rr = -1e9;
  R.forEach((r) => {
    L = Math.min(L, r[0]);
    Rr = Math.max(Rr, r[0] + r[2]);
  });
  const S = clamp(0.5 / (Rr - L), 0.0075, 0.0125);
  const part = (rects, par, thin) => {
    rects.forEach((r) => {
      if (!Array.isArray(r)) return;
      const [x, y, w, h, c] = r;
      const th = clamp(Math.min(w, h) * S * (thin ? 0.8 : 1.05), 0.014, thin ? 0.034 : 0.05);
      const m = new THREE.Mesh(gshade(w * S, h * S, th), gmat(c || '#2a2a2e'));
      m.rotation.y = Math.PI / 2;
      m.position.set(0, -(y + h / 2) * S, -(x + w / 2) * S);
      par.add(m);
    });
  };
  part(g.m.body, root);
  const mg = new THREE.Group();
  root.add(mg);
  part(g.m.mag, mg, 1);
  GS.parts.mag = mg;
  const mv = new THREE.Group();
  root.add(mv);
  part(g.m.mov, mv);
  GS.parts.mov = mv;
  if (Array.isArray(g.m.cyl)) {
    const cy = new THREE.Group();
    root.add(cy);
    part(g.m.cyl, cy);
    GS.parts.cyl = cy;
  }
  const tip = g.m.tip || [Rr, 0],
    mz = new THREE.Vector3(0, -tip[1] * S, -tip[0] * S);
  GS.parts.mz = mz;
  {
    const V = (x, y) => new THREE.Vector3(0, -y * S, -x * S),
      fo = g.m.fore || [tip[0] * 0.55, tip[1] + 2],
      wl = g.m.well || [4, 0];
    const F = V(fo[0], fo[1] + 1.5);
    let MB = V(wl[0], wl[1]);
    if (g.m.mag.length) {
      let my = -1e9,
        sx = 0;
      g.m.mag.forEach((r) => {
        my = Math.max(my, r[1] + r[3]);
        sx += r[0] + r[2] / 2;
      });
      MB = V(sx / g.m.mag.length, my + 0.5);
    }
    let M = V(wl[0], wl[1] - 4);
    if (g.m.mov.length) {
      let cx = 0,
        cy = 0;
      g.m.mov.forEach((r) => {
        cx += r[0] + r[2] / 2;
        cy += r[1] + r[3] / 2;
      });
      M = V(cx / g.m.mov.length, cy / g.m.mov.length);
    }
    GS.pts = { F, W: V(wl[0], wl[1] + 1), MB, M, G: V(-1, 3) };
  }
  const fl = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flashTex(),
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  );
  fl.position.copy(mz).z -= 0.04;
  fl.scale.set(0.22, 0.22, 0.22);
  fl.visible = false;
  root.add(fl);
  GS.parts.flash = fl;
  root.traverse((o) => {
    o.renderOrder = 1000;
    if (o.material) o.material.depthTest = false;
  });
  return root;
}
const _buildHeldMX = buildHeld;
buildHeld = function (s) {
  if (!s || !GUNS[s.id]) {
    GS.model = null;
    return _buildHeldMX(s);
  }
  while (heldG.children.length) heldG.remove(heldG.children[0]);
  const m = MXsafe(() => buildGun(s.id), 'arma');
  if (m) {
    heldG.add(m);
    GS.model = m;
    GS.mdlId = s.id;
    MXsafe(gunPreload);
  }
};

/* ---------- tiro ---------- */
function tracer(a, b) {
  const g = new THREE.BufferGeometry().setFromPoints([a, b]),
    m = new THREE.Line(
      g,
      new THREE.LineBasicMaterial({
        color: 0xffe7a0,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
  m.renderOrder = 5;
  SC.add(m);
  GS.tr.push({ m, t: 0.06 });
}
function casing(red) {
  if (PART.length > 90) return;
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(red ? 0.05 : 0.025, red ? 0.05 : 0.025, red ? 0.09 : 0.05),
    new THREE.MeshBasicMaterial({ color: red ? 0xb02020 : 0xd8a830 }),
  );
  const v = new THREE.Vector3(0.18, -0.1, -0.4).applyQuaternion(CAM.quaternion).add(CAM.position);
  m.position.copy(v);
  SC.add(m);
  const r = new THREE.Vector3(1, 0.6, 0.2).applyQuaternion(CAM.quaternion);
  PART.push({ m, vx: r.x * 2.6 + P.vx, vy: 3 + Math.random(), vz: r.z * 2.6 + P.vz, t: 0.9 });
}
/* raio contra mobs que atravessa vários (fuzis de precisão) */
function mobRayX(ox, oy, oz, dx, dy, dz, max, skip) {
  let best = null,
    bt = max;
  for (const m of MOBS) {
    if (skip && skip.has(m)) continue;
    const hw = m.w / 2,
      mn = [m.x - hw, m.y, m.z - hw],
      mx = [m.x + hw, m.y + m.h, m.z + hw],
      o = [ox, oy, oz],
      d = [dx, dy, dz];
    let t0 = 0,
      t1 = bt,
      ok = true;
    for (let i = 0; i < 3 && ok; i++) {
      if (Math.abs(d[i]) < 1e-8) {
        if (o[i] < mn[i] || o[i] > mx[i]) ok = false;
      } else {
        let a = (mn[i] - o[i]) / d[i],
          b = (mx[i] - o[i]) / d[i];
        if (a > b) {
          const t = a;
          a = b;
          b = t;
        }
        t0 = Math.max(t0, a);
        t1 = Math.min(t1, b);
        if (t0 > t1) ok = false;
      }
    }
    if (ok && t0 < bt) {
      bt = t0;
      best = { m, t: t0 };
    }
  }
  return best;
}
function fireGun(s, g, ex, ey, ez, dx, dy, dz) {
  CITY.alarm = 6;
  if (!GS.inf) s.a--;
  GS.cd = g.rate;
  GS.rec = 1;
  GS.flash = 0.05;
  P.swing = 0;
  const adsk = GS.adsK,
    spr =
      g.spr *
      (g.pel > 1 ? 1 : 1 - adsk * 0.75) *
      (P.onG ? 1 : 1.8) *
      (1 + Math.min(1, Math.hypot(P.vx, P.vz) / 5) * 0.8);
  const mz = new THREE.Vector3().copy(GS.parts.mz || new THREE.Vector3(0, 0, -0.5));
  if (GS.model) GS.model.localToWorld(mz);
  const hits = new Map();
  for (let i = 0; i < g.pel; i++) {
    let ax = dx + (Math.random() - 0.5) * 2 * spr,
      ay = dy + (Math.random() - 0.5) * 2 * spr,
      az = dz + (Math.random() - 0.5) * 2 * spr;
    const l = Math.hypot(ax, ay, az);
    ax /= l;
    ay /= l;
    az /= l;
    const hit = raycast(ex, ey, ez, ax, ay, az, g.rng);
    let end = hit ? hit.t : g.rng;
    const skip = new Set();
    let n = 0,
      mh;
    while (n <= g.pierce && (mh = mobRayX(ex, ey, ez, ax, ay, az, hit ? hit.t : g.rng, skip))) {
      skip.add(mh.m);
      n++;
      const h = hits.get(mh.m) || { d: 0, x: ax, z: az };
      h.d += g.dmg * (g.pel > 1 ? Math.max(0.35, 1 - mh.t / g.rng) : 1);
      hits.set(mh.m, h);
      particles(ex + ax * mh.t, ey + ay * mh.t, ez + az * mh.t, B.NETHERRACK, 2);
      if (n > g.pierce) end = mh.t;
    }
    if (!n || n <= g.pierce) {
      if (hit) {
        const px = ex + ax * hit.t,
          py = ey + ay * hit.t,
          pz = ez + az * hit.t;
        particles(px - ax * 0.1, py - ay * 0.1, pz - az * 0.1, hit.id, g.pel > 1 ? 1 : 3);
        const id = hit.id;
        if (id === B.GLASS || BD[id].lf || id === B.TALLGRASS || id === B.FLOWER_R || id === B.FLOWER_Y) {
          if (G.mode !== 'adventure')
            MXsafe(() => {
              SND.mine(BD[id].snd);
              breakBlock2(hit.x, hit.y, hit.z);
            }, 'quebra');
        } else if (i === 0) burst(0.03, 3000, 1, 0.12, 0, 'bandpass');
      }
    }
    if (i < 3 || Math.random() < 0.3)
      tracer(mz, new THREE.Vector3(ex + ax * end, ey + ay * end, ez + az * end));
  }
  hits.forEach((h, m) => {
    if (MOBS.includes(m) || m.isPed || m.isRem) hurtMob(m, h.d, h.x * 0.5, h.z * 0.5);
  });
  gunShotSnd(g);
  const kk = g.kick * (1 - adsk * 0.35);
  P.pitch = Math.min(1.55, P.pitch + kk * (0.75 + Math.random() * 0.5));
  P.yaw += (Math.random() - 0.5) * kk * 0.6;
  G.shake = Math.max(G.shake, g.pel > 1 ? 0.35 : g.zoom ? 0.4 : 0.12);
  if (g.k !== 'pump' && g.k !== 'bolt' && g.k !== 'rev') setTimeout(() => MXsafe(() => casing(false)), 40);
  if (g.act) {
    GS.act = g.act === 'pump' ? 0.62 : 0.9;
    GS.actT = GS.act;
    setTimeout(
      () => {
        MXsafe(() => {
          if (g.act === 'pump') {
            clack(1800, 0.5);
            clack(2600, 0.45, 0.18);
            casing(true);
          } else {
            clack(2200, 0.4);
            clack(3200, 0.35, 0.22);
            clack(1600, 0.4, 0.45);
            casing(false);
          }
        });
      },
      g.act === 'pump' ? 220 : 260,
    );
  }
}
function startReload(s, g) {
  if (GS.rel > 0 || s.a >= g.mag || GS.inf) return;
  GS.rel = GS.relT = g.rel;
  GS.relS = s;
  GS.relN = Math.max(1, g.mag - Math.max(0, s.a));
  GS.ads = 0;
  if (!gunPlay(g.rl, 0.9, 1, 0.15, g.rel)) {
    clack(1500, 0.5, 0.2);
    clack(2500, 0.45, g.rel * 0.55);
    clack(1900, 0.5, g.rel * 0.85);
  }
}
function gunTick(dt, ex, ey, ez, dx, dy, dz) {
  const s = heldItem(),
    g = s && GUNS[s.id];
  if (!g) {
    if (GS.rel > 0 && typeof zRefund === 'function') zRefund();
    if (GS.rel > 0 && GS.rlSrc)
      try {
        GS.rlSrc.stop();
      } catch (e) {}
    GS.ads = 0;
    GS.rel = 0;
    return false;
  }
  if (s.a == null) s.a = g.mag;
  if (GS.inf) s.a = Math.max(s.a, 1);
  if (GS.rel > 0 && GS.relS !== s) {
    if (typeof zRefund === 'function') zRefund();
    GS.rel = 0;
    GS.act = 0;
    try {
      GS.rlSrc && GS.rlSrc.stop();
    } catch (e) {}
  }
  GS.cd -= dt;
  if (GS.rel > 0) {
    GS.rel -= dt;
    if (GS.rel <= 0) {
      GS.rel = 0;
      s.a = GS.relFill != null ? Math.min(g.mag, GS.relFill) : g.mag;
      GS.relFill = null;
      clack(2400, 0.3);
    }
    GS.held = inp.hold;
    return true;
  }
  if (GS.wantR) {
    GS.wantR = 0;
    startReload(s, g);
  }
  if (inp.hold && GS.cd <= 0 && GS.act <= 0) {
    if (s.a <= 0) {
      if (!GS.held) {
        dryClick();
        startReload(s, g);
      }
      GS.cd = 0.3;
    } else if (g.auto || !GS.held) fireGun(s, g, ex, ey, ez, dx, dy, dz);
  }
  GS.held = inp.hold;
  return true;
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR' && G.run && !G.ui) {
    const s = heldItem();
    if (s && GUNS[s.id]) GS.wantR = 1;
  }
});

/* ---------- animação da arma e dos itens na mão ---------- */
const _updCameraMX = updCamera;
updCamera = function () {
  const s = heldItem(),
    g = s && GUNS[s.id];
  GS.adsK += ((g && GS.ads && GS.rel <= 0 ? 1 : 0) - GS.adsK) * 0.22;
  const f0 = CFG.fov;
  if (g)
    CFG.fov =
      f0 -
      (g.zoom
        ? GS.adsK * (f0 - (GS.zf || 20))
        : GS.adsK * (g.cat === 'Pistolas' || g.cat === 'Revólveres' ? 10 : 16));
  _updCameraMX();
  CFG.fov = f0;
  MXsafe(() => {
    const t = G.time,
      spd = Math.min(1, Math.hypot(P.vx, P.vz) / 4.3) * (P.onG ? 1 : 0.2),
      dy = P.yaw - GS.lastYaw,
      dp = P.pitch - GS.lastPitch;
    GS.lastYaw = P.yaw;
    GS.lastPitch = P.pitch;
    GS.lagX += (clamp(-dy * 1.6, -0.06, 0.06) - GS.lagX) * 0.15;
    GS.lagY += (clamp(dp * 1.2, -0.05, 0.05) - GS.lagY) * 0.15;
    const br = Math.sin(t * 1.6) * 0.004,
      bx = Math.cos(t * 4.6) * 0.012 * spd,
      by = Math.abs(Math.sin(t * 4.6)) * 0.016 * spd;
    if (!g || !GS.model) {
      if (ARMS.g) ARMS.g.visible = false;
      if (heldG && heldG.children.length) {
        heldG.position.x += GS.lagX * 0.6 + bx * 0.6;
        heldG.position.y += GS.lagY * 0.6 + br - by * 0.5;
        heldG.rotation.z += GS.lagX * 1.5;
      }
      return;
    }
    const ak = GS.adsK * (1 - (GS.rel > 0 ? 1 : 0)),
      pis = g.cat === 'Pistolas' || g.cat === 'Revólveres';
    let px = lerp(pis ? 0.2 : 0.19, 0, ak),
      py =
        lerp(-0.2, GS.sightY != null ? GS.sightY : pis ? -0.075 : -0.07, ak) +
        (g.zoom && GS.sightY == null ? -0.02 * ak : 0),
      pz = lerp(pis ? -0.36 : -0.32, pis ? -0.3 : -0.24, ak),
      rx = 0,
      ry = lerp(0.05, 0, ak),
      rz = 0;
    const sway = 1 - ak * 0.8;
    px += (GS.lagX + bx) * sway;
    py += (GS.lagY + br - by) * sway;
    rz += GS.lagX * 1.2 * sway;
    GS.rec = Math.max(0, GS.rec - (1 / 60) * (pis ? 9 : 7));
    const rc = GS.rec * GS.rec;
    pz += GS.spZ || 0;
    rx += GS.spR || 0;
    py += GS.spY || 0;
    rz += GS.spRz || 0;
    const Pp = GS.parts,
      K = GS.pts || {};
    if (Pp.mag) {
      Pp.mag.position.set(0, 0, 0);
      Pp.mag.visible = true;
    }
    if (Pp.mov) {
      Pp.mov.position.set(0, 0, 0);
      Pp.mov.rotation.set(0, 0, 0);
    }
    const V = (x, y, z) => new THREE.Vector3(x, y, z),
      mixV = (a, b, k) => a.clone().lerp(b, clamp(k, 0, 1)),
      ez = (k) => k * k * (3 - 2 * k),
      seg = (r, a, b) => ez(clamp((r - a) / (b - a), 0, 1));
    const F = K.F || V(0, 0, -0.2),
      W = K.W || V(0, -0.05, -0.08),
      MB = K.MB || V(0, -0.15, -0.08),
      M = K.M || V(0, 0.05, -0.05),
      BELT = V(-0.1, -0.42, 0.12);
    let LH = F.clone(),
      lhRot = 0,
      shell = false;
    /* recarga de verdade, com a mão esquerda: tira o pente, pega outro na cintura, encaixa e puxa o ferrolho */
    if (GS.rel > 0) {
      const r = 1 - GS.rel / GS.relT,
        io = Math.sin(Math.min(1, r * 1.15) * Math.PI);
      if (g.k === 'pump') {
        rz += io * 0.45;
        rx -= io * 0.12;
        py -= io * 0.04;
        const need = Math.max(1, GS.relN || g.mag),
          k = clamp((r - 0.08) / 0.8, 0, 0.999),
          n = Math.floor(k * need),
          f = (k * need) % 1;
        if (r < 0.08) LH = mixV(F, W, seg(r, 0, 0.08));
        else if (r < 0.88) {
          LH = f < 0.45 ? mixV(W, BELT, ez(f / 0.45)) : mixV(BELT, W, ez((f - 0.45) / 0.55));
          shell = f > 0.35;
          if (f > 0.92 && !GS.shT) {
            GS.shT = 1;
            clack(2100, 0.25);
          } else if (f < 0.5) GS.shT = 0;
        } else LH = mixV(W, F, seg(r, 0.88, 1));
      } else if (g.k === 'rev') {
        rz -= io * 0.55;
        py -= io * 0.04;
        const C = M.clone();
        const open = seg(r, 0.08, 0.2) * (1 - seg(r, 0.85, 0.95));
        if (Pp.mov) Pp.mov.position.x = -open * 0.05;
        if (r > 0.22 && r < 0.36) {
          rx += Math.sin(((r - 0.22) / 0.14) * Math.PI) * 0.5;
          if (!GS.ej) {
            GS.ej = 1;
            for (let i = 0; i < Math.min(6, g.mag); i++)
              setTimeout(() => MXsafe(() => casing(false)), i * 30);
          }
        } else if (r < 0.2) GS.ej = 0;
        if (r < 0.1) LH = mixV(F, C, seg(r, 0, 0.1));
        else if (r < 0.36) LH = C.clone().add(V(-open * 0.05, 0, 0));
        else if (r < 0.5) LH = mixV(C, BELT, seg(r, 0.36, 0.5));
        else if (r < 0.7) LH = mixV(BELT, C.clone().add(V(-0.06, -0.02, 0)), seg(r, 0.5, 0.7));
        else if (r < 0.9) LH = C.clone().add(V(-open * 0.05 - 0.01, 0, 0));
        else LH = mixV(C, F, seg(r, 0.9, 1));
        shell = r > 0.5 && r < 0.72;
      } else {
        const tilt = g.k === 'bolt' ? 0.35 : 0.6;
        rz += io * tilt;
        rx -= io * 0.2;
        py -= io * 0.06;
        px -= io * 0.03;
        let md = 0;
        const out = MB.clone().add(V(0, -0.2, 0.04));
        if (r < 0.12) LH = mixV(F, MB, seg(r, 0, 0.12));
        else if (r < 0.26) {
          const k = seg(r, 0.12, 0.26);
          md = k;
          LH = mixV(MB, out, k);
        } else if (r < 0.4) {
          md = 1;
          LH = mixV(out, BELT, seg(r, 0.26, 0.4));
          if (r > 0.33 && Pp.mag) Pp.mag.visible = false;
        } else if (r < 0.54) {
          md = 1;
          LH = mixV(BELT, out, seg(r, 0.4, 0.54));
          if (Pp.mag) Pp.mag.visible = r > 0.47;
        } else if (r < 0.66) {
          const k = seg(r, 0.54, 0.66);
          md = 1 - k;
          LH = mixV(out, MB, k);
          if (k > 0.95 && !GS.inT) {
            GS.inT = 1;
            clack(1700, 0.35);
          }
        } else if (r < 0.74) {
          LH = mixV(MB, M, seg(r, 0.66, 0.74));
        } else if (r < 0.86) {
          const k = Math.sin(seg(r, 0.74, 0.86) * Math.PI);
          LH = M.clone().add(V(0, g.k === 'bolt' ? 0.02 * k : 0, 0.07 * k));
          if (Pp.mov) {
            Pp.mov.position.z = 0.07 * k;
            if (g.k === 'bolt') Pp.mov.rotation.z = -k * 0.9;
          }
          if (k > 0.95 && !GS.slT) {
            GS.slT = 1;
            clack(2600, 0.35);
          }
        } else LH = mixV(M, F, seg(r, 0.86, 1));
        if (r < 0.2) GS.inT = GS.slT = 0;
        if (Pp.mag && md > 0) {
          Pp.mag.position.copy(out.clone().sub(MB).multiplyScalar(md));
        }
      }
    } else {
      GS.inT = GS.slT = 0;
    }
    if (GS.rec > 0.5 && Pp.mov && g.cat === 'Pistolas') Pp.mov.position.z = 0.03;
    /* bomba / ferrolho depois do tiro: a mão faz o movimento */
    if (GS.act > 0) {
      GS.act = Math.max(0, GS.act - 1 / 60);
      const q = 1 - GS.act / GS.actT,
        w = Math.sin(Math.min(1, q * 1.3) * Math.PI);
      if (g.k === 'pump') {
        if (Pp.mov) Pp.mov.position.z = w * 0.09;
        LH = F.clone().add(V(0, 0, w * 0.09));
      } else {
        const k = seg(q, 0, 0.25) * (1 - seg(q, 0.75, 1));
        LH = mixV(F, M, k).add(V(0, 0, w * 0.07 * k));
        if (Pp.mov) {
          Pp.mov.position.z = w * 0.07 * k;
          Pp.mov.rotation.z = -w * 0.9 * k;
        }
      }
      rz += w * 0.1;
      py -= w * 0.012;
    }
    heldG.position.set(px, py, pz);
    heldG.rotation.set(rx, ry, rz);
    /* braços e mãos do boneco segurando a arma */
    heldG.updateMatrix();
    armsPose(g, LH, K.G || V(0, -0.03, 0.015), shell);
    if (Pp.flash) {
      GS.flash -= 1 / 60;
      Pp.flash.visible = GS.flash > 0;
      if (GS.flash > 0) {
        const sc = 0.16 + Math.random() * 0.14 * (g.pel > 1 ? 1.6 : 1);
        Pp.flash.scale.set(sc, sc, sc);
        Pp.flash.material.rotation = Math.random() * 6.28;
      }
    }
    {
      const day = typeof daylight === 'function' ? daylight() : 1,
        bv = lerp(0.5, 1, day);
      gtint(bv);
      if (ARMS.mat) ARMS.mat.color.setRGB(bv, bv, bv);
    }
    const sc = $('mxScope');
    if (sc) {
      const on = g.zoom && GS.adsK > 0.85;
      if (sc.__on !== on) {
        sc.__on = on;
        sc.style.display = on ? 'block' : 'none';
      }
      if (GS.model) GS.model.visible = !on;
    }
  }, 'anim');
};

/* ---------- braços e mãos em primeira pessoa ---------- */
const ARMS = { g: null, mat: null };
function armsBuild() {
  if (ARMS.g || !CAM) return;
  const g = new THREE.Group();
  CAM.add(g);
  ARMS.g = g;
  const mat = (ARMS.mat = new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false }));
  const SK = 0xd6a47c,
    SL = 0x3d4a30,
    GL = 0x2a2a2a;
  const fore = () => {
    const o = new THREE.Group();
    const a = new THREE.Mesh(
      (() => {
        const q = gbox(0.085, 0.08, 1, SL);
        q.translate(0, 0, 0.5);
        return q;
      })(),
      mat,
    );
    a.renderOrder = 998;
    o.add(a);
    const c = new THREE.Mesh(
      (() => {
        const q = gbox(0.075, 0.07, 0.06, SK);
        q.translate(0, 0, 0.97);
        return q;
      })(),
      mat,
    );
    c.renderOrder = 998;
    o.add(c);
    g.add(o);
    return o;
  };
  const hand = (left) => {
    const h = new THREE.Group();
    const add = (w, hh, d, c, x, y, z) => {
      const m = new THREE.Mesh(gbox(w, hh, d, c), mat);
      m.position.set(x, y, z);
      m.renderOrder = 1001;
      h.add(m);
      return m;
    };
    add(0.075, 0.045, 0.085, GL, 0, 0, 0);
    add(0.075, 0.03, 0.05, GL, 0, left ? 0.03 : -0.03, -0.06);
    add(0.03, 0.03, 0.05, SK, left ? 0.045 : -0.045, 0.012, -0.03);
    add(0.074, 0.02, 0.03, SK, 0, left ? 0.045 : -0.045, -0.085);
    g.add(h);
    return h;
  };
  ARMS.lf = fore();
  ARMS.rf = fore();
  ARMS.lh = hand(true);
  ARMS.rh = hand(false);
  const sh = new THREE.Mesh(gbox(0.026, 0.026, 0.065, 0xb51d1d), mat);
  sh.renderOrder = 1002;
  sh.position.set(0, 0.035, -0.04);
  ARMS.lh.add(sh);
  ARMS.shell = sh;
}
const _A0 = new THREE.Vector3(0, 0, 1);
function armsPose(g, LHg, RHg, shell) {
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
  const arm = (o, anc, hp) => {
    const d = hp.clone().sub(anc),
      L = d.length();
    o.position.copy(anc);
    o.quaternion.setFromUnitVectors(_A0, d.normalize());
    o.scale.set(1, 1, L);
  };
  arm(ARMS.lf, new THREE.Vector3(-0.3, -0.55, 0.12), lh.clone().add(new THREE.Vector3(0, -0.02, 0.03)));
  arm(ARMS.rf, new THREE.Vector3(0.33, -0.52, 0.16), rh.clone().add(new THREE.Vector3(0, -0.02, 0.03)));
}

/* ---------- botões de toque, mira, HUD de munição ---------- */
function mxUI() {
  if ($('mxAmmo')) return;
  const st = document.createElement('style');
  st.textContent = `
#mxAmmo{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(120px,calc(104px + env(safe-area-inset-bottom)));z-index:11;font:bold 20px monospace;color:#fff;text-shadow:2px 2px 0 #000;display:none;pointer-events:none;text-align:right}
#mxAmmo small{display:block;font-size:12px;opacity:.85}
#bRel{right:max(160px,calc(148px + env(safe-area-inset-right)));bottom:max(110px,calc(94px + env(safe-area-inset-bottom)));display:none}
#mxScope{position:fixed;inset:0;z-index:9;pointer-events:none;display:none;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0,rgba(0,0,0,0) 33vmin,rgba(0,0,0,.92) 33.4vmin,#000 40vmin)}
#mxScope:before,#mxScope:after{content:'';position:absolute;left:50%;top:50%;background:#000;transform:translate(-50%,-50%)}
#mxScope:before{width:66vmin;height:2px}#mxScope:after{width:2px;height:66vmin}
#mxLens{position:fixed;inset:0;z-index:2;pointer-events:none}
#tGn .gcat{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}#tGn .glist{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;max-height:38vh;overflow:auto;margin:6px 0}
#tGn .glist .btn{font-size:12px;padding:6px 4px;text-align:left}#tGn img{width:28px;height:28px;image-rendering:pixelated;vertical-align:middle;margin-right:4px}`;
  document.head.appendChild(st);
  const a = document.createElement('div');
  a.id = 'mxAmmo';
  document.body.appendChild(a);
  const sc = document.createElement('div');
  sc.id = 'mxScope';
  document.body.appendChild(sc);
  const r = document.createElement('div');
  r.className = 'tb';
  r.id = 'bRel';
  r.textContent = '⟳';
  const tc = $('touch');
  if (tc) tc.appendChild(r);
  r.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    GS.wantR = 1;
  });
  const lc = document.createElement('canvas');
  lc.id = 'mxLens';
  document.body.appendChild(lc);
  LENS.cv = lc;
  LENS.g = lc.getContext('2d');
}
function mxHud() {
  const s = heldItem(),
    g = s && GUNS[s.id],
    a = $('mxAmmo');
  if (!a) return;
  const key = g ? s.id + ':' + s.a + ':' + (GS.rel > 0 ? 1 : 0) + ':' + GS.inf : '';
  if (key !== GS.btnKey) {
    GS.btnKey = key;
    a.style.display = g ? 'block' : 'none';
    if (g)
      a.innerHTML =
        (GS.rel > 0 ? 'RECARREGANDO' : GS.inf ? '∞' : (s.a == null ? g.mag : s.a) + ' / ' + g.mag) +
        '<small>' +
        g.n +
        (coarse ? '' : ' • R recarrega') +
        '</small>';
    const r = $('bRel');
    if (r) r.style.display = g && coarse && !GS.inf ? 'flex' : 'none';
    const bb = $('bBrk'),
      bp = $('bPlc');
    if (bb) bb.textContent = g ? '🔫' : '⛏';
    if (bp) bp.textContent = g ? '🎯' : '▣';
  }
}
/* ---------- CHUVA NA TELA: gotas escorrendo na "lente" ---------- */
const LENS = { cv: null, g: null, d: [], w: 0, h: 0, acc: 0 };
function lensTick(dt) {
  const L = LENS;
  if (!L.g) return;
  const W = G.wx,
    cold = RAINU && RAINU.uSnow.value > 0.5,
    on = rainL && rainL.visible && !cold && !G.ui && G.run && !(P.y + 1.6 < SEA && 0);
  const dpr = Math.min(1.5, devicePixelRatio || 1),
    cw = Math.round(innerWidth * dpr),
    ch = Math.round(innerHeight * dpr);
  if (L.w !== cw || L.h !== ch) {
    L.w = L.cv.width = cw;
    L.h = L.cv.height = ch;
  }
  const g = L.g;
  g.clearRect(0, 0, cw, ch);
  if (!on && !L.d.length) return;
  const inten = W.storm ? 1 : clamp(W.ri, 0.15, 1),
    look = clamp(0.35 + P.pitch * 1.3, 0, 1.6);
  if (on) {
    L.acc += dt * inten * (9 + 16 * look);
    while (L.acc > 1 && L.d.length < 70) {
      L.acc--;
      const r = (3 + Math.random() * Math.random() * 15) * dpr;
      L.d.push({
        x: Math.random() * cw,
        y: Math.random() * ch * 0.95,
        r,
        vy: 0,
        life: 2 + Math.random() * 5,
        slide: r > 9 * dpr && Math.random() < 0.65,
        tr: 0,
      });
    }
  }
  for (let i = L.d.length - 1; i >= 0; i--) {
    const d = L.d[i];
    d.life -= dt * (on ? 1 : 1.8);
    if (d.slide) {
      d.vy = Math.min(d.vy + dt * d.r * 9, d.r * 40);
      d.y += d.vy * dt;
      d.x += Math.sin(d.y * 0.02 + i) * 0.3;
      d.tr += dt;
      if (d.tr > 0.07 && L.d.length < 90) {
        d.tr = 0;
        d.r *= 0.985;
        L.d.push({
          x: d.x + (Math.random() - 0.5) * 2,
          y: d.y - d.r * 0.8,
          r: d.r * 0.32,
          vy: 0,
          life: 0.6 + Math.random() * 1.4,
          slide: false,
          tr: 0,
        });
      }
    }
    if (d.life <= 0 || d.y > ch + 20) {
      L.d.splice(i, 1);
      continue;
    }
    const a = Math.min(1, d.life * 1.5),
      r = d.r,
      x = d.x,
      y = d.y;
    const gr = g.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,' + 0.28 * a + ')');
    gr.addColorStop(0.55, 'rgba(210,225,240,' + 0.1 * a + ')');
    gr.addColorStop(0.85, 'rgba(20,30,40,' + 0.22 * a + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, r * 0.92, r * (d.slide ? 1.15 : 1), 0, 0, 6.283);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,' + 0.55 * a + ')';
    g.beginPath();
    g.ellipse(x - r * 0.32, y - r * 0.38, r * 0.2, r * 0.13, -0.6, 0, 6.283);
    g.fill();
  }
  /* riscos de chuva forte passando na frente da câmera */
  if (on && inten > 0.5) {
    g.strokeStyle = 'rgba(220,230,245,' + 0.1 * inten + ')';
    g.lineWidth = 1.2 * dpr;
    g.beginPath();
    const n = Math.round(14 * inten);
    for (let i = 0; i < n; i++) {
      const x = Math.random() * cw,
        y = Math.random() * ch,
        l = (40 + Math.random() * 60) * dpr;
      g.moveTo(x, y);
      g.lineTo(x - l * 0.12, y + l);
    }
    g.stroke();
  }
}

/* ---------- FURACÃO (tornado) ---------- */
const TOR = {
  on: 0,
  g: null,
  x: 0,
  z: 0,
  y: 0,
  vx: 0,
  vz: 0,
  life: 0,
  t: 0,
  brk: 0,
  snd: null,
  timer: 70 + Math.random() * 60,
};
const TORV = `uniform float uT;varying float vY;varying float vA;varying float vR;void main(){vec3 p=position;float h=p.y/72.+.5;vY=h;vA=atan(p.z,p.x);
  float bend=sin(h*3.+uT*.6)*h*h*7.+sin(h*7.-uT*1.3)*h*1.2;p.x+=bend;p.z+=cos(h*2.6+uT*.5)*h*h*5.;
  vec4 mv=modelViewMatrix*vec4(p,1.);vR=clamp(abs(normalize((modelViewMatrix*vec4(normal,0.)).xyz).z),0.,1.);gl_Position=projectionMatrix*mv;}`;
const TORF = `uniform float uT,uA,uSp;uniform vec3 uC;varying float vY;varying float vA;varying float vR;
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 q=vec2(vA*3.+vY*9.-uT*uSp,vY*14.-uT*.8);float n=vn(q)*.55+vn(q*2.3+3.)*.3+vn(q*5.1)*.15;
  float band=.6+.4*sin(vA*5.+vY*30.-uT*uSp*2.2);
  float a=smoothstep(.25,.75,n*band+.2)*(.5+.5*(1.-vR))*smoothstep(0.,.05,vY)*(1.-smoothstep(.8,1.,vY))*uA;
  vec3 c=uC*(.55+.6*n)*(.7+.3*vY);if(a<.01)discard;gl_FragColor=vec4(c,a);}`;
function torMat(sp) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uA: { value: 0 },
      uSp: { value: sp },
      uC: { value: new THREE.Color(0.42, 0.42, 0.44) },
    },
    vertexShader: TORV,
    fragmentShader: TORF,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
function groundY(x, z) {
  x = Math.floor(x);
  z = Math.floor(z);
  for (let y = WH - 1; y > 0; y--) {
    const id = getB(x, y, z);
    if (id > 0 && !BD[id].lf && !BD[id].cross) return y + 1;
  }
  return SEA;
}
function spawnTornado(near) {
  if (TOR.on) return false;
  const a = Math.random() * 6.283,
    d = near ? 28 : 48 + Math.random() * 25;
  TOR.x = P.x + Math.cos(a) * d;
  TOR.z = P.z + Math.sin(a) * d;
  TOR.y = groundY(TOR.x, TOR.z);
  const toP = Math.atan2(P.z - TOR.z, P.x - TOR.x) + (Math.random() - 0.5) * 0.9,
    sp = 3.2 + Math.random() * 1.8;
  TOR.vx = Math.cos(toP) * sp;
  TOR.vz = Math.sin(toP) * sp;
  TOR.life = 70 + Math.random() * 30;
  TOR.t = 0;
  TOR.on = 1;
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(20, 2.4, 72, 48, 28, true);
  const m1 = new THREE.Mesh(geo, torMat(3.4));
  m1.position.y = 36;
  const m2 = new THREE.Mesh(new THREE.CylinderGeometry(14, 1.6, 72, 40, 24, true), torMat(-4.6));
  m2.position.y = 36;
  g.add(m1, m2);
  /* destroços girando */ const N = 260,
    pg = new THREE.BufferGeometry(),
    pp = new Float32Array(N * 3);
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  TOR.deb = [];
  for (let i = 0; i < N; i++)
    TOR.deb.push({ a: Math.random() * 6.28, h: Math.random() * 40, s: 1 + Math.random() });
  const pts = new THREE.Points(
    pg,
    new THREE.PointsMaterial({
      color: 0x4a3a2a,
      size: 0.35,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  pts.frustumCulled = false;
  g.add(pts);
  TOR.pts = pts;
  /* poeira na base */ const M = 180,
    dg = new THREE.BufferGeometry(),
    dp = new Float32Array(M * 3);
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  TOR.dust = [];
  for (let i = 0; i < M; i++)
    TOR.dust.push({ a: Math.random() * 6.28, r: 2 + Math.random() * 9, h: Math.random() * 4 });
  const ds = new THREE.Points(
    dg,
    new THREE.PointsMaterial({
      color: 0x8a7a66,
      size: 1.6,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  ds.frustumCulled = false;
  g.add(ds);
  TOR.ds = ds;
  g.position.set(TOR.x, TOR.y - 1, TOR.z);
  SC.add(g);
  TOR.g = g;
  TOR.mats = [m1.material, m2.material];
  torSound(true);
  toast('🌪 Um furacão está chegando!');
  return true;
}
function endTornado() {
  if (!TOR.g) return;
  SC.remove(TOR.g);
  TOR.g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  TOR.g = null;
  TOR.on = 0;
  torSound(false);
}
function torSound(on) {
  if (!AC) return;
  if (on && !TOR.snd) {
    const len = AC.sampleRate * 3,
      b = AC.createBuffer(1, len, AC.sampleRate),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < len; i++) {
      l = (l + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      d[i] = l * 3 + (Math.random() * 2 - 1) * 0.15;
    }
    const s = AC.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    const bp = AC.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 620;
    bp.Q.value = 3;
    const g = AC.createGain(),
      g2 = AC.createGain();
    g.gain.value = 0;
    g2.gain.value = 0.25;
    const pan = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain();
    s.connect(lp).connect(g);
    s.connect(bp).connect(g2).connect(g);
    g.connect(pan);
    pan.connect(AMBG || SFXG);
    s.start();
    TOR.snd = { s, g, bp, pan };
  } else if (!on && TOR.snd) {
    const S = TOR.snd;
    TOR.snd = null;
    try {
      S.g.gain.setTargetAtTime(0, AC.currentTime, 0.6);
      setTimeout(() => {
        try {
          S.s.stop();
        } catch (e) {}
      }, 2500);
    } catch (e) {}
  }
}
function torTick(dt) {
  if (!TOR.on) {
    if (G.wx.storm && !G.dim && G.run && !G.paused) {
      TOR.timer -= dt;
      if (TOR.timer <= 0) {
        TOR.timer = 90 + Math.random() * 90;
        if (Math.random() < 0.45) spawnTornado(false);
      }
    }
    return;
  }
  TOR.t += dt;
  TOR.life -= dt;
  const fadeIn = Math.min(1, TOR.t / 6),
    fadeOut = Math.min(1, Math.max(0, TOR.life) / 6),
    A = fadeIn * fadeOut;
  /* caminha mudando de rumo aos poucos */ const ang =
      Math.atan2(TOR.vz, TOR.vx) + Math.sin(TOR.t * 0.23) * 0.012,
    sp = Math.hypot(TOR.vx, TOR.vz);
  TOR.vx = Math.cos(ang) * sp;
  TOR.vz = Math.sin(ang) * sp;
  TOR.x += TOR.vx * dt;
  TOR.z += TOR.vz * dt;
  const gy = groundY(TOR.x, TOR.z);
  TOR.y += (gy - TOR.y) * Math.min(1, dt * 2);
  TOR.g.position.set(TOR.x, TOR.y - 1, TOR.z);
  const day = typeof daylight === 'function' ? daylight() : 0.6,
    col = 0.25 + 0.35 * day + G.wx.flash * 0.6;
  TOR.mats.forEach((m) => {
    m.uniforms.uT.value = TOR.t;
    m.uniforms.uA.value = A * 0.92;
    m.uniforms.uC.value.setRGB(col, col, col * 1.03);
  });
  const pp = TOR.pts.geometry.attributes.position.array;
  TOR.deb.forEach((d, i) => {
    d.h += dt * (4 + d.s * 3);
    if (d.h > 48) d.h = 0;
    const r = 2.2 + d.h * 0.32 * d.s * 0.6;
    d.a += dt * (9 / Math.max(1.5, r)) * 6;
    const k = d.h / 72 + 0.5;
    pp[i * 3] = Math.cos(d.a) * r + Math.sin(k * 3 + TOR.t * 0.6) * (d.h / 72) * (d.h / 72) * 7;
    pp[i * 3 + 1] = d.h;
    pp[i * 3 + 2] = Math.sin(d.a) * r;
  });
  TOR.pts.geometry.attributes.position.needsUpdate = true;
  TOR.pts.material.opacity = 0.9 * A;
  const dp = TOR.ds.geometry.attributes.position.array;
  TOR.dust.forEach((d, i) => {
    d.a += dt * 2.2;
    d.h += dt * 1.5;
    if (d.h > 5) {
      d.h = 0;
      d.r = 2 + Math.random() * 9;
    }
    dp[i * 3] = Math.cos(d.a) * d.r;
    dp[i * 3 + 1] = d.h;
    dp[i * 3 + 2] = Math.sin(d.a) * d.r;
  });
  TOR.ds.geometry.attributes.position.needsUpdate = true;
  TOR.ds.material.opacity = 0.45 * A;
  /* som do vento: mais alto perto, vem do lado certo */ const dx = TOR.x - P.x,
    dz = TOR.z - P.z,
    dist = Math.hypot(dx, dz);
  if (TOR.snd) {
    const v = A * Math.min(1.1, 14 / (8 + dist)) * 0.9;
    TOR.snd.g.gain.setTargetAtTime(v, AC.currentTime, 0.2);
    TOR.snd.bp.frequency.setTargetAtTime(500 + Math.sin(TOR.t * 0.7) * 180, AC.currentTime, 0.3);
    if (TOR.snd.pan.pan) {
      const rel = Math.atan2(dx, -dz) + P.yaw;
      TOR.snd.pan.pan.setTargetAtTime(clamp(Math.sin(rel) * -0.8, -1, 1), AC.currentTime, 0.2);
    }
  } else torSound(true);
  /* puxa o jogador e os mobs */
  const pull = (o, isP) => {
    const ex = TOR.x - o.x,
      ez = TOR.z - o.z,
      d = Math.hypot(ex, ez);
    if (d > 18 || d < 0.01) return;
    const k = (1 - d / 18) * A,
      nx = ex / d,
      nz = ez / d;
    o.vx += (nx * 7 + -nz * 11) * k * dt;
    o.vz += (nz * 7 + nx * 11) * k * dt;
    if (d < 7 && o.y < TOR.y + 28) o.vy = Math.max(o.vy, (isP ? 6 : 5) + 10 * k);
    if (isP && d < 10) G.shake = Math.max(G.shake, 0.25 * k);
  };
  if (G.mode !== 'spectator' && !P.dead) pull(P, true);
  MOBS.forEach((m) => pull(m, false));
  /* arranca folhas, plantas e vidro do caminho */
  TOR.brk -= dt;
  if (TOR.brk <= 0 && A > 0.5) {
    TOR.brk = 0.12;
    for (let k = 0; k < 3; k++) {
      const a = Math.random() * 6.28,
        r = Math.random() * 5.5,
        bx = Math.floor(TOR.x + Math.cos(a) * r),
        bz = Math.floor(TOR.z + Math.sin(a) * r);
      for (let y = Math.min(WH - 1, Math.floor(TOR.y) + 12); y > Math.floor(TOR.y) - 3; y--) {
        const id = getB(bx, y, bz);
        if (
          (id > 0 && BD[id].lf) ||
          id === B.TALLGRASS ||
          id === B.FLOWER_R ||
          id === B.FLOWER_Y ||
          id === B.GLASS ||
          id === B.SNOW
        ) {
          MXsafe(() => {
            particles(bx + 0.5, y + 0.5, bz + 0.5, id, 2);
            breakBlock2(bx, y, bz);
          }, 'tor');
          break;
        }
      }
    }
  }
  if (TOR.life <= 0 || dist > 160) endTornado();
}

/* ---------- ganchos ---------- */
const _updWorldTimeMX = updWorldTime;
updWorldTime = function (dt) {
  _updWorldTimeMX(dt);
  MXsafe(() => torTick(dt), 'furacão');
  for (let i = GS.tr.length - 1; i >= 0; i--) {
    const t = GS.tr[i];
    t.t -= dt;
    t.m.material.opacity = Math.max(0, t.t / 0.06) * 0.85;
    if (t.t <= 0) {
      SC.remove(t.m);
      t.m.geometry.dispose();
      t.m.material.dispose();
      GS.tr.splice(i, 1);
    }
  }
};
let mxLast = performance.now();
(function mxLoop() {
  requestAnimationFrame(mxLoop);
  const n = performance.now(),
    dt = Math.min(0.05, (n - mxLast) / 1000);
  mxLast = n;
  MXsafe(() => {
    mxUI();
    mxHud();
    lensTick(dt);
  }, 'ui');
})();
document.addEventListener('pointerdown', () => MXsafe(gunPreload), { once: false, passive: true });
/* Mod Menu: aba Armas + botão de furacão; inventário: pegar armas */
/* Mod Menu: aba Armas (todas do Zombie Defense) + bala infinita + furacão; inventário: pegar kit */
function mxMod() {
  const sm = $('sMod');
  if (!sm || $('tGn')) return;
  const row = sm.querySelector('[data-tab="tSd"]');
  if (row) {
    const b = document.createElement('button');
    b.className = 'btn mini';
    b.dataset.tab = 'tGn';
    b.textContent = '🔫 Armas';
    row.after(b);
  }
  const tab = document.createElement('div');
  tab.className = 'tab';
  tab.id = 'tGn';
  const cats = Object.keys(GCAT);
  tab.innerHTML = `<label class="f">♾ Bala infinita (sem recarregar) <input type="checkbox" id="mInf" ${GS.inf ? 'checked' : ''}></label><div class="gcat">${cats.map((c, i) => `<button class="btn mini ${i ? '' : 'sel'}" data-gc="${c}">${c} (${GCAT[c].length})</button>`).join('')}</div><div class="glist" id="mxGL"></div><div class="grid2"><button class="btn" data-kit="1">🎒 Kit (1 de cada tipo)</button></div><div style="font-size:12px;opacity:.85;margin-top:4px">${ZW.length} armas do Zombie Defense • ⛏/clique: atirar • ▣/botão direito: mirar • ⟳ ou R: recarregar</div>`;
  const tabs = sm.querySelectorAll('.tab'),
    last = tabs[tabs.length - 1];
  if (last) last.after(tab);
  else sm.querySelector('.pn').appendChild(tab);
  sm.querySelectorAll('[data-tab]').forEach(
    (b) =>
      (b.onclick = () => {
        sm.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('sel', x === b));
        sm.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.id === b.dataset.tab));
        SND.click();
      }),
  );
  const list = (c) => {
    tab.querySelectorAll('[data-gc]').forEach((b) => b.classList.toggle('sel', b.dataset.gc === c));
    $('mxGL').innerHTML = GCAT[c]
      .map(
        (id) =>
          `<button class="btn" data-gun="${id}"><img src="${icon(id)}">${GUNS[id] ? GUNS[id].n : IT[id].name}</button>`,
      )
      .join('');
  };
  list(cats[0]);
  tab.querySelectorAll('[data-gc]').forEach(
    (b) =>
      (b.onclick = () => {
        list(b.dataset.gc);
        SND.click();
      }),
  );
  $('mxGL').addEventListener('click', (e) => {
    const b = e.target.closest('[data-gun]');
    if (!b) return;
    const id = +b.dataset.gun;
    SND.click();
    modMsg(
      give(id, 1, 0) === 0 ? (GUNS[id] ? GUNS[id].n : IT[id].name) + ' no inventário' : 'Inventário cheio',
    );
    hudKey = '';
  });
  tab.querySelector('[data-kit]').onclick = () => {
    let n = 0;
    cats.forEach((c) => {
      const id = GCAT[c][0];
      if (!P.inv.some((s) => s && s.id === id) && give(id, 1, 0) === 0) n++;
    });
    hudKey = '';
    SND.click();
    modMsg(n ? n + ' armas no inventário' : 'Nada novo (ou inventário cheio)');
  };
  $('mInf').onchange = () => {
    GS.inf = $('mInf').checked;
    try {
      localStorage.setItem('mx_inf', GS.inf ? '1' : '0');
    } catch (e) {}
    if (GS.inf) GS.rel = 0;
    GS.btnKey = '';
    modMsg(GS.inf ? '♾ Bala infinita ligada' : 'Bala infinita desligada');
  };
  const bb = $('bBoltFar');
  if (bb) {
    const t = document.createElement('button');
    t.className = 'btn';
    t.textContent = '🌪 Furacão';
    t.onclick = () => {
      audioInit();
      if (TOR.on) {
        endTornado();
        modMsg('Furacão removido');
      } else {
        spawnTornado(true);
        modMsg('🌪 Furacão a caminho!');
      }
    };
    bb.parentNode.appendChild(t);
  }
}
setTimeout(() => MXsafe(mxMod, 'mod'), 0);
const _renderUIMX = renderUI;
renderUI = function () {
  _renderUIMX();
  MXsafe(() => {
    const box = $('uiBox'),
      bars = box.querySelectorAll(':scope > .rw'),
      bar = bars[bars.length - 1];
    if (!bar) return;
    const b = document.createElement('button');
    b.className = 'btn mini';
    b.textContent = '🔫 Kit de armas';
    b.onclick = () => {
      let n = 0;
      Object.keys(GCAT).forEach((c) => {
        const id = GCAT[c][0];
        if (!P.inv.some((s) => s && s.id === id) && give(id, 1, 0) === 0) n++;
      });
      SND.click();
      toast(
        n
          ? '🔫 ' + n + ' armas no inventário (mais no Mod Menu → Armas)'
          : 'Você já tem o kit • mais armas no Mod Menu → Armas',
      );
      renderUI();
    };
    bar.append(b);
  }, 'inv');
};
