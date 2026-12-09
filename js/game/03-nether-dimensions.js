'use strict';
/* ================= NETHER: texturas, geração, portal, dimensões ================= */
(function netherAtlas() {
  const g = ATL.getContext('2d');
  const H = (i, x, y, k) => ih(x + i * 57 + k * 5, y + k * 13 + i * 3, i * 7 + 5 + k * 131);
  const put = (i, fn) => {
    const im = g.createImageData(16, 16);
    let sr = 0,
      sg = 0,
      sb = 0,
      n = 0;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const c = fn(x, y),
          o = (y * 16 + x) * 4;
        im.data[o] = c[0];
        im.data[o + 1] = c[1];
        im.data[o + 2] = c[2];
        im.data[o + 3] = c.length > 3 ? c[3] : 255;
        if (im.data[o + 3] > 100) {
          sr += c[0];
          sg += c[1];
          sb += c[2];
          n++;
        }
      }
    g.putImageData(im, (i % 8) * 16, Math.floor(i / 8) * 16);
    AVG[i] = n ? [(sr / n) | 0, (sg / n) | 0, (sb / n) | 0] : [128, 128, 128];
  };
  const bl = (i, x, y, s, k) => {
    const gx = x / s,
      gy = y / s,
      ix = Math.floor(gx),
      iy = Math.floor(gy),
      fx = sm(gx - ix),
      fy = sm(gy - iy),
      P = Math.max(1, Math.round(16 / s)),
      h = (a, b) => H(i, ((a % P) + P) % P, ((b % P) + P) % P, k);
    return lerp(lerp(h(ix, iy), h(ix + 1, iy), fx), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), fx), fy);
  };
  put(T.netherrack, (x, y) => {
    const i = T.netherrack;
    let k = 0.62 + bl(i, x, y, 4, 1) * 0.5 + bl(i, x, y, 2, 2) * 0.22 + (H(i, x, y, 0) - 0.5) * 0.12;
    if (H(i, x, y, 3) > 0.9) k *= 0.72;
    return [122 * k + (H(i, x, y, 5) > 0.93 ? 26 : 0), 52 * k, 50 * k];
  });
  put(T.obsidian, (x, y) => {
    const i = T.obsidian;
    let k = 0.55 + bl(i, x, y, 4, 1) * 0.6 + (H(i, x, y, 0) - 0.5) * 0.18;
    let c = [26 * k, 16 * k, 44 * k];
    if (H(i, x, y, 3) > 0.9) c = [96, 56, 150];
    else if (H(i, x, y, 4) > 0.8) c = [c[0] * 1.5, c[1] * 1.4, c[2] * 1.6];
    return c;
  });
  put(T.portal, (x, y) => [150, 50, 230, 255]);
  put(T.soulsand, (x, y) => {
    const i = T.soulsand;
    let k = 0.7 + bl(i, x, y, 4, 1) * 0.4 + (H(i, x, y, 0) - 0.5) * 0.14;
    let c = [96 * k, 74 * k, 60 * k];
    const b = bl(i, x, y, 3, 5);
    if (b > 0.72) c = [c[0] * 0.48, c[1] * 0.46, c[2] * 0.45];
    else if (b > 0.66) c = [c[0] * 0.75, c[1] * 0.74, c[2] * 0.72];
    return c;
  });
  put(T.glowstone, (x, y) => {
    const i = T.glowstone;
    const k = 0.72 + bl(i, x, y, 3, 1) * 0.5 + (H(i, x, y, 0) - 0.5) * 0.2;
    let c = [255 * Math.min(1, k), 200 * k, 100 * k];
    if (H(i, x, y, 3) > 0.88) c = [255, 244, 170];
    else if (H(i, x, y, 4) > 0.86) c = [220, 140, 50];
    return c;
  });
  {
    const NZ = (i, b, v) => (x, y) => {
        const k = (H(i, x, y, 0) - 0.5) * 2 * v;
        return [b[0] + k, b[1] + k, b[2] + k];
      },
      Q = (i, x, y) => H(i, x, y, 7);
    put(T.asphalt, (x, y) => {
      const v = NZ(T.asphalt, [56, 57, 61], 9)(x, y);
      return Q(T.asphalt, x, y) > 0.92 ? [v[0] + 26, v[1] + 26, v[2] + 24] : v;
    });
    put(T.roadline, (x, y) =>
      x >= 6 && x <= 9 ? NZ(T.roadline, [232, 206, 64], 10)(x, y) : NZ(T.roadline, [56, 57, 61], 9)(x, y),
    );
    put(T.concrete, (x, y) => {
      const v = NZ(T.concrete, [178, 178, 172], 7)(x, y);
      return x === 0 || y === 0 ? [v[0] - 16, v[1] - 16, v[2] - 16] : v;
    });
    put(T.sidewalk, (x, y) => {
      const v = NZ(T.sidewalk, [170, 166, 158], 8)(x, y);
      return x % 8 === 0 || y % 8 === 0 ? [v[0] - 40, v[1] - 40, v[2] - 40] : v;
    });
    put(T.brick, (x, y) => {
      const row = Math.floor(y / 4),
        off = row % 2 ? 4 : 0;
      return y % 4 === 3 || (x + off) % 8 === 7
        ? NZ(T.brick, [196, 190, 176], 8)(x, y)
        : NZ(T.brick, [152, 64, 46], 16)(x, y);
    });
    put(T.window, (x, y) => {
      if (x <= 1 || x >= 14 || y <= 1 || y >= 14 || x === 7 || x === 8) return [52, 56, 64, 255];
      return (x + y * 0.6) % 11 < 2.2 ? [175, 210, 238, 220] : [62, 104, 146, 195];
    });
    put(T.roof, (x, y) => {
      const row = Math.floor(y / 4);
      return y % 4 === 3 || (x + (row % 2) * 3) % 6 === 0
        ? NZ(T.roof, [88, 30, 22], 6)(x, y)
        : NZ(T.roof, [152, 54, 40], 12)(x, y);
    });
    put(T.plaster, NZ(T.plaster, [228, 222, 206], 6));
    put(T.door, (x, y) => {
      const v = NZ(T.door, [122, 80, 42], 8)(x, y);
      if (x <= 1 || x >= 14 || y <= 1) return [v[0] - 32, v[1] - 32, v[2] - 32];
      if (x === 12 && (y === 8 || y === 9)) return [232, 200, 90];
      return y % 5 === 0 ? [v[0] - 18, v[1] - 18, v[2] - 18] : v;
    });
    put(T.metal, (x, y) => {
      const v = NZ(T.metal, [122, 126, 132], 6)(x, y);
      return x % 5 === 0 ? [v[0] + 26, v[1] + 26, v[2] + 26] : v;
    });
    const PL = (i, c) =>
      put(i, (x, y) => {
        const v = NZ(i, c, 7)(x, y);
        return H(i, x, y, 3) > 0.94 ? [v[0] - 25, v[1] - 25, v[2] - 25] : v;
      });
    PL(T.plaster_p, [226, 150, 170]);
    PL(T.plaster_b, [120, 170, 214]);
    PL(T.plaster_y, [236, 206, 110]);
    PL(T.plaster_g, [140, 196, 140]);
    put(T.tank, (x, y) => {
      const v = NZ(T.tank, [40, 96, 190], 6)(x, y);
      return y % 5 === 0
        ? [v[0] - 20, v[1] - 20, v[2] - 24]
        : x === 0 || x === 15
          ? [v[0] + 20, v[1] + 20, v[2] + 24]
          : v;
    });
    put(T.wheat, (x, y) => {
      const st = x % 3 === 1 && H(T.wheat, x, 0, 2) > 0.2;
      if (!st) return [0, 0, 0, 0];
      if (y < 5) return [214 + H(T.wheat, x, y, 1) * 30, 180, 70];
      return y < 9 ? [180, 170, 60] : [110, 150, 50];
    });
    put(T.farmland, (x, y) => {
      const v = NZ(T.farmland, [96, 64, 40], 10)(x, y);
      return x % 4 === 0 ? [v[0] - 28, v[1] - 24, v[2] - 20] : v;
    });
    put(T.barnwood, (x, y) => {
      const v = NZ(T.barnwood, [150, 40, 34], 10)(x, y);
      if (x % 4 === 3) return [v[0] - 40, v[1] - 14, v[2] - 12];
      return y === 0 || y === 15 ? [230, 224, 214] : v;
    });
  }
  {
    const NZ = (i, b, v) => (x, y) => {
        const k = (H(i, x, y, 0) - 0.5) * 2 * v;
        return [b[0] + k, b[1] + k, b[2] + k];
      },
      cl = (v) => [
        Math.max(0, Math.min(255, v[0])),
        Math.max(0, Math.min(255, v[1])),
        Math.max(0, Math.min(255, v[2])),
        v.length > 3 ? v[3] : 255,
      ];
    /* porta de carvalho no estilo do Minecraft: tábuas verticais, moldura, dobradiças; a parte de cima tem 4 vidros vazados */
    const oak = (i, x, y) => {
      const plank = Math.floor(x / 4),
        b = [156, 118, 70],
        v = NZ(i, b, 10)(x, y),
        gr = (H(i, plank, y >> 1, 5) - 0.5) * 16;
      let c = [v[0] + gr, v[1] + gr * 0.8, v[2] + gr * 0.6];
      if (x % 4 === 3) c = [c[0] - 30, c[1] - 28, c[2] - 22];
      return c;
    };
    put(T.door_bot, (x, y) => {
      let c = oak(T.door_bot, x, y);
      if (x === 0 || x === 15 || y === 15) c = [c[0] - 38, c[1] - 34, c[2] - 28];
      if (y === 7 || y === 8) c = [c[0] - 22, c[1] - 20, c[2] - 16];
      if ((y === 3 || y === 12) && x <= 2) c = [70, 70, 74];
      if (x === 13 && (y === 1 || y === 2)) c = [196, 170, 90];
      return cl(c);
    });
    put(T.door_top, (x, y) => {
      let c = oak(T.door_top, x, y);
      const win = ((x >= 2 && x <= 6) || (x >= 9 && x <= 13)) && ((y >= 2 && y <= 6) || (y >= 9 && y <= 13));
      if (win) return [190, 220, 235, 0];
      if (x === 0 || x === 15 || y === 0) c = [c[0] - 38, c[1] - 34, c[2] - 28];
      if ((y === 4 || y === 11) && x <= 1) c = [70, 70, 74];
      return cl(c);
    });
    put(T.zebra, (x, y) => {
      const v = NZ(T.zebra, [232, 232, 226], 10)(x, y);
      return H(T.zebra, x, y, 4) > 0.9 ? cl([v[0] - 60, v[1] - 60, v[2] - 60]) : cl(v);
    });
    /* cama: lã vermelha, travesseiro branco na cabeceira, lateral de madeira */
    put(T.bed_head, (x, y) => {
      if (y < 6 && x > 1 && x < 14) {
        const v = NZ(T.bed_head, [236, 236, 230], 6)(x, y);
        return cl(y === 5 || x === 2 || x === 13 ? [v[0] - 30, v[1] - 30, v[2] - 30] : v);
      }
      const v = NZ(T.bed_head, [170, 36, 36], 10)(x, y);
      return cl(x === 0 || x === 15 ? [v[0] - 40, v[1] - 10, v[2] - 10] : v);
    });
    put(T.bed_foot, (x, y) => {
      const v = NZ(T.bed_foot, [170, 36, 36], 10)(x, y);
      return cl(
        x === 0 || x === 15 || y === 15
          ? [v[0] - 40, v[1] - 10, v[2] - 10]
          : y % 5 === 2
            ? [v[0] - 14, v[1] - 4, v[2] - 4]
            : v,
      );
    });
    put(T.bed_side, (x, y) => {
      if (y < 6) {
        const v = NZ(T.bed_side, [170, 36, 36], 10)(x, y);
        return cl(v);
      }
      if (y < 8) return cl(NZ(T.bed_side, [236, 236, 230], 6)(x, y));
      const v = NZ(T.bed_side, [120, 84, 48], 8)(x, y);
      return cl(x % 5 === 0 ? [v[0] - 24, v[1] - 20, v[2] - 16] : v);
    });
    put(T.wood_dark, (x, y) => {
      const v = NZ(T.wood_dark, [92, 62, 36], 9)(x, y);
      return cl(y % 4 === 3 ? [v[0] - 22, v[1] - 18, v[2] - 14] : v);
    });
    put(T.wardrobe, (x, y) => {
      const v = NZ(T.wardrobe, [104, 70, 40], 8)(x, y);
      if (x === 0 || x === 15 || y === 0 || y === 15 || x === 7 || x === 8)
        return cl([v[0] - 34, v[1] - 28, v[2] - 22]);
      if ((x === 6 || x === 9) && y >= 6 && y <= 9) return [210, 180, 100];
      if ((x >= 2 && x <= 5 && y >= 2 && y <= 13) || (x >= 10 && x <= 13 && y >= 2 && y <= 13))
        return cl([v[0] + 10, v[1] + 8, v[2] + 6]);
      return cl(v);
    });
    put(T.counter_top, (x, y) => {
      const v = NZ(T.counter_top, [212, 208, 200], 8)(x, y);
      return cl(H(T.counter_top, x, y, 6) > 0.86 ? [v[0] - 50, v[1] - 50, v[2] - 46] : v);
    });
    put(T.cabinet, (x, y) => {
      if (y < 2) return cl(NZ(T.cabinet, [212, 208, 200], 6)(x, y));
      const v = NZ(T.cabinet, [236, 232, 222], 5)(x, y);
      if (y === 2 || y === 15 || x === 0 || x === 15 || x === 7 || x === 8)
        return cl([v[0] - 60, v[1] - 60, v[2] - 60]);
      if ((x === 5 || x === 10) && y >= 4 && y <= 6) return [110, 110, 116];
      return cl(v);
    });
    put(T.stove_front, (x, y) => {
      const v = NZ(T.stove_front, [226, 226, 224], 5)(x, y);
      if (y < 4) {
        if (y === 1 && x % 3 === 1) return [30, 30, 30];
        return cl([v[0] - 30, v[1] - 30, v[2] - 30]);
      }
      if (x >= 2 && x <= 13 && y >= 6 && y <= 13) {
        if (x === 2 || x === 13 || y === 6 || y === 13) return [60, 60, 64];
        return (y - x) % 7 === 0 ? [90, 90, 96] : [22, 22, 26];
      }
      if (y === 5 && x >= 4 && x <= 11) return [150, 150, 156];
      return cl(v);
    });
    put(T.stove_top, (x, y) => {
      const ring = (cx, cy) => {
        const d = Math.hypot(x - cx, y - cy);
        return d > 1.6 && d < 3.2;
      };
      if (ring(4, 4) || ring(11, 4) || ring(4, 11) || ring(11, 11)) return [30, 30, 32];
      const v = NZ(T.stove_top, [60, 60, 64], 6)(x, y);
      return cl(v);
    });
    put(T.fridge, (x, y) => {
      const v = NZ(T.fridge, [238, 240, 242], 4)(x, y);
      if (y === 5) return [150, 154, 160];
      if (x === 13 && ((y >= 1 && y <= 3) || (y >= 7 && y <= 12))) return [170, 174, 180];
      if (x === 0 || x === 15) return cl([v[0] - 30, v[1] - 30, v[2] - 30]);
      return cl(v);
    });
    put(T.fridge_top, (x, y) => cl(NZ(T.fridge_top, [232, 234, 236], 4)(x, y)));
    put(T.sink_top, (x, y) => {
      if (x >= 3 && x <= 12 && y >= 3 && y <= 12) {
        if (x === 3 || x === 12 || y === 3 || y === 12) return [150, 154, 160];
        return Math.hypot(x - 7.5, y - 7.5) < 1.2 ? [40, 40, 44] : [200, 206, 212];
      }
      if ((x === 7 && y < 3) || (x === 8 && y < 3)) return [170, 174, 180];
      return cl(NZ(T.sink_top, [212, 208, 200], 8)(x, y));
    });
    put(T.sofa, (x, y) => {
      const v = NZ(T.sofa, [66, 92, 150], 9)(x, y);
      return cl(y % 8 === 7 || x % 8 === 7 ? [v[0] - 24, v[1] - 26, v[2] - 30] : v);
    });
    put(T.sofa_top, (x, y) => {
      const v = NZ(T.sofa_top, [80, 108, 168], 8)(x, y);
      return cl(x === 7 || x === 8 ? [v[0] - 26, v[1] - 28, v[2] - 32] : v);
    });
    put(T.tv_front, (x, y) => {
      if (x === 0 || x === 15 || y === 0 || y === 15) return [24, 24, 26];
      const g = y / 15,
        b = H(T.tv_front, x >> 2, y >> 2, 9);
      return cl([20 + b * 30 + g * 20, 40 + b * 50 + g * 30, 70 + b * 80]);
    });
    put(T.tv_side, (x, y) => cl(NZ(T.tv_side, [34, 34, 38], 5)(x, y)));
    put(T.bookshelf, (x, y) => {
      const shelf = y < 2 || y === 7 || y === 8 || y > 13;
      if (shelf) return cl(NZ(T.bookshelf, [156, 118, 70], 10)(x, y));
      const bk = Math.floor(x / 2) + (y > 8 ? 11 : 0),
        cols = [
          [140, 30, 30],
          [40, 70, 140],
          [50, 110, 50],
          [150, 120, 40],
          [110, 60, 120],
          [200, 190, 170],
          [90, 50, 30],
        ],
        c = cols[Math.floor(H(T.bookshelf, bk, 0, 3) * 7)];
      const top = (y < 7 ? 2 : 9) + Math.floor(H(T.bookshelf, bk, 1, 4) * 2);
      if (y < top) return [60, 40, 22];
      return cl([c[0] + (x % 2 ? -10 : 10), c[1] + (x % 2 ? -10 : 10), c[2] + (x % 2 ? -10 : 10)]);
    });
    put(T.table_top, (x, y) => {
      const v = NZ(T.table_top, [150, 104, 60], 8)(x, y);
      return cl(x % 5 === 4 ? [v[0] - 22, v[1] - 18, v[2] - 14] : v);
    });
    put(T.table_side, (x, y) => {
      const v = NZ(T.table_side, [126, 86, 48], 8)(x, y);
      return cl(v);
    });
    put(T.carpet, (x, y) => {
      const v = NZ(T.carpet, [150, 40, 48], 8)(x, y);
      const b = x < 2 || x > 13 || y < 2 || y > 13;
      if (b) return cl([210, 170, 80]);
      return cl((x + y) % 6 === 0 || (x - y + 16) % 6 === 0 ? [v[0] + 30, v[1] + 20, v[2] + 16] : v);
    });
    put(T.tile_floor, (x, y) => {
      const ch = ((x >> 3) + (y >> 3)) % 2;
      const v = NZ(T.tile_floor, ch ? [226, 224, 218] : [60, 62, 70], 6)(x, y);
      return cl(x % 8 === 0 || y % 8 === 0 ? [150, 150, 150] : v);
    });
  }

  {
    const NZ = (i, b, v) => (x, y) => {
        const k = (H(i, x, y, 0) - 0.5) * 2 * v;
        return [b[0] + k, b[1] + k, b[2] + k];
      },
      CL = (v) => [
        Math.max(0, Math.min(255, v[0] | 0)),
        Math.max(0, Math.min(255, v[1] | 0)),
        Math.max(0, Math.min(255, v[2] | 0)),
        v.length > 3 ? v[3] : 255,
      ];
    /* savana: capim seco */
    const dry = (i, x, y) => {
      const v = NZ(i, [178, 160, 76], 18)(x, y),
        s = H(i, x, 0, 3) > 0.7 ? 14 : 0;
      return [v[0] + s, v[1] + s * 0.8, v[2] - s * 0.3];
    };
    put(T.grass_dry_top, (x, y) => CL(dry(T.grass_dry_top, x, y)));
    put(T.grass_dry_side, (x, y) => {
      const d = 2 + Math.floor(H(T.grass_dry_side, x, 0, 2) * 3);
      return CL(y < d ? dry(T.grass_dry_side, x, y) : NZ(T.grass_dry_side, [140, 100, 66], 14)(x, y));
    });
    /* folhas: acácia, selva, palmeira, bétula */
    const lv = (i, b, hole, spk) => (x, y) => {
      if (H(i, x, y, 4) < hole) return [0, 0, 0, 0];
      const v = NZ(i, b, 22)(x, y);
      if (H(i, x, y, 6) > 1 - spk) return CL([v[0] + 28, v[1] + 34, v[2] + 10]);
      if (H(i, x, y, 5) < 0.12) return CL([v[0] - 24, v[1] - 30, v[2] - 14]);
      return CL(v);
    };
    put(T.leaves_ac, lv(T.leaves_ac, [118, 142, 48], 0.2, 0.08));
    put(T.leaves_j, lv(T.leaves_j, [38, 108, 30], 0.08, 0.1));
    put(T.leaves_b, lv(T.leaves_b, [112, 162, 68], 0.14, 0.1));
    put(T.leaves_p, (x, y) => {
      const rib = Math.abs(((x + y) % 8) - 4) < 1;
      if (!rib && H(T.leaves_p, x, y, 4) < 0.34) return [0, 0, 0, 0];
      const v = NZ(T.leaves_p, [70, 150, 46], 16)(x, y);
      return CL(rib ? [v[0] + 30, v[1] + 30, v[2]] : v);
    });
    put(T.blog_side, (x, y) => {
      const v = NZ(T.blog_side, [222, 220, 210], 8)(x, y);
      const dash = H(T.blog_side, Math.floor(x / 3), y, 2) > 0.82;
      return CL(dash ? [40, 38, 36] : y % 5 === 0 && x % 7 < 2 ? [v[0] - 40, v[1] - 40, v[2] - 40] : v);
    });
    put(T.jlog_side, (x, y) => {
      const v = NZ(T.jlog_side, [104, 78, 44], 12)(x, y);
      if (x % 4 === 0) return CL([v[0] - 26, v[1] - 22, v[2] - 16]);
      if (H(T.jlog_side, x, y, 3) > 0.86) return CL([70, 110, 40]);
      return CL(v);
    });
    /* plantas em cruz: capim seco alto, samambaia, arbusto, cipó */
    put(T.drygrass, (x, y) => {
      const st = (x * 7) % 5 === 0 || (x * 3) % 7 === 1;
      const top = 4 + Math.floor(H(T.drygrass, x, 0, 2) * 8);
      if (!st || y < top) return [0, 0, 0, 0];
      const k = (y - top) / (16 - top);
      return CL([196 - k * 40, 176 - k * 46, 92 - k * 30]);
    });
    put(T.fern, (x, y) => {
      const cx = 7.5,
        dx = Math.abs(x - cx),
        stem = dx < 0.8 && y > 3;
      const leaf = y > 2 && y < 15 && dx < (15 - y) * 0.55 && (x + y) % 3 !== 0;
      if (!stem && !leaf) return [0, 0, 0, 0];
      const v = NZ(T.fern, [58, 128, 40], 18)(x, y);
      return CL(stem ? [v[0] - 14, v[1] - 10, v[2] - 10] : v);
    });
    put(T.bush, (x, y) => {
      const dx = x - 7.5,
        dy = y - 9;
      if ((dx * dx) / 60 + (dy * dy) / 45 > 1 || H(T.bush, x, y, 4) < 0.18) return [0, 0, 0, 0];
      const v = NZ(T.bush, [52, 112, 36], 24)(x, y);
      return CL(H(T.bush, x, y, 7) > 0.9 ? [200, 60, 60] : v);
    });
    put(T.vine, (x, y) => {
      const s = (x === 3 || x === 8 || x === 12) && H(T.vine, x, y, 2) > 0.15,
        l = H(T.vine, x, y, 5) > 0.84;
      if (!s && !l) return [0, 0, 0, 0];
      return CL(NZ(T.vine, [54, 118, 38], 20)(x, y));
    });
    /* cerca do zoológico (grade de metal vazada), lama, pedra de caveira */
    put(T.zoofence, (x, y) => {
      const bar = x % 4 === 1,
        rail = y === 1 || y === 14;
      if (!bar && !rail) return [0, 0, 0, 0];
      const v = NZ(T.zoofence, [96, 100, 106], 10)(x, y);
      return CL(bar && x % 8 === 1 ? [v[0] + 20, v[1] + 20, v[2] + 22] : v);
    });
    put(T.mud, (x, y) => {
      const v = NZ(T.mud, [84, 62, 44], 12)(x, y);
      return CL(H(T.mud, x, y, 3) > 0.9 ? [v[0] + 30, v[1] + 28, v[2] + 26] : v);
    });
    put(T.skullstone, (x, y) => {
      const v = NZ(T.skullstone, [204, 198, 180], 14)(x, y);
      const cr = H(T.skullstone, x >> 1, y, 6) > 0.9 || H(T.skullstone, x, y >> 1, 8) > 0.93;
      return CL(cr ? [v[0] - 70, v[1] - 70, v[2] - 64] : v);
    });
    put(T.palm_side, (x, y) => {
      const v = NZ(T.palm_side, [150, 118, 78], 12)(x, y);
      return CL(
        y % 4 === 0
          ? [v[0] - 36, v[1] - 32, v[2] - 24]
          : y % 4 === 1 && x % 3 === 0
            ? [v[0] + 18, v[1] + 14, v[2] + 8]
            : v,
      );
    });
  }

  {
    const N = (i, x, y, k) => H(i, x, y, k || 0),
      CL = (v) => [
        Math.max(0, Math.min(255, v[0] | 0)),
        Math.max(0, Math.min(255, v[1] | 0)),
        Math.max(0, Math.min(255, v[2] | 0)),
        v.length > 3 ? v[3] : 255,
      ],
      mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
      sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
      nz = (i, x, y, v) => (N(i, x, y, 1) - 0.5) * 2 * v,
      sm = (i, x, y, s, k) => {
        /* ruído suave (bilinear) em células de tamanho s */ const gx = x / s,
          gy = y / s,
          x0 = Math.floor(gx),
          y0 = Math.floor(gy),
          fx = gx - x0,
          fy = gy - y0,
          w = 16 / s,
          h = (a, b) => N(i, ((a % w) + w) % w, ((b % w) + w) % w, k || 3);
        const u = fx * fx * (3 - 2 * fx),
          v = fy * fy * (3 - 2 * fy);
        return (
          (h(x0, y0) * (1 - u) + h(x0 + 1, y0) * u) * (1 - v) +
          (h(x0, y0 + 1) * (1 - u) + h(x0 + 1, y0 + 1) * u) * v
        );
      };
    /* ===== repintura dos blocos principais (mais detalhe, luz e sombra) ===== */
    const grassC = (i, x, y) => {
      const s = sm(i, x, y, 4, 3) * 0.6 + sm(i, x, y, 2, 4) * 0.4,
        b = mix([70, 128, 40], [118, 178, 62], s);
      const fl = N(i, x, y, 5);
      return fl > 0.93
        ? sh(b, 1.18)
        : fl < 0.08
          ? sh(b, 0.78)
          : [b[0] + nz(i, x, y, 10), b[1] + nz(i, x, y, 12), b[2] + nz(i, x, y, 6)];
    };
    const dirtC = (i, x, y) => {
      const s = sm(i, x, y, 4, 3),
        b = mix([104, 72, 48], [146, 104, 70], s);
      const p = N(i, x, y, 6);
      return p > 0.9
        ? [150, 128, 110]
        : p < 0.07
          ? sh(b, 0.7)
          : [b[0] + nz(i, x, y, 9), b[1] + nz(i, x, y, 8), b[2] + nz(i, x, y, 6)];
    };
    put(T.grass_top, (x, y) => CL(grassC(T.grass_top, x, y)));
    put(T.dirt, (x, y) => CL(dirtC(T.dirt, x, y)));
    put(T.grass_side, (x, y) => {
      const d = 3 + Math.floor(N(T.grass_side, x, 0, 2) * 3) + (N(T.grass_side, x, 1, 7) > 0.75 ? 2 : 0);
      if (y < d) return CL(sh(grassC(T.grass_top, x, y), y === d - 1 ? 0.82 : 1));
      return CL(dirtC(T.dirt, x, y));
    });
    put(T.stone, (x, y) => {
      const s =
          sm(T.stone, x, y, 8, 3) * 0.55 + sm(T.stone, x, y, 4, 4) * 0.3 + sm(T.stone, x, y, 2, 5) * 0.15,
        b = mix([102, 102, 104], [150, 150, 152], s);
      const cr = Math.abs(sm(T.stone, x, y, 4, 6) - 0.5) < 0.025 && N(T.stone, x, y, 8) > 0.3;
      return CL(
        cr
          ? sh(b, 0.7)
          : [b[0] + nz(T.stone, x, y, 5), b[1] + nz(T.stone, x, y, 5), b[2] + nz(T.stone, x, y, 6)],
      );
    });
    put(T.cobble, (x, y) => {
      /* pedras arredondadas com rejunte escuro */ let best = 9,
        sec = 9,
        id = 0;
      const P = [
        [2, 2],
        [8, 1],
        [13, 4],
        [4, 7],
        [10, 7],
        [1, 12],
        [7, 12],
        [13, 11],
        [15, 15],
        [5, 15],
      ];
      P.forEach((p, k) => {
        let dx = Math.abs(x - p[0]),
          dy = Math.abs(y - p[1]);
        dx = Math.min(dx, 16 - dx);
        dy = Math.min(dy, 16 - dy);
        const d = Math.hypot(dx, dy);
        if (d < best) {
          sec = best;
          best = d;
          id = k;
        } else if (d < sec) sec = d;
      });
      const e = sec - best;
      if (e < 0.9) return [52, 52, 54];
      const base = [118 + ((id * 13) % 30), 118 + ((id * 13) % 30), 120 + ((id * 13) % 30)],
        hl = e < 1.8 ? 0.78 : 1;
      return CL(
        sh(
          [base[0] + nz(T.cobble, x, y, 8), base[1] + nz(T.cobble, x, y, 8), base[2] + nz(T.cobble, x, y, 8)],
          hl * (1 + (x - y) * 0.004),
        ),
      );
    });
    put(T.sand, (x, y) => {
      const s = sm(T.sand, x, y, 4, 3),
        r = Math.sin((x + y * 0.6) * 0.9 + s * 3) * 0.5 + 0.5,
        b = mix([214, 196, 140], [236, 222, 170], s * 0.6 + r * 0.25);
      const g = N(T.sand, x, y, 5);
      return CL(
        g > 0.93
          ? [196, 170, 120]
          : g < 0.05
            ? [248, 238, 200]
            : [b[0] + nz(T.sand, x, y, 6), b[1] + nz(T.sand, x, y, 6), b[2] + nz(T.sand, x, y, 5)],
      );
    });
    put(T.gravel, (x, y) => {
      const c = Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13,
        t = N(T.gravel, Math.floor(x / 3), Math.floor(y / 3), 4),
        b = t < 0.33 ? [120, 116, 112] : t < 0.66 ? [146, 140, 134] : [96, 92, 90];
      const ed = (x % 3 === 2 || y % 3 === 2) && N(T.gravel, x, y, 5) > 0.4;
      return CL(
        ed
          ? sh(b, 0.65)
          : [
              b[0] + nz(T.gravel, x, y, 8) + (c % 3) * 4,
              b[1] + nz(T.gravel, x, y, 8),
              b[2] + nz(T.gravel, x, y, 8),
            ],
      );
    });
    const bark = (i, x, y, base, dark) => {
      const col = Math.floor(x / 2),
        grv = N(i, col, 0, 3) > 0.6,
        s = sm(i, x, y * 0.25, 2, 4);
      let c = mix(dark, base, s);
      if (grv && N(i, x, y >> 2, 5) > 0.3) c = sh(c, 0.62);
      if (N(i, x, y, 6) > 0.95) c = sh(c, 1.2);
      return CL([c[0] + nz(i, x, y, 7), c[1] + nz(i, x, y, 6), c[2] + nz(i, x, y, 5)]);
    };
    put(T.log_side, (x, y) => bark(T.log_side, x, y, [124, 92, 56], [72, 52, 32]));
    put(T.slog_side, (x, y) => bark(T.slog_side, x, y, [92, 66, 42], [52, 36, 22]));
    put(T.log_top, (x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d > 7.2) return CL(sh([96, 70, 42], 0.8));
      const ring = Math.sin(d * 2.4 + sm(T.log_top, x, y, 4, 3) * 2) * 0.5 + 0.5;
      return CL(mix([150, 116, 72], [190, 156, 104], ring));
    });
    put(T.planks, (x, y) => {
      const row = Math.floor(y / 4),
        off = (row % 2) * 7,
        seam = y % 4 === 3 || (x + off) % 16 === 0,
        g = Math.sin((x + row * 11) * 0.7 + N(T.planks, row, 0, 2) * 6) * 0.5 + 0.5;
      let c = mix([150, 112, 66], [188, 146, 92], g * 0.6 + N(T.planks, x, row, 3) * 0.4);
      if (seam) c = sh(c, 0.62);
      if (!seam && (x + off) % 16 === 2 && y % 4 === 1) c = [90, 80, 70];
      return CL(c);
    });
    const leaf = (i, base, hole) => (x, y) => {
      const s = sm(i, x, y, 4, 3),
        cl = sm(i, x, y, 2, 5);
      if (cl < hole) return [0, 0, 0, 0];
      let c = mix(sh(base, 0.62), sh(base, 1.25), s * 0.7 + cl * 0.3);
      if (cl < hole + 0.08) c = sh(c, 0.7);
      if (N(i, x, y, 6) > 0.94) c = sh(c, 1.3);
      return CL(c);
    };
    put(T.leaves, leaf(T.leaves, [64, 128, 44], 0.2));
    put(T.sleaves, leaf(T.sleaves, [44, 92, 52], 0.16));
    put(T.leaves_b, leaf(T.leaves_b, [112, 166, 70], 0.22));
    put(T.leaves_j, leaf(T.leaves_j, [36, 112, 30], 0.12));
    put(T.leaves_ac, leaf(T.leaves_ac, [122, 146, 50], 0.24));
    put(T.snow, (x, y) => {
      const s = sm(T.snow, x, y, 4, 3);
      return CL(mix([222, 230, 240], [252, 252, 255], s));
    });
    put(T.brick, (x, y) => {
      const row = Math.floor(y / 4),
        off = row % 2 ? 4 : 0,
        m = y % 4 === 3 || (x + off) % 8 === 7;
      if (m) return CL([170, 164, 156]);
      const b = N(T.brick, Math.floor((x + off) / 8), row, 2);
      return CL(mix([140, 58, 40], [176, 82, 58], b * 0.7 + sm(T.brick, x, y, 2, 4) * 0.3));
    });
    const ore = (i, col) => (x, y) => {
      const s = sm(T.stone, x, y, 8, 3) * 0.55 + sm(T.stone, x, y, 4, 4) * 0.45,
        b = mix([102, 102, 104], [150, 150, 152], s);
      const c = sm(i, x, y, 2, 7) * 0.7 + sm(i, x + 3, y + 5, 4, 8) * 0.3;
      if (c > 0.7) {
        const k = Math.min(1, (c - 0.7) / 0.2);
        return CL(N(i, x, y, 9) > 0.85 ? sh(col, 1.45) : mix(sh(col, 0.7), sh(col, 1.2), k));
      }
      if (c > 0.65) return CL(sh(b, 0.66));
      return CL(b);
    };
    put(T.coal, ore(T.coal, [40, 40, 42]));
    put(T.iron, ore(T.iron, [214, 168, 132]));
    put(T.gold, ore(T.gold, [250, 210, 60]));
    put(T.diamond, ore(T.diamond, [80, 230, 226]));
    /* ===== blocos da mansão ===== */
    put(T.marble, (x, y) => {
      const v = Math.abs(Math.sin(x * 0.6 + y * 0.25 + sm(T.marble, x, y, 4, 3) * 5)),
        b = mix([232, 230, 226], [250, 250, 248], sm(T.marble, x, y, 2, 4));
      return CL(v < 0.06 ? [150, 148, 150] : v < 0.14 ? sh(b, 0.9) : b);
    });
    put(T.darkwood, (x, y) => {
      const g = Math.sin(y * 0.5 + sm(T.darkwood, x, y, 4, 3) * 6) * 0.5 + 0.5;
      return CL(mix([46, 30, 20], [84, 56, 36], g * 0.7 + N(T.darkwood, x, y, 2) * 0.3));
    });
    put(T.toilet_top, (x, y) => {
      const d = Math.hypot((x - 7.5) / 6.5, (y - 8) / 7.2);
      if (d < 0.62) return CL([168, 206, 226]);
      if (d < 1) return CL(mix([246, 246, 246], [220, 222, 226], d));
      return CL([238, 238, 240]);
    });
    put(T.toilet_side, (x, y) => CL(y < 2 ? [250, 250, 252] : mix([236, 236, 240], [214, 216, 222], y / 16)));
    put(T.tub_top, (x, y) => {
      const e = x < 2 || x > 13 || y < 2 || y > 13;
      if (e) return CL([244, 244, 246]);
      const w = Math.sin(x * 0.8 + y * 0.5) * 0.5 + 0.5;
      return CL(mix([110, 180, 220], [160, 210, 236], w));
    });
    put(T.tub_side, (x, y) => CL(y < 3 ? [250, 250, 250] : mix([240, 240, 242], [212, 214, 220], y / 16)));
    const felt = (i, x, y) => {
      const s = sm(i, x, y, 2, 3);
      return [24 + s * 12, 110 + s * 24, 52 + s * 14];
    };
    put(T.billiard_a, (x, y) => {
      const pk = Math.hypot(x - 1.5, y - 1.5) < 2.2 || Math.hypot(x - 1.5, y - 14.5) < 2.2;
      if (pk) return [10, 10, 10];
      if (x < 2 || y < 2 || y > 13) return CL(mix([90, 46, 20], [140, 80, 40], N(T.billiard_a, x, y, 2)));
      return CL(felt(T.billiard_a, x, y));
    });
    put(T.billiard_b, (x, y) => {
      const pk = Math.hypot(x - 14.5, y - 1.5) < 2.2 || Math.hypot(x - 14.5, y - 14.5) < 2.2;
      if (pk) return [10, 10, 10];
      if (x > 13 || y < 2 || y > 13) return CL(mix([90, 46, 20], [140, 80, 40], N(T.billiard_b, x, y, 2)));
      const b = felt(T.billiard_b, x, y);
      if (Math.hypot(x - 6, y - 8) < 1.4) return [240, 240, 232];
      if (Math.hypot(x - 9, y - 6) < 1.3) return [220, 30, 30];
      if (Math.hypot(x - 9, y - 10) < 1.3) return [240, 200, 30];
      return CL(b);
    });
    put(T.billiard_side, (x, y) => CL(y < 3 ? [40, 110, 52] : mix([110, 60, 28], [60, 32, 14], y / 16)));
    const tv = (i, l, r) => (x, y) => {
      if (y < 1 || y > 14 || (l && x < 1) || (r && x > 14)) return [18, 18, 20];
      const g = (x + y * 0.6) / 24;
      return CL(mix([20, 30, 50], [60, 80, 120], g * 0.6 + sm(i, x, y, 4, 3) * 0.25));
    };
    put(T.tvlux_l, tv(T.tvlux_l, 1, 0));
    put(T.tvlux_m, tv(T.tvlux_m, 0, 0));
    put(T.tvlux_r, tv(T.tvlux_r, 0, 1));
    put(T.pooltile, (x, y) => {
      if (x % 4 === 0 || y % 4 === 0) return [230, 240, 246];
      const s = sm(T.pooltile, x, y, 4, 3);
      return CL(mix([40, 150, 210], [70, 190, 236], s));
    });
    put(T.garagedoor, (x, y) =>
      CL(y % 3 === 0 ? [150, 154, 160] : mix([206, 210, 216], [180, 184, 190], (y % 3) / 3)),
    );
    put(T.helipad, (x, y) => {
      const H1 = (x === 4 || x === 11) && y > 2 && y < 13,
        H2 = y === 7 && x > 3 && x < 12;
      if (H1 || H2) return [240, 240, 240];
      return CL(mix([60, 62, 66], [80, 82, 86], sm(T.helipad, x, y, 2, 3)));
    });
  }
  {
    /* ===== texturas de interiores: luminárias, louças, metais, tecidos, cozinha, quadros ===== */
    const N = (i, x, y, k) => H(i, x, y, k || 0),
      CL = (v) => [
        Math.max(0, Math.min(255, v[0] | 0)),
        Math.max(0, Math.min(255, v[1] | 0)),
        Math.max(0, Math.min(255, v[2] | 0)),
        v.length > 3 ? v[3] : 255,
      ],
      mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
      sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
      nz = (i, x, y, v) => (N(i, x, y, 1) - 0.5) * 2 * v,
      sm = (i, x, y, s, k) => {
        const gx = x / s,
          gy = y / s,
          x0 = Math.floor(gx),
          y0 = Math.floor(gy),
          fx = gx - x0,
          fy = gy - y0,
          w = 16 / s,
          h = (a, b) => N(i, ((a % w) + w) % w, ((b % w) + w) % w, k || 3);
        const u = fx * fx * (3 - 2 * fx),
          v = fy * fy * (3 - 2 * fy);
        return (
          (h(x0, y0) * (1 - u) + h(x0 + 1, y0) * u) * (1 - v) +
          (h(x0, y0 + 1) * (1 - u) + h(x0 + 1, y0 + 1) * u) * v
        );
      },
      grain = (i, x, y, a, b) => {
        const s = Math.sin(y * 1.7 + sm(i, x, y, 4, 3) * 6 + x * 0.15) * 0.5 + 0.5;
        return CL(mix(a, b, s * 0.6 + N(i, x, y, 2) * 0.25));
      };
    put(T.lamp_d, (x, y) => {
      const r = Math.hypot(x - 7.5, y - 7.5) / 10.6;
      return CL(mix([255, 250, 238], [255, 226, 180], r * r));
    });
    put(T.chrome, (x, y) => {
      const b = 0.62 + 0.3 * Math.sin(y * 0.42 + x * 0.08) + 0.12 * (N(T.chrome, x, y, 1) - 0.5);
      return CL(sh([206, 212, 220], b));
    });
    put(T.black_gloss, (x, y) => {
      const s = x + y > 18 && x + y < 23 ? 1.9 : 1;
      return CL(sh([24, 24, 28], s * (0.9 + N(T.black_gloss, x, y, 1) * 0.15)));
    });
    put(T.screen_off, (x, y) => {
      const s = (x * 0.7 + y) % 16 < 3 ? 1.6 : 1;
      return CL(sh([14, 16, 22], s));
    });
    put(T.ceramic, (x, y) =>
      CL(
        sh(
          [238, 240, 242],
          0.94 + 0.06 * Math.cos((x - 7.5) * 0.2) * Math.cos((y - 7.5) * 0.2) + nz(T.ceramic, x, y, 0.01),
        ),
      ),
    );
    put(T.bath_wall, (x, y) => {
      if (x % 8 === 0 || y % 8 === 0) return [188, 192, 196];
      const t = N(T.bath_wall, Math.floor(x / 8), Math.floor(y / 8), 3) * 0.05;
      const hl = x % 8 === 1 || y % 8 === 1 ? 1.03 : 1;
      return CL(sh([236, 242, 246], (0.95 + t) * hl));
    });
    put(T.mirror, (x, y) => {
      if (x === 0 || y === 0 || x === 15 || y === 15) return [60, 60, 66];
      const s = 0.8 + 0.2 * ((x + y * 0.5) / 24) + ((x - y + 40) % 14 < 2 ? 0.18 : 0);
      return CL(sh([200, 212, 222], s));
    });
    put(T.mattress, (x, y) => {
      const q = x % 5 === 2 && y % 5 === 2 ? 0.86 : 1;
      return CL(sh([242, 242, 238], q * (0.96 + N(T.mattress, x, y, 1) * 0.04)));
    });
    const cloth = (i, c) => (x, y) => {
      const w = ((x + y) % 2 ? 1.03 : 0.97) * (0.92 + sm(i, x, y, 4, 3) * 0.12);
      return CL(sh(c, w));
    };
    put(T.blanket, (x, y) => {
      const f = y === 3 ? 0.75 : y < 3 ? 1.12 : 1;
      return cloth(T.blanket, sh([46, 78, 140], f))(x, y);
    });
    put(T.blanket_r, (x, y) => {
      const f = y === 3 ? 0.78 : y < 3 ? 1.12 : 1;
      const star = (x * 7 + y * 3) % 11 === 0 ? 1.25 : 1;
      return cloth(T.blanket_r, sh([214, 96, 140], f * star))(x, y);
    });
    put(T.pillow, (x, y) => {
      const e = Math.min(x, y, 15 - x, 15 - y);
      return CL(sh([248, 248, 246], 0.82 + Math.min(e, 4) * 0.045));
    });
    put(T.fabric_g, cloth(T.fabric_g, [112, 114, 122]));
    put(T.fabric_b, cloth(T.fabric_b, [198, 178, 148]));
    put(T.fridge_s, (x, y) => {
      if (y === 5) return [70, 72, 76];
      const b = 0.86 + 0.1 * N(T.fridge_s, x, 0, 4) + 0.05 * N(T.fridge_s, x, y, 2);
      return CL(sh([206, 210, 214], b));
    });
    put(T.oven_front, (x, y) => {
      if (y < 3) {
        if ((x === 3 || x === 7 || x === 11) && y === 1) return [200, 200, 204];
        return [30, 30, 34];
      }
      if (y === 4 && x > 2 && x < 13) return [210, 214, 220];
      if (x > 1 && x < 14 && y > 5 && y < 14) return CL(sh([40, 30, 26], 1 + (x + y > 20 ? 0.3 : 0)));
      return [188, 192, 198];
    });
    put(T.cooktop, (x, y) => {
      for (const [cx, cy] of [
        [4, 4],
        [11, 4],
        [4, 11],
        [11, 11],
      ]) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 2.2 && d < 3.2) return [110, 110, 114];
        if (d < 1.2) return [70, 70, 74];
      }
      return CL(sh([18, 18, 20], 1 + ((x + y) % 9 === 0 ? 0.5 : 0)));
    });
    put(T.hood, (x, y) => {
      if (y > 10 && x % 2 === 0 && x > 2 && x < 13) return [90, 92, 96];
      return CL(sh([200, 204, 210], 0.82 + 0.14 * Math.sin(x * 0.5)));
    });
    put(T.cabinet_w, (x, y) => {
      if (x === 7 || x === 8 || y === 0 || y === 15 || x === 0 || x === 15) return [170, 170, 166];
      if ((x === 5 || x === 10) && y > 5 && y < 10) return [120, 122, 126];
      return CL(sh([240, 238, 232], 0.95 + 0.05 * (y / 16)));
    });
    put(T.counter_g, (x, y) => {
      const s = N(T.counter_g, x, y, 5);
      return CL(
        s > 0.86
          ? [190, 186, 180]
          : s < 0.18
            ? [30, 30, 32]
            : mix([62, 60, 64], [90, 86, 88], sm(T.counter_g, x, y, 4, 3)),
      );
    });
    put(T.backsplash, (x, y) => {
      const row = Math.floor(y / 4),
        off = row % 2 ? 4 : 0;
      if (y % 4 === 0 || (x + off) % 8 === 0) return [196, 198, 200];
      return CL(sh([240, 242, 244], 0.97 + N(T.backsplash, Math.floor((x + off) / 8), row, 3) * 0.04));
    });
    put(T.parquet, (x, y) => {
      const a = Math.floor((x + y) / 4),
        b = Math.floor((x - y + 16) / 4),
        k = (a + b) % 2;
      const t = k ? (x + y) % 4 : (x - y + 16) % 4;
      if (t === 0) return [70, 44, 24];
      return grain(T.parquet, x, y, k ? [150, 98, 54] : [130, 84, 46], k ? [178, 122, 70] : [160, 104, 60]);
    });
    put(T.ceiling, (x, y) => CL(sh([238, 236, 230], 0.96 + sm(T.ceiling, x, y, 4, 3) * 0.05)));
    put(T.wall_w, (x, y) =>
      CL(sh([228, 222, 210], 0.95 + sm(T.wall_w, x, y, 4, 3) * 0.05 + nz(T.wall_w, x, y, 0.015))),
    );
    const frame = (x, y) =>
      x === 0 || y === 0 || x === 15 || y === 15
        ? [90, 60, 30]
        : x === 1 || y === 1 || x === 14 || y === 14
          ? [210, 180, 110]
          : null;
    put(T.painting1, (x, y) => {
      const f = frame(x, y);
      if (f) return f;
      const hill = 9 + Math.round(Math.sin(x * 0.5) * 1.5 + Math.sin(x * 0.21 + 1) * 1.2);
      if (Math.hypot(x - 11, y - 5) < 1.8) return [255, 214, 120];
      if (y > 12) return CL(mix([60, 120, 170], [90, 160, 200], N(T.painting1, x, y, 2)));
      if (y > hill) return CL(mix([60, 110, 50], [100, 150, 70], sm(T.painting1, x, y, 2, 3)));
      return CL(mix([250, 190, 140], [120, 170, 220], (12 - y) / 10));
    });
    put(T.painting2, (x, y) => {
      const f = frame(x, y);
      if (f) return f;
      if (Math.hypot(x - 6, y - 6) < 3.5) return [226, 92, 60];
      if (Math.hypot(x - 10, y - 10) < 2.8) return [40, 110, 170];
      if (x > 3 && x < 12 && y === 11) return [30, 30, 34];
      if (Math.abs(x - y) < 1) return [240, 196, 70];
      return CL(sh([236, 230, 214], 0.96 + N(T.painting2, x, y, 1) * 0.04));
    });
    put(T.curtain, (x, y) =>
      CL(sh([176, 48, 58], 0.62 + 0.38 * (Math.sin(x * 1.1) * 0.5 + 0.5) + (y === 0 ? -0.3 : 0))),
    );
    put(T.pot, (x, y) => {
      if (y < 3) return CL(sh([196, 108, 66], 1.08));
      return CL(sh([176, 92, 56], 0.85 + 0.15 * Math.sin(x * 0.4) + nz(T.pot, x, y, 0.04)));
    });
    put(T.plant, (x, y) => {
      const l = sm(T.plant, x, y, 2, 3);
      if (l < 0.42) return [0, 0, 0, 0];
      return CL(mix([40, 100, 40], [90, 160, 70], N(T.plant, x, y, 2) * 0.6 + l * 0.4));
    });
    put(T.rug_red, (x, y) => {
      const e = Math.min(x, y, 15 - x, 15 - y);
      if (e === 0) return [230, 210, 170];
      if (e === 1) return [40, 40, 90];
      const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
      if (d < 3) return [230, 200, 120];
      if (d < 5 && d > 3.5) return [40, 60, 110];
      return CL(sh([150, 32, 36], 0.9 + ((x + y) % 4 === 0 ? 0.15 : 0)));
    });
    put(T.wood_light, (x, y) => grain(T.wood_light, x, y, [178, 140, 92], [212, 176, 122]));
    put(T.washer, (x, y) => {
      if (y < 3) return y === 1 && x > 9 && x < 14 ? [60, 160, 220] : [220, 222, 226];
      const d = Math.hypot(x - 7.5, y - 9);
      if (d < 3.6) return CL(sh([40, 60, 80], 1 + (x < 7 && y < 9 ? 0.4 : 0)));
      if (d < 4.6) return [180, 184, 190];
      return [240, 242, 244];
    });
    put(T.frosted, (x, y) => {
      if (x === 0 || x === 15 || y === 0 || y === 15) return [200, 206, 214];
      return (x + y * 3) % 13 === 0 ? [230, 240, 246] : [0, 0, 0, 0];
    });
    put(T.towel, (x, y) => CL(y % 6 < 2 ? [60, 120, 180] : [244, 244, 240]));
    put(T.elevator, (x, y) => {
      if (x === 7 || x === 8) return [60, 62, 66];
      if (y < 2) return x > 5 && x < 10 ? [255, 140, 40] : [40, 40, 44];
      return CL(sh([196, 200, 206], 0.85 + 0.1 * N(T.elevator, x, 0, 4)));
    });
    put(T.drawer, (x, y) => {
      if (y % 5 === 0) return [60, 38, 20];
      if (y % 5 === 2 && x > 5 && x < 10) return [200, 190, 150];
      return grain(T.drawer, x, y, [120, 78, 40], [150, 100, 56]);
    });
    put(T.poollight, (x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d < 4) return CL(mix([255, 255, 255], [150, 230, 255], d / 4));
      if (d < 5) return [180, 184, 190];
      return CL(mix([40, 150, 210], [70, 190, 236], sm(T.poollight, x, y, 4, 3)));
    });
    put(T.monitor, (x, y) => {
      if (x === 0 || y === 0 || x === 15 || y === 15) return [20, 20, 22];
      if (y > 11) return [20, 40, 80];
      if (x > 2 && x < 7 && y > 3 && y < 8) return [240, 240, 250];
      return CL(mix([30, 90, 180], [80, 160, 230], (x + y) / 30));
    });
    put(T.lampshade, (x, y) => CL(sh([246, 226, 186], 0.9 + 0.1 * Math.sin(x * 0.8) + (y < 2 ? -0.12 : 0))));
    put(T.stair_side, (x, y) => {
      if (y === 0) return [60, 36, 18];
      return grain(T.stair_side, x, y, [96, 58, 30], [128, 80, 42]);
    });
    put(T.crystal, (x, y) => {
      const s = N(T.crystal, x, y, 4);
      if ((x + y) % 3 !== 0 && s < 0.5) return [0, 0, 0, 0];
      return CL(s > 0.8 ? [255, 255, 255] : [236, 240, 250]);
    });
  }
  {
    /* ===== vegetação nova: ipês floridos, flores do campo, capim alto, folhas caídas ===== */
    const N = (i, x, y, k) => H(i, x, y, k || 0),
      CL = (v) => [
        Math.max(0, Math.min(255, v[0] | 0)),
        Math.max(0, Math.min(255, v[1] | 0)),
        Math.max(0, Math.min(255, v[2] | 0)),
        v.length > 3 ? v[3] : 255,
      ];
    const leafy = (i, fl, fl2) => (x, y) => {
      const h = N(i, x, y, 1),
        h2 = N(i, Math.floor(x / 2), Math.floor(y / 2), 2);
      if (h < 0.2) return [0, 0, 0, 0];
      if (h2 > 0.55 || (h2 > 0.4 && h > 0.6)) {
        const k = 0.85 + N(i, x, y, 3) * 0.3;
        return CL([fl[0] * k, fl[1] * k, fl[2] * k]);
      }
      if (h2 > 0.35) return CL(fl2);
      const g = 0.7 + N(i, x, y, 4) * 0.4;
      return CL([62 * g, 104 * g, 40 * g]);
    };
    put(T.ipe_y, leafy(T.ipe_y, [250, 206, 40], [220, 170, 30]));
    put(T.ipe_p, leafy(T.ipe_p, [236, 110, 170], [200, 80, 140]));
    const flower = (i, pet, cen) => (x, y) => {
      const stem = (x === 7 || x === 8) && y > 7;
      if (stem) return [56, 120, 40];
      if ((x === 5 || x === 10) && y > 11 && y < 14) return [70, 140, 50];
      const d = Math.hypot(x - 7.5, y - 5);
      if (d < 1.3) return cen;
      if (d < 4) {
        const a = Math.atan2(y - 5, x - 7.5),
          p = Math.abs(Math.sin(a * 2.5));
        if (d < 1.6 + p * 2.6)
          return CL([
            pet[0] * (0.85 + N(i, x, y, 1) * 0.2),
            pet[1] * (0.85 + N(i, x, y, 1) * 0.2),
            pet[2] * (0.85 + N(i, x, y, 1) * 0.2),
          ]);
      }
      return [0, 0, 0, 0];
    };
    put(T.flower_w, flower(T.flower_w, [248, 248, 240], [250, 200, 40]));
    put(T.flower_pu, (x, y) => {
      if ((x === 7 || x === 8) && y > 9) return [56, 120, 40];
      if (y < 11 && Math.abs(x - 7.5) < 2.2 - y * 0.05 && (x + y) % 2 === 0)
        return CL([150 + N(T.flower_pu, x, y, 1) * 40, 90, 200]);
      if (y < 11 && Math.abs(x - 7.5) < 1.5) return [120, 70, 180];
      return [0, 0, 0, 0];
    });
    put(T.flower_b, flower(T.flower_b, [90, 140, 240], [250, 240, 200]));
    put(T.grass_t, (x, y) => {
      const b = Math.floor(x / 2),
        hgt = 2 + Math.floor(N(T.grass_t, b, 0, 1) * 5),
        lean = Math.round((y - 16) * (N(T.grass_t, b, 1, 2) - 0.5) * 0.35);
      const xx = x + lean;
      if (y < hgt || (xx % 2 !== 0 && y < hgt + 5)) return [0, 0, 0, 0];
      const k = 0.7 + (y / 16) * 0.35 + N(T.grass_t, x, y, 3) * 0.15;
      return CL(
        y < hgt + 3 && N(T.grass_t, b, 2, 4) > 0.6 ? [200 * k, 190 * k, 110 * k] : [80 * k, 140 * k, 50 * k],
      );
    });
    put(T.litter, (x, y) => {
      const h = N(T.litter, x, y, 1),
        c = N(T.litter, Math.floor(x / 3), Math.floor(y / 3), 2);
      if (h < 0.55) return [0, 0, 0, 0];
      return CL(c < 0.33 ? [150, 90, 30] : c < 0.66 ? [180, 130, 40] : [120, 70, 30]);
    });
  }
})();
/* portal: redesenha os redemoinhos roxos */
const ATLP = ATL.getContext('2d');
function portalAnim(t) {
  const im = ATLP.createImageData(16, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const o = (y * 16 + x) * 4;
      const a = Math.sin(x * 0.62 + t * 2.1 + Math.sin(y * 0.5 + t * 1.2) * 1.4),
        b = Math.sin(y * 0.58 - t * 1.6 + Math.cos(x * 0.45 + t) * 1.3),
        c = Math.sin((x + y) * 0.4 + t * 2.6);
      const s = a + b + c * 0.7;
      const op = s > -0.9;
      const k = 0.55 + 0.45 * Math.sin(s * 1.6 + t * 3);
      im.data[o] = 80 + k * 90;
      im.data[o + 1] = 14 + k * 30;
      im.data[o + 2] = 170 + k * 70;
      im.data[o + 3] = op ? 255 : 0;
    }
  ATLP.putImageData(im, (T.portal % 8) * 16, Math.floor(T.portal / 8) * 16);
}
/* ---------- luzes registradas (tochas e glowstone) ao carregar chunk ---------- */
function regLights(ch) {
  const ox = ch.cx * CH,
    oz = ch.cz * CH,
    d = ch.d;
  for (let y = 1; y < WH - 1; y++)
    for (let z = 0; z < CH; z++)
      for (let x = 0; x < CH; x++) {
        const id = d[x + z * 16 + y * 256];
        if (id === B.TORCH || (G.dim && id === B.GLOWSTONE && (x * 5 + y * 7 + z * 3) % 4 === 0)) {
          const wx = ox + x,
            wz = oz + z;
          torches.set(bk(wx, y, wz), [wx, y, wz]);
        }
      }
}
/* ---------- gerador do Nether ---------- */
const NLAVA = 13;
function genNether(cx, cz) {
  const key = ck(cx, cz),
    d = new Uint8Array(CS),
    hm = new Uint8Array(256),
    ox = cx * CH,
    oz = cz * CH,
    gl = [];
  for (let z = 0; z < CH; z++)
    for (let x = 0; x < CH; x++) {
      const wx = ox + x,
        wz = oz + z;
      const fl = 24 + (fbm(wx * 0.02 + 10, wz * 0.02, 3) - 0.5) * 115,
        cl = 46 + (fbm(wx * 0.02 - 30, wz * 0.02 + 30, 3) - 0.5) * 60;
      for (let y = 0; y < WH; y++) {
        let id;
        if (
          y === 0 ||
          y === WH - 1 ||
          (y === 1 && ih(wx, y, wz) < 0.55) ||
          (y === WH - 2 && ih(wx, y, wz) < 0.55) ||
          (y === 2 && ih(wx, y, wz) < 0.18) ||
          (y === WH - 3 && ih(wx, y, wz) < 0.18)
        )
          id = B.BEDROCK;
        else {
          const c = n3(wx * 0.05, y * 0.075, wz * 0.05) * 0.68 + n3(wx * 0.12, y * 0.15, wz * 0.12) * 0.32;
          const solid = y < fl || y > cl || c > 0.548 || y < 4;
          id = solid ? B.NETHERRACK : y <= NLAVA ? B.LAVA : B.AIR;
        }
        d[x + z * 16 + y * 256] = id;
      }
    }
  /* camadas de superfície: alma de areia, cascalho e glowstone no teto */
  for (let z = 0; z < CH; z++)
    for (let x = 0; x < CH; x++) {
      const wx = ox + x,
        wz = oz + z,
        sn = n2(wx * 0.06 + 40, wz * 0.06 - 20);
      for (let y = 3; y < WH - 3; y++) {
        const i = x + z * 16 + y * 256;
        if (d[i] !== B.NETHERRACK) continue;
        const up = d[i + 256],
          dn = d[i - 256];
        if (up === B.AIR) {
          if (sn > 0.62 && y > NLAVA) {
            d[i] = B.SOULSAND;
            if (sn > 0.7 && d[i - 256] === B.NETHERRACK) d[i - 256] = B.SOULSAND;
          } else if (ih(wx * 2, y, wz * 2) < 0.035) d[i] = B.GRAVEL;
        } else if (dn === B.AIR && y > 40 && ih(wx, y, wz) < 0.006) gl.push([x, y, z]);
      }
    }
  for (const q of gl) {
    for (let dy = -2; dy <= 0; dy++)
      for (let dz = -2; dz <= 2; dz++)
        for (let dx = -2; dx <= 2; dx++) {
          const x = q[0] + dx,
            y = q[1] + dy,
            z = q[2] + dz;
          if (x < 0 || z < 0 || x > 15 || z > 15 || y < 2 || y >= WH - 2) continue;
          const dd = Math.abs(dx) + Math.abs(dz) + Math.abs(dy) * 1.5;
          if (dd > 2.6 && ih(ox + x, y, oz + z) > 0.3) continue;
          const i = x + z * 16 + y * 256;
          if (d[i] === B.NETHERRACK || (d[i] === B.AIR && dd < 2.2)) d[i] = B.GLOWSTONE;
        }
  }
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
  regLights(ch);
  return ch;
}
/* ---------- portal ---------- */
const PT_OK = (b) => b === 0 || b === B.PORTAL;
function findFrame(x, y, z) {
  for (let ax = 0; ax < 2; ax++) {
    const dx = ax === 0 ? 1 : 0,
      dz = ax === 0 ? 0 : 1;
    if (!PT_OK(getB(x, y, z))) continue;
    let by = y;
    while (by > y - 23 && PT_OK(getB(x, by - 1, z))) by--;
    if (getB(x, by - 1, z) !== B.OBSIDIAN) continue;
    let lx = 0;
    while (lx > -23 && PT_OK(getB(x + dx * (lx - 1), by, z + dz * (lx - 1)))) lx--;
    if (getB(x + dx * (lx - 1), by, z + dz * (lx - 1)) !== B.OBSIDIAN) continue;
    let rx = 0;
    while (rx < 23 && PT_OK(getB(x + dx * (rx + 1), by, z + dz * (rx + 1)))) rx++;
    if (getB(x + dx * (rx + 1), by, z + dz * (rx + 1)) !== B.OBSIDIAN) continue;
    const w = rx - lx + 1;
    if (w < 2 || w > 21) continue;
    const x0 = x + dx * lx,
      z0 = z + dz * lx;
    let h = 0;
    while (h < 22 && PT_OK(getB(x0, by + h, z0))) h++;
    if (h < 3 || h > 21) continue;
    let ok = true;
    for (let j = 0; j < h && ok; j++)
      for (let i = 0; i < w; i++)
        if (!PT_OK(getB(x0 + dx * i, by + j, z0 + dz * i))) {
          ok = false;
          break;
        }
    for (let i = 0; i < w && ok; i++)
      if (
        getB(x0 + dx * i, by - 1, z0 + dz * i) !== B.OBSIDIAN ||
        getB(x0 + dx * i, by + h, z0 + dz * i) !== B.OBSIDIAN
      )
        ok = false;
    for (let j = 0; j < h && ok; j++)
      if (
        getB(x0 - dx, by + j, z0 - dz) !== B.OBSIDIAN ||
        getB(x0 + dx * w, by + j, z0 + dz * w) !== B.OBSIDIAN
      )
        ok = false;
    if (ok) return { ax, x: x0, y: by, z: z0, w, h, dx, dz };
  }
  return null;
}
function lightPortal(f) {
  for (let j = 0; j < f.h; j++)
    for (let i = 0; i < f.w; i++) setB(f.x + f.dx * i, f.y + j, f.z + f.dz * i, B.PORTAL);
  smp('ender.portal1', { v: 0.8, rev: 0.4 });
  smp('creeper.fuse', { v: 0.4, rate: 1.6, max: 0.5, jit: 0 });
}
function useLighter(tg) {
  const x = tg.x + tg.nx,
    y = tg.y + tg.ny,
    z = tg.z + tg.nz,
    f = findFrame(x, y, z) || (tg.id === B.OBSIDIAN ? findFrame(x, y + 1, z) : null);
  if (f) {
    lightPortal(f);
    P.swing = 1;
    toast('Portal do Nether aberto!');
  } else {
    smp('creeper.fuse', { v: 0.35, rate: 2, max: 0.18, jit: 0 });
    if (tg.id === B.OBSIDIAN) toast('Moldura inválida: 4×5 de obsidiana (mín.), sem os cantos');
  }
}
function killPortalsNear(x, y, z) {
  const st = [],
    seen = new Set();
  for (const [a, b, c] of [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ])
    st.push([x + a, y + b, z + c]);
  let n = 0;
  while (st.length && n < 600) {
    const [a, b, c] = st.pop(),
      k = bk(a, b, c);
    if (seen.has(k)) continue;
    seen.add(k);
    if (getB(a, b, c) !== B.PORTAL) continue;
    setB(a, b, c, 0);
    n++;
    for (const [p, q, r] of [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ])
      st.push([a + p, b + q, c + r]);
  }
  if (n) smp('creeper.hurt1', { v: 0.4, rate: 0.7, max: 0.4 });
}
/* ---------- trocar de dimensão ---------- */
const FBALLS = [];
function flushWorld() {
  for (const [k, ch] of chunks) {
    if (ch.mod) savedChunks.set(k, ch.d);
    if (ch.mesh) {
      SC.remove(ch.mesh);
      ch.mesh.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
    }
  }
  chunks.clear();
  torches.clear();
  while (MOBS.length) killMob(MOBS[0], false);
  FBALLS.splice(0).forEach((f) => SC.remove(f.g));
  ARROWS.splice(0).forEach((a) => SC.remove(a.g));
}
function switchDim(to, tx, tz) {
  flushWorld();
  G.dim = to;
  ordKey = '';
  const cx = Math.floor(tx) >> 4,
    cz = Math.floor(tz) >> 4;
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) genChunk(cx + dx, cz + dz);
}
function standY(x, z) {
  if (G.dim === 1) {
    for (let y = 58; y > 5; y--) {
      const b = getB(x, y - 1, z);
      if (
        b > 0 &&
        BD[b].solid &&
        !BD[b].liquid &&
        getB(x, y, z) === 0 &&
        getB(x, y + 1, z) === 0 &&
        getB(x, y + 2, z) === 0 &&
        getB(x, y + 3, z) === 0
      )
        return y;
    }
    return -1;
  }
  const ch = chunks.get(ck(x >> 4, z >> 4));
  if (!ch) return -1;
  return Math.max(ch.hm[(x & 15) + (z & 15) * 16] + 1, SEA + 1);
}
function buildPortalAt(tx, ty, tz) {
  const S = (x, y, z, id) => setB(x, y, z, id, true);
  for (let x = tx - 2; x <= tx + 3; x++)
    for (let z = tz - 2; z <= tz + 2; z++) for (let y = ty; y <= ty + 4; y++) S(x, y, z, 0);
  for (let x = tx - 1; x <= tx + 2; x++) for (let z = tz - 1; z <= tz + 1; z++) S(x, ty - 1, z, B.OBSIDIAN);
  for (let i = -1; i <= 2; i++) {
    S(tx + i, ty - 1, tz, B.OBSIDIAN);
    S(tx + i, ty + 3, tz, B.OBSIDIAN);
  }
  for (let j = 0; j < 3; j++) {
    S(tx - 1, ty + j, tz, B.OBSIDIAN);
    S(tx + 2, ty + j, tz, B.OBSIDIAN);
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) S(tx + i, ty + j, tz, B.PORTAL);
}
function scanPortal(tx, tz, ty, r) {
  let best = null,
    bd = 1e9;
  const cx = tx >> 4,
    cz = tz >> 4;
  for (const ch of chunks.values()) {
    if (Math.abs(ch.cx - cx) > r || Math.abs(ch.cz - cz) > r) continue;
    const d = ch.d;
    for (let y = 1; y < WH - 1; y++)
      for (let z = 0; z < CH; z++)
        for (let x = 0; x < CH; x++)
          if (d[x + z * 16 + y * 256] === B.PORTAL) {
            const wx = ch.cx * CH + x,
              wz = ch.cz * CH + z,
              dd = Math.hypot(wx - tx, wz - tz) + Math.abs(y - ty) * 0.2;
            if (dd < bd) {
              bd = dd;
              best = [wx, y, wz];
            }
          }
  }
  return best;
}
function findSpot(tx, tz) {
  let y = standY(tx, tz);
  if (y >= 0) return [tx, y, tz];
  for (let r = 2; r <= 16; r += 2)
    for (let a = 0; a < 8; a++) {
      const x = tx + Math.round(Math.cos(a * 0.785) * r),
        z = tz + Math.round(Math.sin(a * 0.785) * r);
      y = standY(x, z);
      if (y >= 0) return [x, y, z];
    }
  return [tx, 34, tz];
}
function travel() {
  const to = G.dim ? 0 : 1,
    sx = P.x,
    sz = P.z,
    sy = P.y;
  const tx = Math.floor(to ? sx / 8 : sx * 8),
    tz = Math.floor(to ? sz / 8 : sz * 8);
  switchDim(to, tx, tz);
  let at = scanPortal(tx, tz, sy, 2);
  if (at) {
    let y = at[1];
    while (getB(at[0], y - 1, at[2]) === B.PORTAL) y--;
    at = [at[0], y, at[2]];
  } else {
    at = findSpot(tx, tz);
    buildPortalAt(at[0], at[1], at[2]);
  }
  P.x = at[0] + 1;
  P.z = at[2] + 0.5;
  P.y = at[1];
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  P.pcool = true;
  P.pT = 0;
  manageChunks(80);
  manageChunks(80);
  try {
    smp('ender.portal2', { v: 0.85, rev: 0.5 });
  } catch (e) {}
  toast(G.dim ? 'Você entrou no Nether' : 'Você voltou ao Mundo comum');
  saveWorld();
}
let POV = null;
function updPortal(dt) {
  if (!POV) {
    POV = document.createElement('div');
    POV.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(170,80,240,.35),rgba(70,12,130,.9));mix-blend-mode:screen';
    document.body.appendChild(POV);
  }
  const fx = Math.floor(P.x),
    fz = Math.floor(P.z);
  const inP =
    getB(fx, Math.floor(P.y + 0.2), fz) === B.PORTAL || getB(fx, Math.floor(P.y + 1.2), fz) === B.PORTAL;
  if (inP) {
    if (!P.pcool) {
      if (!P.pT) {
        smp('ender.portal1', { v: 0.9, rev: 0.5, jit: 0.05 });
      }
      P.pT = (P.pT || 0) + dt;
      if (P.pT > (G.mode === 'creative' ? 0.2 : 2.4)) {
        P.pT = 0;
        travel();
      }
    }
  } else {
    P.pT = Math.max(0, (P.pT || 0) - dt * 2);
    P.pcool = false;
  }
  const op = Math.min(0.95, ((P.pT || 0) / 2.4) * 1.1);
  POV.style.opacity = op > 0.01 ? op.toFixed(2) : 0;
  if (G.dim === 1) {
    P.amT = (P.amT || 8) - dt;
    if (P.amT <= 0) {
      P.amT = rr(16, 38);
      smp(pick(['ghast.moan1', 'ghast.moan2', 'ghast.moan3', 'ghast.moan4', 'ghast.moan5']), {
        v: 0.32,
        dest: AMBG,
        rev: 0.8,
        jit: 0.3,
        rate: 0.85,
      });
    }
  }
}

