'use strict';
/* ================= MINE LUIZ 30: correções — blocos invisíveis, sons robóticos, som do modo zumbi, sons das armas (sniper) ================= */

/* ---------- 1) BLOCOS INVISÍVEIS: partes vazias dos objetos (ar em volta do semáforo, acima do carro...) não viram bloco ---------- */
const _pmb21 = pmBoxes;
pmBoxes = function (enc) {
  const r = _pmb21(enc);
  if (!r) return r;
  if (r.length === 1 && r[0][3] - r[0][0] < 0.03 && r[0][4] - r[0][1] < 0.03) return EMPTY21;
  return r;
};
const EMPTY21 = [];
const _cells21 = cellsOf;
cellsOf = function (it) {
  return _cells21(it).filter((c) => pmBoxes(c[3]).length > 0);
};
PCELL.clear();
PLOT.clear();
(function () {
  const bd = BD[PCAR];
  if (!bd) return;
  const base = bd.boxes;
  bd.dyn = function (wx, y, wz, m) {
    if (ZV20()) {
      const e = propAt(wx, y, wz);
      if (e != null) return pmBoxes(e) || base;
    }
    return base;
  };
})();
/* limpa as células vazias que já tinham sido salvas no mundo */
function propClean(ch) {
  if (!ch || !ch.d || !ZV20()) return;
  const d = ch.d,
    ox = ch.cx * 16,
    oz = ch.cz * 16;
  let n = 0;
  for (let i = 0; i < d.length; i++) {
    if (d[i] !== PCAR) continue;
    const x = ox + (i & 15),
      z = oz + ((i >> 4) & 15),
      y = i >> 8;
    const e = propAt(x, y, z);
    if (e != null && !pmBoxes(e).length) {
      d[i] = 0;
      n++;
    }
  }
  if (n && ch.mesh) remesh(ch);
}
const _gc21 = genChunk;
genChunk = function () {
  const ch = _gc21.apply(this, arguments);
  try {
    propClean(ch);
  } catch (e) {}
  return ch;
};
setInterval(() => {
  if (!G.run || !ZV20()) return;
  try {
    for (const ch of chunks.values())
      if (!ch.__pc21) {
        ch.__pc21 = 1;
        propClean(ch);
      }
  } catch (e) {}
}, 3000);

