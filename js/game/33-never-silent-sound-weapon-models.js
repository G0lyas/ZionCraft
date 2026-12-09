'use strict';
/* ================= MINE LUIZ 23: som que nunca some • celular fraco • armas com modelo real • mirar enquanto atira
   • voz de zumbi com gravação real tratada (e seus próprios áudios) • mapa zumbi gigante com mais cidades e vilas ================= */

/* ---------- 1) SOM QUE NUNCA SOME ----------
   o limite de vozes contava sons "presos" por até 4 s quando o jogo travava (o aviso de fim chegava atrasado).
   Agora cada som é contado pelo relógio do próprio áudio: acabou o tempo dele, libera na hora. Se lotar, o som mais velho é cortado
   para o novo tocar (nunca fica mudo) e o áudio é religado sozinho se o celular suspender. */
const ALEVE = {
  ap: false,
  on: false,
  why: '',
  lag: 0,
  ck: { w: 0, a: 0 },
  kick: 0,
  kicks: 0,
  irL: null,
  irS: null,
};
const AREG = new Set();
let AREGt = 0,
  AREGok = 0;
(function () {
  try {
    const SP = (window.AudioScheduledSourceNode || {}).prototype;
    if (!SP || SP.__fx16) return;
    SP.__fx16 = 1;
    const st = SP.start,
      sp = SP.stop;
    SP.start = function (when, off, dur) {
      try {
        if (AC && this.context === AC) {
          AREGok = 1;
          const t0 = Math.max(AC.currentTime, +when || 0);
          this.__t0 = t0;
          let e = Infinity;
          if (this.buffer && !this.loop) {
            const pr = Math.max(0.3, (this.playbackRate && this.playbackRate.value) || 1);
            e = t0 + (dur != null ? +dur : Math.max(0, this.buffer.duration - (+off || 0))) / pr;
          }
          if (this.__end == null || this.__end > e) this.__end = e;
          AREG.add(this);
          const me = this;
          this.addEventListener('ended', () => AREG.delete(me));
        }
      } catch (e) {}
      return st.apply(this, arguments);
    };
    SP.stop = function (when) {
      try {
        if (AC && this.context === AC) {
          const w = Math.max(AC.currentTime, +when || 0) + 0.05;
          this.__end = this.__end == null ? w : Math.min(this.__end, w);
        }
      } catch (e) {}
      try {
        return sp.apply(this, arguments);
      } catch (e) {}
    };
  } catch (e) {}
})();
function aActive() {
  if (!AC) return 0;
  const t = AC.currentTime;
  let n = 0;
  for (const s of AREG) {
    if (t > s.__end + 0.15) {
      AREG.delete(s);
      continue;
    }
    if (s.loop && s.__end === Infinity) continue;
    n++;
  }
  return n;
}
(function () {
  try {
    const od = Object.getOwnPropertyDescriptor(VB, 'n'),
      og = od && od.get;
    VB.max = 72;
    Object.defineProperty(VB, 'n', {
      configurable: true,
      get() {
        if (!AREGok) {
          /* navegador antigo: usa a conta velha, mas sem prender som por 4 s */ const t = performance.now();
          for (const e of VB.L) if (e.t > t + 1500) e.t = t + 1500;
          VB.L = VB.L.filter((e) => !e.d && e.t > t);
          return og ? og.call(VB) : VB.L.length;
        }
        const n = aActive(),
          MX = ALEVE.on ? 26 : 72;
        VB.max = MX;
        if (n > MX) {
          /* lotou: corta a voz mais antiga (nunca o fundo contínuo) para o som novo tocar */ let old = null;
          for (const s of AREG) {
            if (s.loop) continue;
            if (!old || s.__t0 < old.__t0) old = s;
          }
          if (old) {
            try {
              old.stop();
            } catch (e) {}
            AREG.delete(old);
          }
          return VB.max - 1;
        }
        return n;
      },
    });
  } catch (e) {}
})();
function aWake() {
  if (!AC) return;
  if (AC.state !== 'running' && AC.state !== 'closed') {
    try {
      AC.resume();
    } catch (e) {}
  }
}
setInterval(() => {
  if (!document.hidden) aWake();
}, 700);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) setTimeout(aWake, 60);
});
addEventListener('focus', aWake);
addEventListener('pageshow', aWake);
['touchend', 'pointerup', 'keydown'].forEach((e) =>
  addEventListener(e, aWake, { passive: true, capture: true }),
);

/* ---------- 2) CELULAR FRACO: abre sempre (vídeo com plano B) e começa com distância de visão menor (o resto o próprio jogo ajusta pelo FPS) ---------- */
(function () {
  try {
    const dm = navigator.deviceMemory,
      hc = navigator.hardwareConcurrency;
    const weak = (dm && dm <= 3) || (hc && hc <= 4);
    if (weak && !CFG.__w16) {
      CFG.__w16 = 1;
      CFG.__weak16 = 1;
      if (CFG.rd > 3) CFG.rd = 3;
      saveCfg();
    }
  } catch (e) {}
})();

