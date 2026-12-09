'use strict';
/* ================= MINE LUIZ 21: luz de casa realista com interruptor • conversar com as pessoas e a família • carinho nos pets
   • HUD que você arruma • modo zumbi: furtividade, bases de sobreviventes, minimapa ================= */
const _sty = (e, k, v) => {
  if (e && e.style[k] !== v) e.style[k] = v;
};
const L14 = { t: 0, lastShot: -99 };

/* ---------- 1) LUZ DE CASA: lâmpada quente (2700 K), interruptor na parede para ligar/desligar ---------- */
var LOFF = new Set();
const SWS = new Map();
const isLamp = (id) => id > 0 && BD[id] && BD[id].lamp && id !== B.GLOWSTONE;
function swRebuild() {
  LOFF.clear();
  for (const m of SWS.values()) if (m.m) SC.remove(m.m);
  SWS.clear();
  for (const [k, v] of metaB) {
    if (typeof k !== 'string') continue;
    if (k.startsWith('lo|')) LOFF.add(k.slice(3));
    else if (k.startsWith('sw|')) {
      const p = k.slice(3).replace(/^n/, '').split(',').map(Number);
      SWS.set(k.slice(3), { x: p[0], y: p[1], z: p[2], d: v, m: null });
    }
  }
}
function swMesh(s) {
  const g = new THREE.Group(),
    M = (c) => new THREE.MeshBasicMaterial({ color: c });
  const pl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.022), M(0xe9e6de));
  g.add(pl);
  const rk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.075, 0.02), M(0xd2cec4));
  rk.position.z = 0.016;
  g.add(rk);
  s.rk = rk;
  const D = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ][s.d],
    cx = s.x + 0.5 + D[0] * 0.488,
    cz = s.z + 0.5 + D[1] * 0.488;
  g.position.set(cx, s.y + 1.15, cz);
  g.rotation.y = Math.atan2(-D[0], -D[1]);
  SC.add(g);
  s.m = g;
  swLook(s);
}
function swLamps(s) {
  const out = [];
  for (let dy = -1; dy <= 5; dy++)
    for (let dz = -8; dz <= 8; dz++)
      for (let dx = -8; dx <= 8; dx++) {
        const x = s.x + dx,
          y = s.y + dy,
          z = s.z + dz;
        if (isLamp(getB(x, y, z))) out.push([x, y, z]);
      }
  return out;
}
function swOn(s) {
  const L = swLamps(s);
  if (!L.length) return true;
  return L.some((p) => !LOFF.has(bk(p[0], p[1], p[2])));
}
function swLook(s) {
  if (s.rk) s.rk.rotation.x = swOn(s) ? -0.32 : 0.32;
}
function lightsSet(L, on) {
  const chs = new Set();
  for (const p of L) {
    const k = bk(p[0], p[1], p[2]);
    if (on) {
      LOFF.delete(k);
      metaB.delete('lo|' + k);
    } else {
      LOFF.add(k);
      metaB.set('lo|' + k, 1);
    }
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) chs.add((p[0] >> 4) + a + ',' + ((p[2] >> 4) + b));
  }
  for (const c of chs) {
    const q = c.split(',').map(Number);
    remeshAt(q[0], q[1]);
  }
  const ch = chunks.get(ck(P.x >> 4, P.z >> 4));
  if (ch) ch.mod = true;
}
function swToggle(s) {
  const L = swLamps(s),
    on = !swOn(s);
  lightsSet(L, on);
  for (const o of SWS.values()) swLook(o);
  if (AC) {
    tone(on ? 2400 : 1900, 0.025, 'square', 0.06, 0, on ? 2600 : 1500);
    burst(0.02, 3800, 1.4, 0.12, 0, 'bandpass');
  }
  toast(on ? '💡 Luz acesa' : '🌑 Luz apagada');
}
/* interruptor automático em toda casa que tem lâmpada (do lado de dentro, numa parede perto da luz, de preferência perto da porta) */
let swScanT = 0;
function swAuto() {
  const px = Math.floor(P.x),
    py = Math.floor(P.y),
    pz = Math.floor(P.z);
  for (let dy = -4; dy <= 7; dy++)
    for (let dz = -14; dz <= 14; dz++)
      for (let dx = -14; dx <= 14; dx++) {
        const x = px + dx,
          y = py + dy,
          z = pz + dz;
        if (!isLamp(getB(x, y, z))) continue;
        let cov = false;
        for (const s of SWS.values())
          if (Math.abs(s.x - x) <= 7 && Math.abs(s.z - z) <= 7 && y - s.y >= -1 && y - s.y <= 5) {
            cov = true;
            break;
          }
        if (cov) continue;
        let fy = y - 1;
        while (fy > y - 8 && !(BD[getB(x, fy, z)] || {}).solid) fy--;
        const ay = fy + 1;
        if (ay >= y) continue;
        let best = null,
          bs = 1e9;
        for (let r = 1; r <= 6; r++)
          for (let w = -r; w <= r; w++)
            for (const [ux, uz] of [
              [w, -r],
              [w, r],
              [-r, w],
              [r, w],
            ]) {
              const cx = x + ux,
                cz = z + uz;
              if (getB(cx, ay, cz) !== 0 || getB(cx, ay + 1, cz) !== 0) continue;
              if (!(BD[getB(cx, ay - 1, cz)] || {}).solid) continue;
              [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ].forEach((D, di) => {
                const wb = getB(cx + D[0], ay + 1, cz + D[1]),
                  wb2 = getB(cx + D[0], ay, cz + D[1]);
                const wd = BD[wb],
                  wd2 = BD[wb2];
                if (!wd || !wd.solid || wd.tr || wd.boxes || !wd2 || !wd2.solid || wd2.tr) return;
                let door = 0;
                for (let q = -2; q <= 2; q++)
                  for (let e = -2; e <= 2; e++) {
                    const b = getB(cx + q, ay, cz + e);
                    if (b === B.DOOR || b === B.DOOR_OPEN) door = 1;
                  }
                const sc = Math.hypot(ux, uz) - (door ? 3 : 0);
                if (sc < bs && !SWS.has(bk(cx, ay, cz))) {
                  bs = sc;
                  best = { x: cx, y: ay, z: cz, d: di };
                }
              });
            }
        if (best) {
          const k = bk(best.x, best.y, best.z);
          metaB.set('sw|' + k, best.d);
          SWS.set(k, { x: best.x, y: best.y, z: best.z, d: best.d, m: null });
        }
      }
}
function swTick(dt) {
  swScanT -= dt;
  if (swScanT <= 0) {
    swScanT = 1.6;
    MXsafe(swAuto, 'interruptor');
  }
  for (const s of SWS.values()) {
    const d = Math.abs(s.x - P.x) + Math.abs(s.z - P.z);
    if (d < 48 && !s.m) swMesh(s);
    else if (d > 60 && s.m) {
      SC.remove(s.m);
      s.m = null;
    }
  }
  let near = null,
    nd = 4.2;
  for (const s of SWS.values()) {
    const d = Math.hypot(s.x + 0.5 - P.x, s.y + 1 - P.y, s.z + 0.5 - P.z);
    if (d < nd) {
      nd = d;
      near = s;
    }
  }
  L14.nearSw = near;
  const b = $('lt14');
  if (b) _sty(b, 'display', near && !G.ui && G.run ? 'flex' : 'none');
}
function swRayPick() {
  const ex = P.x,
    ey = P.y + 1.62,
    ez = P.z,
    cp = Math.cos(P.pitch),
    dx = -Math.sin(P.yaw) * cp,
    dy = Math.sin(P.pitch),
    dz = -Math.cos(P.yaw) * cp;
  const hit = raycast(ex, ey, ez, dx, dy, dz, 5);
  let best = null,
    bt = 1e9;
  for (const s of SWS.values()) {
    if (!s.m) continue;
    const c = s.m.position,
      vx = c.x - ex,
      vy = c.y - ey,
      vz = c.z - ez,
      t = vx * dx + vy * dy + vz * dz;
    if (t < 0 || t > 3.6) continue;
    const px = ex + dx * t - c.x,
      py = ey + dy * t - c.y,
      pz = ez + dz * t - c.z;
    if (Math.hypot(px, py, pz) < 0.2 && t < bt && (!hit || hit.t > t - 0.35)) {
      bt = t;
      best = s;
    }
  }
  return { sw: best, hit };
}

