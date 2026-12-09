'use strict';
/* ================= MINE LUIZ 20: blocos e vegetação mais realistas • qualidade "Mínimo" para celular fraco ================= */
/* ---------- 1) TEXTURAS NOVAS (mesmo tamanho 16×16 do Minecraft, mas com muito mais detalhe e cor natural) ---------- */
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
    const avg = (i) => AVG[i] || [128, 128, 128];
    const C = (v) => [
      Math.max(0, Math.min(255, v[0] | 0)),
      Math.max(0, Math.min(255, v[1] | 0)),
      Math.max(0, Math.min(255, v[2] | 0)),
      v.length > 3 ? v[3] : 255,
    ];
    const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const sm = (i, x, y, s, k) => {
      const x0 = Math.floor(x / s),
        y0 = Math.floor(y / s),
        fx = x / s - x0,
        fy = y / s - y0;
      const q = (a, b) => h(i, ((a % (16 / s)) + 16 / s) % (16 / s), ((b % (16 / s)) + 16 / s) % (16 / s), k);
      const A = q(x0, y0),
        B2 = q(x0 + 1, y0),
        Cc = q(x0, y0 + 1),
        D = q(x0 + 1, y0 + 1),
        u = fx * fx * (3 - 2 * fx),
        v = fy * fy * (3 - 2 * fy);
      return A + (B2 - A) * u + (Cc - A) * v + (A - B2 - Cc + D) * u * v;
    };
    const put = (i, fn) => {
      if (i == null) return;
      const im = g.createImageData(16, 16);
      let sr = 0,
        sg = 0,
        sb = 0,
        n = 0;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const c = C(fn(x, y));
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
    /* grama: tufos de vários verdes, folhinhas claras com sombra embaixo, trevinho */
    const grassTop = (i, base) => (x, y) => {
      const n = h(i, x, y, 1),
        m = sm(i, x, y, 4, 2),
        b = h(i, x, y + 1, 1);
      let c = mul(base, 0.8 + m * 0.32 + (n - 0.5) * 0.14);
      if (n > 0.86) c = mix(c, [base[0] * 1.35, base[1] * 1.32, base[2] * 1.1], 0.7);
      if (b > 0.86) c = mul(c, 0.78);
      if (h(i, x >> 1, y >> 1, 5) > 0.95) c = mix(c, [base[0] * 0.8, base[1] * 1.15, base[2] * 0.7], 0.5);
      return c;
    };
    const G0 = avg(T.grass_top);
    put(T.grass_top, grassTop(T.grass_top, G0));
    /* terra: grãos, pedrinhas e raízes */
    const D0 = avg(T.dirt),
      dirt = (i, base) => (x, y) => {
        const n = h(i, x, y, 1),
          m = sm(i, x, y, 4, 3);
        let c = mul(base, 0.82 + m * 0.3 + (n - 0.5) * 0.12);
        if (n > 0.93) c = mix(c, [150, 140, 130], 0.6);
        if (n < 0.05) c = mul(c, 0.7);
        if (h(i, x, y, 9) > 0.97 && y > 3) c = [110, 82, 52];
        return c;
      };
    put(T.dirt, dirt(T.dirt, D0));
    /* lado da grama: franja irregular caindo sobre a terra */
    put(T.grass_side, (x, y) => {
      const edge = 2 + Math.floor(h(T.grass_side, x, 0, 3) * 3) + (h(T.grass_side, x, 0, 4) > 0.75 ? 2 : 0);
      if (y < edge) return grassTop(T.grass_side, G0)(x, y);
      if (y === edge && h(T.grass_side, x, y, 5) > 0.5) return mul(G0, 0.62);
      return dirt(T.grass_side, D0)(x, y);
    });
    /* pedra: manchas minerais e rachaduras finas */
    const S0 = avg(T.stone);
    put(T.stone, (x, y) => {
      const n = h(T.stone, x, y, 1),
        m = sm(T.stone, x, y, 8, 2),
        m2 = sm(T.stone, x, y, 4, 6);
      let c = mul(S0, 0.84 + m * 0.18 + m2 * 0.12 + (n - 0.5) * 0.08);
      const cr = Math.abs(sm(T.stone, x + y * 0.6, y, 4, 7) - 0.5) < 0.035;
      if (cr) c = mul(c, 0.72);
      if (n > 0.97) c = mul(c, 1.18);
      return c;
    });
    /* pedregulho: pedras arredondadas com argamassa escura */
    const CB = avg(T.cobble),
      PTS = [];
    for (let k = 0; k < 9; k++)
      PTS.push([
        (k % 3) * 5.33 + 1 + h(T.cobble, k, 0, 8) * 3.4,
        Math.floor(k / 3) * 5.33 + 1 + h(T.cobble, k, 1, 8) * 3.4,
        h(T.cobble, k, 2, 8),
      ]);
    put(T.cobble, (x, y) => {
      let d1 = 99,
        d2 = 99,
        id = 0;
      for (let k = 0; k < 9; k++)
        for (let ox = -16; ox <= 16; ox += 16)
          for (let oy = -16; oy <= 16; oy += 16) {
            const q = Math.hypot(x + 0.5 - PTS[k][0] - ox, y + 0.5 - PTS[k][1] - oy);
            if (q < d1) {
              d2 = d1;
              d1 = q;
              id = k;
            } else if (q < d2) d2 = q;
          }
      const e = d2 - d1,
        st = PTS[id][2];
      if (e < 1.05) return mul(CB, 0.48 + h(T.cobble, x, y, 3) * 0.1);
      let c = mul(CB, 0.76 + st * 0.4 + (h(T.cobble, x, y, 4) - 0.5) * 0.1);
      if (e < 1.9) c = mul(c, 0.86);
      if (d1 < 1.6) c = mul(c, 1.12);
      return c;
    });
    /* areia: ondulações do vento e grãos */
    const SA = avg(T.sand);
    put(T.sand, (x, y) => {
      const n = h(T.sand, x, y, 1),
        w = Math.sin((x * 0.9 + y * 0.35) * 1.1 + sm(T.sand, x, y, 8, 2) * 4);
      let c = mul(SA, 0.92 + w * 0.05 + (n - 0.5) * 0.1);
      if (n > 0.95) c = mul(c, 1.12);
      if (n < 0.04) c = mul(c, 0.82);
      return c;
    });
    /* cascalho */
    const GR = avg(T.gravel);
    put(T.gravel, (x, y) => {
      const s = h(T.gravel, x >> 1, y >> 1, 2),
        n = h(T.gravel, x, y, 1);
      let c = mul(GR, 0.7 + s * 0.5);
      if (x & 1 && y & 1) c = mul(c, 0.82);
      if (s > 0.85) c = mix(c, [150, 120, 100], 0.35);
      return mul(c, 0.95 + (n - 0.5) * 0.1);
    });
    /* tronco: casca com sulcos verticais e nós */
    const barkF = (i, base) => (x, y) => {
      const rid = sm(i, x * 3, y * 0.4, 4, 2),
        n = h(i, x, y, 1);
      let c = mul(base, 0.72 + rid * 0.42 + (n - 0.5) * 0.1);
      if (Math.abs(Math.sin(x * 1.7 + sm(i, x, y, 8, 3) * 3)) < 0.18) c = mul(c, 0.68);
      if (h(i, x >> 1, y >> 2, 5) > 0.94) c = mul(c, 0.6);
      return c;
    };
    put(T.log_side, barkF(T.log_side, avg(T.log_side)));
    if (T.slog_side != null) put(T.slog_side, barkF(T.slog_side, avg(T.slog_side)));
    if (T.jlog_side != null) put(T.jlog_side, barkF(T.jlog_side, avg(T.jlog_side)));
    /* topo do tronco: anéis */
    const LT = avg(T.log_top);
    put(T.log_top, (x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d > 7) return mul(avg(T.log_side), 0.85);
      const r = Math.sin(d * 2.3 + sm(T.log_top, x, y, 4, 2) * 2);
      return mul(LT, 0.86 + r * 0.1 + (h(T.log_top, x, y, 1) - 0.5) * 0.06);
    });
    /* tábuas: veios, emendas e pregos */
    const PL = avg(T.planks);
    put(T.planks, (x, y) => {
      const row = Math.floor(y / 4),
        ly = y % 4,
        off = (row * 5) % 16,
        seam = (x + off) % 16 === 0;
      let c = mul(
        PL,
        0.88 +
          Math.sin((x + row * 7) * 0.7 + sm(T.planks, x, y, 4, row) * 5) * 0.06 +
          (h(T.planks, x, y, 1) - 0.5) * 0.07,
      );
      if (ly === 3) c = mul(PL, 0.62);
      if (ly === 0) c = mul(c, 1.08);
      if (seam) c = mul(PL, 0.6);
      if ((x + off) % 16 === 2 && ly === 1) c = [70, 60, 50];
      return c;
    });
    /* folhas: cachos com luz em cima, sombra embaixo e buracos de verdade */
    const leaves = (i, base) => (x, y) => {
      const cl = sm(i, x, y, 4, 2),
        n = h(i, x, y, 1);
      if (n < 0.13 || (cl < 0.28 && n < 0.4)) return [0, 0, 0, 0];
      const top = h(i, x, y - 1, 1) < 0.2;
      let c = mul(base, 0.72 + cl * 0.45 + (n - 0.5) * 0.16);
      if (top) c = mul(c, 1.18);
      if (h(i, x, y + 1, 1) < 0.2) c = mul(c, 0.74);
      if (n > 0.95) c = mix(c, [base[0] * 1.4, base[1] * 1.35, base[2] * 1.1], 0.6);
      return [...c, 255];
    };
    for (const k of ['leaves', 'sleaves', 'leaves_ac', 'leaves_j', 'leaves_b'])
      if (T[k] != null) put(T[k], leaves(T[k], avg(T[k])));
    /* capim/mato: lâminas finas com ponta clara */
    if (T.tallgrass != null) {
      const TG = avg(T.tallgrass);
      put(T.tallgrass, (x, y) => {
        for (let b = 0; b < 6; b++) {
          const bx = 1 + b * 2.5 + h(T.tallgrass, b, 0, 2) * 1.5,
            ht = 6 + h(T.tallgrass, b, 0, 3) * 9,
            lean = (h(T.tallgrass, b, 0, 4) - 0.5) * 0.6,
            px = bx + lean * (15 - y);
          if (15 - y < ht && Math.abs(x - px) < 0.75) {
            const t = (15 - y) / ht;
            return [...mul(TG, 0.62 + t * 0.6 + (h(T.tallgrass, x, y, 1) - 0.5) * 0.12), 255];
          }
        }
        return [0, 0, 0, 0];
      });
    }
    if (T.drygrass != null) {
      const DG = avg(T.drygrass);
      put(T.drygrass, (x, y) => {
        for (let b = 0; b < 5; b++) {
          const bx = 1.5 + b * 3 + h(T.drygrass, b, 1, 2) * 1.5,
            ht = 5 + h(T.drygrass, b, 1, 3) * 8,
            lean = (h(T.drygrass, b, 1, 4) - 0.5) * 0.9,
            px = bx + lean * (15 - y);
          if (15 - y < ht && Math.abs(x - px) < 0.7) {
            const t = (15 - y) / ht;
            return [...mul(DG, 0.7 + t * 0.45), 255];
          }
        }
        return [0, 0, 0, 0];
      });
    }
    if (typeof ATLAS_TEX !== 'undefined' && ATLAS_TEX) ATLAS_TEX.needsUpdate = true;
    try {
      ATL0 = null;
    } catch (e) {}
    for (const k in ICON) if (BD[k]) delete ICON[k];
  } catch (e) {
    console.warn('texturas13', e);
  }
})();

