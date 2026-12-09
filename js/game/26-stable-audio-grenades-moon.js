'use strict';
/* ================= MINE 18: áudio estável, monstros só à noite, culling, água viva, granadas e molotov, braço, lua, gráficos ================= */
/* ---------- 1) ÁUDIO: nunca mais "some do nada" e sem engasgo ---------- */
(function audioKeep() {
  const res = () => {
    if (AC && AC.state !== 'running' && AC.state !== 'closed') {
      try {
        const p = AC.resume();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
    }
  };
  ['pointerdown', 'touchend', 'keydown', 'mousedown'].forEach((ev) => addEventListener(ev, res, true));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) setTimeout(res, 60);
  });
  setInterval(() => {
    if (AC && G.run && !document.hidden && AC.state !== 'running') res();
  }, 1500);
})();
function mxNight() {
  if (G.dim) return true;
  return Math.cos((G.tod - 0.25) * 6.2832) < -0.1;
}
/* fila de vozes dos bichos: no máximo 4 ao mesmo tempo, e só de quem está perto */
const MVQ = { L: [] };
function mvOK(n) {
  const t = performance.now();
  MVQ.L = MVQ.L.filter((e) => e > t);
  return MVQ.L.length < (n || 4);
}
function mvAdd(s) {
  MVQ.L.push(performance.now() + s * 1000);
}
const isBig = (m) => m && m.s && (m.s.big || m.s.dino);
const _say11 = SND.say;
SND.say = function (m, dist) {
  if (!m || !AC) return;
  if (dist > (isBig(m) ? 30 : 16)) return;
  if (!mvOK(4)) return;
  mvAdd(isBig(m) ? 2 : 1.1);
  return _say11.call(this, m, dist);
};
const _mobv11 = SND.mobv;
SND.mobv = function (m, k) {
  if (!m || !AC) return;
  const d = Math.hypot(P.x - m.x, P.y - m.y, P.z - m.z);
  if (d > (isBig(m) ? 32 : k === 'hurt' || k === 'die' ? 24 : 18)) return;
  if (k !== 'hurt' && k !== 'die' && !mvOK(5)) return;
  mvAdd(0.8);
  return _mobv11.call(this, m, k);
};
const _mstep11 = SND.mstep;
SND.mstep = function (m, dist) {
  if (dist > (isBig(m) ? 18 : 9)) return;
  return _mstep11.call(this, m, dist);
};
/* sons da natureza um pouco mais espaçados (menos coisa tocando junto) */
const _nat11 = natTick;
natTick = function (dt) {
  return _nat11(dt * 0.62);
};
LIVE.forEach((e) => {
  if (e[1] === 'natureza') e[0] = natTick;
});

/* ---------- 2) MONSTROS SÓ DE NOITE (dinossauros da Ilha da Caveira a qualquer hora) ---------- */
const ATTK = new Set(['lion', 'jaguar', 'croc', 'snake', 'shark']);
let MANUAL = 0;
addEventListener(
  'click',
  (e) => {
    if (e.target && e.target.closest && e.target.closest('#sMod,.pn,#tCh,#tWild')) MANUAL = performance.now();
  },
  true,
);
function isAttacker(type) {
  const s = SPEC[type];
  return (s && s.host) || ATTK.has(type);
}
function deepCave(x, y, z) {
  const sy = surfaceY(Math.floor(x), Math.floor(z));
  return sy > 0 && y < sy - 4 && cityK(x, z) < 0.5 && !homeIn(Math.floor(x), Math.floor(z));
}
const _spawn11 = spawnMob;
spawnMob = function (type, x, y, z, o) {
  if (!G.dim && isAttacker(type) && !(o && o.zoo) && performance.now() - MANUAL > 80) {
    const W = WSPEC[type];
    if (!(W && W.dino)) {
      if (!mxNight() && !(SPEC[type] && SPEC[type].host && deepCave(x, y, z))) return null;
    }
  }
  return _spawn11(type, x, y, z, o);
};
/* ao amanhecer: monstro no sol pega fogo; predador selvagem vai embora */
let dawnT = 0;
function dawnTick(dt) {
  dawnT -= dt;
  if (dawnT > 0 || G.dim) return;
  dawnT = 0.5;
  if (mxNight()) return;
  for (const m of MOBS.slice()) {
    if (m.dead || m.zoo || !isAttacker(m.type)) continue;
    if (G.zm && (m.zv || (SPEC[m.type] && SPEC[m.type].host))) continue;
    const W = WSPEC[m.type];
    if (W && W.dino) continue;
    const sky = skyB(Math.floor(m.x), Math.floor(m.y + (m.h || 1.8)), Math.floor(m.z));
    if (!sky) continue;
    const d = Math.hypot(P.x - m.x, P.z - m.z);
    if (SPEC[m.type] && SPEC[m.type].host) {
      m.burnT = (m.burnT || 0) + 0.5;
      FXP.fireOn(m, 1.2);
      m.hp -= 2;
      m.hurt = 0.25;
      if (m.hp <= 0) m.dead = 1;
    } else {
      if (d > 24) {
        killMob(m, false);
      } else {
        m.angry = 0;
        m.leave = (m.leave || 0) + 0.5;
        if (m.leave > 40) killMob(m, false);
      }
    }
  }
}

/* ---------- 3) CULLING: o que não aparece na tela não é desenhado nem animado ---------- */
const CUL = {
  fr: THREE.Frustum ? new THREE.Frustum() : null,
  m4: new THREE.Matrix4(),
  sp: THREE.Sphere ? new THREE.Sphere() : null,
  on: true,
  t: 0,
  n: 0,
  hid: 0,
};
function cullVis(x, y, z, r, max) {
  const dx = x - CAM.position.x,
    dy = y - CAM.position.y,
    dz = z - CAM.position.z,
    d2 = dx * dx + dy * dy + dz * dz;
  if (d2 > max * max) return false;
  if (d2 < 16) return true;
  if (!CUL.fr || !CUL.sp) return true;
  CUL.sp.center.set(x, y, z);
  CUL.sp.radius = r + 2.5;
  return CUL.fr.intersectsSphere(CUL.sp);
}
function cullTick(dt) {
  if (!CUL.on || !CAM || !CUL.fr) return;
  try {
    CAM.updateMatrixWorld();
    CUL.m4.multiplyMatrices(CAM.projectionMatrix, CAM.matrixWorldInverse);
    CUL.fr.setFromProjectionMatrix(CUL.m4);
  } catch (e) {
    return;
  }
  const far = Math.min(CAM.far, (CFG.rd + 1) * 16 + 10);
  let hid = 0;
  for (const m of MOBS) {
    if (!m.g) continue;
    const r = Math.max(m.w || 1, m.h || 1.8);
    const v = cullVis(m.x, m.y + (m.h || 1.8) / 2, m.z, r, m.s && (m.s.big || m.s.fly) ? far + 40 : far);
    m._cull = !v;
    m.g.visible = v;
    if (!v) hid++;
  }
  if (typeof CITY !== 'undefined' && CITY.npc)
    for (const n of CITY.npc) {
      if (!n.g) continue;
      const v = cullVis(n.x, (n.y || CITY_H + 1) + 0.9, n.z, 1.2, far - 8);
      n._cull = !v;
      n.g.visible = v && !n.hide && n.state !== 'gone';
      if (!v) hid++;
    }
  if (HO && HO.fam)
    for (const n of HO.fam) {
      if (!n.g || !n.pos) continue;
      const v = cullVis(n.pos.x, n.pos.y + 0.9, n.pos.z, 1.2, far);
      n._cull = !v;
      n.g.visible = v;
    }
  if (typeof BIRDS !== 'undefined')
    for (const F of BIRDS)
      for (const b of F.b || []) {
        if (!b.g) continue;
        b.g.visible = cullVis(b.g.position.x, b.g.position.y, b.g.position.z, 1.5, far + 60);
      }
  CUL.hid = hid;
}
if (typeof MOBANIM === 'function') {
  const _ma11 = MOBANIM;
  MOBANIM = function (m) {
    if (m && m._cull) return;
    return _ma11.apply(this, arguments);
  };
}
if (typeof poseP === 'function') {
  const _pp11 = poseP;
  poseP = function (n) {
    if (n && n._cull) return;
    return _pp11.apply(this, arguments);
  };
}

