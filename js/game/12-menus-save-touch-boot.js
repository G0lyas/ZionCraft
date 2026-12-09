'use strict';
/* ---- menus ---- */
function show(id) {
  document.querySelectorAll('.scr').forEach((s) => {
    if (s.id !== 'sUI') s.classList.toggle('on', s.id === id);
  });
  SND.click();
}
function togglePause(force) {
  if (!G.run || G.ui === 'dead') return;
  if (G.ui && G.ui !== 'pause') return;
  G.paused = force === true ? true : !G.paused;
  G.ui = G.paused ? 'pause' : null;
  if (G.paused) {
    if (document.pointerLockElement) document.exitPointerLock();
    show('sPause');
    saveWorld();
  } else {
    show('none');
    if (!coarse) lockPtr();
  }
}
function showDeath() {
  $('dScore').textContent = 'Nível ' + xpLevel()[0] + ' · ' + Math.floor(G.time / 60) + ' min';
  show('sDead');
}
function hideDeath() {
  show('none');
}
/* ---- salvamento (IndexedDB) ---- */
const IDB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      if (this.db) return res(this.db);
      const r = indexedDB.open('voxelia', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('w');
      r.onsuccess = () => {
        this.db = r.result;
        res(this.db);
      };
      r.onerror = () => rej(r.error);
    });
  },
  async put(items) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tx = db.transaction('w', 'readwrite'),
        st = tx.objectStore('w');
      for (const [k, v] of items) st.put(v, k);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  },
  async all() {
    const db = await this.open();
    return new Promise((res, rej) => {
      const o = {},
        st = db.transaction('w').objectStore('w'),
        rq = st.openCursor();
      rq.onsuccess = () => {
        const c = rq.result;
        if (c) {
          o[c.key] = c.value;
          c.continue();
        } else res(o);
      };
      rq.onerror = () => rej(rq.error);
    });
  },
  async clear() {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tx = db.transaction('w', 'readwrite');
      tx.objectStore('w').clear();
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  },
};
async function saveWorld() {
  if (!G.run) return;
  try {
    const items = [
      [
        'meta',
        {
          dim: G.dim,
          seed: SEED,
          mode: G.mode,
          zm: G.zm ? 1 : 0,
          zs: G.zm ? P.zs : null,
          diff: G.diff,
          tod: G.tod,
          time: G.time,
          hot: G.hot,
          wx: {
            rain: G.wx.rain,
            t: G.wx.t,
            storm: G.wx.storm,
            snow: G.wx.snow,
            fog: G.wx.fog,
            lock: G.wx.lock,
            ri: G.wx.ri,
          },
          p: {
            x: P.x,
            y: P.y,
            z: P.z,
            yaw: P.yaw,
            pitch: P.pitch,
            hp: P.hp,
            food: P.food,
            sat: P.sat,
            xp: P.xp,
            spawn: P.spawn,
            fly: P.fly,
          },
          inv: P.inv,
          ents: [...ents],
          meta: [...metaB],
        },
      ],
    ];
    const mods = new Map(savedChunks);
    chunks.forEach((c, k) => {
      if (c.mod) mods.set(k, c.d);
    });
    mods.forEach((d, k) => items.push(['c:' + k, d]));
    await IDB.put(items);
  } catch (e) {
    console.warn('save', e);
  }
}
async function hasSave() {
  try {
    const a = await IDB.all();
    return !!a.meta;
  } catch (e) {
    return false;
  }
}
async function startGame(o) {
  audioInit();
  MUS.next = Math.max(MUS.end + 6000, performance.now() + 10000);
  worldReset();
  savedChunks = new Map();
  Object.assign(G, {
    dim: 0,
    run: false,
    paused: false,
    ui: null,
    spawnT: 0,
    shake: 0,
    hot: 0,
    mode: o.mode || 'survival',
    diff: o.diff == null ? 2 : o.diff,
  });
  P.inv.fill(null);
  P.dead = false;
  P.hp = 20;
  P.food = 20;
  P.sat = 5;
  P.air = 10;
  P.xp = 0;
  P.fly = false;
  P.vx = P.vy = P.vz = 0;
  P.fall = 0;
  P.pitch = 0;
  if (o.load) {
    const a = await IDB.all(),
      m = a.meta;
    SEED = m.seed;
    G.mode = m.mode;
    G.zm = !!m.zm;
    if (m.zm && m.zs)
      P.zs = Object.assign(
        {
          th: 20,
          bl: 0,
          inf: 0,
          imm: 0,
          kills: 0,
          days: 0,
          bag: false,
          bagSlots: Array(27).fill(null),
          en: 0,
        },
        m.zs,
      );
    G.diff = m.diff;
    G.tod = m.tod;
    G.time = m.time;
    G.hot = m.hot || 0;
    G.wx.rain = m.wx.rain;
    G.wx.t = m.wx.t;
    Object.assign(G.wx, {
      storm: !!m.wx.storm,
      snow: !!m.wx.snow,
      fog: m.wx.fog || 0,
      lock: !!m.wx.lock,
      ri: m.wx.ri || 0.65,
    });
    Object.assign(P, m.p);
    G.dim = m.dim || 0;
    P.inv = m.inv;
    ents.clear();
    m.ents.forEach((e) => ents.set(e[0], e[1]));
    metaB.clear();
    m.meta.forEach((e) => metaB.set(e[0], e[1]));
    for (const k in a)
      if (k.startsWith('c:')) {
        savedChunks.set(k.slice(2), a[k]);
      }
    savedChunks.forEach((d) => {});
  } else {
    let sd = o.seed;
    if (sd === '' || sd == null) sd = Math.floor(Math.random() * 1e9);
    else if (isNaN(+sd)) {
      let h = 7;
      for (const ch of String(sd)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0;
      sd = h;
    }
    SEED = +sd | 0;
    G.tod = 0.3;
    G.time = 0;
    G.wx.rain = false;
    G.wx.t = rr(120, 300);
    Object.assign(G.wx, { storm: false, snow: false, fog: 0, lock: false, ri: 0.65 });
    G.todLock = false;
    G.todSpd = 1;
    const sp = findSpawn();
    P.x = sp[0];
    P.y = sp[1];
    P.z = sp[2];
    P.spawn = sp.slice();
    P.yaw = 0;
    if (G.mode === 'creative') {
      P.fly = false;
    }
  }
  /* pré-carrega a área inicial */
  show('sLoad');
  GFX.grace = 1e15;
  await new Promise((r) => setTimeout(r, 30));
  const t0 = performance.now();
  let ready = false;
  let lerr = 0;
  while (!ready) {
    try {
      manageChunks(40);
    } catch (e) {
      lerr++;
      console.warn('carregar', e);
    }
    const cx = Math.floor(P.x) >> 4,
      cz = Math.floor(P.z) >> 4,
      rd = CFG.rd | 0 || 3,
      R = Math.min(2, rd),
      lim = rd * rd + rd;
    let need = 0,
      ok = 0;
    for (let dz = -R; dz <= R; dz++)
      for (let dx = -R; dx <= R; dx++) {
        if (dx * dx + dz * dz > lim) continue;
        need++;
        const c = chunks.get(ck(cx + dx, cz + dz));
        if (c && (!c.dirty || c.__mErr)) ok++;
      }
    ready = ok >= need;
    const pc = ready ? 100 : Math.min(99, Math.floor((ok / Math.max(1, need)) * 100));
    $('loadT').textContent = 'Gerando mundo... ' + pc + '%';
    await new Promise((r) => setTimeout(r, 0));
    if (performance.now() - t0 > (lerr > 30 ? 3000 : 12000)) break;
  }
  if (!o.load) {
    let y = Math.floor(P.y);
    while (y > 1 && !solidAt(Math.floor(P.x), y - 1, Math.floor(P.z))) y--;
    let gy = 0;
    while (gy++ < WH && y < WH - 2 && boxHit({ x: P.x, y, z: P.z, w: 0.6, h: 1.8 })) y++;
    P.y = y;
    P.spawn = [P.x, y, P.z];
  }
  if (G.mode === 'creative' || G.mode === 'survival' || G.mode === 'adventure') {
    if (!o.load && G.mode === 'survival') {
    }
  }
  if (G.mode === 'creative' && !o.load) {
  }
  G.run = true;
  GFX.grace = performance.now() + 3000;
  show('none');
  $('hud').classList.add('on');
  if (coarse) {
    $('touch').classList.add('on');
    goFull();
  }
  document.body.classList.add('play');
  hudKey = '';
  renderHotbar();
  buildHeld(heldItem());
  heldKey = heldItem() ? heldItem().id : 0;
  if (!coarse) {
    lockPtr();
    setTimeout(() => {
      if (G.run && !document.pointerLockElement && !G.ui && !G.paused)
        toast('Clique na tela para capturar o mouse');
    }, 600);
  }
  toast(
    G.mode === 'survival'
      ? 'Sobreviva! Quebre árvores para começar.'
      : G.mode === 'creative'
        ? 'Modo criativo: toque duas vezes em ESPAÇO para voar'
        : G.mode === 'adventure'
          ? 'Modo aventura'
          : 'Modo espectador',
  );
}
function exitToMenu() {
  saveWorld().then(() => {
    MUS.next = Math.max(MUS.end + 1500, performance.now() + 1200);
    G.run = false;
    G.paused = false;
    G.ui = null;
    $('hud').classList.remove('on');
    $('touch').classList.remove('on');
    document.body.classList.remove('play');
    show('sMenu');
    refreshMenu();
    if (document.pointerLockElement) document.exitPointerLock();
  });
}
async function refreshMenu() {
  $('bCont').disabled = !(await hasSave());
}
function goFull() {
  const d = document.documentElement;
  try {
    if (!(document.fullscreenElement || document.webkitFullscreenElement)) {
      const f = d.requestFullscreen || d.webkitRequestFullscreen;
      if (f) {
        const p = f.call(d);
        p && p.catch && p.catch(() => {});
      }
    }
    if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
  } catch (e) {}
}
function chkRot() {
  document.body.classList.toggle('portrait', innerHeight > innerWidth * 1.05);
}
/* ---- toque ---- */
function setupTouch() {
  const joy = $('joy'),
    knob = $('knob');
  let jp = null,
    jc = null;
  joy.addEventListener('pointerdown', (e) => {
    jp = e.pointerId;
    joy.setPointerCapture(jp);
    const r = joy.getBoundingClientRect();
    jc = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    mv(e);
  });
  const mv = (e) => {
    if (e.pointerId !== jp) return;
    let dx = e.clientX - jc.x,
      dy = e.clientY - jc.y;
    const m = 48,
      l = Math.hypot(dx, dy);
    if (l > m) {
      dx *= m / l;
      dy *= m / l;
    }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    inp.tx = dx / m;
    inp.ty = dy / m;
    G.tsprint = -dy / m > 0.95;
  };
  joy.addEventListener('pointermove', mv);
  const ju = (e) => {
    if (e.pointerId !== jp) return;
    jp = null;
    knob.style.transform = '';
    inp.tx = inp.ty = 0;
    G.tsprint = false;
  };
  joy.addEventListener('pointerup', ju);
  joy.addEventListener('pointercancel', ju);
  const lz = $('lookz');
  let lp = null,
    lx = 0,
    ly = 0,
    lt = 0,
    lm = 0;
  lz.addEventListener('pointerdown', (e) => {
    lp = e.pointerId;
    lz.setPointerCapture(lp);
    lx = e.clientX;
    ly = e.clientY;
    lt = performance.now();
    lm = 0;
    audioInit();
  });
  lz.addEventListener('pointermove', (e) => {
    if (e.pointerId !== lp || G.ui || G.paused) return;
    const dx = e.clientX - lx,
      dy = e.clientY - ly;
    lx = e.clientX;
    ly = e.clientY;
    lm += Math.abs(dx) + Math.abs(dy);
    P.yaw -= dx * 0.006 * CFG.sens * (window.__SK || 1);
    P.pitch = clamp(P.pitch - dy * 0.005 * CFG.sens * (window.__SK || 1), -1.55, 1.55);
  });
  const lu = (e) => {
    if (e.pointerId !== lp) return;
    lp = null;
    if (lm < 8 && performance.now() - lt < 250 && !G.ui && G.run) {
      inp.plc = true;
      inp.tapPlc = 1;
    }
  };
  lz.addEventListener('pointerup', lu);
  lz.addEventListener('pointercancel', lu);

  /* Zoom: o botão fica separado da área de olhar da câmera. */
  const bz = $('bZoom');
  if (bz) {
    let zp = null, zy = 0, zStartFov = CFG.fov, zMoved = false;
    let zoomActive = false;
    let baseFov = CFG.fov;

    bz.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (G.ui || G.paused || !G.run) return;
      zp = e.pointerId;
      bz.setPointerCapture(zp);
      zy = e.clientY;
      zStartFov = CFG.fov;
      zMoved = false;
      bz.classList.add('on');
      audioInit();
    });

    bz.addEventListener('pointermove', (e) => {
      if (e.pointerId !== zp || G.ui || G.paused) return;
      const dy = e.clientY - zy;
      if (Math.abs(dy) > 4) {
        zMoved = true;
        zoomActive = false;
      }
      if (!zMoved) return;
      // Arraste para cima para aproximar e para baixo para afastar.
      CFG.fov = clamp(zStartFov + dy * 0.22, 28, 110);
    });

    const zoomEnd = (e) => {
      if (e.pointerId !== zp) return;
      zp = null;
      bz.classList.remove('on');

      // Um toque alterna entre zoom e o FOV que estava selecionado.
      if (e.type === 'pointerup' && !zMoved && !G.ui && !G.paused && G.run) {
        if (zoomActive) {
          CFG.fov = baseFov;
          zoomActive = false;
        } else {
          baseFov = CFG.fov;
          CFG.fov = 42;
          zoomActive = true;
        }
      }
    };

    bz.addEventListener('pointerup', zoomEnd);
    bz.addEventListener('pointercancel', zoomEnd);
  }

  const hold = (id, fn) => {
    const b = $(id);
    b.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      b.setPointerCapture(e.pointerId);
      fn(true);
    });
    const u = () => fn(false);
    b.addEventListener('pointerup', u);
    b.addEventListener('pointercancel', u);
  };
  hold('bBrk', (v) => (inp.tbrk = v));
  hold('bJump', (v) => {
    inp.tjump = v;
    if (v && G.mode === 'creative') {
      const n = performance.now();
      if (n - P.lastFly < 300) P.fly = !P.fly;
      P.lastFly = n;
    }
  });
  $('bPlc').onpointerdown = (e) => {
    e.stopPropagation();
    inp.plc = true;
  };
  $('bInv').onpointerdown = (e) => {
    e.stopPropagation();
    if (G.ui && G.ui !== 'pause') closeUI();
    else if (!G.ui) openUI(G.mode === 'creative' ? 'creative' : 'inv');
  };
  $('bSneak').onpointerdown = (e) => {
    e.stopPropagation();
    G.tsneak = !G.tsneak;
    $('bSneak').classList.toggle('on', G.tsneak);
  };
  $('bPause').onpointerdown = (e) => {
    e.stopPropagation();
    togglePause();
  };
}
/* ---- inicialização ---- */
function resize() {
  if (!(innerWidth > 0 && innerHeight > 0)) return;
  R.setSize(innerWidth, innerHeight);
  CAM.aspect = innerWidth / innerHeight;
  CAM.updateProjectionMatrix();
  if (FX.ready) FX.resize();
}
function boot() {
  {
    const _o = [
      { antialias: !coarse && !CFG.__weak16, powerPreference: 'high-performance' },
      { antialias: false },
      { antialias: false, precision: 'mediump', powerPreference: 'low-power' },
      { antialias: false, precision: 'lowp', powerPreference: 'low-power', stencil: false },
    ];
    let _e = null;
    R = null;
    for (const o of _o) {
      try {
        R = new THREE.WebGLRenderer(o);
        if (R && R.getContext && R.getContext()) break;
      } catch (e) {
        _e = e;
        R = null;
      }
    }
    if (!R) throw _e || new Error('WebGL indisponível');
  }
  R.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? (CFG.__weak16 ? 1 : 1.25) : 1.5));
  $('stage').appendChild(R.domElement);
  gfxHook(R.domElement);
  SC = new THREE.Scene();
  SC.fog = new THREE.Fog(0x88bbff, 40, 80);
  CAM = new THREE.PerspectiveCamera(CFG.fov, 1, 0.05, 400);
  SC.add(CAM);
  hlM = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)),
    new THREE.LineBasicMaterial({ color: 0x000000 }),
  );
  hlM.visible = false;
  SC.add(hlM);
  heldG = new THREE.Group();
  CAM.add(heldG);
  makeSkyDome();
  makeCrack();
  const disc = (c, s) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    g.fillStyle = c;
    g.fillRect(8, 8, 48, 48);
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), fog: false, depthWrite: false }),
    );
    sp.scale.set(s, s, 1);
    sp.renderOrder = -1;
    return sp;
  };
  sunS = disc('#fff6b0', 24);
  moonS = disc('#dfe6f5', 14);
  SC.add(sunS, moonS);
  const glow = (inner, outer, sz) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const g = cv.getContext('2d'),
      gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.35, outer);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(cv),
        fog: false,
        depthWrite: false,
        transparent: true,
        blending: THREE.AdditiveBlending,
      }),
    );
    sp.scale.set(sz, sz, 1);
    sp.renderOrder = -2;
    return sp;
  };
  sunGlow = glow('rgba(255,240,170,.6)', 'rgba(255,200,90,.2)', 120);
  moonGlow = glow('rgba(200,215,255,.35)', 'rgba(160,180,255,.1)', 64);
  SC.add(sunGlow, moonGlow);
  const sg = new THREE.BufferGeometry(),
    sp = new Float32Array(600 * 3);
  for (let i = 0; i < 600; i++) {
    const a = Math.random() * 6.28,
      b = Math.acos(Math.random() * 2 - 1);
    sp.set([Math.sin(b) * Math.cos(a) * 180, Math.cos(b) * 180, Math.sin(b) * Math.sin(a) * 180], i * 3);
  }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  stars = new THREE.Points(
    sg,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.6,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    }),
  );
  SC.add(stars);
  cloudG = makeClouds();
  SC.add(cloudG);
  makeRain();
  AO_ON = CFG.ao;
  setupTouch();
  setupMenus();
  setupMenuAudio();
  addEventListener('resize', () => {
    resize();
    chkRot();
  });
  addEventListener('orientationchange', () =>
    setTimeout(() => {
      resize();
      chkRot();
    }, 250),
  );
  resize();
  chkRot();
  refreshMenu();
  FX.init();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && G.run) {
      saveWorld();
      if (!G.paused && !G.ui && coarse) togglePause(true);
    }
  });
  addEventListener('beforeunload', () => {
    saveWorld();
  });
  /* fundo do menu: câmera sobrevoa o spawn de uma semente fixa */
  SEED = 20260;
  P.x = 0;
  P.y = 48;
  P.z = 0;
  requestAnimationFrame(loop);
}
function setupMenus() {
  document.querySelectorAll('[data-go]').forEach((b) =>
    b.addEventListener('click', () => {
      show(b.dataset.go);
      audioInit();
    }),
  );
  let mode = 'survival',
    diff = 2;
  const mark = () => {
    document.querySelectorAll('#mRow .btn').forEach((b) => b.classList.toggle('sel', b.dataset.m === mode));
    document.querySelectorAll('#dRow .btn').forEach((b) => b.classList.toggle('sel', +b.dataset.d === diff));
  };
  document.querySelectorAll('#mRow .btn').forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.m;
        mark();
        SND.click();
      }),
  );
  document.querySelectorAll('#dRow .btn').forEach(
    (b) =>
      (b.onclick = () => {
        diff = +b.dataset.d;
        mark();
        SND.click();
      }),
  );
  mark();
  $('bCreate').onclick = () => startGame({ seed: $('seedIn').value.trim(), mode, diff });
  $('bCont').onclick = () => startGame({ load: true });
  $('bResume').onclick = () => togglePause();
  $('bSave').onclick = () => {
    saveWorld();
    toast('Mundo salvo');
  };
  $('bExit').onclick = () => exitToMenu();
  $('bResp').onclick = () => {
    respawn();
    if (!coarse) lockPtr();
  };
  $('bSetBack').onclick = () => show(G.run ? 'sPause' : 'sMenu');
  $('bDeadMenu').onclick = () => {
    respawn();
    exitToMenu();
  };
  const sl = [
    [
      'sRd',
      'rd',
      (v) => {
        CFG.rd = +v;
        ordKey = '';
      },
    ],
    [
      'sFov',
      'fov',
      (v) => {
        CFG.fov = +v;
      },
    ],
    [
      'sSens',
      'sens',
      (v) => {
        CFG.sens = +v;
      },
    ],
    [
      'sVol',
      'vol',
      (v) => {
        CFG.vol = +v;
        audioVol();
      },
    ],
    [
      'sMus',
      'mus',
      (v) => {
        CFG.mus = +v;
        audioVol();
      },
    ],
  ];
  sl.forEach(([id, k, fn]) => {
    const e = $(id);
    e.value = CFG[k];
    $(id + 'V').textContent = CFG[k];
    e.oninput = () => {
      fn(e.value);
      $(id + 'V').textContent = e.value;
      saveCfg();
    };
  });
  const tg = [
    [
      'tAO',
      'ao',
      (v) => {
        AO_ON = v;
        for (const c of chunks.values()) c.dirty = true;
      },
    ],
    ['tCl', 'clouds', () => {}],
    [
      'tFps',
      'fps',
      (v) => {
        $('fpsB').style.display = v ? 'block' : 'none';
      },
    ],
  ];
  tg.forEach(([id, k, fn]) => {
    const e = $(id);
    e.checked = !!CFG[k];
    fn(CFG[k]);
    e.onchange = () => {
      CFG[k] = e.checked;
      fn(e.checked);
      saveCfg();
    };
  });
  $('bFull').onclick = goFull;
  $('rotFull').onclick = goFull;
  $('rotSkip').onclick = () => document.body.classList.add('skiprot');
  $('bResetAll').onclick = async () => {
    if (confirm('Apagar o mundo salvo?')) {
      await IDB.clear();
      refreshMenu();
    }
  };
  const sq = $('sQ');
  sq.value = CFG.q || 'auto';
  sq.onchange = () => {
    CFG.q = sq.value;
    saveCfg();
    try {
      localStorage.removeItem('vx_gfxsafe');
    } catch (e) {}
    GFXSAFE = null;
    GFX.grace = performance.now() + 4000;
    if (FX.ready) {
      FX.dead = false;
      FX.noPost = false;
      FX.setQuality(CFG.q);
      toast('Qualidade: ' + sq.options[sq.selectedIndex].text);
    }
  };
  setupMod();
}
function loop(now) {
  requestAnimationFrame(loop);
  const dtr = (now - last) / 1000 || 0.016;
  last = now;
  const dt = Math.min(0.05, dtr);
  fpsA = fpsA * 0.95 + (1 / Math.max(0.001, dtr)) * 0.05;
  gfxWatch(now, dtr);
  if (GFX.lost) return;
  SF(animAtlas, now / 1000);
  if (!G.run) {
    const t = now / 1000;
    CAM.position.set(Math.sin(t * 0.05) * 6, 52, Math.cos(t * 0.05) * 6);
    CAM.rotation.set(-0.25, t * 0.05, 0);
    G.tod = 0.32;
    SF(manageChunks, 10);
    SF(updSky, dt);
    gfxRender();
    return;
  }
  SF(pollInput, dt);
  if (!G.paused && G.ui !== 'dead') {
    SF(updatePlayer, dt);
    SF(waterTick, dt);
    SF(updPortal, dt);
    SF(interact, dt);
    SF(updMobs, dt);
    SF(updArrows, dt);
    SF(updFire, dt);
    SF(updPart, dt);
    SF(updWorldTime, dt);
    saveT += dt;
    if (saveT > 30) {
      saveT = 0;
      SF(saveWorld);
    }
  } else if (G.ui === 'dead') {
    SF(updPart, dt);
  }
  SF(manageChunks, G.paused ? 0 : 7);
  SF(updSky, dt);
  SF(updCamera);
  SF(updHud);
  $('fpsB').textContent = fpsA.toFixed(0) + ' FPS';
  gfxRender();
}