/* ---------- 2) SOM DO MODO ZUMBI: só natureza morta (vento, folhas, chuva, água) e os zumbis ---------- */
deadNature = function (dt) {
  const T = AC.currentTime,
    set = (b, v, tc) => b && b.g.gain.setTargetAtTime(v, T, tc || 0.8);
  const under = ENV && ENV.under,
    night = mxNight();
  DN.gust = Math.max(0, DN.gust - dt * 0.12);
  DN.t.gust -= dt;
  if (DN.t.gust <= 0) {
    DN.t.gust = rr(5, 14);
    DN.gust = rr(0.5, 1);
  }
  const w = (under ? 0.04 : 0.1) + DN.gust * (under ? 0.05 : 0.2);
  set(NAT.wind, w * CFG.amb, 1.4);
  if (NAT.wind) NAT.wind.fl.frequency.setTargetAtTime(260 + DN.gust * 420, T, 1.5);
  set(NAT.whi, (under ? 0.005 : 0.02 + DN.gust * 0.04) * CFG.amb, 1.2);
  set(NAT.cic, 0, 0.3);
  set(NAT.surf, (ENV && ENV.water > 6 ? 0.08 : 0) * CFG.amb, 2);
  if (under) return;
  /* folhas secas arrastando no vento (ruído natural, sem tom) */ DN.t.leaf -= dt;
  if (DN.t.leaf <= 0) {
    DN.t.leaf = rr(3, 8);
    burst(rr(0.6, 1.4), rr(2500, 4200), 0.8, 0.015 + DN.gust * 0.025, 0, 'bandpass', AMBG);
  }
  /* gemidos de zumbis ao longe (gravação de verdade, nada sintetizado) */ DN.t.moan -= dt;
  if (DN.t.moan <= 0) {
    DN.t.moan = rr(night ? 7 : 12, night ? 18 : 30);
    const a = rr(0, 6.28),
      dd = rr(20, 34);
    zFarMoan(P.x + Math.cos(a) * dd, P.z + Math.sin(a) * dd, dd);
  }
};
function zFarMoan(x, z, dd) {
  const key = pick(['zombie.say1', 'zombie.say2', 'zombie.say3']),
    buf = ZUS.list.length ? ZUS.list[Math.floor(Math.random() * ZUS.list.length)] : SMP[key];
  if (!buf || !AC) return;
  const T = AC.currentTime + 0.02,
    s = AC.createBufferSource();
  s.buffer = buf;
  s.playbackRate.value = rr(0.84, 0.98);
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = rr(900, 1600);
  const g = AC.createGain(),
    v = 0.22 * (CFG.mobv == null ? 1 : CFG.mobv) * Math.min(1, 14 / dd);
  g.gain.value = v;
  const pn = AC.createStereoPanner ? AC.createStereoPanner() : null;
  s.connect(lp);
  lp.connect(g);
  if (pn) {
    const ang = Math.atan2(x - P.x, z - P.z) - P.yaw;
    pn.pan.value = Math.max(-1, Math.min(1, -Math.sin(ang)));
    g.connect(pn);
    pn.connect(MOBG);
  } else g.connect(MOBG);
  rsend(g, 0.55);
  s.start(T);
  s.stop(T + Math.min(4, buf.duration / s.playbackRate.value) + 0.05);
}
/* voz dos zumbis: gravação limpa, só com o tom de cada um e o abafado da distância (sem chiado, sem distorção, sem voz de robô) */
zVoiceRec = function (m, k, d) {
  if (!AC) return false;
  const user = ZUS.list.length ? ZUS.list : null;
  const key =
    k === 'die'
      ? 'zombie.die'
      : k === 'hurt'
        ? pick(['zombie.hurt1', 'zombie.hurt2'])
        : pick(['zombie.say1', 'zombie.say2', 'zombie.say3']);
  const vp = m.vp || (m.vp = {});
  if (vp.r21 == null) {
    vp.r21 = rr(0.86, 1.02) * (m.zv === 'brute' ? 0.88 : m.zv === 'runner' ? 1.06 : 1);
    vp.ui = Math.floor(Math.random() * 997);
  }
  const buf = user ? user[vp.ui % user.length] : SMP[key];
  if (!buf) return false;
  mobBus(m, d, 1.25);
  const dst = typeof MD !== 'undefined' && MD ? MD : MOBG;
  MD = null;
  const T = AC.currentTime + 0.01,
    s = AC.createBufferSource();
  s.buffer = buf;
  s.playbackRate.value =
    vp.r21 * (k === 'hurt' ? 1.06 : k === 'die' ? 0.94 : 1) * (1 + (Math.random() - 0.5) * 0.04);
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.max(1400, 9000 - d * 260);
  const lo = AC.createBiquadFilter();
  lo.type = 'lowshelf';
  lo.frequency.value = 220;
  lo.gain.value = m.zv === 'brute' ? 5 : 2.5;
  const out = AC.createGain();
  out.gain.value = k === 'die' ? 0.95 : k === 'hurt' ? 0.9 : 0.8;
  const dur = Math.min(user ? 6 : 4, buf.duration / s.playbackRate.value);
  s.connect(lo);
  lo.connect(lp);
  lp.connect(out);
  out.connect(dst);
  rsend(out, 0.22 + Math.min(0.3, d * 0.012));
  s.onended = () => {
    try {
      out.disconnect();
    } catch (e) {}
  };
  s.start(T);
  s.stop(T + dur + 0.02);
  return true;
};
const _zv21 = zVoice;
zVoice = function (m, k, d) {
  if (G.zm) {
    if (!AC) return;
    const dd = d != null ? d : Math.hypot(P.x - m.x, P.y - m.y, P.z - m.z);
    if (dd > (ALEVE.on ? 20 : 30)) return;
    if (!ZUS.loaded) zusLoad();
    zVoiceRec(m, k, dd);
    return;
  }
  return _zv21.apply(this, arguments);
};
/* sobreviventes falam sem "bip-bip": murmúrio de voz (ruído com formantes); no modo zumbi ficam quietos */
npcVoice = function (n, len) {
  if (!AC || G.zm) return;
  const kid = n.kind === 'kid',
    fem = n.fem,
    f = kid ? 1300 : fem ? 1000 : 720;
  for (let i = 0; i < Math.min(7, len / 7); i++)
    burst(0.09, f * (1 + (Math.random() - 0.5) * 0.3), 5, 0.05, i * 0.11, 'bandpass', SFXG);
};

