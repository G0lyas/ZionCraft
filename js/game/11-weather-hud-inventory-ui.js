'use strict';
/* ---- céu, clima, câmera ---- */
const C3 = (r, g, b) => new THREE.Color(r, g, b);
let skyDome, sunGlow, moonGlow, crackM, CLOUD_MAT, rainS;
/* ---- chuva e neve em shader: ~7000 gotas em instâncias, sem custo de CPU por gota ---- */
const RAIN_N = 7000;
const RAINU = {
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uSp: { value: 32 },
  uWind: { value: new THREE.Vector2(3, 0) },
  uLen: { value: 0.8 },
  uCol: { value: new THREE.Vector3(0.6, 0.66, 0.8) },
  uSnow: { value: 0 },
  uFlash: { value: 0 },
  uBox: { value: new THREE.Vector3(34, 28, 34) },
  uPx: { value: 800 },
};
function makeRain() {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const o = new Float32Array(RAIN_N * 4);
  for (let i = 0; i < o.length; i++) o[i] = Math.random();
  g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4));
  g.instanceCount = RAIN_N;
  const m = new THREE.ShaderMaterial({
    uniforms: RAINU,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 aO;uniform float uT,uSp,uLen,uSnow,uPx;uniform vec3 uCam,uBox;uniform vec2 uWind;varying vec2 vQ;varying float vA;
void main(){
  float sp=uSp*(.86+.28*aO.w);vec3 v=vec3(uWind.x,-sp,uWind.y);vec3 q=aO.xyz*uBox;
  if(uSnow>.5){q.x+=sin(uT*.8+aO.w*40.+q.y*.3)*.7;q.z+=cos(uT*.7+aO.w*31.+q.y*.25)*.7;}
  q=mod(q+v*uT-uCam,uBox)-uBox*.5;
  vec3 wp=uCam+q;vec4 vp=viewMatrix*vec4(wp,1.);float dist=length(vp.xyz);
  vec3 dv=normalize(mat3(viewMatrix)*v);
  vec3 head=vp.xyz,tail=vp.xyz-dv*uLen*(.75+.5*aO.w);
  vec2 sd=normalize(vec2(-dv.y,dv.x)+vec2(1e-5));
  float wn=(uSnow>.5?.045:.021)*(1.+dist*.05);float w=max(wn,dist*1.7/uPx);
  vec3 P=mix(tail,head,position.y);P.xy+=sd*position.x*w;
  gl_Position=projectionMatrix*vec4(P,1.);
  vQ=vec2(position.x*2.,position.y);
  float edge=1.-smoothstep(uBox.x*.32,uBox.x*.5,dist);
  float vy=1.-smoothstep(uBox.y*.36,uBox.y*.5,abs(q.y));
  vA=edge*vy*smoothstep(.5,2.,dist)*(.45+.55*aO.w)*clamp(wn/w,.65,1.);
}`,
    fragmentShader: `uniform vec3 uCol;uniform float uFlash,uSnow;varying vec2 vQ;varying float vA;
void main(){float a;
  if(uSnow>.5){float r=length(vec2(vQ.x,(vQ.y-.5)*2.));a=smoothstep(1.,.35,r)*.9;}
  else a=smoothstep(1.,.1,abs(vQ.x))*pow(vQ.y,1.2)*.95;
  a*=vA;if(a<.004)discard;
  gl_FragColor=vec4(uCol*(uSnow>.5?1.:1.3)*(1.+uFlash*5.),a);
}`,
  });
  rainL = new THREE.Mesh(g, m);
  rainL.frustumCulled = false;
  rainL.visible = false;
  rainL.renderOrder = 3;
  SC.add(rainL);
}
function updRain(dt, show, cold, frac, day, st) {
  rainL.visible = show;
  if (!show) return;
  const u = RAINU,
    W = G.wx,
    gust = 1 + 0.35 * Math.sin(G.time * 0.7) + 0.15 * Math.sin(G.time * 1.9);
  u.uT.value = (u.uT.value + dt) % 2400;
  u.uCam.value.set(P.x, P.y + 1.6, P.z);
  u.uSnow.value = cold ? 1 : 0;
  u.uSp.value = cold ? 2.7 : st ? 46 : 32;
  u.uLen.value = cold ? 0.08 : u.uSp.value * 0.034;
  if (cold) u.uWind.value.set(Math.sin(G.time * 0.5) * 1.3, Math.cos(G.time * 0.37) * 0.9);
  else u.uWind.value.set((st ? 9 : 3) * gust, (st ? 3 : 1) * gust);
  rainL.geometry.instanceCount = Math.floor(RAIN_N * clamp(frac, 0.2, 1) * (cold ? 0.75 : 1));
  const l = 0.16 + 0.84 * day;
  if (cold) u.uCol.value.set(0.88 * l + 0.08, 0.92 * l + 0.09, 1 * l + 0.12);
  else u.uCol.value.set(0.6 * l + 0.05, 0.67 * l + 0.06, 0.8 * l + 0.09);
  u.uFlash.value = W.flash;
  u.uPx.value = (FX.on && FX.post ? FX.H : R.domElement.height) / (2 * Math.tan((CAM.fov * Math.PI) / 360));
}
/* respingos no chão: anéis que se expandem */
const SPL_N = 260;
function makeSplash() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPL_N * 3), 3));
  g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(SPL_N), 1));
  rainS = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: RAINU,
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float aA;uniform float uPx;varying float vE;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float e=clamp(aA*2.2,0.,1.);vE=e;
  gl_PointSize=(aA>.46||position.y<-900.)?0.:clamp((.05+.34*e)*uPx/(-mv.z),1.,64.);}`,
      fragmentShader: `uniform vec3 uCol;uniform float uFlash;varying float vE;
void main(){float r=length(gl_PointCoord-.5)*2.;float ring=exp(-pow((r-.72)*4.5,2.));float a=ring*(1.-vE)*(1.-vE)*.75;if(a<.01)discard;gl_FragColor=vec4(uCol*(1.+uFlash*5.),a);}`,
    }),
  );
  rainS.frustumCulled = false;
  rainS.visible = false;
  SC.add(rainS);
  for (let i = 0; i < SPL_N; i++) RS.push({ t: Math.random() * 0.3, d: 0.3 });
}
const RS = [],
  CRK = [],
  RN = 1600,
  WATERC = C3(0.05, 0.15, 0.4);
