'use strict';
/* ===== ligações: atacar pedestres, portas, móveis em forma, HUD, cheats, ir para a fazenda ===== */
function pedRay(ox, oy, oz, dx, dy, dz, max, skip) {
  let best = null,
    bt = max;
  for (const m of CITY.npc) {
    if (m.dead || (skip && skip.has(m))) continue;
    const lie = m.pose === 'sleep',
      hw = lie ? 0.5 : 0.32,
      hh = lie ? 0.9 : m.pose === 'sit' ? 1.4 : 1.85,
      mn = [m.x - hw, m.y, m.z - hw],
      mx = [m.x + hw, m.y + hh, m.z + hw],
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
const _mobRayC = mobRay;
mobRay = function (ox, oy, oz, dx, dy, dz, max) {
  const r = _mobRayC(ox, oy, oz, dx, dy, dz, max),
    p = pedRay(ox, oy, oz, dx, dy, dz, r ? r.t : max);
  return p || r;
};
const _mobRayXC = mobRayX;
mobRayX = function (ox, oy, oz, dx, dy, dz, max, skip) {
  const r = _mobRayXC(ox, oy, oz, dx, dy, dz, max, skip),
    p = pedRay(ox, oy, oz, dx, dy, dz, r ? r.t : max, skip);
  return p || r;
};
const _hurtMobC = hurtMob;
hurtMob = function (m, dmg, kx, kz) {
  if (m && m.isPed) {
    pedHurt(m, dmg * (G.oneHit ? 100 : 1), kx || 0, kz || 0);
    return;
  }
  _hurtMobC(m, G.oneHit ? dmg * 100 : dmg, kx, kz);
};
/* portas de 2 blocos: coloca e quebra as duas metades */
const _placeBlockC = placeBlock;
placeBlock = function (x, y, z, id) {
  const r = _placeBlockC(x, y, z, id);
  if (r && id === B.DOOR && getB(x, y + 1, z) === 0) setB(x, y + 1, z, B.DOOR);
  if (r && id === B.BED_HEAD) {
    const dx = -Math.round(Math.sin(P.yaw)),
      dz = -Math.round(Math.cos(P.yaw));
    if (getB(x - dx, y, z - dz) === 0) setB(x - dx, y, z - dz, B.BED_FOOT);
  }
  return r;
};
const _breakBlockC = breakBlock;
breakBlock = function (x, y, z) {
  const b = getB(x, y, z),
    r = _breakBlockC(x, y, z);
  if (isDoor(b)) {
    let k = 1;
    while (isDoor(getB(x, y + k, z))) {
      setB(x, y + k, z, 0);
      k++;
    }
    k = 1;
    while (isDoor(getB(x, y - k, z))) {
      setB(x, y - k, z, 0);
      k++;
    }
  }
  return r;
};
const _mineTimeC = mineTime;
mineTime = function (id) {
  return G.instaMine ? 0.05 : _mineTimeC(id);
};
/* ---------- malha das formas especiais (porta fina que abre, cama baixa, mesa, cadeira, sofá, TV, tapete) ---------- */
function rotXZ(px, pz, m) {
  return m === 5 ? [1 - px, 1 - pz] : m === 0 ? [pz, 1 - px] : m === 1 ? [1 - pz, px] : [px, pz];
}
const SQST = [
    (x, y, z) => [1 - z, y],
    (x, y, z) => [z, y],
    (x, y, z) => [x, 1 - z],
    (x, y, z) => [x, z],
    (x, y, z) => [x, y],
    (x, y, z) => [1 - x, y],
  ],
  c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function shapeQ(A, x, y, z, wx, wz, id, bd, skyL, tl, addQ) {
  const sk = skyL(wx, y, wz),
    tv = tlight(wx, y, wz, tl),
    Lv = Math.max(sk ? 1 : 0.34, tv),
    sa = (sk * 255) | 0,
    ta = Math.min(255, tv * 255) | 0,
    LF = LFcur,
    cls0 = CLS[id] || 0;
  let boxes = bd.boxes,
    m = metaB.get(bk(wx, y, wz));
  if (m === undefined || m > 5 || m === 2 || m === 3) m = 4;
  let tileOv = null;
  if (bd.dyn) boxes = bd.dyn(wx, y, wz, m);
  if (bd.door) {
    const below = getB(wx, y - 1, wz);
    tileOv = isDoor(below) ? T.door_top : T.door_bot;
    const sol = (a, b, c) => {
      const q = getB(a, b, c);
      return q > 0 && BD[q].solid && !BD[q].door;
    };
    const dX = isDoor(getB(wx - 1, y, wz)) || isDoor(getB(wx + 1, y, wz)),
      dZ = isDoor(getB(wx, y, wz - 1)) || isDoor(getB(wx, y, wz + 1));
    let alongX = dX || sol(wx - 1, y, wz) || sol(wx + 1, y, wz);
    if (dZ) alongX = false;
    else if (!alongX && !(sol(wx, y, wz - 1) || sol(wx, y, wz + 1))) alongX = true;
    const th = 3 / 16,
      open = id === B.DOOR_OPEN;
    if (alongX) {
      if (!open) boxes = [[0, 0, 0.5 - th / 2, 1, 1, 0.5 + th / 2]];
      else {
        const hr = isDoor(getB(wx - 1, y, wz));
        boxes = [hr ? [1 - th, 0, 0, 1, 1, 1] : [0, 0, 0, th, 1, 1]];
      }
    } else {
      if (!open) boxes = [[0.5 - th / 2, 0, 0, 0.5 + th / 2, 1, 1]];
      else {
        const hr = isDoor(getB(wx, y, wz - 1));
        boxes = [hr ? [0, 0, 1 - th, 1, 1, 1] : [0, 0, 0, 1, 1, th]];
      }
    }
    m = 4;
  }
  const lam = [0, 0, 0, 0, 0, 0];
  if (LF) for (let f = 0; f < 6; f++) lam[f] = (LF.lamp(wx, y, wz, FACES[f].n) * 255) | 0;
  const hid = [0, 0, 0, 0, 0, 0];
  if (!bd.door)
    for (let f = 0; f < 6; f++) {
      const n = FACES[f].n;
      hid[f] = opq(getB(wx + n[0], y + n[1], wz + n[2])) ? 1 : 0;
    }
  for (const b of boxes) {
    const c0 = rotXZ(b[0], b[2], m),
      c1 = rotXZ(b[3], b[5], m),
      X0 = Math.min(c0[0], c1[0]),
      X1 = Math.max(c0[0], c1[0]),
      Z0 = Math.min(c0[1], c1[1]),
      Z1 = Math.max(c0[1], c1[1]),
      Y0 = b[1],
      Y1 = b[4];
    const cl = b[10] != null ? (b[10] === 12 && LOFF.has(bk(wx, y, wz)) ? 0 : b[10]) : cls0;
    for (let f = 0; f < 6; f++) {
      const F = FACES[f];
      let tile;
      if (
        hid[f] &&
        (f === 0
          ? X1 > 0.999
          : f === 1
            ? X0 < 0.001
            : f === 2
              ? Y1 > 0.999
              : f === 3
                ? Y0 < 0.001
                : f === 4
                  ? Z1 > 0.999
                  : Z0 < 0.001)
      )
        continue;
      if (tileOv != null) tile = tileOv;
      else if (b[7] != null) {
        tile = b[7];
        if (f === 2 && b[8] != null) tile = b[8];
        if (f === m && b[9] != null) tile = b[9];
      } else {
        tile = f === 2 ? bd.t[0] : f === 3 ? bd.t[1] : bd.t[2];
        if (bd.front && f === m && (b[6] || !bd.frontBox)) tile = bd.front;
      }
      const uv = [],
        Pq = [];
      for (let k = 0; k < 4; k++) {
        const c = F.c[k],
          lx = c[0] ? X1 : X0,
          ly = c[1] ? Y1 : Y0,
          lz = c[2] ? Z1 : Z0;
        Pq.push([x + lx, y + ly, z + lz]);
        const q = SQST[f](c01(lx), c01(ly), c01(lz));
        uv.push(q);
      }
      const cv = Lv * F.s,
        a = [sa, ta, 255, cl, lam[f]],
        al = [a, a, a, a];
      addQ(A, Pq, tile, [cv, cv, cv, cv], F.n, al, uv);
      if (bd.door) {
        const R = [Pq[1], Pq[0], Pq[3], Pq[2]];
        addQ(A, R, tile, [cv, cv, cv, cv], F.n, al, [uv[1], uv[0], uv[3], uv[2]]);
      }
    }
  }
}
/* ---------- HUD: barra de itens acima do toque, animação de troca, nome do item; inventário com toque preciso ---------- */
(function hudFix() {
  const st = document.createElement('style');
  st.textContent = `
#hud{z-index:13!important}#hb{pointer-events:none}#hotbar{pointer-events:auto;position:relative;z-index:14;touch-action:none}
#hotbar .hs{transition:transform .14s cubic-bezier(.3,1.6,.5,1),border-color .12s,background .12s;touch-action:none;cursor:pointer}
#hotbar .hs.on{transform:translateY(-5px) scale(1.14);border-color:#fff;box-shadow:0 0 0 2px #000,0 0 12px rgba(255,255,255,.55);z-index:2}
#hotbar .hs:active{transform:scale(.92)}
#hname{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:14;color:#fff;font-size:20px;text-shadow:2px 2px 0 #000;pointer-events:none;opacity:0;transition:opacity .25s}
#sUI,#uiBox{touch-action:manipulation}#uiBox .sl{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#uiBox .sl.pr{background:#d0d0ff!important}
@media (pointer:coarse){#hotbar .hs{width:46px!important;height:46px!important}#uiBox .sl{width:44px!important;height:44px!important}#uiBox .gr{grid-template-columns:repeat(var(--cols,9),44px)!important;gap:3px!important}#uiBox{max-width:98vw;max-height:94vh}}
@media (pointer:coarse){#mxAmmo{top:max(124px,calc(110px + env(safe-area-inset-top)))!important;bottom:auto!important}#bSneak{bottom:calc(100px + env(safe-area-inset-bottom))!important;left:max(154px,calc(140px + env(safe-area-inset-left)))!important}}
@media (pointer:coarse) and (max-height:430px){#hotbar .hs{width:40px!important;height:40px!important}#uiBox .sl{width:40px!important;height:40px!important}#uiBox .gr{grid-template-columns:repeat(var(--cols,9),40px)!important}}`;
  document.head.appendChild(st);
  const hn = document.createElement('div');
  hn.id = 'hname';
  document.body.appendChild(hn);
})();
const _setHotC = setHot;
setHot = function (i) {
  const ch = i !== G.hot;
  _setHotC(i);
  if (ch)
    MXsafe(() => {
      const s = P.inv[i],
        e = $('hname');
      if (!e) return;
      e.textContent = s ? itemDef(s.id).name : '';
      e.style.opacity = s ? 1 : 0;
      clearTimeout(e._t);
      e._t = setTimeout(() => (e.style.opacity = 0), 1300);
      if (AC) tone(900, 0.03, 'square', 0.03, 0);
    }, 'hotname');
};
/* ---------- ir para a fazenda (menu do jogador) + aba de cheats ---------- */
function mxCity2UI() {
  const pl = $('tPl');
  if (!pl || $('bGoFarm')) return;
  const b = document.createElement('button');
  b.className = 'btn';
  b.id = 'bGoFarm';
  b.textContent = '🌾 Ir para a fazenda';
  b.onclick = () => {
    SND.click();
    if (G.dim) {
      modMsg('Saia do Nether primeiro');
      return;
    }
    if (goFarm()) modMsg('🌾 Bem-vindo à fazenda!');
    else modMsg('Nenhuma fazenda encontrada');
  };
  const gc = $('bGoCity');
  if (gc && gc.parentNode) gc.parentNode.appendChild(b);
  else {
    const w = document.createElement('div');
    w.className = 'grid2';
    w.appendChild(b);
    pl.insertBefore(w, pl.firstChild);
  }
  const row = document.querySelector('#sMod .row'),
    pn = $('tPl').parentNode;
  if (!row || $('tCh')) return;
  const tb = document.createElement('button');
  tb.className = 'btn mini';
  tb.dataset.tab = 'tCh';
  tb.textContent = 'Cheats';
  row.appendChild(tb);
  const tab = document.createElement('div');
  tab.className = 'tab';
  tab.id = 'tCh';
  tab.innerHTML = `
  <div class="grid2"><button class="btn" id="cTp">🎯 Teleporte na mira</button><button class="btn" id="cBoom">💣 Explosão na mira</button><button class="btn" id="cBolt">⚡ Raio na mira</button><button class="btn" id="cXp">⭐ +10 níveis</button><button class="btn" id="cHouse">🏠 Kit casa (portas e móveis)</button><button class="btn" id="cCity">🏙 Cidade</button><button class="btn" id="cFarm">🌾 Fazenda</button><button class="btn" id="cDay">☀ Dia eterno</button></div>
  <label class="f">Fome infinita <input type="checkbox" id="cFood"></label><label class="f">Respirar debaixo d'água <input type="checkbox" id="cAir"></label>
  <label class="f">Sem dano de queda <input type="checkbox" id="cFall"></label><label class="f">Mata com 1 golpe <input type="checkbox" id="cOne"></label>
  <label class="f">Quebrar blocos na hora <input type="checkbox" id="cMine"></label><label class="f">Visão noturna <input type="checkbox" id="cNv"></label>
  <label class="f">Parar o trânsito <input type="checkbox" id="cCars"></label><label class="f">Congelar pedestres <input type="checkbox" id="cNpc"></label>
  <label class="f">Pessoas na cidade <span><input type="range" id="cCap" min="4" max="40" step="1"> <b id="cCapV"></b></span></label>`;
  pn.appendChild(tab);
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
  const look = () => {
    const cp = Math.cos(P.pitch);
    return raycast(
      P.x,
      P.y + 1.62,
      P.z,
      -Math.sin(P.yaw) * cp,
      Math.sin(P.pitch),
      -Math.cos(P.yaw) * cp,
      120,
    );
  };
  $('cTp').onclick = () => {
    const h = look();
    if (h) {
      P.x = h.x + 0.5 + h.nx;
      P.z = h.z + 0.5 + h.nz;
      P.y = h.ny > 0 ? h.y + 1 : h.ny < 0 ? h.y - 2 : h.y;
      P.vx = P.vy = P.vz = 0;
      P.fall = 0;
      modMsg('🎯 Teleportado');
    } else modMsg('Mire num bloco');
  };
  $('cBoom').onclick = () => {
    const h = look();
    if (h) {
      explode(h.x + 0.5, h.y + 0.5, h.z + 0.5, 4);
      modMsg('💥');
    } else modMsg('Mire num bloco');
  };
  $('cBolt').onclick = () => {
    audioInit();
    strikeLightning(true);
    modMsg('⚡');
  };
  $('cXp').onclick = () => {
    let n = 0;
    for (let i = 0; i < 10; i++) {
      const l = xpLevel()[0];
      n = 5 + l * 3;
      addXp(n);
    }
    hudKey = '';
    modMsg('⭐ +10 níveis');
  };
  $('cHouse').onclick = () => {
    let n = 0;
    [
      B.DOOR,
      B.BED_HEAD,
      B.KBED_H,
      B.WARDROBE,
      B.COUNTER,
      B.STOVE,
      B.FRIDGE,
      B.SINK,
      B.HOOD,
      B.WCAB,
      B.MICRO,
      B.SOFA,
      B.ARMCH,
      B.TV,
      B.TVLUX_M,
      B.DTABLE,
      B.CHAIR,
      B.STOOL,
      B.COFFEE,
      B.TOILET,
      B.BATHTUB,
      B.SHOWER,
      B.BSINK,
      B.MIRROR,
      B.LAMP,
      B.FAN,
      B.CHAND,
      B.NSTAND,
      B.STAIR_W,
      B.RAIL,
      B.PLANT,
      B.PAINT1,
      B.RUG,
      B.PARQUET,
      B.WALLW,
    ].forEach((id) => {
      if (give(id, 16) === 0) n++;
    });
    hudKey = '';
    modMsg(n + ' itens de casa no inventário');
  };
  $('cCity').onclick = () => {
    if (goCity()) {
      CITY.tp = 8;
      modMsg('🏙 Cidade');
    } else modMsg('Nenhuma cidade perto');
  };
  $('cFarm').onclick = () => {
    if (goFarm()) modMsg('🌾 Fazenda');
    else modMsg('Nenhuma fazenda');
  };
  $('cDay').onclick = () => {
    G.tod = 0.25;
    G.todLock = true;
    modMsg('☀ Dia eterno (destrave em Hora)');
  };
  const ck = (id, fn) => {
    const e = $(id);
    e.onchange = () => {
      fn(e.checked);
      SND.click();
    };
  };
  ck('cFood', (v) => (G.chFood = v));
  ck('cAir', (v) => (G.chAir = v));
  ck('cFall', (v) => (G.chFall = v));
  ck('cOne', (v) => (G.oneHit = v));
  ck('cMine', (v) => (G.instaMine = v));
  ck('cNv', (v) => {
    G.chNv = v;
    R.domElement.style.filter = v ? 'brightness(1.9) saturate(1.1)' : '';
  });
  ck('cCars', (v) => (CITY.freezeCars = v ? 1 : 0));
  ck('cNpc', (v) => (CITY.freezeNpc = v ? 1 : 0));
  const cap = $('cCap');
  cap.value = CITY.cap;
  $('cCapV').textContent = CITY.cap;
  cap.oninput = () => {
    CITY.cap = +cap.value;
    $('cCapV').textContent = cap.value;
  };
}
setTimeout(() => MXsafe(mxCity2UI, 'cheats-ui'), 50);
function cheatTick(dt) {
  if (G.chFood) {
    P.food = 20;
    P.sat = 5;
  }
  if (G.chAir) P.air = 10;
  if (G.chFall) P.fall = 0;
  if (CITY.farmTp > 0) {
    CITY.farmTp -= dt;
    P.vy = Math.max(P.vy, 0);
    if (getB(Math.floor(P.x), CITY.farmY, Math.floor(P.z)) > 0) CITY.farmTp = 0;
    else {
      P.y = CITY.farmY + 1.2;
      P.vy = 0;
    }
  }
}
/* mobs mais espertos: desviam de parede, não pulam de penhasco à toa */
function ledgeAhead(m, face) {
  const fx = Math.sin(face),
    fz = Math.cos(face),
    x = Math.floor(m.x + fx * 0.9),
    z = Math.floor(m.z + fz * 0.9),
    y = Math.floor(m.y);
  for (let k = 1; k <= 3; k++) {
    const b = getB(x, y - k, z);
    if (b === B.LAVA || (b === B.WATER && k === 1 && !m.s.swim)) return true;
    if (b !== 0) return false;
  }
  return true;
}