/* ---------- 2) CONVERSAR: pessoas na rua, esposa e filhos (e sobreviventes no modo zumbi) ---------- */
const NOMES = {
  m: [
    'João',
    'Pedro',
    'Lucas',
    'Carlos',
    'Rafael',
    'Marcos',
    'Bruno',
    'Diego',
    'Felipe',
    'Thiago',
    'Gustavo',
    'André',
    'Paulo',
    'Ricardo',
    'Mateus',
  ],
  f: [
    'Ana',
    'Maria',
    'Júlia',
    'Camila',
    'Fernanda',
    'Beatriz',
    'Larissa',
    'Patrícia',
    'Aline',
    'Juliana',
    'Carla',
    'Renata',
    'Vanessa',
    'Bianca',
    'Luana',
  ],
};
const MEM = new Map();
function memOf(n) {
  let m = MEM.get(n);
  if (!m) {
    m = { aff: 0, talks: 0, said: new Set(), name: n.name || n.dname || pick(n.fem ? NOMES.f : NOMES.m) };
    if (!n.dname) n.dname = m.name;
    MEM.set(n, m);
  }
  return m;
}
const DLG = { el: null, n: null, kind: '', tw: 0 };
function dlgUI() {
  if (DLG.el) return;
  const st = document.createElement('style');
  st.textContent = `
#dlg14{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(680px,96vw);z-index:40;background:linear-gradient(#1d2236ee,#0d101cf2);border:2px solid #5a6aa8;border-radius:14px;color:#fff;font:15px Arial,sans-serif;padding:10px 12px;display:none;box-shadow:0 8px 30px #000a}
#dlg14 .hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}#dlg14 .av{font-size:34px}#dlg14 .nm{font-weight:700;color:#ffd84a;font-size:16px}#dlg14 .af{font-size:12px;opacity:.8}
#dlg14 .tx{min-height:42px;line-height:1.35;background:rgba(255,255,255,.05);border-radius:8px;padding:8px}
#dlg14 .op{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}#dlg14 .op button{background:rgba(120,140,255,.18);border:1.5px solid rgba(170,180,255,.45);color:#fff;border-radius:9px;padding:9px 6px;font:600 14px Arial,sans-serif;text-align:left;cursor:pointer}
#dlg14 .op button:active{transform:scale(.97)}#dlg14 .op button b{color:#ffd84a;margin-right:4px}`;
  document.head.appendChild(st);
  const d = document.createElement('div');
  d.id = 'dlg14';
  d.innerHTML =
    '<div class="hd"><span class="av"></span><div><div class="nm"></div><div class="af"></div></div></div><div class="tx"></div><div class="op"></div>';
  document.body.appendChild(d);
  DLG.el = d;
  ['pointerdown', 'touchstart', 'mousedown'].forEach((e) =>
    d.addEventListener(e, (ev) => ev.stopPropagation()),
  );
  addEventListener('keydown', (e) => {
    if (G.ui !== 'dlg') return;
    const n = +e.key;
    if (n >= 1 && n <= 8) {
      const b = DLG.el.querySelectorAll('.op button')[n - 1];
      if (b) b.click();
    }
    if (e.code === 'Escape') {
      dlgClose();
    }
  });
}
function npcVoice(n, len) {
  if (!AC) return;
  const kid = n.kind === 'kid',
    fem = n.fem,
    base = kid ? 330 : fem ? 230 : 130;
  for (let i = 0; i < Math.min(9, len / 6); i++)
    tone(
      base * (1 + (Math.random() - 0.5) * 0.25),
      0.06,
      'triangle',
      0.035,
      i * 0.075,
      base * (0.9 + Math.random() * 0.3),
      SFXG,
    );
}
function dlgSay(text) {
  const tx = DLG.el.querySelector('.tx');
  tx.textContent = '';
  let i = 0;
  clearInterval(DLG.tw);
  DLG.tw = setInterval(() => {
    i += 2;
    tx.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(DLG.tw);
  }, 22);
  npcVoice(DLG.n, text.length);
}
function hora() {
  const h = Math.floor(G.tod * 24);
  return h;
}
function saud() {
  const h = hora();
  return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
function pickNew(m, key, arr) {
  const fresh = arr.filter((t, i) => !m.said.has(key + i));
  const L = fresh.length ? fresh : arr;
  const t = L[Math.floor(Math.random() * L.length)];
  m.said.add(key + arr.indexOf(t));
  return t;
}
function ctxLine() {
  const W = G.wx || {};
  if (W.storm) return 'Que tempestade, hein? Melhor ficar debaixo de um teto.';
  if (W.rain) return 'Essa chuva não para...';
  if (P.hp < 8) return 'Você está machucado! Devia se cuidar.';
  if (P.food < 6) return 'Você parece faminto. Já comeu hoje?';
  if (mxNight()) return 'Já está tarde, a cidade fica perigosa de noite.';
  return '';
}
function personOpts(n) {
  const k = n.kind,
    m = memOf(n),
    o = [];
  if (k === 'rua') {
    o.push(
      ['👋 Cumprimentar', 'oi'],
      ['❓ O que você faz?', 'job'],
      ['😂 Conta uma piada', 'pia'],
      ['📰 Alguma novidade?', 'nov'],
      [n.follow ? '✋ Pode ir, obrigado' : '🚶 Me acompanha?', 'seg'],
      ['👋 Tchau', 'tchau'],
    );
  } else if (k === 'wife') {
    o.push(
      ['❤ Te amo', 'amor'],
      ['💬 Como foi seu dia?', 'dia'],
      ['🍽 Tem algo pra comer?', 'comida'],
      ['🤗 Abraço e beijo', 'abraco'],
      [n.follow ? '🏠 Pode voltar pra casa' : '🚶 Vem comigo', 'seg'],
      ['👋 Tchau, amor', 'tchau'],
    );
  } else if (k === 'kid') {
    o.push(
      ['⚽ Vamos brincar?', 'brincar'],
      ['📚 Fez a lição?', 'licao'],
      ['🍦 Quer sorvete?', 'sorvete'],
      ['🤗 Abraço', 'abraco'],
      [n.follow ? '🏠 Volta pra casa' : '🚶 Vem com o papai', 'seg'],
      ['👋 Tchau', 'tchau'],
    );
  } else if (k === 'surv') {
    o.push(
      ['👋 Venho em paz', 'oi'],
      ['🧟 Como estão as coisas?', 'lore'],
      ['🔁 Trocar comida por munição', 'troca'],
      ['🎁 Doar comida', 'doar'],
      ['🗺 Sabe de lugares com mantimentos?', 'info'],
      ['🏠 Posso ficar aqui?', 'abrigo'],
      ['👋 Tchau', 'tchau'],
    );
  }
  return o;
}
function personSay(n, key) {
  const m = memOf(n),
    me = 'Luiz',
    k = n.kind;
  let t = '',
    aff = 0;
  const gun = heldItem() && GUNS[heldItem().id];
  if (k === 'rua') {
    if (gun && key !== 'tchau' && GS.ads) {
      t = 'Ei! Abaixa essa arma, por favor! 😨';
      n.flee = 4;
      return t;
    }
    if (key === 'oi') {
      t =
        m.talks > 1
          ? pickNew(m, 'oi2', [
              `${saud()} de novo! Lembro de você, ${me}.`,
              `Você de novo por aqui? Que bom!`,
              `E aí, ${me}! Tudo certo?`,
            ])
          : pickNew(m, 'oi', [
              `${saud()}! Eu sou ${m.name}. Prazer!`,
              `${saud()}! Meu nome é ${m.name}. Mora por aqui?`,
              `Oi! Sou ${m.name}. Que dia, hein?`,
            ]);
      const c = ctxLine();
      if (c) t += ' ' + c;
      aff = 0.5;
    } else if (key === 'job') {
      const j = n.job;
      t =
        j === 'builder'
          ? 'Trabalho na obra ali. Levantar parede o dia todo cansa, viu!'
          : j === 'sweeper'
            ? 'Sou gari. Deixo a cidade limpinha pra vocês.'
            : j === 'vendor'
              ? 'Vendo lanche ali na barraca. Passa lá depois!'
              : j === 'office'
                ? 'Trabalho num escritório no centro. Muita planilha...'
                : j === 'farmer'
                  ? 'Cuido da fazenda. A colheita esse ano tá boa!'
                  : pickNew(m, 'job', [
                      'Tô só passeando, aproveitando o dia.',
                      'Vou ao mercado comprar umas coisas.',
                      'Tô indo visitar minha mãe.',
                      'Saí pra caminhar um pouco.',
                    ]);
    } else if (key === 'pia')
      ((t = pickNew(m, 'pia', [
        'Por que o livro de matemática ficou triste? Porque tinha muitos problemas! 😂',
        'O que o zero disse pro oito? Que cinto bonito! 😆',
        'Sabe por que a vaca foi pro espaço? Pra se encontrar com a vaca-láctea! 🐄',
        'O que o pato disse pra pata? Vem quá! 🦆',
        'Qual o café mais perigoso? O ex-presso! ☕',
      ])),
        (aff = 0.5));
    else if (key === 'nov')
      t = pickNew(m, 'nov', [
        mxNight()
          ? 'Dizem que de noite aparecem uns bichos estranhos nas matas.'
          : 'Abriram uma loja nova no centro!',
        'Ouvi dizer que tem uma mansão enorme a oeste daqui.',
        'Tem fazenda com plantação de trigo depois da cidade.',
        'O tempo vai mudar, olha essas nuvens.',
        'Um amigo viu um barco enorme no mar ontem!',
      ]);
    else if (key === 'seg') {
      if (n.follow) {
        n.follow = 0;
        n.state = 'walk';
        t = 'Beleza! Foi bom caminhar com você. Até mais!';
      } else if (m.aff >= 1 || Math.random() < 0.5) {
        n.follow = 1;
        t = pickNew(m, 'seg', [
          'Claro, vou com você!',
          'Bora! Pra onde a gente vai?',
          'Pode ser, tô sem pressa.',
        ]);
      } else t = 'Ah, agora não dá, tô com pressa. Quem sabe outra hora!';
    } else t = pickNew(m, 'tchau', ['Tchau! Se cuida!', 'Até mais!', 'Falou! Bom passeio!']);
  } else if (k === 'wife') {
    if (key === 'amor')
      ((t = pickNew(m, 'amor', [
        'Também te amo muito! ❤',
        'Ai, que fofo... eu te amo mais! 😍',
        'Você é o amor da minha vida. ❤',
      ])),
        (aff = 1),
        hearts(n));
    else if (key === 'dia')
      t =
        hora() < 12
          ? pickNew(m, 'dia1', [
              'Acabei de acordar, tô fazendo café.',
              'Hoje vou arrumar a casa e depois piscina!',
            ])
          : pickNew(m, 'dia2', [
              `Foi tranquilo. As crianças brincaram muito no parque.`,
              `Cansativo, limpei a casa toda! ${P.hp < 10 ? 'E você, tá machucado? Vem cá que eu cuido.' : ''}`,
              `Fiz comida e vi um filme. ${ctxLine()}`,
            ]);
    else if (key === 'comida') {
      if (P.food < 20) {
        const f = pick([109, 111, 115, 113]);
        give(f, 2);
        hudKey = '';
        t = 'Fiz ' + IT[f].name.toLowerCase() + ' pra você! Toma, ainda tá quentinho. 🍽';
      } else t = 'Você acabou de comer, amor! Mais tarde eu faço a janta.';
    } else if (key === 'abraco') {
      t = pickNew(m, 'abr', ['Que abraço gostoso! 🤗😘', 'Hmm, beijo! 😘', 'Senti saudade!']);
      hearts(n);
      aff = 1;
      n.pose = 'wave';
    } else if (key === 'seg') {
      if (n.follow) {
        n.follow = 0;
        t = 'Tá bom, vou voltar pra casa. Te espero lá! 🏠';
        famHome(n);
      } else {
        n.follow = 1;
        t = 'Vamos! Adoro passear com você. 🥰';
      }
    } else t = pickNew(m, 'tchau', ['Tchau, amor! Volta cedo! 😘', 'Se cuida! Te amo!']);
  } else if (k === 'kid') {
    if (key === 'brincar') {
      t = pickNew(m, 'br', [
        'Ebaaa! Pega-pega! Você não me pega! 😆',
        'Vamos! Tá com você! 🏃',
        'Uhuul! Brincar com o papai!',
      ]);
      n.play = 9;
      aff = 1;
    } else if (key === 'licao')
      t = pickNew(m, 'li', [
        'Fiz sim! Tirei 10 em matemática! 📚',
        'Ainda não... mas depois eu faço, prometo!',
        'Fiz! A professora disse que eu desenho muito bem!',
      ]);
    else if (key === 'sorvete') {
      t = 'SIIIM! De chocolate! 🍦😋';
      hearts(n);
      aff = 1;
    } else if (key === 'abraco') {
      t = 'Te amo, papai! 🤗';
      hearts(n);
      aff = 1;
    } else if (key === 'seg') {
      if (n.follow) {
        n.follow = 0;
        t = 'Tá bom, vou pra casa!';
        famHome(n);
      } else {
        n.follow = 1;
        t = 'Vamos! Vou junto! 🏃';
      }
    } else t = 'Tchau, papai! 👋';
  } else if (k === 'surv') {
    const b = n.base,
      bs = zBaseState(b);
    if (gun && GS.ads) {
      t = 'Abaixa essa arma AGORA! Aqui dentro ninguém aponta arma pra gente!';
      bs.aff = Math.max(-3, bs.aff - 1);
      return t;
    }
    if (key === 'oi') {
      t =
        bs.aff < 0
          ? 'Hmm. Tô de olho em você, estranho.'
          : pickNew(m, 'oi', [
              `Bem-vindo ao ${b.name}. Eu sou ${m.name}. Aqui é seguro, temos muros e vigias.`,
              `Mais um vivo! Que milagre. Sou ${m.name}.`,
              `Calma, aqui você está protegido. Eu sou ${m.name}.`,
            ]);
      if (!m.met) {
        m.met = 1;
        bs.aff += 0.5;
      }
    } else if (key === 'lore')
      t = pickNew(m, 'lore', [
        'Os mortos ouvem tudo. Atire e vem uma horda inteira. Ande agachado e pegue eles pelas costas.',
        'De noite eles enxergam menos, mas ficam mais numerosos.',
        'Os tóxicos envenenam. Sempre carregue antibiótico.',
        'Na cidade tem muito saque nos prédios, mas é onde tem mais zumbi.',
        'Os brutamontes aguentam muito tiro. Fuja deles ou use explosivos.',
      ]);
    else if (key === 'troca') {
      const f = P.inv.findIndex((s) => s && ZI[s.id] && ZI[s.id].use === 'eat');
      if (f < 0) t = 'Você não tem comida pra trocar. Traga enlatados que a gente troca.';
      else {
        const s = P.inv[f];
        s.n--;
        if (s.n <= 0) P.inv[f] = null;
        const r = Math.random();
        if (r < 0.6) {
          give(365, 18);
          t = 'Fechado: 18 munições pela sua comida.';
        } else if (r < 0.85) {
          give(350, 2);
          t = 'Toma, 2 bandagens. Valeu pela comida!';
        } else {
          give(351, 1);
          t = 'Antibiótico vale ouro. Mas você foi justo. Toma!';
        }
        bs.aff += 0.3;
        hudKey = '';
      }
    } else if (key === 'doar') {
      const f = P.inv.findIndex((s) => s && ZI[s.id] && ZI[s.id].use === 'eat');
      if (f < 0) t = 'Você não tem comida...';
      else {
        const s = P.inv[f];
        s.n--;
        if (s.n <= 0) P.inv[f] = null;
        bs.aff += 1;
        hudKey = '';
        t = pickNew(m, 'doa', [
          'Obrigado de coração! As crianças vão comer hoje. ❤',
          'Você é uma boa pessoa. Não vamos esquecer.',
          'Isso vai ajudar muito a minha família!',
        ]);
        hearts(n);
      }
    } else if (key === 'info') {
      if (bs.aff < 1) t = 'Ainda não confio em você o suficiente pra isso.';
      else {
        const o = zBaseNear(n.base, 1500, true);
        const p = zPoiNear(P.x, P.z, 260);
        let s2 = '';
        if (p.length) {
          P.zs.marks = (P.zs.marks || []).concat(p.slice(0, 4).map((q) => [q.x, q.z, q.t]));
          s2 = ` Marquei ${Math.min(4, p.length)} lugares com mantimentos no seu mapa.`;
        }
        if (o) {
          P.zs.rumor = o.id;
          const ang = Math.atan2(o.xc - P.x, o.zc - P.z),
            dirs = ['sul', 'sudeste', 'leste', 'nordeste', 'norte', 'noroeste', 'oeste', 'sudoeste'];
          t =
            `Tem outro grupo de sobreviventes uns ${Math.round(Math.hypot(o.xc - P.x, o.zc - P.z) / 100) * 100} blocos pro ${dirs[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]}. Marquei a região no mapa.` +
            s2;
        } else t = 'Não sei de outros grupos por perto.' + s2;
      }
    } else if (key === 'abrigo') {
      if (bs.aff >= 2) {
        bs.home = 1;
        P.spawn = [b.xc + 0.5, b.y0 + 1.2, b.zc - 3.5];
        t = 'Pode sim. Agora você é um de nós. Se cair, você acorda aqui dentro. 🏠';
      } else t = 'Ainda não. Ajude a gente primeiro (comida e confiança) e conversamos.';
    } else t = pickNew(m, 'tc', ['Volte vivo.', 'Cuidado lá fora.', 'Até, e anda agachado perto deles.']);
  }
  m.aff = Math.min(5, m.aff + aff);
  return t;
}
function hearts(n) {
  const p = personPos(n);
  for (let i = 0; i < 8; i++)
    FXP.emit('add', {
      x: p.x + rr(-0.3, 0.3),
      y: p.y + 1.9 * (n.scale || 1),
      z: p.z + rr(-0.3, 0.3),
      vy: rr(0.6, 1.2),
      vx: rr(-0.3, 0.3),
      vz: rr(-0.3, 0.3),
      life: 1.2,
      s0: 0.2,
      s1: 0.12,
      c0: [1, 0.3, 0.5],
      a0: 1,
      a1: 0,
    });
}
function personPos(n) {
  return n.pos ? n.pos : { x: n.x, y: n.y, z: n.z };
}
function dlgOpen(n) {
  dlgUI();
  if (!n.kind) peopleNear();
  DLG.n = n;
  const m = memOf(n);
  m.talks++;
  G.ui = 'dlg';
  if (document.pointerLockElement) document.exitPointerLock();
  const e = DLG.el;
  e.style.display = 'block';
  e.querySelector('.av').textContent =
    n.kind === 'wife'
      ? '👩'
      : n.kind === 'kid'
        ? n.fem
          ? '👧'
          : '👦'
        : n.kind === 'surv'
          ? n.fem
            ? '👩‍🌾'
            : '🧔'
          : n.fem
            ? '👩'
            : '👨';
  e.querySelector('.nm').textContent =
    n.kind === 'wife'
      ? 'Esposa'
      : n.kind === 'kid'
        ? n.fem
          ? 'Filha'
          : 'Filho'
        : m.name + (n.kind === 'surv' ? ' • ' + (n.base ? n.base.name : '') : '');
  const aff = n.kind === 'surv' ? zBaseState(n.base).aff : m.aff;
  e.querySelector('.af').textContent =
    'Amizade: ' +
    '❤'.repeat(Math.max(0, Math.round(aff))) +
    '♡'.repeat(Math.max(0, 5 - Math.round(Math.max(0, aff))));
  dlgOpts();
  const first =
    n.kind === 'wife'
      ? pickNew(m, 'w0', ['Oi, amor! 😊', 'Chegou! Que bom te ver.', 'Oi, meu bem!'])
      : n.kind === 'kid'
        ? pickNew(m, 'k0', ['Papaaai! 😄', 'Oi papai!'])
        : n.kind === 'surv'
          ? zBaseState(n.base).aff < 0
            ? 'O que você quer?'
            : 'Oi.'
          : pickNew(m, 'r0', ['Oi?', 'Pois não?', 'Fala!']);
  dlgSay(first);
}
function dlgOpts() {
  const e = DLG.el,
    op = e.querySelector('.op');
  op.innerHTML = '';
  personOpts(DLG.n).forEach(([lb, k], i) => {
    const b = document.createElement('button');
    b.innerHTML = '<b>' + (i + 1) + '</b>' + lb;
    b.onclick = () => {
      if (!DLG.n) return;
      SND.click && SND.click();
      if (k === 'tchau') {
        dlgSay(personSay(DLG.n, k));
        setTimeout(dlgClose, 1300);
        return;
      }
      dlgSay(personSay(DLG.n, k));
      dlgOpts();
      const aff = DLG.n.kind === 'surv' ? zBaseState(DLG.n.base).aff : memOf(DLG.n).aff;
      e.querySelector('.af').textContent =
        'Amizade: ' +
        '❤'.repeat(Math.max(0, Math.round(aff))) +
        '♡'.repeat(Math.max(0, 5 - Math.round(Math.max(0, aff))));
    };
    op.appendChild(b);
  });
}
function dlgClose() {
  if (DLG.el) DLG.el.style.display = 'none';
  clearInterval(DLG.tw);
  if (G.ui === 'dlg') G.ui = null;
  DLG.n = null;
  if (typeof coarse !== 'undefined' && !coarse && G.run && !G.paused) lockPtr();
}
function peopleNear() {
  const L = [];
  if (typeof CITY !== 'undefined' && CITY.npc)
    for (const n of CITY.npc) {
      if (n.dead || n.state === 'gone' || n.hide || !n.g || !n.g.visible) continue;
      n.kind = 'rua';
      L.push(n);
    }
  if (typeof HO !== 'undefined' && HO.fam)
    for (const n of HO.fam) {
      n.kind = n.role === 'wife' ? 'wife' : 'kid';
      n.fem = n.role !== 'son';
      L.push(n);
    }
  for (const s of SURV) L.push(s);
  return L;
}
function lookPerson() {
  const ex = P.x,
    ey = P.y + 1.62,
    ez = P.z,
    cp = Math.cos(P.pitch),
    dx = -Math.sin(P.yaw) * cp,
    dy = Math.sin(P.pitch),
    dz = -Math.cos(P.yaw) * cp;
  let best = null,
    bd = 4.2;
  for (const n of peopleNear()) {
    const p = personPos(n),
      sc = n.scale || 1;
    for (const hh of [1.5 * sc, 1 * sc]) {
      const vx = p.x - ex,
        vy = p.y + hh - ey,
        vz = p.z - ez,
        d = Math.hypot(vx, vy, vz);
      if (d >= bd || d < 0.3) continue;
      if ((vx * dx + vy * dy + vz * dz) / d > 0.9) {
        const h = raycast(ex, ey, ez, dx, dy, dz, d);
        if (h && h.t < d - 0.4) continue;
        bd = d;
        best = n;
      }
    }
  }
  return best;
}
/* faz a pessoa virar para o jogador enquanto conversa */
function dlgTick() {
  const n = DLG.n;
  if (!n) return;
  const p = personPos(n),
    yaw = Math.atan2(P.x - p.x, P.z - p.z);
  if (n.pos) n.yaw = yaw;
  else {
    n.yaw = yaw;
    n.wait = Math.max(n.wait || 0, 1);
  }
  if (Math.hypot(P.x - p.x, P.z - p.z) > 7) dlgClose();
}
/* pessoa da rua acompanhando você */
if (typeof streetTick === 'function') {
  const _st14 = streetTick;
  streetTick = function (n, dt) {
    if (DLG.n === n) {
      n.pose = 'idle';
      return;
    }
    if (n.follow) return pedFollow(n, dt);
    return _st14.apply(this, arguments);
  };
}
function stepTo(o, tx, tz, sp, dt, y) {
  const dx = tx - o.x,
    dz = tz - o.z,
    d = Math.hypot(dx, dz);
  if (d < 0.05) return 0;
  const s = Math.min(d, sp * dt),
    nx = o.x + (dx / d) * s,
    nz = o.z + (dz / d) * s,
    Y = Math.floor(y);
  const free = (x, z) => {
    for (const [a, b] of [
      [0.25, 0.25],
      [-0.25, 0.25],
      [0.25, -0.25],
      [-0.25, -0.25],
    ]) {
      const X = Math.floor(x + a),
        Z = Math.floor(z + b);
      if (solidAt(X, Y, Z) || solidAt(X, Y + 1, Z)) {
        if (typeof pedDoorAt === 'function' && pedDoorAt(x + a, z + b, { y: Y })) continue;
        return false;
      }
    }
    return true;
  };
  if (free(nx, nz)) {
    o.x = nx;
    o.z = nz;
  } else if (free(nx, o.z)) o.x = nx;
  else if (free(o.x, nz)) o.z = nz;
  else return -1;
  return 1;
}
function pedFollow(n, dt) {
  const d = Math.hypot(P.x - n.x, P.z - n.z);
  if (d > 30 || cityK(n.x, n.z) < 0.5) {
    n.follow = 0;
    n.state = 'walk';
    toast((n.dname || 'A pessoa') + ' parou de te seguir');
    return;
  }
  if (d > 2.3) {
    const r = stepTo(n, P.x, P.z, d > 7 ? 3.4 : 1.5, dt, n.y);
    n.pose = r > 0 ? (d > 7 ? 'run' : 'walk') : 'idle';
  } else n.pose = 'idle';
  n.yaw = Math.atan2(P.x - n.x, P.z - n.z);
}
/* família acompanhando, brincando e voltando pra casa */
if (typeof famTick === 'function') {
  const _ft14 = famTick;
  famTick = function (dt) {
    const all = HO.fam,
      sp = all.filter((n) => n.follow || n.play > 0 || DLG.n === n || n.homeT > 0);
    if (!sp.length) return _ft14(dt);
    HO.fam = all.filter((n) => !sp.includes(n));
    try {
      _ft14(dt);
    } finally {
      if (HO.fam.length || all.length) HO.fam = all;
    }
    for (const n of sp) MXsafe(() => famSpecial(n, dt), 'família14');
  };
}
function famHome(n) {
  n.follow = 0;
  n.homeT = 2.2;
}
function famSpecial(n, dt) {
  n.t += dt;
  const o = { x: n.pos.x, z: n.pos.z };
  if (n.homeT > 0) {
    n.homeT -= dt;
    n.pose = 'walk';
    if (n.homeT <= 0) {
      n.pos.copy(hnPos(n.node));
      n.path = [];
      n.act = 'idle';
      n.actT = 0;
    } else {
      n.g.visible = n.homeT > 1.2;
    }
  } else if (DLG.n === n) {
    n.pose = n.pose === 'wave' && n.t % 2 < 1.4 ? 'wave' : 'idle';
  } else if (n.play > 0) {
    n.play -= dt;
    const a = n.t * 1.6,
      tx = P.x + Math.cos(a) * 3,
      tz = P.z + Math.sin(a) * 3;
    stepTo(o, tx, tz, 3.2, dt, n.pos.y);
    n.pos.x = o.x;
    n.pos.z = o.z;
    n.yaw = Math.atan2(tx - n.pos.x, tz - n.pos.z);
    n.pose = 'run';
    if (Math.random() < dt * 0.6 && AC) tone(rr(500, 700), 0.12, 'sine', 0.06, 0, rr(700, 900));
  } else if (n.follow) {
    const d = Math.hypot(P.x - n.pos.x, P.z - n.pos.z);
    if (d > 2.4) {
      stepTo(o, P.x, P.z, d > 7 ? 3.6 : 1.6, dt, n.pos.y);
      n.pos.x = o.x;
      n.pos.z = o.z;
      n.pose = d > 7 ? 'run' : 'walk';
      n.yaw = Math.atan2(P.x - n.pos.x, P.z - n.pos.z);
    } else {
      n.pose = 'idle';
      n.yaw = Math.atan2(P.x - n.pos.x, P.z - n.pos.z);
    }
    /* acompanha o chão (escadas e degraus) */ let y = Math.floor(n.pos.y);
    if (
      solidAt(Math.floor(n.pos.x), y, Math.floor(n.pos.z)) &&
      !solidAt(Math.floor(n.pos.x), y + 1, Math.floor(n.pos.z))
    )
      n.pos.y = y + 1;
    else if (!solidAt(Math.floor(n.pos.x), y - 1, Math.floor(n.pos.z)) && y > 2)
      n.pos.y = Math.max(n.pos.y - dt * 6, y - 1);
    if (d > 45) {
      famHome(n);
    }
  }
  if (n.g.visible !== false || n.homeT <= 0) n.g.visible = true;
  n.g.position.copy(n.pos);
  n.g.rotation.y = n.yaw;
  try {
    poseP(n, n.pose, n.t, 1);
  } catch (e) {}
}

/* ---------- 3) CARINHO NOS PETS ---------- */
function petIt(m) {
  m.petT = 2.2;
  m.vx = m.vz = 0;
  m.t = 2.5;
  m.dir = -1;
  m.flee = 0;
  const h = m.h || 0.8;
  for (let i = 0; i < 6; i++)
    FXP.emit('add', {
      x: m.x + rr(-0.25, 0.25),
      y: m.y + h + 0.2,
      z: m.z + rr(-0.25, 0.25),
      vy: rr(0.5, 1),
      life: 1.1,
      s0: 0.18,
      s1: 0.1,
      c0: [1, 0.35, 0.55],
      a0: 1,
      a1: 0,
    });
  if (AC) {
    if (m.type === 'cat') {
      const o = AC.createOscillator(),
        g = AC.createGain(),
        l = AC.createOscillator(),
        lg = AC.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 26;
      l.frequency.value = 22;
      lg.gain.value = 0.05;
      l.connect(lg);
      lg.connect(g.gain);
      g.gain.value = 0.05;
      const f = AC.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 180;
      o.connect(f);
      f.connect(g);
      g.connect(SFXG);
      const t = AC.currentTime;
      g.gain.setTargetAtTime(0, t + 1.6, 0.2);
      o.start();
      l.start();
      o.stop(t + 2.4);
      l.stop(t + 2.4);
    } else MXsafe(() => SND.mobv(m, 'say'));
  }
  toast(m.type === 'cat' ? '😺 O gato ronronou' : '🐶 O cachorro abanou o rabo de alegria');
  m.owner = m.owner || (Math.random() < 0.35 ? 1 : 0);
}
function petTick(dt) {
  for (const m of MOBS) {
    if (!(m.petT > 0)) continue;
    m.petT -= dt;
    m.vx *= 0.5;
    m.vz *= 0.5;
    if (m.g && m.g.children[0] && m.type === 'dog') m.g.rotation.z = Math.sin(m.petT * 18) * 0.04;
  }
}

/* ---------- 4) INTERAÇÃO (toque/botão direito): interruptor, lâmpada, pessoa, pet ---------- */
const _int14 = interact;
interact = function (dt) {
  if (inp.plc && !P.dead && !G.ui && !G.paused && G.mode !== 'spectator') {
    const s = heldItem();
    const pk = swRayPick();
    if (pk.sw) {
      inp.plc = false;
      swToggle(pk.sw);
      P.swing = 1;
    } else if (pk.hit && isLamp(pk.hit.id) && (!s || !BD[s.id])) {
      inp.plc = false;
      const L = [];
      for (let dy = -2; dy <= 2; dy++)
        for (let dz = -7; dz <= 7; dz++)
          for (let dx = -7; dx <= 7; dx++) {
            const x = pk.hit.x + dx,
              y = pk.hit.y + dy,
              z = pk.hit.z + dz;
            if (isLamp(getB(x, y, z))) L.push([x, y, z]);
          }
      const on = LOFF.has(bk(pk.hit.x, pk.hit.y, pk.hit.z));
      lightsSet(L, on);
      for (const o of SWS.values()) swLook(o);
      toast(on ? '💡 Luz acesa' : '🌑 Luz apagada');
      P.swing = 1;
    } else {
      const n = lookPerson();
      if (n && (!s || !GUNS[s.id] || !GS.ads)) {
        inp.plc = false;
        dlgOpen(n);
      } else {
        const ex = P.x,
          ey = P.y + 1.62,
          ez = P.z,
          cp = Math.cos(P.pitch),
          dx = -Math.sin(P.yaw) * cp,
          dy = Math.sin(P.pitch),
          dz = -Math.cos(P.yaw) * cp,
          mh = mobRay(ex, ey, ez, dx, dy, dz, 3.2);
        if (mh && (mh.m.type === 'dog' || mh.m.type === 'cat') && (!s || !IT[s.id] || !IT[s.id].food)) {
          inp.plc = false;
          petIt(mh.m);
          P.swing = 1;
        }
      }
    }
  }
  return _int14.apply(this, arguments);
};
addEventListener('keydown', (e) => {
  if (!G.run || G.ui) return;
  if (e.code === 'KeyL' && L14.nearSw) {
    swToggle(L14.nearSw);
  }
});

/* ---------- 5) HUD QUE VOCÊ ARRUMA: arrastar, mudar tamanho, salvar ---------- */
const HUDIDS = [
  ['hb', 'Vida, fome e barra de itens'],
  ['joy', 'Analógico'],
  ['bJump', 'Pular'],
  ['bBrk', 'Quebrar/atirar'],
  ['bPlc', 'Usar/mirar'],
  ['bInv', 'Inventário'],
  ['bSneak', 'Agachar'],
  ['bPause', 'Pausa'],
  ['bMod', 'MOD'],
  ['bRel', 'Recarregar'],
  ['aimZ', 'Zoom da luneta'],
  ['mxAmmo', 'Munição'],
  ['zHud', 'Status zumbi'],
  ['zBtns', 'Mochila/MOD zumbi'],
  ['zMap', 'Minimapa'],
  ['st14', 'Furtividade'],
  ['lt14', 'Interruptor'],
];
let HUDC = {};
try {
  HUDC = JSON.parse(localStorage.getItem('vx_hud14') || '{}');
} catch (e) {}
function hudApply() {
  for (const [id] of HUDIDS) {
    const e = $(id),
      c = HUDC[id];
    if (!e) continue;
    if (!c) {
      if (e.__hud) {
        e.style.left =
          e.style.top =
          e.style.right =
          e.style.bottom =
          e.style.transform =
          e.style.transformOrigin =
            '';
        e.__hud = 0;
      }
      continue;
    }
    e.__hud = 1;
    e.style.position = e.style.position || '';
    e.style.left = (c[0] * innerWidth).toFixed(1) + 'px';
    e.style.top = (c[1] * innerHeight).toFixed(1) + 'px';
    e.style.right = 'auto';
    e.style.bottom = 'auto';
    e.style.transform = 'scale(' + (c[2] || 1) + ')';
    e.style.transformOrigin = '0 0';
  }
}
addEventListener('resize', () => setTimeout(hudApply, 50));
const HED = { on: false, ov: null, sel: null };
function hudEdit() {
  if (HED.on) return;
  HED.on = true;
  const wasT = $('touch') && $('touch').classList.contains('on');
  if ($('touch')) $('touch').classList.add('on');
  if ($('hud')) $('hud').classList.add('on');
  const ov = document.createElement('div');
  ov.id = 'hed14';
  ov.style.cssText =
    'position:fixed;inset:0;z-index:70;background:rgba(10,14,30,.45);touch-action:none;font:14px Arial,sans-serif;color:#fff';
  ov.innerHTML =
    '<div style="position:absolute;left:50%;top:8px;transform:translateX(-50%);background:#1b2140ee;border:2px solid #7a8ad8;border-radius:12px;padding:8px 10px;text-align:center;max-width:94vw"><b>🖐 Editar HUD</b> — arraste os itens. Toque em um para escolher e mude o tamanho:<br><input id="hedSz" type="range" min=".6" max="1.6" step=".05" value="1" style="width:200px;vertical-align:middle"> <span id="hedNm">—</span><br><button id="hedOk" class="btn" style="margin:4px">✔ Salvar</button><button id="hedRs" class="btn" style="margin:4px">↺ Padrão</button><button id="hedCx" class="btn" style="margin:4px">✖ Cancelar</button></div>';
  document.body.appendChild(ov);
  HED.ov = ov;
  const old = JSON.stringify(HUDC);
  const hs = [];
  for (const [id, nm] of HUDIDS) {
    const e = $(id);
    if (!e || !e.getClientRects().length) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 4) continue;
    const h = document.createElement('div');
    h.style.cssText =
      'position:absolute;border:2px dashed #ffd84a;background:rgba(255,216,74,.12);border-radius:8px;touch-action:none;cursor:move';
    h.title = nm;
    const place = () => {
      const r2 = e.getBoundingClientRect();
      h.style.left = r2.left + 'px';
      h.style.top = r2.top + 'px';
      h.style.width = r2.width + 'px';
      h.style.height = r2.height + 'px';
    };
    place();
    let dr = null;
    h.onpointerdown = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      HED.sel = id;
      $('hedNm').textContent = nm;
      $('hedSz').value = (HUDC[id] && HUDC[id][2]) || 1;
      const r2 = e.getBoundingClientRect();
      dr = { x: ev.clientX, y: ev.clientY, l: r2.left, t: r2.top };
      try {
        h.setPointerCapture(ev.pointerId);
      } catch (x) {}
      hs.forEach((q) => (q.h.style.borderColor = '#ffd84a'));
      h.style.borderColor = '#5aff7a';
    };
    h.onpointermove = (ev) => {
      if (!dr) return;
      const sc = (HUDC[id] && HUDC[id][2]) || 1,
        x = Math.max(0, Math.min(innerWidth - 20, dr.l + ev.clientX - dr.x)),
        y = Math.max(0, Math.min(innerHeight - 20, dr.t + ev.clientY - dr.y));
      HUDC[id] = [x / innerWidth, y / innerHeight, sc];
      hudApply();
      place();
    };
    h.onpointerup = () => {
      dr = null;
    };
    ov.appendChild(h);
    hs.push({ h, place });
  }
  $('hedSz').oninput = () => {
    const id = HED.sel;
    if (!id) return;
    const e = $(id),
      r = e.getBoundingClientRect();
    const c = HUDC[id] || [r.left / innerWidth, r.top / innerHeight, 1];
    c[2] = +$('hedSz').value;
    HUDC[id] = c;
    hudApply();
    hs.forEach((q) => q.place());
  };
  const end = (save) => {
    if (save) {
      try {
        localStorage.setItem('vx_hud14', JSON.stringify(HUDC));
      } catch (e) {}
      toast('HUD salva');
    } else {
      HUDC = JSON.parse(old);
    }
    hudApply();
    ov.remove();
    HED.on = false;
    if (!wasT && $('touch') && !coarse) $('touch').classList.remove('on');
  };
  $('hedOk').onclick = () => end(true);
  $('hedCx').onclick = () => end(false);
  $('hedRs').onclick = () => {
    HUDC = {};
    hudApply();
    hs.forEach((q) => q.place());
    toast('HUD padrão (salve para confirmar)');
  };
}
function hudBtns() {
  for (const sid of ['sSet', 'sPause']) {
    const s = $(sid);
    if (!s || s.querySelector('.hed14b')) continue;
    const pn = s.querySelector('.pn') || s;
    const b = document.createElement('button');
    b.className = 'btn hed14b';
    b.textContent = '🖐 Editar HUD (mover e mudar tamanho)';
    b.onclick = () => {
      SND.click && SND.click();
      hudEdit();
    };
    pn.appendChild(b);
  }
}
setTimeout(
  () =>
    MXsafe(() => {
      hudBtns();
      hudApply();
    }, 'hud'),
  80,
);