/* ---------- 3) ARMAS COM MODELO REAL (AK-47, Kar98k, AWM, M4, MP5, escopeta pump, Glock, revólver, M249...) ---------- */
function rgArch(g) {
  if (!g || g.sp) return null;
  const z = g.z || '',
    n = (g.n || '').toLowerCase();
  if (z === 'ak47' || /\bak[- ]?4|kalash|akm/.test(n)) return 'ak';
  if (z === 'kar98' || /kar|mauser/.test(n)) return 'kar';
  if (z === 'awm' || /\bawm|\bawp/.test(n)) return 'awp';
  if (g.cat === 'Precisão') return g.k === 'bolt' ? 'bolt' : 'dmr';
  if (g.cat === 'Fuzis') return /heavy|fal|g3|scar|batalha/.test(z + n) ? 'fal' : 'm4';
  if (g.cat === 'Submetralhadoras') return 'smg';
  if (g.cat === 'Escopetas') return 'shot';
  if (g.cat === 'Pistolas') return 'pistol';
  if (g.cat === 'Revólveres') return 'rev';
  if (g.cat === 'Metralhadoras') return z === 'minigun' ? null : 'lmg';
  return null;
}
const _bg16 = buildGun;
buildGun = function (id) {
  const g = GUNS[id],
    a = rgArch(g);
  if (!a || CFG.realGuns === false) return _bg16(id);
  const r = MXsafe(() => rgBuild(id, a), 'arma real');
  return r || _bg16(id);
};
function rgBuild(id, A) {
  const g = GUNS[id],
    root = new THREE.Group(),
    hs = ((id * 2654435761) >>> 0) / 4294967296;
  GS.parts = {};
  const K = A === 'pistol' ? 1.02 : A === 'rev' ? 0.96 : A === 'smg' ? 0.64 : 0.56;
  const C = {
    bl: '#2a2c31',
    bl2: '#34373d',
    dk: '#232428',
    st: '#7a7f87',
    po: '#1f2023',
    wd: ['#6e3f1f', '#7a4a26', '#5c341c'][Math.floor(hs * 3)],
    bk: '#5a2a18',
    od: '#4a5236',
    tan: '#8a7a5a',
    br: '#c9a24a',
    rb: '#141414',
  };
  const B = (w, h, d, col, x, y, z, par, rx, ry, rz) => {
    const m = new THREE.Mesh(gshade(w * K, h * K, d * K), gmat(col));
    m.position.set(x * K, y * K, z * K);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    (par || root).add(m);
    return m;
  };
  const Z = (r, len, col, x, y, z, par, seg, r2) => {
    const m = new THREE.Mesh(
      shadeG(new THREE.CylinderGeometry((r2 || r) * K, r * K, len * K, seg || 14), 0xffffff),
      gmat(col),
    );
    m.rotation.x = Math.PI / 2;
    m.position.set(x * K, y * K, z * K);
    (par || root).add(m);
    return m;
  };
  const S = (r, col, x, y, z, par) => {
    const m = new THREE.Mesh(shadeG(new THREE.SphereGeometry(r * K, 10, 8), 0xffffff), gmat(col));
    m.position.set(x * K, y * K, z * K);
    (par || root).add(m);
    return m;
  };
  const V = (x, y, z) => new THREE.Vector3(x * K, y * K, z * K);
  const mag = new THREE.Group(),
    mov = new THREE.Group();
  root.add(mag);
  root.add(mov);
  let mz = V(0, 0, -0.6),
    pts = null,
    sight = 0.05,
    holo = 0;
  const curvedMag = (n, w, h, d, col, y0, z0, da, par) => {
    let y = y0,
      z = z0,
      a = 0;
    for (let i = 0; i < n; i++) {
      B(w, h, d, col, 0, y, z, par, a);
      y -= h * 0.92 * Math.cos(a);
      z -= h * 0.92 * Math.sin(a);
      a += da;
    }
    return [y, z];
  };
  const scope = (cy, z0, z1, col) => {
    const L = z0 - z1,
      mid = (z0 + z1) / 2;
    Z(0.017, L, col, 0, cy, mid);
    Z(0.026, 0.07, col, 0, cy, z1 - 0.03, null, 16, 0.017);
    Z(0.022, 0.05, col, 0, cy, z0 + 0.025, null, 16, 0.017);
    B(0.02, 0.03, 0.022, col, 0, cy + 0.027, mid);
    B(0.026, 0.02, 0.02, col, 0.025, cy, mid);
    for (const z of [mid - 0.06, mid + 0.06]) {
      B(0.03, 0.035, 0.02, C.bl, 0, cy - 0.024, z);
    }
    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.023 * K, 16),
      new THREE.MeshBasicMaterial({ color: 0x2a5a6a, transparent: true, opacity: 0.6, depthWrite: false }),
    );
    lens.position.set(0, cy * K, (z1 - 0.066) * K);
    lens.rotation.y = Math.PI;
    root.add(lens);
  };
  const redDot = (y, z, small, par) => {
    const w = small ? 0.03 : 0.04,
      h = small ? 0.026 : 0.034;
    B(w, 0.008, 0.04, C.dk, 0, y, z, par);
    B(0.005, h, 0.034, C.dk, -w / 2, y + h / 2, z, par);
    B(0.005, h, 0.034, C.dk, w / 2, y + h / 2, z, par);
    B(w + 0.005, 0.005, 0.036, C.dk, 0, y + h, z, par);
    const gl = new THREE.Mesh(
      new THREE.PlaneGeometry(w * K, h * K),
      new THREE.MeshBasicMaterial({ color: 0x6fb6c8, transparent: true, opacity: 0.16, depthWrite: false }),
    );
    gl.position.set(0, (y + h / 2) * K, (z - 0.016) * K);
    (par || root).add(gl);
    return y + h / 2;
  };
  if (A === 'ak' || A === 'fal') {
    const W = A === 'fal' ? C.dk : C.wd,
      metal = A === 'fal' ? C.dk : C.bl;
    B(0.048, 0.055, 0.3, metal, 0, 0.005, -0.07);
    B(0.044, 0.018, 0.27, C.bl2, 0, 0.04, -0.075);
    for (let i = 0; i < 4; i++) B(0.046, 0.004, 0.004, C.bl, 0, 0.05, -0.18 + i * 0.06);
    B(0.046, 0.014, 0.03, metal, 0, 0.043, -0.205);
    B(0.012, 0.01, 0.05, metal, 0, 0.052, -0.2);
    B(0.036, 0.026, 0.19, W, 0, 0.032, -0.32);
    Z(0.0095, 0.38, C.bl, 0, 0.006, -0.4);
    B(0.05, 0.045, 0.21, W, 0, -0.008, -0.31);
    B(0.054, 0.05, 0.018, metal, 0, -0.004, -0.415);
    B(0.022, 0.05, 0.024, metal, 0, 0.017, -0.505);
    B(0.006, 0.03, 0.006, metal, 0, 0.052, -0.512);
    Z(0.013, 0.05, C.bl, 0, 0.006, -0.6);
    B(0.032, 0.1, 0.044, A === 'fal' ? C.po : C.bk, 0, -0.062, 0.068, null, 0.32);
    B(0.006, 0.006, 0.07, metal, 0, -0.035, 0);
    B(0.004, 0.022, 0.004, C.st, 0, -0.022, 0.0);
    B(0.042, 0.062, 0.17, W, 0, -0.008, 0.17, null, -0.08);
    B(0.043, 0.115, 0.13, W, 0, -0.038, 0.3, null, -0.1);
    B(0.045, 0.12, 0.012, metal, 0, -0.044, 0.37, null, -0.1);
    B(0.004, 0.02, 0.09, metal, 0.026, 0, -0.05);
    const mc = A === 'fal' ? C.dk : hs > 0.5 ? C.bk : C.bl;
    if (A === 'fal') B(0.026, 0.17, 0.06, mc, 0, -0.11, -0.05, mag, 0.12);
    else curvedMag(7, 0.026, 0.034, 0.06, mc, -0.045, -0.04, 0.075, mag);
    B(0.03, 0.012, 0.016, C.st, 0.032, 0.014, -0.12, mov);
    mz = V(0, 0.006, -0.64);
    sight = 0.054;
    pts = {
      F: V(0, -0.032, -0.31),
      W: V(0, -0.03, -0.04),
      MB: V(0, -0.21, -0.13),
      M: V(0.032, 0.014, -0.12),
      G: V(0, -0.07, 0.06),
    };
  } else if (A === 'kar') {
    const W = C.wd;
    B(0.042, 0.05, 0.62, W, 0, -0.01, -0.13);
    B(0.038, 0.072, 0.1, W, 0, -0.035, 0.1, null, 0.15);
    B(0.04, 0.125, 0.2, W, 0, -0.045, 0.29, null, -0.06);
    B(0.042, 0.13, 0.012, C.bl, 0, -0.05, 0.39, null, -0.06);
    Z(0.016, 0.2, C.bl, 0, 0.03, -0.04);
    Z(0.0085, 0.5, C.bl, 0, 0.03, -0.37);
    B(0.03, 0.015, 0.22, W, 0, 0.042, -0.27);
    B(0.046, 0.062, 0.012, C.bl, 0, 0.012, -0.36);
    B(0.046, 0.062, 0.012, C.bl, 0, 0.012, -0.43);
    B(0.018, 0.022, 0.025, C.bl, 0, 0.05, -0.6);
    B(0.004, 0.012, 0.004, C.bl, 0, 0.062, -0.6);
    B(0.03, 0.01, 0.05, C.bl, 0, 0.047, -0.13);
    B(0.026, 0.008, 0.1, C.bl, 0, -0.04, -0.03, mag);
    B(0.024, 0.014, 0.04, C.bl, 0, -0.03, 0.04);
    Z(0.011, 0.14, C.st, 0, 0.03, 0.0, mov);
    B(0.06, 0.009, 0.009, C.st, 0.034, 0.022, 0.04, mov, 0, 0, -0.55);
    S(0.012, C.st, 0.062, 0.006, 0.04, mov);
    if (g.zoom) {
      scope(0.092, 0.08, -0.18, C.dk);
      sight = 0.092;
    } else sight = 0.064;
    mz = V(0, 0.03, -0.63);
    pts = {
      F: V(0, -0.025, -0.3),
      W: V(0, -0.045, -0.06),
      MB: V(0, -0.07, -0.06),
      M: V(0.062, 0.006, 0.04),
      G: V(0, -0.06, 0.1),
    };
  } else if (A === 'awp' || A === 'bolt' || A === 'dmr') {
    const ch = A === 'awp' ? (hs > 0.5 ? C.od : '#3d4a3a') : A === 'bolt' ? C.wd : C.dk;
    B(0.05, 0.06, 0.36, ch, 0, -0.012, -0.12);
    B(0.045, 0.05, 0.08, ch, 0, 0, 0.17);
    B(0.045, 0.03, 0.2, ch, 0, -0.085, 0.25);
    B(0.046, 0.135, 0.05, ch, 0, -0.045, 0.35);
    B(0.04, 0.02, 0.1, ch, 0, 0.04, 0.24);
    B(0.048, 0.14, 0.014, C.rb, 0, -0.045, 0.38);
    B(0.03, 0.08, 0.035, ch, 0, -0.055, 0.1, null, 0.25);
    Z(0.017, 0.22, C.bl, 0, 0.03, -0.05);
    Z(0.011, 0.46, C.bl, 0, 0.03, -0.48);
    for (let i = 0; i < 4; i++)
      B(0.002, 0.004, 0.3, C.dk, Math.cos(i * 1.57) * 0.011, 0.03 + Math.sin(i * 1.57) * 0.011, -0.45);
    B(0.032, 0.026, 0.065, C.bl, 0, 0.03, -0.73);
    for (let i = 0; i < 3; i++) B(0.034, 0.006, 0.006, C.dk, 0, 0.03, -0.71 - i * 0.018);
    if (A === 'dmr') {
      B(0.03, 0.07, 0.06, C.dk, 0, -0.07, -0.06, mag, 0.08);
      B(0.03, 0.012, 0.016, C.st, 0.03, 0.02, -0.1, mov);
    } else {
      B(0.03, 0.06, 0.07, C.bl, 0, -0.06, -0.07, mag);
      Z(0.012, 0.12, C.st, 0, 0.03, 0.04, mov);
      B(0.05, 0.009, 0.009, C.st, 0.028, 0.026, 0.08, mov, 0, 0, -0.35);
      S(0.012, C.st, 0.052, 0.016, 0.08, mov);
    }
    Z(0.004, 0.18, C.bl, -0.012, -0.012, -0.37);
    Z(0.004, 0.18, C.bl, 0.012, -0.012, -0.37);
    if (g.zoom || A === 'awp') {
      scope(0.09, 0.13, -0.21, C.dk);
      sight = 0.09;
    } else {
      B(0.018, 0.024, 0.02, C.bl, 0, 0.052, -0.68);
      B(0.004, 0.012, 0.004, C.bl, 0, 0.068, -0.68);
      B(0.03, 0.014, 0.03, C.bl, 0, 0.05, 0.02);
      B(0.004, 0.012, 0.004, C.bl, -0.008, 0.062, 0.02);
      B(0.004, 0.012, 0.004, C.bl, 0.008, 0.062, 0.02);
      sight = 0.064;
    }
    mz = V(0, 0.03, -0.77);
    pts = {
      F: V(0, -0.04, -0.28),
      W: V(0, -0.06, -0.06),
      MB: V(0, -0.1, -0.07),
      M: V(0.052, 0.016, 0.08),
      G: V(0, -0.06, 0.1),
    };
  } else if (A === 'm4') {
    const P0 = hs > 0.66 ? C.tan : C.dk;
    B(0.04, 0.045, 0.2, P0, 0, 0.012, -0.06);
    B(0.035, 0.042, 0.14, P0, 0, -0.03, -0.02);
    B(0.026, 0.008, 0.38, C.bl, 0, 0.039, -0.17);
    for (let i = 0; i < 14; i++) B(0.028, 0.004, 0.008, C.bl, 0, 0.045, -0.34 + i * 0.026);
    B(0.048, 0.052, 0.21, C.dk, 0, 0.006, -0.27);
    for (let i = 0; i < 6; i++) B(0.05, 0.004, 0.006, C.bl, 0, 0.033, -0.35 + i * 0.03);
    Z(0.0085, 0.22, C.bl, 0, 0.008, -0.47);
    Z(0.011, 0.045, C.bl, 0, 0.008, -0.6);
    B(0.008, 0.05, 0.012, C.dk, 0, 0.036, -0.37);
    B(0.03, 0.085, 0.038, P0, 0, -0.07, 0.05, null, 0.32);
    B(0.006, 0.006, 0.06, C.dk, 0, -0.05, -0.005);
    Z(0.014, 0.17, C.dk, 0, 0.004, 0.16);
    B(0.042, 0.075, 0.12, P0, 0, -0.014, 0.22);
    B(0.044, 0.08, 0.012, C.rb, 0, -0.014, 0.285);
    B(0.004, 0.02, 0.06, C.dk, 0.022, -0.01, -0.03);
    curvedMag(3, 0.024, 0.045, 0.062, P0 === C.tan ? C.tan : C.bl2, -0.05, -0.035, 0.06, mag);
    B(0.03, 0.008, 0.015, C.dk, 0, 0.03, 0.045, mov);
    sight = redDot(0.043, -0.06);
    holo = 1;
    mz = V(0, 0.008, -0.63);
    pts = {
      F: V(0, -0.03, -0.27),
      W: V(0, -0.05, -0.04),
      MB: V(0, -0.2, -0.07),
      M: V(0, 0.03, 0.045),
      G: V(0, -0.075, 0.05),
    };
  } else if (A === 'smg') {
    Z(0.022, 0.3, C.dk, 0, 0.01, -0.06);
    B(0.04, 0.035, 0.2, C.po, 0, -0.012, -0.05);
    B(0.046, 0.046, 0.12, C.po, 0, -0.005, -0.23);
    Z(0.008, 0.06, C.bl, 0, 0.01, -0.32);
    B(0.03, 0.035, 0.008, C.dk, 0, 0.045, -0.29);
    B(0.008, 0.03, 0.008, C.dk, -0.012, 0.05, -0.29);
    B(0.008, 0.03, 0.008, C.dk, 0.012, 0.05, -0.29);
    B(0.024, 0.02, 0.02, C.dk, 0, 0.04, 0.07);
    B(0.03, 0.085, 0.04, C.po, 0, -0.07, 0.05, null, 0.3);
    curvedMag(5, 0.02, 0.034, 0.045, C.bl, -0.03, -0.1, 0.05, mag);
    B(0.012, 0.012, 0.045, C.st, 0, 0.03, -0.2, mov);
    Z(0.004, 0.16, C.st, -0.015, 0.0, 0.14);
    Z(0.004, 0.16, C.st, 0.015, 0.0, 0.14);
    B(0.05, 0.07, 0.012, C.dk, 0, -0.01, 0.22);
    sight = 0.055;
    mz = V(0, 0.01, -0.35);
    pts = {
      F: V(0, -0.03, -0.23),
      W: V(0, -0.03, -0.1),
      MB: V(0, -0.17, -0.15),
      M: V(0, 0.03, -0.2),
      G: V(0, -0.07, 0.05),
    };
  } else if (A === 'shot') {
    const W = C.wd;
    B(0.044, 0.06, 0.18, C.bl, 0, 0, -0.05);
    B(0.046, 0.008, 0.16, C.bl2, 0, 0.032, -0.05);
    Z(0.011, 0.5, C.bl, 0, 0.018, -0.37);
    Z(0.0105, 0.4, C.bl, 0, -0.013, -0.32);
    const fe = B(0.05, 0.046, 0.13, W, 0, -0.01, -0.3, mov);
    for (let i = 0; i < 6; i++) B(0.052, 0.003, 0.004, '#3a2412', 0, -0.01, -0.35 + i * 0.02, mov);
    B(0.04, 0.065, 0.15, W, 0, -0.02, 0.12, null, -0.12);
    B(0.043, 0.125, 0.15, W, 0, -0.05, 0.25, null, -0.12);
    B(0.045, 0.13, 0.022, C.rb, 0, -0.058, 0.33, null, -0.12);
    B(0.006, 0.006, 0.075, C.bl, 0, -0.038, 0.0);
    B(0.004, 0.022, 0.004, C.st, 0, -0.024, 0.0);
    B(0.006, 0.006, 0.006, '#d8d8d8', 0, 0.03, -0.61);
    sight = 0.034;
    mz = V(0, 0.018, -0.62);
    pts = {
      F: V(0, -0.035, -0.3),
      W: V(0, -0.04, -0.04),
      MB: V(0, -0.05, -0.04),
      M: V(0, -0.035, -0.3),
      G: V(0, -0.065, 0.07),
    };
  } else if (A === 'pistol') {
    const fr = hs > 0.6 ? C.tan : hs > 0.3 ? C.od : C.po;
    B(0.026, 0.03, 0.19, C.dk, 0, 0.018, -0.07, mov);
    for (let i = 0; i < 5; i++) B(0.0275, 0.022, 0.003, C.bl, 0, 0.018, 0.01 + i * 0.006, mov);
    B(0.0272, 0.01, 0.04, C.bl, 0, 0.027, -0.065, mov);
    B(0.006, 0.007, 0.006, C.dk, 0, 0.036, -0.155, mov);
    B(0.016, 0.007, 0.008, C.dk, 0, 0.036, 0.015, mov);
    B(0.024, 0.022, 0.17, fr, 0, -0.006, -0.066);
    B(0.02, 0.006, 0.05, fr, 0, -0.02, -0.12);
    Z(0.0065, 0.012, C.bl, 0, 0.018, -0.165);
    B(0.028, 0.1, 0.046, fr, 0, -0.062, 0.006, null, 0.28);
    B(0.006, 0.006, 0.045, fr, 0, -0.04, -0.04);
    B(0.004, 0.018, 0.004, C.dk, 0, -0.028, -0.025);
    B(0.02, 0.09, 0.035, C.bl, 0, -0.062, 0.004, mag, 0.28);
    B(0.027, 0.012, 0.044, fr, 0, -0.112, 0.022, mag, 0.28);
    sight = 0.042;
    mz = V(0, 0.018, -0.17);
    pts = {
      F: V(0, -0.06, 0.02),
      W: V(0, -0.11, 0.02),
      MB: V(0, -0.13, 0.03),
      M: V(0, 0.02, 0.01),
      G: V(0, -0.06, 0.01),
    };
  } else if (A === 'rev') {
    const W = C.wd;
    B(0.026, 0.042, 0.09, C.st, 0, 0, -0.02);
    Z(0.009, 0.15, C.st, 0, 0.008, -0.14);
    B(0.012, 0.01, 0.15, C.st, 0, 0.02, -0.14);
    B(0.006, 0.01, 0.008, C.st, 0, 0.028, -0.21);
    const cy = new THREE.Group();
    root.add(cy);
    Z(0.022, 0.05, C.st, 0, -0.002, -0.02, cy, 12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283;
      B(0.004, 0.004, 0.048, C.dk, Math.cos(a) * 0.021, -0.002 + Math.sin(a) * 0.021, -0.02, cy);
    }
    GS.parts.cyl = cy;
    B(0.027, 0.09, 0.042, W, 0, -0.06, 0.035, null, 0.35);
    B(0.008, 0.02, 0.012, C.st, 0, 0.03, 0.03);
    B(0.006, 0.006, 0.04, C.st, 0, -0.03, -0.01);
    sight = 0.03;
    mz = V(0, 0.008, -0.22);
    pts = {
      F: V(0, -0.06, 0.04),
      W: V(0, 0, -0.02),
      MB: V(0, -0.02, -0.02),
      M: V(0, 0.03, 0.03),
      G: V(0, -0.06, 0.03),
    };
  } else if (A === 'lmg') {
    B(0.05, 0.06, 0.26, C.dk, 0, 0, -0.06);
    B(0.048, 0.02, 0.16, C.dk, 0, 0.04, -0.05);
    Z(0.012, 0.34, C.bl, 0, 0.004, -0.37);
    Z(0.015, 0.05, C.bl, 0, 0.004, -0.56);
    B(0.012, 0.03, 0.08, C.dk, 0, 0.055, -0.22);
    B(0.05, 0.04, 0.12, C.po, 0, -0.03, -0.2);
    B(0.072, 0.085, 0.095, C.od, -0.008, -0.075, -0.06, mag);
    for (let i = 0; i < 4; i++) B(0.01, 0.012, 0.012, C.br, 0.03, -0.03 + i * 0.012, -0.06, mag);
    Z(0.004, 0.2, C.bl, -0.012, -0.015, -0.36);
    Z(0.004, 0.2, C.bl, 0.012, -0.015, -0.36);
    B(0.04, 0.08, 0.18, C.dk, 0, -0.015, 0.18);
    B(0.032, 0.085, 0.04, C.po, 0, -0.07, 0.05, null, 0.3);
    B(0.03, 0.01, 0.02, C.st, 0.03, 0.01, -0.12, mov);
    sight = 0.058;
    mz = V(0, 0.004, -0.59);
    pts = {
      F: V(0, -0.05, -0.2),
      W: V(0, -0.04, -0.06),
      MB: V(0, -0.13, -0.06),
      M: V(0.03, 0.01, -0.12),
      G: V(0, -0.07, 0.05),
    };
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
  fl.position.copy(mz);
  fl.position.z -= 0.04;
  fl.scale.setScalar(A === 'pistol' || A === 'rev' ? 0.16 : 0.24);
  fl.visible = false;
  root.add(fl);
  GS.parts.mag = mag;
  GS.parts.mov = mov;
  GS.parts.mz = mz;
  GS.parts.flash = fl;
  GS.pts = pts;
  GS.sightY = -sight * K;
  GS.holo = holo;
  root.traverse((o) => {
    o.renderOrder = 1000;
    if (o.material) o.material.depthTest = false;
  });
  return root;
}
/* ícone de inventário fica o mesmo; cada arma ganha um modelo de verdade */

