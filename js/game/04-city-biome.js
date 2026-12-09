'use strict';
/* ===== BIOMA CIDADE com bairros (pobre, médio, rico/condomínios) + FAZENDAS ===== */
const CITY_L = 24,
  CITY_H = SEA + 4;
const cmod = (a, n) => ((a % n) + n) % n;
function cityK(x, z) {
  if (Math.abs(x - 3200) < 520 && Math.abs(z + 2800) < 520) return 0;
  if (Math.abs(x + 900) < 110 && Math.abs(z - 900) < 110) return 0;
  const v = fbm(x * 0.0021 + 911, z * 0.0021 - 433, 3);
  return v < 0.585 ? 0 : v > 0.625 ? 1 : (v - 0.585) / 0.04;
}
function cityDist(lx, lz) {
  const v = fbm(lx * 0.11 + 57, lz * 0.11 - 81, 2);
  return v < 0.43 ? 'pobre' : v > 0.58 ? 'rico' : 'medio';
}
const LOTC = new Map();
function cityLot(lx, lz) {
  const k = lx + ',' + lz;
  let v = LOTC.get(k);
  if (v !== undefined) return v;
  const L = CITY_L,
    x0 = lx * L,
    z0 = lz * L;
  let ok = true;
  for (const [a, b] of [
    [0, 0],
    [L - 1, 0],
    [0, L - 1],
    [L - 1, L - 1],
    [12, 12],
  ]) {
    const x = x0 + a,
      z = z0 + b;
    if (cityK(x, z) < 0.999 || heightAt(x, z) !== CITY_H) {
      ok = false;
      break;
    }
  }
  if (!ok) {
    v = null;
  } else {
    const r = ih(lx, 77, lz),
      r2 = ih(lx, 78, lz),
      r3 = ih(lx, 79, lz),
      d = cityDist(lx, lz);
    let type;
    if (d === 'pobre') type = r < 0.88 ? 'favela' : 'park';
    else if (d === 'rico') type = r < 0.62 ? 'mansion' : r < 0.88 ? 'luxtower' : 'park';
    else type = r < 0.42 ? 'house' : r < 0.88 ? 'tower' : 'park';
    if (type === 'park' && d !== 'pobre' && ih(lx, 83, lz) < 0.65) type = 'zoo';
    v = {
      type,
      d,
      hgt: (type === 'luxtower' ? 5 + Math.floor(r2 * 5) : 3 + Math.floor(r2 * 7)) * 4,
      mat: r3 < 0.4 ? B.BRICK : r3 < 0.75 ? B.CONCRETE : B.PLASTER,
      door: Math.floor(r3 * 4),
    };
  }
  if (LOTC.size > 4000) LOTC.clear();
  LOTC.set(k, v);
  return v;
}
function cityBand(wx, wz) {
  const gx = cmod(wx, CITY_L),
    gz = cmod(wz, CITY_L);
  return gx < 8 || gz < 8 || gx > 21 || gz > 21;
}
function isBridgeCol(wx, wz) {
  return cityBand(wx, wz) && cityK(wx, wz) > 0.999 && heightAt(wx, wz) < CITY_H;
}
function cityRoadCol(wx, wz) {
  return cityK(wx, wz) > 0.999 && (heightAt(wx, wz) === CITY_H || isBridgeCol(wx, wz));
}
/* pontes: onde a rua da cidade passa por cima de água ou areia baixa, vira ponte com pilares e guarda-corpo */
function bridgeCol(d, x, z, wx, wz, h) {
  if (!isBridgeCol(wx, wz)) return false;
  const S = (y, id) => {
    if (y > 0 && y < WH - 1) d[x + z * 16 + y * 256] = id;
  };
  const gx = cmod(wx, CITY_L),
    gz = cmod(wz, CITY_L),
    lx = Math.floor(wx / CITY_L),
    lz = Math.floor(wz / CITY_L);
  if (cmod(wx, 6) === 2 && cmod(wz, 6) === 2)
    for (let y = Math.max(1, h - 2); y < CITY_H - 3; y++) S(y, B.CONCRETE);
  cityCol(d, x, z, wx, wz, CITY_H);
  S(CITY_H - 3, B.CONCRETE);
  const lotWater = heightAt(lx * CITY_L + 14, lz * CITY_L + 14) < CITY_H,
    inner = (v, w) => (v === 7 || v === 22) && w >= 8 && w <= 21;
  if (lotWater && (inner(gx, gz) || inner(gz, gx)) && getBGen(d, x, z, CITY_H + 1) === 0)
    S(CITY_H + 1, B.METAL);
  return true;
}
function getBGen(d, x, z, y) {
  return d[x + z * 16 + y * 256];
}
function cityDistAt(wx, wz) {
  return cityDist(Math.floor(wx / CITY_L), Math.floor(wz / CITY_L));
}