/* ---------- 4) LIMITE DE FPS (30 / 60 / 90) ---------- */
let fcapLast = 0;
const _loop11 = loop;
loop = function (now) {
  const cap = +CFG.fpsCap || 0;
  if (cap && cap < 200 && G.run) {
    const min = 1000 / cap - 1.2;
    if (now - fcapLast < min) {
      requestAnimationFrame(loop);
      return;
    }
    fcapLast = now;
  }
  return _loop11(now);
};

/* ---------- 5) PARTÍCULAS (1 chamada de desenho por tipo): fogo, fumaça, faíscas, gotas d'água, névoa ---------- */
const FXP = (function () {
  const N = 1400,
    mkTex = (fn) => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      fn(g);
      const t = new THREE.CanvasTexture(c);
      return t;
    };
  const soft = mkTex((g) => {
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.45, 'rgba(255,255,255,.55)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });
  const flame = mkTex((g) => {
    const im = g.createImageData(64, 64);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const u = (x - 32) / 32,
          v = (y - 40) / 40,
          w = 0.55 * (1 - Math.max(0, -v)) + 0.08,
          d = Math.abs(u) / Math.max(0.05, w * (1.1 - Math.abs(v) * 0.5)),
          core = Math.max(0, 1 - Math.hypot(u * 1.6, (y - 44) / 22));
        let a = Math.max(0, 1 - d) * Math.max(0, 1 - Math.max(0, v) * 1.4) * Math.min(1, y / 14);
        a = Math.pow(a, 1.2);
        const o = (y * 64 + x) * 4;
        im.data[o] = 255;
        im.data[o + 1] = Math.min(255, 170 + core * 85);
        im.data[o + 2] = Math.min(255, 90 + core * 165);
        im.data[o + 3] = a * 255;
      }
    g.putImageData(im, 0, 0);
  });
  const VS = `attribute float aS;attribute vec4 aC;varying vec4 vC;uniform float uScale;void main(){vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(aS*uScale/max(-mv.z,.1),1.,300.);gl_Position=projectionMatrix*mv;}`;
  const FS = `uniform sampler2D uTex;varying vec4 vC;${GL.common}void main(){vec4 t=texture2D(uTex,gl_PointCoord);float a=t.a*vC.a;if(a<.004)discard;gl_FragColor=vec4(outEnc(t.rgb*vC.rgb),a);}`;
  const U0 = (FX && FX.U) || {};
  const mkSys = (tex, add) => {
    const pos = new Float32Array(N * 3),
      sz = new Float32Array(N),
      col = new Float32Array(N * 4),
      geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aC', new THREE.BufferAttribute(col, 4));
    geo.setDrawRange(0, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uScale: { value: 400 },
        uTime: U0.uTime || { value: 0 },
        uDirect: U0.uDirect || { value: 0 },
        uExposure: U0.uExposure || { value: 1 },
      },
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    pts.renderOrder = 5;
    return { pts, pos, sz, col, geo, mat, L: [] };
  };
  const S = { add: null, nrm: null, ready: false, rings: [], dyn: [] };
  function init() {
    if (S.ready || !SC) return;
    S.add = mkSys(flame, true);
    S.nrm = mkSys(soft, false);
    SC.add(S.add.pts, S.nrm.pts);
    S.ready = true;
  }
  function emit(sys, o) {
    if (!S.ready) init();
    const Y = sys === 'add' ? S.add : S.nrm;
    if (!Y || Y.L.length >= N) return;
    Y.L.push(
      Object.assign(
        {
          vx: 0,
          vy: 0,
          vz: 0,
          t: 0,
          life: 1,
          s0: 0.3,
          s1: 0.3,
          c0: [1, 1, 1],
          c1: null,
          a0: 1,
          a1: 0,
          g: 0,
          dr: 0,
          wat: 0,
          up: 0,
        },
        o,
      ),
    );
  }
  function ring(x, y, z, r0, r1, life, op) {
    if (!S.ready) init();
    let R = S.rings.find((q) => !q.on);
    if (!R) {
      if (S.rings.length > 24) return;
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 1, 40),
        new THREE.MeshBasicMaterial({
          color: 0xeef6ff,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 4;
      SC.add(m);
      R = { m };
      S.rings.push(R);
    }
    Object.assign(R, { on: true, t: 0, life, r0, r1, op: op || 0.6 });
    R.m.visible = true;
    R.m.position.set(x, y, z);
    R.m.scale.setScalar(r0);
  }
  function light(x, y, z, i, c, life, flick) {
    S.dyn.push({ x, y, z, i, c, t: 0, life, flick: flick || 0 });
  }
  function upd(dt) {
    if (!S.ready) return;
    const H = (R && R.domElement && R.domElement.height) || 800,
      sc = H * (CAM.projectionMatrix.elements[5] || 1) * 0.5;
    for (const Y of [S.add, S.nrm]) {
      Y.mat.uniforms.uScale.value = sc;
      let n = 0;
      const L = Y.L;
      for (let i = 0; i < L.length; i++) {
        const p = L[i];
        p.t += dt;
        if (p.t >= p.life) continue;
        p.vy -= p.g * dt;
        if (p.dr) {
          const k = Math.exp(-p.dr * dt);
          p.vx *= k;
          p.vz *= k;
          p.vy *= p.g ? 1 : k;
        }
        if (p.up) p.vy += p.up * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (p.wat && p.vy < 0 && p.t > 0.1) {
          const b = getB(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));
          if (b === B.WATER || (b > 0 && BD[b] && BD[b].solid)) {
            if (b === B.WATER && p.wat > 1 && Math.random() < 0.25)
              ring(p.x, Math.floor(p.y) + 0.9, p.z, 0.08, 0.5, 0.5, 0.45);
            continue;
          }
        }
        const k = p.t / p.life,
          s = p.s0 + (p.s1 - p.s0) * k,
          a = p.a0 + (p.a1 - p.a0) * k,
          c0 = p.c0,
          c1 = p.c1 || c0;
        Y.pos[n * 3] = p.x;
        Y.pos[n * 3 + 1] = p.y;
        Y.pos[n * 3 + 2] = p.z;
        Y.sz[n] = s;
        Y.col[n * 4] = c0[0] + (c1[0] - c0[0]) * k;
        Y.col[n * 4 + 1] = c0[1] + (c1[1] - c0[1]) * k;
        Y.col[n * 4 + 2] = c0[2] + (c1[2] - c0[2]) * k;
        Y.col[n * 4 + 3] = Math.max(0, a);
        L[n] = p;
        n++;
      }
      L.length = n;
      Y.geo.setDrawRange(0, n);
      Y.geo.attributes.position.needsUpdate = true;
      Y.geo.attributes.aS.needsUpdate = true;
      Y.geo.attributes.aC.needsUpdate = true;
    }
    for (const R of S.rings) {
      if (!R.on) continue;
      R.t += dt;
      const k = R.t / R.life;
      if (k >= 1) {
        R.on = false;
        R.m.visible = false;
        continue;
      }
      R.m.scale.setScalar(R.r0 + (R.r1 - R.r0) * Math.sqrt(k));
      R.m.material.opacity = R.op * (1 - k);
    }
    /* luz dinâmica (fogo/explosão) no terreno: a mais forte perto da câmera */
    let best = null,
      bv = 0;
    for (let i = S.dyn.length - 1; i >= 0; i--) {
      const d = S.dyn[i];
      d.t += dt;
      if (d.t >= d.life) {
        S.dyn.splice(i, 1);
        continue;
      }
      const fade = d.flick ? 1 : 1 - d.t / d.life,
        I =
          d.i * fade * (d.flick ? 0.82 + 0.18 * Math.sin(G.time * 23 + i) + (Math.random() - 0.5) * 0.12 : 1);
      d.cur = I;
      const v = I / (1 + Math.hypot(d.x - CAM.position.x, d.y - CAM.position.y, d.z - CAM.position.z) * 0.08);
      if (v > bv) {
        bv = v;
        best = d;
      }
    }
    const U = FX && FX.U;
    if (U && U.uFxI) {
      if (best) {
        U.uFxP.value.set(best.x, best.y, best.z);
        U.uFxI.value = best.cur;
        U.uFxC.value.set(best.c[0], best.c[1], best.c[2]);
      } else U.uFxI.value = 0;
    }
  }
  /* bicho pegando fogo */
  function fireOn(m, dur) {
    m.fireT = Math.max(m.fireT || 0, dur);
  }
  function mobFire(dt) {
    for (const m of MOBS) {
      if (!(m.fireT > 0)) continue;
      m.fireT -= dt;
      const h = m.h || 1.8,
        w = m.w || 0.8;
      for (let i = 0; i < Math.ceil(dt * 40); i++)
        emit('add', {
          x: m.x + (Math.random() - 0.5) * w,
          y: m.y + Math.random() * h * 0.8,
          z: m.z + (Math.random() - 0.5) * w,
          vy: rr(1, 2.2),
          life: rr(0.35, 0.6),
          s0: rr(0.35, 0.6),
          s1: 0.1,
          c0: [1, 0.85, 0.5],
          c1: [1, 0.25, 0.05],
          a0: 0.9,
          a1: 0,
        });
      if (Math.random() < dt * 6)
        emit('nrm', {
          x: m.x,
          y: m.y + h,
          z: m.z,
          vy: 1.2,
          life: 2,
          s0: 0.5,
          s1: 1.6,
          c0: [0.25, 0.24, 0.23],
          a0: 0.4,
          a1: 0,
          dr: 0.5,
        });
    }
  }
  return { init, emit, ring, light, upd, fireOn, mobFire, S, VS, FS };
})();