/* ---------- 3) ARMAS: sons sem chiado de sintetizador; sniper com estrondo forte e eco ---------- */
function gpl(k, o) {
  const b = gunBuf(k);
  if (!b || !AC) return null;
  o = o || {};
  const t = AC.currentTime + (o.t0 || 0),
    s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = b;
  s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - 0.5) * 0.03);
  const v = o.v == null ? 1 : o.v;
  g.gain.setValueAtTime(v, t);
  let src = s;
  if (o.lp) {
    const f = AC.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = o.lp;
    s.connect(f);
    src = f;
  }
  const len = Math.min(b.duration / s.playbackRate.value, o.max || 99);
  if (o.max && o.max < b.duration) {
    g.gain.setValueAtTime(v, t + Math.max(0.02, len * 0.55));
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
  }
  src.connect(g);
  g.connect(SFXG);
  rsend(g, o.rev == null ? 0.3 : o.rev);
  s.start(t);
  s.stop(t + len + 0.03);
  return s;
}
function gunsWarm() {
  if (!AC || gunsWarm.ok) return;
  gunsWarm.ok = 1;
  try {
    gunBuf('snp');
    for (const k in GUNB) if (/s$/.test(k)) gunBuf(k);
  } catch (e) {}
}
const _gss21 = gunShotSnd;
gunShotSnd = function (g) {
  if (!AC) return;
  gunsWarm();
  if (g.sp) return _gss21(g);
  const v = g.v || 1,
    pist = g.cat === 'Pistolas' || g.cat === 'Revólveres';
  if (g.k === 'bolt' || g.cat === 'Precisão') {
    /* sniper: estalo forte + pancada grave + eco rolando pela cidade/floresta */
    const r = 0.96 + ((g.z || '').charCodeAt((g.z || 'a').length - 1) % 5) * 0.02;
    if (gpl('snp', { v: 1.45 * v, rate: r, max: 0.42, rev: 0.55 })) {
      burst(0.6, 140, 0.7, 0.75 * v, 0, 'lowpass', SFXG, 40, 0.6);
      burst(0.09, 2600, 0.8, 0.35 * v, 0, 'highpass', SFXG);
      gpl('snp', { v: 0.32 * v, rate: r * 0.94, t0: 0.34, lp: 1500, max: 0.5, rev: 0.95 });
      gpl('snp', { v: 0.14 * v, rate: r * 0.9, t0: 0.9, lp: 800, max: 0.6, rev: 1 });
      return;
    }
    if (gpl(g.shot, { v: 1.4 * v, max: 0.5, rev: 0.5 })) {
      burst(0.55, 140, 0.7, 0.7 * v, 0, 'lowpass', SFXG, 40, 0.6);
      gpl(g.shot, { v: 0.3 * v, t0: 0.35, lp: 1300, rev: 0.95 });
      return;
    }
  }
  if (gpl(g.shot, { v: v, rev: 0.32 })) {
    burst(pist ? 0.16 : 0.24, pist ? 260 : 170, 0.7, (pist ? 0.3 : 0.42) * v, 0, 'lowpass', SFXG, 55, 0.45);
    burst(0.45, 420, 0.4, 0.08 * v, 0.05, 'lowpass', SFXG, 120, 0.6);
    return;
  }
  /* sem gravação ainda carregada: estampido de ruído (nada de bip) */
  burst(0.05, 3200, 0.7, 0.55 * v, 0, 'highpass', SFXG);
  burst(0.3, 520, 0.6, 0.75 * v, 0, 'lowpass', SFXG, 70, 0.5);
  burst(0.5, 300, 0.4, 0.12 * v, 0.06, 'lowpass', SFXG, 90, 0.6);
};
addEventListener(
  'pointerdown',
  () => {
    if (AC && AC.state === 'running') gunsWarm();
  },
  { passive: true },
);

