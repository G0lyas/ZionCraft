'use strict';
/* ================= MINE LUIZ 25: LANTERNA (modo normal e zumbi) • no modo zumbi o sol não mata zumbi ================= */
/* lanterna de jogo de verdade: feixe com centro quente e forte, anel na borda e halo fraco em volta; a luz sai da mão (um pouco à direita
   e abaixo do olho) e acompanha a mira com um leve atraso, como uma lanterna segurada. Ilumina o terreno, as casas e os bichos/zumbis. */
const FLT = { on: false, p: new THREE.Vector3(), d: new THREE.Vector3(0, 0, -1), k: 0, fl: 0, btn: null };
const FLTU = {
  uFlP: { value: new THREE.Vector3() },
  uFlD: { value: new THREE.Vector3(0, 0, -1) },
  uFlI: { value: 0 },
};
/* gráfico baixo/mínimo (material simples): mesma lanterna */
(function () {
  try {
    const prev = matO.onBeforeCompile;
    matO.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(this, sh, r);
      Object.assign(sh.uniforms, FLTU);
      sh.vertexShader =
        'varying vec3 vFlW;varying vec3 vFlN;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvFlW=(modelMatrix*vec4(transformed,1.)).xyz;vFlN=normalize(mat3(modelMatrix)*normal);',
        );
      sh.fragmentShader =
        'uniform vec3 uFlP;uniform vec3 uFlD;uniform float uFlI;varying vec3 vFlW;varying vec3 vFlN;\n' +
        sh.fragmentShader.replace(
          '#include <envmap_fragment>',
          '#include <envmap_fragment>\nif(uFlI>.01){vec3 fl=uFlP-vFlW;float fd=length(fl)+.001;vec3 ld=fl/fd;float cs=dot(-ld,uFlD);float cone=smoothstep(.905,.975,cs)*.9+smoothstep(.76,.92,cs)*.2+.12*exp(-pow((cs-.93)*80.,2.));\n#ifdef USE_MAP\nvec3 flT=texelColor.rgb;\n#else\nvec3 flT=diffuseColor.rgb;\n#endif\noutgoingLight+=flT*vec3(1.,.95,.86)*uFlI*cone*4.2/(1.+fd*fd*.04)*(.12+.88*max(dot(normalize(vFlN),ld),0.));}',
        );
    };
    matO.customProgramCacheKey = () => 'fl17';
    matO.needsUpdate = true;
  } catch (e) {
    console.warn('lanterna basica', e);
  }
})();
function flSet(on, quiet) {
  FLT.on = !!on;
  if (FLT.on) FLT.fl = 0.18;
  if (!quiet && AC) {
    try {
      tone(2300, 0.012, 'square', 0.05);
      tone(1200, 0.025, 'square', 0.035, 0.012);
    } catch (e) {}
  }
  if (FLT.btn) {
    FLT.btn.style.background = FLT.on ? 'rgba(255,240,170,.55)' : 'rgba(0,0,0,.35)';
    FLT.btn.style.boxShadow = FLT.on ? '0 0 14px 4px rgba(255,235,160,.6)' : 'none';
  }
  if (!quiet) toast(FLT.on ? '🔦 Lanterna ligada' : '🔦 Lanterna desligada');
}
function flUI() {
  if (FLT.btn) return;
  const b = document.createElement('div');
  b.id = 'fl17';
  b.className = 'tb';
  b.textContent = '🔦';
  b.style.cssText =
    'position:fixed;left:max(140px,calc(128px + env(safe-area-inset-left)));top:max(10px,env(safe-area-inset-top));width:52px;height:52px;z-index:12;display:none;align-items:center;justify-content:center;font-size:25px;border-radius:50%;background:rgba(0,0,0,.35);border:2px solid rgba(255,245,200,.75);pointer-events:auto;touch-action:none';
  document.body.appendChild(b);
  FLT.btn = b;
  b.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    flSet(!FLT.on);
  });
  try {
    if (!HUDIDS.some((h) => h[0] === 'fl17')) HUDIDS.push(['fl17', 'Lanterna']);
    hudApply();
  } catch (e) {}
}
addEventListener('keydown', (e) => {
  if (
    e.code === 'KeyT' &&
    G.run &&
    !G.ui &&
    !G.paused &&
    !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))
  ) {
    flSet(!FLT.on);
  }
});
const _flV = new THREE.Vector3(),
  _flR = new THREE.Vector3(),
  _flU = new THREE.Vector3();