/* ---------- 6) ÁGUA: respingo de tiro, coluna de granada, som ---------- */
function sndAt(x, y, z, maxD) {
  const d = Math.hypot(P.x - x, P.y - y, P.z - z);
  return d > maxD ? 0 : Math.max(0, 1 - d / maxD);
}
function splash(x, y, z, k) {
  k = k || 1;
  for (let i = 0; i < 10 * k; i++) {
    const a = Math.random() * 6.283,
      r = Math.random() * 0.6 * k;
    FXP.emit('nrm', {
      x: x + Math.cos(a) * 0.05,
      y,
      z: z + Math.sin(a) * 0.05,
      vx: Math.cos(a) * r * 1.6,
      vz: Math.sin(a) * r * 1.6,
      vy: rr(2.2, 4.6) * Math.sqrt(k),
      g: 14,
      life: 1.4,
      s0: rr(0.07, 0.13),
      s1: 0.05,
      c0: [0.86, 0.93, 1],
      a0: 0.95,
      a1: 0.7,
      wat: 1,
    });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283;
    FXP.emit('nrm', {
      x,
      y,
      z,
      vx: Math.cos(a) * 1.4 * k,
      vz: Math.sin(a) * 1.4 * k,
      vy: rr(1.2, 2.2),
      g: 12,
      life: 0.9,
      s0: 0.09,
      s1: 0.05,
      c0: [0.9, 0.95, 1],
      a0: 0.9,
      a1: 0.6,
      wat: 1,
    });
  }
  FXP.emit('nrm', {
    x,
    y: y + 0.1,
    z,
    vy: 0.4,
    life: 0.8,
    s0: 0.35 * k,
    s1: 0.9 * k,
    c0: [0.92, 0.96, 1],
    a0: 0.35,
    a1: 0,
  });
  FXP.ring(x, y + 0.02, z, 0.1, 0.7 * k, 0.7, 0.55);
  const v = sndAt(x, y, z, 26);
  if (v > 0 && AC) {
    burst(0.09, 2600, 1.1, 0.09 * v, 0, 'highpass', SFXG);
    burst(0.22, 700, 0.7, 0.07 * v, 0.02, 'bandpass', SFXG, 300);
  }
}
function waterColumn(x, y, z) {
  const sy = y;
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * 6.283,
      r = Math.pow(Math.random(), 1.6);
    FXP.emit('nrm', {
      x: x + Math.cos(a) * r * 0.8,
      y: sy,
      z: z + Math.sin(a) * r * 0.8,
      vx: Math.cos(a) * r * 2.6,
      vz: Math.sin(a) * r * 2.6,
      vy: rr(8, 17) * (1 - r * 0.4),
      g: 13,
      dr: 0.15,
      life: 4,
      s0: rr(0.1, 0.2),
      s1: 0.06,
      c0: [0.85, 0.92, 1],
      a0: 0.95,
      a1: 0.75,
      wat: 2,
    });
  }
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * 6.283;
    FXP.emit('nrm', {
      x,
      y: sy,
      z,
      vx: Math.cos(a) * rr(3, 6),
      vz: Math.sin(a) * rr(3, 6),
      vy: rr(3, 6),
      g: 12,
      life: 2,
      s0: 0.14,
      s1: 0.06,
      c0: [0.9, 0.95, 1],
      a0: 0.9,
      a1: 0.6,
      wat: 2,
    });
  }
  for (let i = 0; i < 46; i++) {
    const h = Math.random();
    FXP.emit('nrm', {
      x: x + rr(-0.6, 0.6),
      y: sy + h * 2,
      z: z + rr(-0.6, 0.6),
      vx: rr(-0.4, 0.4),
      vz: rr(-0.4, 0.4),
      vy: rr(4, 11) * (1 - h * 0.5),
      g: 3.5,
      dr: 0.9,
      life: rr(2.2, 3.6),
      s0: rr(0.8, 1.4),
      s1: rr(2.6, 4),
      c0: [0.94, 0.97, 1],
      a0: 0.5,
      a1: 0,
    });
  }
  FXP.ring(x, sy + 0.03, z, 0.4, 5.5, 2.2, 0.8);
  setTimeout(() => FXP.ring(x, sy + 0.03, z, 0.3, 3.5, 1.8, 0.6), 350);
  G.shake = Math.max(G.shake, 0.25 * sndAt(x, y, z, 30) + 0.05);
  const v = sndAt(x, y, z, 60);
  if (v > 0 && AC) {
    burst(1.6, 180, 0.6, 0.55 * v, 0, 'lowpass', SFXG, 60);
    tone(38, 1.2, 'sine', 0.5 * v, 0, 22, SFXG);
    burst(2.6, 1200, 0.5, 0.22 * v, 0.25, 'bandpass', SFXG, 500);
    for (let i = 0; i < 14; i++)
      burst(0.07, rr(1800, 3400), 1.4, 0.05 * v, 1 + Math.random() * 2.6, 'highpass', SFXG);
  }
  for (const m of MOBS.slice())
    if (Math.hypot(m.x - x, m.y - y, m.z - z) < 6) {
      hurtMob(
        m,
        m.type === 'fish' ? 99 : Math.round(14 * (1 - Math.hypot(m.x - x, m.z - z) / 6)) + 2,
        (m.x - x) * 0.1,
        (m.z - z) * 0.1,
      );
    }
  const dp = Math.hypot(P.x - x, P.y - y, P.z - z);
  if (dp < 4) hurtPlayer(Math.round(8 * (1 - dp / 4)), (P.x - x) / (dp || 1), (P.z - z) / (dp || 1));
}
/* tiro na água: procura onde a bala cruza a superfície */
const _fire11 = fireGun;
fireGun = function (s, g, ex, ey, ez, dx, dy, dz) {
  const r = _fire11.apply(this, arguments);
  MXsafe(() => {
    if (liquidAt(ex, ey, ez)) return;
    const hit = raycast(ex, ey, ez, dx, dy, dz, g.rng || 80),
      max = Math.min(hit ? hit.t : g.rng || 80, 90);
    for (let t = 0.6; t < max; t += 0.22) {
      const x = ex + dx * t,
        y = ey + dy * t,
        z = ez + dz * t;
      if (getB(Math.floor(x), Math.floor(y), Math.floor(z)) === B.WATER) {
        splash(x, Math.floor(y) + 0.9, z, g.pel > 1 ? 1.3 : 1);
        break;
      }
    }
  }, 'respingo');
  return r;
};