/* ---------- 4) MIRAR ENQUANTO ATIRA: arraste o dedo no botão de tiro para mexer a mira e segurar o recuo ---------- */
if (CFG.fireLook == null) CFG.fireLook = true;
(function () {
  let id = null,
    lx = 0,
    ly = 0;
  const bind = () => {
    const b = $('bBrk');
    if (!b || b.__fl16) return !!b;
    b.__fl16 = 1;
    b.addEventListener('pointerdown', (e) => {
      const s = heldItem();
      if (!CFG.fireLook || !s || !GUNS[s.id]) return;
      id = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      try {
        b.setPointerCapture(e.pointerId);
      } catch (x) {}
    });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id || G.ui || G.paused) return;
      const dx = e.clientX - lx,
        dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      const k = CFG.sens * (window.__SK || 1);
      P.yaw -= dx * 0.006 * k;
      P.pitch = clamp(P.pitch - dy * 0.005 * k, -1.55, 1.55);
      /* quem segura o recuo com o dedo não precisa da volta automática */ if (Math.abs(dy) > 0) {
        GS.rcP = 0;
        GS.rcY = 0;
      }
    });
    const up = (e) => {
      if (e.pointerId === id) id = null;
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    return true;
  };
  if (!bind()) {
    const iv = setInterval(() => {
      if (bind()) clearInterval(iv);
    }, 500);
  }
})();
function setRow16() {
  const s = $('sSet');
  if (!s || s.querySelector('.fl16')) return;
  const pn = s.querySelector('.pn') || s;
  const d = document.createElement('div');
  d.className = 'fl16';
  d.style.cssText = 'margin:6px 0;display:flex;flex-direction:column;gap:6px';
  d.innerHTML =
    '<label style="display:flex;justify-content:space-between;align-items:center;gap:8px">🎯 Mirar arrastando o dedo no botão de tiro (segurar o recuo)<input type="checkbox" id="fl16"></label><label style="display:flex;justify-content:space-between;align-items:center;gap:8px">🔫 Armas com modelo realista<input type="checkbox" id="rg16"></label>';
  const ref = pn.querySelector('.hed14b');
  ref ? pn.insertBefore(d, ref) : pn.appendChild(d);
  $('fl16').checked = CFG.fireLook !== false;
  $('rg16').checked = CFG.realGuns !== false;
  $('fl16').onchange = () => {
    CFG.fireLook = $('fl16').checked;
    saveCfg();
  };
  $('rg16').onchange = () => {
    CFG.realGuns = $('rg16').checked;
    saveCfg();
    const s = heldItem();
    if (s && GUNS[s.id]) buildHeld(s);
  };
}

