'use strict';
/* ================= ÁRVORES GIGANTES ================= */
function treeOakMega(wx, h, wz, setB) {
  const th = 9 + Math.floor(ih(wx, 8, wz) * 5);
  for (let k = 1; k <= th; k++)
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      setB(wx + a, h + k, wz + b, B.LOG);
  for (const [a, b] of [
    [-1, 0],
    [2, 1],
    [0, 2],
    [1, -1],
    [-1, 1],
    [2, 0],
  ])
    if (ih(wx + a, 3, wz + b) < 0.7) {
      const rh = 1 + Math.floor(ih(wx + a, 4, wz + b) * 2);
      for (let k = 1; k <= rh; k++) setB(wx + a, h + k, wz + b, B.LOG);
    }
  const n = 4 + Math.floor(ih(wx, 9, wz) * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + ih(wx, 10 + i, wz),
      L = 3 + Math.floor(ih(wx, 20 + i, wz) * 3),
      y0 = h + th - 4 + Math.floor(ih(wx, 30 + i, wz) * 3);
    let x = wx + 0.5,
      z = wz + 0.5,
      y = y0;
    for (let k = 0; k < L; k++) {
      x += Math.cos(a);
      z += Math.sin(a);
      y += 0.6;
      setB(Math.floor(x), Math.floor(y), Math.floor(z), B.LOG);
    }
    blob(
      setB,
      Math.floor(x),
      Math.floor(y) + 1,
      Math.floor(z),
      2.8,
      2,
      ih(wx, 40 + i, wz) < 0.2 ? B.LEAVES_B : B.LEAVES,
      70 + i,
    );
  }
  blob(setB, wx, h + th + 2, wz, 4.2, 3, B.LEAVES, 99);
}
function treeSpruceMega(wx, h, wz, setB) {
  const th = 16 + Math.floor(ih(wx, 8, wz) * 7);
  for (let k = 1; k <= th; k++)
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      setB(wx + a, h + k, wz + b, B.SLOG);
  for (let k = 5; k <= th + 2; k++) {
    const f = (th + 2 - k) / (th - 3),
      rad = Math.max(1, Math.round(f * 5.2 - (k % 3 === 0 ? 1 : 0)));
    for (let dz = -rad; dz <= rad + 1; dz++)
      for (let dx = -rad; dx <= rad + 1; dx++) {
        const cx = dx - 0.5,
          cz = dz - 0.5;
        if (cx * cx + cz * cz > rad * rad + 0.6) continue;
        setB(wx + dx, h + k, wz + dz, B.SLEAVES, true);
      }
  }
  for (const [a, b] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ])
    setB(wx + a, h + th + 3, wz + b, B.SLEAVES, true);
}
function fallenLog(wx, h, wz, setB) {
  const ax = ih(wx, 5, wz) < 0.5,
    L = 4 + Math.floor(ih(wx, 6, wz) * 3);
  for (let k = 0; k < L; k++) {
    const x = wx + (ax ? k : 0),
      z = wz + (ax ? 0 : k);
    setB(x, h + 1, z, B.LOG, true);
    if (ih(x, 7, z) < 0.3) setB(x, h + 2, z, B.TALLGRASS, true);
  }
}
const _vegGen9 = vegGen;
vegGen = function (d, ox, oz, col, setB) {
  /* árvores gigantes antes, para as menores não ocuparem o lugar */
  for (let wz = oz - 7; wz < oz + CH + 7; wz++)
    for (let wx = ox - 7; wx < ox + CH + 7; wx++) {
      if (Math.max(Math.abs(wx - HM.x), Math.abs(wz - HM.z)) <= HM.R + 8) continue;
      const r = ih(wx, 61, wz);
      if (r > 0.012) continue;
      const inside = wx >= ox && wx < ox + CH && wz >= oz && wz < oz + CH;
      const c = inside ? col[wx - ox + (wz - oz) * 16] : wbio(wx, wz);
      if (
        c.ocean ||
        c.beach ||
        c.desert ||
        c.sav ||
        c.jungle ||
        (c.h === CITY_H && cityK(wx, wz) > 0.2) ||
        farmOf(wx, wz) ||
        (c.mount && c.h > 40)
      )
        continue;
      if (c.cold && r < 0.004) treeSpruceMega(wx, c.h, wz, setB);
      else if (c.forest && r < 0.0028) treeOakMega(wx, c.h, wz, setB);
      else if (inside && !c.cold && r > 0.0105) fallenLog(wx, c.h, wz, setB);
    }
  _vegGen9(d, ox, oz, col, setB);
};
/* tique da casa e dos voos novos */
LIVE.forEach((e) => {
  if (e[1] === 'aviões') e[0] = airTick2;
});
LIVE.push([homeTick, 'casa']);