/* ---------- 7) GRANADA E MOLOTOV ---------- */
item(300, 'Granada', { stack: 16 });
item(301, 'Coquetel molotov', { stack: 16 });
(function icons() {
  const mk = (fn) => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    fn(c.getContext('2d'));
    return c.toDataURL();
  };
  ICON[300] = mk((g) => {
    g.fillStyle = '#2f3b23';
    g.beginPath();
    g.ellipse(16, 19, 9, 10, 0, 0, 7);
    g.fill();
    g.fillStyle = '#45552f';
    for (let i = 0; i < 3; i++) g.fillRect(8, 13 + i * 5, 16, 1.5);
    g.fillStyle = '#777';
    g.fillRect(13, 5, 7, 5);
    g.strokeStyle = '#bbb';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(23, 8, 3.5, 0, 7);
    g.stroke();
    g.fillStyle = '#1d2416';
    g.fillRect(19, 7, 3, 12);
  });
  ICON[301] = mk((g) => {
    g.fillStyle = 'rgba(60,140,70,.85)';
    g.fillRect(10, 12, 12, 17);
    g.fillRect(13, 6, 6, 7);
    g.fillStyle = 'rgba(210,170,60,.9)';
    g.fillRect(11, 18, 10, 10);
    g.fillStyle = '#e8e0c8';
    g.fillRect(14, 1, 4, 6);
    g.fillStyle = '#ff9a20';
    g.beginPath();
    g.moveTo(16, -1);
    g.quadraticCurveTo(22, 4, 16, 8);
    g.quadraticCurveTo(11, 4, 16, -1);
    g.fill();
  });
})();
const PROJ = [],
  FIRES = [],
  THR = { cd: 0, held: false };
