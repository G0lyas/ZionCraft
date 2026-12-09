'use strict';
/* ================= MANSÃO DO LUIZ: casa de luxo, piscina, garagem, heliponto, parque de diversões, família e bichos ================= */
var HM = { x: -900, z: 900, R: 34 };
const HY = SEA + 6;
function homeIn(x, z) {
  return Math.abs(x - HM.x) <= HM.R && Math.abs(z - HM.z) <= HM.R;
}
function homeH(x, z, h) {
  const m = Math.max(Math.abs(x - HM.x), Math.abs(z - HM.z));
  if (m <= HM.R + 1) return HY;
  if (m > HM.R + 24) return h;
  const k = sst(HM.R + 1, HM.R + 24, m);
  return HY + (h - HY) * k;
}
const PALMS = [
  [-17, -20],
  [11, -20],
  [-17, -28],
  [11, -28],
  [-12, 24],
  [9, 24],
  [-30, 32],
  [30, -30],
];
function homeCol(d, x, z, wx, wz) {
  const u = wx - HM.x,
    w = wz - HM.z,
    au = Math.abs(u),
    aw = Math.abs(w),
    S = (y, id) => {
      if (y > 0 && y < WH - 1) d[x + z * 16 + y * 256] = id;
    },
    F = (k) => HY + k,
    M = (y, m) => metaB.set(bk(wx, y, wz), m);
  for (let y = HY + 1; y < WH - 1; y++) S(y, 0);
  S(HY, B.GRASS);
  S(HY - 1, B.DIRT);
  if (wx === Math.max(wx - (wx & 15), HM.x - HM.R) && wz === Math.max(wz - (wz & 15), HM.z - HM.R))
    d[x + z * 16 + 256] = B.MARBLE; /* marca da planta nova */
  /* muro com cerca viva e portão */
  if (au === HM.R || aw === HM.R) {
    if (w === HM.R && au <= 3) {
      S(HY, B.SIDEWALK);
      return;
    }
    S(HY, B.CONCRETE);
    S(F(1), B.PLASTER);
    S(F(2), B.PLASTER);
    S(F(3), B.LEAVES);
    if (w === HM.R && au === 4) {
      S(F(3), B.MARBLE);
      S(F(4), B.GLOWSTONE);
    }
    return;
  }
  /* caminhos de pedra e entrada da garagem, com postes de luz */
  const path =
    (au <= 2 && w >= 11) ||
    (u >= 3 && u <= 22 && w >= 26 && w <= 30) ||
    (u >= 16 && u <= 22 && w >= 11 && w <= 30);
  if (path) {
    S(HY, B.SIDEWALK);
    return;
  }
  if (au === 3 && w >= 13 && w <= 31 && w % 6 === 1) {
    S(HY, B.MARBLE);
    S(F(1), B.METAL);
    S(F(2), B.METAL);
    S(F(3), B.GLOWSTONE);
    return;
  }
  if (u >= -16 && u <= 12 && w >= -12 && w <= 10) return homeHouse(u, w, S, F, M);
  if (u >= 13 && u <= 24 && w >= -6 && w <= 10) return homeGarage(u, w, S, F);
  /* piscina com deque de mármore */
  if (u >= -14 && u <= 8 && w >= -28 && w <= -18) {
    if (u >= -12 && u <= 6 && w >= -26 && w <= -20) {
      S(HY, B.WATER);
      S(HY - 1, B.WATER);
      S(HY - 2, B.POOLTILE);
      S(HY - 3, B.POOLTILE);
      return;
    }
    if (u >= -13 && u <= 7 && w >= -27 && w <= -19) {
      S(HY, B.POOLTILE);
      S(
        HY - 1,
        ((u === -13 || u === 7) && w % 3 === 0) || ((w === -27 || w === -19) && u % 4 === 0)
          ? B.POOLLIGHT
          : B.POOLTILE,
      );
      S(HY - 2, B.POOLTILE);
      S(HY - 3, B.POOLTILE);
      return;
    }
    S(HY, B.MARBLE);
    return;
  }
  /* palmeiras */
  for (const [cx, cz] of PALMS) {
    const du = u - cx,
      dw = w - cz;
    if (du === 0 && dw === 0) {
      for (let k = 1; k <= 7; k++) S(F(k), B.PALM_LOG);
      S(F(8), B.LEAVES_P);
      return;
    }
    const a = Math.abs(du),
      b = Math.abs(dw),
      m = Math.max(a, b);
    if ((a === 0 || b === 0 || a === b) && m <= 3) {
      S(F(m === 3 ? 7 : 8), B.LEAVES_P);
    }
  }
  /* parque de diversões das crianças (lado oeste) */
  if (u >= -33 && u <= -20) {
    const pd = (cx, cz, r) => Math.hypot(u - cx, w - cz) <= r;
    if (pd(-27, -18, 4.6) || pd(-27, 0, 3.2)) {
      S(HY, B.CONCRETE);
      return;
    }
    if (pd(-27, 15, 3.5) || pd(-24, 25, 3)) {
      S(HY, B.SAND);
      return;
    }
    if (w % 7 === 0 || u === -21) {
      S(HY, B.SIDEWALK);
      return;
    }
    return;
  }
  /* canteiros de flores na frente e jardim */
  if (w >= 11 && w <= 13 && u >= -16 && u <= 12) {
    S(F(1), (u + w) % 2 ? B.FLOWER_R : B.FLOWER_Y);
    return;
  }
  if (w === 14 && u >= -16 && u <= 12 && au > 3) {
    S(F(1), B.LEAVES);
    return;
  }
  if ((u === -34 + 1 || u === HM.R - 1 || w === -HM.R + 1) && (u + w) % 5 === 0) S(F(1), B.BUSH);
}
/* ---------- planta da mansão (u = leste/oeste, w = frente(+)/fundos(-)) ----------
  TÉRREO: hall central com escada de mármore | oeste: sala de estar (frente) e sala de jantar (fundos)
          leste: cozinha gourmet (frente, ligada à garagem) e sala de jogos com lavabo (fundos)
  1º ANDAR: hall | oeste: suíte master (frente) e banheiro master (fundos) | leste: quarto das crianças, escritório e banheiro */