/* ---------- 5) VOZ DE ZUMBI: gemido gravado de verdade tratado para soar como os mortos de The Walking Dead + seus próprios áudios ---------- */
const ZUS = { list: [], db: null };
function zusDB() {
  return new Promise((res) => {
    if (ZUS.db) return res(ZUS.db);
    try {
      const r = indexedDB.open('mlz_zsnd', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('s', { autoIncrement: true });
      r.onsuccess = () => {
        ZUS.db = r.result;
        res(ZUS.db);
      };
      r.onerror = () => res(null);
    } catch (e) {
      res(null);
    }
  });
}
async function zusLoad() {
  if (!AC || ZUS.loaded) return;
  ZUS.loaded = 1;
  const db = await zusDB();
  if (!db) return;
  const all = await new Promise((res) => {
    const out = [];
    const c = db.transaction('s').objectStore('s').openCursor();
    c.onsuccess = () => {
      const k = c.result;
      if (k) {
        out.push(k.value);
        k.continue();
      } else res(out);
    };
    c.onerror = () => res(out);
  });
  for (const ab of all) {
    try {
      ZUS.list.push(await AC.decodeAudioData(ab.slice(0)));
    } catch (e) {}
  }
}
async function zusImport(files) {
  if (!AC) return;
  const db = await zusDB();
  let n = 0;
  for (const f of files) {
    try {
      const ab = await f.arrayBuffer();
      const buf = await AC.decodeAudioData(ab.slice(0));
      ZUS.list.push(buf);
      if (db) db.transaction('s', 'readwrite').objectStore('s').add(ab);
      n++;
    } catch (e) {}
  }
  toast(n ? '🎙 ' + n + ' som(ns) de zumbi importado(s)!' : 'Não consegui ler esse arquivo de áudio');
  zMsg && zMsg(n ? 'Sons importados: ' + ZUS.list.length : 'Arquivo inválido');
}
async function zusClear() {
  ZUS.list = [];
  const db = await zusDB();
  if (db) db.transaction('s', 'readwrite').objectStore('s').clear();
  toast('Sons importados apagados (voltou a voz padrão)');
}
function zVoiceRec(m, k, d) {
  const user = ZUS.list.length ? ZUS.list : null;
  const key =
    k === 'die'
      ? 'zombie.die'
      : k === 'hurt'
        ? pick(['zombie.hurt1', 'zombie.hurt2'])
        : pick(['zombie.say1', 'zombie.say2', 'zombie.say3']);
  const vp =
    m.vp ||
    (m.vp = {
      f0: rr(62, 98),
      F1: rr(420, 640),
      F2: rr(820, 1250),
      F3: rr(2200, 2800),
      rasp: rr(0.35, 0.9),
      wet: Math.random(),
    });
  if (vp.rate == null) {
    vp.rate = rr(0.88, 1.06) * (m.zv === 'brute' ? 0.84 : m.zv === 'runner' ? 1.08 : 1);
    vp.ui = Math.floor(Math.random() * 997);
    vp.pk = rr(170, 330);
  }
  const buf = user ? user[vp.ui % user.length] : SMP[key];
  if (!buf) return false;
  mobBus(m, d, 1.35);
  const dst = typeof MD !== 'undefined' && MD ? MD : MOBG;
  MD = null;
  const T = AC.currentTime + 0.01;
  const s = AC.createBufferSource();
  s.buffer = buf;
  const base = (user ? 1 : 0.74) * vp.rate * (k === 'hurt' ? 1.12 : k === 'die' ? 0.9 : m.zr > 0 ? 0.94 : 1);
  const dur = Math.min(user ? 6 : 3.2, buf.duration / base);
  s.playbackRate.setValueCurveAtTime(walkCurve(32, 0.02, base), T, dur);
  /* garganta podre: um pouco de saturação misturada ao som limpo, grave encorpado e um formante próprio por zumbi */
  if (ALEVE.on) {
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = user ? 6000 : 3000;
    const out = AC.createGain();
    const v = k === 'die' ? 0.9 : k === 'hurt' ? 0.85 : 0.75;
    out.gain.setValueAtTime(v, T);
    out.gain.setValueAtTime(v, T + Math.max(0.01, dur - 0.15));
    out.gain.linearRampToValueAtTime(0, T + dur);
    s.connect(lp);
    lp.connect(out);
    out.connect(dst);
    s.onended = () => {
      try {
        out.disconnect();
      } catch (e) {}
    };
    s.start(T);
    s.stop(T + dur + 0.02);
    return true;
  }
  const dry = AC.createGain();
  dry.gain.value = 1;
  const pre = AC.createGain();
  pre.gain.value = 1.1 + vp.rasp * 0.7;
  const sh = AC.createWaveShaper();
  if (ZVSHAPE) sh.curve = ZVSHAPE;
  const wg = AC.createGain();
  wg.gain.value = user ? 0.15 : 0.32 + vp.rasp * 0.2;
  const pk = AC.createBiquadFilter();
  pk.type = 'peaking';
  pk.frequency.value = vp.pk;
  pk.gain.value = user ? 2 : 6;
  pk.Q.value = 0.8;
  const fm = AC.createBiquadFilter();
  fm.type = 'peaking';
  fm.frequency.value = vp.F1;
  fm.gain.value = user ? 0 : 4;
  fm.Q.value = 2;
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = user ? 7500 : rr(2600, 3600);
  const out = AC.createGain();
  const v = k === 'die' ? 0.9 : k === 'hurt' ? 0.85 : 0.75;
  out.gain.setValueAtTime(v, T);
  out.gain.setValueAtTime(v, T + Math.max(0.01, dur - 0.15));
  out.gain.linearRampToValueAtTime(0, T + dur);
  s.onended = () => {
    setTimeout(() => {
      try {
        out.disconnect();
      } catch (e) {}
    }, 400);
  };
  s.connect(dry);
  dry.connect(pk);
  s.connect(pre);
  pre.connect(sh);
  sh.connect(wg);
  wg.connect(pk);
  pk.connect(fm);
  fm.connect(lp);
  lp.connect(out);
  out.connect(dst);
  rsend(out, 0.3);
  s.start(T);
  s.stop(T + dur + 0.02);
  /* saliva/gargarejo por baixo, diferente em cada zumbi */
  if (!user && vp.wet > 0.3 && typeof NB !== 'undefined' && NB.white) {
    const nz = AC.createBufferSource();
    nz.buffer = NB.white;
    nz.loop = true;
    const gb = AC.createBiquadFilter();
    gb.type = 'bandpass';
    gb.frequency.value = rr(260, 520);
    gb.Q.value = 2.5;
    const gl = AC.createGain();
    const N = Math.max(16, Math.floor(dur * 90)),
      gc = new Float32Array(N);
    for (let i = 0; i < N; i++) gc[i] = Math.random() < 0.4 ? rr(0.08, 0.22) * vp.wet : rr(0, 0.05);
    gl.gain.setValueCurveAtTime(gc, T, dur);
    nz.connect(gb);
    gb.connect(gl);
    gl.connect(out);
    nz.start(T, Math.random() * 2);
    nz.stop(T + dur + 0.02);
  }
  return true;
}
const zVoiceSynth = zVoice;
zVoice = function (m, k, d) {
  if (!AC) return;
  const dd = d != null ? d : Math.hypot(P.x - m.x, P.y - m.y, P.z - m.z);
  if (dd > (ALEVE.on ? 20 : 30)) return;
  if (ALEVE.on && k === 'say' && !mvOK(2)) return;
  if (!ZUS.loaded) zusLoad();
  if (!zVoiceRec(m, k, dd)) zVoiceSynth(m, k, dd);
};
function zusUI() {
  const c = $('zCheat');
  if (!c || c.querySelector('.zus16')) return;
  const r = document.createElement('div');
  r.className = 'zus16';
  r.style.cssText = 'margin:6px 0 8px';
  r.innerHTML =
    '<div style="font-weight:bold;margin-bottom:4px">🎙 Voz dos zumbis</div><div class="grid2"><button class="btn" id="zusI">📂 Importar áudios de zumbi</button><button class="btn" id="zusC">🗑 Voltar à voz padrão</button></div><input type="file" id="zusF" accept="audio/*" multiple style="display:none"><div style="font-size:12px;opacity:.8;margin-top:3px">Mande gemidos de zumbi (mp3, wav, ogg): cada zumbi usa um deles com tom e rouquidão diferentes.</div>';
  const after = c.querySelector('.zsp15') || c.querySelector('h2');
  after.after(r);
  $('zusI').onclick = () => $('zusF').click();
  $('zusF').onchange = () => {
    const f = [...$('zusF').files];
    if (f.length) zusImport(f);
    $('zusF').value = '';
  };
  $('zusC').onclick = () => zusClear();
}
const _zco16 = zCheatOpen;
zCheatOpen = function () {
  _zco16.apply(this, arguments);
  MXsafe(zusUI, 'voz ui');
};

/* ---------- 6) MAPA ZUMBI GIGANTE: muito mais cidade destruída e vilas no meio das florestas ---------- */
ZDEF.v16 = 1;
const ZBIG = () =>
  G.zm && P.zs && P.zs.v16; /* só mundos zumbi novos: os salvos continuam iguais, sem emenda */
const _cityK16 = cityK;
cityK = function (x, z) {
  if (!ZBIG()) return _cityK16(x, z);
  if (Math.abs(x - 3200) < 520 && Math.abs(z + 2800) < 520) return 0;
  if (Math.abs(x + 900) < 110 && Math.abs(z - 900) < 110) return 0;
  const v = fbm(x * 0.0016 + 911, z * 0.0016 - 433, 3);
  return v < 0.53 ? 0 : v > 0.57 ? 1 : (v - 0.53) / 0.04;
};
const VCELL = 6;
function villageFor(cx, cz) {
  if (!ZBIG()) return null;
  const gx = Math.floor(cx / VCELL),
    gz = Math.floor(cz / VCELL);
  if (zHash(gx, gz, 808) > 0.55) return null;
  const vx = gx * VCELL + 2 + Math.floor(zHash(gx, gz, 810) * 2),
    vz = gz * VCELL + 2 + Math.floor(zHash(gx, gz, 811) * 2);
  if (Math.abs(cx - vx) > 1 || Math.abs(cz - vz) > 1) return null;
  if (cityK(vx * 16 + 8, vz * 16 + 8) > 0.02 || cityK(cx * 16 + 8, cz * 16 + 8) > 0.02) return null;
  if (zHash(cx, cz, 991) <= 0.2 || zBaseForChunk(cx, cz)) return null;
  /* casas ficam espalhadas: nem todo pedaço da vila tem casa */ if (
    !(cx === vx && cz === vz) &&
    zHash(cx, cz, 812) > 0.62
  )
    return { vx, vz, road: 1 };
  return { vx, vz };
}
const _zp16 = zPost;
zPost = function (ch) {
  _zp16(ch);
  MXsafe(() => {
    const v = villageFor(ch.cx, ch.cz);
    if (!v) return;
    const d = ch.d,
      I = (x, y, z) => x + z * 16 + y * 256,
      r = zR(Math.floor(zHash(ch.cx, ch.cz, 809) * 4e9)),
      get = (x, y, z) => (x < 0 || z < 0 || x > 15 || z > 15 || y < 0 || y >= WH ? 0 : d[I(x, y, z)]),
      set = (x, y, z, val) => {
        if (x < 0 || z < 0 || x > 15 || z > 15 || y < 1 || y >= WH) return;
        if (d[I(x, y, z)] === B.BEDROCK) return;
        d[I(x, y, z)] = val;
      };
    const ox = ch.cx * 16,
      oz = ch.cz * 16,
      top = (x, z) => {
        for (let y = WH - 2; y > 0; y--) {
          const b = d[I(x, y, z)];
          if (b && BD[b] && BD[b].solid && !ZLEAF.has(b) && b !== B.LOG) return y;
        }
        return 0;
      };
    /* estradinha de terra/cascalho ligando as casas */ const dirt = new Set([
      B.GRASS_DRY,
      B.DIRT,
      B.GRASS,
      B.MUD,
      B.SAND,
    ]);
    const road = (x, z) => {
      const t = top(x, z);
      if (t > SEA && dirt.has(d[I(x, t, z)])) {
        d[I(x, t, z)] = zHash(ox + x, 9, oz + z) < 0.45 ? B.GRAVEL : B.DIRT;
        for (let y = t + 1; y < t + 4; y++) {
          const b = d[I(x, y, z)];
          if (b && !(BD[b] && BD[b].solid)) d[I(x, y, z)] = 0;
        }
      }
    };
    const ax = ch.cx === v.vx ? 1 : 0,
      az = ch.cz === v.vz ? 1 : 0;
    if (az || !ax)
      for (let i = 0; i < 16; i++) {
        road(i, 7);
        road(i, 8);
      }
    if (ax || !az)
      for (let i = 0; i < 16; i++) {
        road(7, i);
        road(8, i);
      }
    if (v.road) return;
    let mn = 99,
      mx = 0;
    for (let z = 3; z < 13; z++)
      for (let x = 3; x < 13; x++) {
        const t = top(x, z);
        mn = Math.min(mn, t);
        mx = Math.max(mx, t);
      }
    if (mx - mn > 7 || mn <= SEA || get(8, mn + 1, 8) === B.WATER) return;
    const y0 = mn + Math.min(2, Math.floor((mx - mn) / 2));
    /* abre clareira pra casa no meio da mata */ for (let z = 1; z < 15; z++)
      for (let x = 1; x < 15; x++)
        for (let y = y0 + 1; y < Math.min(WH, y0 + 12); y++) {
          const b = d[I(x, y, z)];
          if (b && (ZLEAF.has(b) || b === B.LOG || (BD[b] && !BD[b].solid))) d[I(x, y, z)] = 0;
        }
    if (ch.cx === v.vx && ch.cz === v.vz && r() < 0.55) zShop(ch, y0, r, get, set);
    else zHouse(ch, y0, r, get, set);
    let hc = 0;
    for (let i = 0; i < d.length; i++)
      if (d[i] === B.CHEST) {
        hc = 1;
        break;
      }
    if (!hc) {
      /* garante saque na casa */ for (let k = 0; k < 40 && !hc; k++) {
        const x = 4 + Math.floor(r() * 8),
          z = 5 + Math.floor(r() * 6);
        if (!get(x, y0 + 1, z) && get(x, y0, z)) {
          zChest(ch, x, y0 + 1, z, 'house', r);
          hc = 1;
        }
      }
    }
    ZPOI.set(ch.cx + ',' + ch.cz, ch.cx === v.vx && ch.cz === v.vz ? 'shop' : 'house');
  }, 'vila');
};
const _poi16 = poiAt;
poiAt = function (cx, cz) {
  const k = cx + ',' + cz;
  if (ZPOI.has(k)) return ZPOI.get(k);
  const t = _poi16(cx, cz);
  if (t) return t;
  const v = villageFor(cx, cz);
  if (!v || v.road) return null;
  let mn = 99,
    mx = 0;
  for (let a = 3; a <= 12; a += 3)
    for (let c = 3; c <= 12; c += 3) {
      const h = heightAt(cx * 16 + a, cz * 16 + c);
      mn = Math.min(mn, h);
      mx = Math.max(mx, h);
    }
  return mx - mn <= 6 && mn > SEA + 1 ? 'house' : null;
};

/* ---------- 8) ÁUDIO À PROVA DE TRAVADA (celular fraco / gráfico baixo) ----------
   (a) vigia o relógio do áudio: se o celular parar a saída de som durante uma travada, religa na hora (suspende e retoma) em vez de esperar o sistema;
   (b) "som leve": no aparelho fraco, no gráfico baixo/mínimo ou se o processador do áudio engasgar, o som fica bem mais barato de processar
       (eco curto, sem super-amostragem, menos vozes ao mesmo tempo, zumbis com cadeia simples) — os mesmos sons continuam tocando;
   (c) sons de fundo que estão em silêncio deixam de ser processados (não gastam nada até voltarem). */
if (CFG.aLeve == null) CFG.aLeve = 'auto';
function aLeveWant() {
  if (CFG.aLeve === 'on') return true;
  if (CFG.aLeve === 'off') return false;
  let low = false;
  try {
    low =
      CFG.gfx13 === 'min' ||
      (typeof FX !== 'undefined' && FX && (!FX.on || FX.res === 'low')) ||
      CFG.q === 'low' ||
      CFG.q === 'min';
  } catch (e) {}
  return !!(CFG.__weak16 || low || ALEVE.lag >= 2);
}
(function () {
  try {
    const WP = window.WaveShaperNode && WaveShaperNode.prototype,
      d = WP && Object.getOwnPropertyDescriptor(WP, 'oversample');
    if (d && d.set && !WP.__fx16) {
      WP.__fx16 = 1;
      Object.defineProperty(WP, 'oversample', {
        configurable: true,
        get: d.get,
        set(v) {
          d.set.call(this, ALEVE.on ? 'none' : v);
        },
      });
    }
  } catch (e) {}
})();
function aIR(sec, ch) {
  const sr = AC.sampleRate,
    rl = Math.floor(sr * sec),
    ib = AC.createBuffer(ch, rl, sr);
  for (let c = 0; c < ch; c++) {
    const d = ib.getChannelData(c);
    for (let i = 0; i < rl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 2.8);
  }
  return ib;
}
function aMaster() {
  if (!AC || !MG || !UW) return;
  ALEVE.ap = ALEVE.on;
  try {
    if (!ALEVE.irL && REVG && REVG.buffer) ALEVE.irL = REVG.buffer;
    if (!ALEVE.irS) ALEVE.irS = aIR(0.75, 1);
    if (REVG) {
      const r = AC.createConvolver();
      r.buffer = ALEVE.on ? ALEVE.irS : ALEVE.irL || REVG.buffer;
      const rg = AC.createGain();
      rg.gain.value = ALEVE.on ? 0.42 : 0.55;
      r.connect(rg);
      rg.connect(UW);
      const old = REVG;
      REVG = r;
      setTimeout(() => {
        try {
          old.disconnect();
        } catch (e) {}
      }, 1200);
    }
    audioRebuild(ALEVE.on ? 'som leve' : 'som completo');
  } catch (e) {}
}
function aLeveSet(on, why) {
  on = !!on;
  if (on === ALEVE.on) return;
  ALEVE.on = on;
  ALEVE.why = why || '';
  aMaster();
}
/* (c) laços de fundo parados não consomem processamento */
function aIdle() {
  for (const k in AMB) {
    const v = AMB[k];
    if (!v || !v.b || !v.g) continue;
    const gv = v.g.gain.value;
    if (!v.__off && gv < 1e-4) {
      try {
        v.b.disconnect(v.g);
        v.__off = 1;
      } catch (e) {}
    } else if (v.__off && gv > 5e-4) {
      try {
        v.b.connect(v.g);
        v.__off = 0;
      } catch (e) {}
    }
  }
}
/* quando o laço estiver desligado e alguém pedir volume, o ganho sobe sozinho e o laço é religado no próximo quarto de segundo */
function aKick(why) {
  if (!AC || AC.state === 'closed') return;
  const t = performance.now();
  if (t - ALEVE.kick < 2500) return;
  ALEVE.kick = t;
  ALEVE.kicks++;
  try {
    AC.suspend()
      .then(() => AC.resume())
      .catch(() => {
        try {
          AC.resume();
        } catch (e) {}
      });
  } catch (e) {
    try {
      AC.resume();
    } catch (_) {}
  }
  ALEVE.ck = { w: 0, a: 0 };
}
function aClock() {
  if (!AC) return;
  const w = performance.now(),
    a = AC.currentTime;
  if (document.hidden || AC.state !== 'running') {
    ALEVE.ck = { w, a };
    if (!document.hidden) aWake();
    return;
  }
  const c = ALEVE.ck;
  if (!c.w) {
    ALEVE.ck = { w, a };
    return;
  }
  const dw = (w - c.w) / 1000;
  if (dw < 1.1) return;
  const da = a - c.a;
  ALEVE.ck = { w, a };
  if (da < 0.05 && dw > 1.2) {
    /* saída de som parou (travada): religa já */ aKick('relógio parado');
    return;
  }
  const ratio = da / dw;
  if (ratio < 0.8) {
    ALEVE.lag++;
  } else if (ratio > 0.97 && ALEVE.lag > 0 && ALEVE.lag < 2) ALEVE.lag = 0;
}
setInterval(() => {
  MXsafe(() => {
    aClock();
    aIdle();
    const want = aLeveWant();
    if (want !== ALEVE.on) aLeveSet(want, ALEVE.lag >= 2 ? 'engasgo' : 'auto');
    else if (AC && MG && ALEVE.ap !== ALEVE.on) aMaster();
  }, 'som16');
}, 250);
/* trocou o gráfico: a travada da troca não pode levar o som junto */
(function () {
  try {
    if (typeof FX === 'undefined' || !FX || !FX.setQuality || FX.__sq16) return;
    FX.__sq16 = 1;
    const sq = FX.setQuality;
    FX.setQuality = function () {
      const r = sq.apply(this, arguments);
      MXsafe(() => {
        ALEVE.ck = { w: 0, a: 0 };
        const want = aLeveWant();
        if (want !== ALEVE.on) aLeveSet(want, 'gráfico');
        [150, 700, 1600, 3200].forEach((t) =>
          setTimeout(() => {
            aWake();
            ALEVE.ck = { w: 0, a: 0 };
          }, t),
        );
      }, 'sq16');
      return r;
    };
  } catch (e) {}
})();
function aRow16() {
  const s = $('sSet');
  if (!s || s.querySelector('.al16')) return;
  const box = s.querySelector('.fl16');
  if (!box) return;
  const d = document.createElement('label');
  d.className = 'al16';
  d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px';
  d.innerHTML =
    '🔊 Som leve (celular fraco)<select id="al16" style="font:inherit;padding:2px 6px;border-radius:6px"><option value="auto">Automático</option><option value="on">Sempre</option><option value="off">Nunca</option></select>';
  box.appendChild(d);
  $('al16').value = CFG.aLeve || 'auto';
  $('al16').onchange = () => {
    CFG.aLeve = $('al16').value;
    saveCfg();
    ALEVE.lag = 0;
    aLeveSet(aLeveWant(), 'opção');
  };
}

/* ---------- 7) TIQUE ---------- */
const _mt16 = monTick;
monTick = function (dt) {
  _mt16(dt);
  MXsafe(() => {
    AREGt -= dt;
    if (AREGt <= 0) {
      AREGt = 2;
      aActive();
      aWake();
    }
    setRow16();
    aRow16();
  }, 'tique16');
};
