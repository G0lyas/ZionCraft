'use strict';
/* ================= MINE LUIZ 28: MODO ZUMBI COM ÁREAS FIXAS (estilo DayZ) =================
   o mapa é dividido em áreas de 64×64 blocos e cada área tem a SUA população, que não muda à toa:
   áreas vazias, áreas com só 1 ou 2 zumbis, áreas com poucos, áreas com vários e áreas com uma horda parada num lugar.
   Zumbi não nasce mais em volta de você enquanto anda: os da área já "estão lá" e aparecem quando você chega perto.
   Matou, fica morto (a área só repovoa devagar, 1 zumbi a cada ~15 minutos). Tiro alto atrai os zumbis das áreas vizinhas. */
const ZA = { S: 64, clk: 0, t: 0, cur: null, curLv: -1, act: new Map() };
function zaKey(zx, zz) {
  return zx + ',' + zz;
}
function zaInfo(zx, zz) {
  const key = zaKey(zx, zz);
  let c = ZA.act.get('i' + key);
  if (c) return c;
  const cx = zx * ZA.S + ZA.S / 2,
    cz = zz * ZA.S + ZA.S / 2,
    r = zHash(zx, zz, 4242),
    r2 = zHash(zx, zz, 4243);
  let n = 0,
    horde = 0;
  const city = cityK(cx, cz) > 0.3;
  let vil = false;
  if (!city && typeof villageFor === 'function') {
    const c0 = Math.floor(cx / 16),
      c1 = Math.floor(cz / 16);
    for (let a = -2; a <= 1 && !vil; a++)
      for (let b = -2; b <= 1; b++)
        if (villageFor(c0 + a, c1 + b)) {
          vil = true;
          break;
        }
  }
  if (city) {
    if (r < 0.25) n = 0;
    else if (r < 0.52) n = 1 + Math.floor(r2 * 2);
    else if (r < 0.78) n = 3 + Math.floor(r2 * 3);
    else if (r < 0.92) n = 6 + Math.floor(r2 * 5);
    else {
      n = 12 + Math.floor(r2 * 9);
      horde = 1;
    }
  } else if (vil) {
    if (r < 0.25) n = 0;
    else if (r < 0.6) n = 1 + Math.floor(r2 * 2);
    else if (r < 0.9) n = 3 + Math.floor(r2 * 3);
    else n = 6 + Math.floor(r2 * 4);
  } else {
    if (r < 0.58) n = 0;
    else if (r < 0.86) n = 1 + Math.floor(r2 * 2);
    else if (r < 0.97) n = 3 + Math.floor(r2 * 2);
    else {
      n = 8 + Math.floor(r2 * 7);
      horde = 1;
    }
  }
  /* começo do jogo: a área onde você nasceu e as vizinhas são tranquilas */ const z0 = P.zs && P.zs.za0;
  if (z0 && Math.abs(zx - z0[0]) <= 1 && Math.abs(zz - z0[1]) <= 1) {
    n = 0;
    horde = 0;
  }
  const hx = cx + (zHash(zx, zz, 4244) - 0.5) * 36,
    hz = cz + (zHash(zx, zz, 4245) - 0.5) * 36;
  /* cada zumbi da área tem o seu lugar fixo (a horda fica junta num ponto) */
  const homes = [];
  for (let i = 0; i < n; i++) {
    const u = zHash(zx * 37 + i, zz, 4250),
      v = zHash(zx, zz * 41 + i, 4251);
    if (horde) {
      const a = u * 6.283,
        d = 2 + v * 7;
      homes.push([hx + Math.cos(a) * d, hz + Math.sin(a) * d]);
    } else homes.push([zx * ZA.S + 3 + u * (ZA.S - 6), zz * ZA.S + 3 + v * (ZA.S - 6)]);
  }
  c = { key, zx, zz, n, horde, hx, hz, city, vil, homes };
  ZA.act.set('i' + key, c);
  return c;
}
/* quantos ainda vivem na área (mortos ficam mortos; repovoa 1 a cada 15 min de jogo) */
function zaDead(I) {
  const zs = P.zs;
  zs.zk = zs.zk || {};
  zs.zt = zs.zt || {};
  let d = zs.zk[I.key];
  if (!Array.isArray(d)) d = zs.zk[I.key] = [];
  /* repovoa devagar: 1 volta a cada 15 minutos de jogo */ if (d.length) {
    const back = Math.floor((ZA.clk - (zs.zt[I.key] || 0)) / 900);
    if (back > 0) {
      d.splice(0, back);
      zs.zt[I.key] = ZA.clk;
    }
  }
  return d;
}
function zaLeft(I) {
  return Math.max(0, I.n - zaDead(I).length);
}
function zaCap() {
  return CFG.q === 'min' ? 22 : CFG.q === 'low' ? 30 : 44;
}
function zaLevel(n) {
  return n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 11 ? 3 : 4;
}
const ZAMSG = [
  '🌲 Área tranquila: nenhum zumbi por aqui',
  '🧟 Só uns 1 ou 2 zumbis nesta área',
  '🧟 Poucos zumbis nesta área',
  '⚠ Vários zumbis nesta área — cuidado',
  '☠ Área infestada: tem uma horda aqui!',
];
/* lugar para o zumbi: dentro da área, perto o bastante para existir (até 64 blocos) e longe o bastante para você não ver nascer (26+) */
function zaGround(x, z) {
  const X = Math.floor(x),
    Z = Math.floor(z);
  if (!chunks.get(ck(X >> 4, Z >> 4))) return null;
  if (typeof inBase === 'function' && inBase(X, Z, 2)) return null;
  let y = surfaceY(X, Z);
  while (
    y > 1 &&
    (getB(X, y, Z) === 0 || (BD[getB(X, y, Z)] && BD[getB(X, y, Z)].tr && getB(X, y, Z) !== B.WATER))
  )
    y--;
  if (y < 1 || y >= WH - 3) return null;
  const b = getB(X, y, Z);
  if (b === B.WATER || b === B.LAVA || !BD[b] || !BD[b].solid) return null;
  if (getB(X, y + 1, Z) !== 0 || getB(X, y + 2, Z) !== 0) return null;
  return [X + 0.5, y + 1.01, Z + 0.5];
}
function zaSpot(h) {
  for (let k = 0; k < 8; k++) {
    const g = zaGround(h[0] + (k ? rr(-4, 4) : 0), h[1] + (k ? rr(-4, 4) : 0));
    if (g) return g;
  }
  return null;
}
function zaSpawn(I, pos, chase, i) {
  const m = spawnMob('zombie', pos[0], pos[1], pos[2], { zv: zPickV(), zz: I.key });
  if (m) {
    m.zz = I.key;
    m.zi = i;
    if (I.horde && !chase) {
      m.zrHome = [I.hx, I.hz];
    }
    if (chase) {
      m.zr = 40;
      m.angry = 40;
    }
  }
  return m;
}
function zaTick(dt) {
  ZA.clk += dt;
  if (P.zs) P.zs.zclk = ZA.clk;
  ZA.t -= dt;
  if (ZA.t > 0) return;
  ZA.t = 0.5;
  if (!P.zs) return;
  if (!P.zs.za0) P.zs.za0 = [Math.floor(P.x / ZA.S), Math.floor(P.z / ZA.S)];
  /* área atual: aviso quando o nível de perigo muda */
  const zx = Math.floor(P.x / ZA.S),
    zz = Math.floor(P.z / ZA.S),
    ck0 = zaKey(zx, zz);
  if (ck0 !== ZA.cur) {
    ZA.cur = ck0;
    const I = zaInfo(zx, zz),
      lv = zaLevel(zaLeft(I));
    P.zs.zseen = P.zs.zseen || {};
    P.zs.zseen[ck0] = lv;
    if (lv !== ZA.curLv && ZA.clk - (ZA.lastT || -99) > 6) {
      ZA.curLv = lv;
      ZA.lastT = ZA.clk;
      toast(ZAMSG[lv]);
    }
  }
  /* zumbis de cada área já aparecem no lugar deles quando você chega perto (até 60 blocos), nunca do seu lado */
  const sp = {};
  let tot = 0;
  for (const m of MOBS) {
    if (!m.zv) continue;
    tot++;
    if (m.zz != null && m.zi != null) (sp[m.zz] || (sp[m.zz] = new Set())).add(m.zi);
  }
  const cap = zaCap();
  if (tot >= cap) return;
  let budget = 4;
  const minD = ZA.fresh > 0 ? 10 : 22;
  if (ZA.fresh > 0) ZA.fresh--;
  for (let a = Math.floor((P.x - 62) / ZA.S); a <= Math.floor((P.x + 62) / ZA.S); a++)
    for (let b = Math.floor((P.z - 62) / ZA.S); b <= Math.floor((P.z + 62) / ZA.S); b++) {
      const I = zaInfo(a, b);
      if (!I.n) continue;
      const dead = new Set(zaDead(I)),
        S = sp[I.key];
      for (let i = 0; i < I.n && budget > 0 && tot < cap; i++) {
        if (dead.has(i) || (S && S.has(i))) continue;
        const h = I.homes[i],
          d = Math.hypot(h[0] - P.x, h[1] - P.z);
        if (d > 60 || d < minD) continue;
        const s = zaSpot(h);
        if (!s) continue;
        if (zaSpawn(I, s, false, i)) {
          tot++;
          budget--;
        }
      }
    }
}
/* morte de zumbi de uma área: fica registrada */
const _km19 = killMob;
killMob = function (m, by) {
  try {
    if (G.zm && m && m.zz && (m.hp <= 0 || m.dead) && P.zs) {
      const zs = P.zs;
      zs.zk = zs.zk || {};
      zs.zt = zs.zt || {};
      let d = zs.zk[m.zz];
      if (!Array.isArray(d)) d = zs.zk[m.zz] = [];
      if (m.zi != null && !d.includes(m.zi)) {
        if (!d.length) zs.zt[m.zz] = ZA.clk;
        d.push(m.zi);
      }
      m.zz = null;
    }
  } catch (e) {}
  return _km19.apply(this, arguments);
};
/* nada de zumbi surgindo do nada: só os das áreas, os da trapaça e os que o tiro atrai */
const _sm19 = spawnMob;
spawnMob = function (type, x, y, z, o) {
  if (G.zm && G.dim === 0 && !(o && (o.zv || o.zAllow || o.zz))) return null;
  return _sm19.apply(this, arguments);
};
/* o enchimento automático em volta do jogador e a horda por tempo saem; fica só a ajuda de dificuldade */
zSpawnTick = function (dt) {
  if (G.diff === 0) G.diff = 1;
  MXsafe(() => zaTick(dt), 'areas');
};
/* barulho alto (tiro pesado, horda): puxa zumbis que JÁ existem nas áreas vizinhas, vindo da direção deles — não cria zumbi novo */
const _zsa19 = zSpawnAround;
zSpawnAround = function (n, opt) {
  opt = opt || {};
  if (!G.zm || !opt.horde) return _zsa19(n, opt);
  let made = 0;
  for (const m of MOBS)
    if (m.zv && Math.hypot(m.x - P.x, m.z - P.z) < 70) {
      m.zr = 40;
      m.angry = 40;
    }
  const zx = Math.floor(P.x / ZA.S),
    zz = Math.floor(P.z / ZA.S),
    sp = {};
  for (const m of MOBS) if (m.zz != null && m.zi != null) (sp[m.zz] || (sp[m.zz] = new Set())).add(m.zi);
  const near = [];
  for (let a = zx - 2; a <= zx + 2; a++)
    for (let b = zz - 2; b <= zz + 2; b++) {
      const I = zaInfo(a, b);
      if (!I.n) continue;
      const dead = new Set(zaDead(I)),
        S = sp[I.key],
        free = [];
      for (let i = 0; i < I.n; i++) if (!dead.has(i) && !(S && S.has(i))) free.push(i);
      if (free.length) near.push([I, free]);
    }
  near.sort((p, q) => Math.hypot(p[0].zx - zx, p[0].zz - zz) - Math.hypot(q[0].zx - zx, q[0].zz - zz));
  for (const [I, free] of near) {
    const ang = Math.atan2(I.zz * ZA.S + 32 - P.z, I.zx * ZA.S + 32 - P.x),
      same = I.zx === zx && I.zz === zz;
    for (const i of free) {
      if (made >= n) break;
      for (let t = 0; t < 6; t++) {
        const a = same ? rr(0, 6.283) : ang + rr(-0.5, 0.5),
          d = rr(Math.max(30, opt.r0 || 30), Math.max(48, opt.r1 || 52));
        const g = zaGround(P.x + Math.cos(a) * d, P.z + Math.sin(a) * d);
        if (!g) continue;
        if (zaSpawn(I, g, true, i)) {
          made++;
          break;
        }
      }
    }
    if (made >= n) break;
  }
  return made;
};
/* zumbi de horda fica perto do "ninho" enquanto não te viu (a horda continua no lugar dela) */
const _zai19 = zAITick;
zAITick = function (dt) {
  _zai19(dt);
  if (!G.zm) return;
  for (const m of MOBS) {
    if (!m.zrHome || m.zr > 0 || m.angry > 0) continue;
    const dx = m.zrHome[0] - m.x,
      dz = m.zrHome[1] - m.z,
      d = Math.hypot(dx, dz);
    if (d > 10) {
      m.vx += (dx / d) * dt * 2.2;
      m.vz += (dz / d) * dt * 2.2;
      m.yaw = Math.atan2(-dx, -dz);
    }
  }
};
/* minimapa: áreas já vistas com muitos zumbis ficam marcadas (laranja = vários, vermelho = horda) */
const _mmd19 = mmDraw;
mmDraw = function (g, W, R, big) {
  _mmd19.apply(this, arguments);
  try {
    if (!G.zm || !P.zs || !P.zs.zseen) return;
    const k = W / (R * 2);
    g.save();
    for (let a = Math.floor((P.x - R) / ZA.S); a <= Math.floor((P.x + R) / ZA.S); a++)
      for (let b = Math.floor((P.z - R) / ZA.S); b <= Math.floor((P.z + R) / ZA.S); b++) {
        const lv = P.zs.zseen[zaKey(a, b)];
        if (lv == null || lv < 3) continue;
        const I = zaInfo(a, b),
          now = zaLevel(zaLeft(I));
        if (now < 3) continue;
        const x = (a * ZA.S - P.x + R) * k,
          y = (b * ZA.S - P.z + R) * k,
          s = ZA.S * k;
        g.fillStyle = now >= 4 ? 'rgba(220,30,30,.22)' : 'rgba(255,150,30,.18)';
        g.fillRect(x, y, s, s);
        if (now >= 4) {
          const hx = (I.hx - P.x + R) * k,
            hy = (I.hz - P.z + R) * k;
          g.font = (big ? 16 : 20) + 'px Arial';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('☠', hx, hy);
        }
      }
    g.restore();
  } catch (e) {}
};
/* ao começar ou carregar um mundo zumbi */
const _sg19 = startGame;
startGame = async function (o) {
  const r = await _sg19.apply(this, arguments);
  try {
    ZA.act.clear();
    ZA.cur = null;
    ZA.curLv = -1;
    ZA.fresh = 4;
    if (G.zm && P.zs) {
      ZA.clk = P.zs.zclk || 0;
      if (!(o && o.load)) P.zs.za0 = [Math.floor(P.x / ZA.S), Math.floor(P.z / ZA.S)];
      /* tira os zumbis que nasceram antes das áreas existirem */ for (const m of MOBS.slice())
        if (m.zv && !m.zz) killMob(m, false);
    }
  } catch (e) {}
  return r;
};