/* ================= MINE LUIZ 16: som 3D preso em cada veículo + dirigir carros, motos, aviões e helicópteros ================= */
/* ---- som posicional (HRTF): o barulho sai do próprio carro/moto/avião e muda com a distância e o lado ---- */
airSound = function () {
  return null;
};
const SP3 = { map: new Map() };
function lst() {
  if (!AC || !CAM) return;
  const L = AC.listener,
    p = CAM.position,
    f = new THREE.Vector3(0, 0, -1).applyQuaternion(CAM.quaternion),
    u = new THREE.Vector3(0, 1, 0).applyQuaternion(CAM.quaternion);
  if (L.positionX) {
    L.positionX.value = p.x;
    L.positionY.value = p.y;
    L.positionZ.value = p.z;
    L.forwardX.value = f.x;
    L.forwardY.value = f.y;
    L.forwardZ.value = f.z;
    L.upX.value = u.x;
    L.upY.value = u.y;
    L.upZ.value = u.z;
  } else {
    L.setPosition(p.x, p.y, p.z);
    L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z);
  }
}
function engMake(kind) {
  if (!AC) return null;
  const T = AC.currentTime,
    out = AC.createGain();
  out.gain.value = 0;
  const pn = AC.createPanner();
  pn.panningModel = 'equalpower';
  pn.distanceModel = 'inverse';
  pn.refDistance = { jet: 34, prop: 20, heli: 20, bus: 7, truck: 7, moto: 4.5 }[kind] || 5;
  pn.rolloffFactor = 1.15;
  pn.maxDistance = 1000;
  out.connect(pn);
  pn.connect(SFXG);
  const E = { kind, out, pn, os: [], src: [] },
    osc = (type, f, g, dest) => {
      const o = AC.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const gg = AC.createGain();
      gg.gain.value = g;
      o.connect(gg);
      gg.connect(dest);
      o.start();
      E.os.push(o);
      return o;
    },
    noise = (buf, type, f, q, g, dest) => {
      const s = AC.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      const fl = AC.createBiquadFilter();
      fl.type = type;
      fl.frequency.value = f;
      fl.Q.value = q;
      const gg = AC.createGain();
      gg.gain.value = g;
      s.connect(fl);
      fl.connect(gg);
      gg.connect(dest);
      s.start(0, Math.random() * 3);
      E.src.push(s);
      return fl;
    };
  if (kind === 'moto') {
    const ws = AC.createWaveShaper(),
      c = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = i / 128 - 1;
      c[i] = Math.tanh(x * 3);
    }
    ws.curve = c;
    const bp = AC.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.value = 1400;
    ws.connect(bp);
    bp.connect(out);
    E.f = bp;
    E.o1 = osc('sawtooth', 60, 0.5, ws);
    E.o2 = osc('square', 30, 0.35, ws);
    E.n = noise(NB.brown, 'bandpass', 600, 1, 0.35, out);
  } else if (kind === 'jet') {
    E.n = noise(NB.white, 'bandpass', 700, 0.6, 0.9, out);
    E.f = E.n;
    E.o1 = osc('sawtooth', 1500, 0.04, out);
    E.n2 = noise(NB.brown, 'lowpass', 260, 0.5, 1.1, out);
  } else if (kind === 'prop') {
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    lp.connect(out);
    E.f = lp;
    E.o1 = osc('sawtooth', 88, 0.4, lp);
    E.o2 = osc('square', 44, 0.2, lp);
    E.n = noise(NB.brown, 'lowpass', 400, 0.5, 0.6, out);
  } else if (kind === 'heli') {
    const am = AC.createGain();
    am.gain.value = 0.5;
    am.connect(out);
    E.f = noise(NB.brown, 'lowpass', 420, 0.7, 1.6, am);
    const lf = AC.createOscillator();
    lf.type = 'square';
    lf.frequency.value = 11;
    const lg = AC.createGain();
    lg.gain.value = 0.5;
    lf.connect(lg);
    lg.connect(am.gain);
    lf.start();
    E.os.push(lf);
    E.lfo = lf;
    E.o1 = osc('sawtooth', 360, 0.03, out);
  } else {
    /* carro, ônibus, caminhão: motor com 2 osciladores + ronco */ const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    lp.Q.value = 2.2;
    lp.connect(out);
    E.f = lp;
    const base = kind === 'bus' || kind === 'truck' ? 26 : 38;
    E.base = base;
    E.o1 = osc('sawtooth', base, 0.55, lp);
    E.o2 = osc('sawtooth', base * 2.02, 0.3, lp);
    E.n = noise(NB.brown, 'lowpass', kind === 'bus' || kind === 'truck' ? 260 : 340, 0.5, 0.5, out);
  }
  return E;
}
function engSet(E, x, y, z, sp, on, vol, dop) {
  if (!E) return;
  const T = AC.currentTime,
    pn = E.pn;
  if (pn.positionX) {
    pn.positionX.setTargetAtTime(x, T, 0.03);
    pn.positionY.setTargetAtTime(y, T, 0.03);
    pn.positionZ.setTargetAtTime(z, T, 0.03);
  } else pn.setPosition(x, y, z);
  const k = dop || 1,
    r = Math.min(
      1,
      Math.abs(sp) / ({ jet: 85, prop: 45, heli: 22, moto: 28, bus: 14, truck: 15 }[E.kind] || 24),
    );
  E.out.gain.setTargetAtTime(on ? (vol || 1) * (0.35 + 0.65 * r) : 0, T, 0.15);
  if (E.kind === 'moto') {
    E.o1.frequency.setTargetAtTime((60 + r * 190) * k, T, 0.08);
    E.o2.frequency.setTargetAtTime((30 + r * 95) * k, T, 0.08);
    E.f.frequency.setTargetAtTime(900 + r * 2400, T, 0.1);
  } else if (E.kind === 'jet') {
    E.n.frequency.setTargetAtTime((500 + r * 600) * k, T, 0.2);
    E.o1.frequency.setTargetAtTime((1300 + r * 900) * k, T, 0.2);
  } else if (E.kind === 'prop') {
    E.o1.frequency.setTargetAtTime((70 + r * 70) * k, T, 0.15);
    E.o2.frequency.setTargetAtTime((35 + r * 35) * k, T, 0.15);
    E.f.frequency.setTargetAtTime(600 + r * 900, T, 0.2);
  } else if (E.kind === 'heli') {
    E.lfo.frequency.setTargetAtTime((9 + r * 5) * k, T, 0.2);
    E.o1.frequency.setTargetAtTime(330 * k, T, 0.2);
  } else {
    const g = (E.gear = Math.min(4, Math.floor(r * 5))),
      rr = (r * 5 - g) * 0.6 + 0.25;
    E.o1.frequency.setTargetAtTime(E.base * (1 + rr * 2.4) * k, T, 0.08);
    E.o2.frequency.setTargetAtTime(E.base * 2.02 * (1 + rr * 2.4) * k, T, 0.08);
    E.f.frequency.setTargetAtTime(380 + r * 1400, T, 0.1);
  }
}
function engKill(E) {
  if (!E) return;
  try {
    E.out.gain.setTargetAtTime(0, AC.currentTime, 0.1);
    setTimeout(() => {
      E.os.forEach((o) => {
        try {
          o.stop();
        } catch (e) {}
      });
      E.src.forEach((s) => {
        try {
          s.stop();
        } catch (e) {}
      });
      try {
        E.pn.disconnect();
      } catch (e) {}
    }, 400);
  } catch (e) {}
}
function dop(x, z, vx, vz) {
  const dx = x - CAM.position.x,
    dz = z - CAM.position.z,
    d = Math.hypot(dx, dz) || 1;
  return clamp(1 - ((vx * dx + vz * dz) / d / 340) * 4, 0.75, 1.3);
}
function spatialTick(dt) {
  if (!AC || !G.run) return;
  lst();
  const want = new Map();
  /* trânsito da cidade: só os carros perto (som sai do carro) */
  const cars = CITY.car
    .map((c) => [c, Math.hypot(c.x - P.x, c.z - P.z)])
    .filter((a) => a[1] < 45)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5);
  for (const [c] of cars) {
    const k =
      c.type === 'moto' ? 'moto' : c.type === 'onibus' ? 'bus' : c.type === 'caminhao' ? 'truck' : 'car';
    want.set(c, {
      k,
      x: c.x,
      y: CITY_H + 1.5,
      z: c.z,
      sp: c.sp,
      vx: Math.sin(c.yaw) * c.sp,
      vz: Math.cos(c.yaw) * c.sp,
      vol: 0.7,
    });
  }
  for (const A of AIR2) {
    const d = Math.hypot(A.pos.x - P.x, A.pos.z - P.z);
    if (d < (A.kind === 'jet' ? 380 : 260)) {
      const vx = A.kind === 'heli' ? A.vel.x : Math.sin(A.hd) * A.sp,
        vz = A.kind === 'heli' ? A.vel.z : Math.cos(A.hd) * A.sp;
      want.set(A, {
        k: A.kind,
        x: A.pos.x,
        y: A.pos.y,
        z: A.pos.z,
        sp: A.kind === 'heli' ? 20 : A.sp,
        vx,
        vz,
        vol: A.kind === 'jet' ? 1.2 : 1,
      });
    }
  }
  for (const v of VEHS) {
    const d = Math.hypot(v.x - P.x, v.z - P.z);
    if (d < 70 && (v.on || v === DRV.v))
      want.set(v, {
        k: v.snd,
        x: v.x,
        y: v.y + 1,
        z: v.z,
        sp: v.kind === 'heli' ? Math.max(8, Math.hypot(v.vx || 0, v.vz || 0) + v.pw * 14) : Math.abs(v.sp),
        vx: Math.sin(v.yaw) * v.sp,
        vz: Math.cos(v.yaw) * v.sp,
        vol: v === DRV.v ? 0.85 : 0.8,
      });
  }
  for (const [o, E] of SP3.map)
    if (!want.has(o)) {
      engKill(E);
      SP3.map.delete(o);
    }
  for (const [o, w] of want) {
    let E = SP3.map.get(o);
    if (!E) {
      E = engMake(w.k);
      SP3.map.set(o, E);
    }
    engSet(E, w.x, w.y, w.z, w.sp, !G.paused, w.vol, dop(w.x, w.z, w.vx, w.vz));
  }
}
/* vento e mar mais suaves: só ventam de verdade com ventania/chuva ou bem alto */
const _natTick9 = natTick;
natTick = function (dt) {
  _natTick9(dt);
  if (NAT.wind && AC) {
    const W = G.wx,
      base = (W.wind || 0) + (W.storm ? 0.8 : W.rain ? 0.25 : 0) + Math.max(0, (P.y - SEA - 25) / 40);
    NAT.wind.g.gain.setTargetAtTime(P.head ? 0 : Math.min(1.2, base) * 0.5, AC.currentTime, 0.5);
  }
};