const ATLAS_TEX = new THREE.CanvasTexture(ATL);
ATLAS_TEX.magFilter = THREE.NearestFilter;
ATLAS_TEX.minFilter = THREE.NearestFilter;
ATLAS_TEX.generateMipmaps = false;
/* ---- água e lava animadas (redesenha os tiles do atlas ~8x por segundo, sem emendas) ---- */
const ATLG = ATL.getContext('2d');
let atlT = 0;
const TAU16 = (Math.PI * 2) / 16;
function animAtlas(t) {
  if (t - atlT < 0.12) return;
  atlT = t;
  for (const [tile, kind] of [
    [T.water, 0],
    [T.lava, 1],
  ]) {
    const im = ATLG.createImageData(16, 16);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const o = (y * 16 + x) * 4;
        if (kind === 0) {
          const w =
              Math.sin(TAU16 * x * 2 + t * 1.6) * 0.5 +
              Math.sin(TAU16 * y * 2 - t * 1.3 + TAU16 * x) * 0.5 +
              Math.sin(TAU16 * (x + y) + t * 2.1) * 0.3,
            k = w * 14;
          im.data[o] = 40 + k * 0.6;
          im.data[o + 1] = 96 + k;
          im.data[o + 2] = 206 + k * 0.4;
          im.data[o + 3] = 178;
          if (w > 0.95) {
            im.data[o] += 40;
            im.data[o + 1] += 40;
            im.data[o + 2] += 30;
          }
        } else {
          const w =
              Math.sin(TAU16 * x + t * 0.9) +
              Math.sin(TAU16 * y * 2 - t * 0.7 + TAU16 * x) +
              Math.sin(TAU16 * (x * 2 + y) + t * 0.5),
            k = (w + 3) / 6;
          im.data[o] = 220 + k * 35;
          im.data[o + 1] = 60 + k * 150;
          im.data[o + 2] = 8 + k * 40;
          im.data[o + 3] = 255;
        }
      }
    ATLG.putImageData(im, (tile % 8) * 16, Math.floor(tile / 8) * 16);
  }
  portalAnim(t);
  ATLAS_TEX.needsUpdate = true;
}