/* ================= MINE LUIZ 29: CIDADE ISOLADA (modo zumbi) =================
   cidade abandonada no estilo de mapas de apocalipse (original, feita aqui): ruas molhadas com poças que refletem os prédios,
   semáforos, postes de luz, postes de fiação com fios, carros abandonados, barreiras de concreto, contêineres, sacos de areia,
   tambores, barricadas militares, barracas, lixo, cercas, mato e árvores tomando conta das calçadas.
   Água com reflexo certo em qualquer altura (mar, lago, rio ou poça), chuva fazendo ondinhas, rua molhada refletindo. */

/* ---------- 1) TEXTURAS NOVAS DOS OBJETOS (atlas, peças 16×16) ---------- */
const PT = {};
(function () {
  try {
    const g = ATL.getContext('2d');
    const h = (i, x, y, k) => {
      let a =
        Math.imul((x | 0) + i * 131, 374761393) ^
        Math.imul((y | 0) + k * 71, 668265263) ^
        Math.imul(i * 7 + k + 3, 1274126177);
      a = Math.imul(a ^ (a >>> 13), 1274126177);
      a ^= a >>> 16;
      return (a >>> 0) / 4294967296;
    };
    const C = (v) => [
      Math.max(0, Math.min(255, v[0] | 0)),
      Math.max(0, Math.min(255, v[1] | 0)),
      Math.max(0, Math.min(255, v[2] | 0)),
      v.length > 3 ? v[3] : 255,
    ];
    const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    let next = 200;
    const put = (name, fn) => {
      const i = next++;
      PT[name] = i;
      const im = g.createImageData(16, 16);
      let sr = 0,
        sg = 0,
        sb = 0,
        n = 0;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const c = C(fn(x, y, i));
          const o = (y * 16 + x) * 4;
          im.data[o] = c[0];
          im.data[o + 1] = c[1];
          im.data[o + 2] = c[2];
          im.data[o + 3] = c[3];
          if (c[3] > 100) {
            sr += c[0];
            sg += c[1];
            sb += c[2];
            n++;
          }
        }
      g.putImageData(im, (i % 8) * 16, Math.floor(i / 8) * 16);
      if (n) AVG[i] = [(sr / n) | 0, (sg / n) | 0, (sb / n) | 0];
    };
    const rust = (c, i, x, y, k) => {
      const r = h(i, x >> 1, y >> 1, k);
      if (r > 0.82) return mix(c, [120, 62, 30], 0.75);
      if (r > 0.74) return mix(c, [150, 84, 40], 0.45);
      return c;
    };
    /* contêiner ondulado (vermelho, azul, verde) com ferrugem e sujeira escorrendo */
    const pmCont = (base) => (x, y, i) => {
      const p = x % 3;
      let c = mul(base, (p === 0 ? 0.7 : p === 1 ? 1.12 : 0.92) * (0.94 + h(i, x, y, 1) * 0.08));
      if (y <= 1 || y >= 14) c = mul(base, 0.55);
      c = rust(c, i, x, y, 2);
      if (h(i, x, 0, 3) > 0.75 && y > 9) c = mix(c, [90, 60, 40], 0.35);
      return c;
    };
    put('contR', pmCont([200, 34, 26]));
    put('contB', pmCont([24, 74, 176]));
    put('contG', pmCont([40, 124, 52]));
    put('contO', pmCont([226, 124, 22]));
    put('rust', (x, y, i) => {
      const n = h(i, x, y, 1),
        m = h(i, x >> 2, y >> 2, 2);
      return mix([96, 58, 36], [150, 86, 44], n * 0.6 + m * 0.4);
    });
    /* tambor com faixas xadrez vermelho/branco (barricada) */
    put('check', (x, y, i) => {
      const on = ((x >> 2) + (y >> 2)) % 2 === 0;
      let c = on ? [210, 40, 36] : [232, 230, 222];
      c = mul(c, 0.9 + h(i, x, y, 1) * 0.15);
      if (h(i, x, y, 4) > 0.9) c = mul(c, 0.7);
      return c;
    });
    const drum = (base) => (x, y, i) => {
      let c = mul(base, 0.88 + h(i, x, y, 1) * 0.16);
      if (y === 2 || y === 3 || y === 12 || y === 13) c = mul(c, 0.68);
      if (x === 0 || x === 15) c = mul(c, 0.75);
      return rust(c, i, x, y, 5);
    };
    put('drumB', drum([36, 72, 150]));
    put('drumR', drum([160, 40, 32]));
    put('drumY', drum([200, 160, 40]));
    put('jersey', (x, y, i) => {
      let c = mul([168, 166, 158], 0.86 + h(i, x, y, 1) * 0.18);
      if (h(i, x >> 1, y, 3) > 0.9) c = mul(c, 0.78);
      if (y > 12) c = mix(c, [96, 90, 80], 0.35);
      return c;
    });
    put('hazard', (x, y) => (((x + y) >> 2) % 2 === 0 ? [226, 186, 30] : [28, 28, 30]));
    put('sand', (x, y, i) => {
      const row = y >> 2,
        off = row % 2 ? 4 : 0;
      const ed = y % 4 === 3 || (x + off) % 8 === 7;
      let c = mul([176, 156, 112], 0.86 + h(i, x, y, 1) * 0.2);
      if (ed) c = mul(c, 0.62);
      return c;
    });
    put('pallet', (x, y, i) => {
      const gap = y % 5 === 4;
      let c = mul([170, 128, 82], 0.85 + h(i, x, y, 1) * 0.2);
      if (gap) c = [40, 30, 22];
      if (h(i, x, y >> 2, 3) > 0.92) c = mul(c, 0.7);
      return c;
    });
    put('tire', (x, y, i) => {
      let c = [26 + h(i, x, y, 1) * 14, 26, 28];
      if ((x + y * 2) % 5 === 0) c = [16, 16, 18];
      return c;
    });
    const paint = (base) => (x, y, i) => {
      let c = mul(base, 0.9 + h(i, x, y, 1) * 0.1 + (y < 3 ? 0.12 : 0));
      const r = h(i, x >> 1, y >> 1, 4);
      if (r > 0.86) c = mix(c, [110, 64, 34], 0.8);
      else if (r > 0.8) c = mix(c, [60, 56, 52], 0.5);
      if (y === 8) c = mul(c, 0.72);
      return c;
    };
    put('carR', paint([150, 30, 30]));
    put('carB', paint([40, 70, 120]));
    put('carW', paint([206, 206, 200]));
    put('carK', paint([34, 36, 40]));
    put('carG', paint([96, 104, 92]));
    put('burnt', (x, y, i) => {
      const n = h(i, x, y, 1);
      return n > 0.75 ? [110, 64, 36] : n > 0.5 ? [48, 40, 36] : [26, 24, 24];
    });
    put('cglass', (x, y, i) => {
      const s = (x + y) % 13 < 2;
      let c = s ? [120, 140, 150] : [30, 40, 48];
      if (h(i, x, y, 2) > 0.93) c = [170, 180, 180];
      return c;
    });
    put('lensR', (x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      return d < 6 ? mix([255, 80, 60], [160, 10, 10], d / 6) : [20, 20, 22];
    });
    put('lensOff', (x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      return d < 6 ? [46, 52, 40] : [20, 20, 22];
    });
    put('pole', (x, y, i) => {
      let c = mul([120, 124, 126], 0.9 + h(i, x, y, 1) * 0.1 + (x < 5 ? 0.12 : x > 11 ? -0.12 : 0));
      return rust(c, i, x, y, 6);
    });
    put('wpole', (x, y, i) => {
      let c = mul([92, 70, 50], 0.82 + h(i, x, y >> 2, 1) * 0.25);
      if (x % 5 === 2 && h(i, x, y, 2) > 0.4) c = mul(c, 0.75);
      return c;
    });
    put('wire', () => [14, 14, 16]);
    put('tent', (x, y, i) => {
      let c = mul([92, 98, 62], 0.86 + h(i, x, y, 1) * 0.14);
      if (y % 8 === 0) c = mul(c, 0.75);
      if (h(i, x >> 2, y >> 2, 3) > 0.85) c = mul(c, 0.82);
      return c;
    });
    put('trash', (x, y, i) => {
      const s = h(i, x, y, 1);
      return s > 0.9 ? [90, 92, 98] : s > 0.6 ? [34, 34, 38] : [16, 16, 18];
    });
    put('fence', (x, y) => {
      const a = (x + y) % 6 === 0 || (x - y + 16) % 6 === 0;
      return a ? [150, 154, 158, 255] : [0, 0, 0, 0];
    });
    put('barb', (x, y) => {
      const a = Math.abs(Math.sin((x + y * 0.3) * 0.8) * 6 - (y % 8)) < 1.2 || (x * 3 + y) % 11 === 0;
      return a ? [110, 112, 116, 255] : [0, 0, 0, 0];
    });
    put('dump', (x, y, i) => {
      let c = mul([40, 92, 62], 0.86 + h(i, x, y, 1) * 0.14);
      if (y % 6 === 0) c = mul(c, 0.72);
      return rust(c, i, x, y, 7);
    });
    put('lamp', (x, y) => [226, 224, 200]);
    put('plate', (x, y) =>
      x > 1 && x < 14 && y > 4 && y < 11
        ? y === 5 || y === 10
          ? [30, 30, 40]
          : [228, 228, 220]
        : [30, 30, 34],
    );
    put('sign', (x, y, i) => {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      return d < 6.5 ? (d > 5.5 ? [240, 240, 240] : [180, 20, 24]) : [0, 0, 0, 0];
    });
    put('cardbox', (x, y, i) => {
      let c = mul([168, 124, 72], 0.86 + h(i, x, y, 1) * 0.18);
      if (y === 7 || y === 8) c = [150, 140, 120];
      return c;
    });
    put('scaff', (x, y) =>
      x < 2 || x > 13 || y < 2 || y > 13 || Math.abs(x - y) < 1.5 ? [200, 160, 40, 255] : [0, 0, 0, 0],
    );
    if (typeof ATLAS_TEX !== 'undefined' && ATLAS_TEX) ATLAS_TEX.needsUpdate = true;
    try {
      ATL0 = null;
    } catch (e) {}
  } catch (e) {
    console.warn('texturas cidade', e);
  }
})();

