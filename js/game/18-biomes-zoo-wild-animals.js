'use strict';
/* ================= MINE LUIZ 14: biomas (savana, selva), árvores realistas, zoológico, Ilha da Caveira ================= */
var SK = { x: 3200, z: -2800, R: 230 };
const sst = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function skullD(x, z) {
  return Math.hypot(x - SK.x, z - SK.z);
}
function onSkull(x, z) {
  return skullD(x, z) < SK.R + 30;
}
/* relevo da ilha: anel de mar fundo em volta, praia, planalto de selva e montanha no meio */
function skullH(x, z, h) {
  const d = skullD(x, z);
  if (d > SK.R + 200) return h;
  if (d > SK.R + 30) {
    const k = sst(SK.R + 60, SK.R + 200, d);
    return h * k + (SEA - 14) * (1 - k);
  }
  const e = Math.max(0, 1 - d / SK.R),
    n = fbm(x * 0.02 + 70, z * 0.02 - 70, 4),
    r = fbm(x * 0.045 + 5, z * 0.045 - 9, 3);
  let H = SEA - 5 + sst(0, 0.12, e) * 8 + n * 9 * e + Math.pow(e, 2.4) * 20 + Math.max(0, r - 0.56) * 26 * e;
  if (d > SK.R) H = SEA - 5 - ((d - SK.R) / 30) * 9;
  return Math.min(H, WH - 13);
}
/* classificação do terreno (usada na geração, nos sons e nos animais) */
function wbio(wx, wz, bi, h) {
  bi = bi || biomeAt(wx, wz);
  if (h == null) h = heightAt(wx, wz, bi);
  const home = homeIn(wx, wz),
    ocean = !home && h < SEA - 1,
    beach = !home && !ocean && h <= SEA + 1,
    mount = !home && h > SEA + 24,
    sk = skullD(wx, wz) < SK.R + 10;
  const desert = !home && !sk && bi.temp > 0.64 && bi.hum < 0.44 && !mount,
    cold = !home && !sk && bi.temp < 0.37 && !ocean;
  const sav = !home && !sk && !desert && !cold && !mount && bi.temp > 0.53 && bi.hum < 0.5;
  const jungle = sk || (!home && !cold && !mount && bi.temp > 0.55 && bi.hum > 0.6);
  return {
    h,
    ocean,
    beach,
    mount,
    desert,
    cold,
    forest: !home && bi.hum > 0.55,
    sav,
    jungle,
    sk,
    home,
    temp: bi.temp,
  };
}
/* caveira de pedra gigante no meio da ilha (dá para entrar pelos olhos e pela boca) */
const SKC = { x: SK.x, z: SK.z + 70 };
function skullCol(d, x, z, wx, wz, h) {
  const u = wx - SKC.x,
    w = wz - SKC.z;
  if (Math.abs(u) > 13 || Math.abs(w) > 13) return;
  const base = SKC.y || (SKC.y = Math.round(skullH(SKC.x, SKC.z, SEA + 6))),
    S = (y, id) => {
      if (y > 0 && y < WH - 1) d[x + z * 16 + y * 256] = id;
    };
  for (let v = -2; v <= 24; v++) {
    const y = base + v;
    if (y >= WH - 1) break;
    const cr = (u * u) / 121 + ((v - 13) * (v - 13)) / 100 + (w * w) / 100,
      jaw =
        v >= 0 &&
        v <= 7 &&
        Math.abs(u) <= 8 - (v < 2 ? 1 : 0) &&
        w >= -3 &&
        w <= 9 &&
        (u * u) / 72 + ((w - 3) * (w - 3)) / 50 <= 1;
    let solid = cr <= 1 || jaw || (v < 0 && cr < 1.6);
    if (!solid) continue;
    const inner = (u * u) / 72 + ((v - 13) * (v - 13)) / 58 + (w * w) / 62 <= 1 && v > 4;
    const eye = Math.hypot(Math.abs(u) - 4.6, v - 12, w - 8) < 3.4;
    const nose = v >= 6 && v <= 10 && Math.abs(u) <= (10 - v) * 0.45 + 0.5 && w >= 6;
    const mouth =
      v >= 4 && v <= 6 && Math.abs(u) <= 6 && w >= 6 && ((v !== 4 && v !== 6) || Math.abs(u) % 2 === 1);
    if (inner || eye || nose || mouth) {
      if (y > h) S(y, 0);
      continue;
    }
    S(y, B.SKULLSTONE);
  }
}
/* ---------- vegetação ---------- */
function vegGen(d, ox, oz, col, setB) {
  const M = 7;
  for (let wz = oz - M; wz < oz + CH + M; wz++)
    for (let wx = ox - M; wx < ox + CH + M; wx++) {
      if (Math.max(Math.abs(wx - HM.x), Math.abs(wz - HM.z)) <= HM.R + 8) continue;
      const inside = wx >= ox && wx < ox + CH && wz >= oz && wz < oz + CH;
      let c;
      if (inside) c = col[wx - ox + (wz - oz) * 16];
      else c = wbio(wx, wz);
      if ((c.mount && c.h > 40) || (c.h === CITY_H && cityK(wx, wz) > 0.2) || farmOf(wx, wz)) continue;
      const r = ih(wx, 7, wz),
        h = c.h;
      if (c.ocean) continue;
      if (c.beach) {
        if (c.temp > 0.45 && r < 0.014) treePalm(wx, h, wz, setB);
        continue;
      }
      if (c.desert) {
        if (r < 0.006 && inside) {
          const hh = 1 + Math.floor(ih(wx, 9, wz) * 3);
          for (let k = 1; k <= hh; k++) setB(wx, h + k, wz, B.CACTUS);
        } else if (inside && r > 0.97) setB(wx, h + 1, wz, B.DRYGRASS, true);
        continue;
      }
      if (c.sav) {
        if (r < 0.0055) treeAcacia(wx, h, wz, setB);
        else if (inside && r > 0.5) {
          const q = ih(wx, 11, wz);
          if (q < 0.2) setB(wx, h + 1, wz, B.DRYGRASS, true);
          else if (q < 0.23) setB(wx, h + 1, wz, B.BUSH, true);
          else if (q > 0.99) setB(wx, h + 1, wz, B.FLOWER_Y, true);
        }
        continue;
      }
      if (c.jungle) {
        if (r < (c.sk ? 0.009 : 0.007)) treeJungle(wx, h, wz, setB, true);
        else if (r < 0.05) treeJungle(wx, h, wz, setB, false);
        else if (inside && r > 0.4) {
          const q = ih(wx, 11, wz);
          if (q < 0.22) setB(wx, h + 1, wz, B.FERN, true);
          else if (q < 0.34) setB(wx, h + 1, wz, B.BUSH, true);
          else if (q < 0.5) setB(wx, h + 1, wz, B.TALLGRASS, true);
          else if (q > 0.985) setB(wx, h + 1, wz, B.FLOWER_R, true);
        }
        continue;
      }
      const spruce = c.cold || c.mount,
        p = spruce ? 0.028 : c.forest ? 0.045 : 0.0045;
      if (r < p) {
        if (spruce) treeSpruce(wx, h, wz, setB);
        else if (c.forest && ih(wx, 15, wz) < 0.3) treeBirch(wx, h, wz, setB);
        else treeOak(wx, h, wz, setB);
      } else if (inside && !c.cold && r > 0.5 && !c.mount) {
        const q = ih(wx, 11, wz);
        if (q < (c.forest ? 0.1 : 0.14)) setB(wx, h + 1, wz, B.TALLGRASS, true);
        else if (c.forest && q < 0.16) setB(wx, h + 1, wz, B.FERN, true);
        else if (q > 0.985) setB(wx, h + 1, wz, q > 0.993 ? B.FLOWER_Y : B.FLOWER_R, true);
      }
    }
}
function blob(setB, cx, cy, cz, R, ry, lf, seed) {
  const ir = Math.ceil(R),
    iy = Math.ceil(ry);
  for (let dy = -iy; dy <= iy; dy++)
    for (let dz = -ir; dz <= ir; dz++)
      for (let dx = -ir; dx <= ir; dx++) {
        const q = (dx * dx + dz * dz) / (R * R) + (dy * dy) / (ry * ry);
        if (q > 1 + (ih(cx + dx, cy + dy + seed, cz + dz) - 0.5) * 0.6) continue;
        setB(cx + dx, cy + dy, cz + dz, lf, true);
      }
}
function treeOak(wx, h, wz, setB) {
  const th = 4 + Math.floor(ih(wx, 8, wz) * 3),
    big = ih(wx, 12, wz) < 0.38;
  for (let k = 1; k <= th; k++) setB(wx, h + k, wz, B.LOG);
  if (!big) {
    blob(setB, wx, h + th, wz, 2.3 + ih(wx, 14, wz) * 0.7, 2, B.LEAVES, 40);
    return;
  }
  setB(wx, h + th + 1, wz, B.LOG);
  blob(setB, wx, h + th + 2, wz, 3, 2.2, B.LEAVES, 40);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ];
  for (let i = 0; i < 3; i++) {
    const dd = dirs[Math.floor(ih(wx + i, 13, wz) * 8)],
      L = 2 + Math.floor(ih(wx, 17 + i, wz) * 2),
      y0 = h + th - 1 - i;
    for (let k = 1; k <= L; k++) setB(wx + dd[0] * k, y0 + Math.floor(k / 2), wz + dd[1] * k, B.LOG);
    blob(setB, wx + dd[0] * L, y0 + Math.floor(L / 2) + 1, wz + dd[1] * L, 2.2, 1.6, B.LEAVES, 50 + i);
  }
}
function treeBirch(wx, h, wz, setB) {
  const th = 6 + Math.floor(ih(wx, 8, wz) * 3);
  for (let k = 1; k <= th; k++) setB(wx, h + k, wz, B.BLOG);
  blob(setB, wx, h + th - 1, wz, 1.9, 2.8, B.LEAVES_B, 60);
  setB(wx, h + th + 2, wz, B.LEAVES_B, true);
}
function treeSpruce(wx, h, wz, setB) {
  const th = 8 + Math.floor(ih(wx, 8, wz) * 5);
  for (let k = 1; k <= th; k++) setB(wx, h + k, wz, B.SLOG);
  for (let k = 3; k <= th + 1; k++) {
    const f = (th + 1 - k) / (th - 2),
      rad = Math.max(0, Math.round(f * 3.2 - (k % 2 ? 0.6 : 0)));
    for (let dz = -rad; dz <= rad; dz++)
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dz * dz > rad * rad + 0.5 || (dx === 0 && dz === 0 && k <= th)) continue;
        setB(wx + dx, h + k, wz + dz, B.SLEAVES, true);
      }
  }
  setB(wx, h + th + 1, wz, B.SLEAVES, true);
  setB(wx, h + th + 2, wz, B.SLEAVES, true);
}
function treeAcacia(wx, h, wz, setB) {
  const th = 3 + Math.floor(ih(wx, 8, wz) * 2),
    dd = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ][Math.floor(ih(wx, 9, wz) * 4)];
  for (let k = 1; k <= th; k++) setB(wx, h + k, wz, B.LOG);
  let x = wx,
    z = wz,
    y = h + th;
  for (let k = 0; k < 3; k++) {
    x += dd[0];
    z += dd[1];
    y++;
    setB(x, y, z, B.LOG);
  }
  for (let dz = -4; dz <= 4; dz++)
    for (let dx = -4; dx <= 4; dx++) {
      const q = dx * dx + dz * dz;
      if (q <= 14 + ih(x + dx, 3, z + dz) * 4) setB(x + dx, y + 1, z + dz, B.LEAVES_AC, true);
      if (q <= 5) setB(x + dx, y + 2, z + dz, B.LEAVES_AC, true);
    }
  const x2 = wx - dd[0],
    z2 = wz - dd[1];
  setB(x2, h + th, z2, B.LOG);
  setB(x2 - dd[0], h + th + 1, z2 - dd[1], B.LOG);
  for (let dz = -2; dz <= 2; dz++)
    for (let dx = -2; dx <= 2; dx++)
      if (dx * dx + dz * dz <= 5) setB(x2 - dd[0] + dx, h + th + 2, z2 - dd[1] + dz, B.LEAVES_AC, true);
}
function treePalm(wx, h, wz, setB) {
  const th = 6 + Math.floor(ih(wx, 8, wz) * 3),
    dd = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ][Math.floor(ih(wx, 9, wz) * 4)];
  let x = wx,
    z = wz;
  for (let k = 1; k <= th; k++) {
    if (k > 2 && k % 3 === 0) {
      x += dd[0];
      z += dd[1];
    }
    setB(x, h + k, z, B.PALM_LOG);
  }
  const y = h + th + 1;
  setB(x, y, z, B.LEAVES_P);
  for (const [ax, az] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ]) {
    for (let k = 1; k <= 3; k++) setB(x + ax * k, y - (k === 3 ? 1 : 0), z + az * k, B.LEAVES_P, true);
  }
}
function treeJungle(wx, h, wz, setB, giant) {
  const th = giant ? 13 + Math.floor(ih(wx, 8, wz) * 6) : 5 + Math.floor(ih(wx, 8, wz) * 3);
  for (let k = 1; k <= th; k++) setB(wx, h + k, wz, B.JLOG);
  if (giant) {
    for (const [ax, az] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const rh = 1 + Math.floor(ih(wx + ax, 5, wz + az) * 3);
      for (let k = 1; k <= rh; k++) setB(wx + ax, h + k, wz + az, B.JLOG);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + ih(wx, 6, wz) * 1.5,
        bx = Math.round(Math.cos(a) * 3),
        bz = Math.round(Math.sin(a) * 3),
        y0 = h + th - 3 - i;
      setB(wx + Math.sign(bx), y0, wz + Math.sign(bz), B.JLOG);
      setB(wx + bx, y0 + 1, wz + bz, B.JLOG);
      blob(setB, wx + bx, y0 + 2, wz + bz, 2.6, 1.5, B.LEAVES_J, 80 + i);
    }
    blob(setB, wx, h + th + 1, wz, 4.6, 2.2, B.LEAVES_J, 90);
  } else blob(setB, wx, h + th, wz, 2.4, 1.9, B.LEAVES_J, 90);
  /* cipós pendurados */
  const R = giant ? 5 : 3;
  for (let i = 0; i < (giant ? 10 : 4); i++) {
    const a = ih(wx, 30 + i, wz) * 6.283,
      rr2 = R * (0.6 + ih(wx, 40 + i, wz) * 0.4),
      vx = Math.round(wx + Math.cos(a) * rr2),
      vz = Math.round(wz + Math.sin(a) * rr2),
      L = 2 + Math.floor(ih(wx, 50 + i, wz) * 5),
      top = h + th - (giant ? 1 : 0);
    for (let k = 0; k < L; k++) setB(vx, top - k, vz, B.VINE, true);
  }
}
/* ---------- zoológico na cidade ---------- */
function zooCol(d, x, z, wx, wz, h, gx, gz, S) {
  S(h, B.GRASS);
  const path = gx === 14 || gx === 15 || gz === 14 || gz === 15;
  if (path) {
    S(h, B.SIDEWALK);
    if ((gx === 14 || gx === 15) && (gz === 14 || gz === 15)) return true;
    return true;
  }
  const fence =
    gx === 8 || gx === 13 || gx === 16 || gx === 21 || gz === 8 || gz === 13 || gz === 16 || gz === 21;
  const q = (gx < 14 ? 0 : 1) + (gz < 14 ? 0 : 2);
  if (fence) {
    S(h, B.CONCRETE);
    S(h + 1, B.ZOOFENCE);
    S(h + 2, B.ZOOFENCE);
    if ((gx === 8 || gx === 21) && (gz === 8 || gz === 21)) S(h + 3, B.GLOWSTONE);
    return true;
  }
  const ix = gx < 14 ? gx - 9 : gx - 17,
    iz = gz < 14 ? gz - 9 : gz - 17;
  if (q === 0) {
    S(h, B.GRASS_DRY);
    if (ix === 1 && iz === 2) {
      S(h + 1, B.STONE);
      S(h + 2, B.STONE);
    }
    if (ix === 2 && iz === 2) S(h + 1, B.STONE);
  } else if (q === 1) {
    S(h, B.GRASS_DRY);
    if (ix === 2 && iz === 1) {
      for (let k = 1; k <= 3; k++) S(h + k, B.LOG);
      S(h + 4, B.LEAVES_AC);
    } else if ((ix + iz) % 3 === 0) S(h + 1, B.DRYGRASS);
  } else if (q === 2) {
    const pond = ix >= 1 && ix <= 2 && iz >= 1 && iz <= 2;
    if (pond) {
      S(h, B.WATER);
      S(h - 1, B.WATER);
      S(h - 2, B.MUD);
    } else S(h, B.MUD);
  } else {
    S(h, B.GRASS);
    if (ix === 1 && iz === 1) {
      for (let k = 1; k <= 3; k++) S(h + k, B.JLOG);
      S(h + 4, B.LEAVES_J);
    } else if ((ix * 3 + iz) % 4 === 0) S(h + 1, B.FERN);
    else if ((ix + iz) % 5 === 2) S(h + 1, B.BUSH);
  }
  return true;
}