/* ---- ícones ---- */
const ICON = {};
function tileCanvas(i) {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  c.getContext('2d').drawImage(ATL, (i % 8) * 16, Math.floor(i / 8) * 16, 16, 16, 0, 0, 16, 16);
  return c;
}
function icon(id) {
  if (ICON[id]) return ICON[id];
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (BD[id]) {
    const bd = BD[id];
    if (bd.cross || (id === B.CACTUS && 0)) {
      g.drawImage(tileCanvas(bd.t[2]), 2, 2, 28, 28);
    } else {
      const dr = (tile, m, shade) => {
        g.save();
        g.setTransform(...m);
        g.drawImage(tileCanvas(tile), 0, 0);
        if (shade) {
          g.fillStyle = 'rgba(0,0,0,' + shade + ')';
          g.fillRect(0, 0, 16, 16);
        }
        g.restore();
      };
      dr(bd.t[0], [1, 0.5, -1, 0.5, 16, 0], 0);
      dr(bd.alt || bd.front ? bd.front || bd.t[2] : bd.t[2], [1, 0.5, 0, 1, 0, 8], 0.22);
      dr(bd.t[2], [1, -0.5, 0, 1, 16, 16], 0.4);
    }
  } else if (isTool(id)) {
    const d = IT[id],
      k = d.tool;
    g.fillStyle = '#6a4a20';
    for (let i = 0; i < 16; i++) {
      g.fillRect(4 + i * 1.1, 26 - i * 1.1, 3, 3);
    }
    g.fillStyle = d.mcol;
    if (k === 'pick') {
      g.fillRect(8, 6, 16, 4);
      g.fillRect(6, 8, 4, 6);
      g.fillRect(22, 8, 4, 6);
    } else if (k === 'axe') {
      g.fillRect(10, 4, 12, 5);
      g.fillRect(8, 6, 6, 12);
    } else if (k === 'shovel') {
      g.fillRect(18, 4, 8, 8);
    } else {
      g.fillRect(8, 20, 10, 3);
      for (let i = 0; i < 14; i++) g.fillRect(14 + i * 0.9, 16 - i * 1.1, 3, 3);
    }
  } else {
    const col =
      {
        100: '#8a6a30',
        101: '#222',
        102: '#e6e6e6',
        103: '#f2d23a',
        104: '#4ae0d0',
        105: '#c9a48a',
        106: '#d8c64a',
        107: '#333',
        108: '#b04040',
        109: '#8a4a22',
        110: '#e8a0a0',
        111: '#c07a52',
        112: '#c06a6a',
        113: '#9a5a3a',
        114: '#e8b8a0',
        115: '#c98a50',
        140: '#d02a2a',
        150: '#b4b4c0',
      }[id] || '#999';
    g.fillStyle = col;
    if (id === 100) {
      for (let i = 0; i < 16; i++) g.fillRect(6 + i * 1.1, 24 - i * 1.2, 3, 3);
    } else if ((id >= 108 && id <= 115) || id === 140) {
      g.beginPath();
      g.arc(16, 17, 10, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(10, 10, 6, 4);
    } else {
      g.beginPath();
      g.moveTo(16, 4);
      g.lineTo(28, 16);
      g.lineTo(16, 28);
      g.lineTo(4, 16);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(12, 10, 6, 5);
    }
  }
  return (ICON[id] = c.toDataURL());
}
/* ---- mundo ---- */
const chunks = new Map(),
  metaB = new Map(),
  ents = new Map(),
  torches = new Map();
const ck = (cx, cz) => (G.dim ? 'n:' : '') + cx + ',' + cz,
  bk = (x, y, z) => (G.dim ? 'n' : '') + x + ',' + y + ',' + z;
let savedChunks = new Map();
function biomeAt(x, z) {
  const cont = fbm(x * 0.004, z * 0.004, 4),
    temp = fbm(x * 0.003 + 500, z * 0.003 + 500, 3),
    hum = fbm(x * 0.003 - 700, z * 0.003 + 700, 3),
    mt = Math.max(0, fbm(x * 0.006 - 50, z * 0.006 + 50, 4) - 0.5) * 2;
  return { cont, temp, hum, mt };
}
