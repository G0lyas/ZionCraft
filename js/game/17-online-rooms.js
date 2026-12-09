'use strict';
/* ===== MINE LUIZ ONLINE: sala com senha, mesmo mundo para todos, blocos sincronizados, jogadores visíveis, PvP ===== */
const MON = {
  on: false,
  rem: new Map(),
  q: [],
  edits: new Map(),
  byCh: new Map(),
  applying: 0,
  sendT: 0,
  envT: 0,
  flushT: 0,
};
function monKey(x, y, z, dim) {
  return (dim || 0) + ':' + x + ',' + y + ',' + z;
}
function monStore(x, y, z, id, dim) {
  const k = monKey(x, y, z, dim);
  MON.edits.set(k, [x, y, z, id, dim || 0]);
  const ck2 = (dim || 0) + ':' + (x >> 4) + ',' + (z >> 4);
  let a = MON.byCh.get(ck2);
  if (!a) MON.byCh.set(ck2, (a = new Map()));
  a.set(k, [x, y, z, id]);
}
const _setBOn = setB;
setB = function (x, y, z, id, silent) {
  _setBOn(x, y, z, id, silent);
  if (MON.on && !MON.applying) {
    monStore(x, y, z, id, G.dim);
    MON.q.push([x, y, z, id, G.dim]);
  }
};
const _genChunkOn = genChunk;
genChunk = function (cx, cz) {
  const ch = _genChunkOn(cx, cz);
  if (MON.on && ch) {
    const a = MON.byCh.get((G.dim || 0) + ':' + cx + ',' + cz);
    if (a) {
      a.forEach((e) => {
        ch.d[(e[0] & 15) + (e[2] & 15) * 16 + e[1] * 256] = e[3];
      });
      ch.mod = true;
      try {
        calcHM(ch);
      } catch (x) {}
      ch.dirty = true;
    }
  }
  return ch;
};
function monApply(l) {
  MON.applying = 1;
  try {
    for (const [x, y, z, id, dim] of l) {
      monStore(x, y, z, id, dim);
      if ((dim || 0) === (G.dim || 0)) setB(x, y, z, id);
    }
  } finally {
    MON.applying = 0;
  }
}
/* ---------- boneco dos outros jogadores ---------- */
const MONC = [0x2a8acb, 0xc0392b, 0x27ae60, 0x8e44ad, 0xe67e22, 0x16a085, 0xd4ac0d, 0x7f8c8d];
function monAvatar(id, name) {
  const g = new THREE.Group(),
    mat = new THREE.MeshBasicMaterial({ vertexColors: true }),
    h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0),
    shirt = MONC[h % MONC.length],
    skin = [0xd9a27a, 0xc68642, 0x8d5524, 0xf1c9a5][h % 4],
    C = (w, hh, d, c, x, y, z, p) => {
      const m = new THREE.Mesh(gbox(w, hh, d, c), mat);
      m.position.set(x, y, z);
      (p || g).add(m);
      return m;
    };
  const leg = (sd) => {
    const p = new THREE.Group();
    p.position.set(sd * 0.13, 0.75, 0);
    g.add(p);
    C(0.25, 0.75, 0.25, 0x2a3a6a, 0, -0.375, 0, p);
    C(0.26, 0.1, 0.3, 0x222222, 0, -0.72, 0.02, p);
    return p;
  };
  const arm = (sd) => {
    const p = new THREE.Group();
    p.position.set(sd * 0.38, 1.42, 0);
    g.add(p);
    C(0.25, 0.36, 0.25, shirt, 0, -0.15, 0, p);
    C(0.24, 0.4, 0.24, skin, 0, -0.52, 0, p);
    return p;
  };
  const L = [leg(-1), leg(1)],
    A = [arm(-1), arm(1)];
  C(0.5, 0.7, 0.25, shirt, 0, 1.1, 0);
  const head = new THREE.Group();
  head.position.y = 1.45;
  g.add(head);
  C(0.5, 0.5, 0.5, skin, 0, 0.25, 0, head);
  C(0.52, 0.14, 0.52, 0x3a2412, 0, 0.47, 0, head);
  C(0.52, 0.3, 0.1, 0x3a2412, 0, 0.35, -0.22, head);
  C(0.09, 0.06, 0.02, 0xffffff, -0.12, 0.27, 0.255, head);
  C(0.09, 0.06, 0.02, 0xffffff, 0.12, 0.27, 0.255, head);
  C(0.045, 0.06, 0.02, 0x2a4aaa, -0.1, 0.27, 0.262, head);
  C(0.045, 0.06, 0.02, 0x2a4aaa, 0.14, 0.27, 0.262, head);
  C(0.16, 0.04, 0.02, 0x7a3a2a, 0, 0.13, 0.255, head);
  const held = new THREE.Group();
  held.position.set(0, -0.7, 0.18);
  A[1].add(held);
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,.45)';
  x.fillRect(0, 8, 256, 48);
  x.font = 'bold 34px Arial';
  x.textAlign = 'center';
  x.fillStyle = '#fff';
  x.fillText(String(name || 'Amigo').slice(0, 14), 128, 44);
  const tag = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true }),
  );
  tag.scale.set(1.6, 0.4, 1);
  tag.position.y = 2.3;
  g.add(tag);
  SC.add(g);
  return {
    g,
    L,
    A,
    head,
    held,
    mat,
    id,
    name,
    x: 0,
    y: 0,
    z: 0,
    tx: 0,
    ty: 0,
    tz: 0,
    yaw: 0,
    tyaw: 0,
    pitch: 0,
    ph: 0,
    w: 0.6,
    h: 1.8,
    isRem: 1,
    hid: -1,
    hurt: 0,
    dim: 0,
  };
}
function monHeld(r, id) {
  if (r.hid === id) return;
  r.hid = id;
  while (r.held.children.length) r.held.remove(r.held.children[0]);
  if (!id) return;
  MXsafe(() => {
    if (BD[id]) {
      const m = new THREE.Mesh(cubeGeo(id), matH);
      m.scale.setScalar(1.1);
      r.held.add(m);
    } else {
      const c = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.06, 0.5),
        new THREE.MeshBasicMaterial({ color: GUNS && GUNS[id] ? 0x2a2a2e : 0x8a6a3a }),
      );
      c.position.z = 0.2;
      r.held.add(c);
    }
  }, 'item-remoto');
}
function monTick(dt) {
  if (!MON.on) return;
  if (!NLNet.open) {
    monStop('Conexão encerrada');
    return;
  }
  MON.sendT -= dt;
  if (MON.sendT <= 0) {
    MON.sendT = 0.07;
    const s = heldItem();
    NLNet.send({
      t: 'p',
      x: +P.x.toFixed(2),
      y: +P.y.toFixed(2),
      z: +P.z.toFixed(2),
      yw: +P.yaw.toFixed(3),
      pt: +P.pitch.toFixed(3),
      h: s ? s.id : 0,
      sw: P.swing > 0 ? 1 : 0,
      d: G.dim,
      dead: P.dead ? 1 : 0,
    });
  }
  MON.flushT -= dt;
  if (MON.flushT <= 0 && MON.q.length) {
    MON.flushT = 0.1;
    const l = MON.q.splice(0, 400);
    NLNet.send({ t: 'e', l });
  }
  if (NLNet.role === 'host') {
    MON.envT -= dt;
    if (MON.envT <= 0) {
      MON.envT = 4;
      NLNet.send({ t: 'env', tod: G.tod, r: G.wx.rain ? 1 : 0, s: G.wx.storm ? 1 : 0, n: G.wx.snow ? 1 : 0 });
    }
  }
  const day = daylight(),
    br = lerp(0.5, 1, day);
  for (const r of MON.rem.values()) {
    const k = Math.min(1, dt * 12);
    r.x += (r.tx - r.x) * k;
    r.y += (r.ty - r.y) * k;
    r.z += (r.tz - r.z) * k;
    let dy = r.tyaw - r.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    r.yaw += dy * k;
    const sp = Math.hypot(r.tx - r.x, r.tz - r.z) / Math.max(dt, 0.001);
    r.ph += Math.min(sp, 6) * dt * 2.4;
    const sw = Math.sin(r.ph) * Math.min(0.8, sp * 0.2);
    r.L[0].rotation.x = sw;
    r.L[1].rotation.x = -sw;
    r.A[0].rotation.x = -sw * 0.8;
    r.A[1].rotation.x = r.swing > 0 ? -1.6 + Math.sin(performance.now() / 60) * 0.4 : sw * 0.8;
    r.swing = Math.max(0, (r.swing || 0) - dt);
    r.head.rotation.x = -r.pitch;
    r.g.position.set(r.x, r.y, r.z);
    r.g.rotation.y = r.yaw + Math.PI;
    r.g.visible = r.dim === (G.dim || 0) && !r.dead;
    r.hurt = Math.max(0, r.hurt - dt);
    if (r.hurt > 0) r.mat.color.setRGB(1, 0.4, 0.4);
    else r.mat.color.setRGB(br, br, br);
  }
}
function monMsg(d, from) {
  if (!MON.on && d.t !== 'world') return;
  if (d.t === 'world' && NLNet.role === 'guest' && !MON.on) {
    monBegin(d);
    return;
  }
  if (d.t === 'p') {
    let r = MON.rem.get(from);
    if (!r) {
      r = monAvatar(from, NLNet.players.get(from) || 'Amigo');
      MON.rem.set(from, r);
      r.x = d.x;
      r.y = d.y;
      r.z = d.z;
      toast('🌐 ' + r.name + ' entrou no mundo');
    }
    r.tx = d.x;
    r.ty = d.y;
    r.tz = d.z;
    r.tyaw = d.yw;
    r.pitch = d.pt;
    r.dim = d.d || 0;
    r.dead = !!d.dead;
    if (d.sw) r.swing = 0.25;
    monHeld(r, d.h);
    return;
  }
  if (d.t === 'e') {
    monApply(d.l);
    return;
  }
  if (d.t === 'env' && NLNet.role === 'guest') {
    G.tod = d.tod;
    G.wx.lock = true;
    G.wx.rain = !!d.r;
    G.wx.storm = !!d.s;
    G.wx.snow = !!d.n;
    return;
  }
  if (d.t === 'hit' && d.to === NLNet.id) {
    if (G.pvp !== false) hurtPlayer(d.dmg, d.kx, d.kz);
    return;
  }
}
NLNet.on('msg', (d, from) => MXsafe(() => monMsg(d, from), 'online'));
function monSendWorld(id) {
  NLNet.sendTo(id, {
    t: 'world',
    seed: SEED,
    mode: G.mode,
    diff: G.diff,
    tod: G.tod,
    dim: 0,
    edits: [...MON.edits.values()],
    sp: [P.x, P.y, P.z],
  });
}
MON.pend = [];
NLNet.on('join', (id, name) => {
  if (NLNet.role !== 'host') return;
  if (!MON.on) {
    MON.pend.push(id);
    return;
  }
  monSendWorld(id);
  toast('🌐 ' + name + ' entrou na sala');
});
NLNet.on('leave', (id) => {
  const r = MON.rem.get(id);
  if (r) {
    SC.remove(r.g);
    MON.rem.delete(id);
    toast('🌐 ' + r.name + ' saiu');
  }
});
NLNet.on('close', (m) => {
  if (MON.on) monStop(m);
});
async function monBegin(d) {
  MON.on = false;
  MON.edits.clear();
  MON.byCh.clear();
  await startGame({ seed: d.seed, mode: d.mode, diff: d.diff });
  MON.on = true;
  G.online = 1;
  MON.applying = 1;
  try {
    for (const e of d.edits || []) monStore(e[0], e[1], e[2], e[3], e[4]);
  } finally {
    MON.applying = 0;
  }
  for (const ch of chunks.values()) {
    const a = MON.byCh.get('0:' + ch.cx + ',' + ch.cz);
    if (a) {
      a.forEach((e) => {
        ch.d[(e[0] & 15) + (e[2] & 15) * 16 + e[1] * 256] = e[3];
      });
      try {
        calcHM(ch);
      } catch (x) {}
      remesh(ch);
    }
  }
  if (d.sp) {
    P.x = d.sp[0] + 1.5;
    P.z = d.sp[2] + 0.5;
    P.y = d.sp[1] + 1;
    P.vx = P.vy = P.vz = 0;
  }
  G.tod = d.tod;
  toast('🌐 Você entrou no mundo de ' + (NLNet.players.get('host') || 'anfitrião'));
}
function monStop(m) {
  MON.on = false;
  G.online = 0;
  MON.rem.forEach((r) => SC.remove(r.g));
  MON.rem.clear();
  MON.q = [];
  if (m) toast('🌐 ' + m);
}
/* não grava o mundo do amigo por cima do seu mundo salvo */
const _saveWorldOn = saveWorld;
saveWorld = function () {
  if (MON.on && NLNet.role === 'guest') return;
  return _saveWorldOn.apply(this, arguments);
};
/* bater/atirar nos outros jogadores */
function remRay(ox, oy, oz, dx, dy, dz, max, skip) {
  let best = null,
    bt = max;
  for (const m of MON.rem.values()) {
    if (!m.g.visible || (skip && skip.has(m))) continue;
    const hw = 0.35,
      mn = [m.x - hw, m.y, m.z - hw],
      mx = [m.x + hw, m.y + 1.85, m.z + hw],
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
const _mobRayOn = mobRay;
mobRay = function (ox, oy, oz, dx, dy, dz, max) {
  const r = _mobRayOn(ox, oy, oz, dx, dy, dz, max);
  if (!MON.on) return r;
  const p = remRay(ox, oy, oz, dx, dy, dz, r ? r.t : max);
  return p || r;
};
const _mobRayXOn = mobRayX;
mobRayX = function (ox, oy, oz, dx, dy, dz, max, skip) {
  const r = _mobRayXOn(ox, oy, oz, dx, dy, dz, max, skip);
  if (!MON.on) return r;
  const p = remRay(ox, oy, oz, dx, dy, dz, r ? r.t : max, skip);
  return p || r;
};
const _hurtMobOn = hurtMob;
hurtMob = function (m, dmg, kx, kz) {
  if (m && m.isRem) {
    m.hurt = 0.3;
    NLNet.send({
      t: 'hit',
      to: m.id,
      dmg: Math.min(20, dmg * (G.oneHit ? 100 : 1)),
      kx: kx || 0,
      kz: kz || 0,
    });
    SND.hit && SND.hit();
    return;
  }
  _hurtMobOn(m, dmg, kx, kz);
};
/* botão no menu principal */
function monMenu() {
  const m = $('sMenu');
  if (!m || $('bOnline')) return;
  const b = document.createElement('button');
  b.className = 'btn';
  b.id = 'bOnline';
  b.textContent = '🌐 Jogar online com amigos';
  const ref = m.querySelector('[data-go="sSet"]');
  m.insertBefore(b, ref);
  b.onclick = async () => {
    SND.click && SND.click();
    const r = await NLNet.ui('mine', {
      title: 'Mine Luiz Online',
      sub: 'Quem cria a sala começa um mundo novo. Os amigos entram com o mesmo nome de sala e senha e jogam no mesmo mundo.',
    });
    if (!r) return;
    if (r.role === 'host') {
      MON.edits.clear();
      MON.byCh.clear();
      await startGame({ seed: '', mode: 'survival', diff: 2 });
      MON.on = true;
      G.online = 1;
      MON.pend.splice(0).forEach(monSendWorld);
      toast('🌐 Sala "' + r.room + '" aberta! Mande o nome e a senha para os amigos.');
    } else toast('🌐 Entrando no mundo do anfitrião...');
  };
}
setTimeout(() => MXsafe(monMenu, 'online-menu'), 60);

/* ===== MINE LUIZ 13: arma por cima da água, IA mais esperta, abrir o mundo salvo para amigos ===== */
/* ---- 1. item/arma na mão sempre desenhados por último (a água transparente não passa mais por cima) ---- */
const HF = new WeakMap();
function hfMat(m) {
  if (!m || m.__hf) return m;
  let c = HF.get(m);
  if (!c) {
    c = m.clone();
    if (m.uniforms) c.uniforms = m.uniforms;
    c.transparent = true;
    c.depthTest = false;
    c.depthWrite = false;
    c.__hf = 1;
    HF.set(m, c);
  }
  if (c.opacity !== m.opacity) c.opacity = m.opacity;
  if (m.color && c.color && !c.color.equals(m.color)) c.color.copy(m.color);
  if (m.emissive && c.emissive) c.emissive.copy(m.emissive);
  if (c.map !== m.map) c.map = m.map;
  return c;
}
function heldFix() {
  if (typeof heldG === 'undefined' || !heldG) return;
  heldG.traverse((o) => {
    if (!(o.isMesh || o.isSprite || o.isLine || o.isPoints)) return;
    o.renderOrder = 1000;
    if (o.__hfSrc !== o.material) {
      const src = o.material;
      o.material = Array.isArray(src) ? src.map(hfMat) : hfMat(src);
      o.__hfSrc = o.material;
      o.__hfOrig = src;
    } else if (o.__hfOrig && !Array.isArray(o.__hfOrig)) hfMat(o.__hfOrig);
  });
}

/* ---- 2. IA: pedestres não se amontoam, desviam do jogador; carros nunca fora da pista; cruzamento sem batida ---- */
const _streetTick6 = streetTick;
streetTick = function (n, dt) {
  _streetTick6(n, dt);
  if (n.dead || n.res || n.farmer || n.state === 'work') return;
  let sx = 0,
    sz = 0;
  for (const o of CITY.npc) {
    if (o === n || o.dead || o.res || o.farmer) continue;
    const dx = n.x - o.x,
      dz = n.z - o.z,
      d = dx * dx + dz * dz;
    if (d < 0.49 && d > 1e-6) {
      const k = (0.7 - Math.sqrt(d)) / Math.sqrt(d);
      sx += dx * k;
      sz += dz * k;
    }
  }
  const pdx = n.x - P.x,
    pdz = n.z - P.z,
    pd = Math.hypot(pdx, pdz);
  if (pd < 1.1 && pd > 1e-3 && Math.abs(P.y - n.y) < 2) {
    const k = ((1.1 - pd) / pd) * 0.6;
    sx += pdx * k;
    sz += pdz * k;
    n.head.rotation.y = Math.atan2(-pdx, -pdz) - n.yaw;
  }
  if (sx || sz) {
    const m = Math.min(1, dt * 6),
      nx = n.x + sx * m,
      nz = n.z + sz * m;
    if (walkable(nx, nz)) {
      n.x = nx;
      n.z = nz;
    }
  }
};
const _carTick6 = carTick;
carTick = function (c, dt) {
  /* cruzamento: espera o carro que já está atravessando na outra direção */
  if (!c.turn && c.ix != null) {
    const fx = c.axis === 'x' ? c.dir : 0,
      fz = c.axis === 'z' ? c.dir : 0,
      bx0 = c.ix * CITY_L,
      bz0 = c.iz * CITY_L,
      inBox = (x, z) =>
        cmod(x, CITY_L) < 6.5 &&
        cmod(z, CITY_L) < 6.5 &&
        Math.floor(x / CITY_L) === c.ix &&
        Math.floor(z / CITY_L) === c.iz;
    const hx = c.x + fx * (c.len / 2 + 3),
      hz = c.z + fz * (c.len / 2 + 3);
    if (!inBox(c.x, c.z) && inBox(hx, hz)) {
      for (const o of CITY.car) {
        if (o === c) continue;
        if ((o.axis !== c.axis || o.turn) && inBox(o.x, o.z)) {
          c.sp = Math.min(c.sp, 0.3);
          c.waitX = (c.waitX || 0) + dt;
          if (c.waitX < 6) return;
          break;
        }
      }
    }
    c.waitX = 0;
  }
  _carTick6(c, dt);
  /* se por qualquer motivo o carro sair da pista (bloco colocado, rua quebrada), ele some longe da vista */
  if (!isRoad(c.x, c.z)) {
    c.off = (c.off || 0) + dt;
    if (c.off > 0.6) {
      c.dead = 1;
    }
  } else c.off = 0;
};
function carCleanup() {
  for (let i = CITY.car.length - 1; i >= 0; i--) {
    const c = CITY.car[i];
    if (c.dead) {
      cityRemove(CITY.car, i);
    }
  }
}
/* mobs: separação para não ficarem um dentro do outro e não pularem na água/lava sem querer */
function mobSep(dt) {
  if (typeof MOBS === 'undefined') return;
  const L = MOBS.length;
  if (L > 80) return;
  for (let i = 0; i < L; i++) {
    const a = MOBS[i];
    if (!a || a.dead) continue;
    for (let j = i + 1; j < L; j++) {
      const b = MOBS[j];
      if (!b || b.dead || Math.abs(a.y - b.y) > 1.5) continue;
      const dx = a.x - b.x,
        dz = a.z - b.z,
        d2 = dx * dx + dz * dz,
        r = ((a.w || 0.6) + (b.w || 0.6)) * 0.5;
      if (d2 < r * r && d2 > 1e-6) {
        const d = Math.sqrt(d2),
          k = ((r - d) / d) * 0.5 * Math.min(1, dt * 8),
          ox = dx * k,
          oz = dz * k;
        const tryM = (m, x, z) => {
          const nx = m.x + x,
            nz = m.z + z,
            y0 = Math.floor(m.y + 0.1),
            y1 = Math.floor(m.y + 1.2);
          const s = (X, Y, Z) => {
            const id = getB(Math.floor(X), Y, Math.floor(Z));
            return id > 0 && BD[id] && BD[id].solid;
          };
          if (!s(nx, y0, nz) && !s(nx, y1, nz)) {
            m.x = nx;
            m.z = nz;
          }
        };
        tryM(a, ox, oz);
        tryM(b, -ox, -oz);
      }
    }
  }
}

/* ---- 3. ONLINE: abrir o mundo que você já criou para os amigos ---- */
function rleEnc(d) {
  const o = [];
  let i = 0;
  while (i < d.length) {
    const v = d[i];
    let n = 1;
    while (i + n < d.length && d[i + n] === v && n < 255) n++;
    o.push(n, v);
    i += n;
  }
  let s = '';
  const u = new Uint8Array(o);
  for (let k = 0; k < u.length; k += 8192) s += String.fromCharCode.apply(null, u.subarray(k, k + 8192));
  return btoa(s);
}
function rleDec(b, len) {
  const s = atob(b),
    d = new Uint8Array(len);
  let p = 0;
  for (let i = 0; i + 1 < s.length && p < len; i += 2) {
    const n = s.charCodeAt(i),
      v = s.charCodeAt(i + 1);
    d.fill(v, p, Math.min(len, p + n));
    p += n;
  }
  return d;
}
MON.pre = new Map();
MON.preN = 0;
function monWorldChunks() {
  const m = new Map();
  savedChunks.forEach((d, k) => {
    if (!String(k).startsWith('n:')) m.set(String(k), d);
  });
  for (const [k, ch] of chunks) {
    if (ch.mod && !String(k).startsWith('n:') && !G.dim) m.set(String(k), ch.d);
  }
  return m;
}
function monSendWorldFull(id) {
  const m = monWorldChunks();
  let batch = [],
    size = 0,
    n = 0;
  const flush = () => {
    if (batch.length) {
      NLNet.sendTo(id, { t: 'wc', l: batch });
      batch = [];
      size = 0;
    }
  };
  m.forEach((d, k) => {
    const e = rleEnc(d);
    batch.push([k, e]);
    size += e.length;
    n++;
    if (size > 40000) flush();
  });
  flush();
  NLNet.sendTo(id, {
    t: 'world',
    seed: SEED,
    mode: G.mode,
    diff: G.diff,
    tod: G.tod,
    dim: 0,
    edits: [...MON.edits.values()],
    sp: G.dim ? null : [P.x, P.y, P.z],
    nc: n,
    full: 1,
  });
}
/* o anfitrião passa a mandar o mundo inteiro (com tudo que já foi construído) para quem entrar */
monSendWorld = monSendWorldFull;
NLNet.on('msg', (d) => {
  if (d && d.t === 'wc' && NLNet.role === 'guest') {
    for (const [k, e] of d.l) MON.pre.set(k, rleDec(e, CS));
    MON.preN += d.l.length;
    if (!MON.on) toast('🌐 Baixando o mundo do amigo... ' + MON.preN + ' pedaços');
  }
});
const _genChunk6 = genChunk;
genChunk = function (cx, cz) {
  if (MON.pre.size && !G.dim) {
    const k = ck(cx, cz);
    if (MON.pre.has(k) && !savedChunks.has(k)) savedChunks.set(k, MON.pre.get(k));
  }
  return _genChunk6(cx, cz);
};
/* quando o convidado sai da sala, ele não fica com o mundo do amigo misturado no dele */
const _monStop6 = monStop;
monStop = function (m) {
  const g = NLNet.role === 'guest';
  _monStop6(m);
  if (g) {
    MON.pre.clear();
    MON.preN = 0;
  }
};
async function monOpenWorld() {
  SND.click && SND.click();
  if (MON.on) {
    toast('🌐 Seu mundo já está aberto');
    return;
  }
  const r = await NLNet.ui('mine', {
    title: 'Abrir meu mundo para amigos',
    sub: 'Seus amigos entram NESTE mundo, com tudo que você já construiu. Crie a sala e mande o nome e a senha para eles.',
    hostOnly: 1,
  });
  if (!r) return;
  if (r.role !== 'host') {
    toast('🌐 Para abrir o seu mundo, use "Criar sala"');
    return;
  }
  MON.on = true;
  G.online = 1;
  MON.pend.splice(0).forEach(monSendWorldFull);
  toast('🌐 Mundo aberto na sala "' + r.room + '"! Seus amigos podem entrar.');
  const pz = $('sPause');
  if (pz && G.paused && $('bResume')) $('bResume').click();
}
function monMenu6() {
  const pz = $('sPause');
  if (pz && !$('bOpenW')) {
    const pn = pz.querySelector('.pn'),
      b = document.createElement('button');
    b.className = 'btn';
    b.id = 'bOpenW';
    b.textContent = '🌐 Abrir este mundo para amigos';
    b.onclick = () => MXsafe(monOpenWorld, 'abrir-mundo');
    pn.insertBefore(b, $('bModOpen'));
  }
  const sm = $('sMenu');
  if (sm && $('bOnline') && !$('bOnlineLoad')) {
    const b = document.createElement('button');
    b.className = 'btn';
    b.id = 'bOnlineLoad';
    b.textContent = '🌐 Abrir meu mundo salvo online';
    sm.insertBefore(b, $('bOnline').nextSibling);
    b.onclick = async () => {
      SND.click && SND.click();
      let ok = false;
      try {
        const a = await IDB.all();
        ok = !!(a && a.meta);
      } catch (e) {}
      if (!ok) {
        toast('Você ainda não tem mundo salvo. Crie um mundo primeiro.');
        return;
      }
      const r = await NLNet.ui('mine', {
        title: 'Abrir meu mundo salvo',
        sub: 'Carrega o seu mundo salvo e abre uma sala para os amigos entrarem nele.',
      });
      if (!r) return;
      if (r.role !== 'host') {
        toast('🌐 Entrando no mundo do anfitrião...');
        return;
      }
      MON.edits.clear();
      MON.byCh.clear();
      await startGame({ load: true });
      MON.on = true;
      G.online = 1;
      MON.pend.splice(0).forEach(monSendWorldFull);
      toast('🌐 Seu mundo está aberto na sala "' + r.room + '"!');
    };
  }
}
setTimeout(() => MXsafe(monMenu6, 'online-menu6'), 120);
/* tique por quadro */
const _monTick6 = monTick;
monTick = function (dt) {
  _monTick6(dt);
  heldFix();
  carCleanup();
  mobSep(dt);
};