function throwIt(id, ex, ey, ez, dx, dy, dz) {
  const gr = id === 300,
    g = new THREE.Group();
  if (gr) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x34402a }),
    );
    b.scale.y = 1.15;
    g.add(b);
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.05, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x777777 }),
    );
    c.position.y = 0.11;
    g.add(c);
  } else {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.2, 10),
      new THREE.MeshBasicMaterial({ color: 0x3c8c46, transparent: true, opacity: 0.85 }),
    );
    g.add(b);
    const n = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.03, 0.08, 8),
      new THREE.MeshBasicMaterial({ color: 0x3c8c46 }),
    );
    n.position.y = 0.13;
    g.add(n);
    const r = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.07, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xe8e0c8 }),
    );
    r.position.y = 0.2;
    g.add(r);
  }
  SC.add(g);
  const sp = gr ? 15 : 16;
  PROJ.push({
    id,
    g,
    x: ex + dx * 0.5,
    y: ey + dy * 0.5 - 0.1,
    z: ez + dz * 0.5,
    vx: dx * sp + P.vx * 0.5,
    vy: dy * sp + 3.2,
    vz: dz * sp + P.vz * 0.5,
    t: 0,
    fuse: 3.1,
    spin: rr(8, 14),
  });
  P.swing = 1;
  MCARM.throwT = 0.35;
  if (AC) {
    burst(0.18, 900, 0.7, 0.08, 0, 'bandpass', SFXG, 400);
  }
}
function projTick(dt) {
  THR.cd -= dt;
  for (let i = PROJ.length - 1; i >= 0; i--) {
    const p = PROJ[i];
    p.t += dt;
    const gr = p.id === 300;
    let done = false;
    const n = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy, p.vz) * dt) / 0.2)),
      h = dt / n;
    for (let k = 0; k < n && !done; k++) {
      const inW = liquidAt(p.x, p.y, p.z) === 1;
      p.vy -= (inW ? 3 : 18) * h;
      if (inW) {
        const d = Math.exp(-3 * h);
        p.vx *= d;
        p.vz *= d;
        p.vy *= d;
        if (!p.inW) {
          p.inW = 1;
          splash(p.x, Math.floor(p.y) + 0.9, p.z, 0.8);
          if (!gr) {
            molotovWater(p);
            done = true;
            break;
          }
        }
      }
      const sol = (x, y, z) => solidAt(Math.floor(x), Math.floor(y), Math.floor(z));
      let nx = p.x + p.vx * h;
      if (sol(nx, p.y, p.z)) {
        if (!gr) {
          done = true;
          molotovHit(p);
          break;
        }
        p.vx *= -0.35;
        nx = p.x;
        if (AC && Math.abs(p.vx) > 1) tone(rr(900, 1300), 0.04, 'square', 0.04 * sndAt(p.x, p.y, p.z, 20), 0);
      }
      p.x = nx;
      let nz = p.z + p.vz * h;
      if (sol(p.x, p.y, nz)) {
        if (!gr) {
          done = true;
          molotovHit(p);
          break;
        }
        p.vz *= -0.35;
        nz = p.z;
      }
      p.z = nz;
      let ny = p.y + p.vy * h;
      if (sol(p.x, ny - 0.08, p.z)) {
        if (!gr) {
          done = true;
          molotovHit(p);
          break;
        }
        if (p.vy < -2 && AC) tone(rr(700, 1000), 0.05, 'square', 0.05 * sndAt(p.x, p.y, p.z, 20), 0);
        p.vy = Math.abs(p.vy) > 2 ? -p.vy * 0.32 : 0;
        p.vx *= 0.6;
        p.vz *= 0.6;
        ny = p.y;
      }
      p.y = ny;
      if (!gr)
        for (const m of MOBS)
          if (Math.hypot(m.x - p.x, m.y + (m.h || 1.6) / 2 - p.y, m.z - p.z) < (m.w || 0.8) * 0.7 + 0.3) {
            done = true;
            molotovHit(p);
            break;
          }
    }
    if (!done) {
      p.g.position.set(p.x, p.y, p.z);
      p.g.rotation.x += p.spin * dt * (p.vy === 0 ? 0.1 : 1);
      p.g.rotation.z += p.spin * 0.6 * dt * (p.vy === 0 ? 0.1 : 1);
      if (!gr && Math.random() < dt * 40)
        FXP.emit('add', {
          x: p.x,
          y: p.y + 0.22,
          z: p.z,
          vy: 0.6,
          life: 0.25,
          s0: 0.18,
          s1: 0.05,
          c0: [1, 0.8, 0.4],
          c1: [1, 0.3, 0.05],
          a0: 0.9,
          a1: 0,
        });
      if (gr) {
        p.fuse -= dt;
        if (p.fuse <= 0) {
          done = true;
          grenadeBoom(p);
        }
      }
      if (p.t > 14) done = true;
    }
    if (done) {
      SC.remove(p.g);
      PROJ.splice(i, 1);
    }
  }
}
function grenadeBoom(p) {
  const { x, y, z } = p,
    uw = liquidAt(x, y, z) === 1 || getB(Math.floor(x), Math.floor(y) + 1, Math.floor(z)) === B.WATER;
  if (uw) {
    let sy = Math.floor(y);
    while (getB(Math.floor(x), sy + 1, Math.floor(z)) === B.WATER && sy < WH - 2) sy++;
    waterColumn(x, sy + 0.95, z);
    return;
  }
  explode(x, y, z, 3.2, 0.9);
  FXP.light(x, y + 1, z, 5, [1, 0.62, 0.3], 0.45, 0);
  FXP.emit('add', { x, y: y + 0.5, z, life: 0.14, s0: 7, s1: 10, c0: [1, 0.95, 0.8], a0: 1, a1: 0 });
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * 6.283,
      e = Math.random() * 1.3,
      s = rr(3, 8);
    FXP.emit('add', {
      x,
      y: y + 0.4,
      z,
      vx: Math.cos(a) * Math.cos(e) * s,
      vy: Math.sin(e) * s + 1,
      vz: Math.sin(a) * Math.cos(e) * s,
      dr: 3,
      life: rr(0.35, 0.75),
      s0: rr(1, 1.8),
      s1: rr(1.8, 3),
      c0: [1, 0.9, 0.6],
      c1: [0.9, 0.25, 0.04],
      a0: 1,
      a1: 0,
    });
  }
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * 6.283,
      s = rr(5, 14);
    FXP.emit('add', {
      x,
      y: y + 0.3,
      z,
      vx: Math.cos(a) * s,
      vy: rr(3, 10),
      vz: Math.sin(a) * s,
      g: 16,
      life: rr(0.6, 1.4),
      s0: 0.08,
      s1: 0.04,
      c0: [1, 0.8, 0.4],
      c1: [1, 0.3, 0],
      a0: 1,
      a1: 0.2,
    });
  }
  for (let i = 0; i < 34; i++) {
    const a = Math.random() * 6.283,
      s = rr(0.4, 2.4);
    FXP.emit('nrm', {
      x: x + rr(-0.6, 0.6),
      y: y + rr(0.2, 1.4),
      z: z + rr(-0.6, 0.6),
      vx: Math.cos(a) * s,
      vz: Math.sin(a) * s,
      vy: rr(1.2, 3.4),
      up: 0.2,
      dr: 0.6,
      life: rr(3, 5.5),
      s0: rr(1.2, 2),
      s1: rr(4, 6.5),
      c0: [0.22, 0.21, 0.2],
      c1: [0.42, 0.41, 0.4],
      a0: 0.65,
      a1: 0,
    });
  }
  FXP.ring(x, y + 0.05, z, 0.5, 7, 0.5, 0.5);
  for (const m of MOBS.slice()) {
    const d = Math.hypot(m.x - x, m.y - y, m.z - z);
    if (d < 5.5) {
      hurtMob(m, Math.round(20 * (1 - d / 5.5)) + 2, (m.x - x) / (d || 1), (m.z - z) / (d || 1));
      FXP.fireOn(m, 1.5);
    }
  }
  if (typeof CITY !== 'undefined' && CITY.npc)
    for (const n of CITY.npc) {
      const d = Math.hypot(n.x - x, n.z - z);
      if (d < 5.5 && !n.dead) hurtMob(n, 20, (n.x - x) / (d || 1), (n.z - z) / (d || 1));
    }
}
function molotovWater(p) {
  for (let i = 0; i < 14; i++)
    FXP.emit('nrm', {
      x: p.x,
      y: Math.floor(p.y) + 1,
      z: p.z,
      vx: rr(-0.5, 0.5),
      vz: rr(-0.5, 0.5),
      vy: rr(1, 2.5),
      dr: 0.8,
      life: rr(1.5, 2.5),
      s0: 0.5,
      s1: 1.8,
      c0: [0.95, 0.95, 0.95],
      a0: 0.45,
      a1: 0,
    });
  const v = sndAt(p.x, p.y, p.z, 28);
  if (v && AC) burst(0.9, 3500, 0.5, 0.12 * v, 0, 'highpass', SFXG, 1500);
}
function molotovHit(p) {
  const v = sndAt(p.x, p.y, p.z, 40);
  if (v && AC) {
    for (let i = 0; i < 6; i++) tone(rr(2500, 5200), rr(0.05, 0.14), 'triangle', 0.05 * v, i * 0.02);
    burst(0.25, 4200, 1, 0.18 * v, 0, 'highpass', SFXG);
    burst(0.7, 500, 0.6, 0.3 * v, 0.05, 'lowpass', SFXG, 120);
  }
  for (let i = 0; i < 14; i++)
    FXP.emit('nrm', {
      x: p.x,
      y: p.y,
      z: p.z,
      vx: rr(-3, 3),
      vy: rr(1, 4),
      vz: rr(-3, 3),
      g: 16,
      life: 0.8,
      s0: 0.06,
      s1: 0.04,
      c0: [0.6, 0.9, 0.6],
      a0: 0.9,
      a1: 0.3,
    });
  const cx = Math.floor(p.x),
    cz = Math.floor(p.z);
  let cy = Math.floor(p.y);
  for (let k = 0; k < 4 && solidAt(cx, cy, cz); k++) cy++;
  const cells = [];
  for (let dz = -3; dz <= 3; dz++)
    for (let dx = -3; dx <= 3; dx++) {
      const r = Math.hypot(dx, dz);
      if (r > 2.7 || Math.random() < r / 5) continue;
      let y = -1;
      for (let k = 2; k >= -3; k--) {
        const yy = cy + k;
        if (!solidAt(cx + dx, yy, cz + dz) && solidAt(cx + dx, yy - 1, cz + dz)) {
          y = yy;
          break;
        }
      }
      if (y < 0) continue;
      const b = getB(cx + dx, y, cz + dz);
      if (b > 0 && BD[b] && BD[b].cross) setB(cx + dx, y, cz + dz, 0);
      if (getB(cx + dx, y, cz + dz) === B.WATER) continue;
      cells.push([cx + dx + 0.5, y, cz + dz + 0.5, rr(0.6, 1.15)]);
    }
  if (!cells.length) return;
  const F = { x: p.x, y: cy, z: p.z, cells, t: 0, life: rr(9, 12), dmgT: 0 };
  if (AC) {
    try {
      const s = AC.createBufferSource();
      s.buffer = NB.brown || NB.white;
      s.loop = true;
      const f = AC.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 700;
      f.Q.value = 0.5;
      const g = AC.createGain();
      g.gain.value = 0;
      s.connect(f);
      f.connect(g);
      g.connect(SFXG);
      s.start();
      F.snd = { s, g };
    } catch (e) {}
  }
  FIRES.push(F);
  for (const c of cells)
    for (let i = 0; i < 5; i++)
      FXP.emit('add', {
        x: c[0] + rr(-0.4, 0.4),
        y: c[1] + 0.1,
        z: c[2] + rr(-0.4, 0.4),
        vy: rr(2, 4),
        life: 0.5,
        s0: 1.3,
        s1: 0.4,
        c0: [1, 0.95, 0.7],
        c1: [1, 0.35, 0.05],
        a0: 1,
        a1: 0,
      });
}
function fireTick(dt) {
  for (let i = FIRES.length - 1; i >= 0; i--) {
    const F = FIRES[i];
    F.t += dt;
    const k = F.t < 0.6 ? F.t / 0.6 : F.t > F.life - 2 ? Math.max(0, (F.life - F.t) / 2) : 1;
    for (const c of F.cells) {
      const rate = 22 * k * c[3];
      for (let j = 0; j < rate * dt + Math.random() * 0.5; j++) {
        const ox = rr(-0.42, 0.42),
          oz = rr(-0.42, 0.42),
          big = Math.random() < 0.35;
        FXP.emit('add', {
          x: c[0] + ox,
          y: c[1] + rr(0, 0.15),
          z: c[2] + oz,
          vx: ox * 0.3 + rr(-0.15, 0.15),
          vz: oz * 0.3 + rr(-0.15, 0.15),
          vy: rr(1.3, 2.6),
          up: 0.8,
          life: rr(0.45, 0.9),
          s0: big ? rr(0.9, 1.3) : rr(0.5, 0.8),
          s1: 0.12,
          c0: [1, 0.92, 0.62],
          c1: [0.95, 0.22, 0.03],
          a0: 0.95,
          a1: 0,
        });
      }
      if (Math.random() < dt * 3.2 * k)
        FXP.emit('nrm', {
          x: c[0] + rr(-0.3, 0.3),
          y: c[1] + 1.2,
          z: c[2] + rr(-0.3, 0.3),
          vx: rr(-0.3, 0.3),
          vz: rr(-0.3, 0.3),
          vy: rr(1.2, 2.2),
          up: 0.15,
          dr: 0.4,
          life: rr(2.5, 4),
          s0: 0.7,
          s1: 2.6,
          c0: [0.16, 0.15, 0.14],
          c1: [0.35, 0.34, 0.33],
          a0: 0.45,
          a1: 0,
        });
      if (Math.random() < dt * 1.4 * k)
        FXP.emit('add', {
          x: c[0],
          y: c[1] + 0.4,
          z: c[2],
          vx: rr(-0.8, 0.8),
          vz: rr(-0.8, 0.8),
          vy: rr(2.5, 5),
          g: 2,
          life: rr(1, 2),
          s0: 0.07,
          s1: 0.03,
          c0: [1, 0.75, 0.3],
          c1: [1, 0.35, 0],
          a0: 1,
          a1: 0.3,
        });
    }
    if (!F.lt || F.lt.t >= F.lt.life) {
      F.lt = { x: F.x, y: F.y + 1.2, z: F.z, i: 2.6, c: [1, 0.55, 0.22], t: 0, life: 999, flick: 1 };
      FXP.S.dyn.push(F.lt);
    }
    F.lt.i = 2.6 * k;
    if (F.snd) {
      const v = sndAt(F.x, F.y, F.z, 26) * k;
      F.snd.g.gain.setTargetAtTime(0.22 * v, AC.currentTime, 0.2);
      if (v > 0 && Math.random() < dt * 9)
        burst(0.03, rr(1500, 4000), 2, 0.08 * v * Math.random(), 0, 'bandpass', SFXG);
    }
    F.dmgT -= dt;
    if (F.dmgT <= 0 && k > 0.2) {
      F.dmgT = 0.5;
      for (const m of MOBS.slice())
        for (const c of F.cells)
          if (Math.abs(m.x - c[0]) < 0.8 && Math.abs(m.z - c[2]) < 0.8 && Math.abs(m.y - c[1]) < 1.5) {
            hurtMob(m, 2, 0, 0);
            FXP.fireOn(m, 4);
            break;
          }
      for (const c of F.cells)
        if (Math.abs(P.x - c[0]) < 0.75 && Math.abs(P.z - c[2]) < 0.75 && Math.abs(P.y - c[1]) < 1.3) {
          hurtPlayer(2, 0, 0);
          break;
        }
    }
    if (F.t >= F.life) {
      if (F.snd) {
        try {
          F.snd.s.stop();
        } catch (e) {}
      }
      F.lt.life = 0;
      FIRES.splice(i, 1);
    }
  }
}
const _gt11 = gunTick;
gunTick = function (dt, ex, ey, ez, dx, dy, dz) {
  const s = heldItem();
  if (s && (s.id === 300 || s.id === 301)) {
    if (inp.hold && !THR.held && THR.cd <= 0 && !P.dead) {
      throwIt(s.id, ex, ey, ez, dx, dy, dz);
      THR.cd = 0.55;
      if (G.mode !== 'creative') {
        s.n--;
        if (s.n <= 0) P.inv[G.hot || 0] = null;
        hudKey = '';
      }
    }
    THR.held = inp.hold;
    return true;
  }
  THR.held = false;
  return _gt11.apply(this, arguments);
};