/* ---------- 2) MODELOS (em metros = blocos); cada objeto ocupa várias células e é montado por peças ---------- */
const K0 = T.black_gloss,
  CHR = T.chrome;
const PMD = {},
  PML = [];
function pmDef(name, sx, sy, sz, boxes) {
  const m = { name, sx, sy, sz, boxes, id: PML.length };
  PMD[name] = m;
  PML.push(m);
  return m;
}
function pmCar(name, P, Gl, burn) {
  const B2 = [];
  const W = (T) => B2.push(T);
  for (const [x0, z0] of [
    [0.05, 0.55],
    [1.7, 0.55],
    [0.05, 2.75],
    [1.7, 2.75],
  ])
    W([x0, 0, z0, x0 + 0.25, 0.62, z0 + 0.7, PT.tire, PT.tire]);
  W([0.12, 0.28, 0.1, 1.88, 0.92, 3.9, P, P]);
  W([0.1, 0.22, 3.86, 1.9, 0.5, 4, K0, K0]);
  W([0.1, 0.22, 0, 1.9, 0.5, 0.14, K0, K0]);
  W([0.22, 0.92, 1.0, 1.78, 1.48, 2.85, Gl, P]);
  W([0.27, 1.48, 1.15, 1.73, 1.56, 2.7, P, P]);
  if (!burn) {
    W([0.2, 0.6, 3.9, 0.55, 0.75, 3.97, PT.lamp, PT.lamp]);
    W([1.45, 0.6, 3.9, 1.8, 0.75, 3.97, PT.lamp, PT.lamp]);
    W([0.2, 0.62, 0.03, 0.5, 0.76, 0.1, PT.lensR, PT.lensR]);
    W([1.5, 0.62, 0.03, 1.8, 0.76, 0.1, PT.lensR, PT.lensR]);
    W([0.7, 0.3, -0.02, 1.3, 0.48, 0.04, PT.plate, PT.plate]);
  }
  W([0.65, 0.42, 3.9, 1.35, 0.68, 3.96, K0, K0]);
  return pmDef(name, 2, 2, 4, B2);
}
pmCar('carR', PT.carR, PT.cglass);
pmCar('carB', PT.carB, PT.cglass);
pmCar('carW', PT.carW, PT.cglass);
pmCar('carK', PT.carK, PT.cglass);
pmCar('carG', PT.carG, PT.cglass);
pmCar('carX', PT.burnt, K0, 1);
pmDef('jersey', 1, 1, 2, [
  [0.15, 0, 0, 0.85, 0.25, 2, PT.jersey, PT.jersey],
  [0.3, 0.25, 0, 0.7, 0.55, 2, PT.jersey, PT.jersey],
  [0.37, 0.55, 0, 0.63, 0.85, 2, PT.jersey, PT.jersey],
  [0.369, 0.66, 0.3, 0.631, 0.76, 0.8, PT.hazard, PT.jersey],
  [0.369, 0.66, 1.2, 0.631, 0.76, 1.7, PT.hazard, PT.jersey],
]);
const pmCyl = (t, top, y0, y1, r) => [
  [0.5 - r, y0, 0.5 - r * 0.6, 0.5 + r, y1, 0.5 + r * 0.6, t, top],
  [0.5 - r * 0.6, y0, 0.5 - r, 0.5 + r * 0.6, y1, 0.5 + r, t, top],
  [0.5 - r * 0.85, y0, 0.5 - r * 0.85, 0.5 + r * 0.85, y1, 0.5 + r * 0.85, t, top],
];
pmDef('brl', 1, 1, 1, [...pmCyl(PT.check, K0, 0, 0.95, 0.27)]);
pmDef('drumB', 1, 1, 1, [...pmCyl(PT.drumB, PT.drumB, 0, 0.9, 0.28)]);
pmDef('drumR', 1, 1, 1, [...pmCyl(PT.drumR, PT.drumR, 0, 0.9, 0.28)]);
pmDef('drumY', 1, 1, 1, [...pmCyl(PT.drumY, PT.drumY, 0, 0.9, 0.28)]);
pmDef('drumX', 1, 1, 1, [...pmCyl(PT.rust, PT.rust, 0, 0.9, 0.28)]);
pmDef('drumFall', 1, 1, 1, [
  [0.05, 0, 0.22, 0.95, 0.56, 0.78, PT.drumB, PT.drumB],
  [0.0, 0.05, 0.28, 0.06, 0.5, 0.72, PT.drumB, PT.drumB],
]);
pmDef('sand', 1, 1, 1, [
  [0.02, 0, 0.22, 0.98, 0.28, 0.78, PT.sand, PT.sand],
  [0.06, 0.28, 0.25, 0.94, 0.55, 0.75, PT.sand, PT.sand],
  [0.1, 0.55, 0.28, 0.9, 0.8, 0.72, PT.sand, PT.sand],
]);
pmDef(
  'pal',
  1,
  1,
  1,
  (() => {
    const a = [];
    for (let k = 0; k < 4; k++) {
      const y = k * 0.15;
      a.push([0.05, y + 0.1, 0.05, 0.95, y + 0.14, 0.95, PT.pallet, PT.pallet]);
      for (const x of [0.05, 0.45, 0.82]) a.push([x, y, 0.05, x + 0.13, y + 0.1, 0.95, PT.pallet, PT.pallet]);
    }
    return a;
  })(),
);
pmDef('tires', 1, 1, 1, [
  ...pmCyl(PT.tire, K0, 0, 0.24, 0.36),
  ...pmCyl(PT.tire, K0, 0.24, 0.48, 0.35),
  ...pmCyl(PT.tire, K0, 0.48, 0.72, 0.36),
]);
pmDef('bags', 1, 1, 1, [
  [0.08, 0, 0.1, 0.5, 0.42, 0.5, PT.trash, PT.trash],
  [0.45, 0, 0.35, 0.92, 0.5, 0.85, PT.trash, PT.trash],
  [0.15, 0, 0.55, 0.5, 0.32, 0.92, PT.trash, PT.trash],
  [0.3, 0.38, 0.3, 0.62, 0.62, 0.6, PT.trash, PT.trash],
]);
pmDef('boxes', 1, 1, 1, [
  [0.05, 0, 0.08, 0.6, 0.45, 0.6, PT.cardbox, PT.cardbox],
  [0.5, 0, 0.45, 0.95, 0.38, 0.92, PT.cardbox, PT.cardbox],
  [0.15, 0.45, 0.15, 0.55, 0.75, 0.52, PT.cardbox, PT.cardbox],
]);
pmDef('dump', 2, 2, 1, [
  [0.05, 0.12, 0.1, 1.95, 1.25, 0.9, PT.dump, PT.dump],
  [0.02, 1.25, 0.05, 1.98, 1.35, 0.95, PT.dump, K0],
  [0.15, 0, 0.2, 0.3, 0.12, 0.35, K0, K0],
  [1.7, 0, 0.2, 1.85, 0.12, 0.35, K0, K0],
  [0.15, 0, 0.65, 0.3, 0.12, 0.8, K0, K0],
  [1.7, 0, 0.65, 1.85, 0.12, 0.8, K0, K0],
]);
pmDef('tent', 3, 3, 4, [
  [0.1, 0, 0.1, 2.9, 0.8, 3.9, PT.tent, PT.tent],
  [0.45, 0.8, 0.1, 2.55, 1.5, 3.9, PT.tent, PT.tent],
  [0.85, 1.5, 0.1, 2.15, 2.05, 3.9, PT.tent, PT.tent],
  [1.25, 2.05, 0.1, 1.75, 2.4, 3.9, PT.tent, PT.tent],
  [1.05, 0, 3.88, 1.95, 1.35, 3.93, K0, K0],
  [1.45, 0, 3.93, 1.55, 2.4, 4.2, PT.wpole, PT.wpole],
]);
pmDef('barb', 1, 1, 1, [
  [0.02, 0, 0.3, 0.98, 0.62, 0.7, PT.barb, PT.barb],
  [0.02, 0.08, 0.22, 0.98, 0.52, 0.78, PT.barb, PT.barb],
]);
pmDef('fence', 1, 2, 1, [
  [0.45, 0, 0.45, 0.55, 2, 0.55, PT.pole, PT.pole],
  [0.48, 0, 0, 0.52, 1.9, 1, PT.fence, PT.fence],
  [0.46, 1.88, 0, 0.54, 1.94, 1, PT.pole, PT.pole],
]);
const pmCont = (c, y) => [
  [0.28, y, 0, 2.72, y + 2.6, 6, c, c],
  [0.24, y, 0, 0.4, y + 2.6, 0.15, PT.rust, PT.rust],
  [2.6, y, 0, 2.76, y + 2.6, 0.15, PT.rust, PT.rust],
  [0.24, y, 5.85, 0.4, y + 2.6, 6, PT.rust, PT.rust],
  [2.6, y, 5.85, 2.76, y + 2.6, 6, PT.rust, PT.rust],
  [0.24, y + 2.5, 0, 2.76, y + 2.62, 6, PT.rust, c],
  [0.9, y + 0.2, 5.98, 0.96, y + 2.4, 6.04, CHR, CHR],
  [2.04, y + 0.2, 5.98, 2.1, y + 2.4, 6.04, CHR, CHR],
];
for (const [n, a, b] of [
  ['contR', PT.contR, PT.contB],
  ['contB', PT.contB, PT.contG],
  ['contG', PT.contG, PT.contR],
  ['contO', PT.contO, PT.contB],
]) {
  pmDef(n, 3, 3, 6, pmCont(a, 0));
  pmDef(n + '2', 3, 6, 6, [...pmCont(a, 0), ...pmCont(b, 2.62)]);
}
/* semáforo: poste na ponta (x 4) e braço por cima da rua; luz vermelha acesa */
pmDef('tl', 5, 7, 1, [
  [4.36, 0, 0.36, 4.64, 0.3, 0.64, PT.pole, PT.pole],
  [4.43, 0, 0.43, 4.57, 6, 0.57, PT.pole, PT.pole],
  [0.5, 5.74, 0.45, 4.57, 5.86, 0.55, PT.pole, PT.pole],
  [1.05, 4.75, 0.32, 1.35, 5.74, 0.68, K0, K0],
  [1.1, 5.43, 0.29, 1.3, 5.63, 0.32, PT.lensR, PT.lensR, 12],
  [1.1, 5.17, 0.29, 1.3, 5.37, 0.32, PT.lensOff, PT.lensOff],
  [1.1, 4.91, 0.29, 1.3, 5.11, 0.32, PT.lensOff, PT.lensOff],
  [1.1, 5.43, 0.68, 1.3, 5.63, 0.71, PT.lensR, PT.lensR, 12],
  [1.1, 5.17, 0.68, 1.3, 5.37, 0.71, PT.lensOff, PT.lensOff],
  [2.45, 4.75, 0.32, 2.75, 5.74, 0.68, K0, K0],
  [2.5, 5.43, 0.29, 2.7, 5.63, 0.32, PT.lensR, PT.lensR, 12],
  [2.5, 5.17, 0.29, 2.7, 5.37, 0.32, PT.lensOff, PT.lensOff],
  [2.5, 4.91, 0.29, 2.7, 5.11, 0.32, PT.lensOff, PT.lensOff],
  [4.3, 2.1, 0.6, 4.7, 2.6, 0.8, K0, K0],
  [4.35, 2.35, 0.79, 4.65, 2.55, 0.81, PT.lensR, PT.lensR, 12],
]);
/* poste de luz: braço curvo e luminária (apagada; algumas ainda piscam) */
const lampB = (lit) => [
  [2.38, 0, 0.38, 2.62, 0.25, 0.62, PT.pole, PT.pole],
  [2.44, 0, 0.44, 2.56, 6.6, 0.56, PT.pole, PT.pole],
  [1.0, 6.5, 0.46, 2.56, 6.6, 0.54, PT.pole, PT.pole],
  [0.65, 6.3, 0.32, 1.35, 6.5, 0.68, K0, K0],
  [0.7, 6.27, 0.37, 1.3, 6.3, 0.63, PT.lamp, PT.lamp, lit ? 12 : null],
];
pmDef('sl', 3, 7, 1, lampB(0));
pmDef('slOn', 3, 7, 1, lampB(1));
/* poste de madeira com cruzeta e transformador */
pmDef('pp', 1, 10, 1, [
  [0.4, 0, 0.4, 0.6, 9.4, 0.6, PT.wpole, PT.wpole],
  [0, 8.6, 0.44, 1, 8.75, 0.56, PT.wpole, PT.wpole],
  [0.08, 8.75, 0.47, 0.14, 8.86, 0.53, CHR, CHR],
  [0.86, 8.75, 0.47, 0.92, 8.86, 0.53, CHR, CHR],
  [0.6, 6.8, 0.32, 0.92, 7.6, 0.68, PT.pole, PT.pole],
  [0.6, 7.6, 0.4, 0.9, 7.7, 0.6, K0, K0],
]);
/* fios: 8 alturas de barriga entre os postes */
for (let s = 0; s < 8; s++) {
  const y = 0.82 - s * 0.085;
  pmDef('w' + s, 1, 1, 1, [
    [0.09, y, 0, 0.13, y + 0.03, 1, PT.wire, PT.wire],
    [0.87, y, 0, 0.91, y + 0.03, 1, PT.wire, PT.wire],
  ]);
}
pmDef('stop', 1, 3, 1, [
  [0.47, 0, 0.47, 0.53, 2.2, 0.53, PT.pole, PT.pole],
  [0.2, 1.9, 0.45, 0.8, 2.5, 0.5, PT.sign, PT.sign],
]);
pmDef('scaf', 1, 4, 1, [[0, 0, 0, 1, 4, 1, PT.scaff, PT.scaff]]);