function makeSkyDome() {
  skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(300, 24, 16),
    new THREE.ShaderMaterial({
      uniforms: {
        top: { value: new THREE.Color() },
        hor: { value: new THREE.Color() },
        sunCol: { value: new THREE.Color(1, 0.86, 0.58) },
        sunDir: { value: new THREE.Vector3(0, 1, 0.25) },
        sunAmt: { value: 0 },
      },
      vertexShader: `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform vec3 top;uniform vec3 hor;uniform vec3 sunCol;uniform vec3 sunDir;uniform float sunAmt;varying vec3 vP;
void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.0,1.0);vec3 c=mix(hor,top,pow(h,0.5));
float s=max(dot(d,normalize(sunDir)),0.0);c+=sunCol*(pow(s,5.0)*0.28+pow(s,48.0)*0.55)*sunAmt;
c=mix(c,hor*0.85,clamp(-d.y*4.0,0.0,1.0));gl_FragColor=vec4(c,1.0);}`,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  SC.add(skyDome);
  makeSplash();
}
function cloudGeo(w, h, d) {
  const g = new THREE.BufferGeometry(),
    p = [],
    c = [],
    ix = [];
  for (let f = 0; f < 6; f++) {
    const F = FACES[f],
      b = p.length / 3,
      sh = 0.55 + F.s * 0.45;
    for (let k = 0; k < 4; k++) {
      p.push((F.c[k][0] - 0.5) * w, (F.c[k][1] - 0.5) * h, (F.c[k][2] - 0.5) * d);
      c.push(sh, sh, sh);
    }
    ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3));
  g.setIndex(ix);
  return g;
}
function makeClouds() {
  CLOUD_MAT = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    fog: false,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const grp = new THREE.Group();
  for (let i = 0; i < 30; i++) {
    const c = new THREE.Group(),
      n = 3 + ri(4),
      W = 10 + Math.random() * 14;
    for (let k = 0; k < n; k++) {
      const w = W * (0.5 + Math.random() * 0.6),
        d = W * (0.4 + Math.random() * 0.5),
        h = 2 + Math.random() * 1.6,
        m = new THREE.Mesh(cloudGeo(w, h, d), CLOUD_MAT);
      m.position.set(
        (Math.random() - 0.5) * W,
        (Math.random() - 0.5) * 1.4 + (k % 2 ? h * 0.6 : 0),
        (Math.random() - 0.5) * W * 0.8,
      );
      c.add(m);
    }
    c.position.set((Math.random() - 0.5) * 220, 92 + Math.random() * 8, (Math.random() - 0.5) * 220);
    grp.add(c);
  }
  return grp;
}
/* rachaduras ao quebrar blocos */
function makeCrack() {
  const pts = [],
    ws = [0, 1, 2].map(() => [2 + ri(12), 2 + ri(12)]);
  for (let k = 0; k < 50; k++)
    ws.forEach((w) => {
      pts.push([w[0], w[1]]);
      w[0] = clamp(w[0] + pick([-1, 0, 1]), 0, 15);
      w[1] = clamp(w[1] + pick([-1, 0, 1]), 0, 15);
    });
  for (let s = 0; s < 10; s++) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,.62)';
    const n = Math.floor((pts.length * (s + 1)) / 10);
    for (let k = 0; k < n; k++) g.fillRect(pts[k][0], pts[k][1], 1, 1);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    CRK.push(t);
  }
  crackM = new THREE.Mesh(
    new THREE.BoxGeometry(1.006, 1.006, 1.006),
    new THREE.MeshBasicMaterial({
      map: CRK[0],
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  crackM.visible = false;
  SC.add(crackM);
}
let tfT = 0,
  tfL = [];
function torchFx() {
  if (!G.run || G.paused) return;
  const now = performance.now();
  if (now > tfT) {
    tfT = now + 1000;
    tfL = [];
    torches.forEach((t) => {
      if (Math.abs(t[0] - P.x) < 18 && Math.abs(t[2] - P.z) < 18 && Math.abs(t[1] - P.y) < 12) tfL.push(t);
    });
  }
  if (!tfL.length || PART.length > 80 || Math.random() > 0.45) return;
  const t = pick(tfL);
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.06, 0.06),
    new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xffb030 : 0xff7a1a }),
  );
  m.position.set(t[0] + 0.5 + rr(-0.05, 0.05), t[1] + 0.7, t[2] + 0.5 + rr(-0.05, 0.05));
  SC.add(m);
  PART.push({ m, vx: rr(-0.2, 0.2), vy: rr(0.8, 1.6), vz: rr(-0.2, 0.2), t: rr(0.25, 0.5) });
}
function updCrack() {
  torchFx();
  if (mining && mining.t > 0 && mining.need < 1e6 && G.mode !== 'creative' && !G.paused && !G.ui) {
    crackM.visible = true;
    crackM.position.set(mining.x + 0.5, mining.y + 0.5, mining.z + 0.5);
    const st = clamp(Math.floor((mining.t / mining.need) * 10), 0, 9);
    if (crackM.material.map !== CRK[st]) crackM.material.map = CRK[st];
  } else crackM.visible = false;
}
function updSplash(dt, show, frac) {
  rainS.visible = show;
  if (!show) return;
  const pa = rainS.geometry.attributes.position.array,
    n = Math.floor(RS.length * frac);
  rainS.geometry.setDrawRange(0, n);
  for (let i = 0; i < n; i++) {
    const r = RS[i];
    r.t -= dt;
    if (r.t > 0) continue;
    r.t = rr(0.12, 0.4);
    const x = P.x + rr(-10, 10),
      z = P.z + rr(-10, 10),
      fx = Math.floor(x),
      fz = Math.floor(z),
      sy = surfaceY(fx, fz);
    if (sy < 0) {
      pa[i * 3 + 1] = -999;
      continue;
    }
    let y = sy + 1.04;
    if (sy < SEA && getB(fx, SEA, fz) === B.WATER) y = SEA + 0.9;
    pa[i * 3] = x;
    pa[i * 3 + 1] = y;
    pa[i * 3 + 2] = z;
  }
  rainS.geometry.attributes.position.needsUpdate = true;
}
function cl(c) {
  c.r = clamp(c.r, 0, 1);
  c.g = clamp(c.g, 0, 1);
  c.b = clamp(c.b, 0, 1);
  return c;
}
function greyC(c, a) {
  const g = (c.r + c.g + c.b) / 3;
  c.r = lerp(c.r, g * 0.85, a);
  c.g = lerp(c.g, g * 0.88, a);
  c.b = lerp(c.b, g * 0.95, a);
}
function updSky(dt) {
  const W = G.wx,
    day = daylight(),
    dusk = Math.max(0, 1 - Math.abs(Math.cos((G.tod - 0.25) * 6.2832)) * 2.2) * (W.rain ? 0.3 : 1);
  const zen = C3(lerp(0.015, 0.17, day), lerp(0.025, 0.4, day), lerp(0.07, 0.88, day)),
    hor = C3(lerp(0.03, 0.6, day), lerp(0.05, 0.8, day), lerp(0.1, 0.98, day));
  hor.r += dusk * 0.62;
  hor.g += dusk * 0.24;
  hor.b -= dusk * 0.2;
  zen.r += dusk * 0.12;
  zen.b += dusk * 0.03;
  if (W.rain) {
    greyC(zen, 0.7);
    greyC(hor, 0.62);
  }
  if (W.storm) {
    zen.multiplyScalar(0.5);
    hor.multiplyScalar(0.62);
  }
  const fgv = W.fog || 0;
  if (fgv > 0) {
    const g2 = Math.max(0.35, (hor.r + hor.g + hor.b) / 3);
    for (const c of [zen, hor]) {
      c.r = lerp(c.r, g2 * 0.95, fgv * 0.85);
      c.g = lerp(c.g, g2 * 0.97, fgv * 0.85);
      c.b = lerp(c.b, g2, fgv * 0.85);
    }
  }
  if (W.flash > 0) {
    const f = W.flash * 1.4;
    for (const c of [zen, hor]) {
      c.r += f;
      c.g += f;
      c.b += f * 1.05;
    }
  }
  if (G.dim === 1) {
    zen.setRGB(0.1, 0.015, 0.012);
    hor.setRGB(0.34, 0.07, 0.045);
  }
  cl(zen);
  cl(hor);
  const under = skyAt(Math.floor(P.x), Math.floor(P.y + 1.6), Math.floor(P.z)) < 1,
    hw = P.head;
  SC.background = FX.on ? null : hw ? WATERC : hor;
  SC.fog.color.copy(hor);
  const far = CFG.rd * 16 * (G.dim ? 0.62 : 1) * (W.storm ? 0.6 : W.rain ? 0.76 : 0.98) * lerp(1, 0.2, fgv);
  SC.fog.near = far * lerp(G.zm ? 0.2 : 0.5, 0.05, fgv);
  SC.fog.far = far * (G.zm ? 0.92 : 1);
  if (hw) {
    SC.fog.color.copy(WATERC);
    SC.fog.near = 1;
    SC.fog.far = lerp(12, 30, daylight());
  }
  /* domo do céu com gradiente e brilho do sol */
  const a = (G.tod - 0.25) * 6.2832,
    sx = Math.sin(a),
    sy = Math.cos(a),
    U = skyDome.material.uniforms;
  skyDome.visible = !hw && !FX.on;
  skyDome.position.set(P.x, P.y, P.z);
  U.top.value.copy(zen);
  U.hor.value.copy(hor);
  U.sunDir.value.set(sx, sy, 0.25);
  U.sunCol.value.setRGB(1, 0.86 - dusk * 0.3, 0.58 - dusk * 0.38);
  U.sunAmt.value = clamp(day * 0.55 + dusk * 1.25, 0, 1.3) * (W.rain ? 0.2 : 1) * (1 - fgv * 0.6);
  /* tom de luz nos blocos: azulado à noite, quente no pôr do sol, clarão nos raios */
  let tr = lerp(0.36, 1, day) + dusk * 0.16,
    tg = lerp(0.42, 1, day) + dusk * 0.01,
    tb = lerp(0.62, 1, day) - dusk * 0.14;
  if (W.flash > 0) {
    const f = W.flash * 0.7;
    tr += f;
    tg += f;
    tb += f;
  }
  if (hw) {
    tr = 0.55;
    tg = 0.78;
    tb = 0.92;
  }
  if (G.dim === 1) {
    tr = 0.95;
    tg = 0.55;
    tb = 0.5;
  }
  for (const m of [matO, matW, matH]) m.color.setRGB(clamp(tr, 0, 1.1), clamp(tg, 0, 1.1), clamp(tb, 0, 1.1));
  sunS.position.set(P.x + sx * 120, P.y + sy * 120, P.z + 30);
  moonS.position.set(P.x - sx * 120, P.y - sy * 120, P.z - 30);
  sunGlow.position.copy(sunS.position);
  moonGlow.position.copy(moonS.position);
  sunGlow.material.opacity = clamp((day + dusk) * 0.9, 0, 1) * (W.rain ? 0.25 : 1);
  moonGlow.material.opacity = clamp(1 - day * 1.5, 0, 1) * (W.rain ? 0.2 : 0.8);
  stars.position.set(P.x, P.y, P.z);
  stars.material.opacity = clamp(1 - day * 1.6, 0, 0.9) * (W.rain ? 0 : 1);
  sunS.visible = sunGlow.visible = !hw && !FX.on;
  moonS.visible = moonGlow.visible = !hw && !FX.on;
  stars.visible = !FX.on && !G.dim;
  if (G.dim) {
    sunS.visible = sunGlow.visible = moonS.visible = moonGlow.visible = false;
  }
  /* nuvens */
  cloudG.visible = CFG.clouds && !hw && !FX.on && !G.dim;
  const cs = lerp(0.32, 1, day) * (W.storm ? 0.42 : W.rain ? 0.68 : 1),
    fl = W.flash * 0.9;
  CLOUD_MAT.color.setRGB(
    clamp(cs * (1 + dusk * 0.35) + fl, 0, 1.2),
    clamp(cs * (1 - dusk * 0.1) + fl, 0, 1.2),
    clamp(cs * (1 - dusk * 0.35) + fl * 1.05, 0, 1.2),
  );
  CLOUD_MAT.opacity = W.storm ? 0.96 : W.rain ? 0.9 : 0.84;
  const cv = dt * (1.4 + (W.storm ? 3 : 0));
  cloudG.children.forEach((c) => {
    c.position.x += cv;
    if (c.position.x > P.x + 110) c.position.x -= 220;
    else if (c.position.x < P.x - 110) c.position.x += 220;
    if (c.position.z > P.z + 110) c.position.z -= 220;
    else if (c.position.z < P.z - 110) c.position.z += 220;
  });
  /* chuva / neve */
  const cold = W.snow || biomeAt(P.x, P.z).temp < 0.37,
    show = W.rain && !under && !hw,
    frac = clamp(W.storm ? 1 : W.ri, 0.15, 1);
  updRain(dt, show, cold, frac, day, W.storm);
  updSplash(dt, show && !cold, frac);
  FXupd(dt, zen, hor, day, dusk, sx, sy, fgv, hw, under, cold);
  audioWx(dt, cold, under, hw);
  updBolts(dt);
}
function updCamera() {
  CAM.position.set(P.x, P.y + (inp.sneak ? 1.5 : 1.62), P.z);
  CAM.rotation.order = 'YXZ';
  CAM.rotation.set(P.pitch, P.yaw, 0);
  if (FX.ready && FX.on) FX.cam();
  if (G.shake > 0) {
    G.shake -= 0.03;
    CAM.position.x += (Math.random() - 0.5) * G.shake * 0.3;
    CAM.position.y += (Math.random() - 0.5) * G.shake * 0.3;
  }
  const fv = CFG.fov + (inp.sprint && inp.fw > 0 ? 6 : 0);
  if (Math.abs(CAM.fov - fv) > 0.1) {
    CAM.fov = lerp(CAM.fov, fv, 0.15);
    CAM.updateProjectionMatrix();
  }
  if (heldG) {
    const s = heldItem(),
      key = s ? s.id : 0;
    if (key !== heldKey) {
      heldKey = key;
      buildHeld(s);
    }
    const sw = P.swing,
      bob = Math.sin(G.time * 8) * Math.min(0.02, Math.hypot(P.vx, P.vz) * 0.004);
    heldG.position.set(0.42, -0.4 + bob - Math.sin(sw * 3.14) * 0.1, -0.7);
    heldG.rotation.set(-Math.sin(sw * 3.14) * 0.9, -0.5, 0);
  }
}
function cubeGeo(id) {
  const bd = BD[id],
    g = new THREE.BufferGeometry(),
    p = [],
    u = [],
    c = [],
    ix = [],
    e = 1 / 8;
  for (let f = 0; f < 6; f++) {
    const F = FACES[f],
      tile =
        f === 2
          ? bd.t[0]
          : f === 3
            ? bd.t[1]
            : bd.front && (f === 4 || (bd.alt && f < 2))
              ? bd.front
              : bd.t[2],
      tx = (tile % 8) * e,
      ty = (Math.floor(tile / 8) * e) / 4,
      b = p.length / 3;
    for (let k = 0; k < 4; k++) {
      p.push((F.c[k][0] - 0.5) * 0.32, (F.c[k][1] - 0.5) * 0.32, (F.c[k][2] - 0.5) * 0.32);
      u.push(tx + (UVC[k][0] ? e : 0), 1 - (ty + (UVC[k][1] ? 0 : e / 4)));
      c.push(F.s, F.s, F.s);
    }
    ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(u), 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3));
  g.setIndex(ix);
  return g;
}
function buildHeld(s) {
  while (heldG.children.length) heldG.remove(heldG.children[0]);
  if (!s) return;
  if (BD[s.id] && !BD[s.id].cross) {
    heldG.add(new THREE.Mesh(cubeGeo(s.id), matH));
  } else {
    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    img.onload = () => {
      tex.needsUpdate = true;
    };
    img.src = icon(s.id);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }),
    );
    m.rotation.set(0, 0.2, 0.4);
    heldG.add(m);
  }
  heldG.children.forEach((m) => {
    m.renderOrder = 999;
    m.material.depthTest = false;
  });
}
/* ---- HUD ---- */
let hudKey = '';
function renderHotbar() {
  const h = $('hotbar');
  h.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const s = P.inv[i],
      d = document.createElement('div');
    d.className = 'hs' + (i === G.hot ? ' on' : '');
    if (s) {
      d.innerHTML =
        `<img src="${icon(s.id)}">` +
        (s.n > 1 ? `<b>${s.n}</b>` : '') +
        (isTool(s.id)
          ? `<i style="width:${(s.d / IT[s.id].dur) * 100}%;background:hsl(${(s.d / IT[s.id].dur) * 120},80%,50%)"></i>`
          : '');
    }
    d.onpointerdown = (e) => {
      e.stopPropagation();
      audioInit();
      setHot(i);
    };
    h.append(d);
  }
}
function updHud() {
  updCrack();
  const key = [
    P.hp | 0,
    P.food | 0,
    xpLevel()[0],
    Math.floor(xpLevel()[1] * 20),
    P.air | 0,
    P.inv
      .map((s) => (s ? s.id + ':' + s.n + ':' + s.d : ''))
      .slice(0, 9)
      .join('|'),
    G.hot,
    G.mode,
  ].join('/');
  if (key !== hudKey) {
    hudKey = key;
    renderHotbar();
    const sv = G.mode === 'survival' || G.mode === 'adventure';
    $('hp').style.display = $('fd').style.display = sv ? 'flex' : 'none';
    if (sv) {
      let h = '';
      for (let i = 0; i < 10; i++) {
        const v = P.hp - i * 2;
        h += `<i class="${v >= 2 ? 'f' : v >= 1 ? 'h' : 'e'}">♥</i>`;
      }
      $('hp').innerHTML = h;
      h = '';
      for (let i = 0; i < 10; i++) {
        const v = P.food - i * 2;
        h += `<i class="d ${v >= 2 ? 'f' : v >= 1 ? 'h' : 'e'}">●</i>`;
      }
      $('fd').innerHTML = h;
    }
    const [l, p] = xpLevel();
    $('xpb').style.width = p * 100 + '%';
    $('xpl').textContent = sv && (l > 0 || P.xp > 0) ? l : '';
    $('xpw').style.display = sv ? 'block' : 'none';
  }
  $('air').style.display = P.head && G.mode !== 'creative' ? 'block' : 'none';
  if (P.head) $('air').textContent = 'o '.repeat(Math.ceil(P.air));
  $('dmg').style.opacity =
    P.hurtT > 0 ? (0.55 * P.hurtT) / 0.4 : P.hp < 5 && P.hp > 0 && G.mode === 'survival' ? 0.18 : 0;
  if (G.debug) {
    $('dbg').textContent =
      `XYZ ${P.x.toFixed(1)} ${P.y.toFixed(1)} ${P.z.toFixed(1)}\nBioma: ${biomeName(Math.floor(P.x), Math.floor(P.z))}\nChunks: ${chunks.size}  Mobs: ${MOBS.length}\nFPS: ${fpsA.toFixed(0)}  Hora: ${(G.tod * 24) | 0}h\nModo: ${G.mode}  Dif: ${G.diff}`;
  }
}
function toast(t) {
  const e = $('toast');
  e.textContent = t;
  e.style.opacity = 1;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.style.opacity = 0), 2200);
}
/* ---- interface de inventário ---- */
const UI = { type: null, grid: [], size: 0, cur: null, ent: null, split: false };
const slotObj = (arr, i) => ({
  get: () => arr[i],
  set: (s) => {
    arr[i] = s;
  },
});
function openUI(type, ent) {
  audioInit();
  SND.open(type);
  UI.type = type;
  UI.ent = ent ? ents.get(bk(ent.x, ent.y, ent.z)) : null;
  UI.cur = null;
  UI.size = type === 'table' ? 3 : 2;
  UI.grid = Array(UI.size * UI.size).fill(null);
  G.ui = type;
  if (document.pointerLockElement) document.exitPointerLock();
  inp.brk = false;
  renderUI();
  $('sUI').classList.add('on');
}
function closeUI() {
  if (!UI.type) return;
  SND.close(UI.type);
  UI.grid.forEach((s) => s && give(s.id, s.n, s.d));
  if (UI.cur) give(UI.cur.id, UI.cur.n, UI.cur.d);
  UI.cur = null;
  UI.grid = [];
  UI.type = null;
  G.ui = null;
  $('sUI').classList.remove('on');
  $('curI').style.display = 'none';
  hudKey = '';
  if (!coarse && G.run && !G.paused) lockPtr();
}
function clickSlot(sl, btn) {
  const right = btn === 2 || UI.split,
    c = UI.cur,
    s = sl.get();
  if (sl.out) {
    const r = sl.out();
    if (!r) return;
    if (UI.type === 'furnace') {
      if (!c) {
        UI.cur = r.take();
      } else if (c.id === r.id && c.n + r.n <= 64) {
        c.n += r.n;
        r.take();
      }
      return;
    }
    if (!c || (c.id === r.id && c.n + r.n <= maxStack(r.id))) {
      const t = { id: r.id, n: r.n, d: isTool(r.id) ? IT[r.id].dur : 0 };
      UI.grid.forEach((g, i) => {
        if (g) {
          g.n--;
          if (g.n <= 0) UI.grid[i] = null;
        }
      });
      if (c) c.n += r.n;
      else UI.cur = t;
    }
    return;
  }
  if (!c) {
    if (s) {
      if (right && s.n > 1) {
        const h = Math.ceil(s.n / 2);
        UI.cur = { id: s.id, n: h, d: s.d };
        s.n -= h;
      } else {
        UI.cur = s;
        sl.set(null);
      }
    }
  } else {
    if (!s) {
      if (right) {
        sl.set({ id: c.id, n: 1, d: c.d });
        c.n--;
        if (c.n <= 0) UI.cur = null;
      } else {
        sl.set(c);
        UI.cur = null;
      }
    } else if (s.id === c.id && maxStack(s.id) > 1) {
      const room = maxStack(s.id) - s.n,
        a = right ? Math.min(1, room) : Math.min(room, c.n);
      s.n += a;
      c.n -= a;
      if (c.n <= 0) UI.cur = null;
    } else if (!right) {
      sl.set(c);
      UI.cur = s;
    }
  }
}
function slotEl(sl, extra) {
  const d = document.createElement('div');
  d.className = 'sl' + (extra || '');
  const s = sl.out ? sl.out() : sl.get();
  if (s) {
    d.innerHTML =
      `<img src="${icon(s.id)}">` +
      (s.n > 1 ? `<b>${s.n}</b>` : '') +
      (s.d && isTool(s.id)
        ? `<i style="width:${(s.d / IT[s.id].dur) * 100}%;background:hsl(${(s.d / IT[s.id].dur) * 120},80%,50%)"></i>`
        : '');
    d.title = itemDef(s.id).name;
  }
  let pt = 0,
    pid = null;
  d.onpointerdown = (e) => {
    if (e.button === 2) return;
    e.preventDefault();
    pt = performance.now();
    pid = e.pointerId;
    d.classList.add('pr');
  };
  d.onpointerleave = () => {
    d.classList.remove('pr');
  };
  d.onpointerup = (e) => {
    if (e.button === 2 || pid !== e.pointerId) return;
    pid = null;
    e.preventDefault();
    const lg = e.pointerType !== 'mouse' && performance.now() - pt > 420;
    SND.click();
    clickSlot(sl, lg ? 2 : 0);
    renderUI();
  };
  d.oncontextmenu = (e) => {
    e.preventDefault();
    clickSlot(sl, 2);
    renderUI();
  };
  return d;
}
function grid(slots, cols) {
  const g = document.createElement('div');
  g.className = 'gr';
  g.style.gridTemplateColumns = `repeat(${cols},44px)`;
  g.style.setProperty('--cols', cols);
  slots.forEach((s) => g.append(slotEl(s)));
  return g;
}
function renderUI() {
  const box = $('uiBox');
  box.innerHTML = '';
  const t = UI.type,
    mk = (a, i) => slotObj(a, i);
  const h = document.createElement('h3');
  h.textContent = {
    inv: 'Inventário',
    table: 'Bancada de trabalho',
    furnace: 'Fornalha',
    chest: 'Baú',
    creative: 'Itens (Criativo)',
  }[t];
  box.append(h);
  if (t === 'inv' || t === 'table') {
    const row = document.createElement('div');
    row.className = 'rw';
    row.append(
      grid(
        UI.grid.map((_, i) => mk(UI.grid, i)),
        UI.size,
      ),
    );
    const ar = document.createElement('span');
    ar.textContent = '➜';
    ar.className = 'ar';
    row.append(ar);
    const res = matchRecipe(UI.grid, UI.size);
    row.append(grid([{ get: () => null, out: () => (res ? { id: res.id, n: res.n } : null) }], 1));
    box.append(row);
  }
  if (t === 'furnace') {
    const e = UI.ent,
      row = document.createElement('div');
    row.className = 'rw';
    const col = document.createElement('div');
    col.append(
      grid([{ get: () => e.in, set: (s) => (e.in = s) }], 1),
      grid([{ get: () => e.fuel, set: (s) => (e.fuel = s) }], 1),
    );
    row.append(col);
    const ar = document.createElement('span');
    ar.className = 'ar';
    ar.innerHTML = `🔥<br>${e.burn > 0 ? '■' : '□'} ${Math.round((e.cook / 10) * 100)}%`;
    row.append(ar);
    row.append(
      grid(
        [
          {
            get: () => null,
            out: () =>
              e.out
                ? {
                    id: e.out.id,
                    n: e.out.n,
                    take: () => {
                      const o = e.out;
                      e.out = null;
                      return o;
                    },
                  }
                : null,
          },
        ],
        1,
      ),
    );
    box.append(row);
  }
  if (t === 'chest')
    box.append(
      grid(
        UI.ent.slots.map((_, i) => mk(UI.ent.slots, i)),
        9,
      ),
    );
  if (t === 'creative') {
    const pal = document.createElement('div');
    pal.className = 'gr pal';
    pal.style.gridTemplateColumns = 'repeat(9,44px)';
    const ids = [];
    for (let i = 1; i < BD.length; i++) if (BD[i] && !BD[i].liquid) ids.push(i);
    Object.keys(IT).forEach((k) => ids.push(+k));
    ids.forEach((id) => {
      const d = document.createElement('div');
      d.className = 'sl';
      d.innerHTML = `<img src="${icon(id)}">`;
      d.title = itemDef(id).name;
      const mkc = (r) => {
        UI.cur = { id, n: r ? 1 : maxStack(id), d: isTool(id) ? IT[id].dur : 0 };
        renderUI();
      };
      d.onclick = () => mkc(false);
      d.oncontextmenu = (e) => {
        e.preventDefault();
        mkc(true);
      };
      pal.append(d);
    });
    box.append(pal);
  }
  const inv = document.createElement('div');
  inv.className = 'iv';
  if (t !== 'creative' || true) {
    const sp = document.createElement('div');
    sp.className = 'sp';
    sp.textContent = '';
    inv.append(
      grid(
        Array.from({ length: 27 }, (_, i) => mk(P.inv, 9 + i)),
        9,
      ),
    );
    const hb = grid(
      Array.from({ length: 9 }, (_, i) => mk(P.inv, i)),
      9,
    );
    hb.style.marginTop = '8px';
    inv.append(hb);
  }
  box.append(inv);
  const bar = document.createElement('div');
  bar.className = 'rw';
  const sb = document.createElement('button');
  sb.className = 'btn mini' + (UI.split ? ' sel' : '');
  sb.textContent = 'Dividir (toque)';
  sb.onclick = () => {
    UI.split = !UI.split;
    renderUI();
  };
  bar.append(sb);
  if (t === 'creative') {
    const tb = document.createElement('button');
    tb.className = 'btn mini';
    tb.textContent = '🗑 Descartar cursor';
    tb.onclick = () => {
      UI.cur = null;
      renderUI();
    };
    bar.append(tb);
  }
  const cb = document.createElement('button');
  cb.className = 'btn mini pri';
  cb.textContent = 'Fechar';
  cb.onclick = closeUI;
  bar.append(cb);
  box.append(bar);
  const ci = $('curI');
  if (UI.cur) {
    ci.style.display = 'block';
    ci.innerHTML = `<img src="${icon(UI.cur.id)}">` + (UI.cur.n > 1 ? `<b>${UI.cur.n}</b>` : '');
  } else ci.style.display = 'none';
  hudKey = '';
}
addEventListener('pointermove', (e) => {
  const ci = $('curI');
  if (ci.style.display === 'block') {
    ci.style.left = e.clientX + 4 + 'px';
    ci.style.top = e.clientY + 4 + 'px';
  }
});
setInterval(() => {
  if (UI.type === 'furnace' && G.ui === 'furnace') renderUI();
}, 700);