/* ---------- 6) MODO ZUMBI: FURTIVIDADE — eles só te notam se virem de perto ou ouvirem barulho ---------- */
function losZ(m) {
  const ax = m.x,
    ay = m.y + 1.55 * (m.s && m.s.h ? m.s.h / 1.8 : 1),
    az = m.z,
    bx = P.x,
    by = P.y + 1.5,
    bz = P.z,
    d = Math.hypot(bx - ax, by - ay, bz - az),
    n = Math.ceil(d / 0.5);
  for (let i = 1; i < n; i++) {
    const t = i / n,
      x = Math.floor(ax + (bx - ax) * t),
      y = Math.floor(ay + (by - ay) * t),
      z = Math.floor(az + (bz - az) * t),
      b = getB(x, y, z);
    if (b > 0 && BD[b] && BD[b].solid && !BD[b].tr) return false;
  }
  return true;
}
const STL = { lvl: 0, el: null };
function stealthTick(dt) {
  if (!G.zm || P.dead) return;
  const spd = Math.hypot(P.vx, P.vz),
    sneak = inp.sneak,
    run = inp.sprint && spd > 4.5,
    night = mxNight();
  const noiseR = sneak ? 1.5 : run ? 13 : spd > 0.6 ? 6 : 2.2,
    visR = (night ? 9 : 16) * (sneak ? 0.5 : 1) * (G.zc.invis ? 0 : 1);
  let maxS = 0,
    seen = 0;
  for (const m of MOBS) {
    if (!m.zv) continue;
    const dx = P.x - m.x,
      dz = P.z - m.z,
      d = Math.hypot(dx, dz);
    if (m.zr > 0) {
      if (d < visR * 1.15 && d < 24 && losZ(m)) m.zr = Math.max(m.zr, 5);
      if (d < 40) seen = 1;
      continue;
    }
    if (d > visR + 2 && d > noiseR) {
      m.sus = Math.max(0, (m.sus || 0) - dt * 0.4);
      continue;
    }
    const fx = Math.sin(m.yaw),
      fz = Math.cos(m.yaw),
      dot = (fx * dx + fz * dz) / (d || 1);
    const heard = d < noiseR,
      view = d < visR && dot > 0.45 && losZ(m);
    if (heard || view) {
      m.sus = (m.sus || 0) + dt * (view ? 0.5 + 2 * (1 - d / visR) : 1.8);
    } else m.sus = Math.max(0, (m.sus || 0) - dt * 0.45);
    if (m.sus >= 1) {
      m.zr = 12;
      m.angry = 12;
      m.sus = 0;
      MXsafe(() => SND.mobv(m, 'say'));
      for (const o of MOBS)
        if (o.zv && o !== m && Math.hypot(o.x - m.x, o.z - m.z) < 9) {
          o.zr = Math.max(o.zr || 0, 8);
        }
    } else if (m.sus > 0.35) {
      m.dir = Math.atan2(dx, dz);
      m.t = Math.max(m.t, 0.6);
    }
    maxS = Math.max(maxS, m.sus || 0);
  }
  STL.lvl = seen ? 2 : maxS > 0.3 ? 1 : 0;
  const e = $('st14');
  if (e) {
    const tx = ['🙈 Escondido', '👀 Suspeitando...', '🔴 Te viram!'][STL.lvl];
    if (e.textContent !== tx) e.textContent = tx;
    _sty(e, 'color', ['#9fe39f', '#ffd84a', '#ff6a5a'][STL.lvl]);
    _sty(e, 'display', G.run && !G.ui ? 'block' : 'none');
  }
}
/* ataque furtivo: arma branca (ou mão) pelas costas de um zumbi que não te viu = morte instantânea */
const _hm14 = hurtMob;
hurtMob = function (m, dmg, kx, kz) {
  if (m && m.zv && !(m.zr > 0)) {
    const s = heldItem(),
      melee = !s || MEL13[s.id] || !GUNS[s.id],
      dx = P.x - m.x,
      dz = P.z - m.z,
      d = Math.hypot(dx, dz);
    if (melee && d < 4.6) {
      const dot = (Math.sin(m.yaw) * dx + Math.cos(m.yaw) * dz) / (d || 1);
      if (dot < -0.15) {
        dmg = Math.max(dmg * 6, (m.hp + 5) * 3);
        toast('🗡 Ataque furtivo!');
        if (AC) {
          burst(0.12, 2600, 2, 0.2, 0, 'bandpass', SFXG, 1200);
          tone(70, 0.25, 'sine', 0.25, 0, 40);
        }
        m.__quiet = 1;
      }
    }
  }
  const r = _hm14.call(this, m, dmg, kx, kz);
  if (m && m.__quiet && !m.dead) {
    m.zr = 0;
  }
  return r;
};
/* tiro pesado chama horda; tiro leve só chama quem está perto */
const _fire14 = fireGun;
fireGun = function (s, g, ex, ey, ez, dx, dy, dz) {
  const r = _fire14.apply(this, arguments);
  if (G.zm)
    MXsafe(() => {
      L14.lastShot = G.time;
      const heavy =
        g.pel > 1 ||
        g.k === 'belt' ||
        g.k === 'bolt' ||
        g.sp === 'bazooka' ||
        g.cat === 'Metralhadoras' ||
        g.dmg >= 24;
      if (heavy && G.time - (L14.horde || -99) > 22) {
        L14.horde = G.time;
        const n = zSpawnAround(4 + ri(5), {
          a: rr(0, 6.283),
          r0: 24,
          r1: 38,
          horde: 1,
          v: Math.random() < 0.5 ? 'runner' : null,
        });
        if (n) toast('🧟 O barulho do tiro atraiu uma horda!');
      }
    }, 'horda');
  return r;
};