/* ---------- 3) BLOCO "PEÇA DE OBJETO": usa a Banqueta (243) como portador; identidade calculada pela posição ---------- */
const PCAR = 243,
  PBOX = new Map(),
  PCELL = new Map(),
  PLOT = new Map();
function pmEnc(mid, ci, rot) {
  return (mid * 1024 + ci) * 4 + rot;
}
function pmBoxes(enc) {
  let r = PBOX.get(enc);
  if (r) return r;
  const rot = enc & 3,
    ci = (enc >> 2) & 1023,
    m = PML[enc >> 12];
  if (!m) return null;
  const fx = rot & 1 ? m.sz : m.sx,
    fz = rot & 1 ? m.sx : m.sz,
    ix = ci % fx,
    iy = Math.floor(ci / fx) % m.sy,
    iz = Math.floor(ci / (fx * m.sy));
  r = [];
  const tr = (x, z) =>
    rot === 0 ? [x, z] : rot === 1 ? [m.sz - z, x] : rot === 2 ? [m.sx - x, m.sz - z] : [z, m.sx - x];
  for (const b of m.boxes) {
    const a = tr(b[0], b[2]),
      c = tr(b[3], b[5]);
    let x0 = Math.min(a[0], c[0]),
      x1 = Math.max(a[0], c[0]),
      z0 = Math.min(a[1], c[1]),
      z1 = Math.max(a[1], c[1]),
      y0 = b[1],
      y1 = b[4];
    x0 = Math.max(x0, ix);
    x1 = Math.min(x1, ix + 1);
    z0 = Math.max(z0, iz);
    z1 = Math.min(z1, iz + 1);
    y0 = Math.max(y0, iy);
    y1 = Math.min(y1, iy + 1);
    if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4 || z1 - z0 < 1e-4) continue;
    r.push(
      BX(
        x0 - ix,
        y0 - iy,
        z0 - iz,
        x1 - ix,
        y1 - iy,
        z1 - iz,
        b[6],
        b[7] == null ? b[6] : b[7],
        null,
        b[8] == null ? null : b[8],
      ),
    );
  }
  if (!r.length) r.push(BX(0.49, 0, 0.49, 0.51, 0.02, 0.51, PT.wire));
  PBOX.set(enc, r);
  if (PBOX.size > 6000) PBOX.clear();
  return r;
}
const ZV20 = () => G.zm && P.zs && P.zs.v20;
(function () {
  const bd = BD[PCAR];
  if (!bd) return;
  const base = bd.boxes;
  bd.dyn = function (wx, y, wz, m) {
    if (ZV20()) {
      const e = propAt(wx, y, wz);
      if (e != null) {
        const b = pmBoxes(e);
        if (b) return b;
      }
    }
    return base;
  };
  bd.cbDyn = true;
})();
const _bb20 = breakBlock;
breakBlock = function (x, y, z) {
  if (getB(x, y, z) === PCAR && ZV20() && propAt(x, y, z) != null) {
    const d = BD[PCAR].drop;
    BD[PCAR].drop = null;
    try {
      return _bb20.apply(this, arguments);
    } finally {
      BD[PCAR].drop = d;
    }
  }
  return _bb20.apply(this, arguments);
};