/* ---------- 2) MAIS VEGETAÇÃO NATURAL (capim, samambaia e flores no chão) — só em qualidade média pra cima ---------- */
const _gen13v = genChunk;
genChunk = function (cx, cz) {
  const fresh = !savedChunks.has(ck(cx, cz)) && G.dim === 0;
  const ch = _gen13v(cx, cz);
  if (fresh && ch && ch.d && !G.zm && CFG.q !== 'min' && CFG.q !== 'low' && !ch.v13) {
    ch.v13 = 1;
    MXsafe(() => {
      const d = ch.d,
        ox = cx * 16,
        oz = cz * 16;
      if (cityK(ox + 8, oz + 8) > 0.2) return;
      let add = 0;
      for (let z = 0; z < 16; z++)
        for (let x = 0; x < 16; x++) {
          const t = ch.hm[x + z * 16];
          if (t < 1 || t >= WH - 2) continue;
          const top = d[x + z * 16 + t * 256];
          if (top !== B.GRASS) continue;
          if (d[x + z * 16 + (t + 1) * 256]) continue;
          const wx = ox + x,
            wz = oz + z,
            r = ih(wx, t + 31, wz),
            bi = biomeAt(wx, wz),
            forest = bi.hum > 0.5,
            dry = bi.temp > 0.6 && bi.hum < 0.46;
          const dens = (forest ? 0.2 : 0.13) * (dry ? 0.4 : 1);
          if (r < dens) {
            d[x + z * 16 + (t + 1) * 256] = forest && r < dens * 0.3 && B.FERN ? B.FERN : B.TALLGRASS;
            add++;
          } else if (r < dens + 0.012 && !dry) {
            d[x + z * 16 + (t + 1) * 256] = [
              B.FLOWER_R,
              B.FLOWER_Y,
              B.FLOWER_W || B.FLOWER_R,
              B.FLOWER_B || B.FLOWER_Y,
            ][Math.floor(ih(wx, 7, wz) * 4)];
            add++;
          }
        }
      if (add) ch.dirty = true;
    }, 'mato');
  }
  return ch;
};

