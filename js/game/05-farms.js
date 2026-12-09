'use strict';
/* ===== FAZENDAS espalhadas pelas planícies ===== */
const FARM_L = 56,
  FARMC = new Map();
function farmAt(fx, fz) {
  const k = fx + ',' + fz;
  let v = FARMC.get(k);
  if (v !== undefined) return v;
  v = null;
  if (ih(fx, 301, fz) < 0.42) {
    const cx = fx * FARM_L + 28,
      cz = fz * FARM_L + 28,
      bi = biomeAt(cx, cz),
      hb = heightAt(cx, cz, bi);
    if (
      hb > SEA + 1 &&
      hb < SEA + 20 &&
      !(bi.temp > 0.6 && bi.hum < 0.46) &&
      bi.temp >= 0.37 &&
      bi.hum <= 0.55 &&
      cityK(cx, cz) === 0 &&
      bi.mt < 0.1
    ) {
      let ok = true;
      for (const [a, b] of [
        [-18, -18],
        [18, -18],
        [-18, 18],
        [18, 18],
        [-10, 0],
        [10, 0],
      ]) {
        const hh = heightAt(cx + a, cz + b);
        if (Math.abs(hh - hb) > 3 || hh <= SEA + 1 || cityK(cx + a, cz + b) > 0) {
          ok = false;
          break;
        }
      }
      if (ok) v = { cx, cz, hb };
    }
  }
  if (FARMC.size > 3000) FARMC.clear();
  FARMC.set(k, v);
  return v;
}
function farmOf(wx, wz) {
  const f = farmAt(Math.floor(wx / FARM_L), Math.floor(wz / FARM_L));
  if (!f) return null;
  const u = wx - f.cx,
    v = wz - f.cz;
  if (Math.abs(u) > 19 || Math.abs(v) > 19) return null;
  return { f, u, v };
}
function farmCol(d, x, z, wx, wz, h) {
  const F = farmOf(wx, wz);
  if (!F) return false;
  const { f, u, v } = F,
    hb = f.hb,
    S = (y, id) => {
      if (y > 0 && y < WH - 1) d[x + z * 16 + y * 256] = id;
    };
  const flat = (id) => {
    for (let y = h + 1; y < WH - 1; y++) S(y, B.AIR);
    for (let y = Math.min(h, hb) - 2; y < hb; y++) S(y, B.DIRT);
    for (let y = hb + 1; y <= h; y++) S(y, B.AIR);
    S(hb, id);
  };
  /* celeiro vermelho */
  if (u >= -15 && u <= -4 && v >= -7 && v <= 5) {
    flat(B.PLANKS);
    const wall = u === -15 || u === -4 || v === -7 || v === 5;
    for (let y = 1; y <= 5; y++) {
      let id = wall ? B.BARNWOOD : B.AIR;
      if (wall && v === 5 && u >= -11 && u <= -8 && y <= 4) id = B.AIR;
      if (wall && (u === -15 || u === -4) && (v === -7 || v === 5)) id = B.LOG;
      S(hb + y, id);
    }
    for (let k = 0; k < 7; k++) {
      const a = -16 + k,
        b = -3 - k;
      if (a > b) break;
      if (u === a || u === b) S(hb + 6 + k, B.ROOF);
      else if (u > a && u < b && (v === -7 || v === 5)) S(hb + 6 + k, B.BARNWOOD);
    }
    if (!wall && ih(wx, 8, wz) < 0.25) S(hb + 1, B.WHEAT);
    return true;
  }
  /* casa da fazenda */
  if (u >= 5 && u <= 13 && v >= -15 && v <= -8) {
    flat(B.PLANKS);
    const wall = u === 5 || u === 13 || v === -15 || v === -8;
    for (let y = 1; y <= 4; y++) {
      let id = B.AIR;
      if (wall) {
        id = B.PLASTER;
        if ((y === 2 || y === 3) && (u === 7 || u === 11 || v === -12)) id = B.GLASS;
        if (v === -8 && u === 9 && y <= 2) id = B.DOOR;
      } else if (y === 4) id = B.CEIL;
      S(hb + y, id);
    }
    if (!wall) furnPut(S, wx, wz, hb, FURN.farm[u + ',' + v]);
    for (let k = 0; k < 6; k++) {
      const a = -16 + k,
        b = -7 - k;
      if (a > b) break;
      if (v === a || v === b) {
        if (u >= 4 && u <= 14) S(hb + 5 + k, B.ROOF);
      } else if (v > a && v < b && (u === 5 || u === 13)) S(hb + 5 + k, B.PLASTER);
    }
    return true;
  }
  /* cerca em volta */
  if (Math.abs(u) === 19 || Math.abs(v) === 19) {
    if (!(v === 19 && Math.abs(u) <= 2)) S(h + 1, B.PLANKS);
    return true;
  }
  /* plantação: canteiros com trigo e valas de água */
  const field = (v >= 8 && v <= 17 && Math.abs(u) <= 17) || (u >= 1 && u <= 17 && v >= -5 && v <= 5);
  if (field) {
    if (cmod(u, 5) === 2) {
      S(h, B.WATER);
    } else {
      S(h, B.FARMLAND);
      S(h + 1, B.WHEAT);
    }
    for (let y = h + 2; y < h + 8; y++) S(y, B.AIR);
    return true;
  }
  if (v === 6 || v === 7) S(h, B.GRAVEL); /* estradinha de terra */
  return true;
}

