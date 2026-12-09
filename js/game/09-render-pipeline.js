'use strict';
/* ================= VOXELIA FX — pipeline de render (sombras, água, céu, bloom) ================= */
const FX = {
  on: false,
  post: false,
  q: 'auto',
  res: 'high',
  failed: 0,
  dead: false,
  ready: false,
  t: 0,
  wet: 0,
  expo: 1,
  rs: 1,
  evalT: 0,
  fr: 0,
  shEvery: 1,
  dusk: 0,
  rainv: 0,
  co: { x: 0, y: 0 },
  sea: 0,
  wvk: 0,
  bobW: 0,
  bobT: 0,
  land: 0,
  pvy: 0,
  wasG: true,
  cl: 0,
  PRE: {
    ultra: {
      sh: 2048,
      S: 44,
      taps: 8,
      bump: 1,
      bloom: 1,
      rays: 16,
      oct: 5,
      lv: 5,
      rs: 1,
      every: 1,
      amb: 140,
      refl: 0.55,
      rEvery: 1,
    },
    high: {
      sh: 1536,
      S: 40,
      taps: 5,
      bump: 1,
      bloom: 1,
      rays: 10,
      oct: 4,
      lv: 5,
      rs: 1,
      every: 1,
      amb: 110,
      refl: 0.42,
      rEvery: 2,
    },
    med: {
      sh: 1536,
      S: 36,
      taps: 3,
      bump: 1,
      bloom: 1,
      rays: 0,
      oct: 4,
      lv: 4,
      rs: 1,
      every: 2,
      amb: 60,
      refl: 0.3,
      rEvery: 2,
    },
    low: null,
  },
};
(function () {
  const _ce = console.error,
    _cw = console.warn;
  console.error = function () {
    try {
      if (/WebGLProgram|shader error|WebGLShader/i.test(String(arguments[0])))
        FX.failed = Math.max(FX.failed, 1);
    } catch (e) {}
    return _ce.apply(console, arguments);
  };
  console.warn = function () {
    try {
      if (
        FX.on &&
        FX.post &&
        /INVALID_FRAMEBUFFER|Framebuffer is incomplete|FRAMEBUFFER_INCOMPLETE/i.test(String(arguments[0]))
      )
        FX.failed = Math.max(FX.failed, 2);
    } catch (e) {}
    return _cw.apply(console, arguments);
  };
})();
const sstep = (a, b, x) => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
FX.matFor = (k) => (FX.on ? (k === 'o' ? FX.mT : FX.mW) : k === 'o' ? matO : matW);
FX.init = function () {
  const gl = R.getContext();
  FX.gl2 = !!R.capabilities.isWebGL2;
  FX.canHDR =
    FX.gl2 && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z),
    C = (r, g, b) => new THREE.Color(r, g, b);
  FX.v3 = V3(0, 0, 0);
  FX.v3b = V3(0, 0, 0);
  FX.L = V3(0, 1, 0);
  FX.sd = V3(0, 1, 0);
  FX.sunUV = new THREE.Vector2(0.5, 0.5);
  FX.U = {
    uTime: { value: 0 },
    uDirect: { value: 0 },
    uExposure: { value: 1 },
    uWind: { value: 1 },
    uAtlas: { value: ATLAS_TEX },
    uShadowMap: { value: null },
    uShadowMat: { value: new THREE.Matrix4() },
    uShadowOn: { value: 0 },
    uShadowTexel: { value: 1 / 1024 },
    uShadowBias: { value: 0.0006 },
    uShadowNB: { value: 0.1 },
    uBump: { value: 2.2 },
    uSunDir: { value: V3(0, 1, 0) },
    uSunCol: { value: V3(1, 1, 1) },
    uSkyAmb: { value: V3(0.3, 0.4, 0.6) },
    uGndAmb: { value: V3(0.1, 0.1, 0.1) },
    uCaveAmb: { value: V3(0.03, 0.03, 0.04) },
    uTorchCol: { value: V3(1, 0.58, 0.24) },
    uLampCol: { value: V3(1, 0.84, 0.62) },
    uLampK: { value: 1 },
    uFlP: { value: V3(0, 0, 0) },
    uFlD: { value: V3(0, 0, -1) },
    uFlI: { value: 0 },
    uFlicker: { value: 1 },
    uFogCol: { value: C(0.6, 0.8, 1) },
    uFogNear: { value: 40 },
    uFogFar: { value: 80 },
    uTop: { value: C(0.2, 0.4, 0.9) },
    uHor: { value: C(0.6, 0.8, 0.98) },
    uWet: { value: 0 },
    uDay: { value: 1 },
    uWaveAmp: { value: 1 },
    uSea: { value: 0 },
    uRain: { value: 0 },
    uSunDisc: { value: V3(1, 0.9, 0.7) },
    uSunAmt: { value: 1 },
    uStars: { value: 0 },
    uCloudCov: { value: 0.45 },
    uCloudDark: { value: 0 },
    uClouds: { value: 1 },
    uUnder: { value: 0 },
    uUnderCol: { value: V3(0.05, 0.15, 0.4) },
    uFlash: { value: 0 },
    uCamXZ: { value: new THREE.Vector2() },
    uCloudOff: { value: new THREE.Vector2() },
    uBoltPos: { value: V3(0, 100, 0) },
    uFxP: { value: V3(0, -100, 0) },
    uFxI: { value: 0 },
    uFxC: { value: V3(1, 0.6, 0.25) },
    uMoonPh: { value: 0.5 },
    uBoltI: { value: 0 },
    uBoltDir: { value: V3(0, 1, 0) },
    uRefl: { value: 0 },
    uReflOn: { value: 0 },
    uClipY: { value: -1000 },
    uWaterY: { value: SEA + 0.86 },
    tRefl: { value: null },
    uReflMat: { value: new THREE.Matrix4() },
    uReflH: { value: SEA + 0.86 },
    uSeaY: { value: SEA + 0.86 },
  };
  FX.fsScene = new THREE.Scene();
  FX.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  FX.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  FX.quad.frustumCulled = false;
  FX.fsScene.add(FX.quad);
  FX.shCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 260);
  /* partículas ambientes: poeira ao sol, vaga-lumes à noite */
  const N = 140,
    g = new THREE.BufferGeometry();
  FX.aP = new Float32Array(N * 3);
  FX.aS = new Float32Array(N);
  FX.aC = new Float32Array(N * 3);
  FX.aV = [];
  for (let i = 0; i < N; i++) {
    FX.aP[i * 3 + 1] = -999;
    FX.aV.push({ ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 0.8 });
  }
  g.setAttribute('position', new THREE.BufferAttribute(FX.aP, 3));
  g.setAttribute('aS', new THREE.BufferAttribute(FX.aS, 1));
  g.setAttribute('aC', new THREE.BufferAttribute(FX.aC, 3));
  FX.ambU = { uPx: { value: 600 } };
  FX.amb = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: FX.ambU,
      vertexShader: GL.ambV,
      fragmentShader: GL.ambF,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  FX.amb.frustumCulled = false;
  FX.amb.visible = false;
  SC.add(FX.amb);
  FX.ready = true;
  FX.setQuality(CFG.q || 'auto');
};
FX.setQuality = function (q, force) {
  if (FX.dead && !force) q = 'low';
  FX.q = q;
  const res = q === 'auto' ? (GFXSAFE && GFX_ORDER.includes(GFXSAFE) ? GFXSAFE : coarse ? 'med' : 'high') : q;
  FX.res = res;
  let p = FX.PRE[res];
  // Apenas dois modos: acompanhar a qualidade gráfica ou desligar.
  // Valores antigos de resolução (1024/2048/4096) são ignorados para que
  // as sombras sempre acompanhem o preset gráfico atual.
  if (p && CFG.shq === 'off') p = Object.assign({}, p, { sh: 0 });
  FX.pre = p;
  FX.dispose();
  if (!p) {
    FX.on = false;
    FX.post = false;
    if (FX.sky) FX.sky.visible = false;
    if (FX.amb) FX.amb.visible = false;
    R.setRenderTarget(null);
    R.autoClear = true;
    FX.applyMats();
    return;
  }
  FX.on = true;
  FX.post = !!(FX.canHDR && p.bloom && !FX.noPost);
  FX.rs = p.rs;
  FX.shEvery = p.every;
  const U = FX.U,
    dfn = { SH_TAPS: p.taps, CLOUD_OCT: p.oct, RAYS: p.rays };
  if (p.bump) dfn.BUMP = 1;
  if (res === 'ultra' || res === 'high' || res === 'med') {
    dfn.VOLC = 1;
    dfn.VOLN = res === 'ultra' ? 22 : res === 'high' ? 14 : 8;
  }
  const mk = (o) =>
    new THREE.ShaderMaterial(Object.assign({ uniforms: U, defines: Object.assign({}, dfn) }, o));
  FX.mT = mk({ vertexShader: GL.terrV, fragmentShader: GL.terrF, extensions: { derivatives: true } });
  FX.mW = mk({
    vertexShader: GL.watV,
    fragmentShader: GL.watF,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  FX.mS = mk({ vertexShader: GL.skyV, fragmentShader: GL.skyF, side: THREE.BackSide, depthWrite: false });
  FX.dT = mk({ vertexShader: GL.depthTV, fragmentShader: GL.depthTF });
  FX.dM = new THREE.ShaderMaterial({ vertexShader: GL.depthMV, fragmentShader: GL.depthMF });
  if (!FX.sky) {
    FX.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), FX.mS);
    FX.sky.renderOrder = -10;
    FX.sky.frustumCulled = false;
    SC.add(FX.sky);
  } else FX.sky.material = FX.mS;
  FX.sky.visible = true;
  FX.rtSh = new THREE.WebGLRenderTarget(Math.max(64, p.sh), Math.max(64, p.sh), {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: true,
    stencilBuffer: false,
  });
  FX.rtSh.texture.generateMipmaps = false;
  U.uShadowMap.value = FX.rtSh.texture;
  {
    const SH = Math.max(64, p.sh);
    U.uShadowTexel.value = 1 / SH;
    U.uShadowNB.value = ((2 * p.S) / SH) * 2.2;
    U.uShadowBias.value = 0.0005 + (p.S / SH) * 0.004;
  }
  U.uBump.value = 2.2;
  if (FX.post) {
    const V2 = () => new THREE.Vector2(),
      T0 = () => ({ value: null });
    const PM = (frag, uni, ex) =>
      new THREE.ShaderMaterial(
        Object.assign(
          {
            uniforms: uni,
            vertexShader: GL.fsV,
            fragmentShader: frag,
            depthTest: false,
            depthWrite: false,
            defines: { RAYS: p.rays },
          },
          ex || {},
        ),
      );
    FX.pB = PM(GL.bright, { tSrc: T0(), uTexel: { value: V2() }, uThr: { value: 1.05 } });
    FX.pD = PM(GL.down, { tSrc: T0(), uTexel: { value: V2() } });
    FX.pU = PM(
      GL.up,
      { tSrc: T0(), uTexel: { value: V2() }, uW: { value: 1 } },
      { blending: THREE.AdditiveBlending, transparent: true },
    );
    FX.pC = PM(GL.comp, {
      tScene: T0(),
      tBloom: T0(),
      uBloom: { value: 0.22 },
      uRay: { value: 0 },
      uUnder: { value: 0 },
      uSat: { value: 1.1 },
      uSunUV: { value: FX.sunUV },
      uSunCol: { value: FX.U.uSunCol.value },
      uTint: { value: new THREE.Vector3(1, 1, 1) },
      uTime: U.uTime,
      uDirect: { value: 0 },
      uExposure: U.uExposure,
    });
    FX.pF = PM(GL.fxaa, { tSrc: T0(), uRes: { value: V2() } });
    FX.alloc();
  }
  FX.applyMats();
};
FX.applyMats = function () {
  for (const ch of chunks.values())
    if (ch.mesh)
      ch.mesh.children.forEach((m) => {
        m.material = FX.matFor(m.userData.k || 'o');
      });
};
FX.dispose = function () {
  ['mT', 'mW', 'mS', 'dT', 'dM', 'pB', 'pD', 'pU', 'pC', 'pF'].forEach((k) => {
    if (FX[k]) {
      FX[k].dispose();
      FX[k] = null;
    }
  });
  ['rtSh', 'rtS', 'rtL', 'rtR'].forEach((k) => {
    if (FX[k]) {
      FX[k].dispose();
      FX[k] = null;
    }
  });
  if (FX.rtB) {
    FX.rtB.forEach((r) => r.dispose());
    FX.rtB = null;
  }
};
FX.alloc = function () {
  if (!FX.post) return;
  ['rtS', 'rtL', 'rtR'].forEach((k) => {
    if (FX[k]) {
      FX[k].dispose();
      FX[k] = null;
    }
  });
  if (FX.rtB) {
    FX.rtB.forEach((r) => r.dispose());
    FX.rtB = null;
  }
  const sz = R.getDrawingBufferSize(FX._sz || (FX._sz = new THREE.Vector2()));
  const w = Math.max(8, Math.floor(sz.x * FX.rs)),
    h = Math.max(8, Math.floor(sz.y * FX.rs));
  FX.W = w;
  FX.H = h;
  const mk = (w, h, type, depth) =>
    new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type,
      depthBuffer: !!depth,
      stencilBuffer: false,
    });
  FX.rtS = mk(w, h, THREE.HalfFloatType, true);
  FX.rtL = mk(w, h, THREE.UnsignedByteType, false);
  const rf = FX.pre.refl || 0;
  FX.rtR =
    rf > 0
      ? mk(Math.max(16, Math.floor(w * rf)), Math.max(16, Math.floor(h * rf)), THREE.HalfFloatType, true)
      : null;
  FX.U.tRefl.value = FX.rtR ? FX.rtR.texture : null;
  FX.U.uReflOn.value = 0;
  FX.rOk = false;
  FX.wvP = false;
  FX.rtB = [];
  let bw = w,
    bh = h;
  for (let i = 0; i < FX.pre.lv; i++) {
    bw = Math.max(2, bw >> 1);
    bh = Math.max(2, bh >> 1);
    FX.rtB.push(mk(bw, bh, THREE.HalfFloatType, false));
  }
};
FX.resize = function () {
  if (!FX.ready || !FX.on) return;
  FX.alloc();
};
/* ---- atualização por quadro: luz, atmosfera, clima ---- */
function FXupd(dt, zen, hor, day, dusk, sx, sy, fgv, hw, under, cold) {
  if (!FX.ready || !FX.on) return;
  const U = FX.U,
    W = G.wx;
  FX.t += dt;
  FX.dusk = dusk;
  U.uTime.value = FX.t;
  const sd = FX.sd.set(sx, sy, 0.25).normalize();
  U.uSunDir.value.copy(sd);
  const sunUp = sy > -0.06,
    L = FX.L;
  if (sunUp) L.copy(sd);
  else L.copy(sd).negate();
  const wxm = (W.storm ? 0.2 : W.rain ? 0.38 : 1) * (1 - fgv * 0.45);
  let I, cr, cg, cb;
  if (sunUp) {
    const warm = 1 - clamp(sy * 3, 0, 1);
    I = sstep(-0.06, 0.2, sy) * 2.2 * wxm;
    cr = 1;
    cg = 0.93 - 0.5 * warm;
    cb = 0.82 - 0.72 * warm;
  } else {
    const mk = 0.5 + 0.5 * Math.cos(((U.uMoonPh ? U.uMoonPh.value : 0.5) - 0.5) * 6.2832);
    I = 0.36 * clamp((-sy - 0.04) / 0.25, 0, 1) * (W.rain ? 0.45 : 1) * (0.3 + 0.7 * mk);
    cr = 0.5;
    cg = 0.62;
    cb = 1;
  }
  FX.Lint = I;
  const fl = W.flash > 0 ? W.flash : 0;
  U.uSunCol.value.set(cr * I + fl * 0.3, cg * I + fl * 0.3, cb * I + fl * 0.4);
  const lin = (c) => c ** 2.2;
  U.uSkyAmb.value.set(
    Math.max(lin(zen.r * 0.5 + hor.r * 0.5) * 1.05, 0.01) + fl * 0.7,
    Math.max(lin(zen.g * 0.5 + hor.g * 0.5) * 1.05, 0.014) + fl * 0.75,
    Math.max(lin(zen.b * 0.5 + hor.b * 0.5) * 1.05, 0.032) + fl * 0.9,
  );
  U.uGndAmb.value.set(0.26 * day * 0.6 + 0.006, 0.22 * day * 0.6 + 0.007, 0.16 * day * 0.6 + 0.01);
  U.uCaveAmb.value.set(0.03, 0.032, 0.045);
  U.uTorchCol.value.set(1, 0.56, 0.22);
  U.uLampK.value = G.dim ? 0 : 1;
  U.uLampCol.value.set(1, 0.71, 0.43);
  U.uFlicker.value =
    0.93 + 0.04 * Math.sin(FX.t * 13.1) + 0.025 * Math.sin(FX.t * 27.3 + 1.7) + (Math.random() - 0.5) * 0.03;
  U.uFogCol.value.copy(hw ? WATERC : hor);
  U.uFogNear.value = SC.fog.near;
  U.uFogFar.value = SC.fog.far;
  U.uTop.value.copy(zen);
  U.uHor.value.copy(hor);
  U.uDay.value = day;
  const wetT = W.rain && !cold ? 1 : 0;
  FX.wet += (wetT - FX.wet) * Math.min(1, dt * (wetT ? 0.12 : 0.04));
  U.uWet.value = FX.wet;
  U.uWind.value = 1 + (W.storm ? 2.2 : W.rain ? 0.8 : 0) + (W.wind || 0) * 2.4;
  {
    const seaT = G.dim ? 0 : W.storm ? 1 : W.rain ? 0.4 : 0;
    FX.sea += (seaT - FX.sea) * (1 - Math.exp(-dt * (seaT > FX.sea ? 0.13 : 0.05)));
    U.uSea.value = FX.sea;
  }
  U.uWaveAmp.value = 1 + (W.storm ? 1.1 : W.rain ? 0.5 : 0);
  U.uRain.value = W.rain && !cold ? (W.storm ? 1 : 0.7) : 0;
  U.uSunDisc.value.set(1, 0.9 - dusk * 0.35, 0.7 - dusk * 0.5);
  U.uSunAmt.value = clamp(day * 0.55 + dusk * 1.25, 0, 1.3) * (W.rain ? 0.2 : 1) * (1 - fgv * 0.6);
  U.uStars.value = clamp(1 - day * 1.6, 0, 0.9) * (W.rain ? 0 : 1);
  U.uCloudCov.value = clamp(
    (W.storm ? 0.95 : W.rain ? 0.8 : W.cloudy ? 0.76 : 0.45) + fgv * 0.1 + (W.wind || 0) * 0.06,
    0,
    1,
  );
  U.uCloudDark.value = W.storm ? 0.9 : W.rain ? 0.55 : 0;
  U.uClouds.value = CFG.clouds ? 1 : 0;
  U.uUnder.value = hw ? 1 : 0;
  U.uFlash.value = fl;
  FX.co.x += dt * (1.2 + (W.storm ? 4 : 0) + (W.wind || 0) * 7);
  FX.co.y += dt * 0.5;
  U.uCloudOff.value.set(FX.co.x, FX.co.y);
  U.uCamXZ.value.set(P.x, P.z);
  /* exposição automática: olho se adapta à noite e a lugares fechados */
  const tgt = G.dim === 1 ? 1.25 : lerp(2.3, 0.78, Math.pow(day, 0.45)) * (under ? 1.22 : 1);
  FX.expo += (tgt - FX.expo) * (1 - Math.exp(-dt * 1.4));
  U.uExposure.value = FX.expo;
  FX.rainv = W.rain ? 1 : 0;
  {
    const bl = BOLTL;
    U.uBoltI.value = bl.i > 0.01 ? bl.i * 7 : 0;
    U.uBoltPos.value.set(bl.p[0], bl.p[1], bl.p[2]);
    U.uBoltDir.value
      .set(bl.p[0] - CAM.position.x, bl.p[1] - CAM.position.y, bl.p[2] - CAM.position.z)
      .normalize();
  }
  if (G.dim === 1) {
    U.uSunCol.value.set(0, 0, 0);
    U.uSkyAmb.value.set(0.46, 0.155, 0.11);
    U.uGndAmb.value.set(0.24, 0.085, 0.058);
    U.uCaveAmb.value.set(0.16, 0.055, 0.04);
    U.uSunAmt.value = 0;
    U.uStars.value = 0;
    U.uClouds.value = 0;
    U.uWet.value = 0;
    U.uTorchCol.value.set(1, 0.5, 0.2);
    FX.Lint = 0;
    U.uFogCol.value.set(0.3, 0.06, 0.04);
  }
  FXamb(dt, day, under, hw, cold);
}
function FXamb(dt, day, under, hw, cold) {
  const p = FX.pre,
    N = Math.min(p.amb, FX.aV.length),
    W = G.wx;
  const mode = G.dim || hw || under || cold || W.rain || !G.run ? 0 : day > 0.35 ? 1 : day < 0.3 ? 2 : 0;
  FX.amb.visible = mode > 0;
  if (!mode) {
    FX.aMode = 0;
    return;
  }
  const pos = FX.aP,
    sz = FX.aS,
    col = FX.aC,
    t = FX.t;
  const n = mode === 1 ? N : Math.floor(N * 0.55);
  FX.amb.geometry.setDrawRange(0, N);
  if (FX.aMode !== mode) {
    FX.aMode = mode;
    for (let i = 0; i < N; i++) pos[i * 3 + 1] = -999;
  }
  const wind = 0.3 + (W.storm ? 1 : 0);
  for (let i = 0; i < N; i++) {
    const v = FX.aV[i];
    if (i >= n) {
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0;
      continue;
    }
    let x = pos[i * 3],
      y = pos[i * 3 + 1],
      z = pos[i * 3 + 2];
    if (y < -900 || Math.abs(x - P.x) > 15 || Math.abs(z - P.z) > 15 || y > P.y + 14) {
      const nx = P.x + rr(-14, 14),
        nz = P.z + rr(-14, 14),
        sy = surfaceY(Math.floor(nx), Math.floor(nz));
      if (sy < 0) {
        pos[i * 3 + 1] = -999;
        continue;
      }
      x = nx;
      z = nz;
      y = sy + (mode === 2 ? rr(0.4, 2.4) : rr(0.5, 4));
    }
    if (mode === 1) {
      x += (wind * 0.6 + Math.sin(t * 0.5 + v.ph) * 0.25) * dt * v.sp;
      y += Math.sin(t * 0.7 + v.ph * 2) * 0.12 * dt;
      z += Math.cos(t * 0.4 + v.ph) * 0.2 * dt;
      sz[i] = 0.035 + 0.03 * v.sp;
      const b = 0.35 * day * (0.6 + 0.4 * Math.sin(t * 1.7 + v.ph * 3));
      col[i * 3] = 1 * b;
      col[i * 3 + 1] = 0.93 * b;
      col[i * 3 + 2] = 0.75 * b;
    } else {
      x += Math.sin(t * 0.6 * v.sp + v.ph) * 0.6 * dt;
      y += Math.sin(t * 0.9 + v.ph * 2) * 0.35 * dt;
      z += Math.cos(t * 0.5 * v.sp + v.ph * 1.3) * 0.6 * dt;
      sz[i] = 0.11;
      const b = Math.pow(Math.max(0, Math.sin(t * 1.6 * v.sp + v.ph * 5)), 2) * 2.6 + 0.15;
      col[i * 3] = 0.55 * b;
      col[i * 3 + 1] = 1 * b;
      col[i * 3 + 2] = 0.2 * b;
    }
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
  }
  const g = FX.amb.geometry;
  g.attributes.position.needsUpdate = true;
  g.attributes.aS.needsUpdate = true;
  g.attributes.aC.needsUpdate = true;
  FX.ambU.uPx.value = (FX.H || innerHeight) / (2 * Math.tan((CAM.fov * Math.PI) / 360));
}
/* ---- sombras: mapa de profundidade a partir do sol/lua ---- */
FX.shadowPass = function () {
  const p = FX.pre,
    S = p.S,
    cam = FX.shCam,
    L = FX.L,
    U = FX.U;
  cam.left = -S;
  cam.right = S;
  cam.top = S;
  cam.bottom = -S;
  cam.updateProjectionMatrix();
  const fx = -Math.sin(P.yaw),
    fz = -Math.cos(P.yaw);
  const c = FX.v3.set(CAM.position.x + fx * S * 0.3, CAM.position.y, CAM.position.z + fz * S * 0.3);
  const place = () => {
    cam.position.copy(c).addScaledVector(L, 130);
    cam.up.set(0, 1, 0);
    if (Math.abs(L.y) > 0.97) cam.up.set(0, 0, 1);
    cam.lookAt(c);
    cam.updateMatrixWorld(true);
  };
  place();
  const tx = (2 * S) / p.sh,
    lc = FX.v3b.copy(c).applyMatrix4(cam.matrixWorldInverse);
  const dx = Math.round(lc.x / tx) * tx - lc.x,
    dy = Math.round(lc.y / tx) * tx - lc.y,
    m = cam.matrixWorld.elements;
  c.x += m[0] * dx + m[4] * dy;
  c.y += m[1] * dx + m[5] * dy;
  c.z += m[2] * dx + m[6] * dy;
  place();
  U.uShadowMat.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const bg = SC.background,
    ac = R.autoClear;
  SC.background = null;
  R.autoClear = true;
  R.setRenderTarget(FX.rtSh);
  R.setClearColor(0xffffff, 1);
  SC.overrideMaterial = FX.dT;
  cam.layers.set(1);
  R.render(SC, cam);
  R.autoClear = false;
  SC.overrideMaterial = FX.dM;
  cam.layers.set(2);
  R.render(SC, cam);
  SC.overrideMaterial = null;
  R.autoClear = ac;
  SC.background = bg;
  R.setClearColor(0x000000, 0);
};
/* ---- reflexo planar da água (câmera espelhada, como o Reflector do Three.js) ---- */
FX.waterSeen = function () {
  const f = FX.frus || (FX.frus = new THREE.Frustum()),
    m = FX.pm || (FX.pm = new THREE.Matrix4());
  CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert();
  m.multiplyMatrices(CAM.projectionMatrix, CAM.matrixWorldInverse);
  f.setFromProjectionMatrix(m);
  for (const ch of chunks.values()) {
    const g = ch.mesh;
    if (!g || g.visible === false) continue;
    const cs = g.children;
    for (let i = 0; i < cs.length; i++) {
      const o = cs[i];
      if (o.userData.k === 'w' && f.intersectsObject(o)) return true;
    }
  }
  return false;
};
FX.reflPass = function () {
  const U = FX.U,
    h = FX.reflH != null ? FX.reflH : SEA + 0.86,
    vc = FX.vcam || (FX.vcam = new THREE.PerspectiveCamera()),
    Q =
      FX.rv ||
      (FX.rv = {
        a: new THREE.Vector3(),
        b: new THREE.Vector3(),
        c: new THREE.Vector3(),
        cw: new THREE.Vector3(),
        rot: new THREE.Matrix4(),
        n: new THREE.Vector3(0, 1, 0),
        pl: new THREE.Vector3(),
        tm: new THREE.Matrix4(),
      });
  Q.pl.set(0, h, 0);
  Q.cw.setFromMatrixPosition(CAM.matrixWorld);
  Q.a.subVectors(Q.pl, Q.cw).reflect(Q.n).negate().add(Q.pl);
  Q.rot.extractRotation(CAM.matrixWorld);
  Q.c.set(0, 0, -1).applyMatrix4(Q.rot).add(Q.cw);
  Q.b.subVectors(Q.pl, Q.c).reflect(Q.n).negate().add(Q.pl);
  vc.position.copy(Q.a);
  vc.up.set(0, 1, 0).applyMatrix4(Q.rot).reflect(Q.n);
  vc.lookAt(Q.b);
  vc.near = CAM.near;
  vc.far = CAM.far;
  vc.updateMatrixWorld();
  vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
  vc.projectionMatrix.copy(CAM.projectionMatrix);
  vc.projectionMatrixInverse.copy(CAM.projectionMatrixInverse);
  Q.tm
    .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(vc.projectionMatrix)
    .multiply(vc.matrixWorldInverse);
  U.uReflMat.value.copy(Q.tm);
  const sb = SC.background,
    rv = rainL ? rainL.visible : false,
    ac = R.autoClear;
  SC.background = null;
  if (rainL) rainL.visible = false;
  U.uRefl.value = 1;
  U.uClipY.value = h - 0.04;
  R.autoClear = true;
  R.setRenderTarget(FX.rtR);
  R.setClearColor(0x000000, 0);
  R.render(SC, vc);
  R.autoClear = ac;
  U.uRefl.value = 0;
  U.uClipY.value = -1000;
  if (rainL) rainL.visible = rv;
  SC.background = sb;
  FX.rOk = true;
};
/* ---- renderização do quadro ---- */
FX.run = function (m, rt) {
  FX.quad.material = m;
  R.setRenderTarget(rt);
  R.render(FX.fsScene, FX.fsCam);
};
FX.render = function () {
  if (FX.failed === 1) {
    FX.failed = 0;
    FX.dead = true;
    FX.setQuality('low', true);
    try {
      toast('Shaders não suportados: gráficos básicos ativados');
    } catch (e) {}
  } else if (FX.failed === 2) {
    FX.failed = 0;
    FX.noPost = true;
    FX.post = false;
    FX.setQuality(FX.q);
    try {
      toast('Pós-processamento indisponível neste aparelho');
    } catch (e) {}
  }
  if (!FX.on || !FX.ready) {
    R.setRenderTarget(null);
    R.render(SC, CAM);
    return;
  }
  const U = FX.U,
    hw = P.head;
  CAM.updateMatrixWorld(true);
  FX.sky.position.copy(CAM.position);
  /* resolução dinâmica no modo automático */
  if (FX.post && CFG.q === 'auto') {
    FX.evalT += 1;
    if (FX.evalT > 150) {
      FX.evalT = 0;
      let r = FX.rs;
      if (fpsA < 36 && r > 0.7) r -= 0.1;
      else if (fpsA > 57 && r < FX.pre.rs) r = Math.min(FX.pre.rs, r + 0.05);
      if (Math.abs(r - FX.rs) > 0.01) {
        FX.rs = r;
        FX.alloc();
      }
    }
  }
  const doSh = FX.pre.sh > 0 && !hw && FX.Lint > 0.03 && G.run;
  U.uShadowOn.value = doSh ? 1 : 0;
  if (doSh && FX.fr++ % FX.shEvery === 0) FX.shadowPass();
  FX.rf = (FX.rf || 0) + 1;
  let ru = 0;
  if (FX.post && FX.rtR && !hw && G.run && CAM.position.y > SEA + 0.95) {
    if ((FX.rf & 7) === 1 || FX.wv === undefined) FX.wv = FX.waterSeen();
    if (FX.wv) {
      if (FX.rf % FX.pre.rEvery === 0 || !FX.wvP || !FX.rOk) FX.reflPass();
      ru = FX.rOk ? 1 : 0;
    }
    FX.wvP = FX.wv;
  } else FX.wvP = false;
  U.uReflOn.value = ru;
  U.uDirect.value = FX.post ? 0 : 1;
  R.setClearColor(0x000000, 0);
  if (!FX.post) {
    R.setRenderTarget(null);
    R.render(SC, CAM);
    return;
  }
  R.setRenderTarget(FX.rtS);
  R.render(SC, CAM);
  R.autoClear = false;
  const B = FX.rtB,
    pB = FX.pB,
    pD = FX.pD,
    pU = FX.pU,
    pC = FX.pC,
    pF = FX.pF;
  pB.uniforms.tSrc.value = FX.rtS.texture;
  pB.uniforms.uTexel.value.set(1 / FX.W, 1 / FX.H);
  FX.run(pB, B[0]);
  for (let i = 1; i < B.length; i++) {
    pD.uniforms.tSrc.value = B[i - 1].texture;
    pD.uniforms.uTexel.value.set(1 / B[i - 1].width, 1 / B[i - 1].height);
    FX.run(pD, B[i]);
  }
  for (let i = B.length - 2; i >= 0; i--) {
    pU.uniforms.tSrc.value = B[i + 1].texture;
    pU.uniforms.uTexel.value.set(1 / B[i + 1].width, 1 / B[i + 1].height);
    FX.run(pU, B[i]);
  }
  /* posição do sol na tela para os raios de luz */
  const sd = U.uSunDir.value,
    v = FX.v3
      .set(CAM.position.x + sd.x * 100, CAM.position.y + sd.y * 100, CAM.position.z + sd.z * 100)
      .project(CAM);
  FX.sunUV.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
  const fw = FX.v3b;
  CAM.getWorldDirection(fw);
  const facing = fw.x * sd.x + fw.y * sd.y + fw.z * sd.z;
  const W = G.wx;
  pC.uniforms.uRay.value =
    !hw && FX.pre.rays > 0
      ? sstep(0.1, 0.6, facing) * clamp((sd.y + 0.05) * 3, 0, 1) * (W.rain ? 0.25 : 1)
      : 0;
  pC.uniforms.uBloom.value = hw ? 0.12 : 0.22;
  pC.uniforms.uUnder.value = hw ? 1 : 0;
  pC.uniforms.uSat.value = (G.zm ? 0.48 : 1) * (W.storm ? 0.92 : W.rain ? 0.98 : 1.1);
  pC.uniforms.uTint.value.set(
    (1 + FX.dusk * 0.07) * (G.zm ? 0.9 : 1),
    G.zm ? 0.85 : 1,
    (1 - FX.dusk * 0.1) * (G.zm ? 0.72 : 1),
  );
  pC.uniforms.tScene.value = FX.rtS.texture;
  pC.uniforms.tBloom.value = B[0].texture;
  FX.run(pC, FX.rtL);
  pF.uniforms.tSrc.value = FX.rtL.texture;
  pF.uniforms.uRes.value.set(FX.W, FX.H);
  

if (FX.customShader) {
    const size = R.getDrawingBufferSize(new THREE.Vector2());

      FX.customShader.uniforms.tSrc.value = FX.rtL.texture;
      FX.customShader.uniforms.uRes.value.copy(size);
      FX.customShader.uniforms.uTime.value = FX.t;
      FX.run(FX.customShader, null);
} else {
      FX.run(pF, null);
}

  R.autoClear = true;
};
/* ---- câmera: balanço de passos, respiração e impacto de queda ---- */
FX.seaH = function (x, z, t) {
  const S = FX.sea,
    sw = (dx, dz, lam, a, gr) => {
      const k = 6.28318 / lam,
        w = Math.sqrt(9.8 * k) * 0.6,
        ph = k * (dx * x + dz * z) - w * t;
      a *= 1 + gr * 0.32 * Math.sin((x * -dz + z * dx) * 0.043 + t * 0.2);
      const e = 1.15 + 1.9 * S,
        s = 0.5 + 0.5 * Math.sin(ph),
        sp = Math.pow(Math.max(s, 0.0001), e - 1),
        mn = 2 / Math.sqrt(3.14159 * (e + 0.27)) - 1;
      return [
        a * (2 * sp * s - 1 - mn),
        a * e * sp * Math.cos(ph) * k * dx,
        a * e * sp * Math.cos(ph) * k * dz,
      ];
    };
  const A = sw(0.92, 0.39, 19, 0.09 * (1 + 9 * S), 1),
    B2 = sw(-0.34, 0.94, 11, 0.05 * (1 + 8 * S), 1),
    C = sw(0.62, -0.78, 6.5, 0.03 * (1 + 6.5 * S), 0);
  return [A[0] + B2[0] + C[0], A[1] + B2[1] + C[1], A[2] + B2[2] + C[2]];
};
FX.cam = function () {
  const n = performance.now() / 1000,
    dt = Math.min(0.05, n - (FX.cl || n));
  FX.cl = n;
  const spd = Math.hypot(P.vx, P.vz),
    w = P.onG && !P.fly && spd > 0.4 && !G.paused && !P.dead ? Math.min(1.4, spd / 4.3) : 0;
  FX.bobW += (w - FX.bobW) * Math.min(1, dt * 8);
  if (w > 0) FX.bobT += dt * spd * 1.9;
  if (P.onG && !FX.wasG && FX.pvy < -6) FX.land = Math.min(0.2, -FX.pvy * 0.012);
  FX.wasG = P.onG;
  FX.pvy = P.vy;
  FX.land *= Math.exp(-dt * 7);
  const by = Math.sin(FX.bobT * 2) * 0.035 * FX.bobW - FX.land + Math.sin(n * 1.3) * 0.004,
    bx = Math.cos(FX.bobT) * 0.025 * FX.bobW;
  CAM.position.y += by;
  CAM.position.x += bx * Math.cos(P.yaw);
  CAM.position.z -= bx * Math.sin(P.yaw);
  CAM.rotation.z = Math.cos(FX.bobT) * 0.006 * FX.bobW;
  /* nadando: a câmera sobe e desce com as ondas, inclinando nas tempestades */
  const wt = P.wet && !P.fly && !G.paused && CAM.position.y > SEA + 0.2 && CAM.position.y < SEA + 2.6 ? 1 : 0;
  FX.wvk += (wt - FX.wvk) * Math.min(1, dt * 3);
  if (FX.wvk > 0.01) {
    const q = FX.seaH(CAM.position.x, CAM.position.z, FX.t);
    CAM.position.y += q[0] * 0.8 * FX.wvk;
    CAM.rotation.z += (q[1] * Math.cos(P.yaw) - q[2] * Math.sin(P.yaw)) * 0.9 * FX.wvk * (0.3 + FX.sea);
    CAM.rotation.x += -(q[1] * Math.sin(P.yaw) + q[2] * Math.cos(P.yaw)) * 0.35 * FX.wvk * FX.sea;
  }
};