function flTick(dt) {
  flUI();
  if (FLT.btn) _sty(FLT.btn, 'display', G.run && !G.ui ? 'flex' : 'none');
  if (!G.run || P.dead) {
    FLT.k = 0;
  } else {
    /* liga com uma piscadinha da lâmpada, depois fica firme */ let tk = FLT.on ? 1 : 0;
    if (FLT.on && FLT.fl > 0) {
      FLT.fl -= dt;
      tk = FLT.fl > 0.12 ? 0.15 : FLT.fl > 0.07 ? 0.8 : FLT.fl > 0.03 ? 0.35 : 1;
    }
    FLT.k += (tk - FLT.k) * Math.min(1, dt * (FLT.on ? 30 : 18));
  }
  if (typeof CAM === 'undefined' || !CAM) return;
  CAM.getWorldPosition(_flV);
  CAM.getWorldDirection(_flR);
  /* a luz acompanha a mira com um pequeno atraso (mão segurando) */ const a = Math.min(1, dt * 14);
  FLT.d.lerp(_flR, a).normalize();
  _flU.set(0, 1, 0);
  const rt = new THREE.Vector3().crossVectors(_flR, _flU).normalize();
  FLT.p.copy(_flV).addScaledVector(rt, 0.22).addScaledVector(_flU, -0.16);
  const day = typeof daylight === 'function' ? daylight() : 0;
  const I = FLT.k * (1.05 - 0.55 * day);
  FLTU.uFlP.value.copy(FLT.p);
  FLTU.uFlD.value.copy(FLT.d);
  FLTU.uFlI.value = I;
  try {
    if (FX && FX.U && FX.U.uFlP) {
      FX.U.uFlP.value.copy(FLT.p);
      FX.U.uFlD.value.copy(FLT.d);
      FX.U.uFlI.value = I;
    }
  } catch (e) {}
}
/* bichos e zumbis no feixe ficam iluminados também */
function flAt(x, y, z) {
  if (FLTU.uFlI.value < 0.01) return 0;
  const dx = x - FLT.p.x,
    dy = y - FLT.p.y,
    dz = z - FLT.p.z,
    d = Math.hypot(dx, dy, dz) + 0.001;
  const cs = (dx * FLT.d.x + dy * FLT.d.y + dz * FLT.d.z) / d;
  const sm = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return (
    (FLTU.uFlI.value * (sm(0.905, 0.975, cs) * 0.9 + sm(0.76, 0.92, cs) * 0.2) * 4.2) / (1 + d * d * 0.04)
  );
}
const _tm17 = tintMob;
tintMob = function (m) {
  _tm17(m);
  if (FLTU.uFlI.value < 0.01 || m.hurt > 0) return;
  const k = flAt(m.x, m.y + (m.h || 1.8) * 0.6, m.z);
  if (k < 0.02) return;
  const add = Math.min(1.1, k * 0.45);
  m.g.traverse((o) => {
    if (o.userData.t) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const x of ms) {
        if (!x || !x.color) continue;
        const c = x.color;
        c.setRGB(Math.min(1.6, c.r + add), Math.min(1.6, c.g + add * 0.96), Math.min(1.6, c.b + add * 0.88));
      }
    }
  });
};
/* a arma/braço na mão também recebe a luz que volta da lanterna à noite */
const _gt17 = gtint;
gtint = function (bv) {
  return _gt17(
    Math.min(
      1,
      bv + (FLT.k > 0.05 ? 0.28 * FLT.k * (1 - (typeof daylight === 'function' ? daylight() : 1)) : 0),
    ),
  );
};

/* ---------- MODO ZUMBI: o sol não mata mais os zumbis (nem queima nenhum monstro) ---------- */
/* (as linhas do jogo que queimavam no sol foram ajustadas no próprio código; aqui só garante que fogo antigo apague) */
function zNoSun() {
  if (!G.zm) return;
  for (const m of MOBS) {
    if (m.zv || (SPEC[m.type] && SPEC[m.type].host)) {
      m.burn = 0;
      if (m.burnT) m.burnT = 0;
    }
  }
}

const _mt17 = monTick;
monTick = function (dt) {
  _mt17(dt);
  MXsafe(() => {
    flTick(dt);
    zNoSun();
  }, 'lanterna');
};

/* ================= MINE LUIZ 26: helicóptero só se você ativar • tocar no item do baú manda direto pro inventário/mochila • nome Mine Luiz ================= */
/* ---------- helicópteros: desligados por padrão nos dois modos (liga em Configurações ou MOD › Quantidades) ---------- */
if (!CFG.__h18) {
  CFG.__h18 = 1;
  CFG.dHelis = 0;
  saveCfg();
}
function heliClear() {
  try {
    for (let i = AIR2.length - 1; i >= 0; i--) {
      const A = AIR2[i];
      if (A.kind !== 'heli') continue;
      SC.remove(A.g);
      if (A.sl) {
        SC.remove(A.sl.g);
        SC.remove(A.sl.sp);
      }
      if (A.snd) {
        try {
          if (A.snd.stop) A.snd.stop();
          else {
            A.snd.n && A.snd.n.stop();
            A.snd.o && A.snd.o.stop();
            A.snd.lfo && A.snd.lfo.stop();
          }
        } catch (e) {}
      }
      AIR2.splice(i, 1);
    }
  } catch (e) {}
}
function heliRow18() {
  const s = $('sSet');
  if (!s || s.querySelector('.hl18')) return;
  const box = s.querySelector('.fl16');
  if (!box) return;
  const d = document.createElement('label');
  d.className = 'hl18';
  d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px';
  d.innerHTML = '🚁 Helicópteros voando no céu<input type="checkbox" id="hl18">';
  box.appendChild(d);
  const c = $('hl18');
  c.checked = +(CFG.dHelis || 0) > 0;
  c.onchange = () => {
    CFG.dHelis = c.checked ? 1 : 0;
    saveCfg();
    const q = $('q_dHelis');
    if (q) {
      q.value = CFG.dHelis;
      const b = $('q_dHelisV');
      if (b) b.textContent = CFG.dHelis;
    }
    if (!c.checked) heliClear();
    toast(c.checked ? '🚁 Helicópteros ativados' : '🚁 Helicópteros desativados');
  };
}
let hl18T = 0;
function heliTick18(dt) {
  hl18T -= dt;
  if (hl18T > 0) return;
  hl18T = 0.5;
  const c = $('hl18');
  if (c && document.activeElement !== c) c.checked = +(CFG.dHelis || 0) > 0;
  if (+(CFG.dHelis || 0) <= 0 && AIR2.some((a) => a.kind === 'heli')) heliClear();
}