function heightAt(x, z, bi) {
  bi = bi || biomeAt(x, z);
  const hills = fbm(x * 0.012 + 100, z * 0.012, 4);
  let h = SEA + (bi.cont - 0.43) * 40 + (hills - 0.5) * 11 + Math.pow(bi.mt, 1.6) * 36;
  const rv = Math.abs(fbm(x * 0.005 + 300, z * 0.005 - 300, 3) - 0.5);
  if (rv < 0.03 && bi.mt < 0.14) h = Math.min(h, SEA - 2 - (1 - rv / 0.03) * 2.5);
  h = homeH(x, z, skullH(x, z, h));
  {
    const ck = cityK(x, z);
    if (ck > 0 && h > SEA - 0.5 && bi.mt < 0.3) h = h + (SEA + 4 - h) * ck;
  }
  return clamp(Math.floor(h), 3, WH - 12);
}
function biomeName(x, z) {
  if (G.dim === 1) return 'Nether';
  const b = biomeAt(x, z),
    h = heightAt(x, z, b);
  if (h < SEA - 8) return 'Oceano profundo';
  if (h < SEA - 1) return 'Oceano';
  if (h <= SEA + 1) return 'Praia';
  if (h > SEA + 24) return h > 46 ? 'Picos nevados' : 'Montanhas';
  if (b.temp > 0.6 && b.hum < 0.46) return 'Deserto';
  if (b.temp < 0.37) return 'Taiga';
  if (b.hum > 0.55) return 'Floresta';
  return 'Planícies';
}
function genChunk(cx, cz) {
  const key = ck(cx, cz);
  if (savedChunks.has(key) && !homeOldSaved(key, savedChunks.get(key))) {
    const d = savedChunks.get(key);
    const ch = { cx, cz, d: new Uint8Array(d), hm: new Uint8Array(256), mesh: null, dirty: true, mod: true };
    calcHM(ch);
    regLights(ch);
    chunks.set(key, ch);
    return ch;
  }
  if (G.dim === 1) return genNether(cx, cz);
  const d = new Uint8Array(CS),
    hm = new Uint8Array(256),
    ox = cx * CH,
    oz = cz * CH,
    col = [];
  for (let z = 0; z < CH; z++)
    for (let x = 0; x < CH; x++) {
      const wx = ox + x,
        wz = oz + z,
        bi = biomeAt(wx, wz),
        h = heightAt(wx, wz, bi);
      const c0 = wbio(wx, wz, bi, h),
        ocean = c0.ocean,
        beach = c0.beach,
        mount = c0.mount,
        desert = c0.desert,
        cold = c0.cold,
        forest = c0.forest;
      col.push(c0);
      let top = B.GRASS,
        sub = B.DIRT;
      if (ocean) {
        top = h < SEA - 6 ? B.GRAVEL : B.SAND;
        sub = B.SAND;
      } else if (beach || desert) {
        top = B.SAND;
        sub = desert ? B.SANDSTONE : B.SAND;
      } else if (mount) {
        top = h > 46 ? B.SNOW : B.STONE;
        sub = B.STONE;
      } else if (cold) {
        top = B.SNOW;
        sub = B.DIRT;
      }
      if (c0.sav && top === B.GRASS) top = B.GRASS_DRY;
      if (c0.jungle && !ocean && !beach && top === B.SAND && h > SEA + 1) top = B.GRASS;
      for (let y = 0; y <= h; y++) {
        let id = B.STONE;
        if (y === 0) id = B.BEDROCK;
        else if (y === 1 && ih(wx, y, wz) < 0.5) id = B.BEDROCK;
        else if (y === h) id = top;
        else if (y > h - 4) id = sub;
        if (id === B.STONE && y > 1) {
          const r = ih(wx * 3 + 1, y * 5 + 2, wz * 7 + 3);
          if (y < 52 && r < 0.011) id = B.COAL;
          else if (y < 40 && r > 0.011 && r < 0.0185) id = B.IRON;
          else if (y < 22 && r > 0.0185 && r < 0.0218) id = B.GOLD;
          else if (y < 13 && r > 0.0218 && r < 0.0236) id = B.DIAMOND;
          else if (y < 40 && r > 0.5 && r < 0.512) id = B.GRAVEL;
        }
        if (y > 4 && y < h - 2 && id !== B.BEDROCK) {
          const c1 = n3(wx * 0.055, y * 0.075, wz * 0.055) * 0.62 + n3(wx * 0.11, y * 0.13, wz * 0.11) * 0.38;
          if (c1 > 0.665)
            id = y <= 6 ? (n3(wx * 0.22, y * 0.35, wz * 0.22) > 0.66 ? B.OBSIDIAN : B.LAVA) : B.AIR;
        }
        d[x + z * 16 + y * 256] = id;
      }
      for (let y = h + 1; y <= SEA; y++)
        d[x + z * 16 + y * 256] = y === SEA && cold && ocean ? B.ICE : B.WATER;
      if (!(h === CITY_H && cityCol(d, x, z, wx, wz, h)) && !(h < CITY_H && bridgeCol(d, x, z, wx, wz, h))) {
        if (!c0.home) farmCol(d, x, z, wx, wz, h);
      }
      if (c0.sk) skullCol(d, x, z, wx, wz, h);
      if (c0.home) homeCol(d, x, z, wx, wz);
      let t = 0;
      for (let y = WH - 1; y >= 0; y--) {
        const id = d[x + z * 16 + y * 256];
        if (id && (!BD[id].tr || BD[id].lf)) {
          t = y;
          break;
        }
      }
      hm[x + z * 16] = t;
    }
  /* vegetação nova: carvalho, bétula, pinheiro, acácia, palmeira, selva com cipós */
  const setB = (wx, y, wz, id, onlyAir) => {
    const lx = wx - ox,
      lz = wz - oz;
    if (lx < 0 || lz < 0 || lx > 15 || lz > 15 || y < 0 || y >= WH) return;
    const i = lx + lz * 16 + y * 256;
    if (onlyAir && d[i] !== 0) return;
    d[i] = id;
  };
  vegGen(d, ox, oz, col, setB);
  for (let z = 0; z < CH; z++)
    for (let x = 0; x < CH; x++) {
      let t = 0;
      for (let y = WH - 1; y >= 0; y--) {
        const id = d[x + z * 16 + y * 256];
        if (id && (!BD[id].tr || BD[id].lf)) {
          t = y;
          break;
        }
      }
      hm[x + z * 16] = t;
    }
  const ch = { cx, cz, d, hm, mesh: null, dirty: true, mod: false };
  chunks.set(key, ch);
  return ch;
}
function calcHM(ch) {
  for (let z = 0; z < CH; z++)
    for (let x = 0; x < CH; x++) {
      let t = 0;
      for (let y = WH - 1; y >= 0; y--) {
        const id = ch.d[x + z * 16 + y * 256];
        if (id && (!BD[id].tr || BD[id].lf)) {
          t = y;
          break;
        }
      }
      ch.hm[x + z * 16] = t;
    }
}
function getB(x, y, z) {
  if (y < 0) return 1;
  if (y >= WH) return 0;
  const ch = chunks.get(ck(x >> 4, z >> 4));
  if (!ch) return -1;
  return ch.d[(x & 15) + (z & 15) * 16 + y * 256];
}
const solidAt = (x, y, z) => {
  const b = getB(x, y, z);
  return b === -1 || BD[b].solid;
};
/* ---- fluxo de água em blocos (queda + espalhamento lateral) ---- */
const waterFlowQueue = [];
const waterFlowQueued = new Set();
const waterFlowLevels = new Map();
let waterFlowWriting = false;
let waterFlowClock = 0;
const waterFlowKey = (x, y, z) => x + ',' + y + ',' + z;
function queueWaterFlow(x, y, z) {
  const key = waterFlowKey(x, y, z);
  if (waterFlowQueued.has(key)) return;
  waterFlowQueued.add(key);
  waterFlowQueue.push([x, y, z]);
}
function waterTick(dt) {
  if (!G.run || G.paused || !waterFlowQueue.length) return;
  waterFlowClock += Math.min(0.05, dt || 0.016);
  if (waterFlowClock < 0.18) return;
  waterFlowClock = 0;
  // Processamento limitado por quadro para não causar travamentos em cascatas grandes.
  let budget = 18;
  while (budget-- > 0 && waterFlowQueue.length) {
    const [x, y, z] = waterFlowQueue.shift();
    const key = waterFlowKey(x, y, z);
    waterFlowQueued.delete(key);
    if (getB(x, y, z) !== B.WATER) continue;
    const level = waterFlowLevels.get(key) ?? 0;
    const belowKey = waterFlowKey(x, y - 1, z);
    const belowBlock = y > 0 ? getB(x, y - 1, z) : 1;
    const fallingIntoFlow = belowBlock === B.WATER && waterFlowLevels.has(belowKey);
    const canFall = belowBlock === 0;
    if (canFall) {
      waterFlowLevels.set(belowKey, level);
      waterFlowWriting = true;
      setB(x, y - 1, z, B.WATER);
      waterFlowWriting = false;
      queueWaterFlow(x, y - 1, z);
    }
    // Enquanto cai, a coluna segue para baixo. Ao encontrar o chão, espalha.
    if (!canFall && !fallingIntoFlow && level < 4) {
      const nextLevel = level + 1;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz;
        if (getB(nx, y, nz) !== 0) continue;
        const nextKey = waterFlowKey(nx, y, nz);
        const oldLevel = waterFlowLevels.get(nextKey);
        if (oldLevel !== undefined && oldLevel <= nextLevel) continue;
        waterFlowLevels.set(nextKey, nextLevel);
        waterFlowWriting = true;
        setB(nx, y, nz, B.WATER);
        waterFlowWriting = false;
        queueWaterFlow(nx, y, nz);
      }
    }
  }
}