/* ---------- 4) ONDE FICA CADA OBJETO (por quarteirão, sempre igual para a mesma semente) ---------- */
const H20 = (a, b, c) => zHash(a, b, c);
function lotInst(lx, lz) {
  const k = lx + ',' + lz;
  let L = PLOT.get(k);
  if (L) return L;
  L = [];
  PLOT.set(k, L);
  if (PLOT.size > 500) {
    PLOT.clear();
    PCELL.clear();
    PLOT.set(k, L);
  }
  const X = lx * CITY_L,
    Z = lz * CITY_L,
    y = CITY_H + 1,
    ok = (gx, gz) => {
      const wx = X + gx,
        wz = Z + gz;
      return cityK(wx, wz) > 0.999 && heightAt(wx, wz) === CITY_H;
    };
  if (!ok(12, 12) && !ok(2, 2)) return L;
  const A = (n, gx, gz, rot, dy) => L.push([PMD[n].id, X + gx, y + (dy || 0), Z + gz, rot]);
  const d = cityDist(lx, lz),
    r = (i) => H20(lx * 7 + i, lz * 13 - i, 2020 + i);
  /* semáforos no cruzamento */ if (ok(7, 7) && ok(2, 2) && r(1) < 0.7) {
    A('tl', 3, 7, 0);
    A('tl', 7, 3, 1);
  }
  /* postes de luz nas calçadas, braço sobre a rua */ for (const g of [12, 18]) {
    if (ok(7, g) && r(2 + g) < 0.85) A(r(3 + g) < 0.08 ? 'slOn' : 'sl', 5, g, 0);
    if (ok(g, 7) && r(4 + g) < 0.85) A(r(5 + g) < 0.08 ? 'slOn' : 'sl', g, 5, 1);
  }
  /* postes de fiação e fios ao longo da calçada (linha contínua pela cidade) */
  if (H20(lx, 999, 77) < 0.62) {
    for (let gz = 0; gz < CITY_L; gz++) {
      if (!ok(23, gz)) continue;
      if (gz === 12) {
        A('pp', 23, 12, 0);
        continue;
      }
      const t = ((gz - 12 + CITY_L) % CITY_L) / CITY_L,
        s = Math.min(7, Math.floor(4 * t * (1 - t) * 8));
      A('w' + s, 23, gz, 0, 8);
    }
  }
  /* carros abandonados nas pistas */
  const CARS = ['carR', 'carB', 'carW', 'carK', 'carG', 'carX', 'carX'],
    car = (i) => CARS[Math.floor(r(i) * CARS.length)];
  for (const [i, lane] of [
    [10, 1],
    [11, 3],
  ]) {
    if (r(i) < 0.7) {
      const gz = 7 + Math.floor(r(i + 20) * 12);
      if (ok(lane, gz) && ok(lane + 1, gz + 3)) A(car(i + 40), lane, gz, r(i + 60) < 0.5 ? 0 : 2);
    }
  }
  for (const [i, lane] of [
    [12, 1],
    [13, 3],
  ]) {
    if (r(i) < 0.65) {
      const gx = 7 + Math.floor(r(i + 20) * 12);
      if (ok(gx, lane) && ok(gx + 3, lane + 1)) A(car(i + 40), gx, lane, r(i + 60) < 0.5 ? 1 : 3);
    }
  }
  /* barricada militar em alguns cruzamentos: barreiras de concreto, contêineres empilhados, sacos de areia, arame farpado, barraca */
  if (r(30) < 0.16 && ok(2, 9) && ok(4, 14)) {
    for (const gx of [0, 2, 4]) if (gx !== 2 || r(31) < 0.5) A('jersey', gx, 8, 1);
    const cc = ['contR', 'contB', 'contG', 'contO'][Math.floor(r(32) * 4)];
    A(cc + (r(33) < 0.5 ? '2' : ''), 0, 11, 1);
    A('sand', 3, 11, 0);
    A('sand', 4, 11, 0);
    A('sand', 5, 11, 0);
    A('barb', 3, 10, 0);
    A('barb', 4, 10, 0);
    A('barb', 5, 10, 0);
    A('brl', 1, 7, 0);
    A('brl', 5, 7, 0);
    A('drumR', 4, 15, 0);
    A('drumB', 5, 16, 0);
    if (ok(9, 6)) A('tent', 8, 9, 0);
  } else if (r(34) < 0.18 && ok(9, 2)) {
    /* fila de barreiras e tambores atravessando a rua */ for (let gz = 0; gz < 6; gz += 2)
      if (r(35 + gz) < 0.8) A('jersey', 9, gz, 0);
    A('brl', 11, 1, 0);
    A('brl', 11, 4, 0);
  }
  /* contêineres largados nas ruas em bairro pobre/médio */
  if (d !== 'rico' && r(40) < 0.12 && ok(1, 9))
    A(['contR', 'contB', 'contG', 'contO'][Math.floor(r(41) * 4)] + (r(42) < 0.4 ? '2' : ''), 1, 9, 0);
  /* lixo e objetos nas calçadas */
  const side = [];
  for (let g = 8; g < 22; g++) {
    side.push([6, g]);
    side.push([g, 6]);
    side.push([22, g]);
    side.push([g, 22]);
  }
  for (let i = 0; i < side.length; i++) {
    const [gx, gz] = side[i];
    const q = H20(X + gx, Z + gz, 555);
    if (!ok(gx, gz)) continue;
    if (q < 0.035) A('bags', gx, gz, 0);
    else if (q < 0.05)
      A(
        ['drumB', 'drumR', 'drumY', 'drumX', 'drumFall'][Math.floor(H20(X + gx, Z + gz, 556) * 5)],
        gx,
        gz,
        Math.floor(H20(X + gx, Z + gz, 557) * 4),
      );
    else if (q < 0.058) A('tires', gx, gz, 0);
    else if (q < 0.066) A('pal', gx, gz, 0);
    else if (q < 0.075) A('boxes', gx, gz, 0);
    else if (q < 0.079) A('brl', gx, gz, 0);
  }
  if (r(50) < 0.3 && ok(22, 9) && ok(22, 10)) A('dump', 21, 9, 1);
  if (r(51) < 0.25 && ok(6, 15)) A('stop', 6, 15, 0);
  return L;
}
function cellsOf(it) {
  const m = PML[it[0]],
    rot = it[4],
    fx = rot & 1 ? m.sz : m.sx,
    fz = rot & 1 ? m.sx : m.sz,
    out = [];
  let ci = 0;
  for (let iz = 0; iz < fz; iz++)
    for (let iy = 0; iy < m.sy; iy++)
      for (let ix = 0; ix < fx; ix++) {
        out.push([it[1] + ix, it[2] + iy, it[3] + iz, pmEnc(it[0], ix + iy * fx + iz * fx * m.sy, rot)]);
        ci++;
      }
  return out;
}
/* mapa célula → peça (para o desenho reconhecer a peça mesmo depois de salvar/carregar) */
function lotCells(lx, lz) {
  const k = lx + ',' + lz;
  let M = PCELL.get(k);
  if (M) return M;
  M = new Map();
  for (const it of lotInst(lx, lz))
    for (const c of cellsOf(it)) {
      const kk = c[0] + ',' + c[1] + ',' + c[2];
      if (!M.has(kk) || PML[it[0]].name === 'tl') M.set(kk, c[3]);
    }
  PCELL.set(k, M);
  return M;
}
function propAt(wx, y, wz) {
  const v = lotCells(Math.floor(wx / CITY_L), Math.floor(wz / CITY_L)).get(wx + ',' + y + ',' + wz);
  return v == null ? null : v;
}