/* ================= DIRIGIR ================= */
const VK = {
  esportivo: { max: 28, acc: 10, tr: 1.7, cd: 7, ch: 2.2, s: 'car' },
  suv: { max: 22, acc: 8, tr: 1.5, cd: 7.5, ch: 2.6, s: 'car' },
  sedan: { max: 20, acc: 8, tr: 1.6, cd: 7, ch: 2.3, s: 'car' },
  picape: { max: 20, acc: 8, tr: 1.4, cd: 7.5, ch: 2.6, s: 'car' },
  policia: { max: 26, acc: 9.5, tr: 1.7, cd: 7, ch: 2.3, s: 'car' },
  moto: { max: 30, acc: 13, tr: 2.3, cd: 5, ch: 1.9, s: 'moto' },
  onibus: { max: 14, acc: 4.5, tr: 1, cd: 14, ch: 4.5, s: 'bus' },
  caminhao: { max: 15, acc: 5, tr: 1.1, cd: 12, ch: 4, s: 'truck' },
  prop: { max: 46, acc: 9, tr: 1, cd: 15, ch: 3.5, s: 'prop', air: 1, stall: 16 },
  jet: { max: 88, acc: 16, tr: 0.8, cd: 22, ch: 5, s: 'jet', air: 1, stall: 30 },
  heli: { max: 22, acc: 7, tr: 1.3, cd: 13, ch: 4, s: 'heli', heli: 1 },
};
const VEHS = [],
  DRV = { v: null, cd: 0, heldVis: true };