function setB(x, y, z, id, silent) {
  if (y < 0 || y >= WH) return;
  const ch = chunks.get(ck(x >> 4, z >> 4));
  if (!ch) return;
  const lx = x & 15,
    lz = z & 15,
    i = lx + lz * 16 + y * 256;
  ch.d[i] = id;
  ch.mod = true;
  const flowKey = waterFlowKey(x, y, z);
  if (id === B.WATER && !silent && !waterFlowWriting) {
    waterFlowLevels.set(flowKey, 0);
    queueWaterFlow(x, y, z);
  } else if (id !== B.WATER) {
    waterFlowLevels.delete(flowKey);
  }
  const t = y >= ch.hm[lx + lz * 16] && id && (!BD[id].tr || BD[id].lf);
  if (t) ch.hm[lx + lz * 16] = y;
  else if (y === ch.hm[lx + lz * 16] && !(id && (!BD[id].tr || BD[id].lf))) {
    let t2 = 0;
    for (let yy = y - 1; yy >= 0; yy--) {
      const b = ch.d[lx + lz * 16 + yy * 256];
      if (b && (!BD[b].tr || BD[b].lf)) {
        t2 = yy;
        break;
      }
    }
    ch.hm[lx + lz * 16] = t2;
  }
  if (id === B.TORCH) torches.set(bk(x, y, z), [x, y, z]);
  else torches.delete(bk(x, y, z));
  if (!silent) {
    remesh(ch);
    if (lx === 0) remeshAt(ch.cx - 1, ch.cz);
    if (lx === 15) remeshAt(ch.cx + 1, ch.cz);
    if (lz === 0) remeshAt(ch.cx, ch.cz - 1);
    if (lz === 15) remeshAt(ch.cx, ch.cz + 1);
  }
}
function remesh(ch) {
  ch.dirty = true;
  if (ch.mesh) ch.remeshNow = true;
}
function remeshAt(cx, cz) {
  const c = chunks.get(ck(cx, cz));
  if (c) remesh(c);
}
/* ---- malha ---- */
const FACES = [
  {
    n: [1, 0, 0],
    c: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
    s: 0.8,
  },
  {
    n: [-1, 0, 0],
    c: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    s: 0.8,
  },
  {
    n: [0, 1, 0],
    c: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
    s: 1,
  },
  {
    n: [0, -1, 0],
    c: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
    s: 0.5,
  },
  {
    n: [0, 0, 1],
    c: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    s: 0.7,
  },
  {
    n: [0, 0, -1],
    c: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
    s: 0.7,
  },
];
const UVC = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  AOF = [0.5, 0.68, 0.84, 1];
let AO_ON = true;
function skyAt(x, y, z) {
  const ch = chunks.get(ck(x >> 4, z >> 4));
  if (!ch) return 1;
  return y > ch.hm[(x & 15) + (z & 15) * 16] ? 1 : 0.34;
}
function tlight(x, y, z, tl) {
  let L = 0;
  for (let i = 0; i < tl.length; i++) {
    const t = tl[i],
      d = Math.abs(t[0] - x) + Math.abs(t[1] - y) + Math.abs(t[2] - z);
    if (d < 9) {
      const v = 0.96 - d * 0.1;
      if (v > L) L = v;
    }
  }
  return L;
}
const opq = (b) => b > 0 && !BD[b].tr && !BD[b].cross;
const CLS = [];
CLS[B.LEAVES] = 2;
CLS[B.SLEAVES] = 2;
[72, 73, 74, 75].forEach((i) => (CLS[i] = 2));
CLS[B.WATER] = 3;
CLS[B.LAVA] = 6;
CLS[B.TORCH] = 7;
CLS[B.ICE] = 5;
CLS[B.GLASS] = 8;
CLS[B.SNOW] = 9;
CLS[B.PORTAL] = 10;
CLS[B.GLOWSTONE] = 11;
CLS[B.WINDOW] = 8;
CLS[B.POOLLIGHT] = 12;
CLS[116] = 2;
CLS[117] = 2;
function skyB(x, y, z) {
  const ch = chunks.get(ck(x >> 4, z >> 4));
  if (!ch) return 1;
  return y > ch.hm[(x & 15) + (z & 15) * 16] ? 1 : 0;
}
function buildMesh(ch) {
  const O = { p: [], u: [], c: [], n: [], a: [], i: [], t: [] },
    W = { p: [], u: [], c: [], n: [], a: [], i: [], t: [] },
    ox = ch.cx * CH,
    oz = ch.cz * CH,
    d = ch.d;
  ch.props = [];
  const tl = [];
  torches.forEach((t) => {
    if (t[0] >= ox - 9 && t[0] < ox + 25 && t[2] >= oz - 9 && t[2] < oz + 25) tl.push(t);
  });
  const e = 1 / 8,
    ev = 1 / 32,
    ins = 0.0015;
  const addQ = (A, P, tile, cols, nr, al, uv) => {
    const b = A.p.length / 3,
      tx = (tile % 8) * e,
      ty = Math.floor(tile / 8) * ev;
    for (let k = 0; k < 4; k++) {
      A.p.push(P[k][0], P[k][1], P[k][2]);
      const us = uv ? uv[k][0] : UVC[k][0],
        vt = uv ? uv[k][1] : UVC[k][1];
      A.u.push(tx + ins + us * (e - 2 * ins), 1 - (ty + ins * 0.5 + (1 - vt) * (ev - ins)));
      A.c.push(cols[k], cols[k], cols[k]);
      A.n.push(nr[0] * 127, nr[1] * 127, nr[2] * 127);
      const q = al[k];
      A.a.push(q[0], q[1], q[2], q[3]);
      A.t.push(q[4] || 0);
    }
    if (cols[0] + cols[2] > cols[1] + cols[3]) A.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    else A.i.push(b + 1, b + 2, b + 3, b + 1, b + 3, b);
  };
  const hc = [];
  const skyL0 = (x, y, z) => {
    const cx = x >> 4,
      cz = z >> 4,
      k = (cx - ch.cx + 2) * 5 + (cz - ch.cz + 2);
    let h = hc[k];
    if (h === undefined) {
      const c = chunks.get(ck(cx, cz));
      h = hc[k] = c ? c.hm : null;
    }
    return h === null ? 1 : G.dim === 1 ? 1 : y > h[(x & 15) + (z & 15) * 16] ? 1 : 0;
  };
  LFcur = G.dim || CFG.lit === 'simple' ? null : lightField(ch, ox, oz);
  const LFc = LFcur,
    skyL = LFc
      ? (x, y, z) => {
          const s = skyL0(x, y, z);
          return s ? s : LFc.sky(x, y, z);
        }
      : skyL0;
  const wc = [];
  const wdep = (x, z) => {
    const idx = x - ox + 3 + (z - oz + 3) * 24;
    let v = wc[idx];
    if (v !== undefined) return v;
    const b0 = getB(x, SEA, z);
    let n = 0;
    if (b0 === -1) n = 6;
    else if (b0 === B.WATER) {
      let yy = SEA;
      while (yy > 0 && n < 24 && getB(x, yy, z) === B.WATER) {
        n++;
        yy--;
      }
    }
    return (wc[idx] = n);
  };
  for (let y = 0; y < WH; y++)
    for (let z = 0; z < CH; z++)
      for (let x = 0; x < CH; x++) {
        const id = d[x + z * 16 + y * 256];
        if (!id) continue;
        const bd = BD[id],
          wx = ox + x,
          wz = oz + z;
        if (bd.cross) {
          const tile = bd.t[2],
            tlv = tlight(wx, y, wz, tl),
            skv = skyL(wx, y, wz),
            L = Math.max(skv ? 1 : 0.34, tlv),
            c = 0.95 * L,
            isT = id === B.TORCH,
            cl = isT ? 7 : 1;
          const sa = (skv * 255) | 0,
            ta = Math.min(255, tlv * 255) | 0,
            up = [0, 1, 0];
          const mkP = (hx, hz, jx, jz, hgt) => [
            [x + 0.5 + jx - hx, y, z + 0.5 + jz - hz],
            [x + 0.5 + jx + hx, y, z + 0.5 + jz + hz],
            [x + 0.5 + jx + hx, y + hgt, z + 0.5 + jz + hz],
            [x + 0.5 + jx - hx, y + hgt, z + 0.5 + jz - hz],
          ];
          let quads;
          if (isT) {
            const s = 0.45;
            quads = [
              [
                [x + 0.5 - s, y, z + 0.5 - s],
                [x + 0.5 + s, y, z + 0.5 + s],
                [x + 0.5 + s, y + 0.9, z + 0.5 + s],
                [x + 0.5 - s, y + 0.9, z + 0.5 - s],
              ],
              [
                [x + 0.5 - s, y, z + 0.5 + s],
                [x + 0.5 + s, y, z + 0.5 - s],
                [x + 0.5 + s, y + 0.9, z + 0.5 - s],
                [x + 0.5 - s, y + 0.9, z + 0.5 + s],
              ],
            ];
          } else {
            const grass = id === B.TALLGRASS,
              sc = grass ? 0.85 + ih(wx, 33, wz) * 0.45 : 1,
              jx = (ih(wx, 31, wz) - 0.5) * 0.34,
              jz = (ih(wx, 32, wz) - 0.5) * 0.34,
              hg = 0.9 * sc,
              hw2 = 0.5 * (grass ? sc * 0.9 + 0.1 : 1);
            quads = [0, 1, 2].map((k) => {
              const a = (k * Math.PI) / 3 + ih(wx, 34, wz) * 0.6;
              return mkP(Math.cos(a) * hw2, Math.sin(a) * hw2, jx, jz, hg);
            });
          }
          const al = [
            [sa, ta, 0, cl],
            [sa, ta, 0, cl],
            [sa, ta, 255, cl],
            [sa, ta, 255, cl],
          ];
          for (const P of quads) {
            addQ(O, P, tile, [c, c, c, c], up, al);
            const R = [P[1], P[0], P[3], P[2]];
            addQ(O, R, tile, [c, c, c, c], up, [al[1], al[0], al[3], al[2]]);
          }
          continue;
        }
        if (bd.boxes || bd.door || bd.dyn) {
          if (bd.prop) ch.props.push([wx, y, wz, id]);
          shapeQ(O, x, y, z, wx, wz, id, bd, skyL, tl, addQ);
          continue;
        }
        const isW = id === B.WATER,
          A = isW ? W : O,
          baseCls = CLS[id] || 0;
        for (let f = 0; f < 6; f++) {
          const F = FACES[f],
            nx = wx + F.n[0],
            ny = y + F.n[1],
            nz = wz + F.n[2];
          let nid;
          if (
            (F.n[0] === 0 && F.n[2] === 0) ||
            (x + F.n[0] >= 0 && x + F.n[0] < 16 && z + F.n[2] >= 0 && z + F.n[2] < 16)
          )
            nid = ny < 0 ? 1 : ny >= WH ? 0 : d[x + F.n[0] + (z + F.n[2]) * 16 + ny * 256];
          else nid = getB(nx, ny, nz);
          if (nid === -1) continue;
          if (isW) {
            if (!(nid === 0 || BD[nid].cross)) continue;
          } else if (!(nid === 0 || (BD[nid].tr && nid !== id))) continue;
          let tile = f === 2 ? bd.t[0] : f === 3 ? bd.t[1] : bd.t[2];
          if (bd.front && f !== 2 && f !== 3) {
            const m = metaB.get(bk(wx, y, wz));
            if (bd.alt) {
              if (f < 2) tile = bd.front;
            } else if ((m === undefined ? 4 : m) === f) tile = bd.front;
          }
          const l0 = skyL(nx, ny, nz),
            t0 = tlight(nx, ny, nz, tl),
            m0 = LFc && !isW ? LFc.lamp(nx, ny, nz, F.n) : 0,
            aoOn = AO_ON && !isW,
            smoothL = !isW,
            L0 = Math.max(l0 ? 1 : 0.34, t0);
          const cl = id === B.GRASS && f === 2 ? 4 : baseCls;
          const cols = [0, 0, 0, 0],
            P = [],
            al = [];
          for (let k = 0; k < 4; k++) {
            const c = F.c[k];
            let ao = 3,
              sA = l0,
              tA = t0,
              mA = m0;
            if (aoOn || smoothL) {
              let ua, va;
              if (F.n[1] !== 0) {
                ua = 0;
                va = 2;
              } else if (F.n[0] !== 0) {
                ua = 1;
                va = 2;
              } else {
                ua = 0;
                va = 1;
              }
              const du = c[ua] ? 1 : -1,
                dv = c[va] ? 1 : -1;
              const o = [0, 0, 0],
                o2 = [0, 0, 0],
                o3 = [0, 0, 0];
              o[ua] = du;
              o2[va] = dv;
              o3[ua] = du;
              o3[va] = dv;
              const x1 = nx + o[0],
                y1 = ny + o[1],
                z1 = nz + o[2],
                x2 = nx + o2[0],
                y2 = ny + o2[1],
                z2 = nz + o2[2],
                x3 = nx + o3[0],
                y3 = ny + o3[1],
                z3 = nz + o3[2];
              const s1 = opq(getB(x1, y1, z1)),
                s2 = opq(getB(x2, y2, z2)),
                cn = opq(getB(x3, y3, z3));
              if (aoOn) ao = s1 && s2 ? 0 : 3 - (s1 + s2 + cn);
              if (smoothL) {
                const b3 = (s1 && s2) || cn;
                sA =
                  (l0 +
                    (s1 ? l0 : skyL(x1, y1, z1)) +
                    (s2 ? l0 : skyL(x2, y2, z2)) +
                    (b3 ? l0 : skyL(x3, y3, z3))) /
                  4;
                tA =
                  (t0 +
                    (s1 ? t0 : tlight(x1, y1, z1, tl)) +
                    (s2 ? t0 : tlight(x2, y2, z2, tl)) +
                    (b3 ? t0 : tlight(x3, y3, z3, tl))) /
                  4;
                if (LFc && LFc.n)
                  mA =
                    (m0 +
                      (s1 ? m0 : LFc.lamp(x1, y1, z1, F.n)) +
                      (s2 ? m0 : LFc.lamp(x2, y2, z2, F.n)) +
                      (b3 ? m0 : LFc.lamp(x3, y3, z3, F.n))) /
                    4;
              }
            }
            cols[k] = L0 * F.s * (aoOn ? AOF[ao] : 1);
            let zz = aoOn ? (AOF[ao] * 255) | 0 : 255;
            if (isW)
              zz =
                f === 2
                  ? Math.min(
                      255,
                      Math.round(
                        ((wdep(wx + c[0] - 1, wz + c[2] - 1) +
                          wdep(wx + c[0], wz + c[2] - 1) +
                          wdep(wx + c[0] - 1, wz + c[2]) +
                          wdep(wx + c[0], wz + c[2])) /
                          4 /
                          24) *
                          255,
                      ),
                    )
                  : 40;
            al.push([(sA * 255) | 0, Math.min(255, tA * 255) | 0, zz, cl, (mA * 255) | 0]);
            P.push([x + c[0], y + c[1] - (isW && f === 2 ? 0.12 : 0), z + c[2]]);
          }
          addQ(A, P, tile, cols, F.n, al);
        }
      }
  return { O, W };
}
function toGeo(A) {
  if (!A.i.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(A.p), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(A.u), 2));
  const c = new Uint8Array(A.c.length);
  for (let i = 0; i < c.length; i++) c[i] = Math.min(255, A.c[i] * 255 + 0.5);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3, true));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(A.n), 3, true));
  g.setAttribute('aL', new THREE.BufferAttribute(new Uint8Array(A.a), 4, true));
  if (A.t && A.t.length) g.setAttribute('aT', new THREE.BufferAttribute(new Uint8Array(A.t), 1, true));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(A.i), 1));
  g.computeBoundingSphere();
  return g;
}