/* ---------- 5) GERAÇÃO DA CIDADE ISOLADA (só em mundo zumbi novo) ---------- */
ZDEF.v20 = 1;
const ZREPL = new Set([
  0,
  B.TALLGRASS,
  B.FERN,
  B.BUSH,
  B.DRYGRASS,
  B.LITTER,
  B.FLOWER_R,
  B.FLOWER_Y,
  B.FLOWER_W,
  B.FLOWER_B,
  B.FLOWER_PU,
  B.VINE,
]);
function cityPost20(ch) {
  const d = ch.d,
    ox = ch.cx * 16,
    oz = ch.cz * 16,
    I = (x, y, z) => x + z * 16 + y * 256,
    get = (x, y, z) => (x < 0 || z < 0 || x > 15 || z > 15 || y < 0 || y >= WH ? 0 : d[I(x, y, z)]),
    set = (x, y, z, v) => {
      if (x < 0 || z < 0 || x > 15 || z > 15 || y < 1 || y >= WH) return;
      if (d[I(x, y, z)] === B.BEDROCK) return;
      d[I(x, y, z)] = v;
    };
  const r = zR(Math.floor(zHash(ch.cx, ch.cz, 2077) * 4294967296)),
    Y = CITY_H;
  /* tira os postes antigos (barras de metal) para pôr os novos modelos */
  for (let z = 0; z < 16; z++)
    for (let x = 0; x < 16; x++) {
      const wx = ox + x,
        wz = oz + z,
        gx = cmod(wx, CITY_L),
        gz = cmod(wz, CITY_L);
      if (heightAt(wx, wz) !== CITY_H || cityK(wx, wz) < 0.999) continue;
      if (
        (gx === 7 && gz === 7) ||
        ((gx === 7 || gx === 22) && (gz === 12 || gz === 18)) ||
        ((gz === 7 || gz === 22) && (gx === 12 || gx === 18))
      )
        for (let y = Y + 1; y <= Y + 5; y++) {
          const v = get(x, y, z);
          if (v === B.METAL || v === B.GLOWSTONE) set(x, y, z, 0);
        }
    }
  /* prédios: vidros quebrados, janelas tapadas com tábuas no térreo, paredes sujas */
  let wallN = 0;
  for (let i = 0; i < d.length; i++) {
    const v = d[i];
    const y = i >> 8;
    if (v === B.GLASS || v === B.WINDOW) {
      const q = zHash(i, ox, oz);
      if (q < 0.42) d[i] = 0;
      else if (y <= Y + 4 && q < 0.55) d[i] = B.PLANKS;
    } else if (ZWALL.has(v)) {
      wallN++;
      if (zHash(i, oz, ox) < 0.02) d[i] = B.COBBLE;
    }
  }
  /* às vezes um pedaço de prédio desabou */
  if (wallN > 400 && r() < 0.12) {
    const x0 = Math.floor(r() * 16),
      z0 = Math.floor(r() * 16);
    let top = 0;
    for (let y = WH - 1; y > 0; y--)
      if (d[I(x0, y, z0)]) {
        top = y;
        break;
      }
    if (top > Y + 10) {
      const y0 = Y + 8 + Math.floor(r() * Math.max(1, top - Y - 8)),
        R = 2.2 + r() * 2.2;
      for (let y = Math.floor(y0 - R); y <= y0 + R; y++)
        for (let z = Math.floor(z0 - R); z <= z0 + R; z++)
          for (let x = Math.floor(x0 - R); x <= x0 + R; x++)
            if (Math.hypot(x - x0, (y - y0) * 1.1, z - z0) <= R * (0.82 + zHash(x + ox, y, z + oz) * 0.3))
              set(x, y, z, 0);
    }
  }
  /* rua e calçada: poças de chuva, rachaduras, entulho, mato e árvores */
  for (let z = 0; z < 16; z++)
    for (let x = 0; x < 16; x++) {
      const wx = ox + x,
        wz = oz + z;
      if (heightAt(wx, wz) !== CITY_H || cityK(wx, wz) < 0.999) continue;
      const g0 = get(x, Y, z);
      const gx = cmod(wx, CITY_L),
        gz = cmod(wz, CITY_L);
      const road = gx < 6 || gz < 6,
        side = !road && (gx < 8 || gz < 8 || gx > 21 || gz > 21);
      if ((road || side) && ZSTREET.has(g0) && get(x, Y + 1, z) === 0) {
        const pn = fbm(wx * 0.13 + 17, wz * 0.13 - 29, 2) + (zHash(wx, 3, wz) - 0.5) * 0.06;
        if (pn > (road ? 0.64 : 0.68) && get(x, Y - 1, z) && !isBridgeCol(wx, wz)) {
          set(x, Y, z, B.WATER);
          continue;
        }
        const q = zHash(wx, 11, wz);
        if (side) {
          if (q < 0.16)
            set(x, Y + 1, z, q < 0.07 ? B.TALLGRASS : q < 0.11 ? B.FERN : q < 0.13 ? B.BUSH : B.DRYGRASS);
          else if (q < 0.2) set(x, Y, z, q < 0.18 ? B.GRASS : B.MUD);
        } else {
          if (q < 0.03) set(x, Y, z, B.GRAVEL);
          else if (q < 0.09 && (gx === 0 || gx === 5 || gz === 0 || gz === 5))
            set(x, Y + 1, z, q < 0.07 ? B.TALLGRASS : B.FERN);
          else if (q < 0.105) set(x, Y + 1, z, B.LITTER);
        }
      }
      /* terreno vazio dos lotes: mato alto */
      if (g0 === B.GRASS && get(x, Y + 1, z) === 0) {
        const q = zHash(wx, 13, wz);
        if (q < 0.06) {
          set(x, Y + 1, z, B.LEAVES);
          if (q < 0.025 && get(x, Y + 2, z) === 0) set(x, Y + 2, z, B.LEAVES);
        } else set(x, Y + 1, z, q < 0.5 ? B.TALLGRASS : q < 0.64 ? B.FERN : q < 0.74 ? B.BUSH : 0);
      }
    }
  /* árvores crescendo nas calçadas e terrenos */
  for (let k = 0; k < 3; k++) {
    const x = 2 + Math.floor(r() * 12),
      z = 2 + Math.floor(r() * 12),
      wx = ox + x,
      wz = oz + z,
      gx = cmod(wx, CITY_L),
      gz = cmod(wz, CITY_L);
    if (r() > 0.35) continue;
    const g0 = get(x, Y, z);
    if (!(g0 === B.GRASS || g0 === B.SIDEWALK || g0 === B.CONCRETE || g0 === B.MUD) || gx < 6 || gz < 6)
      continue;
    let free = true;
    for (let y = Y + 1; y < Y + 8 && free; y++)
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++) {
          const v = get(x + a, y, z + b);
          if (v && !ZREPL.has(v)) {
            free = false;
            break;
          }
        }
    if (!free) continue;
    const ht = 3 + Math.floor(r() * 3);
    set(x, Y, z, B.DIRT);
    for (let y = Y + 1; y <= Y + ht; y++) set(x, y, z, B.LOG);
    for (let y = Y + ht - 1; y <= Y + ht + 2; y++)
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++) {
          const rr2 = a * a + b * b + (y - Y - ht - 0.5) ** 2;
          if (
            rr2 <= 5.2 &&
            !(a === 0 && b === 0 && y <= Y + ht) &&
            ZREPL.has(get(x + a, y, z + b)) &&
            zHash(wx + a, y, wz + b) < 0.86
          )
            set(x + a, y, z + b, B.LEAVES);
        }
  }
  /* trepadeiras encostadas nas paredes */
  for (let z = 0; z < 16; z++)
    for (let x = 0; x < 16; x++)
      for (let y = Y + 1; y < Y + 4; y++) {
        if (get(x, y, z) !== 0) continue;
        const near =
          ZWALL.has(get(x + 1, y, z)) ||
          ZWALL.has(get(x - 1, y, z)) ||
          ZWALL.has(get(x, y, z + 1)) ||
          ZWALL.has(get(x, y, z - 1));
        if (!near) continue;
        const below = get(x, y - 1, z);
        if (!(below && BD[below] && BD[below].solid) && below !== B.VINE) continue;
        if (zHash(ox + x, y, oz + z) < (y === Y + 1 ? 0.22 : 0.5) && (y === Y + 1 || below === B.VINE))
          set(x, y, z, y === Y + 1 && zHash(ox + x, 9, oz + z) < 0.5 ? B.BUSH : B.VINE);
      }
  /* objetos (semáforos, postes, fios, carros, barricadas, contêineres, lixo) */
  const lx0 = Math.floor((ox - 8) / CITY_L),
    lx1 = Math.floor((ox + 24) / CITY_L),
    lz0 = Math.floor((oz - 8) / CITY_L),
    lz1 = Math.floor((oz + 24) / CITY_L);
  for (let lx = lx0; lx <= lx1; lx++)
    for (let lz = lz0; lz <= lz1; lz++)
      for (const it of lotInst(lx, lz)) {
        const m = PML[it[0]],
          big = m.sx * m.sz > 2;
        const cells = cellsOf(it);
        if (!cells.some((c) => c[0] >= ox && c[0] < ox + 16 && c[2] >= oz && c[2] < oz + 16)) continue;
        for (const c of cells) {
          const x = c[0] - ox,
            z = c[2] - oz;
          if (x < 0 || z < 0 || x > 15 || z > 15) continue;
          const v = get(x, c[1], z);
          if (v === B.WATER && c[1] === Y) set(x, Y, z, B.ASPHALT);
          if (!ZREPL.has(v)) continue;
          /* só monta a peça se tiver chão (ou se for parte alta: braço, fio) */ if (c[1] === Y + 1) {
            const u = get(x, Y, z);
            if (u === B.WATER) set(x, Y, z, B.ASPHALT);
          }
          set(x, c[1], z, PCAR);
        }
      }
  /* saque dentro dos prédios (como antes) */
  const cand = [];
  for (let z = 1; z < 15; z++)
    for (let x = 1; x < 15; x++)
      for (let y = Y + 1; y < WH - 3; y++) {
        if (get(x, y, z) || get(x, y + 1, z)) continue;
        const f = get(x, y - 1, z);
        if (!f || !BD[f] || !BD[f].solid || ZLEAF.has(f) || f === PCAR) continue;
        let ceil = false;
        for (let k = 2; k < 7; k++) {
          const q = get(x, y + k, z);
          if (q && BD[q] && BD[q].solid && q !== PCAR) {
            ceil = true;
            break;
          }
        }
        if (!ceil) continue;
        if (
          (BD[get(x + 1, y, z)] || {}).solid ||
          (BD[get(x - 1, y, z)] || {}).solid ||
          (BD[get(x, y, z + 1)] || {}).solid ||
          (BD[get(x, y, z - 1)] || {}).solid
        )
          cand.push([x, y, z]);
      }
  const nl = Math.min(cand.length, wallN > 300 ? 3 : 2);
  for (let k = 0; k < nl; k++) {
    const c = cand.splice(Math.floor(r() * cand.length), 1)[0];
    if (!c) break;
    const roll = r();
    zChest(
      ch,
      c[0],
      c[1],
      c[2],
      roll < 0.12 ? 'med' : roll < 0.2 ? 'police' : roll < 0.3 ? 'shop' : 'city',
      r,
    );
  }
}
const _zp20 = zPost;
zPost = function (ch) {
  _zp20(ch);
  if (!ZV20()) return;
  if (cityK(ch.cx * 16 + 8, ch.cz * 16 + 8) > 0.3) MXsafe(() => cityPost20(ch), 'cidade20');
};