/* ================= MINE LUIZ 31: carregamento à prova de travar ================= */
/* pedaço que der erro ao montar não derruba o jogo (fica sem malha e tenta de novo mais tarde) */
const _mc22 = meshChunk;
meshChunk = function (ch) {
  try {
    return _mc22.apply(this, arguments);
  } catch (e) {
    console.warn('malha', ch && ch.cx, ch && ch.cz, e);
    if (ch) {
      ch.dirty = false;
      ch.remeshNow = false;
      ch.__mErr = (ch.__mErr || 0) + 1;
      if (ch.__mErr < 3)
        setTimeout(() => {
          if (chunks.get(ck(ch.cx, ch.cz)) === ch) ch.dirty = true;
        }, 4000);
    }
  }
};
/* pedaço que der erro ao gerar vira terreno simples em vez de travar o mundo */
const _gc22 = genChunk;
genChunk = function (cx, cz) {
  try {
    return _gc22.apply(this, arguments);
  } catch (e) {
    console.warn('gerar', cx, cz, e);
    try {
      const k = ck(cx, cz);
      if (chunks.has(k)) return chunks.get(k);
      const d = new Uint8Array(CS),
        hm = new Uint8Array(256);
      for (let z = 0; z < 16; z++)
        for (let x = 0; x < 16; x++) {
          let h = SEA + 1;
          try {
            h = heightAt(cx * 16 + x, cz * 16 + z);
          } catch (_) {}
          h = Math.max(2, Math.min(WH - 2, h | 0));
          for (let y = 0; y <= h; y++)
            d[x + z * 16 + y * 256] =
              y === 0 ? B.BEDROCK || B.STONE : y < h - 3 ? B.STONE : y < h ? B.DIRT : B.GRASS;
          hm[x + z * 16] = h;
        }
      const ch = { cx, cz, d, hm, mesh: null, dirty: true, mod: false };
      chunks.set(k, ch);
      return ch;
    } catch (e2) {
      return null;
    }
  }
};
/* se algo der errado no carregamento, entra no jogo mesmo assim */
function loadRescue(why) {
  try {
    console.warn('carregamento: entrando mesmo assim ->', why);
    if (!chunks.size) {
      show('sMenu');
      try {
        refreshMenu();
      } catch (e) {}
      toast('Não deu para abrir o mundo. Tente de novo.');
      return;
    }
    try {
      let y = Math.floor(P.y);
      if (!isFinite(y)) y = SEA + 10;
      let n = 0;
      while (n++ < WH && y < WH - 2 && boxHit({ x: P.x, y, z: P.z, w: 0.6, h: 1.8 })) y++;
      P.y = y;
    } catch (e) {}
    G.run = true;
    G.paused = false;
    G.ui = null;
    GFX.grace = performance.now() + 3000;
    show('none');
    $('hud').classList.add('on');
    if (coarse) {
      $('touch').classList.add('on');
      try {
        goFull();
      } catch (e) {}
    }
    document.body.classList.add('play');
    try {
      hudKey = '';
      renderHotbar();
      buildHeld(heldItem());
      heldKey = heldItem() ? heldItem().id : 0;
    } catch (e) {}
  } catch (e) {
    console.warn('resgate', e);
  }
}
const _sg22 = startGame;
startGame = async function (o) {
  let done = false;
  const wd = setTimeout(() => {
    if (!done && !G.run && document.getElementById('sLoad').classList.contains('on')) loadRescue('tempo');
  }, 30000);
  try {
    return await _sg22.apply(this, arguments);
  } catch (e) {
    if (!G.run) loadRescue(e);
    else console.warn('pós-carregar', e);
  } finally {
    done = true;
    clearTimeout(wd);
  }
};

window.__MX = { GUNS, GS, TOR, spawnTornado, endTornado, LENS, GCAT, CITY, goCity };

window.__VX = {
  updatePlayer,
  inp,
  travel,
  switchDim,
  findFrame,
  lightPortal,
  buildPortalAt,
  SPEC,
  trySpawnN,
  trySpawnX,
  updPortal,
  updFire,
  FBALLS,
  killMob,
  hurtMob,
  MOBAI,
  useLighter,
  genNether,
  G,
  P,
  CFG,
  chunks,
  MOBS,
  ents,
  genChunk,
  buildMesh,
  getB,
  setB,
  matchRecipe,
  give,
  breakBlock,
  placeBlock,
  startGame,
  raycast,
  moveBody,
  furnaceTick,
  biomeName,
  heightAt,
  heldItem,
  mineTime,
  updMobs,
  spawnMob,
  saveWorld,
  IDB,
  hurtPlayer,
  explode,
  daylight,
  openUI,
  closeUI,
  clickSlot,
  get UI() {
    return UI;
  },
  B,
  BD,
  IT,
  RC,
  inp,
  toast,
  manageChunks,
  setHot,
  updatePlayer,
  interact,
  get SEEDV() {
    return SEED;
  },
};
if (window.THREE) boot();

/* ================= MOBs: presença e animação idle mais naturais ================= */
const _updMobsVisual = updMobs;
updMobs = function (dt) {
  _updMobsVisual(dt);
  const t = performance.now() * 0.001;
  for (const m of MOBS) {
    if (!m || !m.g || m.dead) continue;
    if (!m.__idleVisual) {
      m.__idleVisual = { phase: Math.random() * 6.28, baseY: m.g.scale.y || 1 };
    }
    const ph = t * (m.s && m.s.sp > 0.8 ? 5.2 : 2.7) + m.__idleVisual.phase;
    const moving = Math.abs(m.vx || 0) + Math.abs(m.vz || 0) > 0.08;
    const breath = Math.sin(ph * (moving ? 1.7 : 1)) * (moving ? 0.008 : 0.018);
    m.g.scale.y = m.__idleVisual.baseY * (1 + breath);
    m.g.position.y += Math.sin(ph * (moving ? 2.4 : 1.2)) * (moving ? 0.012 : 0.022);
  }
};