/* ---------- 7) MODO ZUMBI: BASES DE SOBREVIVENTES (fechadas, vigiadas, com famílias) ---------- */
const ZB = new Map(),
  SURV = [],
  BNOMES = [
    'Refúgio Esperança',
    'Forte São Jorge',
    'Abrigo Aurora',
    'Base Fênix',
    'Vila Muralha',
    'Refúgio Pôr do Sol',
    'Fortaleza Norte',
    'Abrigo Santa Luz',
  ];
const BCELL = 9;
function zBaseAt(gx, gz) {
  const key = gx + ',' + gz;
  if (ZB.has(key)) return ZB.get(key);
  let b = null;
  if (zHash(gx, gz, 555) < 0.62 && !(gx === 0 && gz === 0)) {
    const bcx = gx * BCELL + 1 + Math.floor(zHash(gx, gz, 556) * 6),
      bcz = gz * BCELL + 1 + Math.floor(zHash(gx, gz, 557) * 6),
      x0 = bcx * 16 + 1,
      z0 = bcz * 16 + 1,
      xc = x0 + 15,
      zc = z0 + 15;
    if (cityK(xc, zc) < 0.02 && cityK(x0, z0) < 0.02 && cityK(x0 + 29, z0 + 29) < 0.02) {
      const y0 = clamp(heightAt(xc, zc), SEA + 2, WH - 18);
      b = {
        id: key,
        gx,
        gz,
        bcx,
        bcz,
        x0,
        z0,
        xc,
        zc,
        y0,
        name: BNOMES[Math.floor(zHash(gx, gz, 558) * BNOMES.length)],
      };
    }
  }
  ZB.set(key, b);
  return b;
}
function zBaseState(b) {
  const S = P.zs.bases || (P.zs.bases = {});
  return S[b.id] || (S[b.id] = { aff: 0, disc: 0, home: 0 });
}
function zBaseNear(not, R, undisc) {
  let best = null,
    bd = R;
  const gx0 = Math.floor(P.x / 16 / BCELL),
    gz0 = Math.floor(P.z / 16 / BCELL);
  for (let a = -12; a <= 12; a++)
    for (let c = -12; c <= 12; c++) {
      const b = zBaseAt(gx0 + a, gz0 + c);
      if (!b || b === not) continue;
      if (undisc && zBaseState(b).disc) continue;
      const d = Math.hypot(b.xc - P.x, b.zc - P.z);
      if (d < bd) {
        bd = d;
        best = b;
      }
    }
  return best;
}
function zBaseForChunk(cx, cz) {
  const gx = Math.floor(cx / BCELL),
    gz = Math.floor(cz / BCELL),
    b = zBaseAt(gx, gz);
  if (!b) return null;
  return cx >= b.bcx && cx <= b.bcx + 1 && cz >= b.bcz && cz <= b.bcz + 1 ? b : null;
}
function inBase(x, z, pad) {
  pad = pad || 0;
  const b = zBaseForChunk(Math.floor(x) >> 4, Math.floor(z) >> 4);
  return b && x >= b.x0 - pad && x <= b.x0 + 29 + pad && z >= b.z0 - pad && z <= b.z0 + 29 + pad ? b : null;
}
function zBaseGen(ch) {
  const b = zBaseForChunk(ch.cx, ch.cz);
  if (!b) return;
  const d = ch.d,
    ox = ch.cx * 16,
    oz = ch.cz * 16,
    y0 = b.y0,
    I = (x, y, z) => x + z * 16 + y * 256;
  const S = (u, w, y, v) => {
    const x = b.x0 + u - ox,
      z = b.z0 + w - oz;
    if (x < 0 || x > 15 || z < 0 || z > 15 || y < 1 || y >= WH) return;
    d[I(x, y, z)] = v;
  };
  for (let w = -1; w <= 30; w++)
    for (let u = -1; u <= 30; u++) {
      const x = b.x0 + u - ox,
        z = b.z0 + w - oz;
      if (x < 0 || x > 15 || z < 0 || z > 15) continue;
      for (let y = 1; y < y0; y++)
        if (!d[I(x, y, z)] || d[I(x, y, z)] === B.WATER || !BD[d[I(x, y, z)]].solid)
          d[I(x, y, z)] = y < y0 - 3 ? B.STONE : B.DIRT;
      for (let y = y0 + 1; y < WH; y++) d[I(x, y, z)] = 0;
      d[I(x, y0, z)] =
        u < 0 || u > 29 || w < 0 || w > 29 ? B.GRAVEL : (u + w) % 7 === 0 ? B.GRAVEL : B.COBBLE;
    }
  for (let w = 0; w < 30; w++)
    for (let u = 0; u < 30; u++) {
      const edge = u === 0 || u === 29 || w === 0 || w === 29;
      if (!edge) continue;
      const gate = w === 29 && (u === 14 || u === 15);
      for (let y = y0 + 1; y <= y0 + 5; y++) {
        if (gate && y <= y0 + 3) continue;
        S(u, w, y, y === y0 + 3 && (u % 6 === 3 || w % 6 === 3) ? B.WINDOW : y % 2 ? B.CONCRETE : B.COBBLE);
      }
      if ((u + w) % 2 === 0) S(u, w, y0 + 6, B.METAL);
    }
  for (const [a, c] of [
    [0, 0],
    [27, 0],
    [0, 27],
    [27, 27],
  ])
    for (let w = c; w < c + 3; w++)
      for (let u = a; u < a + 3; u++) {
        for (let y = y0 + 1; y <= y0 + 7; y++) S(u, w, y, B.COBBLE);
        S(u, w, y0 + 8, B.METAL);
        if (u === a + 1 && w === c + 1) S(u, w, y0 + 8, B.PLANKS);
      }
  const house = (u0, w0, mat) => {
    for (let w = w0; w < w0 + 7; w++)
      for (let u = u0; u < u0 + 8; u++) {
        const e = u === u0 || u === u0 + 7 || w === w0 || w === w0 + 6;
        S(u, w, y0, B.PLANKS);
        for (let y = y0 + 1; y <= y0 + 3; y++)
          if (e)
            S(
              u,
              w,
              y,
              y === y0 + 2 && (u === u0 + 2 || u === u0 + 5) && (w === w0 || w === w0 + 6) ? B.WINDOW : mat,
            );
        S(u, w, y0 + 4, B.ROOF);
      }
    S(u0 + 3, w0 + 6, y0 + 1, 0);
    S(u0 + 3, w0 + 6, y0 + 2, 0);
    S(u0 + 4, w0 + 6, y0 + 1, 0);
    S(u0 + 4, w0 + 6, y0 + 2, 0);
    S(u0 + 2, w0 + 2, y0 + 3, B.LAMP);
    S(u0 + 5, w0 + 2, y0 + 3, B.LAMP);
    S(u0 + 1, w0 + 1, y0 + 1, B.BED_HEAD);
    S(u0 + 1, w0 + 2, y0 + 1, B.BED_FOOT);
    S(u0 + 6, w0 + 1, y0 + 1, B.BED_HEAD);
    S(u0 + 6, w0 + 2, y0 + 1, B.BED_FOOT);
    S(u0 + 3, w0 + 3, y0 + 1, B.DTABLE);
    S(u0 + 6, w0 + 4, y0 + 1, B.BOOKSHELF);
  };
  house(4, 4, B.PLANKS);
  house(18, 4, B.BRICK);
  for (let w = 13; w < 20; w++)
    for (let u = 10; u < 20; u++) {
      const e = u === 10 || u === 19 || w === 13 || w === 19;
      S(u, w, y0, B.CONCRETE);
      for (let y = y0 + 1; y <= y0 + 4; y++) if (e) S(u, w, y, B.CONCRETE);
      S(u, w, y0 + 5, B.CONCRETE);
    }
  for (const u of [14, 15]) for (const y of [y0 + 1, y0 + 2]) S(u, 19, y, 0);
  S(12, 15, y0 + 4, B.LAMP);
  S(17, 15, y0 + 4, B.LAMP);
  for (let w = 21; w < 27; w++)
    for (let u = 3; u < 10; u++) {
      if (u === 6) {
        S(u, w, y0, B.WATER);
      } else {
        S(u, w, y0, B.FARMLAND);
        S(u, w, y0 + 1, B.WHEAT);
      }
    }
  S(23, 22, y0 + 1, B.NETHERRACK);
  S(21, 22, y0 + 1, B.LOG);
  S(25, 22, y0 + 1, B.LOG);
  S(23, 24, y0 + 1, B.LOG);
  S(25, 15, y0 + 1, B.TANK);
  S(25, 15, y0 + 2, B.TANK);
  const ch2 = (u, w, kind) => {
    const x = b.x0 + u - ox,
      z = b.z0 + w - oz;
    if (x < 0 || x > 15 || z < 0 || z > 15) return;
    zChest(ch, x, y0 + 1, z, kind, zR(Math.floor(zHash(b.x0 + u, w, b.z0) * 4e9)));
  };
  ch2(11, 14, 'mil');
  ch2(18, 14, 'med');
  ch2(11, 18, 'shop');
  ch2(6, 9, 'house');
}
const _zp14 = zPost;
zPost = function (ch) {
  _zp14(ch);
  if (G.zm) MXsafe(() => zBaseGen(ch), 'base');
};
/* não nasce zumbi dentro nem colado na base */
const _spawn14 = spawnMob;
spawnMob = function (type, x, y, z, o) {
  if (G.zm && type === 'zombie' && inBase(x, z, 6)) return null;
  return _spawn14.apply(this, arguments);
};
/* sobreviventes: rotas pelas portas das casas (nunca atravessam parede) */
const BLD = [
  { u: 4, w: 4, dx: 4, fw: 11.6, iw: 7.5 },
  { u: 18, w: 4, dx: 22, fw: 11.6, iw: 7.5 },
  { u: 10, w: 13, dx: 15, fw: 20.6, iw: 16 },
];
function bldAt(b, x, z) {
  const u = x - b.x0,
    w = z - b.z0;
  for (const h of BLD) {
    const W = h.u === 10 ? 10 : 8,
      D = h.u === 10 ? 7 : 7;
    if (u > h.u && u < h.u + W - 0 && w > h.w && w < h.w + D - 0) return h;
  }
  return null;
}
function survRoute(n, tx, tz) {
  const b = n.base,
    hi = bldAt(b, n.x, n.z),
    ht = bldAt(b, tx, tz),
    r = [];
  if (hi && hi !== ht) {
    r.push([b.x0 + hi.dx, b.z0 + hi.iw]);
    r.push([b.x0 + hi.dx, b.z0 + hi.fw]);
  }
  if (ht && ht !== hi) {
    r.push([b.x0 + ht.dx, b.z0 + ht.fw]);
    r.push([b.x0 + ht.dx, b.z0 + ht.iw]);
  }
  r.push([tx, tz]);
  return r;
}
/* sobreviventes */
const SROLES = [
  ['guarda', 0, 0, 'guard'],
  ['guarda', 1, 0, 'guard'],
  ['líder', 0, 0, 'leader'],
  ['pai', 0, 0, 'dad'],
  ['mãe', 1, 0, 'mom'],
  ['filho', 0, 1, 'kid'],
  ['filha', 1, 1, 'kid'],
  ['vó', 1, 0, 'old'],
  ['agricultor', 0, 0, 'farm'],
];
function survSpawn(b) {
  if (SURV.some((s) => s.base === b)) return;
  const st = zBaseState(b);
  let i = 0;
  for (const [rn, fem, kid, role] of SROLES) {
    if (role === 'old' && zHash(b.gx, b.gz, 560) < 0.5) continue;
    const p = mkPerson(role === 'farm' ? 'farmer' : null, 'medio', { fem: !!fem });
    const sc = kid ? 0.62 : 1;
    p.g.scale.setScalar(sc);
    const seed = zHash(b.gx * 31 + i, b.gz, 561);
    const n = Object.assign(p, {
      kind: 'surv',
      base: b,
      role,
      fem: !!fem,
      scale: sc,
      t: seed * 9,
      seed,
      x: b.xc + rr(-6, 6),
      y: b.y0 + 1,
      z: b.zc + rr(-4, 6),
      yaw: 0,
      pose: 'idle',
      task: 0,
      tx: 0,
      tz: 0,
      dname: pick(fem ? NOMES.f : NOMES.m),
      gunT: rr(0, 1),
    });
    if (role === 'guard') {
      const c = i === 0 ? [1.5, 1.5] : [28.5, 1.5];
      n.x = b.x0 + c[0];
      n.z = b.z0 + c[1];
      n.y = b.y0 + 9;
      n.post = c;
      const gun = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.09, 0.75),
        new THREE.MeshBasicMaterial({ color: 0x1d1f22 }),
      );
      gun.position.set(0.12, 1.25, 0.3);
      p.g.add(gun);
    }
    if (role === 'leader') {
      n.x = b.xc;
      n.z = b.z0 + 21;
    }
    if (role !== 'guard') {
      for (let k = 0; k < 40; k++) {
        const X = Math.floor(n.x),
          Z = Math.floor(n.z),
          Y = Math.floor(n.y);
        if (!solidAt(X, Y, Z) && !solidAt(X, Y + 1, Z) && !bldAt(b, n.x, n.z)) break;
        n.x = b.x0 + rr(3, 26);
        n.z = b.z0 + rr(20, 27);
      }
    }
    p.g.position.set(n.x, n.y, n.z);
    SC.add(p.g);
    SURV.push(n);
    i++;
  }
  if (!st.disc) {
    st.disc = 1;
    toast('🛡 Você encontrou uma base de sobreviventes: ' + b.name + '!');
    if (AC && !G.zm)
      for (let k = 0; k < 3; k++) tone(520 + k * 130, 0.18, 'triangle', 0.08, k * 0.15, 560 + k * 130);
  }
}
function survTick(dt) {
  if (!G.zm) {
    if (SURV.length) {
      SURV.forEach((n) => SC.remove(n.g));
      SURV.length = 0;
    }
    return;
  }
  const gx0 = Math.floor(P.x / 16 / BCELL),
    gz0 = Math.floor(P.z / 16 / BCELL);
  for (let a = -1; a <= 1; a++)
    for (let c = -1; c <= 1; c++) {
      const b = zBaseAt(gx0 + a, gz0 + c);
      if (!b) continue;
      const d = Math.hypot(b.xc - P.x, b.zc - P.z);
      if (d < 48 && chunks.get(ck(b.bcx, b.bcz)) && chunks.get(ck(b.bcx + 1, b.bcz + 1))) survSpawn(b);
    }
  for (let i = SURV.length - 1; i >= 0; i--) {
    const n = SURV[i],
      b = n.base;
    if (Math.hypot(b.xc - P.x, b.zc - P.z) > 95) {
      SC.remove(n.g);
      SURV.splice(i, 1);
      continue;
    }
    n.t += dt;
    const night = mxNight(),
      st = zBaseState(b);
    if (DLG.n === n) {
      n.pose = 'idle';
    } else if (n.role === 'guard') {
      n.pose = 'idle';
      n.gunT -= dt;
      let tg = null,
        td = 30;
      for (const m of MOBS)
        if (m.zv) {
          const q = Math.hypot(m.x - b.xc, m.z - b.zc);
          if (q < td) {
            td = q;
            tg = m;
          }
        }
      if (tg) {
        n.yaw = Math.atan2(tg.x - n.x, tg.z - n.z);
        if (n.gunT <= 0) {
          n.gunT = rr(0.9, 1.5);
          const hit = Math.random() < 0.65;
          if (hit) hurtMob(tg, 9, 0, 0);
          const a = new THREE.Vector3(n.x, n.y + 1.3, n.z),
            e = new THREE.Vector3(tg.x, tg.y + 1.2, tg.z);
          tracer(a, e);
          const dd = Math.hypot(n.x - P.x, n.z - P.z);
          if (AC) gunPlay('g01s', Math.max(0.05, 0.8 * (1 - dd / 80)), 1, 0.4);
        }
      } else n.yaw += Math.sin(n.t * 0.3) * dt * 0.6;
      if (st.aff <= -3 && Math.hypot(P.x - b.xc, P.z - b.zc) < 30 && n.gunT <= 0) {
        n.gunT = 1.4;
        n.yaw = Math.atan2(P.x - n.x, P.z - n.z);
        hurtPlayer(2, 0, 0);
        tracer(new THREE.Vector3(n.x, n.y + 1.3, n.z), new THREE.Vector3(P.x, P.y + 1.2, P.z));
      }
    } else {
      const sp = n.role === 'kid' ? 2.2 : 1.2;
      if (n.task <= 0 || Math.hypot(n.tx - n.x, n.tz - n.z) < 0.4) {
        n.task = rr(6, 14);
        let u, w;
        if (night) {
          const hs = n.seed < 0.5 ? [7, 6] : [21, 6];
          u = hs[0] + rr(-1.5, 1.5);
          w = hs[1] + rr(-1, 1);
        } else if (n.role === 'farm') {
          u = rr(3.5, 9);
          w = rr(21, 26);
        } else if (n.role === 'leader') {
          u = rr(13, 17);
          w = rr(20, 23);
        } else if (n.role === 'kid') {
          u = rr(12, 18);
          w = rr(21, 27);
        } else if (n.role === 'old') {
          u = 22 + rr(-1, 1);
          w = 23 + rr(-1, 1);
        } else {
          u = rr(3, 26);
          w = rr(12, 27);
        }
        n.tx = b.x0 + u;
        n.tz = b.z0 + w;
        n.wait = rr(1, 4);
        n.route = survRoute(n, n.tx, n.tz);
      }
      if (n.route && n.route.length) {
        const q = n.route[0];
        if (Math.hypot(q[0] - n.x, q[1] - n.z) < 0.35) n.route.shift();
        else {
          stepTo(n, q[0], q[1], n.role === 'kid' ? 2.2 : 1.2, dt, n.y);
          n.yaw = Math.atan2(q[0] - n.x, q[1] - n.z);
          n.pose = n.role === 'kid' ? 'run' : 'walk';
          n.x = clamp(n.x, b.x0 + 1.4, b.x0 + 28.6);
          n.z = clamp(n.z, b.z0 + 1.4, b.z0 + 28.6);
          n.g.position.set(n.x, n.y, n.z);
          n.g.rotation.y = n.yaw;
          try {
            poseP(n, n.pose, n.t, 1);
          } catch (e) {}
          continue;
        }
      }
      const d = Math.hypot(n.tx - n.x, n.tz - n.z);
      if (n.wait > 0 && d < 0.6) {
        n.wait -= dt;
        n.pose = night
          ? 'sleep'
          : n.role === 'farm'
            ? 'hoe'
            : n.role === 'old'
              ? 'sit'
              : n.role === 'mom' && n.seed > 0.5
                ? 'cook'
                : 'idle';
      } else {
        const r = stepTo(n, n.tx, n.tz, sp, dt, n.y);
        if (r < 0) {
          n.task = 0;
        }
        n.yaw = Math.atan2(n.tx - n.x, n.tz - n.z);
        n.pose = n.role === 'kid' ? 'run' : 'walk';
        n.task -= dt;
      }
      n.x = clamp(n.x, b.x0 + 1.4, b.x0 + 28.6);
      n.z = clamp(n.z, b.z0 + 1.4, b.z0 + 28.6);
      /* tiro perto da base: todos correm pra dentro */ if (
        G.time - L14.lastShot < 4 &&
        Math.hypot(P.x - b.xc, P.z - b.zc) < 40 &&
        !night
      ) {
        n.pose = 'panic';
      }
    }
    n.g.position.set(n.x, n.y, n.z);
    n.g.rotation.y = n.yaw;
    try {
      poseP(n, n.pose, n.t, 1);
    } catch (e) {}
    const lk = mcLight();
    if (n.mat) n.mat.color.setRGB(lk, lk, lk);
  }
  /* fogueira acesa */ for (const n of SURV) {
    if (n.role === 'leader') {
      const b = n.base;
      if (Math.random() < dt * 14)
        FXP.emit('add', {
          x: b.x0 + 23.5 + rr(-0.2, 0.2),
          y: b.y0 + 2.1,
          z: b.z0 + 22.5 + rr(-0.2, 0.2),
          vy: rr(0.6, 1.2),
          up: 0.6,
          life: rr(0.4, 0.7),
          s0: 0.35,
          s1: 0.1,
          c0: [1, 0.85, 0.4],
          c1: [1, 0.3, 0.05],
          a0: 1,
          a1: 0,
        });
      break;
    }
  }
}