const inp = {
  fw: 0,
  st: 0,
  jump: false,
  sprint: false,
  sneak: false,
  brk: false,
  plc: false,
  tx: 0,
  ty: 0,
  tbrk: false,
  tjump: false,
  gp: {},
};
const keys = {};
let sprintTap = 0,
  mining = null,
  minT = 0,
  stepSnd = 0,
  saveT = 0;
/* ---- chunks ---- */
function meshChunk(ch) {
  const r = buildMesh(ch);
  if (ch.mesh) {
    SC.remove(ch.mesh);
    ch.mesh.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
  }
  const grp = new THREE.Group(),
    go = toGeo(r.O),
    gw = toGeo(r.W);
  if (go) {
    const m = new THREE.Mesh(go, FX.matFor('o'));
    m.userData.k = 'o';
    m.layers.enable(1);
    grp.add(m);
  }
  if (gw) {
    const m = new THREE.Mesh(gw, FX.matFor('w'));
    m.userData.k = 'w';
    m.renderOrder = 1;
    grp.add(m);
  }
  grp.position.set(ch.cx * CH, 0, ch.cz * CH);
  SC.add(grp);
  ch.mesh = grp;
  ch.dirty = false;
  ch.remeshNow = false;
}
const hasN = (cx, cz) =>
  chunks.has(ck(cx + 1, cz)) &&
  chunks.has(ck(cx - 1, cz)) &&
  chunks.has(ck(cx, cz + 1)) &&
  chunks.has(ck(cx, cz - 1));