function vehNew(kind, g, x, y, z, yaw, extra) {
  const K = VK[kind] || VK.sedan;
  const v = Object.assign(
    {
      kind,
      K,
      g,
      x,
      y,
      z,
      yaw: yaw || 0,
      sp: 0,
      vy: 0,
      vx: 0,
      vz: 0,
      pitch: 0,
      roll: 0,
      pw: 0,
      thr: 0,
      on: false,
      snd: K.s,
      wheels: [],
      hitT: 0,
    },
    extra || {},
  );
  g.rotation.order = 'YXZ';
  g.position.set(x, y, z);
  g.rotation.y = v.yaw;
  if (!g.parent) SC.add(g);
  VEHS.push(v);
  return v;
}
function vehSpawn(kind) {
  const f = new THREE.Vector3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)),
    K = VK[kind],
    d = K.air || K.heli ? 9 : 5,
    x = P.x + f.x * d,
    z = P.z + f.z * d,
    y = groundY(x, z),
    yaw = P.yaw + Math.PI / 2;
  let o;
  if (kind === 'moto') o = mkMoto();
  else if (kind === 'onibus') o = mkBus();
  else if (kind === 'caminhao') o = mkTruck();
  else if (kind === 'policia') o = mkPolice();
  else if (kind === 'prop' || kind === 'jet') {
    const g = mkPlane(kind);
    g.traverse((m) => {
      if (m.material && m.material.fog === false) m.material.fog = true;
    });
    g.userData.lt.forEach((s) => (s.visible = false));
    return vehNew(kind, g, x, y + (kind === 'jet' ? 1.6 : 0.9), z, yaw, { gy: kind === 'jet' ? 1.6 : 0.9 });
  } else if (kind === 'heli') {
    const g = mkHeli();
    g.traverse((m) => {
      if (m.material && m.material.fog === false) m.material.fog = true;
    });
    return vehNew(kind, g, x, y + 1.35, z, yaw, { gy: 1.35 });
  } else {
    const old = CARS.rico.slice();
    CARS.rico.length = 0;
    CARS.rico.push(kind === 'suv' ? 'suv_luxo' : kind === 'sedan' ? 'sedan_luxo' : 'esportivo');
    o = _mkCar8(kind === 'picape' ? 'medio' : 'rico');
    CARS.rico.length = 0;
    old.forEach((q) => CARS.rico.push(q));
  }
  o.fl && o.fl.forEach((s) => (s.visible = false));
  return vehNew(kind, o.g, x, y, z, yaw, { wheels: o.wheels || [], fl: o.fl || [], siren: o.siren, gy: 0 });
}
/* entrar no veículo mais perto (inclusive carros da cidade e os da sua mansão) */
function vehNear() {
  let best = null,
    bd = 4.2;
  for (const v of VEHS) {
    if (v === DRV.v) continue;
    const d = Math.hypot(v.x - P.x, v.z - P.z);
    if (d < bd && Math.abs(v.y - P.y) < 4) {
      bd = d;
      best = v;
    }
  }
  for (let i = 0; i < CITY.car.length; i++) {
    const c = CITY.car[i],
      d = Math.hypot(c.x - P.x, c.z - P.z);
    if (d < bd) {
      bd = d;
      best = { city: c, i };
    }
  }
  if (HO.on && HO.items) {
    for (const c of HO.items.cars || []) {
      if (c.__v) continue;
      const wp = new THREE.Vector3();
      c.g.getWorldPosition(wp);
      const d = Math.hypot(wp.x - P.x, wp.z - P.z);
      if (d < bd) {
        bd = d;
        best = { home: c, wp };
      }
    }
    const h = HO.items.heli;
    if (h && !h.__v) {
      const wp = new THREE.Vector3();
      h.getWorldPosition(wp);
      const d = Math.hypot(wp.x - P.x, wp.z - P.z);
      if (d < 5 && Math.abs(wp.y - P.y) < 4) {
        best = { hheli: h, wp };
      }
    }
  }
  return best;
}
function vehEnter() {
  const b = vehNear();
  if (!b) {
    toast('Chegue perto de um carro, moto, avião ou helicóptero');
    return;
  }
  let v = b;
  if (b.city) {
    const c = b.city;
    CITY.car.splice(CITY.car.indexOf(c), 1);
    const k =
      c.type === 'moto'
        ? 'moto'
        : c.type === 'onibus'
          ? 'onibus'
          : c.type === 'caminhao'
            ? 'caminhao'
            : c.type === 'policia'
              ? 'policia'
              : c.type && c.type.indexOf('suv') >= 0
                ? 'suv'
                : 'sedan';
    v = vehNew(k, c.g, c.x, CITY_H + 1, c.z, c.yaw, {
      wheels: c.wheels || [],
      fl: c.fl || [],
      siren: c.siren,
      gy: 0,
    });
    toast('🚗 Você pegou o carro!');
  } else if (b.home) {
    const c = b.home;
    c.__v = 1;
    c.g.parent && c.g.parent.remove(c.g);
    v = vehNew(c.type === 'suv_luxo' ? 'suv' : 'esportivo', c.g, b.wp.x, b.wp.y, b.wp.z, 0, {
      wheels: c.wheels || [],
      fl: c.fl || [],
      gy: 0,
    });
  } else if (b.hheli) {
    const h = b.hheli;
    h.__v = 1;
    h.parent && h.parent.remove(h);
    v = vehNew('heli', h, b.wp.x, b.wp.y, b.wp.z, h.rotation.y, { gy: 1.35 });
  }
  DRV.v = v;
  v.on = true;
  DRV.heldVis = heldG.visible;
  heldG.visible = false;
  if (ARMS.g) ARMS.g.visible = false;
  P.yaw = v.yaw + Math.PI;
  P.pitch = -0.18;
  SND.click && SND.click();
  vehUI();
  toast(
    v.K.air
      ? '✈ Pulo = acelerar, Agachar = frear, joystick = subir/descer e virar'
      : v.K.heli
        ? '🚁 Pulo = subir, Agachar = descer, joystick = andar'
        : '🚗 Joystick = acelerar, frear e virar. Correr = turbo',
  );
}
function vehExit() {
  const v = DRV.v;
  if (!v) return;
  if (Math.abs(v.sp) > 8 && !v.K.heli && !(v.K.air && v.y - groundY(v.x, v.z) < 2)) {
    toast('Pare antes de sair!');
    return;
  }
  const side = new THREE.Vector3(Math.cos(v.yaw), 0, -Math.sin(v.yaw));
  let x = v.x + side.x * 2.2,
    z = v.z + side.z * 2.2;
  P.x = x;
  P.z = z;
  P.y = Math.max(groundY(x, z), v.y) + 0.1;
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  v.on = false;
  v.sp = v.K.heli || v.K.air ? v.sp : 0;
  DRV.v = null;
  heldG.visible = true;
  vehUI();
  SND.click && SND.click();
}
function vehUI() {
  let b = $('bDrive');
  if (!b) {
    b = document.createElement('button');
    b.id = 'bDrive';
    b.style.cssText =
      'position:fixed;z-index:14;right:calc(env(safe-area-inset-right,0px) + 120px);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);padding:10px 14px;border-radius:14px;border:2px solid rgba(255,255,255,.7);background:rgba(20,60,120,.75);color:#fff;font:bold 15px Arial;display:none;touch-action:manipulation';
    b.onpointerdown = (e) => {
      e.stopPropagation();
      e.preventDefault();
      DRV.v ? vehExit() : vehEnter();
    };
    document.body.appendChild(b);
  }
  const near = !DRV.v && G.run && !G.paused && !G.ui && !!vehNear();
  b.style.display = DRV.v || near ? 'block' : 'none';
  b.textContent = DRV.v ? '🚪 Sair' : '🚗 Entrar';
}
addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && G.run && !G.ui) {
    DRV.v ? vehExit() : vehEnter();
  }
});
/* Altura do solo real: ignora água para veículos terrestres afundarem até o fundo. */
function vehGroundY(x, z) {
  x = Math.floor(x);
  z = Math.floor(z);
  for (let y = WH - 1; y > 0; y--) {
    const id = getB(x, y, z);
    if (id > 0 && id !== B.WATER && id !== B.LAVA && BD[id] && !BD[id].lf && !BD[id].cross)
      return y + 1;
  }
  return 1;
}
/* física dos veículos */
function vehDrive(v, dt) {
  const K = v.K,
    f = inp.fw,
    s = inp.st,
    boost = inp.sprint ? 1.35 : 1;
  if (K.heli) {
    v.pw += ((inp.jump ? 1 : inp.sneak ? -0.2 : 0.45) - v.pw) * Math.min(1, dt * 2);
    const gy = groundY(v.x, v.z) + (v.gy || 0),
      onG = v.y <= gy + 0.05;
    const tv = inp.jump ? 7 : inp.sneak ? -6 : 0;
    v.vy += (tv - v.vy) * Math.min(1, dt * 2.2);
    const cy = P.yaw,
      fw = new THREE.Vector3(-Math.sin(cy), 0, -Math.cos(cy)),
      rt = new THREE.Vector3(Math.cos(cy), 0, -Math.sin(cy)),
      dv = fw.multiplyScalar(f * K.max * boost).add(rt.multiplyScalar(s * K.max * 0.7));
    if (onG && v.pw < 0.5) dv.set(0, 0, 0);
    v.vx += (dv.x - v.vx) * Math.min(1, dt * 1.3);
    v.vz += (dv.z - v.vz) * Math.min(1, dt * 1.3);
    const nx = v.x + v.vx * dt,
      nz = v.z + v.vz * dt;
    if (
      !solidAt(Math.floor(nx), Math.floor(v.y + 1), Math.floor(nz)) &&
      !solidAt(Math.floor(nx), Math.floor(v.y), Math.floor(nz))
    ) {
      v.x = nx;
      v.z = nz;
    } else {
      v.vx *= -0.3;
      v.vz *= -0.3;
    }
    v.y += v.vy * dt;
    const g2 = groundY(v.x, v.z) + (v.gy || 0);
    if (v.y < g2) {
      v.y = g2;
      v.vy = Math.max(0, v.vy);
    }
    if (v.y > WH + 60) v.y = WH + 60;
    const hs = Math.hypot(v.vx, v.vz);
    if (hs > 1) v.yaw += ang(Math.atan2(v.vx, v.vz) - v.yaw) * Math.min(1, dt * 1.6);
    const fwd = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw),
      lat = v.vx * Math.cos(v.yaw) - v.vz * Math.sin(v.yaw);
    v.pitch += ((onG ? 0 : clamp(fwd * 0.02, -0.3, 0.3)) - v.pitch) * Math.min(1, dt * 3);
    v.roll += ((onG ? 0 : clamp(-lat * 0.03, -0.3, 0.3)) - v.roll) * Math.min(1, dt * 3);
    v.sp = hs;
    v.g.userData.rot.rotation.y += dt * (8 + v.pw * 30);
    v.g.userData.tr.rotation.x += dt * (10 + v.pw * 40);
    v.g.rotation.set(v.pitch, v.yaw, v.roll);
    v.g.position.set(v.x, v.y, v.z);
    return;
  }
  if (K.air) {
    v.thr = clamp(v.thr + (inp.jump || inp.sprint ? 0.6 : inp.sneak ? -0.8 : 0) * dt, 0, 1);
    v.sp += (v.thr * K.max - v.sp) * Math.min(1, dt * (K.acc / K.max));
    const gy = groundY(v.x, v.z) + (v.gy || 0),
      onG = v.y <= gy + 0.08;
    const lift = clamp((v.sp - K.stall * 0.7) / (K.stall * 0.6), 0, 1);
    v.pitch = clamp(
      v.pitch + -f * 0.9 * dt * (onG && v.sp < K.stall ? 0 : 1),
      onG ? 0 : -0.7,
      0.75 * lift + 0.05,
    );
    v.roll += (clamp(s * 0.85, -0.85, 0.85) * (onG ? 0 : 1) - v.roll) * Math.min(1, dt * 2.5);
    v.yaw -= (onG ? s * 0.6 * Math.min(1, v.sp / 8) : v.roll * 1.1 * Math.min(1, v.sp / 20)) * dt;
    v.vy = onG && v.pitch <= 0 ? 0 : v.sp * Math.sin(v.pitch) * lift - (1 - lift) * 9;
    const nx = v.x + Math.sin(v.yaw) * v.sp * Math.cos(v.pitch) * dt,
      nz = v.z + Math.cos(v.yaw) * v.sp * Math.cos(v.pitch) * dt,
      ny = v.y + v.vy * dt,
      ngy = groundY(nx, nz) + (v.gy || 0);
    if (
      (solidAt(Math.floor(nx), Math.floor(ny + 0.5), Math.floor(nz)) && ny > ngy - 0.2) ||
      (ny < ngy && (v.vy < -8 || v.pitch < -0.35) && v.sp > 18)
    ) {
      vehCrash(v);
      return;
    }
    v.x = nx;
    v.z = nz;
    v.y = Math.max(ny, ngy);
    if (v.y <= ngy + 0.01 && v.pitch < 0) v.pitch = 0;
    if (v.y > WH + 90) v.y = WH + 90;
    if (v.g.userData.prop) v.g.userData.prop.rotation.z += dt * (10 + v.thr * 60);
    v.g.rotation.set(-v.pitch, v.yaw, -v.roll);
    v.g.position.set(v.x, v.y, v.z);
    return;
  }
  /* carro, moto, ônibus, caminhão */
  const max = K.max * boost * (f < 0 ? 0.35 : 1);
  if (f > 0) v.sp += (v.sp < 0 ? K.acc * 2.2 : K.acc) * f * dt;
  else if (f < 0) v.sp += (v.sp > 0 ? K.acc * 2.4 : K.acc * 0.7) * f * dt;
  else v.sp *= Math.pow(0.55, dt);
  v.sp = clamp(v.sp, -K.max * 0.35, max);
  const turn =
    s *
    K.tr *
    clamp(Math.abs(v.sp) / 6, 0, 1) *
    (v.sp < 0 ? -1 : 1) *
    (1 - Math.min(0.45, (Math.abs(v.sp) / K.max) * 0.45));
  v.yaw -= turn * dt;
  const fx = Math.sin(v.yaw),
    fz = Math.cos(v.yaw),
    nx = v.x + fx * v.sp * dt,
    nz = v.z + fz * v.sp * dt,
    L = v.kind === 'onibus' ? 5 : v.kind === 'caminhao' ? 3.8 : v.kind === 'moto' ? 1 : 2.2,
    hx = nx + fx * L * Math.sign(v.sp || 1),
    hz = nz + fz * L * Math.sign(v.sp || 1),
    gy = groundY(hx, hz);
  const wall = solidAt(Math.floor(hx), Math.floor(v.y + 1.1), Math.floor(hz)) || gy - v.y > 1.3;
  if (wall) {
    if (Math.abs(v.sp) > 10 && AC) {
      burst(0.25, 600, 0.8, 0.6 * Math.min(1, Math.abs(v.sp) / 20), 0, 'lowpass');
      G.shake = 0.3;
    }
    v.sp *= -0.25;
  } else {
    v.x = nx;
    v.z = nz;
  }
  const g0 = vehGroundY(v.x, v.z);
  const submerged = liquidAt(v.x, v.y + 0.3, v.z) === 1;
  if (g0 > v.y) {
    v.y += Math.min(g0 - v.y, dt * 9);
    v.vy = 0;
  } else {
    // Dentro da água, o veículo perde velocidade e afunda até tocar o fundo.
    v.vy -= (submerged ? 32 : 26) * dt;
    v.vy = Math.max(v.vy, submerged ? -24 : -40);
    v.y += v.vy * dt;
    if (v.y <= g0) {
      v.y = g0;
      v.vy = 0;
    }
  }
  if (submerged) v.sp *= Math.pow(0.25, dt);
  v.roll +=
    ((v.kind === 'moto'
      ? -s * clamp(Math.abs(v.sp) / 12, 0, 1) * 0.45
      : clamp(s * v.sp * 0.004, -0.05, 0.05)) -
      v.roll) *
    Math.min(1, dt * 5);
  v.pitch += (-(f > 0 ? 0.015 : f < 0 ? -0.03 : 0) - v.pitch) * Math.min(1, dt * 4);
  v.wheels.forEach((w) => {
    if (w.children[0]) w.children[0].rotation.x += (v.sp * dt) / 0.36;
  });
  v.g.rotation.set(v.pitch, v.yaw, v.roll);
  v.g.position.set(v.x, v.y, v.z);
  /* atropela mobs e pedestres */ v.hitT -= dt;
  if (Math.abs(v.sp) > 6 && v.hitT <= 0) {
    for (const m of MOBS) {
      if (Math.hypot(m.x - v.x, m.z - v.z) < L * 0.8 + m.w * 0.5 && Math.abs(m.y - v.y) < 2) {
        hurtMob(m, Math.abs(v.sp) * 0.9, fx, fz);
        v.sp *= 0.8;
        v.hitT = 0.4;
      }
    }
    for (const n of CITY.npc) {
      if (!n.dead && Math.hypot(n.x - v.x, n.z - v.z) < L * 0.8 && typeof pedHurt === 'function') {
        pedHurt(n, Math.abs(v.sp), fx, fz);
        v.hitT = 0.4;
      }
    }
  }
  if (v.fl) {
    const night = daylight() < 0.35;
    v.fl.forEach((s) => (s.visible = night));
  }
  if (v.siren && inp.sneak && v.kind === 'policia') {
    v.sirOn = !v.sirOn;
  }
}
function vehCrash(v) {
  explode(v.x, v.y + 0.5, v.z, 3.2);
  toast('💥 Batida!');
  const i = VEHS.indexOf(v);
  SC.remove(v.g);
  if (i >= 0) VEHS.splice(i, 1);
  if (DRV.v === v) {
    DRV.v = null;
    heldG.visible = true;
    P.x = v.x;
    P.z = v.z;
    P.y = groundY(v.x, v.z) + 0.2;
    P.vy = 4;
    hurtPlayer(8, 0, 0);
    vehUI();
  }
}
/* enquanto dirige: o jogador fica no banco, sem física própria */
const _updatePlayer9 = updatePlayer;
updatePlayer = function (dt) {
  const v = DRV.v;
  if (!v) {
    _updatePlayer9(dt);
    return;
  }
  MXsafe(() => vehDrive(v, dt), 'dirigir');
  if (DRV.v !== v) return;
  P.x = v.x;
  P.z = v.z;
  P.y = v.y + (v.K.ch > 3 ? 1.5 : 0.4);
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  P.onG = true;
  P.wet = false;
  if (Math.abs(v.sp) > 3 && !inp.look) {
    const t = v.yaw + Math.PI + (v.K.air ? 0 : 0);
    P.yaw += ang(t - P.yaw) * Math.min(1, dt * 1.8);
  }
};
/* câmera em terceira pessoa atrás do veículo (você ainda pode olhar em volta) */
const _updCamera9 = updCamera;
updCamera = function () {
  _updCamera9();
  const v = DRV.v;
  if (!v) return;
  const K = v.K,
    cp = Math.cos(P.pitch),
    d = K.cd + Math.min(4, Math.abs(v.sp) * 0.06);
  let x = v.x + Math.sin(P.yaw) * cp * d,
    y = v.y + K.ch - Math.sin(P.pitch) * d,
    z = v.z + Math.cos(P.yaw) * cp * d;
  const gy = groundY(x, z) + 0.4;
  if (y < gy) y = gy;
  CAM.position.set(x, y, z);
  heldG.visible = false;
  if (ARMS.g) ARMS.g.visible = false;
  const s = $('mxScope');
  if (s) s.style.display = 'none';
};
/* veículos parados longe somem; o que você dirige nunca some */
function vehTick(dt) {
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v === DRV.v) continue;
    if (!v.on) {
      if (v.K.heli && v.y > groundY(v.x, v.z) + (v.gy || 0) + 0.1) {
        v.y -= dt * 4;
        v.g.position.y = v.y;
        v.g.userData.rot && (v.g.userData.rot.rotation.y += dt * 10);
      }
      if (v.K.air && v.sp > 0) {
        v.sp = Math.max(0, v.sp - dt * 15);
        v.x += Math.sin(v.yaw) * v.sp * dt;
        v.z += Math.cos(v.yaw) * v.sp * dt;
        v.y = Math.max(groundY(v.x, v.z) + (v.gy || 0), v.y - dt * 6);
        v.g.position.set(v.x, v.y, v.z);
      }
    }
    if (Math.hypot(v.x - P.x, v.z - P.z) > 220) {
      SC.remove(v.g);
      VEHS.splice(i, 1);
    }
  }
  MXsafe(vehUI, 'dirigir-ui');
}
/* aba de veículos no Mod Menu */
function veh9UI() {
  const row = document.querySelector('#sMod .row'),
    pn = $('tPl') && $('tPl').parentNode;
  if (!row || !pn || $('tVh')) {
    if (!$('tVh')) setTimeout(() => MXsafe(veh9UI, 'veic-ui'), 500);
    return;
  }
  const tb = document.createElement('button');
  tb.className = 'btn mini';
  tb.dataset.tab = 'tVh';
  tb.textContent = 'Veículos';
  row.appendChild(tb);
  const tab = document.createElement('div');
  tab.className = 'tab';
  tab.id = 'tVh';
  const L = [
    ['esportivo', '🏎 Carro esportivo'],
    ['suv', '🚙 SUV de luxo'],
    ['sedan', '🚘 Sedan de luxo'],
    ['picape', '🛻 Picape'],
    ['policia', '🚓 Viatura de polícia'],
    ['moto', '🏍 Moto'],
    ['onibus', '🚌 Ônibus'],
    ['caminhao', '🚚 Caminhão'],
    ['prop', '🛩 Avião de hélice'],
    ['jet', '✈ Jato'],
    ['heli', '🚁 Helicóptero'],
  ];
  tab.innerHTML =
    '<div style="font-size:12px;opacity:.85;margin:4px 0">O veículo aparece na sua frente. Chegue perto e toque em 🚗 Entrar (ou tecla F). Dá para pegar os carros da cidade e os da sua mansão também.</div><div class="grid2">' +
    L.map((a) => '<button class="btn" data-vh="' + a[0] + '">' + a[1] + '</button>').join('') +
    '</div><div class="grid2"><button class="btn" id="vhDel">🗑 Remover veículos</button></div>';
  pn.appendChild(tab);
  tab.querySelectorAll('[data-vh]').forEach(
    (b) =>
      (b.onclick = () => {
        audioInit();
        SND.click();
        if (G.dim) {
          modMsg('Saia do Nether primeiro');
          return;
        }
        MXsafe(() => {
          vehSpawn(b.dataset.vh);
          modMsg(b.textContent + ' na sua frente! Toque em 🚗 Entrar');
        }, 'spawn-veic');
      }),
  );
  $('vhDel').onclick = () => {
    let n = 0;
    for (let i = VEHS.length - 1; i >= 0; i--) {
      if (VEHS[i] === DRV.v) continue;
      SC.remove(VEHS[i].g);
      VEHS.splice(i, 1);
      n++;
    }
    modMsg(n + ' veículos removidos');
  };
  const tabs = [...document.querySelectorAll('#sMod [data-tab]')];
  tabs.forEach(
    (bt) =>
      (bt.onclick = () => {
        tabs.forEach((x) => x.classList.toggle('sel', x === bt));
        document
          .querySelectorAll('#sMod .tab')
          .forEach((t) => t.classList.toggle('on', t.id === bt.dataset.tab));
        SND.click();
      }),
  );
}
setTimeout(() => MXsafe(veh9UI, 'veic-ui'), 600);
LIVE.push([spatialTick, 'som3d'], [vehTick, 'veículos']);