const HMF = (() => {
  const m = new Map(),
    A = (u, w, y, id, mm) => {
      const k = u + ',' + w;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push([y, id, mm]);
    },
    R = (u0, u1, w0, w1, y, id, mm) => {
      for (let u = u0; u <= u1; u++) for (let w = w0; w <= w1; w++) A(u, w, y, id, mm);
    };
  /* hall */ A(-2, 9, 1, B.PLANT);
  A(1, 9, 1, B.PLANT);
  A(-2, 7, 3, B.PAINT1, 0);
  A(1, 7, 3, B.PAINT2, 1);
  A(-1, 8, 5, B.CHAND);
  A(-1, 1, 5, B.LAMP);
  A(-1, -10, 5, B.LAMP);
  /* sala de estar */ R(-15, -15, 3, 5, 1, B.DRESSER, 0);
  for (const y of [2, 3]) {
    A(-15, 5, y, B.TVLUX_L, 0);
    A(-15, 4, y, B.TVLUX_M, 0);
    A(-15, 3, y, B.TVLUX_R, 0);
  }
  R(-10, -10, 2, 6, 1, B.SOFA, 1);
  R(-12, -12, 3, 5, 1, B.COFFEE, 4);
  A(-13, 7, 1, B.ARMCH, 5);
  A(-11, 7, 1, B.ARMCH, 5);
  R(-14, -13, 2, 6, 1, B.RUG);
  R(-11, -11, 2, 6, 1, B.RUG);
  for (const y of [1, 2]) {
    A(-8, 0, y, B.BOOKSHELF, 4);
    A(-7, 0, y, B.BOOKSHELF, 4);
  }
  A(-15, 0, 1, B.PLANT);
  A(-15, 9, 1, B.PLANT);
  A(-5, 9, 1, B.PLANT);
  A(-12, 4, 5, B.FAN);
  A(-6, 2, 5, B.LAMP);
  A(-6, 7, 5, B.LAMP);
  A(-14, 1, 5, B.LAMP);
  A(-14, 8, 5, B.LAMP);
  /* sala de jantar */ R(-11, -8, -7, -6, 1, B.DTABLE);
  R(-11, -8, -8, -8, 1, B.CHAIR, 4);
  R(-11, -8, -5, -5, 1, B.CHAIR, 5);
  R(-12, -12, -7, -6, 1, B.CHAIR, 0);
  R(-7, -7, -7, -6, 1, B.CHAIR, 1);
  R(-15, -15, -9, -4, 1, B.DRESSER, 0);
  A(-15, -7, 3, B.PAINT1, 0);
  A(-15, -5, 3, B.PAINT2, 0);
  A(-10, -7, 5, B.CHAND);
  A(-9, -6, 5, B.CHAND);
  A(-5, -10, 5, B.LAMP);
  A(-5, -3, 5, B.LAMP);
  A(-14, -10, 5, B.LAMP);
  A(-14, -3, 5, B.LAMP);
  A(-15, -11, 1, B.PLANT);
  A(-15, -2, 1, B.PLANT);
  /* cozinha gourmet */ A(3, 0, 1, B.FRIDGE, 4);
  A(3, 0, 2, B.FRIDGE, 4);
  A(4, 0, 1, B.COUNTER, 4);
  A(5, 0, 1, B.SINK, 4);
  A(6, 0, 1, B.COUNTER, 4);
  A(7, 0, 1, B.STOVE, 4);
  A(7, 0, 3, B.HOOD, 4);
  A(8, 0, 1, B.COUNTER, 4);
  A(9, 0, 1, B.COUNTER, 4);
  A(9, 0, 2, B.MICRO, 4);
  A(10, 0, 1, B.OVEN, 4);
  A(10, 0, 2, B.OVEN, 4);
  A(11, 0, 1, B.COUNTER, 4);
  for (let u = 3; u <= 11; u++) if (u !== 7) A(u, 0, 3, B.WCAB, 4);
  R(5, 8, 3, 3, 1, B.COUNTER, 4);
  R(5, 8, 4, 4, 1, B.STOOL);
  A(5, 3, 5, B.LAMP);
  A(8, 3, 5, B.LAMP);
  A(4, 7, 5, B.LAMP);
  A(10, 7, 5, B.LAMP);
  A(10, 9, 1, B.WASHER, 5);
  A(11, 9, 1, B.WASHER, 5);
  A(3, 9, 1, B.PLANT);
  /* sala de jogos */ A(5, -7, 1, B.BILLIARD_A);
  A(6, -7, 1, B.BILLIARD_B);
  R(3, 7, -11, -11, 1, B.COUNTER, 4);
  R(3, 7, -10, -10, 1, B.STOOL);
  R(8, 10, -2, -2, 1, B.DRESSER, 5);
  for (const y of [2, 3]) {
    A(10, -2, y, B.TVLUX_L, 5);
    A(9, -2, y, B.TVLUX_M, 5);
    A(8, -2, y, B.TVLUX_R, 5);
  }
  R(8, 10, -5, -5, 1, B.SOFA, 4);
  A(5, -7, 5, B.LAMP);
  A(6, -7, 5, B.LAMP);
  A(4, -3, 5, B.LAMP);
  A(10, -5, 5, B.LAMP);
  A(3, -5, 1, B.PLANT);
  /* arandelas de luxo nas paredes */ for (const [u, w, y, m] of [
    [-6, 0, 3, 8],
    [-13, 0, 3, 8],
    [-4, -8, 3, 7],
    [-15, -10, 3, 6],
    [3, -8, 3, 6],
    [7, -9, 3, 7],
    [-2, 1, 3, 6],
    [1, 1, 3, 7],
    [-11, 1, 9, 8],
    [-6, 1, 9, 8],
    [6, 1, 9, 8],
    [9, 1, 9, 8],
    [6, -1, 9, 9],
    [-2, -1, 9, 6],
    [1, 3, 9, 7],
    [-2, 6, 9, 6],
    [-6, -11, 9, 8],
  ])
    A(u, w, y, B.LAMP, m);
  /* lavabo */ A(11, -10, 1, B.TOILET, 1);
  A(9, -11, 1, B.BSINK, 4);
  A(9, -11, 2, B.MIRROR, 4);
  A(11, -11, 2, B.TOWEL, 4);
  A(10, -10, 5, B.LAMP);
  /* ===== andar de cima (piso em F6, espaço F7..F10) ===== */
  A(-2, 9, 7, B.PLANT);
  A(1, 9, 7, B.PLANT);
  A(-1, 6, 10, B.LAMP);
  A(-1, 0, 10, B.LAMP);
  A(-1, -10, 10, B.LAMP);
  A(-2, 3, 9, B.PAINT1, 0);
  R(-1, -1, -8, -6, 7, B.RAIL, 1);
  R(0, 1, -5, -5, 7, B.RAIL, 4);
  /* suíte master */ A(-15, 4, 7, B.BED_HEAD, 0);
  A(-15, 5, 7, B.BED_HEAD, 0);
  A(-14, 4, 7, B.BED_FOOT, 0);
  A(-14, 5, 7, B.BED_FOOT, 0);
  A(-15, 3, 7, B.NSTAND, 0);
  A(-15, 6, 7, B.NSTAND, 0);
  A(-15, 4, 9, B.PAINT1, 0);
  A(-15, 5, 9, B.PAINT2, 0);
  R(-4, -4, 3, 5, 7, B.DRESSER, 1);
  for (const y of [8, 9]) {
    A(-4, 3, y, B.TVLUX_L, 1);
    A(-4, 4, y, B.TVLUX_M, 1);
    A(-4, 5, y, B.TVLUX_R, 1);
  }
  for (const y of [7, 8]) R(-14, -11, 9, 9, y, B.WARDROBE, 5);
  R(-13, -11, 3, 6, 7, B.RUG);
  A(-5, 1, 7, B.PLANT);
  A(-5, 9, 7, B.PLANT);
  A(-9, 8, 7, B.ARMCH, 5);
  A(-7, 8, 7, B.ARMCH, 5);
  A(-8, 8, 7, B.PLANT);
  A(-10, 5, 10, B.FAN);
  A(-6, 2, 10, B.LAMP);
  A(-6, 8, 10, B.LAMP);
  A(-13, 8, 10, B.LAMP);
  /* banheiro master (u -8..-4) e closet (u -15..-10) */ R(-8, -6, -11, -10, 7, B.BATHTUB, 4);
  A(-4, -11, 7, B.SHOWER, 4);
  A(-8, -7, 7, B.TOILET, 0);
  A(-8, -4, 7, B.BSINK, 0);
  A(-8, -3, 7, B.BSINK, 0);
  A(-8, -4, 8, B.MIRROR, 0);
  A(-8, -3, 8, B.MIRROR, 0);
  A(-4, -8, 8, B.TOWEL, 1);
  A(-4, -6, 8, B.TOWEL, 1);
  A(-4, -1, 7, B.PLANT);
  A(-6, -6, 7, B.RUG);
  A(-6, -5, 7, B.RUG);
  A(-6, -8, 10, B.LAMP);
  A(-6, -3, 10, B.LAMP);
  for (const y of [7, 8]) {
    R(-15, -15, -10, -2, y, B.WARDROBE, 0);
    R(-14, -11, -11, -11, y, B.WARDROBE, 4);
  }
  R(-12, -12, -7, -5, 7, B.DRESSER, 0);
  A(-11, -1, 7, B.ARMCH, 5);
  A(-10, -2, 8, B.MIRROR, 1);
  A(-12, -8, 10, B.LAMP);
  A(-12, -3, 10, B.LAMP);
  /* quarto das crianças */ A(11, 2, 7, B.KBED_H, 1);
  A(10, 2, 7, B.KBED_F, 1);
  A(11, 8, 7, B.KBED_H, 1);
  A(10, 8, 7, B.KBED_F, 1);
  A(11, 5, 7, B.NSTAND, 1);
  A(11, 4, 9, B.PAINT2, 1);
  A(3, 2, 7, B.DESK, 0);
  A(4, 2, 7, B.CHAIR, 1);
  A(3, 4, 7, B.BOOKSHELF, 0);
  A(3, 4, 8, B.BOOKSHELF, 0);
  for (const y of [7, 8]) R(5, 6, 9, 9, y, B.WARDROBE, 5);
  R(6, 8, 4, 6, 7, B.RUG);
  A(7, 5, 10, B.FAN);
  A(4, 8, 10, B.LAMP);
  A(10, 5, 10, B.LAMP);
  /* escritório */ A(7, -5, 7, B.DESK, 4);
  A(7, -4, 7, B.CHAIR, 5);
  for (const y of [7, 8, 9]) R(11, 11, -5, -1, y, B.BOOKSHELF, 1);
  A(4, -5, 7, B.ARMCH, 4);
  A(3, -1, 7, B.PLANT);
  A(6, -3, 10, B.LAMP);
  A(9, -2, 10, B.LAMP);
  /* banheiro das crianças */ A(11, -9, 7, B.TOILET, 1);
  A(6, -11, 7, B.BSINK, 4);
  A(6, -11, 8, B.MIRROR, 4);
  R(8, 10, -11, -10, 7, B.BATHTUB, 4);
  A(4, -11, 8, B.TOWEL, 4);
  A(7, -8, 10, B.LAMP);
  return m;
})();
function homeHouse(u, w, S, F, M) {
  const ext = u === -16 || u === 12 || w === -12 || w === 10,
    along = u === -16 || u === 12 ? w : u,
    cnr = (u === -16 || u === 12) && (w === -12 || w === 10),
    SM = (k, id, m) => {
      S(F(k), id);
      if (m !== undefined) M(F(k), m);
    };
  if (ext) {
    S(HY, B.MARBLE);
    S(F(6), B.MARBLE);
    S(F(11), B.CONCRETE);
    S(F(12), B.GLASS);
    const col = cnr || along % 6 === 0;
    for (let y = 1; y <= 5; y++) {
      let id = col ? B.DARKWOOD : B.PLASTER;
      if (!col) {
        if (w === 10 && u >= -15 && u <= -4) id = B.GLASS;
        else if (y >= 2 && y <= 4 && along % 3 !== 0) id = B.GLASS;
      }
      S(F(y), id);
    }
    for (let y = 7; y <= 10; y++) {
      let id = col ? B.DARKWOOD : B.PLASTER;
      if (!col && y >= 8 && y <= 9 && along % 3 !== 0) id = B.GLASS;
      S(F(y), id);
    }
    if (w === 10 && (u === -1 || u === 0)) {
      S(F(1), B.DOOR);
      S(F(2), B.DOOR);
      S(F(3), B.DARKWOOD);
    }
    if (w === -12 && (u === -2 || u === -1 || u === -10 || u === -9)) {
      S(F(1), B.DOOR);
      S(F(2), B.DOOR);
      S(F(3), B.PLASTER);
    }
    if (u === 12 && (w === 5 || w === 6)) {
      S(F(1), 0);
      S(F(2), 0);
      S(F(3), 0);
    }
    return;
  }
  const r1 =
      u <= -4
        ? w >= 0
          ? 'liv'
          : 'din'
        : u >= 3
          ? w >= 0
            ? 'kit'
            : u >= 9 && w <= -9
              ? 'lav'
              : 'game'
          : 'hall',
    r2 =
      u <= -4
        ? w >= 1
          ? 'mbed'
          : u <= -10
            ? 'closet'
            : 'mbath'
        : u >= 3
          ? w >= 1
            ? 'kids'
            : w >= -5
              ? 'off'
              : 'bath2'
          : 'hall';
  S(
    HY,
    { hall: B.MARBLE, liv: B.PARQUET, din: B.PARQUET, kit: B.TILEF, game: B.DARKWOOD, lav: B.MARBLE }[r1],
  );
  S(F(6), r2 === 'mbath' || r2 === 'bath2' || r2 === 'hall' ? B.FLOORC_M : B.FLOORC_P);
  S(F(11), u >= -8 && u <= 2 && w >= -6 && w <= 4 ? B.HELIPAD : B.LAJE);
  /* paredes do térreo e aberturas (vãos de 3 de altura, portas no lavabo) */
  const W1 =
    ((u === -3 || u === 2) && w >= -11 && w <= 9) ||
    (w === -1 && (u <= -4 || u >= 3)) ||
    (u === 8 && w >= -11 && w <= -9) ||
    (w === -8 && u >= 8 && u <= 11);
  if (W1) {
    const op =
      (u === -3 && ((w >= 3 && w <= 5) || w === -4 || w === -5)) ||
      (u === 2 && ((w >= 4 && w <= 6) || w === -2 || w === -3)) ||
      (w === -1 && u >= -12 && u <= -10);
    const bw =
      u === 8 && w <= -9
        ? [B.BATHWALL, 0]
        : w === -8 && u >= 8
          ? [B.BATHWALL, 5]
          : w === -1 && u >= 3
            ? [B.BACKSPL, 4]
            : [B.WALLW];
    if (u === 10 && w === -8) {
      S(F(1), B.DOOR);
      S(F(2), B.DOOR);
      for (let y = 3; y <= 5; y++) SM(y, bw[0], bw[1]);
    } else
      for (let y = 1; y <= 5; y++) {
        if (op && y <= 3) continue;
        SM(y, bw[0] === B.BACKSPL && y > 3 ? B.WALLW : bw[0], bw[1]);
      }
  }
  /* paredes do andar de cima e portas dos quartos */
  const W2 =
    ((u === -3 || u === 2) && w >= -11 && w <= 9) ||
    (w === 0 && (u <= -4 || u >= 3)) ||
    (w === -6 && u >= 3) ||
    (u === -9 && w <= -1);
  if (W2) {
    const dr =
      (u === -3 && (w === 7 || w === -3)) ||
      (u === 2 && (w === 7 || w === -3 || w === -10)) ||
      (u === -9 && w === -5);
    const bw =
      u === -9 && w <= -1
        ? [B.BATHWALL, 0]
        : w === 0 && u <= -9
          ? [B.WALLW]
          : w === 0 && u <= -4
            ? [B.BATHWALL, 5]
            : u === -3 && w <= -1
              ? [B.BATHWALL, 1]
              : w === -6 && u >= 3
                ? [B.BATHWALL, 5]
                : u === 2 && w <= -7
                  ? [B.BATHWALL, 0]
                  : [B.WALLW];
    for (let y = 7; y <= 10; y++) {
      if (dr && y <= 8) {
        S(F(y), B.DOOR);
        continue;
      }
      SM(y, bw[0], bw[1]);
    }
  }
  /* escada de mármore com guarda-corpo de vidro (sobe para os fundos) */
  if ((u === 0 || u === 1) && w <= -4 && w >= -9) {
    const k = -4 - w;
    for (let y = 1; y <= k; y++) S(F(y), B.MARBLE);
    SM(1 + k, B.STAIR_M, 5);
    if (k >= 2 && k <= 4) S(F(6), 0);
    if (u === 0) SM(2 + k, B.RAIL, 0);
  }
  const L = HMF.get(u + ',' + w);
  if (L) for (const [y, id, m] of L) SM(y, id, m);
}
function homeGarage(u, w, S, F) {
  S(HY, B.CONCRETE);
  S(F(5), B.CONCRETE);
  const edge = u === 13 || u === 24 || w === -6 || w === 10;
  if (!edge) {
    if (u % 4 === 0 && w % 5 === 0) S(F(4), B.LAMP);
    if (u === 23 && w === -5) S(F(1), B.PLANT);
    return;
  }
  if (w === 10 && u >= 15 && u <= 22) {
    S(F(4), B.GARAGEDOOR);
    return;
  }
  if (u === 13 && (w === 5 || w === 6)) return;
  for (let y = 1; y <= 4; y++)
    S(
      F(y),
      (u === 13 || u === 24) && (w === -6 || w === 10)
        ? B.DARKWOOD
        : y === 2 && w % 3 === 1
          ? B.GLASS
          : B.PLASTER,
    );
}