let ordKey = '',
  ord = [];
function manageChunks(budget) {
  const t0 = performance.now(),
    cx = Math.floor(P.x) >> 4,
    cz = Math.floor(P.z) >> 4,
    rd = CFG.rd,
    key = cx + ',' + cz + ',' + rd;
  if (key !== ordKey) {
    ordKey = key;
    ord = [];
    for (let dz = -rd - 2; dz <= rd + 2; dz++)
      for (let dx = -rd - 2; dx <= rd + 2; dx++) {
        const d = dx * dx + dz * dz;
        if (d <= (rd + 1) * (rd + 1) + rd + 1) ord.push([dx, dz, d]);
      }
    ord.sort((a, b) => a[2] - b[2]);
  }
  {
    const rq = [];
    for (const ch of chunks.values()) if (ch.remeshNow && ch.mesh && hasN(ch.cx, ch.cz)) rq.push(ch);
    if (rq.length) {
      rq.sort(
        (a, b) => Math.abs(a.cx - cx) + Math.abs(a.cz - cz) - Math.abs(b.cx - cx) - Math.abs(b.cz - cz),
      );
      for (let i = 0; i < Math.min(2, rq.length); i++) meshChunk(rq[i]);
    }
  }
  for (const o of ord) {
    if (performance.now() - t0 > budget) break;
    if (!chunks.has(ck(cx + o[0], cz + o[1]))) genChunk(cx + o[0], cz + o[1]);
  }
  for (const o of ord) {
    if (performance.now() - t0 > budget * 1.7) break;
    if (o[2] > rd * rd + rd) continue;
    const ch = chunks.get(ck(cx + o[0], cz + o[1]));
    if (ch && ch.dirty && hasN(ch.cx, ch.cz)) meshChunk(ch);
  }
  G.unT = (G.unT || 0) - 1;
  if (G.unT <= 0) {
    G.unT = 60;
    for (const [k, ch] of chunks) {
      if (Math.abs(ch.cx - cx) > rd + 3 || Math.abs(ch.cz - cz) > rd + 3) {
        if (ch.mod) savedChunks.set(k, ch.d);
        if (ch.mesh) {
          SC.remove(ch.mesh);
          ch.mesh.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
          });
        }
        chunks.delete(k);
      }
    }
  }
}
function worldReset() {
  for (const ch of chunks.values())
    if (ch.mesh) {
      SC.remove(ch.mesh);
      ch.mesh.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
    }
  chunks.clear();
  metaB.clear();
  ents.clear();
  torches.clear();
  MOBS.splice(0).forEach((m) => SC.remove(m.g));
  ARROWS.splice(0).forEach((a) => SC.remove(a.g));
  PART.splice(0).forEach((p) => SC.remove(p.m));
  ordKey = '';
}
function findSpawn() {
  for (let r = 0; r < 400; r += 6)
    for (let a = 0; a < (r ? 12 : 1); a++) {
      const x = Math.floor(Math.cos((a / 12) * 6.28) * r),
        z = Math.floor(Math.sin((a / 12) * 6.28) * r),
        b = biomeAt(x, z),
        h = heightAt(x, z, b);
      if (h > SEA + 2 && h < SEA + 16) return [x + 0.5, h + 2, z + 0.5];
    }
  return [0, SEA + 12, 0];
}
/* ---- entrada ---- */
const coarse = matchMedia('(pointer:coarse)').matches;
addEventListener('keydown', (e) => {
  if (G.ui === 'dead') return;
  keys[e.code] = true;
  if (e.code === 'Escape') {
    e.preventDefault();
    if (G.ui && G.ui !== 'pause') closeUI();
    else if (G.run) togglePause();
  }
  if (e.code === 'KeyM' && G.run) {
    e.preventDefault();
    if (G.paused && $('sMod').classList.contains('on')) togglePause();
    else if (!G.ui) openMod();
  }
  if (!G.run || G.paused) return;
  if (e.code === 'KeyE') {
    e.preventDefault();
    if (G.ui && G.ui !== 'pause') closeUI();
    else if (!G.ui) openUI(G.mode === 'creative' ? 'creative' : 'inv');
  }
  if (e.code === 'F3') {
    e.preventDefault();
    G.debug = !G.debug;
    $('dbg').style.display = G.debug ? 'block' : 'none';
  }
  if (e.code === 'KeyF' && G.mode === 'creative') {
    P.fly = !P.fly;
    toast(P.fly ? 'Voo ligado' : 'Voo desligado');
  }
  if (e.code === 'Space' && G.mode === 'creative') {
    const n = performance.now();
    if (n - P.lastFly < 300) {
      P.fly = !P.fly;
      toast(P.fly ? 'Voo ligado' : 'Voo desligado');
    }
    P.lastFly = n;
  }
  if (e.code === 'KeyW') {
    const n = performance.now();
    if (n - sprintTap < 260) keys.sprintLock = true;
    sprintTap = n;
  }
  if (e.code.startsWith('Digit')) {
    const d = +e.code.slice(5);
    if (d >= 1 && d <= 9) setHot(d - 1);
  }
});
addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'KeyW') keys.sprintLock = false;
});
addEventListener(
  'wheel',
  (e) => {
    if (!G.run || G.ui) return;
    setHot((G.hot + (e.deltaY > 0 ? 1 : 8)) % 9);
  },
  { passive: true },
);
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement && G.run && !G.ui && !G.paused) {
    P.yaw -= e.movementX * 0.0022 * CFG.sens * (window.__SK || 1);
    P.pitch = clamp(P.pitch - e.movementY * 0.0022 * CFG.sens * (window.__SK || 1), -1.55, 1.55);
  }
});
addEventListener('mousedown', (e) => {
  if (!G.run || G.paused) return;
  if (!G.ui && !coarse && !document.pointerLockElement && e.target === R.domElement) {
    lockPtr();
    return;
  }
  if (G.ui || !document.pointerLockElement) return;
  if (e.button === 0) inp.brk = true;
  if (e.button === 2) inp.plc = true;
});
addEventListener('mouseup', (e) => {
  if (e.button === 0) inp.brk = false;
});
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && G.run && !G.ui && !G.paused && !coarse) togglePause(true);
});
function lockPtr() {
  if (coarse || document.pointerLockElement || !document.hasFocus()) return;
  try {
    const p = R.domElement.requestPointerLock && R.domElement.requestPointerLock();
    p && p.catch && p.catch(() => {});
  } catch (e) {}
}
function setHot(i) {
  G.hot = i;
  renderHotbar();
}
function pollInput(dt) {
  const kb = !G.ui && G.run && !G.paused;
  let f = 0,
    s = 0;
  if (kb) {
    if (keys.KeyW || keys.ArrowUp) f++;
    if (keys.KeyS || keys.ArrowDown) s = s;
    if (keys.KeyS || keys.ArrowDown) f--;
    if (keys.KeyD || keys.ArrowRight) s++;
    if (keys.KeyA || keys.ArrowLeft) s--;
  }
  let gp = null;
  try {
    gp = (navigator.getGamepads && navigator.getGamepads()[0]) || null;
  } catch (e) {
    gp = null;
  }
  let jg = false,
    sg = false,
    bg = false,
    pg = false;
  if (gp && kb) {
    const dz = (v) => (Math.abs(v) < 0.18 ? 0 : v);
    f -= dz(gp.axes[1]);
    s += dz(gp.axes[0]);
    P.yaw -= dz(gp.axes[2]) * dt * 3 * CFG.sens * (window.__SK || 1);
    P.pitch = clamp(P.pitch - dz(gp.axes[3]) * dt * 2.4 * CFG.sens * (window.__SK || 1), -1.55, 1.55);
    jg = gp.buttons[0] && gp.buttons[0].pressed;
    bg = gp.buttons[7] && gp.buttons[7].value > 0.3;
    pg = gp.buttons[6] && gp.buttons[6].value > 0.3;
    sg = gp.buttons[10] && gp.buttons[10].pressed;
    const bp = (i) => gp.buttons[i] && gp.buttons[i].pressed;
    if (bp(3) && !G.gpY) {
      openUI(G.mode === 'creative' ? 'creative' : 'inv');
    }
    G.gpY = bp(3);
    if (bp(5) && !G.gpR) setHot((G.hot + 1) % 9);
    G.gpR = bp(5);
    if (bp(4) && !G.gpL) setHot((G.hot + 8) % 9);
    G.gpL = bp(4);
    if (bp(9) && !G.gpS) togglePause();
    G.gpS = bp(9);
    if (pg && !G.gpP) inp.plc = true;
    G.gpP = pg;
  }
  if (kb) {
    f += -inp.ty;
    s += inp.tx;
  }
  const l = Math.hypot(f, s);
  if (l > 1) {
    f /= l;
    s /= l;
  }
  inp.fw = f;
  inp.st = s;
  inp.jump = kb && (!!keys.Space || inp.tjump || jg);
  inp.sneak = kb && (!!(keys.ShiftLeft || keys.ShiftRight) || G.tsneak);
  inp.sprint = kb && (!!(keys.ControlLeft || keys.sprintLock) || sg || G.tsprint);
  inp.hold = kb && (inp.brk || inp.tbrk || bg);
}
/* ---- jogador ---- */
function updatePlayer(dt) {
  if (P.dead) return;
  const spec = G.mode === 'spectator',
    cre = G.mode === 'creative';
  P.invT = Math.max(0, P.invT - dt);
  P.hurtT = Math.max(0, P.hurtT - dt);
  P.atkT -= dt;
  P.swing = Math.max(0, P.swing - dt * 4);
  const wetOld = P.wet;
  P.wet = liquidAt(P.x, P.y + 0.4, P.z) > 0;
  P.wetT = P.wet ? 0.4 : Math.max(0, (P.wetT || 0) - dt);
  if (P.wet && !wetOld && !P.fly) SND.splash();
  const hw = liquidAt(P.x, P.y + 1.62, P.z);
  P.head = hw === 1;
  const lava = liquidAt(P.x, P.y + 0.3, P.z) === 2 || liquidAt(P.x, P.y + 1, P.z) === 2;
  const f = inp.fw,
    s = inp.st,
    fl = P.fly || spec;
  let sp = inp.sneak ? 1.4 : inp.sprint && f > 0 && P.food > 6 ? 5.8 : 4.3;
  if (fl) sp = inp.sprint ? 18 : 10.5;
  if (P.wet && !fl) sp *= 0.55;
  sp *= G.spdMul || 1;
  const sy = Math.sin(P.yaw),
    cy = Math.cos(P.yaw),
    wx = (-sy * f + cy * s) * sp,
    wz = (-cy * f - sy * s) * sp,
    k = Math.min(1, dt * (fl ? 8 : P.onG ? 12 : P.wet ? 5 : 2.6));
  P.vx += (wx - P.vx) * k;
  P.vz += (wz - P.vz) * k;
  if (fl) {
    const t = ((inp.jump ? 1 : 0) - (inp.sneak ? 1 : 0)) * sp * 0.8;
    P.vy += (t - P.vy) * Math.min(1, dt * 8);
    if (P.onG && !inp.jump && P.fly && !spec) P.fly = P.fly;
  } else if (P.wet) {
    P.vy -= 6 * dt;
    if (P.vy < -3) P.vy = -3;
    if (inp.jump) P.vy = Math.min(P.vy + 20 * dt, 3.6);
  } else {
    P.vy -= 28 * (G.grav || 1) * dt;
    if (P.vy < -50) P.vy = -50;
    if (inp.jump && P.onG) {
      P.vy = 8.4 * (G.jumpMul || 1);
      if (inp.sprint && f > 0) {
        P.vx += -sy * 2;
        P.vz += -cy * 2;
      }
    }
  }
  P.hitX = false;
  const was = P.vy;
  moveBody(P, dt, spec);
  if (!fl && P.wetT > 0 && P.hitX && (inp.jump || f !== 0 || s !== 0)) {
    let dx2 = wx,
      dz2 = wz;
    if (Math.hypot(dx2, dz2) < 0.1) {
      dx2 = -sy;
      dz2 = -cy;
    }
    const dl = Math.hypot(dx2, dz2) || 1,
      bx = Math.floor(P.x + (dx2 / dl) * 0.5),
      bz = Math.floor(P.z + (dz2 / dl) * 0.5),
      fy = Math.floor(P.y + 0.3);
    if (solidAt(bx, fy, bz) && !solidAt(bx, fy + 1, bz) && !solidAt(bx, fy + 2, bz) && P.vy < 7) {
      P.vy = 7.6;
      P.vx += (dx2 / dl) * 1.4;
      P.vz += (dz2 / dl) * 1.4;
      P.wetT = 0.4;
    }
  }
  if (P.onG && P.fly && !spec && !inp.jump && G.mode === 'creative' && P.vy <= 0) {
    /* pousar no chão desliga o voo ao andar */
  }
  if (!P.onG && P.vy < 0 && !P.wet && !fl) P.fall += -P.vy * dt;
  else {
    if (P.onG && P.fall > 3.2 && !P.wet && !fl) {
      SND.fall(P.fall);
      hurtPlayer(Math.floor(P.fall - 3), 0, 0);
    }
    if (P.onG || P.wet || fl) P.fall = 0;
  }
  if (P.y < -30) {
    if (G.mode === 'creative' || spec) {
      P.y = 60;
      P.vy = 0;
    } else hurtPlayer(4, 0, 0);
  }
  if (lava && !cre && !spec && !P._lv) {
    P._lv = 1;
    SND.lava();
  }
  if (!lava) P._lv = 0;
  if (lava && !cre && !spec) {
    P.burnT -= dt;
    if (P.burnT <= 0) {
      P.burnT = 0.5;
      hurtPlayer(3, 0, 0);
    }
  }
  if (P.head && !cre && !spec) {
    P.air -= dt;
    if (P.air <= 0) {
      P.air = 0;
      P.hot -= dt;
      if (P.hot <= 0) {
        P.hot = 1;
        hurtPlayer(2, 0, 0);
      }
    }
  } else P.air = Math.min(10, P.air + dt * 5);
  if (G.mode === 'survival' || G.mode === 'adventure') {
    const act = Math.hypot(P.vx, P.vz) > 0.5 ? (inp.sprint ? 3 : 1) : 0.15;
    P.foodT += dt * act;
    if (P.foodT > 20) {
      P.foodT = 0;
      if (P.sat > 0) P.sat = Math.max(0, P.sat - 1);
      else P.food = Math.max(0, P.food - 1);
    }
    P.regenT += dt;
    if (P.regenT > 3.5) {
      P.regenT = 0;
      if (P.food >= 18 && P.hp < 20) {
        P.hp = Math.min(20, P.hp + 1);
        P.foodT += 6;
      } else if (P.food <= 0 && G.diff > 0 && P.hp > (G.diff === 1 ? 10 : 1)) hurtPlayer(1, 0, 0);
    }
  }
  if (P.onG && Math.hypot(P.vx, P.vz) > 0.5 && !fl) {
    P.stepD += Math.hypot(P.vx, P.vz) * dt;
    if (P.stepD > (inp.sprint ? 2.3 : 1.8)) {
      P.stepD = 0;
      const b = getB(Math.floor(P.x), Math.floor(P.y - 0.1), Math.floor(P.z));
      if (b > 0) SND.step(BD[b].snd);
    }
  }
}
/* ---- interação ---- */
let target = null;
function mobRay(ox, oy, oz, dx, dy, dz, max) {
  let best = null,
    bt = max;
  for (const m of MOBS) {
    const hw = m.w / 2,
      mn = [m.x - hw, m.y, m.z - hw],
      mx = [m.x + hw, m.y + m.h, m.z + hw],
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
function interact(dt) {
  if (P.dead || G.ui || G.paused) {
    inp.plc = false;
    mining = null;
    hlM.visible = false;
    $('prog').style.width = '0';
    return;
  }
  const spec = G.mode === 'spectator',
    ex = P.x,
    ey = P.y + 1.62,
    ez = P.z,
    cp = Math.cos(P.pitch),
    dx = -Math.sin(P.yaw) * cp,
    dy = Math.sin(P.pitch),
    dz = -Math.cos(P.yaw) * cp;
  const hit = raycast(ex, ey, ez, dx, dy, dz, 5),
    mh = spec ? null : mobRay(ex, ey, ez, dx, dy, dz, hit ? Math.min(hit.t, 3.6) : 3.6);
  target = hit;
  hlM.visible = !!hit && !mh && !spec;
  if (hit) hlM.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
  const adv = G.mode === 'adventure';
  if (!spec && gunTick(dt, ex, ey, ez, dx, dy, dz)) {
    mining = null;
    $('prog').style.width = '0';
  } else if (inp.hold && !spec) {
    if (mh) {
      mining = null;
      if (P.atkT <= 0) {
        const s = heldItem(),
          d = s && IT[s.id],
          dm = d && d.dmg ? d.dmg : 1;
        P.atkT = (d && d.cd) || 0.5;
        P.swing = 1;
        hurtMob(mh.m, dm, dx, dz);
        if (s && isTool(s.id) && G.mode !== 'creative') {
          s.d--;
          if (s.d <= 0) P.inv[G.hot] = null;
        }
      }
    } else if (hit && !adv) {
      if (!mining || mining.x !== hit.x || mining.y !== hit.y || mining.z !== hit.z)
        mining = { x: hit.x, y: hit.y, z: hit.z, t: 0, need: mineTime(hit.id), id: hit.id, s: 0 };
      mining.t += dt;
      mining.s -= dt;
      P.swing = Math.max(P.swing, 0.6);
      if (mining.s <= 0) {
        mining.s = 0.25;
        SND.mine(BD[hit.id].snd);
        if (G.mode !== 'creative') particles(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5, hit.id, 2);
      }
      $('prog').style.width = Math.min(100, (mining.t / mining.need) * 100) + '%';
      if (mining.t >= mining.need) {
        breakBlock(hit.x, hit.y, hit.z);
        mining = G.mode === 'creative' ? { x: -1, y: -1, z: -1, t: -0.18, need: 0.05, s: 0 } : null;
        if (mining) mining.t = -0.18;
      }
    } else {
      mining = null;
      $('prog').style.width = '0';
    }
  } else {
    mining = null;
    $('prog').style.width = '0';
  }
  if (inp.plc) {
    inp.plc = false;
    const _tap = inp.tapPlc;
    inp.tapPlc = 0;
    if (spec) return;
    const tg = hit && !mh ? hit : null;
    if (tg && !inp.sneak && (tg.id === B.DOOR || tg.id === B.DOOR_OPEN)) {
      toggleDoor(tg.x, tg.y, tg.z);
      P.swing = 1;
      return;
    }
    if (tg && !inp.sneak && (tg.id === B.TABLE || tg.id === B.FURNACE || tg.id === B.CHEST)) {
      openUI(tg.id === B.TABLE ? 'table' : tg.id === B.FURNACE ? 'furnace' : 'chest', {
        x: tg.x,
        y: tg.y,
        z: tg.z,
      });
      return;
    }
    const s = heldItem();
    if (!s) return;
    if (GUNS[s.id]) {
      if (!_tap) adsToggle();
      return;
    }
    if (s.id === 150) {
      if (tg) useLighter(tg);
      P.swing = 1;
      return;
    }
    if (IT[s.id] && IT[s.id].food) {
      if (eat()) P.swing = 1;
      return;
    }
    if (BD[s.id] && !adv && tg) {
      if (placeBlock(tg.x + tg.nx, tg.y + tg.ny, tg.z + tg.nz, s.id)) {
        takeHeld(1);
        P.swing = 1;
      }
    }
  }
}
/* ---- fornalhas e tempo ---- */
function updWorldTime(dt) {
  G.time += dt;
  if (!G.todLock) G.tod = (G.tod + (dt / 480) * (G.todSpd || 1)) % 1;
  ents.forEach((e) => {
    if (e.type === 'furnace') furnaceTick(e, dt);
  });
  const w = G.wx;
  if (G.dim) {
    w.rain = false;
    w.storm = false;
    w.snow = false;
    w.fog = 0;
  }
  if (!w.lock && !G.dim) {
    w.t -= dt;
    if (w.t <= 0) {
      wxRandom(w);
    }
  }
  stormTick(dt);
}
/* ---- raios e clima ---- */
const BOLTS = [],
  BOLTL = { p: [0, 80, 0], i: 0 },
  flashEl = $('flash');
const boltPulse = (a) =>
  a < 0.06
    ? 1
    : a < 0.11
      ? 0.12
      : a < 0.19
        ? 0.95
        : a < 0.26
          ? 0.3
          : a < 0.31
            ? 0.75
            : a < 0.45
              ? Math.max(0.18, 0.75 - (a - 0.31) * 3.2)
              : a < 0.8
                ? Math.max(0, ((0.8 - a) / 0.35) * 0.18)
                : 0;
/* raio fractal: deslocamento de ponto médio + ramos e sub-ramos, tudo numa única malha de fitas cruzadas */
function boltPath(a, b, disp, levels) {
  let pts = [a, b];
  for (let l = 0; l < levels; l++) {
    const np = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i],
        q = pts[i + 1];
      np.push(p, [
        (p[0] + q[0]) / 2 + rr(-1, 1) * disp,
        (p[1] + q[1]) / 2 + rr(-0.3, 0.3) * disp * 0.3,
        (p[2] + q[2]) / 2 + rr(-1, 1) * disp,
      ]);
    }
    np.push(pts[pts.length - 1]);
    pts = np;
    disp *= 0.56;
  }
  return pts;
}
function boltAdd(segs, pts, w0, w1, f) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) segs.push([pts[i], pts[i + 1], w0 + ((w1 - w0) * i) / n, f]);
}
function boltSegs(x, z, gy, top) {
  const H = top - gy,
    segs = [],
    a = [x + rr(-10, 10), top, z + rr(-10, 10)],
    b = [x, gy, z];
  const main = boltPath(a, b, H * 0.1, 6);
  boltAdd(segs, main, 0.2, 0.13, 1);
  const nb = 4 + ri(4);
  for (let k = 0; k < nb; k++) {
    const p = main[Math.floor(main.length * rr(0.12, 0.82))],
      ang = rr(0, 6.283),
      L = rr(8, 24),
      e = [
        p[0] + Math.cos(ang) * L,
        Math.max(gy, p[1] - rr(0.1, 0.38) * H * 0.6 - 4),
        p[2] + Math.sin(ang) * L,
      ];
    const br = boltPath(p, e, L * 0.17, 4);
    boltAdd(segs, br, 0.085, 0.03, 0.62);
    if (Math.random() < 0.55) {
      const q = br[Math.floor(br.length * rr(0.3, 0.7))],
        a2 = ang + rr(-1.2, 1.2),
        L2 = L * 0.5,
        e2 = [q[0] + Math.cos(a2) * L2, Math.max(gy, q[1] - rr(2, 9)), q[2] + Math.sin(a2) * L2];
      boltAdd(segs, boltPath(q, e2, L2 * 0.2, 3), 0.05, 0.02, 0.42);
    }
  }
  return segs;
}
function boltGeo(segs, wm) {
  const pos = [],
    uv = [],
    fa = [],
    idx = [],
    d = new THREE.Vector3(),
    s1 = new THREE.Vector3(),
    s2 = new THREE.Vector3(),
    rf = new THREE.Vector3();
  for (const [p, q, w, f] of segs) {
    d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    const L = d.length() || 0.01;
    d.divideScalar(L);
    if (Math.abs(d.y) > 0.9) rf.set(1, 0, 0);
    else rf.set(0, 1, 0);
    s1.crossVectors(d, rf).normalize();
    s2.crossVectors(d, s1);
    for (let layer = 0; layer < 2; layer++) {
      const ww = w * wm * (layer ? 5.5 : 1),
        ex = ww * 0.5;
      for (const s of [s1, s2]) {
        const b = pos.length / 3;
        const ax = p[0] - d.x * ex,
          ay = p[1] - d.y * ex,
          az = p[2] - d.z * ex,
          bx = q[0] + d.x * ex,
          by = q[1] + d.y * ex,
          bz = q[2] + d.z * ex;
        pos.push(
          ax - s.x * ww,
          ay - s.y * ww,
          az - s.z * ww,
          ax + s.x * ww,
          ay + s.y * ww,
          az + s.z * ww,
          bx + s.x * ww,
          by + s.y * ww,
          bz + s.z * ww,
          bx - s.x * ww,
          by - s.y * ww,
          bz - s.z * ww,
        );
        uv.push(-1, layer, 1, layer, 1, layer, -1, layer);
        fa.push(f, f, f, f);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('aF', new THREE.BufferAttribute(new Float32Array(fa), 1));
  g.setIndex(idx);
  return g;
}
function boltMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uI: { value: 1 }, uBoost: { value: 3 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aU;attribute float aF;varying vec2 vU;varying float vF;void main(){vU=aU;vF=aF;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uI,uBoost;varying vec2 vU;varying float vF;
void main(){float u=abs(vU.x);vec3 c;float a;
  if(vU.y<.5){a=smoothstep(1.,.3,u);c=vec3(1.,.97,1.)*uBoost;}
  else{a=pow(1.-u,2.4)*.5;c=vec3(.5,.66,1.)*uBoost*.62;}
  gl_FragColor=vec4(c*a*vF*uI,1.);}`,
  });
}
function strikeLightning(near) {
  const a = Math.random() * 6.283,
    d = near ? rr(14, 34) : rr(40, 115),
    x = P.x + Math.cos(a) * d,
    z = P.z + Math.sin(a) * d;
  let gy = surfaceY(Math.floor(x), Math.floor(z));
  if (gy < 0) gy = Math.floor(P.y);
  gy += 1;
  const top = Math.max(gy + 38, 96 + rr(-2, 4)),
    dd = Math.hypot(x - P.x, z - P.z),
    m = boltMat(),
    mesh = new THREE.Mesh(boltGeo(boltSegs(x, z, gy, top), 1 + dd / 55), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  SC.add(mesh);
  BOLTS.push({
    g: mesh,
    mat: m,
    mats: [m],
    t: 0,
    int: near ? 1 : 0.8,
    ov: near ? 0.5 : 0.18,
    pos: [x, gy + (top - gy) * 0.4, z],
  });
  particles(x, gy, z, B.SNOW, 10);
  const dx = x - P.x,
    dz = z - P.z,
    dist = Math.hypot(dx, dz),
    pan = clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / (dist || 1), -1, 1);
  SND.thunderAt(dist, pan);
  if (dist < 22) G.shake = Math.max(G.shake || 0, 0.45);
}
function sheetLightning() {
  BOLTS.push({
    g: null,
    mat: null,
    mats: [],
    t: 0,
    int: rr(0.35, 0.65),
    ov: 0.12,
    pos: [P.x + rr(-70, 70), P.y + 55, P.z + rr(-70, 70)],
  });
  SND.thunderAt(rr(70, 140), rr(-1, 1));
}
function stormTick(dt) {
  const w = G.wx;
  if (!w.rain || w.snow || biomeAt(P.x, P.z).temp < 0.37) return;
  w.thunderT -= dt;
  if (w.thunderT > 0) return;
  if (w.storm) {
    if (Math.random() < 0.2) sheetLightning();
    else strikeLightning(Math.random() < 0.45);
    w.thunderT = Math.random() < 0.3 ? rr(0.25, 1.2) : rr(1.6, 6);
  } else {
    if (Math.random() < 0.25) sheetLightning();
    else strikeLightning(Math.random() < 0.12);
    w.thunderT = rr(9, 26);
  }
}
function updBolts(dt) {
  let fl = 0,
    ov = 0,
    bi = 0,
    bp = null;
  const boost = FX.on && FX.post ? 3.4 : 1.25;
  for (let i = BOLTS.length - 1; i >= 0; i--) {
    const b = BOLTS[i];
    b.t += dt;
    const p = boltPulse(b.t),
      e = p * b.int;
    fl = Math.max(fl, e);
    ov = Math.max(ov, p * b.ov);
    if (e > bi) {
      bi = e;
      bp = b.pos;
    }
    if (b.g) {
      b.g.visible = p > 0.03;
      b.mat.uniforms.uI.value = p * (0.85 + 0.15 * Math.random());
      b.mat.uniforms.uBoost.value = boost;
    }
    if (b.t >= 0.82) {
      if (b.g) {
        SC.remove(b.g);
        b.g.geometry.dispose();
      }
      b.mats.forEach((m) => m.dispose());
      BOLTS.splice(i, 1);
    }
  }
  G.wx.flash = fl;
  BOLTL.i = bi;
  if (bp) BOLTL.p = bp;
  if (flashEl) flashEl.style.opacity = clamp(ov, 0, 0.7);
}
function setWeather(k) {
  const w = G.wx;
  if (k === 'sun') {
    w.rain = false;
    w.storm = false;
    w.snow = false;
  } else if (k === 'rain') {
    w.rain = true;
    w.storm = false;
    w.snow = false;
    w.thunderT = rr(8, 20);
  } else if (k === 'storm') {
    w.rain = true;
    w.storm = true;
    w.snow = false;
    w.thunderT = rr(1, 3);
    w.ri = 1;
  } else if (k === 'snow') {
    w.rain = true;
    w.storm = false;
    w.snow = true;
  }
  if (!w.lock) w.t = w.rain ? rr(90, 180) : rr(180, 420);
}
/* ---- Mod Menu ---- */
const MOBPT = {
  cow: 'Vaca',
  pig: 'Porco',
  sheep: 'Ovelha',
  chicken: 'Galinha',
  zombie: 'Zumbi',
  skeleton: 'Esqueleto',
  creeper: 'Creeper',
  spider: 'Aranha',
};