/* ================= ANIMAIS SELVAGENS, AQUÁTICOS E DINOSSAUROS (modelos arredondados com texturas pintadas) ================= */
const WTX = {};
function wtx(key, w, h, fn) {
  if (WTX[key]) return WTX[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  fn(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  WTX[key] = t;
  return t;
}
const WR = (a, b) => a + Math.random() * (b - a);
function fur(x, w, h, base, dark, light, n) {
  x.fillStyle = base;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < (n || 1400); i++) {
    const px = Math.random() * w,
      py = Math.random() * h,
      l = 2 + Math.random() * 5;
    x.strokeStyle = Math.random() < 0.5 ? dark : light;
    x.globalAlpha = 0.18 + Math.random() * 0.25;
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + (Math.random() - 0.5) * 2, py + l);
    x.stroke();
  }
  x.globalAlpha = 1;
}
function grad(x, w, h, top, bot) {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
}
const TEX = {
  lion: () =>
    wtx('lion', 128, 64, (x, w, h) => {
      grad(x, w, h, '#c9933f', '#e7c78a');
      fur(x, w, h, 'rgba(0,0,0,0)', '#8a5a22', '#f0d49a', 1600);
    }),
  mane: () =>
    wtx('mane', 128, 64, (x, w, h) => {
      x.fillStyle = '#5a3414';
      x.fillRect(0, 0, w, h);
      fur(x, w, h, 'rgba(0,0,0,0)', '#2e1806', '#a0662a', 2600);
    }),
  jaguar: () =>
    wtx('jag', 128, 64, (x, w, h) => {
      grad(x, w, h, '#c98e2c', '#f1dcae');
      fur(x, w, h, 'rgba(0,0,0,0)', '#8a5a14', '#f4e0b0', 900);
      for (let i = 0; i < 70; i++) {
        const cx = Math.random() * w,
          cy = Math.random() * h * 0.8,
          r = 2.5 + Math.random() * 3;
        x.strokeStyle = '#1c120a';
        x.lineWidth = 1.6;
        x.beginPath();
        for (let a = 0; a < 6.28; a += 1.1) {
          x.arc(cx, cy, r, a, a + 0.75);
        }
        x.stroke();
        x.fillStyle = 'rgba(120,70,20,.55)';
        x.beginPath();
        x.arc(cx, cy, r * 0.55, 0, 7);
        x.fill();
        if (Math.random() < 0.4) {
          x.fillStyle = '#1c120a';
          x.beginPath();
          x.arc(cx, cy, 0.9, 0, 7);
          x.fill();
        }
      }
    }),
  panther: () =>
    wtx('pan', 128, 64, (x, w, h) => {
      grad(x, w, h, '#18161a', '#2a2628');
      fur(x, w, h, 'rgba(0,0,0,0)', '#050505', '#3a3438', 1200);
    }),
  giraffe: () =>
    wtx('gir', 128, 128, (x, w, h) => {
      x.fillStyle = '#efe2bc';
      x.fillRect(0, 0, w, h);
      const P = [];
      for (let i = 0; i < 46; i++) P.push([Math.random() * w, Math.random() * h]);
      const im = x.getImageData(0, 0, w, h);
      for (let y = 0; y < h; y++)
        for (let X = 0; X < w; X++) {
          let d1 = 1e9,
            d2 = 1e9;
          for (const p of P) {
            let dx = Math.abs(X - p[0]);
            dx = Math.min(dx, w - dx);
            let dy = Math.abs(y - p[1]);
            dy = Math.min(dy, h - dy);
            const d = dx * dx + dy * dy;
            if (d < d1) {
              d2 = d1;
              d1 = d;
            } else if (d < d2) d2 = d;
          }
          const e = Math.sqrt(d2) - Math.sqrt(d1),
            o = (y * w + X) * 4;
          if (e > 2.2) {
            const n = Math.random() * 18;
            im.data[o] = 150 - n;
            im.data[o + 1] = 84 - n;
            im.data[o + 2] = 38 - n * 0.5;
          }
        }
      x.putImageData(im, 0, 0);
    }),
  zebra: () =>
    wtx('zeb', 128, 64, (x, w, h) => {
      x.fillStyle = '#f2f0ea';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#141414';
      for (let X = 0; X < w; X++)
        for (let y = 0; y < h; y++) {
          const v = Math.sin(X * 0.42 + Math.sin(y * 0.11) * 2.2 + Math.sin(y * 0.05 + X * 0.03) * 1.5);
          if (v > 0.25) x.fillRect(X, y, 1, 1);
        }
    }),
  elephant: () =>
    wtx('ele', 128, 128, (x, w, h) => {
      grad(x, w, h, '#8d8a86', '#6e6b68');
      x.strokeStyle = 'rgba(40,38,36,.35)';
      for (let i = 0; i < 260; i++) {
        const px = Math.random() * w,
          py = Math.random() * h;
        x.lineWidth = 0.6 + Math.random();
        x.beginPath();
        x.moveTo(px, py);
        x.bezierCurveTo(
          px + 5,
          py + Math.random() * 4 - 2,
          px + 9,
          py + Math.random() * 4 - 2,
          px + 14,
          py + Math.random() * 3,
        );
      }
      x.stroke();
      for (let i = 0; i < 1500; i++) {
        x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)';
        x.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }),
  rhino: () =>
    wtx('rhi', 128, 64, (x, w, h) => {
      grad(x, w, h, '#7d766e', '#5e5852');
      for (let i = 0; i < 9; i++) {
        x.strokeStyle = 'rgba(30,28,26,.45)';
        x.lineWidth = 1.5;
        x.beginPath();
        const px = i * 14 + Math.random() * 6;
        x.moveTo(px, 0);
        x.quadraticCurveTo(px + 6, h / 2, px - 2, h);
        x.stroke();
      }
      for (let i = 0; i < 900; i++) {
        x.fillStyle = 'rgba(0,0,0,.08)';
        x.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }),
  croc: () =>
    wtx('croc', 128, 64, (x, w, h) => {
      grad(x, w, h, '#3f4a26', '#6b6a3a');
      for (let gy = 0; gy < h; gy += 6)
        for (let gx = ((gy / 6) % 2) * 4; gx < w; gx += 8) {
          x.fillStyle = 'rgba(20,26,10,.55)';
          x.fillRect(gx, gy, 7, 1);
          x.fillRect(gx, gy, 1, 5);
          x.fillStyle = 'rgba(140,150,80,.25)';
          x.fillRect(gx + 2, gy + 2, 3, 2);
        }
    }),
  belly: () =>
    wtx('bel', 64, 32, (x, w, h) => {
      x.fillStyle = '#c9c091';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(90,80,40,.5)';
      for (let X = 0; X < w; X += 5) {
        x.beginPath();
        x.moveTo(X, 0);
        x.lineTo(X, h);
        x.stroke();
      }
    }),
  snake: () =>
    wtx('snk', 64, 128, (x, w, h) => {
      x.fillStyle = '#6d6a2c';
      x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        x.fillStyle = '#2c2210';
        x.beginPath();
        x.moveTo(w / 2, y);
        x.lineTo(w * 0.9, y + 8);
        x.lineTo(w / 2, y + 16);
        x.lineTo(w * 0.1, y + 8);
        x.fill();
        x.fillStyle = '#b8a050';
        x.beginPath();
        x.moveTo(w / 2, y + 3);
        x.lineTo(w * 0.75, y + 8);
        x.lineTo(w / 2, y + 13);
        x.lineTo(w * 0.25, y + 8);
        x.fill();
      }
      for (let i = 0; i < 500; i++) {
        x.fillStyle = 'rgba(0,0,0,.15)';
        x.fillRect(Math.random() * w, Math.random() * h, 2, 1);
      }
    }),
  hippo: () =>
    wtx('hip', 128, 64, (x, w, h) => {
      grad(x, w, h, '#7a5f63', '#b58a86');
      for (let i = 0; i < 900; i++) {
        x.fillStyle = 'rgba(60,40,40,.12)';
        x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }),
  dino: (k, a, b, c) =>
    wtx('dn' + k, 128, 128, (x, w, h) => {
      grad(x, w, h, a, b);
      for (let gy = 0; gy < h; gy += 5)
        for (let gx = ((gy / 5) % 2) * 3; gx < w; gx += 6) {
          x.fillStyle = 'rgba(0,0,0,.18)';
          x.beginPath();
          x.arc(gx, gy, 2.3, 0, 7);
          x.fill();
          x.fillStyle = 'rgba(255,255,255,.07)';
          x.beginPath();
          x.arc(gx - 0.6, gy - 0.6, 1.2, 0, 7);
          x.fill();
        }
      if (c) {
        x.fillStyle = c;
        for (let i = 0; i < 16; i++) {
          x.globalAlpha = 0.55;
          x.fillRect(i * 8 + Math.random() * 3, 0, 3, h * 0.55);
        }
        x.globalAlpha = 1;
      }
    }),
  fish: (k, a, b, st) =>
    wtx('fs' + k, 64, 32, (x, w, h) => {
      grad(x, w, h, a, b);
      if (st) {
        x.fillStyle = st;
        for (const p of [0.25, 0.5, 0.75]) {
          x.fillRect(p * w - 2, 0, 4, h);
        }
      }
      for (let y = 0; y < h; y += 3)
        for (let X = (y % 2) * 2; X < w; X += 4) {
          x.fillStyle = 'rgba(255,255,255,.12)';
          x.fillRect(X, y, 2, 1);
        }
    }),
  shark: () =>
    wtx('shk', 64, 64, (x, w, h) => {
      grad(x, w, h, '#5c6b78', '#eef1f2');
      x.fillStyle = '#5c6b78';
      x.fillRect(0, 0, w, h * 0.45);
    }),
  dolphin: () =>
    wtx('dol', 64, 64, (x, w, h) => {
      grad(x, w, h, '#5d6f80', '#d9e1e6');
    }),
  shell: () =>
    wtx('shl', 64, 64, (x, w, h) => {
      x.fillStyle = '#4f5a2a';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#c9b56a';
      x.lineWidth = 2;
      for (let y = 0; y < h; y += 16)
        for (let X = ((y / 16) % 2) * 8; X < w; X += 16) {
          x.beginPath();
          for (let a = 0; a < 6; a++) {
            const px = X + Math.cos(a * 1.047) * 8,
              py = y + Math.sin(a * 1.047) * 8;
            a ? x.lineTo(px, py) : x.moveTo(px, py);
          }
          x.closePath();
          x.stroke();
          x.fillStyle = 'rgba(120,90,30,.5)';
          x.fill();
        }
    }),
  spider: () =>
    wtx('spd', 64, 64, (x, w, h) => {
      x.fillStyle = '#1d1612';
      x.fillRect(0, 0, w, h);
      fur(x, w, h, 'rgba(0,0,0,0)', '#000', '#4a3a2c', 900);
    }),
  abdo: () =>
    wtx('abd', 128, 64, (x, w, h) => {
      x.fillStyle = '#21180f';
      x.fillRect(0, 0, w, h);
      fur(x, w, h, 'rgba(0,0,0,0)', '#000', '#4c3a28', 1200);
      x.fillStyle = 'rgba(200,40,30,.85)';
      for (let i = 0; i < 5; i++) {
        x.beginPath();
        x.ellipse(w * 0.5, 10 + i * 10, 10 - i * 1.5, 3, 0, 0, 7);
        x.fill();
      }
    }),
};
function shadeG(g, col) {
  const n = g.attributes.normal,
    c = new Float32Array(n.count * 3),
    C = new THREE.Color(col == null ? 0xffffff : col);
  for (let i = 0; i < n.count; i++) {
    const s = 0.6 + 0.42 * (n.getY(i) * 0.5 + 0.5) + n.getZ(i) * 0.03;
    c[i * 3] = C.r * s;
    c[i * 3 + 1] = C.g * s;
    c[i * 3 + 2] = C.b * s;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
const WMC = {};
function wmat(tex, opt) {
  const k = (tex ? tex.uuid : 'n') + JSON.stringify(opt || {});
  if (WMC[k]) return WMC[k].clone();
  const m = new THREE.MeshBasicMaterial(Object.assign({ map: tex || null, vertexColors: true }, opt || {}));
  WMC[k] = m;
  return m.clone();
}
function wE(par, mat, col, rx, ry, rz, x, y, z, seg) {
  const g = shadeG(new THREE.SphereGeometry(1, seg || 16, Math.max(8, ((seg || 16) * 0.7) | 0)), col);
  g.scale(rx, ry, rz);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.userData.t = 1;
  par.add(m);
  return m;
}
function wC(par, mat, col, r1, r2, len, x, y, z, seg) {
  const g = shadeG(new THREE.CylinderGeometry(r1, r2, len, seg || 10), col);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.userData.t = 1;
  par.add(m);
  return m;
}
function wB(par, mat, col, w, h, d, x, y, z) {
  const g = shadeG(new THREE.BoxGeometry(w, h, d), col);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.userData.t = 1;
  par.add(m);
  return m;
}
function wG(par, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  par.add(g);
  return g;
}
/* perna com articulação no ombro (balanço feito pelo jogo) */
function wLeg(g, legs, mat, col, x, y, z, len, r, foot, fcol) {
  const p = wG(g, x, y, z);
  wC(p, mat, col, r, r * 0.78, len * 0.55, 0, -len * 0.27, 0);
  wC(p, mat, col, r * 0.78, r * 0.62, len * 0.5, 0, -len * 0.73, len * 0.02);
  if (foot) wE(p, wmat(null), fcol || 0x2a2a2a, r * 0.9, r * 0.5, r * 1.2, 0, -len + 0.04, r * 0.3, 8);
  legs.push(p);
  return p;
}
function eyes(par, y, z, sp, r, col) {
  const em = wmat(null);
  for (const s of [-1, 1]) {
    wE(par, em, 0xf6f2e6, r, r, r * 0.6, s * sp, y, z, 8);
    wE(par, em, col || 0x1a1206, r * 0.55, r * 0.6, r * 0.4, s * sp, y, z + r * 0.4, 8);
  }
}
function tailSegs(g, u, mat, col, x, y, z, n, len, r0, r1, droop) {
  let p = wG(g, x, y, z);
  u.tail = [p];
  for (let i = 0; i < n; i++) {
    const L = len / n,
      r = r0 + ((r1 - r0) * i) / n;
    const c = wC(p, mat, col, r, r * 0.85, L, 0, 0, -L / 2);
    c.rotation.x = Math.PI / 2;
    const q = wG(p, 0, 0, -L);
    q.rotation.x = droop || 0;
    u.tail.push(q);
    p = q;
  }
  return p;
}
const WILD = {};
WILD.lion = (g, legs, o) => {
  const u = g.userData,
    m = wmat(TEX.lion()),
    male = !o || o.male !== false;
  wE(g, m, 0xffffff, 0.42, 0.44, 0.95, 0, 1.05, 0);
  wE(g, m, 0xffffff, 0.4, 0.38, 0.4, 0, 1.0, 0.7);
  for (const [x, z] of [
    [-0.25, 0.62],
    [0.25, 0.62],
    [-0.25, -0.6],
    [0.25, -0.6],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.98, z, 0.98, 0.12, true, 0x9a7040);
  const hd = (u.head = wG(g, 0, 1.32, 1.02));
  wE(hd, m, 0xffffff, 0.27, 0.27, 0.3, 0, 0, 0);
  wE(hd, m, 0xf0d8a8, 0.17, 0.14, 0.2, 0, -0.09, 0.24);
  wE(hd, wmat(null), 0x2a1a14, 0.07, 0.05, 0.04, 0, -0.02, 0.42, 8);
  eyes(hd, 0.07, 0.24, 0.11, 0.035, 0xd0a020);
  const jw = (u.jaw = wG(hd, 0, -0.14, 0.14));
  wE(jw, m, 0xf0e0c0, 0.14, 0.05, 0.17, 0, 0, 0.1);
  for (const s of [-1, 1]) wE(hd, m, 0xffffff, 0.07, 0.08, 0.04, s * 0.18, 0.22, -0.02, 8);
  if (male) {
    const mm = wmat(TEX.mane());
    wE(hd, mm, 0xffffff, 0.48, 0.5, 0.36, 0, 0.02, -0.14);
    wE(g, mm, 0xffffff, 0.36, 0.4, 0.4, 0, 1.2, 0.55);
  }
  const tl = tailSegs(g, u, m, 0xffffff, 0, 1.12, -0.9, 4, 1, 0.05, 0.035, 0.25);
  wE(tl, wmat(TEX.mane()), 0xffffff, 0.08, 0.1, 0.08, 0, 0, 0, 8);
};
WILD.jaguar = (g, legs, o) => {
  const u = g.userData,
    m = wmat(o && o.black ? TEX.panther() : TEX.jaguar());
  wE(g, m, 0xffffff, 0.32, 0.35, 0.86, 0, 0.82, 0);
  for (const [x, z] of [
    [-0.2, 0.55],
    [0.2, 0.55],
    [-0.2, -0.55],
    [0.2, -0.55],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.8, z, 0.8, 0.1, true, 0x6a4a20);
  const hd = (u.head = wG(g, 0, 1.05, 0.92));
  wE(hd, m, 0xffffff, 0.22, 0.21, 0.25, 0, 0, 0);
  wE(hd, m, 0xeedcb8, 0.13, 0.11, 0.14, 0, -0.07, 0.18);
  wE(hd, wmat(null), 0x2a1a14, 0.05, 0.04, 0.03, 0, -0.01, 0.3, 8);
  eyes(hd, 0.06, 0.19, 0.09, 0.03, 0x9ad040);
  const jw = (u.jaw = wG(hd, 0, -0.12, 0.1));
  wE(jw, m, 0xf0e0c0, 0.11, 0.04, 0.13, 0, 0, 0.08);
  for (const s of [-1, 1]) wE(hd, m, 0xffffff, 0.06, 0.07, 0.035, s * 0.14, 0.17, -0.03, 8);
  tailSegs(g, u, m, 0xffffff, 0, 0.9, -0.82, 6, 1.3, 0.06, 0.035, 0.12);
};
WILD.giraffe = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.giraffe());
  wE(g, m, 0xffffff, 0.5, 0.55, 0.9, 0, 2.15, 0);
  for (const [x, z] of [
    [-0.28, 0.55],
    [0.28, 0.55],
    [-0.28, -0.55],
    [0.28, -0.55],
  ])
    wLeg(g, legs, m, 0xffffff, x, 2.0, z, 2.0, 0.1, true, 0x2a2018);
  const nk = (u.neck = wG(g, 0, 2.35, 0.65));
  nk.rotation.x = -0.42;
  const c = wC(nk, m, 0xffffff, 0.13, 0.2, 2.1, 0, 1.0, 0);
  c.material.map = TEX.giraffe();
  for (let i = 0; i < 8; i++) wB(nk, wmat(null), 0x7a4a20, 0.05, 0.22, 0.08, 0, 0.2 + i * 0.24, -0.16);
  const hd = (u.head = wG(nk, 0, 2.1, 0.05));
  hd.rotation.x = 0.42;
  wE(hd, m, 0xffffff, 0.17, 0.19, 0.33, 0, 0, 0.12);
  wE(hd, wmat(null), 0x5a4030, 0.12, 0.1, 0.12, 0, -0.06, 0.38);
  eyes(hd, 0.07, 0.16, 0.13, 0.035);
  for (const s of [-1, 1]) {
    wC(hd, wmat(null), 0x6a4a2a, 0.025, 0.03, 0.2, s * 0.07, 0.25, 0);
    wE(hd, wmat(null), 0x2a1a10, 0.04, 0.04, 0.04, s * 0.07, 0.36, 0, 8);
    wE(hd, m, 0xffffff, 0.08, 0.035, 0.04, s * 0.17, 0.12, -0.02, 8);
  }
  tailSegs(g, u, m, 0xffffff, 0, 2.3, -0.85, 3, 0.9, 0.035, 0.025, 0.4);
};
WILD.zebra = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.zebra());
  wE(g, m, 0xffffff, 0.36, 0.42, 0.82, 0, 1.25, 0);
  for (const [x, z] of [
    [-0.2, 0.55],
    [0.2, 0.55],
    [-0.2, -0.55],
    [0.2, -0.55],
  ])
    wLeg(g, legs, m, 0xffffff, x, 1.15, z, 1.15, 0.09, true, 0x1a1a1a);
  const nk = (u.neck = wG(g, 0, 1.45, 0.6));
  nk.rotation.x = -0.7;
  wC(nk, m, 0xffffff, 0.13, 0.2, 0.8, 0, 0.35, 0);
  for (let i = 0; i < 6; i++) wB(nk, wmat(null), 0x111111, 0.05, 0.14, 0.07, 0, 0.1 + i * 0.12, -0.16);
  const hd = (u.head = wG(nk, 0, 0.78, 0.05));
  hd.rotation.x = 0.9;
  wE(hd, m, 0xffffff, 0.15, 0.17, 0.38, 0, 0, 0.16);
  wE(hd, wmat(null), 0x1a1a1a, 0.11, 0.1, 0.1, 0, -0.04, 0.48);
  eyes(hd, 0.06, 0.16, 0.12, 0.03);
  for (const s of [-1, 1]) wE(hd, m, 0xffffff, 0.05, 0.13, 0.04, s * 0.08, 0.2, -0.04, 8);
  tailSegs(g, u, m, 0xffffff, 0, 1.4, -0.8, 3, 0.7, 0.04, 0.03, 0.6);
};
WILD.elephant = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.elephant());
  wE(g, m, 0xffffff, 0.9, 0.92, 1.3, 0, 2.05, 0, 20);
  for (const [x, z] of [
    [-0.5, 0.75],
    [0.5, 0.75],
    [-0.5, -0.75],
    [0.5, -0.75],
  ])
    wLeg(g, legs, m, 0xffffff, x, 1.5, z, 1.55, 0.3, true, 0x5a5652);
  const hd = (u.head = wG(g, 0, 2.45, 1.2));
  wE(hd, m, 0xffffff, 0.58, 0.62, 0.55, 0, 0, 0, 18);
  eyes(hd, 0.12, 0.42, 0.32, 0.05);
  u.ears = [];
  for (const s of [-1, 1]) {
    const e = wG(hd, s * 0.45, 0.1, -0.05);
    const ee = wE(e, m, 0xd8c8c0, 0.04, 0.55, 0.45, s * 0.05, -0.05, -0.2, 12);
    ee.rotation.y = s * 0.25;
    u.ears.push(e);
  }
  for (const s of [-1, 1]) {
    const t = wC(hd, wmat(null), 0xf2ead8, 0.06, 0.02, 0.7, s * 0.25, -0.42, 0.45, 8);
    t.rotation.x = 1.1;
  }
  let p = (u.trunk = wG(hd, 0, -0.15, 0.48));
  u.tr = [p];
  for (let i = 0; i < 6; i++) {
    const r = 0.17 - i * 0.02;
    wC(p, m, 0xffffff, r, r * 0.9, 0.3, 0, -0.15, 0);
    const q = wG(p, 0, -0.3, 0);
    q.rotation.x = 0.12;
    u.tr.push(q);
    p = q;
  }
  tailSegs(g, u, m, 0xffffff, 0, 2.3, -1.25, 3, 0.8, 0.05, 0.03, 1.1);
};
WILD.rhino = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.rhino());
  wE(g, m, 0xffffff, 0.62, 0.62, 1.1, 0, 1.2, 0, 18);
  for (const [x, z] of [
    [-0.35, 0.6],
    [0.35, 0.6],
    [-0.35, -0.6],
    [0.35, -0.6],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.9, z, 0.9, 0.2, true, 0x4a4440);
  const hd = (u.head = wG(g, 0, 1.1, 1.1));
  hd.rotation.x = 0.3;
  wE(hd, m, 0xffffff, 0.33, 0.32, 0.5, 0, 0, 0.15);
  eyes(hd, 0.08, 0.2, 0.27, 0.03);
  const hm = wmat(null);
  wC(hd, hm, 0xd8ccb0, 0.11, 0.0, 0.55, 0, 0.32, 0.5).rotation.x = -0.3;
  wC(hd, hm, 0xd8ccb0, 0.07, 0.0, 0.25, 0, 0.25, 0.22).rotation.x = -0.2;
  for (const s of [-1, 1]) wE(hd, m, 0xffffff, 0.05, 0.12, 0.04, s * 0.18, 0.3, -0.15, 8);
  tailSegs(g, u, m, 0xffffff, 0, 1.3, -1.08, 2, 0.5, 0.04, 0.03, 1);
};
WILD.croc = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.croc()),
    bm = wmat(TEX.belly());
  wE(g, m, 0xffffff, 0.45, 0.22, 1.1, 0, 0.32, 0);
  wE(g, bm, 0xffffff, 0.4, 0.12, 1.0, 0, 0.2, 0);
  for (let i = 0; i < 9; i++)
    for (const s of [-1, 1]) wB(g, m, 0x2a3018, 0.06, 0.08, 0.12, s * 0.14, 0.52, -0.8 + i * 0.2);
  for (const [x, z] of [
    [-0.42, 0.6],
    [0.42, 0.6],
    [-0.42, -0.55],
    [0.42, -0.55],
  ]) {
    const p = wLeg(g, legs, m, 0xffffff, x, 0.3, z, 0.32, 0.09, true, 0x2a3018);
    p.rotation.z = x > 0 ? -0.5 : 0.5;
  }
  const hd = (u.head = wG(g, 0, 0.34, 1.08));
  wE(hd, m, 0xffffff, 0.27, 0.14, 0.35, 0, 0.02, 0);
  wB(hd, m, 0xffffff, 0.26, 0.1, 0.6, 0, 0, 0.45);
  eyes(hd, 0.14, 0.05, 0.13, 0.04, 0xc8a020);
  const jw = (u.jaw = wG(hd, 0, -0.06, 0.05));
  wB(jw, bm, 0xffffff, 0.24, 0.06, 0.62, 0, -0.02, 0.42);
  const tm = wmat(null);
  for (let i = 0; i < 7; i++)
    for (const s of [-1, 1]) {
      wB(hd, tm, 0xf4f0dc, 0.025, 0.06, 0.025, s * 0.11, -0.07, 0.2 + i * 0.09);
      wB(jw, tm, 0xf4f0dc, 0.025, 0.05, 0.025, s * 0.1, 0.03, 0.24 + i * 0.08);
    }
  let p = wG(g, 0, 0.32, -1.05);
  u.tail = [p];
  for (let i = 0; i < 5; i++) {
    const r = 0.2 - i * 0.035;
    wE(p, m, 0xffffff, r, r * 0.7, 0.3, 0, 0, -0.22);
    wB(p, m, 0x2a3018, 0.05, 0.08, 0.15, 0, r * 0.7, -0.22);
    const q = wG(p, 0, 0, -0.42);
    u.tail.push(q);
    p = q;
  }
};
WILD.hippo = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.hippo());
  wE(g, m, 0xffffff, 0.72, 0.62, 1.15, 0, 0.95, 0, 18);
  for (const [x, z] of [
    [-0.42, 0.6],
    [0.42, 0.6],
    [-0.42, -0.6],
    [0.42, -0.6],
  ])
    wLeg(g, legs, m, 0xffffff, x, 0.6, z, 0.6, 0.2, true, 0x4a3a3a);
  const hd = (u.head = wG(g, 0, 1.05, 1.1));
  wE(hd, m, 0xffffff, 0.42, 0.36, 0.45, 0, 0, 0.1);
  eyes(hd, 0.22, 0.12, 0.22, 0.045);
  for (const s of [-1, 1]) wE(hd, m, 0xffffff, 0.05, 0.07, 0.04, s * 0.22, 0.3, -0.1, 8);
  const jw = (u.jaw = wG(hd, 0, -0.18, 0.2));
  wE(jw, m, 0xd8a0a0, 0.36, 0.13, 0.4, 0, 0, 0.2);
  const tm = wmat(null);
  for (const s of [-1, 1]) wC(jw, tm, 0xf2ead8, 0.04, 0.02, 0.18, s * 0.22, 0.12, 0.5);
};
WILD.snake = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.snake());
  u.seg = [];
  for (let i = 0; i < 12; i++) {
    const r = i < 2 ? 0.13 : 0.13 - (i - 2) * 0.009;
    const s = wE(g, m, 0xffffff, r, r * 0.8, 0.2, 0, r * 0.8, -i * 0.24, 10);
    u.seg.push(s);
  }
  const hd = (u.head = wG(g, 0, 0.12, 0.2));
  wE(hd, m, 0xffffff, 0.13, 0.08, 0.2, 0, 0, 0.05);
  eyes(hd, 0.06, 0.12, 0.08, 0.025, 0xd0b020);
  u.tongue = wB(hd, wmat(null), 0xc01818, 0.02, 0.01, 0.18, 0, -0.02, 0.25);
};
/* ---------- aquáticos ---------- */
WILD.fish = (g, legs, o) => {
  const u = g.userData,
    k = (o && o.v) || 0,
    V = [
      ['tro', '#ff7a18', '#ffb060', '#ffffff'],
      ['azul', '#1d4fd8', '#3fa8ff', null],
      ['ama', '#ffd21a', '#fff07a', null],
      ['sal', '#8fa3b0', '#e8eef0', null],
      ['pal', '#e2306c', '#7a2ad0', null],
    ][k % 5];
  const m = wmat(TEX.fish(V[0], V[1], V[2], V[3]));
  u.body = wE(g, m, 0xffffff, 0.09, 0.16, 0.3, 0, 0.2, 0, 12);
  eyes(g, 0.25, 0.17, 0.07, 0.025);
  const fm = wmat(null, { side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
    fc = new THREE.Color(V[1]).getHex();
  const tf = (u.fin = wG(g, 0, 0.2, -0.28));
  const tg = new THREE.Mesh(shadeG(new THREE.ConeGeometry(0.16, 0.22, 4), fc), fm);
  tg.rotation.x = Math.PI / 2;
  tg.scale.set(0.12, 1, 1);
  tg.position.z = -0.08;
  tg.userData.t = 1;
  tf.add(tg);
  const dg = new THREE.Mesh(shadeG(new THREE.ConeGeometry(0.12, 0.16, 4), fc), fm);
  dg.scale.set(0.1, 1, 1.6);
  dg.position.set(0, 0.37, -0.03);
  dg.userData.t = 1;
  g.add(dg);
};
WILD.dolphin = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dolphin());
  u.body = wE(g, m, 0xffffff, 0.32, 0.32, 1.0, 0, 0.35, 0, 16);
  wE(g, m, 0xffffff, 0.1, 0.08, 0.26, 0, 0.28, 1.05);
  eyes(g, 0.42, 0.8, 0.2, 0.03);
  const fn = wmat(null, { side: THREE.DoubleSide });
  const d = wC(g, fn, 0x5d6f80, 0.0, 0.16, 0.36, 0, 0.72, -0.1, 4);
  d.scale.z = 0.25;
  d.rotation.x = -0.4;
  const tf = (u.fin = wG(g, 0, 0.35, -0.95));
  wE(tf, m, 0xffffff, 0.42, 0.04, 0.16, 0, 0, -0.12, 10);
  for (const s of [-1, 1]) {
    const f = wE(g, m, 0xffffff, 0.22, 0.03, 0.1, s * 0.3, 0.18, 0.3, 8);
    f.rotation.z = s * 0.5;
  }
};
WILD.turtle = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.shell()),
    sk = wmat(null);
  wE(g, m, 0xffffff, 0.55, 0.2, 0.65, 0, 0.25, 0, 16);
  wE(g, sk, 0xd8d0a0, 0.5, 0.08, 0.6, 0, 0.12, 0);
  const hd = (u.head = wG(g, 0, 0.2, 0.7));
  wE(hd, sk, 0x7a8a50, 0.13, 0.11, 0.18, 0, 0, 0.06);
  eyes(hd, 0.05, 0.15, 0.08, 0.025);
  u.flip = [];
  for (const [x, z] of [
    [-0.5, 0.35],
    [0.5, 0.35],
    [-0.4, -0.45],
    [0.4, -0.45],
  ]) {
    const p = wG(g, x, 0.15, z);
    wE(p, sk, 0x7a8a50, 0.3, 0.04, 0.12, x > 0 ? 0.18 : -0.18, 0, 0, 8);
    u.flip.push(p);
  }
};
WILD.shark = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.shark());
  u.body = wE(g, m, 0xffffff, 0.42, 0.46, 1.5, 0, 0.5, 0, 16);
  eyes(g, 0.6, 1.05, 0.26, 0.035, 0x050505);
  const jw = (u.jaw = wG(g, 0, 0.32, 1.0));
  wE(jw, m, 0xf2f2f2, 0.25, 0.08, 0.35, 0, 0, 0.1);
  const tm = wmat(null);
  for (let i = 0; i < 8; i++) wB(jw, tm, 0xffffff, 0.03, 0.06, 0.02, -0.18 + i * 0.05, 0.06, 0.3);
  const fn = wmat(null, { side: THREE.DoubleSide });
  const d = wC(g, fn, 0x5c6b78, 0.0, 0.3, 0.7, 0, 1.15, -0.1, 4);
  d.scale.z = 0.2;
  d.rotation.x = -0.35;
  for (const s of [-1, 1]) {
    const f = wE(g, m, 0xffffff, 0.45, 0.04, 0.2, s * 0.45, 0.3, 0.4, 8);
    f.rotation.z = s * 0.4;
    f.rotation.y = s * 0.4;
  }
  const tf = (u.fin = wG(g, 0, 0.5, -1.4));
  const t1 = wC(tf, fn, 0x5c6b78, 0.0, 0.22, 0.8, 0, 0.3, -0.15, 4);
  t1.scale.z = 0.2;
  t1.rotation.x = -0.6;
  const t2 = wC(tf, fn, 0x5c6b78, 0.0, 0.15, 0.5, 0, -0.2, -0.1, 4);
  t2.scale.z = 0.2;
  t2.rotation.x = -2.4;
};
WILD.jelly = (g, legs) => {
  const u = g.userData;
  const bm = new THREE.MeshBasicMaterial({
    color: 0xd890ff,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 10, 0, 6.283, 0, 1.6), bm);
  bell.position.y = 0.6;
  g.add(bell);
  u.bell = bell;
  const lm = new THREE.LineBasicMaterial({
    color: 0xf0b8ff,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
  });
  u.tent = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283,
      pts = [];
    for (let k = 0; k < 8; k++)
      pts.push(new THREE.Vector3(Math.cos(a) * 0.22, 0.6 - k * 0.13, Math.sin(a) * 0.22));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const l = new THREE.Line(geo, lm);
    g.add(l);
    u.tent.push(l);
  }
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffd0ff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  core.position.y = 0.68;
  g.add(core);
};
WILD.crab = (g, legs) => {
  const u = g.userData,
    m = wmat(null);
  wE(g, m, 0xc8361c, 0.26, 0.11, 0.2, 0, 0.2, 0, 12);
  eyes(g, 0.34, 0.12, 0.07, 0.025);
  for (const s of [-1, 1]) {
    wC(g, m, 0xc8361c, 0.012, 0.012, 0.12, s * 0.07, 0.28, 0.12, 6);
    const cl = wG(g, s * 0.24, 0.2, 0.2);
    wE(cl, m, 0xd8461c, 0.08, 0.06, 0.12, 0, 0, 0.06, 8);
    u['cl' + s] = cl;
    for (let k = 0; k < 3; k++) {
      const p = wG(g, s * 0.22, 0.2, 0.08 - k * 0.1);
      wC(p, m, 0xb02a14, 0.015, 0.012, 0.22, s * 0.1, -0.06, 0, 6).rotation.z = s * 1;
      legs.push(p);
    }
  }
};
/* ---------- dinossauros (Ilha da Caveira) ---------- */
WILD.trex = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dino('rex', '#4d4a2e', '#8a7a50', '#2e2a18'));
  const b = wG(g, 0, 3.3, 0);
  b.rotation.x = 0.18;
  u.bodyG = b;
  wE(b, m, 0xffffff, 1.0, 1.1, 1.75, 0, 0, 0, 20);
  for (const s of [-1, 1]) {
    const p = wG(g, s * 0.7, 3.0, -0.1);
    wE(p, m, 0xffffff, 0.42, 0.9, 0.55, 0, -0.6, 0.1, 12);
    const sh = wG(p, 0, -1.4, 0.15);
    wC(sh, m, 0xffffff, 0.26, 0.2, 1.4, 0, -0.55, -0.2);
    wE(sh, wmat(null), 0x3a3420, 0.35, 0.18, 0.55, 0, -1.25, 0.15, 10);
    legs.push(p);
  }
  for (const s of [-1, 1]) {
    const a = wG(b, s * 0.55, -0.1, 1.35);
    wC(a, m, 0xffffff, 0.08, 0.06, 0.5, 0, -0.2, 0.1).rotation.x = -0.6;
  }
  const nk = wG(b, 0, 0.55, 1.55);
  wE(nk, m, 0xffffff, 0.55, 0.6, 0.6, 0, 0, 0);
  const hd = (u.head = wG(nk, 0, 0.35, 0.6));
  wB(hd, m, 0xffffff, 0.8, 0.6, 1.2, 0, 0.05, 0.45);
  wB(hd, m, 0xffffff, 0.7, 0.3, 0.5, 0, 0.3, 0.2);
  eyes(hd, 0.25, 0.55, 0.38, 0.07, 0xd08010);
  const jw = (u.jaw = wG(hd, 0, -0.25, 0));
  wB(jw, m, 0xd8c8a0, 0.72, 0.22, 1.15, 0, -0.05, 0.48);
  const tm = wmat(null);
  for (let i = 0; i < 9; i++)
    for (const s of [-1, 1]) {
      wC(hd, tm, 0xf2ead2, 0.035, 0.0, 0.16, s * 0.33, -0.28, 0.1 + i * 0.11, 5).rotation.x = Math.PI;
      wC(jw, tm, 0xf2ead2, 0.03, 0.0, 0.12, s * 0.3, 0.1, 0.12 + i * 0.1, 5);
    }
  let p = wG(b, 0, 0.1, -1.6);
  u.tail = [p];
  for (let i = 0; i < 6; i++) {
    const r = 0.7 - i * 0.11;
    wE(p, m, 0xffffff, r, r * 0.9, 0.55, 0, 0, -0.4, 12);
    const q = wG(p, 0, 0, -0.75);
    q.rotation.x = 0.04;
    u.tail.push(q);
    p = q;
  }
};
WILD.raptor = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dino('rap', '#7a5a32', '#c8a878', '#3a2412'));
  const b = wG(g, 0, 1.1, 0);
  b.rotation.x = 0.12;
  wE(b, m, 0xffffff, 0.32, 0.35, 0.7, 0, 0, 0, 14);
  for (const s of [-1, 1]) {
    const p = wG(g, s * 0.2, 1.0, 0);
    wE(p, m, 0xffffff, 0.14, 0.32, 0.2, 0, -0.25, 0.05, 10);
    wC(p, m, 0xffffff, 0.07, 0.05, 0.55, 0, -0.7, -0.08);
    wE(p, wmat(null), 0x3a2a1a, 0.1, 0.06, 0.18, 0, -0.98, 0.06, 8);
    legs.push(p);
  }
  for (const s of [-1, 1]) {
    const a = wG(b, s * 0.22, -0.05, 0.5);
    wC(a, m, 0xffffff, 0.04, 0.03, 0.35, 0, -0.15, 0.08).rotation.x = -0.8;
  }
  const nk = wG(b, 0, 0.25, 0.6);
  nk.rotation.x = -0.6;
  wC(nk, m, 0xffffff, 0.13, 0.17, 0.5, 0, 0.22, 0);
  const hd = (u.head = wG(nk, 0, 0.5, 0.05));
  hd.rotation.x = 0.6;
  wB(hd, m, 0xffffff, 0.22, 0.22, 0.48, 0, 0, 0.16);
  eyes(hd, 0.07, 0.2, 0.11, 0.035, 0xe0c020);
  const jw = (u.jaw = wG(hd, 0, -0.1, 0.0));
  wB(jw, m, 0xd8c8a0, 0.2, 0.07, 0.42, 0, -0.02, 0.2);
  tailSegs(b, u, m, 0xffffff, 0, 0.05, -0.6, 5, 1.3, 0.18, 0.05, -0.03);
};
WILD.brachio = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dino('bra', '#5c6a52', '#9aa088', null));
  wE(g, m, 0xffffff, 1.35, 1.35, 2.3, 0, 4.3, 0, 22);
  for (const [x, z] of [
    [-0.8, 1.3],
    [0.8, 1.3],
    [-0.8, -1.3],
    [0.8, -1.3],
  ])
    wLeg(g, legs, m, 0xffffff, x, 3.4, z, 3.4, 0.42, true, 0x4a4a3a);
  const nk = (u.neck = wG(g, 0, 5.0, 1.8));
  nk.rotation.x = -0.5;
  let p = nk;
  for (let i = 0; i < 6; i++) {
    const r = 0.55 - i * 0.06;
    wC(p, m, 0xffffff, r * 0.85, r, 1.0, 0, 0.5, 0);
    const q = wG(p, 0, 1.0, 0);
    q.rotation.x = 0.03;
    p = q;
  }
  const hd = (u.head = wG(p, 0, 0.15, 0.1));
  hd.rotation.x = 0.45;
  wE(hd, m, 0xffffff, 0.3, 0.26, 0.48, 0, 0, 0.15);
  eyes(hd, 0.1, 0.25, 0.22, 0.045);
  let t = wG(g, 0, 4.3, -2.1);
  u.tail = [t];
  for (let i = 0; i < 6; i++) {
    const r = 0.8 - i * 0.12;
    wE(t, m, 0xffffff, r, r * 0.9, 0.6, 0, 0, -0.5, 12);
    const q = wG(t, 0, -0.05, -0.9);
    q.rotation.x = 0.08;
    u.tail.push(q);
    t = q;
  }
};
WILD.trike = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dino('tri', '#6a5a3a', '#a8946a', null));
  wE(g, m, 0xffffff, 0.95, 0.9, 1.6, 0, 1.75, 0, 18);
  for (const [x, z] of [
    [-0.55, 0.9],
    [0.55, 0.9],
    [-0.55, -0.9],
    [0.55, -0.9],
  ])
    wLeg(g, legs, m, 0xffffff, x, 1.2, z, 1.2, 0.25, true, 0x3a3020);
  const hd = (u.head = wG(g, 0, 1.6, 1.65));
  hd.rotation.x = 0.25;
  wE(hd, m, 0xffffff, 0.5, 0.45, 0.6, 0, 0, 0.2);
  const fr = new THREE.Mesh(
    shadeG(new THREE.CircleGeometry(1.05, 18), 0xffffff),
    wmat(TEX.dino('fr', '#a84a2a', '#e8c070', '#6a2a1a'), { side: THREE.DoubleSide }),
  );
  fr.position.set(0, 0.45, -0.15);
  fr.rotation.x = -0.35;
  fr.userData.t = 1;
  hd.add(fr);
  const hm = wmat(null);
  for (const s of [-1, 1]) {
    const h1 = wC(hd, hm, 0xeee2c4, 0.09, 0, 0.9, s * 0.25, 0.4, 0.45, 8);
    h1.rotation.x = 1.1;
  }
  const h2 = wC(hd, hm, 0xeee2c4, 0.07, 0, 0.35, 0, 0.0, 0.85, 8);
  h2.rotation.x = 1.3;
  wE(hd, hm, 0x8a7a5a, 0.18, 0.15, 0.25, 0, -0.15, 0.7);
  eyes(hd, 0.15, 0.45, 0.3, 0.05);
  tailSegs(g, u, m, 0xffffff, 0, 1.75, -1.55, 4, 1.8, 0.4, 0.1, 0.1);
};
WILD.stego = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dino('ste', '#6b6a3a', '#a8a06a', null));
  wE(g, m, 0xffffff, 0.85, 1.0, 1.7, 0, 1.8, 0, 18);
  for (const [x, z] of [
    [-0.5, 0.95],
    [0.5, 0.95],
    [-0.5, -0.95],
    [0.5, -0.95],
  ])
    wLeg(g, legs, m, 0xffffff, x, 1.2, z, 1.2, 0.24, true, 0x3a3a20);
  const pm = wmat(null, { side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const z = -1.4 + i * 0.32,
      hh = 0.45 + Math.sin((i / 8) * Math.PI) * 0.45;
    for (const s of [-1, 1]) {
      const p = wC(
        g,
        pm,
        i % 2 ? 0xb0502a : 0xd08a3a,
        0,
        0.28,
        hh,
        s * 0.12,
        2.7 + Math.sin((i / 8) * Math.PI) * 0.15 + hh / 2,
        z,
        4,
      );
      p.scale.x = 0.25;
      p.rotation.z = s * 0.12;
    }
  }
  const hd = (u.head = wG(g, 0, 1.4, 1.75));
  wE(hd, m, 0xffffff, 0.25, 0.22, 0.42, 0, 0, 0.2);
  eyes(hd, 0.08, 0.35, 0.18, 0.035);
  const tl = tailSegs(g, u, m, 0xffffff, 0, 1.9, -1.65, 4, 1.9, 0.35, 0.1, 0.08);
  const sm = wmat(null);
  for (const s of [-1, 1])
    for (const k of [0, 1]) {
      const sp = wC(tl, sm, 0xeee2c4, 0.05, 0, 0.6, s * 0.25, 0.2, -k * 0.3, 6);
      sp.rotation.z = s * 1.1;
    }
};
WILD.ptero = (g, legs) => {
  const u = g.userData,
    m = wmat(TEX.dino('pte', '#7a5040', '#c89a70', null));
  wE(g, m, 0xffffff, 0.3, 0.3, 0.75, 0, 0, 0, 12);
  const hd = (u.head = wG(g, 0, 0.15, 0.75));
  wB(hd, m, 0xffffff, 0.16, 0.18, 0.9, 0, 0, 0.35);
  wC(hd, m, 0xffffff, 0.0, 0.1, 0.6, 0, 0.18, -0.35, 6).rotation.x = -1.9;
  eyes(hd, 0.05, 0.1, 0.08, 0.03, 0xd08010);
  const wm = wmat(TEX.dino('ptw', '#5a3428', '#a8644a', null), { side: THREE.DoubleSide });
  u.wings = [];
  for (const s of [-1, 1]) {
    const w = wG(g, s * 0.25, 0.05, 0.1);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(s * 3.2, 0.25);
    sh.lineTo(s * 2.6, -0.55);
    sh.lineTo(s * 0.4, -0.9);
    sh.lineTo(0, -0.5);
    const wg = new THREE.Mesh(shadeG(new THREE.ShapeGeometry(sh), 0xffffff), wm);
    wg.rotation.x = Math.PI / 2;
    wg.userData.t = 1;
    w.add(wg);
    u.wings.push(w);
  }
};
const WSPEC = {
  lion: {
    n: 'Leão',
    hp: 30,
    w: 1,
    h: 1.6,
    sp: 4.6,
    wai: 'pred',
    dmg: 5,
    reach: 1.9,
    aggro: 9,
    xp: 12,
    food: [108, 2, 2],
    prey: ['zebra', 'giraffe'],
    snd: 'lion',
  },
  jaguar: {
    n: 'Onça-pintada',
    hp: 26,
    w: 0.8,
    h: 1.2,
    sp: 5.2,
    wai: 'pred',
    dmg: 4,
    reach: 1.6,
    aggro: 11,
    night: 1,
    xp: 12,
    food: [108, 1, 2],
    prey: ['zebra', 'fish'],
    snd: 'jaguar',
  },
  giraffe: {
    n: 'Girafa',
    hp: 30,
    w: 1.2,
    h: 4.6,
    sp: 3.2,
    wai: 'herd',
    xp: 6,
    food: [108, 2, 2],
    snd: 'giraffe',
  },
  zebra: { n: 'Zebra', hp: 18, w: 0.9, h: 1.7, sp: 4.8, wai: 'herd', xp: 5, food: [108, 1, 2], snd: 'zebra' },
  elephant: {
    n: 'Elefante',
    hp: 70,
    w: 2.2,
    h: 3.2,
    sp: 2.6,
    wai: 'big',
    dmg: 9,
    reach: 2.8,
    xp: 20,
    food: [108, 3, 3],
    big: 1,
    snd: 'elephant',
  },
  rhino: {
    n: 'Rinoceronte',
    hp: 50,
    w: 1.4,
    h: 1.9,
    sp: 4.4,
    wai: 'big',
    dmg: 8,
    reach: 2.2,
    xp: 15,
    food: [108, 2, 2],
    big: 1,
    snd: 'rhino',
  },
  croc: {
    n: 'Crocodilo',
    hp: 34,
    w: 1,
    h: 0.65,
    sp: 3.4,
    wai: 'croc',
    dmg: 6,
    reach: 1.9,
    aggro: 6,
    xp: 14,
    food: [108, 1, 2],
    prey: ['zebra', 'fish'],
    snd: 'croc',
    amph: 1,
  },
  hippo: {
    n: 'Hipopótamo',
    hp: 60,
    w: 1.6,
    h: 1.8,
    sp: 2.8,
    wai: 'big',
    dmg: 7,
    reach: 2.2,
    xp: 15,
    food: [108, 2, 3],
    big: 1,
    snd: 'hippo',
    amph: 1,
  },
  snake: {
    n: 'Cobra',
    hp: 10,
    w: 0.5,
    h: 0.35,
    sp: 2.2,
    wai: 'pred',
    dmg: 3,
    reach: 1.3,
    aggro: 4,
    xp: 6,
    snd: 'snake',
  },
  fish: {
    n: 'Peixe',
    hp: 3,
    w: 0.4,
    h: 0.45,
    sp: 2.4,
    wai: 'swim',
    fly: 1,
    swim: 1,
    fishy: 1,
    xp: 1,
    snd: 'fish',
  },
  dolphin: {
    n: 'Golfinho',
    hp: 20,
    w: 1,
    h: 0.8,
    sp: 6,
    wai: 'swim',
    fly: 1,
    swim: 1,
    leap: 1,
    xp: 6,
    snd: 'dolphin',
  },
  turtle: {
    n: 'Tartaruga marinha',
    hp: 16,
    w: 1,
    h: 0.5,
    sp: 1.6,
    wai: 'swim',
    fly: 1,
    swim: 1,
    xp: 4,
    snd: 'fish',
  },
  shark: {
    n: 'Tubarão',
    hp: 40,
    w: 1.2,
    h: 1,
    sp: 5,
    wai: 'swim',
    fly: 1,
    swim: 1,
    shark: 1,
    dmg: 6,
    reach: 2.2,
    xp: 15,
    snd: 'fish',
  },
  jelly: {
    n: 'Água-viva',
    hp: 4,
    w: 0.6,
    h: 1,
    sp: 0.6,
    wai: 'swim',
    fly: 1,
    swim: 1,
    jelly: 1,
    dmg: 2,
    xp: 2,
    snd: 'fish',
  },
  crab: { n: 'Caranguejo', hp: 6, w: 0.5, h: 0.35, sp: 2, wai: 'crab', xp: 2, snd: 'crab' },
  trex: {
    n: 'Tiranossauro Rex',
    hp: 160,
    w: 2.4,
    h: 5.6,
    sp: 5.2,
    wai: 'pred',
    dmg: 14,
    reach: 3.4,
    aggro: 30,
    xp: 60,
    big: 1,
    dino: 1,
    prey: ['brachio', 'trike', 'stego', 'raptor'],
    snd: 'trex',
  },
  raptor: {
    n: 'Velociraptor',
    hp: 24,
    w: 0.8,
    h: 1.8,
    sp: 7,
    wai: 'pred',
    dmg: 4,
    reach: 1.6,
    aggro: 22,
    xp: 12,
    dino: 1,
    pack: 1,
    prey: ['trike', 'stego'],
    snd: 'raptor',
  },
  brachio: {
    n: 'Braquiossauro',
    hp: 220,
    w: 3,
    h: 9,
    sp: 2.2,
    wai: 'herd',
    xp: 50,
    big: 1,
    dino: 1,
    snd: 'brachio',
  },
  trike: {
    n: 'Tricerátops',
    hp: 110,
    w: 2.2,
    h: 3.2,
    sp: 3.6,
    wai: 'big',
    dmg: 10,
    reach: 3,
    xp: 35,
    big: 1,
    dino: 1,
    snd: 'trike',
  },
  stego: {
    n: 'Estegossauro',
    hp: 100,
    w: 2,
    h: 3.4,
    sp: 2.8,
    wai: 'big',
    dmg: 9,
    reach: 3,
    xp: 30,
    big: 1,
    dino: 1,
    snd: 'stego',
  },
  ptero: {
    n: 'Pteranodonte',
    hp: 30,
    w: 1.4,
    h: 1,
    sp: 7,
    wai: 'flyer',
    fly: 1,
    dmg: 5,
    reach: 2.2,
    aggro: 26,
    xp: 15,
    dino: 1,
    snd: 'ptero',
  },
};
for (const k in WSPEC) {
  const s = WSPEC[k];
  SPEC[k] = Object.assign({ kind: 'wild', col: ['#888', '#999', '#777'] }, s, { ai: 'wild' });
  MOBPT[k] = s.n;
}
/* aranha nova: corpo com pelos, abdômen grande, 8 olhos e pernas articuladas apoiadas no chão */
function buildSpider() {
  const g = new THREE.Group(),
    u = g.userData,
    m = wmat(TEX.spider(), { side: THREE.DoubleSide }),
    ab = wmat(TEX.abdo());
  wE(g, m, 0xffffff, 0.32, 0.22, 0.34, 0, 0.55, 0.2, 14);
  wE(g, ab, 0xffffff, 0.46, 0.4, 0.56, 0, 0.68, -0.5, 16);
  const em = wmat(null);
  for (const [x, y, r] of [
    [-0.08, 0.66, 0.045],
    [0.08, 0.66, 0.045],
    [-0.17, 0.63, 0.035],
    [0.17, 0.63, 0.035],
    [-0.05, 0.72, 0.025],
    [0.05, 0.72, 0.025],
    [-0.13, 0.71, 0.022],
    [0.13, 0.71, 0.022],
  ])
    wE(g, em, 0xe02020, r, r, r, x, y, 0.5, 8);
  for (const s of [-1, 1]) {
    const f = wC(g, em, 0x1a0a0a, 0.04, 0.015, 0.18, s * 0.06, 0.47, 0.52, 6);
    f.rotation.x = 0.4;
  }
  u.sp = [];
  const PH = [0.55, 1.15, 1.85, 2.5];
  for (const sd of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const fem = wC(g, m, 0xffffff, 0.045, 0.04, 1, 0, 0, 0, 6),
        tib = wC(g, m, 0xffffff, 0.04, 0.022, 1, 0, 0, 0, 6);
      u.sp.push({ sd, k, phi: PH[k], fem, tib, ph: k % 2 === (sd > 0 ? 0 : 1) ? 0 : Math.PI });
    }
  return { g, legs: [], arms: [] };
}
const _Y = new THREE.Vector3(0, 1, 0),
  _va = new THREE.Vector3(),
  _vb = new THREE.Vector3(),
  _vc = new THREE.Vector3();
