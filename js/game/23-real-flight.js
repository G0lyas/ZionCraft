'use strict';
/* ================= VOO DE VERDADE: aviões fazem curvas inclinando a asa, sobem e descem, deixam rastro; helicópteros patrulham, circulam, pairam e iluminam à noite ================= */
const AIR2 = [];
let air2T = 90;
function trail() {
  const n = 60,
    pos = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setDrawRange(0, 0);
  const l = new THREE.Line(
    geo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      fog: false,
      depthWrite: false,
    }),
  );
  l.frustumCulled = false;
  SC.add(l);
  return { l, pts: [], n };
}
function trailPush(T, p) {
  T.pts.unshift(p.clone());
  if (T.pts.length > T.n) T.pts.pop();
  const a = T.l.geometry.attributes.position.array,
    c = T.l.geometry.attributes.color.array;
  T.pts.forEach((q, i) => {
    a[i * 3] = q.x;
    a[i * 3 + 1] = q.y;
    a[i * 3 + 2] = q.z;
    const k = 1 - i / T.n;
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k;
  });
  T.l.geometry.attributes.position.needsUpdate = true;
  T.l.geometry.attributes.color.needsUpdate = true;
  T.l.geometry.setDrawRange(0, T.pts.length);
}
function mkSearch() {
  const g = new THREE.Group();
  const cm = new THREE.MeshBasicMaterial({
    color: 0xfff6d8,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4, 1, 24, 1, true), cm);
  cone.geometry.translate(0, -0.5, 0);
  g.add(cone);
  const sp = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfff2c0,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sp.rotation.x = -Math.PI / 2;
  SC.add(g);
  SC.add(sp);
  return { g, cone, sp };
}
const groundAt = (x, z) => {
  const g = groundY(x, z);
  return g > 1 ? g : SEA;
};
function newAir() {
  const r = Math.random(),
    city = cityK(P.x, P.z) > 0.5,
    night = daylight() < 0.35;
  let kind = city
    ? r < 0.7
      ? 'heli'
      : r < 0.88
        ? 'jet'
        : 'prop'
    : r < 0.06
      ? 'heli'
      : r < 0.7
        ? 'jet'
        : 'prop';
  const police = kind === 'heli' && (night && city ? Math.random() < 0.7 : Math.random() < 0.2);
  const a = rr(0, 6.28),
    R = kind === 'heli' ? 160 : 230,
    x = P.x + Math.cos(a) * R,
    z = P.z + Math.sin(a) * R,
    hd = a + Math.PI + rr(-0.4, 0.4);
  const mkOne = (ox, oz) => {
    const g = kind === 'heli' ? (police ? mkPoliceHeli() : mkHeli()) : mkPlane(kind);
    g.rotation.order = 'YXZ';
    SC.add(g);
    const A = {
      kind,
      g,
      police,
      pos: new THREE.Vector3(
        x + ox,
        kind === 'jet'
          ? Math.max(SEA, P.y) + rr(125, 160)
          : kind === 'prop'
            ? Math.max(SEA, P.y) + rr(70, 95)
            : groundAt(x, z) + 30,
        z + oz,
      ),
      hd,
      sp: kind === 'jet' ? 46 : kind === 'prop' ? 26 : 0,
      roll: 0,
      pitch: 0,
      t: 0,
      vy: 0,
      vel: new THREE.Vector3(),
      snd: airSound(kind),
      mode: 'in',
    };
    const side = rr(-1, 1) * 60;
    A.wp = [new THREE.Vector3(P.x + Math.cos(hd + 1.57) * side, 0, P.z + Math.sin(hd + 1.57) * side)];
    if (kind !== 'heli')
      A.wp.push(
        new THREE.Vector3(
          P.x + Math.sin(hd + rr(-0.8, 0.8)) * 400,
          0,
          P.z + Math.cos(hd + rr(-0.8, 0.8)) * 400,
        ),
      );
    A.cruise = A.pos.y;
    if (kind === 'jet') A.tr = [trail(), trail()];
    if (police) A.sl = mkSearch();
    if (kind === 'heli') {
      A.focus = city
        ? new THREE.Vector3(P.x + rr(-30, 30), 0, P.z + rr(-30, 30))
        : new THREE.Vector3(P.x, 0, P.z);
      A.orbR = rr(26, 42);
      A.dir = Math.random() < 0.5 ? 1 : -1;
    }
    AIR2.push(A);
    return A;
  };
  mkOne(0, 0);
  if (kind === 'jet' && Math.random() < 0.25) {
    mkOne(-14, -16);
    mkOne(14, -16);
  }
}
function mkPoliceHeli() {
  const g = mkHeli();
  let k = 0;
  g.traverse((o) => {
    if (o.isMesh && o.material && o.material.color && k < 2) {
      o.material = o.material.clone();
      o.material.color.setHex(k ? 0xf2f2f2 : 0x111418);
      k++;
    }
  });
  const L = [];
  for (const [c, x] of [
    [0xff2020, -0.5],
    [0x2050ff, 0.5],
  ]) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTex(),
        color: c,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        fog: false,
      }),
    );
    s.position.set(x, 1.05, -0.6);
    s.scale.setScalar(2.2);
    g.add(s);
    L.push(s);
  }
  g.userData.pl = L;
  return g;
}
function airTick2(dt) {
  air2T -= dt;
  if (air2T <= 0 && !G.dim) {
    {
      const nT = +(CFG.dPlanes == null ? 1 : CFG.dPlanes) + +(CFG.dHelis == null ? 1 : CFG.dHelis);
      air2T = rr(150, 320) / Math.max(1, nT);
      if (AIR2.length < nT) newAir();
    }
  }
  for (let i = AIR2.length - 1; i >= 0; i--) {
    const A = AIR2[i];
    A.t += dt;
    const p = A.pos;
    if (A.kind !== 'heli') {
      /* avião: segue os pontos de rota com curva inclinada, desvia de montanha */
      const wp = A.wp[0];
      let des = A.hd;
      if (wp) {
        des = Math.atan2(wp.x - p.x, wp.z - p.z);
        if (Math.hypot(wp.x - p.x, wp.z - p.z) < 40) A.wp.shift();
      }
      const mt = A.kind === 'jet' ? 0.22 : 0.35,
        turn = clamp(ang(des - A.hd), -mt * dt, mt * dt);
      A.hd += turn;
      A.roll += (clamp((turn / dt) * 1.6, -0.7, 0.7) - A.roll) * Math.min(1, dt * 1.5);
      const ahead = groundAt(p.x + Math.sin(A.hd) * 60, p.z + Math.cos(A.hd) * 60),
        tgt = Math.max(A.cruise, ahead + 35);
      A.vy += (clamp((tgt - p.y) * 0.25, -4, 6) - A.vy) * Math.min(1, dt * 0.8);
      p.y += A.vy * dt;
      A.pitch = Math.atan2(A.vy, A.sp);
      p.x += Math.sin(A.hd) * A.sp * dt;
      p.z += Math.cos(A.hd) * A.sp * dt;
      A.g.rotation.set(-A.pitch, A.hd, -A.roll);
      if (A.g.userData.prop) A.g.userData.prop.rotation.z += dt * 45;
      if (A.tr) {
        A.trT = (A.trT || 0) - dt;
        if (A.trT <= 0) {
          A.trT = 0.25;
          A.g.updateMatrixWorld(true);
          for (const [k, s] of [
            [0, -1],
            [1, 1],
          ])
            trailPush(A.tr[k], new THREE.Vector3(s * 3.4, -0.8, -1).applyMatrix4(A.g.matrixWorld));
        }
      }
    } else {
      /* helicóptero: chega, circula, paira olhando para você e vai embora */
      const night = daylight() < 0.35;
      if (A.police && night) A.focus.set(P.x, 0, P.z);
      if (A.mode === 'in' && Math.hypot(A.focus.x - p.x, A.focus.z - p.z) < A.orbR + 6) {
        A.mode = 'orbit';
        A.mT = rr(25, 45);
      }
      if (A.mode === 'orbit') {
        A.mT -= dt;
        if (A.mT <= 0) {
          A.mode = Math.random() < 0.6 ? 'hover' : 'out';
          A.mT = rr(8, 14);
          if (A.mode === 'out') A.exit = A.hd + rr(-1, 1);
        }
      }
      if (A.mode === 'hover') {
        A.mT -= dt;
        if (A.mT <= 0) {
          A.mode = A.police && night ? 'orbit' : 'out';
          A.mT = rr(20, 30);
          A.exit = A.hd;
        }
      }
      let dv = new THREE.Vector3();
      if (A.mode === 'in') {
        dv.set(A.focus.x - p.x, 0, A.focus.z - p.z).setLength(17);
      } else if (A.mode === 'orbit') {
        const rx = p.x - A.focus.x,
          rz = p.z - A.focus.z,
          rl = Math.hypot(rx, rz) || 1;
        dv.set((-rz / rl) * A.dir, 0, (rx / rl) * A.dir)
          .multiplyScalar(11)
          .add(new THREE.Vector3(-rx / rl, 0, -rz / rl).multiplyScalar((rl - A.orbR) * 0.6));
      } else if (A.mode === 'out') {
        dv.set(Math.sin(A.exit), 0, Math.cos(A.exit)).multiplyScalar(20);
      }
      const acc = dv.sub(new THREE.Vector3(A.vel.x, 0, A.vel.z)),
        al = Math.hypot(acc.x, acc.y, acc.z),
        amax = 6 * dt;
      if (al > amax) acc.multiplyScalar(amax / al);
      A.vel.x += acc.x;
      A.vel.z += acc.z;
      let gmax = groundAt(p.x, p.z);
      for (const k of [8, 18])
        gmax = Math.max(
          gmax,
          groundAt(
            p.x + (A.vel.x / (Math.hypot(A.vel.x, A.vel.z) || 1)) * k,
            p.z + (A.vel.z / (Math.hypot(A.vel.x, A.vel.z) || 1)) * k,
          ),
        );
      const tgt =
        Math.max(gmax + (A.mode === 'hover' ? 20 : 24), A.police ? gmax + 22 : 0) + Math.sin(A.t * 0.5) * 1.5;
      A.vel.y += (clamp((tgt - p.y) * 0.7, -4, 5) - A.vel.y) * Math.min(1, dt * 1.2);
      p.addScaledVector(A.vel, dt);
      const hs = Math.hypot(A.vel.x, A.vel.z);
      let face = hs > 2 ? Math.atan2(A.vel.x, A.vel.z) : A.hd;
      if (A.mode === 'hover') face = Math.atan2(P.x - p.x, P.z - p.z);
      A.hd += clamp(ang(face - A.hd), -1.1 * dt, 1.1 * dt);
      const fw = A.vel.x * Math.sin(A.hd) + A.vel.z * Math.cos(A.hd),
        lat = A.vel.x * Math.cos(A.hd) - A.vel.z * Math.sin(A.hd);
      A.pitch +=
        (clamp(fw * 0.018 + ((acc.x * Math.sin(A.hd) + acc.z * Math.cos(A.hd)) / dt) * 0.02, -0.35, 0.35) -
          A.pitch) *
        Math.min(1, dt * 2);
      A.roll += (clamp(lat * 0.03, -0.35, 0.35) - A.roll) * Math.min(1, dt * 2);
      A.g.rotation.set(A.pitch, A.hd, A.roll);
      A.g.userData.rot.rotation.y += dt * 30;
      A.g.userData.tr.rotation.x += dt * 42;
      if (A.g.userData.pl) {
        const b = Math.sin(A.t * 10) > 0;
        A.g.userData.pl[0].visible = b;
        A.g.userData.pl[1].visible = !b;
      }
      if (A.sl) {
        const on = night && A.mode !== 'out',
          tx = A.mode === 'hover' || A.police ? P.x : p.x,
          tz = A.mode === 'hover' || A.police ? P.z : p.z,
          gy = groundAt(tx, tz) + 0.05;
        A.sl.g.visible = on;
        A.sl.sp.visible = on;
        if (on) {
          A.sl.g.position.set(p.x, p.y - 0.8, p.z);
          const d = new THREE.Vector3(tx - p.x, gy - (p.y - 0.8), tz - p.z),
            L = d.length();
          A.sl.cone.scale.set(L / 12, L, L / 12);
          A.sl.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
          A.sl.sp.position.set(tx + Math.sin(A.t * 0.7) * 1.2, gy, tz + Math.cos(A.t * 0.6) * 1.2);
        }
      }
    }
    A.g.position.copy(p);
    const night = daylight() < 0.4,
      bl = Math.sin(A.t * 6) > 0.6;
    (A.g.userData.lt || []).forEach((l) => (l.visible = night ? bl : Math.sin(A.t * 3) > 0.85));
    const dx = p.x - P.x,
      dy = p.y - P.y,
      dz = p.z - P.z,
      d = Math.hypot(dx, dy, dz);
    if (A.snd && AC) {
      const v = clamp(1 - d / (A.kind === 'jet' ? 340 : 230), 0, 1);
      A.snd.g.gain.setTargetAtTime(v * v * (A.kind === 'jet' ? 0.9 : 0.75), AC.currentTime, 0.3);
      if (A.snd.p) A.snd.p.pan.value = clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / (d || 1), -1, 1);
      const vx = A.kind === 'heli' ? A.vel.x : Math.sin(A.hd) * A.sp,
        vz = A.kind === 'heli' ? A.vel.z : Math.cos(A.hd) * A.sp,
        rv = (vx * dx + vz * dz) / ((d || 1) * Math.max(1, Math.hypot(vx, vz)));
      A.snd.f.frequency.setTargetAtTime(
        (A.kind === 'jet' ? 500 : A.kind === 'heli' ? 380 : 900) * (1 - rv * 0.25),
        AC.currentTime,
        0.3,
      );
      if (A.snd.o) A.snd.o.frequency.setTargetAtTime(92 * (1 - rv * 0.08), AC.currentTime, 0.3);
    }
    const far = Math.hypot(p.x - P.x, p.z - P.z);
    if (
      (A.kind !== 'heli' && !A.wp.length && far > 300) ||
      (A.kind === 'heli' && A.mode === 'out' && far > 220) ||
      A.t > 240
    ) {
      SC.remove(A.g);
      if (A.tr) A.tr.forEach((T) => SC.remove(T.l));
      if (A.sl) {
        SC.remove(A.sl.g);
        SC.remove(A.sl.sp);
      }
      if (A.snd)
        try {
          A.snd.n.stop();
          A.snd.o && A.snd.o.stop();
          A.snd.lfo && A.snd.lfo.stop();
        } catch (e) {}
      AIR2.splice(i, 1);
    }
  }
}
/* tira os rastros fixos antigos do jato (agora o rastro é desenhado no céu) */
const _mkPlane9 = mkPlane;
mkPlane = function (kind) {
  const g = _mkPlane9(kind);
  g.children
    .filter((o) => o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.depth === 70)
    .forEach((o) => g.remove(o));
  return g;
};
/* ================= TEXTURAS HD DOS MOBS: cada pixel ganha relevo, brilho e grão ================= */
function hdTex(t) {
  const s = t && t.image;
  if (!s || !s.width || t.__hd || s.width > 64) return t;
  t.__hd = 1;
  try {
    const k = 8,
      W = s.width * k,
      H = s.height * k,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(s, 0, 0, W, H);
    const id = x.getImageData(0, 0, W, H),
      D = id.data;
    for (let py = 0; py < H; py++)
      for (let px = 0; px < W; px++) {
        const i = (py * W + px) * 4,
          lx = px % k,
          ly = py % k;
        let f = 1 + (Math.random() - 0.5) * 0.16;
        if (ly === 0 || lx === 0) f *= 1.08;
        else if (ly === k - 1 || lx === k - 1) f *= 0.86;
        f *= 1.04 - (ly / k) * 0.08;
        D[i] = Math.min(255, D[i] * f);
        D[i + 1] = Math.min(255, D[i + 1] * f);
        D[i + 2] = Math.min(255, D[i + 2] * f);
      }
    x.putImageData(id, 0, 0);
    t.image = c;
    t.needsUpdate = true;
  } catch (e) {}
  return t;
}
const _mkpx8 = mkpx;
mkpx = function () {
  return hdTex(_mkpx8.apply(this, arguments));
};