/* ---------- 8) BRAÇO EM PRIMEIRA PESSOA (estilo Minecraft): bate, quebra bloco, coloca, arremessa ---------- */
const MCARM = { g: null, ph: 0, throwT: 0, bob: 0, mat: null };
function armBuild() {
  if (MCARM.g || !CAM) return;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 48;
  const x = c.getContext('2d');
  for (let y = 0; y < 48; y++)
    for (let i = 0; i < 16; i++) {
      const sleeve = y < 20,
        n = (Math.sin(i * 12.9 + y * 78.2) * 43758.5) % 1,
        v = Math.abs(n) * 0.08;
      let col;
      if (sleeve) col = [46 + v * 120, 92 + v * 120, 170 + v * 90];
      else col = [226 - v * 160, 170 - v * 160, 132 - v * 140];
      if (y === 20 || y === 21) col = sleeve ? [36, 74, 140] : [200, 150, 116];
      x.fillStyle = `rgb(${col.map((q) => q | 0).join(',')})`;
      x.fillRect(i, y, 1, 1);
    }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  MCARM.mat = new THREE.MeshBasicMaterial({ map: tex, depthTest: false });
  const geo = new THREE.BoxGeometry(0.2, 0.2, 0.78);
  geo.translate(0, 0, 0.27);
  /* UV do braço: manga perto do ombro, mão na ponta */
  const m = new THREE.Mesh(geo, MCARM.mat);
  m.renderOrder = 998;
  const g = new THREE.Group();
  g.add(m);
  CAM.add(g);
  MCARM.g = g;
  MCARM.m = m;
}
function armUpdate(dt) {
  if (!MCARM.g) {
    if (G.run && CAM) armBuild();
    return;
  }
  const s = heldItem(),
    gun = s && GUNS[s.id];
  const third = typeof DRV !== 'undefined' && DRV && DRV.v;
  const show =
    G.run &&
    !P.dead &&
    !gun &&
    !third &&
    G.mode !== 'spectator' &&
    !G.ui &&
    !(typeof GS !== 'undefined' && GS.ads);
  MCARM.g.visible = show;
  if (!show) return;
  const mine = typeof mining !== 'undefined' && mining && inp.hold;
  if (mine || P.swing > 0.05 || MCARM.ph > 0) {
    MCARM.ph += dt / 0.28;
    if (MCARM.ph >= 1) MCARM.ph = mine || P.swing > 0.7 ? MCARM.ph % 1 : 0;
  }
  MCARM.throwT = Math.max(0, MCARM.throwT - dt);
  const t = MCARM.ph,
    s1 = Math.sin(t * t * Math.PI),
    s2 = Math.sin(Math.sqrt(t) * Math.PI),
    tw = MCARM.throwT > 0 ? Math.sin((1 - MCARM.throwT / 0.35) * Math.PI) : 0;
  const sp = Math.hypot(P.vx, P.vz);
  MCARM.bob += dt * sp * 1.9;
  const bx = Math.sin(MCARM.bob) * Math.min(0.035, sp * 0.006),
    by = -Math.abs(Math.cos(MCARM.bob)) * Math.min(0.03, sp * 0.005);
  const holding = !!s;
  MCARM.g.position.set(
    0.5 - s2 * 0.2 + bx,
    -0.52 + s2 * 0.13 + by + (holding ? 0.02 : 0) - tw * 0.05,
    -0.6 - s1 * 0.12 - tw * 0.15,
  );
  MCARM.g.rotation.set(-0.25 - s1 * 0.75 - tw * 1.1, 0.3 - s2 * 0.55, -0.12 + s2 * 0.25, 'YXZ');
  const day = daylight(),
    open = skyB(Math.floor(P.x), Math.floor(P.y + 1.6), Math.floor(P.z)),
    k = open ? Math.max(0.22, day) : Math.max(0.42, 0.35 + 0.45 * day);
  MCARM.mat.color.r = MCARM.mat.color.g = MCARM.mat.color.b = k;
  if (heldG && holding) {
    MCARM.g.updateMatrix();
    const hp = new THREE.Vector3(0.02, 0.13, -0.12).applyMatrix4(MCARM.g.matrix);
    heldG.position.copy(hp);
    heldG.quaternion.copy(MCARM.g.quaternion);
    heldG.rotateY(-0.75);
    heldG.rotateX(0.15);
    heldG.scale.setScalar(BD[s.id] ? 0.9 : 1);
  }
}
const _ucam11 = updCamera;
updCamera = function () {
  _ucam11.apply(this, arguments);
  MXsafe(
    () => armUpdate(Math.min(0.05, (performance.now() - (MCARM.lt || performance.now())) / 1000)),
    'braço',
  );
  MCARM.lt = performance.now();
};