/* ===== móveis dentro das casas (dy = altura acima do piso, f = frente: 0 +x, 1 -x, 4 +z, 5 -z) ===== */
const FL = (o, gx, gz, list) => {
  const k = gx + ',' + gz;
  (o[k] = o[k] || []).push(...list);
};
const FURN = {
  house: {},
  mansion: {},
  apt: {},
  lobby: {},
  farm: {
    '6,-14': [
      [1, 'STOVE', 0],
      [3, 'HOOD', 0],
    ],
    '7,-14': [[1, 'COUNTER', 4]],
    '8,-14': [
      [1, 'FRIDGE', 4],
      [2, 'FRIDGE', 4],
    ],
    '9,-11': [
      [1, 'DTABLE'],
      [3, 'LAMP'],
    ],
    '8,-11': [[1, 'CHAIR', 0]],
    '10,-11': [[1, 'CHAIR', 1]],
    '12,-14': [[1, 'BED_HEAD', 4]],
    '12,-13': [[1, 'BED_FOOT', 4]],
    '11,-14': [
      [1, 'WARDROBE', 4],
      [2, 'WARDROBE', 4],
    ],
    '6,-10': [
      [1, 'BOOKSHELF', 0],
      [2, 'BOOKSHELF', 0],
    ],
    '11,-10': [[1, 'RUG']],
    '12,-10': [[1, 'RUG']],
    '11,-13': [[3, 'LAMP']],
    '6,-9': [[1, 'PLANT']],
  },
};
(() => {
  const H = FURN.house,
    A = (x, z, ...l) => FL(H, x, z, l);
  /* sala */ A(11, 13, [1, 'DRESSER', 0], [2, 'TV', 0]);
  A(13, 13, [1, 'SOFA', 1]);
  A(13, 14, [1, 'SOFA', 1]);
  A(12, 13, [1, 'RUG'], [3, 'FAN']);
  A(12, 14, [1, 'RUG']);
  A(11, 15, [1, 'BOOKSHELF', 0], [2, 'BOOKSHELF', 0]);
  A(11, 12, [1, 'PLANT']);
  A(11, 14, [3, 'PAINT1', 0]);
  A(14, 14, [3, 'LAMP']);
  /* cozinha */ A(18, 12, [1, 'FRIDGE', 1], [2, 'FRIDGE', 1], [3, 'WCAB', 1]);
  A(18, 13, [1, 'STOVE', 1], [3, 'HOOD', 1]);
  A(18, 14, [1, 'SINK', 1], [3, 'WCAB', 1]);
  A(18, 15, [1, 'COUNTER', 1], [2, 'MICRO', 1], [3, 'WCAB', 1]);
  A(16, 14, [1, 'DTABLE'], [3, 'LAMP']);
  A(16, 13, [1, 'CHAIR', 4]);
  A(16, 15, [1, 'CHAIR', 5]);
  /* quarto */ A(11, 18, [1, 'BED_HEAD', 0], [3, 'PAINT2', 0]);
  A(11, 19, [1, 'BED_HEAD', 0]);
  A(12, 18, [1, 'BED_FOOT', 0]);
  A(12, 19, [1, 'BED_FOOT', 0]);
  A(11, 17, [1, 'NSTAND', 0]);
  A(15, 19, [1, 'WARDROBE', 1], [2, 'WARDROBE', 1]);
  A(15, 18, [1, 'DRESSER', 1]);
  A(13, 18, [3, 'FAN']);
  /* banheiro */ A(18, 18, [1, 'TOILET', 1]);
  A(18, 17, [1, 'BSINK', 1], [2, 'MIRROR', 1]);
  A(17, 19, [1, 'BATHTUB', 5]);
  A(18, 19, [1, 'BATHTUB', 5]);
  A(17, 17, [2, 'TOWEL', 0]);
  A(17, 18, [3, 'LAMP']);
  /* arandelas de luxo nas paredes */ A(12, 12, [2, 'LAMP', 8]);
  A(16, 12, [2, 'LAMP', 8]);
  A(14, 19, [2, 'LAMP', 9]);
  A(17, 19, [2, 'LAMP', 9]);
  const M = FURN.mansion,
    C = (x, z, ...l) => FL(M, x, z, l);
  /* térreo: sala, cozinha, escada nos fundos */ C(11, 14, [1, 'DRESSER', 0], [2, 'TV', 0]);
  C(13, 14, [1, 'SOFA', 1]);
  C(13, 15, [1, 'SOFA', 1]);
  C(12, 14, [1, 'RUG'], [3, 'FAN']);
  C(12, 15, [1, 'RUG']);
  C(11, 13, [1, 'PLANT']);
  C(14, 14, [3, 'LAMP']);
  C(16, 16, [1, 'FRIDGE', 5], [2, 'FRIDGE', 5]);
  C(17, 16, [1, 'STOVE', 5], [3, 'HOOD', 5]);
  C(18, 16, [1, 'SINK', 5], [3, 'WCAB', 5]);
  C(18, 15, [1, 'COUNTER', 1], [3, 'WCAB', 1]);
  C(18, 14, [1, 'COUNTER', 1], [2, 'MICRO', 1], [3, 'WCAB', 1]);
  C(17, 13, [1, 'DTABLE']);
  C(16, 13, [1, 'CHAIR', 0]);
  C(18, 13, [1, 'CHAIR', 1]);
  C(17, 14, [3, 'LAMP']);
  C(12, 13, [2, 'LAMP', 8]);
  C(13, 13, [6, 'LAMP', 8]);
  /* andar de cima: quarto e banheiro */ C(11, 13, [5, 'BED_HEAD', 0]);
  C(11, 14, [5, 'BED_HEAD', 0]);
  C(12, 13, [5, 'BED_FOOT', 0]);
  C(12, 14, [5, 'BED_FOOT', 0]);
  C(11, 15, [5, 'NSTAND', 0]);
  C(15, 13, [5, 'WARDROBE', 1], [6, 'WARDROBE', 1]);
  C(15, 14, [5, 'DRESSER', 1], [6, 'TV', 1]);
  C(13, 14, [7, 'FAN']);
  C(11, 14, [7, 'PAINT1', 0]);
  C(12, 15, [5, 'RAIL', 5]);
  C(13, 15, [5, 'RAIL', 5]);
  C(14, 15, [5, 'RAIL', 5]);
  C(11, 16, [5, 'RAIL', 1]);
  C(18, 16, [5, 'TOILET', 5]);
  C(17, 16, [5, 'SHOWER', 5]);
  C(18, 13, [5, 'BSINK', 1], [6, 'MIRROR', 1]);
  C(17, 13, [6, 'TOWEL', 4]);
  C(17, 14, [7, 'LAMP']);
  const P = FURN.apt,
    Q = (x, z, ...l) => FL(P, x, z, l);
  /* apartamento (níveis 0..2 de cada andar) */ Q(10, 12, [0, 'DRESSER', 0], [1, 'TV', 0]);
  for (const z of [11, 12, 13]) Q(13, z, [0, 'SOFA', 1]);
  Q(11, 11, [0, 'RUG']);
  Q(11, 12, [0, 'RUG']);
  Q(11, 13, [0, 'RUG']);
  Q(12, 12, [0, 'COFFEE', 4], [2, 'FAN']);
  Q(10, 14, [0, 'BOOKSHELF', 0], [1, 'BOOKSHELF', 0]);
  Q(10, 10, [0, 'PLANT']);
  Q(10, 11, [1, 'PAINT1', 0]);
  Q(19, 10, [0, 'FRIDGE', 1], [1, 'FRIDGE', 1], [2, 'WCAB', 1]);
  Q(19, 11, [0, 'COUNTER', 1], [2, 'WCAB', 1]);
  Q(19, 12, [0, 'STOVE', 1], [2, 'HOOD', 1]);
  Q(19, 13, [0, 'SINK', 1], [2, 'WCAB', 1]);
  Q(19, 14, [0, 'COUNTER', 1], [1, 'MICRO', 1], [2, 'WCAB', 1]);
  Q(17, 12, [0, 'DTABLE'], [2, 'LAMP']);
  Q(17, 11, [0, 'CHAIR', 4]);
  Q(17, 13, [0, 'CHAIR', 5]);
  Q(15, 13, [2, 'LAMP']);
  Q(10, 17, [0, 'BED_HEAD', 0], [2, 'PAINT2', 0]);
  Q(10, 18, [0, 'BED_HEAD', 0]);
  Q(11, 17, [0, 'BED_FOOT', 0]);
  Q(11, 18, [0, 'BED_FOOT', 0]);
  Q(10, 16, [0, 'NSTAND', 0]);
  Q(10, 19, [0, 'NSTAND', 0]);
  Q(13, 19, [0, 'WARDROBE', 1], [1, 'WARDROBE', 1]);
  Q(12, 17, [2, 'FAN']);
  Q(12, 10, [1, 'LAMP', 8]);
  Q(16, 10, [1, 'LAMP', 8]);
  Q(12, 19, [1, 'LAMP', 9]);
  Q(19, 16, [1, 'LAMP', 7]);
  Q(15, 16, [0, 'BSINK', 0], [1, 'MIRROR', 0]);
  Q(15, 19, [0, 'TOILET', 5]);
  Q(16, 19, [0, 'SHOWER', 5]);
  Q(16, 17, [1, 'TOWEL', 1]);
  Q(15, 17, [2, 'LAMP']);
  Q(18, 16, [2, 'LAMP']);
  const L = FURN.lobby,
    R = (x, z, ...l) => FL(L, x, z, l);
  R(12, 13, [0, 'COUNTER', 5]);
  R(13, 13, [0, 'COUNTER', 5]);
  R(12, 14, [0, 'CHAIR', 5]);
  for (const z of [15, 16, 17]) R(10, z, [0, 'SOFA', 0]);
  R(11, 16, [0, 'COFFEE', 4]);
  R(10, 10, [0, 'PLANT']);
  R(19, 10, [0, 'PLANT']);
  R(10, 19, [0, 'PLANT']);
  R(16, 19, [0, 'ELEV', 5], [1, 'ELEV', 5]);
  R(17, 19, [0, 'ELEV', 5], [1, 'ELEV', 5]);
  for (const [x, z] of [
    [12, 11],
    [16, 12],
    [12, 17],
    [16, 16],
    [14, 14],
  ])
    R(x, z, [2, 'LAMP']);
  R(10, 13, [1, 'PAINT1', 0]);
  R(12, 10, [1, 'LAMP', 8]);
  R(19, 13, [1, 'LAMP', 7]);
  R(10, 18, [1, 'LAMP', 6]);
})();
function furnPut(S, wx, wz, h, list) {
  if (!list) return;
  for (const [dy, k, f] of list) {
    const id = B[k];
    S(h + dy, id);
    if (f !== undefined) metaB.set(bk(wx, h + dy, wz), f);
  }
}
const PCOL = () => [B.PLASTER_P, B.PLASTER_B, B.PLASTER_Y, B.PLASTER_G, B.PLASTER, B.BRICK];
function cityCol(d, x, z, wx, wz, h) {
  if (h !== CITY_H || cityK(wx, wz) < 0.999) return false;
  const L = CITY_L,
    gx = cmod(wx, L),
    gz = cmod(wz, L),
    lx = Math.floor(wx / L),
    lz = Math.floor(wz / L),
    lot = cityLot(lx, lz),
    dist = lot ? lot.d : cityDist(lx, lz),
    S = (y, id) => {
      if (y > 0 && y < WH - 1) d[x + z * 16 + y * 256] = id;
    };
  const road = gx < 6 || gz < 6,
    side = !road && (gx < 8 || gz < 8 || gx > 21 || gz > 21),
    poor = dist === 'pobre',
    rich = dist === 'rico';
  for (let y = h - 3; y <= h; y++) S(y, B.STONE);
  if (road) {
    const cross = gx < 6 && gz < 6;
    let id = B.ASPHALT;
    if (!cross && ((gx === 3 && cmod(wz, 6) < 3) || (gz === 3 && cmod(wx, 6) < 3)))
      id = poor && ih(wx, 5, wz) < 0.5 ? B.ASPHALT : B.ROADLINE;
    if (cross && (gx === 0 || gx === 5 || gz === 0 || gz === 5) && (gx + gz) % 2 === 0)
      id = poor ? B.ASPHALT : B.ROADLINE;
    if (!cross) {
      const zx = gz < 6 && gx >= 6 && (gx === 6 || gx === 7 || gx === 22 || gx === 23),
        zz = gx < 6 && gz >= 6 && (gz === 6 || gz === 7 || gz === 22 || gz === 23);
      if (zx) id = gz % 2 === 0 ? B.ZEBRA : B.ASPHALT;
      else if (zz) id = gx % 2 === 0 ? B.ZEBRA : B.ASPHALT;
    }
    if (
      poor &&
      ih(wx, 3, wz) < 0.07 &&
      !(gx === 6 || gx === 7 || gx === 22 || gx === 23 || gz === 6 || gz === 7 || gz === 22 || gz === 23)
    )
      id = B.GRAVEL; /* buracos */
    S(h, id);
    return true;
  }
  if (side) {
    S(h, poor ? (ih(wx, 4, wz) < 0.25 ? B.GRAVEL : B.CONCRETE) : B.SIDEWALK);
    if (gx === 7 && gz === 7) {
      for (let k = 1; k <= 4; k++) S(h + k, B.METAL);
    } /* poste do semáforo */ else if (
      ((gx === 7 || gx === 22) && (gz === 12 || gz === 18)) ||
      ((gz === 7 || gz === 22) && (gx === 12 || gx === 18))
    ) {
      if (!poor || (gx + gz) % 2 === 0) {
        for (let k = 1; k <= 4; k++) S(h + k, B.METAL);
        S(h + 5, B.GLOWSTONE);
      }
    } else if (rich && (((gx === 7 || gx === 22) && gz === 15) || ((gz === 7 || gz === 22) && gx === 10))) {
      for (let k = 1; k <= 3; k++) S(h + k, B.LOG);
      S(h + 4, B.LEAVES);
      S(h + 5, B.LEAVES);
    } /* árvores na calçada */
    return true;
  }
  if (!lot) {
    S(h, B.GRASS);
    return true;
  }
  const T = lot.type;
  if (T === 'tower' || T === 'luxtower') {
    S(h, B.CONCRETE);
    if (gx < 9 || gx > 20 || gz < 9 || gz > 20) {
      S(h, B.SIDEWALK);
      if (rich && (gx === 8 || gx === 21 || gz === 21) && gz > 8) S(h + 1, B.LEAVES);
      return true;
    }
    const H = Math.floor(Math.min(lot.hgt, WH - 3 - h) / 4) * 4,
      nF = H / 4,
      edge = gx === 9 || gx === 20 || gz === 9 || gz === 20,
      corner = (gx === 9 || gx === 20) && (gz === 9 || gz === 20),
      along = gx === 9 || gx === 20 ? gz : gx,
      lux = T === 'luxtower',
      M = (y, m) => metaB.set(bk(wx, y, wz), m);
    if (edge) {
      for (let y = 0; y < H; y++) {
        const lvl = y % 4,
          Y = h + 1 + y;
        let id;
        if (lux) id = lvl === 3 && !corner ? B.CONCRETE : corner ? B.METAL : B.WINDOW;
        else if (lvl === 3 || corner || along % 3 === 0) id = lot.mat === B.PLASTER ? B.CONCRETE : lot.mat;
        else id = B.WINDOW;
        if (y < 3 && gz === 9 && (gx === 14 || gx === 15)) id = y < 2 ? B.AIR : B.WINDOW;
        S(Y, id);
      }
      S(h + 1 + H, lux ? B.WINDOW : B.CONCRETE);
      return true;
    }
    S(h, lux ? B.MARBLE : B.TILEF);
    /* escada em caracol no canto (18..19,18..19): sobe 1 bloco por degrau, 4 por andar */
    const core = gx >= 18 && gz >= 18,
      ck = core ? { '18,19': 0, '19,19': 1, '19,18': 2, '18,18': 3 }[gx + ',' + gz] : -1,
      cm = [4, 0, 5, 1][ck];
    /* cômodos do apartamento (andares de cima) */
    const bath = gx >= 15 && gx <= 16 && gz >= 16,
      wet = bath;
    const wallA =
        (gz === 15 && !(gx === 12 || gx === 16 || gx >= 18)) ||
        (gx === 14 && gz >= 16) ||
        (gx === 17 && gz >= 16),
      doorA = gz === 15 && (gx === 12 || gx === 16);
    for (let y = 0; y < H; y++) {
      const lvl = y % 4,
        f = (y - lvl) / 4,
        Y = h + 1 + y;
      if (y === H - 1) {
        S(Y, B.LAJE);
        continue;
      }
      if (core) {
        const sf = (y - ck) / 4;
        if (Number.isInteger(sf) && sf >= 0 && sf <= nF - 2) {
          S(Y, B.STAIR_C);
          M(Y, cm);
        } else S(Y, B.AIR);
        if (f === nF - 1 && ck === 3 && lvl === 0) {
          S(Y, B.RAIL);
          M(Y, 5);
        }
        continue;
      }
      if (lvl === 3) {
        const up = f + 1;
        S(Y, lux || (up >= 1 && wet) ? B.FLOORC_M : B.FLOORC_P);
        continue;
      }
      S(Y, B.AIR);
      if (f === 0) {
        const L = FURN.lobby[gx + ',' + gz];
        if (L)
          for (const [dy, k, m] of L)
            if (dy === lvl) {
              S(Y, B[k]);
              if (m !== undefined) M(Y, m);
            }
        continue;
      }
      if (wallA) {
        if (doorA && lvl < 2) {
          S(Y, B.DOOR);
          continue;
        }
        const bw =
          gz === 15 && gx >= 15 && gx <= 16
            ? [B.BATHWALL, 4]
            : gx === 14 && gz >= 16
              ? [B.BATHWALL, 0]
              : gx === 17 && gz >= 16
                ? [B.BATHWALL, 1]
                : [B.WALLW];
        S(Y, bw[0]);
        if (bw[1] !== undefined) M(Y, bw[1]);
        continue;
      }
      if (f === nF - 1 && gx === 19 && gz === 17 && lvl === 0) {
        S(Y, B.RAIL);
        M(Y, 5);
        continue;
      }
      const L = FURN.apt[gx + ',' + gz];
      if (L)
        for (const [dy, k, m] of L)
          if (dy === lvl) {
            S(Y, B[k]);
            if (m !== undefined) M(Y, m);
          }
    }
    if (gx === 14 && gz === 14 && H > 12) {
      S(h + 1 + H, B.METAL);
      S(h + 2 + H, B.METAL);
      S(h + 3 + H, B.GLOWSTONE);
    }
    return true;
  }
  if (T === 'house') {
    S(h, B.GRASS);
    const wm = lot.mat === B.CONCRETE ? B.PLASTER : lot.mat,
      M = (y, m) => metaB.set(bk(wx, y, wz), m);
    /* telhado de duas águas com beiral (cobre também a entrada) */
    if (gx >= 9 && gx <= 20 && gz >= 10 && gz <= 21)
      for (let k = 0; k < 6; k++) {
        const a = 10 + k,
          b = 21 - k,
          Y = h + 5 + k;
        if (gz === a || gz === b) S(Y, B.ROOF);
        else if (gz > a && gz < b && (gx === 10 || gx === 19)) S(Y, wm);
      }
    const inH = gx >= 10 && gx <= 19 && gz >= 11 && gz <= 20;
    if (!inH) {
      if (gz >= 8 && gz <= 10 && gx >= 14 && gx <= 15) {
        S(h, B.SIDEWALK);
        return true;
      }
      if (gx === 8 || gx === 21 || gz === 21) S(h + 1, B.PLANKS);
      else if ((gx === 12 || gx === 17) && gz === 9) S(h + 1, B.PLANT);
      return true;
    }
    const wall = gx === 10 || gx === 19 || gz === 11 || gz === 20;
    if (wall) {
      S(h, B.PLANKS);
      for (let y = 1; y <= 4; y++) {
        let id = wm;
        const win =
          (gz === 11 && (gx === 12 || gx === 17)) ||
          (gz === 20 && gx === 13) ||
          (gx === 10 && (gz === 12 || gz === 17)) ||
          (gx === 19 && gz === 14);
        if (win && (y === 2 || y === 3)) id = B.GLASS;
        if (((gz === 20 && gx === 18) || (gx === 19 && gz === 18)) && y === 3) id = B.GLASS;
        if (gz === 11 && (gx === 14 || gx === 15) && y <= 2) id = B.DOOR;
        S(h + y, id);
      }
      return true;
    }
    const bath = gx >= 17 && gz >= 17,
      kit = gx >= 15 && gz <= 15;
    S(h, bath || kit ? B.TILEF : B.PARQUET);
    for (let y = 1; y <= 3; y++) S(h + y, B.AIR);
    S(h + 4, B.CEIL);
    if (gz === 16) {
      /* parede entre a frente (sala/cozinha) e o fundo (quarto/banheiro) */ for (let y = 1; y <= 3; y++) {
        if ((gx === 13 || gx === 17) && y <= 2) {
          S(h + y, B.DOOR);
          continue;
        }
        if (gx >= 17) {
          S(h + y, B.BATHWALL);
          M(h + y, 4);
        } else S(h + y, B.WALLW);
      }
      return true;
    }
    if (gx === 16 && gz >= 17) {
      for (let y = 1; y <= 3; y++) {
        S(h + y, B.BATHWALL);
        M(h + y, 0);
      }
      return true;
    }
    furnPut(S, wx, wz, h, FURN.house[gx + ',' + gz]);
    return true;
  }
  if (T === 'favela') {
    /* comunidade: casinhas coloridas coladas, becos, laje com caixa d'água */
    const cx = Math.floor((gx - 8) / 5),
      cz = Math.floor((gz - 8) / 5),
      ux = (gx - 8) % 5,
      uz = (gz - 8) % 5;
    if (ux === 4 || uz === 4 || gx > 21 || gz > 21 || cx > 2 || cz > 2) {
      S(h, ih(wx, 6, wz) < 0.4 ? B.DIRT : B.CONCRETE);
      return true;
    }
    const hr = ih(lx * 7 + cx, 91, lz * 7 + cz),
      floors = hr < 0.45 ? 1 : hr < 0.85 ? 2 : 3,
      wm = PCOL()[Math.floor(ih(lx * 7 + cx, 92, lz * 7 + cz) * 6)],
      H = floors * 3;
    S(h, B.CONCRETE);
    const wall = ux === 0 || ux === 3 || uz === 0 || uz === 3;
    for (let y = 1; y <= H; y++) {
      let id = B.AIR;
      if (y % 3 === 0) id = B.CONCRETE;
      else if (wall) {
        id = wm;
        if (y % 3 === 2 && (ux === 1 || uz === 1) && !(ux === 0 && uz === 0)) id = B.GLASS;
        if (uz === 0 && ux === 2 && y <= 2 && y < 3) id = B.DOOR;
      }
      if (!wall && y % 3 !== 0) id = B.AIR;
      S(h + y, id);
    }
    for (let fl = 0; fl < floors; fl++) {
      const yb = h + fl * 3;
      if (ux === 1 && uz === 2) {
        S(yb + 1, B.BED_HEAD);
        metaB.set(bk(wx, yb + 1, wz), 4);
      }
      if (ux === 1 && uz === 1) {
        S(yb + 1, B.BED_FOOT);
        metaB.set(bk(wx, yb + 1, wz), 4);
      }
      if (ux === 2 && uz === 2) {
        S(yb + 1, fl === 0 ? B.STOVE : B.WARDROBE);
        metaB.set(bk(wx, yb + 1, wz), 5);
      }
      if (ux === 2 && uz === 1) S(yb + 2, B.LAMP);
    }
    if (ux === 1 && uz === 1 && floors >= 1 && hr > 0.3) {
      S(h + H + 1, B.TANK);
    }
    if (ux === 2 && uz === 2 && floors === 1 && hr < 0.2) S(h + H + 1, B.CONCRETE);
    return true;
  }
  if (T === 'mansion') {
    /* condomínio de luxo: muro, portão, mansão com vidro e piscina */
    S(h, B.GRASS);
    const inner = gx >= 9 && gx <= 20 && gz >= 9 && gz <= 20;
    if (gx === 8 || gx === 21 || gz === 8 || gz === 21) {
      if (gz === 8 && gx >= 13 && gx <= 16) {
        S(h, B.SIDEWALK);
        if (gx === 13 || gx === 16) {
          S(h + 1, B.METAL);
          S(h + 2, B.GLOWSTONE);
        }
      } else {
        S(h + 1, B.PLASTER);
        S(h + 2, B.PLASTER);
        S(h + 3, B.METAL);
      }
      return true;
    }
    if (gz >= 9 && gz <= 11 && gx >= 14 && gx <= 15) {
      S(h, B.SIDEWALK);
      return true;
    }
    if (gx >= 10 && gx <= 19 && gz >= 12 && gz <= 17) {
      /* casa de 2 andares com escada interna */ const wall =
          gx === 10 || gx === 19 || gz === 12 || gz === 17,
        cor = (gx === 10 || gx === 19) && (gz === 12 || gz === 17),
        M = (y, m) => metaB.set(bk(wx, y, wz), m);
      if (wall) {
        S(h, B.PLANKS);
        for (let y = 1; y <= 8; y++) {
          let id;
          if (y === 4 || y === 8) id = B.CONCRETE;
          else id = cor ? B.PLASTER : y <= 2 && gz === 12 && (gx === 14 || gx === 15) ? B.DOOR : B.WINDOW;
          S(h + y, id);
        }
        if (gz === 12) S(h + 9, B.METAL);
        return true;
      }
      const bath2 = gx >= 17 && gz >= 13;
      S(h, B.PARQUET);
      for (let y = 1; y <= 7; y++) S(h + y, B.AIR);
      S(h + 4, bath2 ? B.FLOORC_M : B.FLOORC_P);
      S(h + 8, B.LAJE);
      if (gz === 16 && gx >= 12 && gx <= 15) {
        const k = gx - 12;
        for (let y = 1; y <= k; y++) S(h + y, B.PARQUET);
        S(h + 1 + k, B.STAIR_W);
        M(h + 1 + k, 0);
        if (k < 3) S(h + 4, B.AIR);
        if (k < 3) {
          S(h + 2 + k, B.RAIL);
          M(h + 2 + k, 4);
        }
      }
      if (gx === 16) {
        for (let y = 5; y <= 7; y++) {
          if (gz === 15 && y <= 6) {
            S(h + y, B.DOOR);
            continue;
          }
          S(h + y, B.BATHWALL);
          M(h + y, 0);
        }
      } else furnPut(S, wx, wz, h, FURN.mansion[gx + ',' + gz]);
      if (gx === 16)
        furnPut(
          S,
          wx,
          wz,
          h,
          (FURN.mansion[gx + ',' + gz] || []).filter((e) => e[0] < 4),
        );
      return true;
    }
    if (gz >= 18 && gz <= 20 && gx >= 11 && gx <= 18) {
      /* piscina */ const border = gx === 11 || gx === 18 || gz === 18 || gz === 20;
      S(h, border ? B.SIDEWALK : B.WATER);
      if (!border) {
        S(h - 1, B.WATER);
        S(h - 2, B.CONCRETE);
      }
      return true;
    }
    if ((gx === 9 || gx === 20) && (gz === 10 || gz === 19)) {
      for (let k = 1; k <= 6; k++) S(h + k, B.LOG);
      for (const k of [6, 7]) S(h + k + 1, B.LEAVES);
    } /* palmeiras */
    return true;
  }
  if (T === 'zoo') return zooCol(d, x, z, wx, wz, h, gx, gz, S);
  /* praça */
  S(h, gx === 14 || gx === 15 || gz === 14 || gz === 15 ? B.SIDEWALK : B.GRASS);
  for (const [tx, tz] of [
    [10, 10],
    [19, 11],
    [11, 19],
    [18, 18],
  ]) {
    const dx = gx - tx,
      dz = gz - tz,
      dd = dx * dx + dz * dz;
    if (dd === 0) for (let k = 1; k <= 5; k++) S(h + k, B.LOG);
    if (dd <= 9)
      for (let k = 4; k <= 7; k++) {
        const ry = k - 5.5;
        if (dd + ry * ry * 1.6 <= 9 + ih(wx, k, wz) * 3 && !(dd === 0 && k <= 5)) S(h + k, B.LEAVES);
      }
  }
  if ((gx === 12 || gx === 17) && (gz === 12 || gz === 17)) S(h + 1, B.PLANKS);
  return true;
}