/* ---------- baú: tocou no item, ele vai sozinho pro inventário (e o que não couber vai pra mochila no modo zumbi) ---------- */
function stowStack(s, toBag) {
  let n = s.n;
  const ms = maxStack(s.id),
    stk = ms > 1;
  const fill = (arr, i0, i1) => {
    if (stk)
      for (let i = i0; i < i1 && n > 0; i++) {
        const t = arr[i];
        if (t && t.id === s.id && t.n < ms) {
          const a = Math.min(n, ms - t.n);
          t.n += a;
          n -= a;
        }
      }
    for (let i = i0; i < i1 && n > 0; i++) {
      if (!arr[i]) {
        const a = Math.min(n, ms);
        arr[i] = { id: s.id, n: a, d: s.d };
        n -= a;
      }
    }
  };
  fill(P.inv, 0, 36);
  if (n > 0 && toBag && P.zs && P.zs.bagSlots) fill(P.zs.bagSlots, 0, P.zs.bagSlots.length);
  return n;
}
function chestTake(idx) {
  const sl = UI.ent.slots,
    s = sl[idx];
  if (!s) return false;
  const bag = !!(G.zm && P.zs && P.zs.bag && !UI.ent.bag);
  const before = s.n,
    left = stowStack(s, bag);
  if (left <= 0) sl[idx] = null;
  else s.n = left;
  if (left === before) {
    toast(bag ? '🎒 Inventário e mochila cheios' : '🎒 Inventário cheio');
    return false;
  }
  hudKey = '';
  return true;
}
const _cs18 = clickSlot;
clickSlot = function (sl, btn) {
  try {
    if (UI.type === 'chest' && UI.ent && UI.ent.slots && !UI.cur && btn !== 2 && !UI.split) {
      const s = sl.get();
      const i = s ? UI.ent.slots.indexOf(s) : -1;
      if (i >= 0) {
        chestTake(i);
        return;
      }
    }
  } catch (e) {}
  return _cs18.apply(this, arguments);
};
const _rui18 = renderUI;
renderUI = function () {
  _rui18.apply(this, arguments);
  MXsafe(() => {
    if (UI.type !== 'chest' || !UI.ent || !UI.ent.slots) return;
    const box = $('uiBox'),
      bars = box.querySelectorAll('.rw'),
      bar = bars[bars.length - 1];
    if (!bar) return;
    const b = document.createElement('button');
    b.className = 'btn mini pri';
    b.textContent = '📥 Pegar tudo';
    b.onclick = () => {
      SND.click();
      let any = 0;
      UI.ent.slots.forEach((s, i) => {
        if (s && chestTake(i)) any = 1;
      });
      renderUI();
    };
    bar.insertBefore(b, bar.firstChild);
    const h = box.querySelector('h3');
    if (h && !h.querySelector('small')) {
      const sm = document.createElement('small');
      sm.style.cssText = 'display:block;font-size:12px;opacity:.75;font-weight:normal';
      sm.textContent =
        'Toque num item para mandar direto pro inventário' +
        (G.zm && P.zs && P.zs.bag && !UI.ent.bag ? ' (o que não couber vai pra mochila)' : '') +
        ' · segure para pegar metade';
      h.appendChild(sm);
    }
  }, 'bau18');
};

const _mt18 = monTick;
monTick = function (dt) {
  _mt18(dt);
  MXsafe(() => {
    heliRow18();
    heliTick18(dt);
  }, 'heli18');
};

/* ---- reflexo da água: a própria água não entra no espelho (evita erro de vídeo "feedback loop" a cada quadro) ---- */
(function () {
  try {
    const _rp = FX.reflPass;
    FX.reflPass = function () {
      const hid = [];
      try {
        for (const ch of chunks.values()) {
          const g = ch.mesh;
          if (!g) continue;
          for (const o of g.children)
            if (o.userData.k === 'w' && o.visible) {
              o.visible = false;
              hid.push(o);
            }
        }
      } catch (e) {}
      try {
        return _rp.apply(this, arguments);
      } finally {
        for (const o of hid) o.visible = true;
      }
    };
  } catch (e) {}
})();