/* ---------- 9) OPÇÕES GRÁFICAS: textura, resolução, FPS, iluminação, sombras ---------- */
let ATL0 = null,
  BASEDPR = 0;
function texQuality(q) {
  if (!ATL0) {
    ATL0 = document.createElement('canvas');
    ATL0.width = ATL.width;
    ATL0.height = ATL.height;
    ATL0.getContext('2d').drawImage(ATL, 0, 0);
  }
  const g = ATL.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, ATL.width, ATL.height);
  if (q === 'high' || !q) g.drawImage(ATL0, 0, 0);
  else {
    const s = q === 'low' ? 2 : 4,
      t = document.createElement('canvas');
    t.width = ATL.width / s;
    t.height = ATL.height / s;
    const tg = t.getContext('2d');
    tg.imageSmoothingEnabled = true;
    tg.drawImage(ATL0, 0, 0, t.width, t.height);
    g.drawImage(t, 0, 0, ATL.width, ATL.height);
  }
  if (typeof ATLAS_TEX !== 'undefined') ATLAS_TEX.needsUpdate = true;
  if (FX && FX.U && FX.U.uBump) FX.U.uBump.value = q === 'min' ? 0 : q === 'low' ? 1.2 : 2.2;
}
function resScale(v) {
  if (!R) return;
  if (!BASEDPR) BASEDPR = R.getPixelRatio();
  const r = v === 'auto' || !v ? 1 : +v;
  R.setPixelRatio(BASEDPR * r);
  if (typeof resize === 'function') resize();
  if (FX && FX.ready && FX.on && FX.alloc) FX.alloc();
}
function relightAll() {
  for (const c of chunks.values()) c.dirty = true;
}
function gfxApply(first) {
  texQuality(CFG.tex || 'high');
  resScale(CFG.res || 'auto');
  if (!first) {
    if (FX && FX.ready) FX.setQuality(CFG.q || 'auto');
    relightAll();
  }
}
function gfxUI() {
  const ref = document.getElementById('tFps');
  if (!ref || document.getElementById('gTex')) return;
  const lab = ref.closest('label');
  const rows = [
    [
      'gTex',
      'Texturas',
      'tex',
      [
        ['high', 'Alta'],
        ['low', 'Mínima'],
        ['min', 'Baixo'],
      ],
    ],
    [
      'gRes',
      'Resolução',
      'res',
      [
        ['auto', 'Automática'],
        ['1', '100%'],
        ['.75', '75%'],
        ['.5', '50%'],
      ],
    ],
    [
      'gFps',
      'Limite de FPS',
      'fpsCap',
      [
        ['0', 'Sem limite'],
        ['30', '30 FPS'],
        ['60', '60 FPS'],
        ['90', '90 FPS'],
      ],
    ],
    [
      'gLit',
      'Iluminação',
      'lit',
      [
        ['real', 'simple'],
        ['simple', 'realista'],
      ],
    ],
    [
      'gSh',
      'Sombras',
      'shq',
      [
        ['auto', 'Usar sombra da qualidade gráfica'],
        ['off', 'Desativar sombras'],
      ],
    ],
  ];
  let after = lab;
  for (const [id, txt, key, opts] of rows) {
    const l = document.createElement('label');
    l.className = 'f';
    l.innerHTML = `${txt} <select id="${id}">${opts.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`;
    after.after(l);
    after = l;
    const sel = l.querySelector('select');
    // Migra configurações antigas de resolução para o modo automático.
    if (key === 'shq' && !['auto', 'off'].includes(String(CFG.shq))) CFG.shq = 'auto';
    sel.value = String(CFG[key] == null ? opts[0][0] : CFG[key]);
    sel.onchange = () => {
      CFG[key] = sel.value;
      saveCfg();
      SND.click && SND.click();
      if (key === 'tex') texQuality(sel.value);
      else if (key === 'res') resScale(sel.value);
      else if (key === 'lit') relightAll();
      else if (key === 'shq') {
        if (FX && FX.ready) FX.setQuality(CFG.q || 'auto');
      }
      toast(txt + ': ' + sel.options[sel.selectedIndex].text);
    };
  }
}
function gfxBoot() {
  if (typeof R === 'undefined' || !R || !document.getElementById('tFps')) {
    setTimeout(gfxBoot, 400);
    return;
  }
  MXsafe(() => {
    gfxUI();
    gfxApply(true);
  }, 'gráficos');
}
setTimeout(gfxBoot, 300);