/* ---------- 3) QUALIDADE "MÍNIMO": tudo leve para celular fraco, sem perder nada do conteúdo ---------- */
if (typeof GFX_ORDER !== 'undefined' && !GFX_ORDER.includes('min')) GFX_ORDER.push('min');
const _sq13 = FX.setQuality;
FX.setQuality = function (q, force) {
  const r = _sq13.apply(this, arguments);
  MXsafe(() => {
    const min = q === 'min' || (q === 'auto' && FX.res === 'min');
    CFG.gfx13 = min ? 'min' : '';
    if (min) {
      if (R) {
        const dpr = Math.min(1, window.devicePixelRatio || 1) * 0.72;
        R.setPixelRatio(dpr);
        if (typeof resize === 'function') resize();
      }
      if (CFG.rd > 4) {
        CFG.rd = 4;
        try {
          saveCfg();
        } catch (e) {}
      }
      if (typeof cloudG !== 'undefined' && cloudG) cloudG.visible = false;
    } else if (FX.__wasMin) {
      if (typeof resScale === 'function') resScale(CFG.res || 'auto');
    }
    FX.__wasMin = min;
  }, 'qualidade');
  return r;
};
if (FXP && FXP.emit) {
  const _em13 = FXP.emit;
  let skip = 0;
  FXP.emit = function (sys, o) {
    if (CFG.gfx13 === 'min') {
      skip++;
      if (skip % 2 === 0 && !(o && o.wat)) return;
    }
    return _em13.apply(this, arguments);
  };
}
if (typeof lensTick === 'function') {
  const _lt13 = lensTick;
  lensTick = function (dt) {
    if (CFG.gfx13 === 'min') {
      if (LENS.g && LENS.d.length) {
        LENS.d.length = 0;
        LENS.g.clearRect(0, 0, LENS.w, LENS.h);
      }
      return;
    }
    return _lt13.apply(this, arguments);
  };
}
/* nuvens ficam desligadas no mínimo */
const _mt13v = monTick;
monTick = function (dt) {
  _mt13v(dt);
  if (CFG.gfx13 === 'min' && typeof cloudG !== 'undefined' && cloudG && cloudG.visible)
    cloudG.visible = false ;
};
setTimeout(
  () =>
    MXsafe(() => {
      const sq = $('sQ');
      if (sq && !sq.querySelector('option[value="min"]')) {
        const o = document.createElement('option');
        o.value = 'min';
        o.textContent = 'Ultra Baixo (celular fraco)';
        sq.appendChild(o);
        if (CFG.q === 'min') sq.value = 'min';
      }
    }, 'opção mínimo'),
  30,
);