function seg(mesh, a, b) {
  _vc.subVectors(b, a);
  const L = Math.hypot(_vc.x, _vc.y, _vc.z) || 1;
  mesh.position.copy(a).addScaledVector(_vc, 0.5);
  mesh.quaternion.setFromUnitVectors(_Y, _vc.multiplyScalar(1 / L));
  mesh.scale.set(1, L, 1);
}
function spiderAnim(m, sp) {
  const u = m.g.userData;
  if (!u.sp) return;
  const w = m.wt * 2.2,
    mv = Math.min(1, sp * 0.6);
  for (const L of u.sp) {
    const hx = L.sd * Math.sin(L.phi),
      hz = Math.cos(L.phi),
      root = _va.set(L.sd * 0.2, 0.56, 0.25 - L.k * 0.13),
      p = Math.sin(w + L.ph),
      lift = Math.max(0, Math.cos(w + L.ph)) * 0.16 * mv;
    const knee = _vb.set(root.x + hx * 0.42, root.y + 0.38 + lift * 0.5, root.z + hz * 0.42 + p * 0.08 * mv);
    seg(L.fem, root, knee);
    const foot = _vc.clone().set(root.x + hx * 1.0, lift, root.z + hz * 1.0 + p * 0.22 * mv);
    seg(L.tib, knee, foot);
  }
}
const _buildMob7 = buildMob;
buildMob = function (type) {
  if (type === 'spider') return buildSpider();
  if (WILD[type]) {
    const g = new THREE.Group(),
      legs = [];
    WILD[type](g, legs, SPAWNOPT || {});
    return { g, legs, arms: [] };
  }
  return _buildMob7(type);
};
let SPAWNOPT = null;
const _spawnMob7 = spawnMob;
spawnMob = function (type, x, y, z, o) {
  SPAWNOPT = o || null;
  try {
    const m = _spawnMob7(type, x, y, z, o);
    if (m && o) {
      if (o.zoo) m.zoo = o.zoo;
      if (o.v != null) m.v = o.v;
    }
    if (m && WSPEC[type] && WSPEC[type].dino && type !== 'ptero') {
      m.g.scale.setScalar(1);
    }
    return m;
  } finally {
    SPAWNOPT = null;
  }
};