/* ---------- 6) CLIMA DO APOCALIPSE: mais chuva, garoa e neblina no modo zumbi ---------- */
const _wxr20 = wxRandom;
wxRandom = function (w) {
  if (!(G.zm && P.zs && P.zs.v20)) return _wxr20(w);
  const r = Math.random(),
    cold = wbio(Math.floor(P.x), Math.floor(P.z)).cold;
  const k =
    r < 0.16
      ? 'cloudy'
      : r < 0.3
        ? 'fog'
        : r < 0.5
          ? 'drizzle'
          : r < 0.78
            ? cold
              ? 'snow'
              : 'rain'
            : r < 0.88
              ? 'storm'
              : 'sun';
  setWeather(k);
  w.t = w.rain ? rr(120, 260) : rr(90, 200);
  w.fog = Math.max(w.fog || 0, k === 'fog' ? 0.7 : 0.25);
};

/* ---------- 7) REFLEXO DA ÁGUA CERTO: o espelho fica na altura da água que você está vendo (mar, lago, rio ou poça da rua) ---------- */
FX.reflH = null;
let RH20t = 0;
let DUMTEX = null;
function reflPick() {
  const x0 = Math.floor(P.x),
    z0 = Math.floor(P.z);
  if (cityK(P.x, P.z) > 0.6 && Math.abs(P.y - (CITY_H + 2.6)) < 10) return CITY_H + 1;
  let best = null,
    bd = 1e9;
  for (let a = -36; a <= 36; a += 3)
    for (let b = -36; b <= 36; b += 3) {
      const x = x0 + a,
        z = z0 + b,
        c = chunks.get(ck(x >> 4, z >> 4));
      if (!c) continue;
      const lx = ((x % 16) + 16) % 16,
        lz = ((z % 16) + 16) % 16;
      const top = c.hm ? c.hm[lx + lz * 16] : WH - 14;
      for (let y = Math.min(WH - 2, Math.max(top, SEA) + 12); y > 2; y--) {
        const v = c.d[lx + lz * 16 + y * 256];
        if (!v) continue;
        if (v === B.WATER) {
          const dd = a * a + b * b + (P.y - y) * (P.y - y) * 0.5;
          if (dd < bd) {
            bd = dd;
            best = y;
          }
        }
        break;
      }
    }
  return best == null ? SEA + 0.86 : best + 0.86;
}
const _rp20 = FX.reflPass;
FX.reflPass = function () {
  const U = FX.U;
  RH20t -= 1;
  if (RH20t <= 0) {
    RH20t = 12;
    try {
      FX.reflH = reflPick();
    } catch (e) {
      FX.reflH = null;
    }
  }
  if (U.uReflH) U.uReflH.value = FX.reflH != null ? FX.reflH : SEA + 0.86;
  if (!DUMTEX) {
    DUMTEX = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
    DUMTEX.needsUpdate = true;
  }
  const keep = U.tRefl ? U.tRefl.value : null;
  if (U.tRefl) U.tRefl.value = DUMTEX;
  try {
    return _rp20.apply(this, arguments);
  } finally {
    if (U.tRefl) U.tRefl.value = keep;
  }
};

/* mundo zumbi novo começa com tempo fechado de apocalipse */
const _sg20 = startGame;
startGame = async function (o) {
  const r = await _sg20.apply(this, arguments);
  try {
    if (G.zm && P.zs && P.zs.v20 && !(o && o.load)) {
      wxRandom(G.wx);
      if (!G.wx.rain && Math.random() < 0.6) {
        setWeather('drizzle');
      }
    }
  } catch (e) {}
  return r;
};