/* ---------- cidade e trovão ligados ao jogo ---------- */
const _updWT2 = updWorldTime;
updWorldTime = function (dt) {
  _updWT2(dt);
  MXsafe(() => {
    cityTick(dt);
    cheatTick(dt);
    monTick(dt);
    if (CITY.tp > 0) {
      CITY.tp -= dt;
      P.vy = Math.max(P.vy, 0);
      if (getB(Math.floor(P.x), CITY_H, Math.floor(P.z)) > 0) CITY.tp = 0;
      else {
        P.y = CITY_H + 1.2;
        P.vy = 0;
      }
    }
  }, 'cidade');
};
const _thMX = SND.thunder;
SND.thunder = function (far, pan) {
  _thMX.call(SND, far, pan);
  MXsafe(() => {
    if (!AC) return;
    far = far == null ? 0.4 : far;
    const n = 1 - far * 0.6;
    tone(44, 2.8, 'sine', 0.45 * n, 0, 24, AMBG, 0.4);
    burst(3.8, 200, 0.7, 0.32 * n, 0.7 + far * 1.2, 'lowpass', AMBG, 55, 0.9);
    burst(2.6, 140, 0.6, 0.22 * n, 2.1 + far * 1.5, 'lowpass', AMBG, 45, 1);
  }, 'trovão');
};
function mxCityBtn() {
  const pl = $('tPl');
  if (!pl || $('bGoCity')) return;
  const b = document.createElement('button');
  b.className = 'btn';
  b.id = 'bGoCity';
  b.textContent = '🏙 Ir para a cidade';
  b.onclick = () => {
    SND.click();
    if (G.dim) {
      modMsg('Saia do Nether primeiro');
      return;
    }
    if (goCity()) {
      CITY.tp = 8;
      modMsg('🏙 Bem-vindo à cidade!');
    } else modMsg('Nenhuma cidade encontrada perto');
  };
  const w = document.createElement('div');
  w.className = 'grid2';
  w.appendChild(b);
  pl.insertBefore(w, pl.firstChild);
}
setTimeout(() => MXsafe(mxCityBtn, 'cidade-btn'), 0);