/* ---------- 10) CÉU: fase da lua ---------- */
let moonDay = 0,
  lastTod = 0;
function moonTick() {
  if (G.tod < lastTod - 0.5) moonDay++;
  lastTod = G.tod;
  const ph = ((moonDay % 8) + G.tod) / 8;
  if (FX && FX.U && FX.U.uMoonPh) FX.U.uMoonPh.value = ph;
}

/* ---------- 11) ligações ---------- */
LIVE.push(
  [dawnTick, 'amanhecer'],
  [cullTick, 'culling'],
  [
    (dt) => {
      projTick(dt);
      fireTick(dt);
      FXP.mobFire(dt);
      FXP.upd(dt);
    },
    'efeitos',
  ],
  [moonTick, 'lua'],
);
function mx11UI() {
  const ch = document.getElementById('cGuns');
  if (ch && !document.getElementById('cGren')) {
    const mk = (id, txt, item) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = id;
      b.textContent = txt;
      b.onclick = () => {
        give(item, 16);
        hudKey = '';
        modMsg(txt.slice(2) + ' no inventário — toque/clique para arremessar');
      };
      return b;
    };
    ch.parentNode.insertBefore(mk('cGren', '💣 Granadas x16', 300), ch.nextSibling);
    ch.parentNode.insertBefore(mk('cMolo', '🔥 Molotovs x16', 301), ch.nextSibling);
  }
  if (!ch) setTimeout(() => MXsafe(mx11UI, 'granada-ui'), 500);
}
setTimeout(() => MXsafe(mx11UI, 'granada-ui'), 500);

/* ---------- 12) VEGETAÇÃO MAIS REAL: ipês floridos, campos de flores, capim alto, folhas caídas ---------- */
function treeIpe(wx, h, wz, setB, lf) {
  const th = 5 + Math.floor(ih(wx, 71, wz) * 3),
    dx = ih(wx, 72, wz) < 0.5 ? 1 : -1;
  let x = wx;
  for (let k = 1; k <= th; k++) {
    if (k === th - 1 && ih(wx, 73, wz) < 0.5) x += dx;
    setB(x, h + k, wz, B.LOG);
  }
  const R = 3 + ih(wx, 74, wz) * 0.8,
    top = h + th;
  for (let dy = -1; dy <= 2; dy++)
    for (let dz = -4; dz <= 4; dz++)
      for (let ddx = -4; ddx <= 4; ddx++) {
        const q = (ddx * ddx + dz * dz) / (R * R) + ((dy - 0.4) * (dy - 0.4)) / 2.4;
        if (q > 1 + (ih(x + ddx, top + dy + 90, wz + dz) - 0.5) * 0.5) continue;
        if (ih(x + ddx, top + dy + 91, wz + dz) < 0.12) continue;
        setB(x + ddx, top + dy, wz + dz, lf, true);
      }
  for (const [a, c] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    if (ih(x + a, 75, wz + c) < 0.6) {
      setB(x + a, top - 1, wz + c, B.LOG);
      setB(x + a * 2, top, wz + c * 2, B.LOG);
    }
}
const FLW = () => [B.FLOWER_W, B.FLOWER_PU, B.FLOWER_B, B.FLOWER_Y, B.FLOWER_R];
const _veg11 = vegGen;
vegGen = function (d, ox, oz, col, setB) {
  _veg11(d, ox, oz, col, setB);
  /* ipês (inclusive vindos dos pedaços vizinhos) */
  for (let wz = oz - 5; wz < oz + CH + 5; wz++)
    for (let wx = ox - 5; wx < ox + CH + 5; wx++) {
      if (ih(wx, 70, wz) > 0.0022) continue;
      if (Math.max(Math.abs(wx - HM.x), Math.abs(wz - HM.z)) <= HM.R + 8) continue;
      const inside = wx >= ox && wx < ox + CH && wz >= oz && wz < oz + CH,
        c = inside ? col[wx - ox + (wz - oz) * 16] : wbio(wx, wz);
      if (c.ocean || c.beach || c.desert || c.cold || c.mount || c.jungle || c.sk || c.forest) continue;
      if ((c.h === CITY_H && cityK(wx, wz) > 0.2) || farmOf(wx, wz)) continue;
      treeIpe(wx, c.h, wz, setB, ih(wx, 76, wz) < 0.62 ? B.IPE_Y : B.IPE_P);
    }
  /* chão: flores em manchas, capim alto, folhas caídas embaixo das árvores */
  for (let z = 0; z < CH; z++)
    for (let x = 0; x < CH; x++) {
      const c = col[x + z * 16];
      if (c.ocean || c.beach || c.desert || c.cold || c.mount || c.sk || c.home) continue;
      const wx = ox + x,
        wz = oz + z;
      if ((c.h === CITY_H && cityK(wx, wz) > 0.2) || farmOf(wx, wz)) continue;
      const h = c.h,
        top = d[x + z * 16 + h * 256];
      if (h + 2 >= WH) continue;
      const ab = d[x + z * 16 + (h + 1) * 256];
      if (top !== B.GRASS && top !== B.GRASS_DRY) continue;
      let canopy = false;
      for (let y = h + 3; y < Math.min(WH, h + 14); y++) {
        const b = d[x + z * 16 + y * 256];
        if (b && BD[b] && BD[b].lf) {
          canopy = true;
          break;
        }
      }
      if (ab !== 0 && !(ab === B.TALLGRASS && canopy)) continue;
      const q = ih(wx, 61, wz);
      if (canopy) {
        if (q < 0.42) d[x + z * 16 + (h + 1) * 256] = B.LITTER;
        continue;
      }
      if (ab !== 0) continue;
      const mead = fbm(wx * 0.045 + 77, wz * 0.045 - 33, 2);
      if (!c.sav && mead > 0.6) {
        if (q < 0.5) {
          const k = Math.floor(fbm(wx * 0.15 - 11, wz * 0.15 + 5, 1) * 5 * 1.6) % 5;
          d[x + z * 16 + (h + 1) * 256] = FLW()[Math.max(0, k)];
        } else if (q < 0.8) d[x + z * 16 + (h + 1) * 256] = q < 0.66 ? B.GRASS_T : B.TALLGRASS;
      } else if (c.sav) {
        if (q < 0.1) d[x + z * 16 + (h + 1) * 256] = B.GRASS_T;
      } else {
        if (q < 0.16) d[x + z * 16 + (h + 1) * 256] = B.TALLGRASS;
        else if (q < 0.25) d[x + z * 16 + (h + 1) * 256] = B.GRASS_T;
        else if (q < 0.258) d[x + z * 16 + (h + 1) * 256] = FLW()[Math.floor(ih(wx, 64, wz) * 5)];
      }
    }
};