/* ---------- 8) MINIMAPA (modo zumbi): terreno, locais de saque, bases descobertas, zumbis por perto ---------- */
const MM = { cv: null, g: null, t: 0, big: null, cache: new Map() };
const POIC = {
  house: ['#ffcf6a', '🏠'],
  shop: ['#6ad0ff', '🛒'],
  camp: ['#a8e05a', '⛺'],
  wreck: ['#c8a08a', '🚗'],
  city: ['#ffd84a', '🏙'],
};
function poiAt(cx, cz) {
  const k = cx + ',' + cz;
  if (ZPOI.has(k)) return ZPOI.get(k);
  const ox = cx * 16,
    oz = cz * 16;
  let t = null;
  if (cityK(ox + 8, oz + 8) > 0.3) t = zHash(cx, cz, 77) < 0.5 ? 'city' : null;
  else {
    const h = zHash(cx, cz, 991);
    if (h <= 0.2) {
      let mn = 99,
        mx = 0;
      for (const [a, c] of [
        [3, 3],
        [12, 3],
        [3, 12],
        [12, 12],
        [8, 8],
      ]) {
        const v = heightAt(ox + a, oz + c);
        mn = Math.min(mn, v);
        mx = Math.max(mx, v);
      }
      if (mx - mn <= 3 && mn > SEA) t = h < 0.1 ? 'house' : h < 0.135 ? 'shop' : h < 0.16 ? 'camp' : 'wreck';
    }
  }
  if (zBaseForChunk(cx, cz)) t = null;
  return t;
}
const ZPOI = new Map();
const _zp14b = zPost;
zPost = function (ch) {
  _zp14b(ch);
  MXsafe(() => {
    let t = null;
    const ox = ch.cx * 16,
      oz = ch.cz * 16;
    let chest = 0;
    for (let i = 0; i < ch.d.length; i++)
      if (ch.d[i] === B.CHEST) {
        chest = 1;
        break;
      }
    const urb = cityK(ox + 8, oz + 8) > 0.3;
    t = chest ? (urb ? 'city' : poiAt(ch.cx, ch.cz) || 'house') : null;
    if (zBaseForChunk(ch.cx, ch.cz)) t = null;
    ZPOI.set(ch.cx + ',' + ch.cz, t);
  }, 'poi');
};
function zPoiNear(x, z, R) {
  const out = [],
    c0 = Math.floor(x) >> 4,
    c1 = Math.floor(z) >> 4,
    r = Math.ceil(R / 16);
  for (let a = -r; a <= r; a++)
    for (let c = -r; c <= r; c++) {
      const t = poiAt(c0 + a, c1 + c);
      if (t) {
        const px = (c0 + a) * 16 + 8,
          pz = (c1 + c) * 16 + 8;
        out.push({ x: px, z: pz, t, d: Math.hypot(px - x, pz - z) });
      }
    }
  return out.sort((p, q) => p.d - q.d);
}
function chunkImg(ch) {
  if (ch.mmc && !ch.dirty && ch.mmT > G.time - 30) return ch.mmc;
  const c = ch.mmc || document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d'),
    im = g.createImageData(16, 16);
  for (let z = 0; z < 16; z++)
    for (let x = 0; x < 16; x++) {
      let y = ch.hm[x + z * 16],
        id = ch.d[x + z * 16 + y * 256];
      if (!id) {
        for (let yy = y; yy > 0; yy--) {
          id = ch.d[x + z * 16 + yy * 256];
          if (id) {
            y = yy;
            break;
          }
        }
      }
      const bd = BD[id];
      const a = bd && AVG[bd.t[0]] ? AVG[bd.t[0]] : [80, 80, 80];
      const k = 0.55 + clamp((y - SEA) / 40, 0, 0.6),
        o = (z * 16 + x) * 4;
      const wat = id === B.WATER;
      im.data[o] = wat ? 40 : a[0] * k;
      im.data[o + 1] = wat ? 90 : a[1] * k;
      im.data[o + 2] = wat ? 160 : a[2] * k;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  ch.mmc = c;
  ch.mmT = G.time;
  return c;
}
function mmUI() {
  if (MM.cv) return;
  const c = document.createElement('canvas');
  c.id = 'zMap';
  c.width = c.height = 280;
  c.style.cssText =
    'position:fixed;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:140px;height:140px;border-radius:50%;border:3px solid rgba(20,20,20,.85);box-shadow:0 0 0 2px rgba(255,255,255,.25),0 4px 14px #0008;z-index:11;display:none;pointer-events:auto;cursor:pointer;background:#111';
  document.body.appendChild(c);
  MM.cv = c;
  MM.g = c.getContext('2d');
  c.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    mmBig();
  });
  const s = document.createElement('div');
  s.id = 'st14';
  s.style.cssText =
    'position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:11;font:bold 13px Arial,sans-serif;text-shadow:1px 1px 0 #000;pointer-events:none;display:none;background:rgba(0,0,0,.35);padding:3px 10px;border-radius:10px';
  document.body.appendChild(s);
  const l = document.createElement('div');
  l.id = 'lt14';
  l.className = 'tb';
  l.textContent = '💡';
  l.style.cssText =
    'position:fixed;right:max(90px,calc(80px + env(safe-area-inset-right)));top:45%;width:52px;height:52px;z-index:12;display:none;align-items:center;justify-content:center;font-size:24px;border-radius:50%;background:rgba(255,230,140,.25);border:2px solid rgba(255,240,180,.7);pointer-events:auto';
  document.body.appendChild(l);
  l.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (L14.nearSw) swToggle(L14.nearSw);
  });
  hudApply();
}
function mmDraw(g, W, R, big) {
  const cx = P.x,
    cz = P.z,
    k = W / (R * 2);
  g.save();
  g.fillStyle = '#0b0d10';
  g.fillRect(0, 0, W, W);
  const c0 = Math.floor((cx - R) / 16),
    c1 = Math.floor((cx + R) / 16),
    d0 = Math.floor((cz - R) / 16),
    d1 = Math.floor((cz + R) / 16);
  g.imageSmoothingEnabled = false;
  for (let a = c0; a <= c1; a++)
    for (let b = d0; b <= d1; b++) {
      const ch = chunks.get(ck(a, b));
      if (!ch) continue;
      const img = chunkImg(ch);
      g.drawImage(img, (a * 16 - cx + R) * k, (b * 16 - cz + R) * k, 16 * k + 0.5, 16 * k + 0.5);
    }
  g.font = (big ? 18 : 22) + 'px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const step = big ? 2 : 1;
  for (let a = c0; a <= c1; a += 1)
    for (let b = d0; b <= d1; b += 1) {
      if (big && (a + b) & 1 && Math.abs(a * 16 - cx) > 200) continue;
      const t = poiAt(a, b);
      if (!t) continue;
      const x = (a * 16 + 8 - cx + R) * k,
        y = (b * 16 + 8 - cz + R) * k;
      if (!chunks.get(ck(a, b))) {
        g.fillStyle = POIC[t][0];
        g.globalAlpha = 0.75;
        g.beginPath();
        g.arc(x, y, big ? 3.5 : 5, 0, 6.28);
        g.fill();
        g.globalAlpha = 1;
        continue;
      }
      g.fillText(POIC[t][1], x, y);
    }
  for (const m of P.zs.marks || []) {
    const x = (m[0] - cx + R) * k,
      y = (m[1] - cz + R) * k;
    if (x < 0 || y < 0 || x > W || y > W) continue;
    g.strokeStyle = '#ffd84a';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, big ? 14 : 18, 0, 6.28);
    g.stroke();
  }
  const gx0 = Math.floor(cx / 16 / BCELL),
    gz0 = Math.floor(cz / 16 / BCELL);
  for (let a = -3; a <= 3; a++)
    for (let b = -3; b <= 3; b++) {
      const ba = zBaseAt(gx0 + a, gz0 + b);
      if (!ba) continue;
      const st = zBaseState(ba),
        x = (ba.xc - cx + R) * k,
        y = (ba.zc - cz + R) * k;
      if (st.disc) {
        g.font = (big ? 26 : 30) + 'px Arial';
        g.fillText('🛡', x, y);
        if (big) {
          g.font = 'bold 14px Arial';
          g.fillStyle = '#9fe39f';
          g.fillText(ba.name, x, y + 22);
        }
        g.font = (big ? 18 : 22) + 'px Arial';
      } else if (P.zs.rumor === ba.id) {
        g.strokeStyle = 'rgba(120,255,140,.8)';
        g.setLineDash([6, 6]);
        g.lineWidth = 3;
        g.beginPath();
        g.arc(
          x + (zHash(ba.gx, ba.gz, 9) - 0.5) * 60 * k,
          y + (zHash(ba.gz, ba.gx, 9) - 0.5) * 60 * k,
          70 * k,
          0,
          6.28,
        );
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = '#9fe39f';
        g.fillText('?', x, y);
      }
    }
  for (const m of MOBS) {
    if (!m.zv) continue;
    const d = Math.hypot(m.x - cx, m.z - cz);
    if (d > (big ? 60 : 34)) continue;
    g.fillStyle = m.zr > 0 ? '#ff3a2a' : 'rgba(200,60,50,.55)';
    g.beginPath();
    g.arc((m.x - cx + R) * k, (m.z - cz + R) * k, big ? 4 : 5, 0, 6.28);
    g.fill();
  }
  for (const n of SURV) {
    g.fillStyle = '#5aff7a';
    g.beginPath();
    g.arc((n.x - cx + R) * k, (n.z - cz + R) * k, big ? 3 : 4, 0, 6.28);
    g.fill();
  }
  g.translate(W / 2, W / 2);
  g.rotate(-P.yaw + Math.PI);
  g.fillStyle = '#fff';
  g.strokeStyle = '#000';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, -14);
  g.lineTo(9, 10);
  g.lineTo(0, 5);
  g.lineTo(-9, 10);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  g.fillStyle = '#fff';
  g.font = 'bold ' + (big ? 16 : 20) + 'px Arial';
  g.fillText('N', W / 2, big ? 14 : 18);
}
function mmBig() {
  if (MM.big) {
    MM.big.remove();
    MM.big = null;
    return;
  }
  const o = document.createElement('div');
  o.style.cssText =
    'position:fixed;inset:0;z-index:65;background:rgba(0,0,0,.8);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:14px Arial';
  const S = Math.min(innerWidth, innerHeight) * 0.82,
    c = document.createElement('canvas');
  c.width = c.height = Math.round(S * 1.5);
  c.style.cssText = 'width:' + S + 'px;height:' + S + 'px;border:3px solid #444;border-radius:10px';
  o.appendChild(c);
  const lg = document.createElement('div');
  lg.style.cssText = 'margin-top:6px;text-align:center';
  lg.textContent =
    'Ícone = local já visto • bolinha colorida = local para explorar • 🏠 casa  🛒 mercadinho  ⛺ acampamento militar  🚗 carro  🏙 prédios  🛡 base descoberta  ? sinal de sobreviventes  ● zumbi — toque para fechar';
  o.appendChild(lg);
  o.onpointerdown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    o.remove();
    MM.big = null;
  };
  document.body.appendChild(o);
  MM.big = o;
  mmDraw(c.getContext('2d'), c.width, 260, true);
}
function mmTick(dt) {
  mmUI();
  const on = G.zm && G.run;
  _sty(MM.cv, 'display', on && !G.ui ? 'block' : 'none');
  if (!on) return;
  MM.t -= dt;
  if (MM.t > 0) return;
  MM.t = CFG.gfx13 === 'min' ? 0.5 : 0.25;
  MXsafe(() => mmDraw(MM.g, 280, 70, false), 'mapa');
  /* rádio: sinal de base ainda não encontrada */ const b = zBaseNear(null, 320, true);
  const zh = $('zHud');
  if (zh) {
    let r = zh.querySelector('.rd14');
    if (!r) {
      r = document.createElement('div');
      r.className = 'zs rd14';
      zh.appendChild(r);
    }
    const t = b
      ? '📻 Sinal de sobreviventes: ' +
        (Math.hypot(b.xc - P.x, b.zc - P.z) < 120
          ? 'FORTE'
          : Math.hypot(b.xc - P.x, b.zc - P.z) < 220
            ? 'médio'
            : 'fraco')
      : '📻 Sem sinal de rádio';
    if (r.textContent !== t) r.textContent = t;
  }
}

/* ---------- 9) TIQUE + CARREGAR ---------- */
const _sg14 = startGame;
startGame = async function (o) {
  SURV.forEach((n) => SC.remove(n.g));
  SURV.length = 0;
  ZB.clear();
  ZPOI.clear();
  const r = await _sg14.apply(this, arguments);
  MXsafe(swRebuild, 'luzes');
  if (G.zm && !P.zs.bases) P.zs.bases = {};
  return r;
};
let hudAT = 0;
const _mt14 = monTick;
monTick = function (dt) {
  _mt14(dt);
  if (!G.run) return;
  MXsafe(() => {
    hudAT -= dt;
    if (hudAT <= 0) {
      hudAT = 2;
      hudApply();
    }
    swTick(dt);
    dlgTick();
    petTick(dt);
    survTick(dt);
    stealthTick(dt);
    mmTick(dt);
    hudBtns();
  }, 'tique14');
};
