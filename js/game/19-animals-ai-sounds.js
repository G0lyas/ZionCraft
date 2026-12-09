'use strict';
/* ================= IA, ANIMAÇÃO, SONS E GERAÇÃO DOS ANIMAIS NOVOS ================= */
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function wInWater(m, dy) {
  return liquidAt(m.x, m.y + (dy == null ? m.h * 0.5 : dy), m.z) === 1;
}
function wNear(m, types, R) {
  let b = null,
    bd = R;
  for (const o of MOBS) {
    if (o === m || o.dead || !types.includes(o.type)) continue;
    const d = Math.hypot(o.x - m.x, o.z - m.z);
    if (d < bd) {
      bd = d;
      b = o;
    }
  }
  return b;
}
const _MOBAI7 = MOBAI;
MOBAI = function (m, s, dt, dx, dz, dy, dist, dmgM) {
  if (s.ai !== 'wild') return _MOBAI7(m, s, dt, dx, dz, dy, dist, dmgM);
  const plOK = !P.dead && G.mode !== 'creative' && G.mode !== 'spectator' && !G.chInv;
  let face = m.yaw,
    sp = 0;
  m.angry = Math.max(0, (m.angry || 0) - dt);
  m.cd = (m.cd || 0) - dt;
  m.bite = Math.max(0, (m.bite || 0) - dt);
  m.roarT = (m.roarT || rr(4, 12)) - dt;
  if (m.hurt > 0.35 && s.wai === 'herd') m.flee = Math.max(m.flee || 0, 5);
  const wander = (k) => {
    if (m.t <= 0) {
      m.t = rr(2, 7);
      m.dir = Math.random() < 0.6 ? rr(0, 6.28) : -1;
    }
    if (m.dir >= 0) {
      face = m.dir;
      sp = s.sp * (k || 0.35);
    }
  };
  const toward = (tx, tz) => Math.atan2(tx - m.x, tz - m.z);
  const attackP = () => {
    face = Math.atan2(dx, dz);
    sp = s.sp * (dist < 4 ? 1.15 : 1);
    if (dist < s.reach && Math.abs(dy) < 2.4 && m.cd <= 0) {
      m.cd = s.dino && s.big ? 1.6 : 1.1;
      m.bite = 0.4;
      hurtPlayer(s.dmg * dmgM, dx / (dist || 1), dz / (dist || 1));
      SND.mobv(m, 'angry');
    }
  };
  /* recinto do zoológico */
  if (m.zoo) {
    const Z = m.zoo,
      cx = (Z[0] + Z[2]) / 2,
      cz = (Z[1] + Z[3]) / 2;
    if (m.x < Z[0] + 0.4 || m.x > Z[2] - 0.4 || m.z < Z[1] + 0.4 || m.z > Z[3] - 0.4) {
      face = toward(cx, cz);
      sp = s.sp * 0.4;
    } else wander(0.25);
    if (m.roarT <= 0 && dist < 30) {
      m.roarT = rr(8, 20);
      SND.say(m, dist);
    }
    return { face, sp };
  }
  switch (s.wai) {
    case 'pred': {
      const night = daylight() < 0.35,
        agg = s.aggro * (s.night && night ? 1.6 : 1) * (G.diff === 0 ? 0 : 1);
      if (plOK && (m.angry > 0 || dist < agg) && dist < (m.angry > 0 ? 40 : agg * 1.8)) {
        attackP();
        if (m.roarT <= 0 && dist < 40) {
          m.roarT = rr(5, 10);
          SND.mobv(m, 'angry');
        }
        if (s.pack)
          for (const o of MOBS)
            if (o !== m && o.type === m.type && Math.hypot(o.x - m.x, o.z - m.z) < 14)
              o.angry = Math.max(o.angry || 0, 8);
        break;
      }
      /* caça outros animais */
      m.huntT = (m.huntT || rr(2, 6)) - dt;
      if (s.prey && !m.prey && m.huntT <= 0) {
        m.huntT = rr(6, 14);
        if (Math.random() < 0.5) m.prey = wNear(m, s.prey, s.dino ? 26 : 15);
      }
      if (m.prey) {
        const p = m.prey;
        if (p.dead || !MOBS.includes(p)) {
          m.prey = null;
          break;
        }
        const pd = Math.hypot(p.x - m.x, p.z - m.z);
        if (pd > 34) {
          m.prey = null;
          break;
        }
        face = toward(p.x, p.z);
        sp = s.sp * 1.05;
        p.flee = Math.max(p.flee || 0, 3);
        p.fleeFrom = m;
        if (pd < s.reach + p.w * 0.5 && m.cd <= 0) {
          m.cd = 1.1;
          m.bite = 0.4;
          MOBHURT(p, s.dmg * 1.6);
          p.vx += ((p.x - m.x) / pd) * 4;
          p.vz += ((p.z - m.z) / pd) * 4;
        }
        break;
      }
      if (m.type === 'snake' || m.type === 'croc') {
        if (Math.random() < 0.004) m.dir = -1;
      }
      wander(m.type === 'snake' ? 0.5 : 0.3);
      if (m.roarT <= 0 && dist < 34) {
        m.roarT = rr(10, 24);
        SND.say(m, dist);
      }
      break;
    }
    case 'herd': {
      if (m.flee > 0) {
        m.flee -= dt;
        const f = m.fleeFrom && MOBS.includes(m.fleeFrom) ? m.fleeFrom : { x: P.x, z: P.z };
        face = Math.atan2(m.x - f.x, m.z - f.z);
        sp = s.sp * 1.5;
        break;
      }
      let cx = 0,
        cz = 0,
        n = 0;
      for (const o of MOBS)
        if (o !== m && o.type === m.type) {
          const d = Math.hypot(o.x - m.x, o.z - m.z);
          if (d < 16) {
            cx += o.x;
            cz += o.z;
            n++;
          }
        }
      if (n && Math.hypot(cx / n - m.x, cz / n - m.z) > 6) {
        face = toward(cx / n, cz / n);
        sp = s.sp * 0.4;
      } else wander(0.3);
      if (m.roarT <= 0 && dist < 30) {
        m.roarT = rr(9, 22);
        SND.say(m, dist);
      }
      break;
    }
    case 'big': {
      if (m.angry > 0 && plOK && dist < 34) {
        attackP();
        if (m.roarT <= 0) {
          m.roarT = rr(3, 6);
          SND.mobv(m, 'angry');
        }
        break;
      }
      wander(0.28);
      if (m.roarT <= 0 && dist < 36) {
        m.roarT = rr(10, 26);
        SND.say(m, dist);
      }
      break;
    }
    case 'croc': {
      const wet = wInWater(m, 0.3);
      if (plOK && (m.angry > 0 || dist < (wet ? 8 : s.aggro))) {
        attackP();
        sp = s.sp * (dist < 5 ? 2.2 : 1.2);
        break;
      }
      if (m.prey && MOBS.includes(m.prey)) {
        const p = m.prey,
          pd = Math.hypot(p.x - m.x, p.z - m.z);
        face = toward(p.x, p.z);
        sp = s.sp * 1.6;
        if (pd < 2 && m.cd <= 0) {
          m.cd = 1.3;
          m.bite = 0.4;
          MOBHURT(p, 9);
        }
        if (pd > 20) m.prey = null;
        break;
      }
      if (Math.random() < dt * 0.05) m.prey = wNear(m, s.prey, 10);
      wander(wet ? 0.4 : 0.15);
      if (m.roarT <= 0 && dist < 30) {
        m.roarT = rr(14, 30);
        SND.say(m, dist);
      }
      break;
    }
    case 'crab': {
      if (dist < 3 && plOK) {
        face = Math.atan2(-dx, -dz);
        sp = s.sp * 1.4;
      } else wander(0.4);
      m.side = 1;
      break;
    }
    case 'swim': {
      const wet = wInWater(m);
      if (!wet) {
        m.fy = -9;
        m.dry = (m.dry || 0) + dt;
        if (s.fishy && m.dry > 8) {
          m.hp -= dt;
          if (m.hp <= 0) m.dead = 1;
        }
        if (m.onG && Math.random() < dt * 3) m.vy = 3;
        return { face: m.yaw + rr(-1, 1), sp: s.sp * 0.25 };
      }
      m.dry = 0;
      if (m.t <= 0) {
        m.t = rr(1.5, 4.5);
        m.dir = m.yaw + rr(-1.6, 1.6);
        m.ty = rr(-0.8, 0.8);
      }
      face = m.dir;
      sp = s.sp * (s.jelly ? 0.3 : 0.55);
      if (s.fishy) {
        /* cardume: segue os vizinhos e foge do jogador */ let ax = 0,
          az = 0,
          n = 0;
        for (const o of MOBS)
          if (o !== m && o.type === m.type && o.v === m.v) {
            const d = Math.hypot(o.x - m.x, o.z - m.z);
            if (d < 5) {
              ax += Math.sin(o.yaw);
              az += Math.cos(o.yaw);
              n++;
            }
          }
        if (n) face = Math.atan2(Math.sin(face) + (ax / n) * 1.6, Math.cos(face) + (az / n) * 1.6);
        const pw = liquidAt(P.x, P.y + 1, P.z) === 1;
        if (pw && dist < 4.5) {
          face = Math.atan2(-dx, -dz);
          sp = s.sp * 1.8;
        }
      }
      if (s.shark) {
        const pw = liquidAt(P.x, P.y + 0.6, P.z) === 1;
        if (plOK && (pw || m.angry > 0) && dist < 20) {
          face = Math.atan2(dx, dz);
          sp = s.sp;
          m.ty = clamp(dy * 0.6, -1, 1);
          if (dist < s.reach && m.cd <= 0) {
            m.cd = 1.4;
            m.bite = 0.4;
            hurtPlayer(s.dmg * dmgM, dx / (dist || 1), dz / (dist || 1));
          }
        } else {
          const f = wNear(m, ['fish', 'turtle'], 12);
          if (f) {
            face = toward(f.x, f.z);
            sp = s.sp * 0.9;
            m.ty = clamp((f.y - m.y) * 0.6, -1, 1);
            if (Math.hypot(f.x - m.x, f.z - m.z) < 1.6 && m.cd <= 0) {
              m.cd = 1.2;
              m.bite = 0.4;
              MOBHURT(f, 8);
            }
          }
        }
      }
      if (s.jelly && dist < 1.3 && Math.abs(dy) < 1.2 && m.cd <= 0 && plOK) {
        m.cd = 1.5;
        hurtPlayer(s.dmg * dmgM, 0, 0);
      }
      /* não sai da água pela frente */
      const ax = m.x + Math.sin(face) * (m.w + 0.8),
        az = m.z + Math.cos(face) * (m.w + 0.8);
      if (liquidAt(ax, m.y + m.h * 0.5, az) !== 1) {
        m.dir = face + Math.PI * (0.6 + Math.random() * 0.6);
        face = m.dir;
        m.t = rr(1, 2);
      }
      const up = liquidAt(m.x, m.y + m.h + 0.35, m.z) === 1,
        dn = liquidAt(m.x, m.y - 0.35, m.z) === 1;
      let vy = (m.ty || 0) * (s.jelly ? 0.5 : 1.2);
      if (s.jelly) vy += Math.sin(G.time * 2 + m.x) * 0.4;
      if (!up && vy > -0.1) vy = -0.5;
      if (!dn && vy < 0.1) vy = 0.5;
      if (s.leap) {
        m.lpT = (m.lpT || rr(6, 16)) - dt;
        if (m.lpT <= 0 && !up) {
          m.lpT = rr(8, 20);
          m.leap = 1.1;
          SND.mobv(m, 'say');
        }
        if (m.leap > 0) {
          m.leap -= dt;
          vy = m.leap > 0.55 ? 9 : -6;
          sp = s.sp * 1.3;
        }
      }
      m.fy = vy;
      break;
    }
    case 'flyer': {
      const gy = groundY(m.x, m.z),
        alt = m.y - gy;
      m.ct = (m.ct || 0) + dt * 0.35;
      if (plOK && (m.angry > 0 || dist < s.aggro) && (m.dive = (m.dive || rr(4, 9)) - dt) <= 0) {
        face = Math.atan2(dx, dz);
        sp = s.sp * 1.3;
        m.fy = clamp((P.y + 1.2 - m.y) * 1.4, -9, 3);
        if (dist < s.reach && Math.abs(dy) < 2 && m.cd <= 0) {
          m.cd = 1.5;
          m.bite = 0.4;
          hurtPlayer(s.dmg * dmgM, dx / (dist || 1), dz / (dist || 1));
          m.dive = rr(5, 10);
          SND.mobv(m, 'angry');
        }
        if (m.dive < -5) m.dive = rr(4, 8);
      } else {
        face = m.yaw + dt * 0.6;
        sp = s.sp * 0.8;
        m.fy = clamp((16 - alt) * 0.4, -3, 3);
      }
      if (m.roarT <= 0 && dist < 60) {
        m.roarT = rr(6, 14);
        SND.say(m, dist);
      }
      break;
    }
  }
  return { face, sp };
};
/* ---------- animação: cauda, cabeça olhando, boca, pescoço, tromba, orelhas, nadadeiras, asas, cobra ---------- */
const _MOBANIM7 = MOBANIM;
MOBANIM = function (m, dt, sp) {
  _MOBANIM7(m, dt, sp);
  if (m.type === 'spider') {
    spiderAnim(m, sp);
    return;
  }
  if (!WSPEC[m.type]) return;
  const u = m.g.userData,
    t = G.time + (m.x * 0.13 + m.z * 0.07);
  if (u.tail)
    u.tail.forEach((q, i) => {
      if (i) q.rotation.y = Math.sin(t * 2.6 - i * 0.7) * (0.08 + sp * 0.04) * (m.type === 'croc' ? 1.6 : 1);
    });
  if (u.head) {
    const d = Math.hypot(P.x - m.x, P.z - m.z);
    let ly = 0;
    if (d < 10) {
      ly = ang(Math.atan2(P.x - m.x, P.z - m.z) - m.yaw);
      ly = clamp(ly, -0.8, 0.8);
    }
    u.head.rotation.y += (ly - u.head.rotation.y) * Math.min(1, dt * 4);
    if (!u.neck) u.head.rotation.z = Math.sin(t * 0.9) * 0.04;
  }
  if (u.jaw) {
    const o = m.bite > 0 ? Math.sin((m.bite / 0.4) * Math.PI) * 0.6 : m.roaring > 0 ? 0.5 : 0;
    u.jaw.rotation.x += (o - u.jaw.rotation.x) * Math.min(1, dt * 14);
    m.roaring = Math.max(0, (m.roaring || 0) - dt);
  }
  if (u.neck) {
    const base = m.type === 'giraffe' ? -0.42 : m.type === 'zebra' ? -0.7 : m.type === 'brachio' ? -0.5 : 0;
    const graze = m.type !== 'brachio' && sp < 0.2 && Math.sin(t * 0.2) > 0.4 ? 0.9 : 0;
    u.neck.rotation.x += (base + graze + Math.sin(t * 0.8) * 0.05 - u.neck.rotation.x) * Math.min(1, dt * 2);
  }
  if (u.tr)
    u.tr.forEach((q, i) => {
      if (i) q.rotation.x = 0.12 + Math.sin(t * 1.5 - i * 0.5) * 0.12;
      q.rotation.z = Math.sin(t * 1.1 - i * 0.4) * 0.08;
    });
  if (u.ears) u.ears.forEach((e, i) => (e.rotation.y = (i ? -1 : 1) * (0.15 + Math.sin(t * 2.2) * 0.25)));
  if (u.fin) {
    u.fin.rotation.y = Math.sin(t * (6 + sp * 3)) * 0.45;
    if (m.type === 'dolphin' || m.type === 'shark') u.fin.rotation.x = Math.sin(t * 4) * 0.2;
  }
  if (u.body && m.type === 'fish') u.body.rotation.y = Math.sin(t * 7) * 0.12;
  if (u.flip) u.flip.forEach((f, i) => (f.rotation.z = Math.sin(t * 2.4 + (i % 2) * Math.PI) * 0.5));
  if (u.wings) {
    const f = Math.sin(t * (m.fy < -1 ? 2 : 5)) * (m.fy < -2 ? 0.15 : 0.55);
    u.wings[0].rotation.z = f;
    u.wings[1].rotation.z = -f;
  }
  if (u.bell) {
    const p = 1 + Math.sin(t * 3) * 0.12;
    u.bell.scale.set(p, 1 / p, p);
    u.tent.forEach((l, i) => (l.rotation.y = Math.sin(t + i) * 0.2));
  }
  if (u.seg) {
    u.seg.forEach((s, i) => {
      s.position.x = Math.sin(m.wt * 1.6 - i * 0.75) * 0.16 * Math.min(1, 0.3 + sp * 0.5) * (i / 4);
    });
    if (u.tongue) u.tongue.visible = Math.sin(t * 5) > 0.6;
  }
  if (m.s.swim || (m.s.fly && m.type !== 'ptero')) {
    const tilt = clamp(-m.vy * 0.12, -0.6, 0.6);
    m.g.rotation.x = tilt;
  }
  if (m.type === 'ptero') {
    m.g.rotation.x = clamp(-m.vy * 0.08, -0.7, 0.5);
    m.g.rotation.z = Math.sin(t * 0.6) * 0.25;
  }
  if (m.side) m.g.rotation.y = m.yaw + Math.PI / 2;
  if (u.cl1) {
    u.cl1.rotation.x = Math.sin(t * 3) * 0.3;
    u['cl-1'].rotation.x = -Math.sin(t * 3) * 0.3;
  }
};
/* ---------- passos pesados e sons dos animais ---------- */
const _mstep7 = SND.mstep;
SND.mstep = function (m, dist) {
  if (m.s && m.s.big && AC) {
    if (dist < 44) {
      tone(38 + Math.random() * 8, 0.35, 'sine', 0.5 * (1 - dist / 44), 0, 26);
      burst(0.2, 160, 0.7, 0.25 * (1 - dist / 44), 0, 'lowpass');
    }
    if (m.s.dino && dist < 26) G.shake = Math.max(G.shake || 0, 0.2 * (1 - dist / 26));
    return;
  }
  if (m.s && (m.s.swim || m.type === 'snake')) return;
  return _mstep7.call(SND, m, dist);
};
const VX = (o) => {
  try {
    voice(o);
  } catch (e) {}
};
const WS = {
  lion: {
    say() {
      VX({
        d: 2.4,
        f: [95, 150, 130, 70],
        F1: [380, 560, 480, 260],
        F2: [850, 1150, 950, 560],
        q: 3,
        v: 1.3,
        att: 0.35,
        vd: 0.07,
        vr: 11,
        nz: 0.3,
        nzf: 600,
      });
      for (let i = 0; i < 4; i++)
        VX({
          d: 0.35,
          f: [90, 70],
          F1: [300, 240],
          F2: [700, 600],
          q: 3,
          v: 0.7,
          att: 0.05,
          nz: 0.3,
          nzf: 500,
          delay: 2.5 + i * 0.55,
        });
    },
    angry() {
      VX({
        d: 1.1,
        f: [120, 180, 100],
        F1: [500, 700, 380],
        F2: [1100, 1400, 800],
        q: 3,
        v: 1.3,
        att: 0.08,
        vd: 0.08,
        vr: 13,
        nz: 0.35,
        nzf: 900,
      });
    },
    hurt() {
      VX({ d: 0.5, f: [220, 160], F1: [700, 500], F2: [1300, 1000], q: 3, v: 1, att: 0.02, nz: 0.3 });
    },
    die() {
      VX({
        d: 1.4,
        f: [160, 90, 50],
        F1: [500, 350, 200],
        F2: [1000, 700, 400],
        q: 3,
        v: 1,
        att: 0.05,
        nz: 0.3,
      });
    },
  },
  jaguar: {
    say() {
      for (let i = 0; i < 7; i++)
        VX({
          d: 0.22,
          f: [105, 80],
          F1: [350, 280],
          F2: [800, 650],
          q: 3,
          v: 0.8,
          att: 0.02,
          nz: 0.5,
          nzf: 500,
          delay: i * 0.42,
        });
    },
    angry() {
      VX({
        d: 0.8,
        f: [160, 220, 120],
        F1: [600, 800, 400],
        F2: [1300, 1600, 900],
        q: 3,
        v: 1.1,
        att: 0.04,
        vd: 0.1,
        vr: 15,
        nz: 0.45,
        nzf: 1200,
      });
    },
  },
  giraffe: {
    say() {
      burst(0.6, 400, 0.7, 0.25, 0, 'lowpass');
      VX({ d: 0.9, f: [70, 65], F1: [200, 180], F2: [450, 420], q: 4, v: 0.4, att: 0.2, nz: 0.2, nzf: 300 });
    },
  },
  zebra: {
    say() {
      for (let i = 0; i < 4; i++)
        VX({
          d: 0.18,
          f: [520, 640],
          F1: [900, 1100],
          F2: [2000, 2300],
          q: 4,
          v: 0.6,
          att: 0.01,
          nz: 0.2,
          nzf: 1500,
          delay: i * 0.2,
        });
    },
    hurt() {
      VX({ d: 0.4, f: [700, 500], F1: [1200, 900], F2: [2400, 2000], q: 4, v: 0.7, att: 0.01 });
    },
  },
  elephant: {
    say() {
      VX({
        type: 'sawtooth',
        d: 1.6,
        f: [330, 560, 680, 520],
        F1: [800, 1400, 1700, 1200],
        F2: [2100, 2700, 3000, 2400],
        q: 5,
        v: 1.1,
        att: 0.08,
        vd: 0.06,
        vr: 8,
        nz: 0.25,
        nzf: 2500,
      });
      VX({ d: 1.2, f: [40, 48, 38], F1: [150, 180, 140], q: 3, v: 0.6, att: 0.3, delay: 0.1 });
    },
    angry() {
      WS.elephant.say();
    },
    hurt() {
      VX({
        type: 'sawtooth',
        d: 0.6,
        f: [500, 700, 400],
        F1: [1300, 1600, 1000],
        F2: [2600, 2900, 2200],
        q: 5,
        v: 1,
        att: 0.02,
      });
    },
  },
  rhino: {
    say() {
      burst(0.5, 500, 0.8, 0.4, 0, 'bandpass', 0, 200);
      VX({ d: 0.7, f: [80, 60], F1: [260, 200], F2: [600, 500], q: 3, v: 0.6, att: 0.05, nz: 0.4, nzf: 400 });
    },
    angry() {
      for (let i = 0; i < 3; i++) burst(0.25, 700, 0.8, 0.5, i * 0.3, 'bandpass', 0, 300);
    },
  },
  croc: {
    say() {
      VX({
        d: 1.8,
        f: [42, 50, 36],
        F1: [160, 210, 150],
        F2: [400, 480, 360],
        q: 3,
        v: 1.1,
        att: 0.3,
        vd: 0.05,
        vr: 22,
        nz: 0.45,
        nzf: 250,
      });
    },
    angry() {
      burst(1, 3200, 0.8, 0.5, 0, 'highpass');
      VX({ d: 0.6, f: [60, 45], F1: [220, 170], q: 3, v: 0.8, att: 0.05, nz: 0.5, nzf: 300 });
    },
    hurt() {
      burst(0.5, 2800, 0.8, 0.5, 0, 'highpass');
    },
  },
  hippo: {
    say() {
      for (let i = 0; i < 5; i++)
        VX({
          d: 0.3,
          f: [95 - i * 6, 80 - i * 6],
          F1: [300, 250],
          F2: [700, 600],
          q: 4,
          v: 0.9,
          att: 0.03,
          nz: 0.3,
          nzf: 400,
          delay: i * 0.32,
        });
    },
    angry() {
      VX({
        d: 1,
        f: [140, 200, 110],
        F1: [500, 700, 380],
        F2: [1000, 1300, 800],
        q: 3,
        v: 1.2,
        att: 0.05,
        nz: 0.4,
      });
    },
  },
  snake: {
    say() {
      burst(1.4, 4200, 0.7, 0.3, 0, 'highpass');
    },
    angry() {
      burst(0.9, 3800, 0.8, 0.45, 0, 'highpass');
      for (let i = 0; i < 14; i++) burst(0.03, 5200, 2, 0.15, i * 0.045, 'bandpass');
    },
  },
  fish: {
    say() {
      if (Math.random() < 0.5)
        for (let i = 0; i < 3; i++) tone(rr(400, 900), 0.06, 'sine', 0.05, i * 0.08, rr(900, 1500));
    },
  },
  dolphin: {
    say() {
      for (let i = 0; i < 8; i++) burst(0.015, 6000, 3, 0.25, i * 0.05, 'bandpass');
      tone(rr(4000, 6000), 0.5, 'sine', 0.2, 0.45, rr(8000, 10000));
      tone(rr(7000, 9000), 0.35, 'sine', 0.15, 1, rr(4000, 5000));
    },
  },
  crab: {
    say() {
      for (let i = 0; i < 5; i++) burst(0.02, 3500, 3, 0.15, i * 0.07, 'bandpass');
    },
  },
  trex: {
    say() {
      VX({
        d: 3.2,
        f: [55, 85, 75, 38],
        F1: [220, 380, 320, 160],
        F2: [600, 900, 780, 420],
        F3: [1400, 1800, 1500, 900],
        q: 2.5,
        v: 1.6,
        att: 0.4,
        vd: 0.08,
        vr: 9,
        nz: 0.6,
        nzf: 450,
      });
      tone(32, 3, 'sine', 0.7, 0, 26);
    },
    angry() {
      WS.trex.say();
    },
    hurt() {
      VX({ d: 0.9, f: [110, 80], F1: [400, 300], F2: [900, 700], q: 3, v: 1.3, att: 0.03, nz: 0.5 });
    },
    die() {
      VX({
        d: 3,
        f: [90, 40, 25],
        F1: [350, 200, 120],
        F2: [800, 500, 300],
        q: 3,
        v: 1.4,
        att: 0.1,
        nz: 0.5,
      });
    },
  },
  raptor: {
    say() {
      VX({
        d: 0.7,
        f: [650, 950, 700],
        F1: [1500, 2300, 1800],
        F2: [3200, 3800, 3000],
        q: 4,
        v: 0.8,
        att: 0.02,
        vd: 0.04,
        vr: 30,
        nz: 0.35,
        nzf: 3000,
      });
      for (let i = 0; i < 3; i++)
        VX({ d: 0.12, f: [400, 350], F1: [1000, 900], q: 4, v: 0.5, att: 0.01, delay: 0.8 + i * 0.18 });
    },
    angry() {
      VX({
        d: 0.5,
        f: [900, 1300, 800],
        F1: [2000, 2800, 1800],
        F2: [3600, 4200, 3200],
        q: 4,
        v: 1,
        att: 0.01,
        nz: 0.4,
        nzf: 3500,
      });
    },
  },
  brachio: {
    say() {
      VX({
        d: 3.6,
        f: [38, 52, 46, 34],
        F1: [160, 240, 200, 140],
        F2: [420, 560, 480, 360],
        q: 3,
        v: 1.3,
        att: 0.8,
        vd: 0.03,
        vr: 4,
        nz: 0.2,
        nzf: 300,
      });
    },
  },
  trike: {
    say() {
      VX({
        d: 1.6,
        f: [85, 115, 80],
        F1: [300, 420, 280],
        F2: [700, 900, 650],
        q: 3,
        v: 1.1,
        att: 0.15,
        nz: 0.35,
        nzf: 500,
      });
    },
    angry() {
      burst(0.6, 500, 0.8, 0.6, 0, 'bandpass', 0, 200);
      WS.trike.say();
    },
  },
  stego: {
    say() {
      VX({ d: 1, f: [100, 80], F1: [320, 260], F2: [750, 620], q: 3, v: 0.9, att: 0.1, nz: 0.35, nzf: 450 });
    },
  },
  ptero: {
    say() {
      VX({
        d: 0.9,
        f: [850, 1300, 950],
        F1: [1800, 2600, 2000],
        F2: [3500, 4200, 3600],
        q: 4,
        v: 0.8,
        att: 0.02,
        vd: 0.05,
        vr: 25,
        nz: 0.35,
        nzf: 3000,
      });
    },
    angry() {
      WS.ptero.say();
    },
  },
};
for (const k in WSPEC) {
  const sn = WS[WSPEC[k].snd] || {};
  MS[k] = Object.assign(
    {
      say() {},
      hurt() {
        burst(0.15, 900, 0.8, 0.3, 0, 'bandpass');
      },
      die() {
        burst(0.3, 600, 0.8, 0.3, 0, 'lowpass');
      },
      angry() {
        if (sn.say) sn.say();
      },
    },
    sn,
  );
}
const _say7 = SND.say;
SND.say = function (m, dist) {
  if (m && WSPEC[m.type]) m.roaring = 1;
  return _say7.call(SND, m, dist);
};
/* ---------- onde cada animal aparece ---------- */
function wCount() {
  let n = 0;
  for (const m of MOBS) if (WSPEC[m.type] && !m.zoo) n++;
  return n;
}
function wGroup(t, n, x, y, z, o) {
  for (let k = 0; k < n; k++) {
    const a = rr(0, 6.28),
      r = k ? rr(1.5, 4) : 0,
      X = x + Math.cos(a) * r,
      Z = z + Math.sin(a) * r,
      gy = WSPEC[t].swim ? y : groundY(X, Z);
    spawnMob(t, X, gy + 0.02, Z, Object.assign({}, o || {}, k && t === 'lion' ? { male: false } : {}));
  }
}
function wildSpawn() {
  if (!G.run || G.dim) return;
  const sk = onSkull(P.x, P.z);
  const a = rr(0, 6.28),
    d = rr(20, 40),
    x = Math.floor(P.x + Math.cos(a) * d),
    z = Math.floor(P.z + Math.sin(a) * d),
    y = surfaceY(x, z);
  if (y < 0) return;
  const top = getB(x, y, z),
    above = getB(x, y + 1, z);
  /* água: peixes, golfinhos, tartarugas, tubarões, águas-vivas, crocodilos e hipopótamos nos rios */
  if (above === B.WATER) {
    let dep = 0;
    for (let k = 1; k < 14; k++) {
      if (getB(x, y + k, z) === B.WATER) dep++;
      else break;
    }
    if (dep < 2) return;
    const sea = y + dep >= SEA - 1;
    const bi = wbio(x, z);
    const fishN = MOBN('fish');
    if (fishN < 26 && Math.random() < 0.55) {
      const v = ri(5);
      wGroup('fish', 3 + ri(5), x + 0.5, y + 1 + rr(0, dep - 1.2), z + 0.5, { v });
      return;
    }
    if (sk) return;
    if (dep > 6 && sea && !MOBN('dolphin') && Math.random() < 0.12) {
      wGroup('dolphin', 2 + ri(2), x + 0.5, y + dep - 1.5, z + 0.5);
      return;
    }
    if (dep > 8 && sea && !MOBN('shark') && G.diff > 0 && Math.random() < 0.05) {
      spawnMob('shark', x + 0.5, y + dep * 0.5, z + 0.5);
      return;
    }
    if (sea && MOBN('turtle') < 2 && Math.random() < 0.08) {
      spawnMob('turtle', x + 0.5, y + 1.5, z + 0.5);
      return;
    }
    if (sea && MOBN('jelly') < 6 && Math.random() < (daylight() < 0.4 ? 0.25 : 0.08)) {
      wGroup('jelly', 2 + ri(3), x + 0.5, y + dep - 1.2, z + 0.5);
      return;
    }
    if (!sea || bi.sav || bi.jungle) {
      if (MOBN('croc') < 3 && Math.random() < 0.14) {
        spawnMob('croc', x + 0.5, y + dep + 0.1, z + 0.5);
        return;
      }
      if (bi.sav && MOBN('hippo') < 3 && Math.random() < 0.1) {
        wGroup('hippo', 1 + ri(2), x + 0.5, y + dep, z + 0.5);
        return;
      }
    }
    return;
  }
  if (above !== 0 && !BD[above].cross) return;
  const gy = y + 1.02;
  if (sk) {
    /* Ilha da Caveira: só monstros grandes */ let n = 0;
    for (const m of MOBS) if (WSPEC[m.type] && WSPEC[m.type].dino) n++;
    if (n >= 12) return;
    const r = Math.random();
    if (r < 0.14 && MOBN('trex') < 2) spawnMob('trex', x + 0.5, gy, z + 0.5);
    else if (r < 0.38 && MOBN('raptor') < 6) wGroup('raptor', 3, x + 0.5, gy, z + 0.5);
    else if (r < 0.55 && MOBN('brachio') < 3) wGroup('brachio', 1 + ri(2), x + 0.5, gy, z + 0.5);
    else if (r < 0.7 && MOBN('trike') < 3) spawnMob('trike', x + 0.5, gy, z + 0.5);
    else if (r < 0.82 && MOBN('stego') < 3) spawnMob('stego', x + 0.5, gy, z + 0.5);
    else if (MOBN('ptero') < 3) spawnMob('ptero', x + 0.5, gy + 18, z + 0.5);
    return;
  }
  if (wCount() >= (CFG.dWild == null ? 22 : +CFG.dWild)) return;
  const bi = wbio(x, z),
    dl = daylight();
  if (top === B.SAND && bi.beach) {
    if (MOBN('crab') < 5 && Math.random() < 0.3) wGroup('crab', 2 + ri(3), x + 0.5, gy, z + 0.5);
    return;
  }
  if (bi.sav && (top === B.GRASS_DRY || top === B.GRASS)) {
    const r = Math.random();
    if (r < 0.25 && MOBN('zebra') < 8) wGroup('zebra', 3 + ri(4), x + 0.5, gy, z + 0.5);
    else if (r < 0.42 && MOBN('giraffe') < 4) wGroup('giraffe', 1 + ri(3), x + 0.5, gy, z + 0.5);
    else if (r < 0.55 && MOBN('elephant') < 4) wGroup('elephant', 1 + ri(3), x + 0.5, gy, z + 0.5);
    else if (r < 0.64 && MOBN('lion') < 4) wGroup('lion', 1 + ri(3), x + 0.5, gy, z + 0.5);
    else if (r < 0.72 && MOBN('rhino') < 2) spawnMob('rhino', x + 0.5, gy, z + 0.5);
    return;
  }
  if (bi.jungle && top === B.GRASS) {
    const r = Math.random();
    if (r < (dl < 0.35 ? 0.3 : 0.14) && MOBN('jaguar') < 2)
      spawnMob('jaguar', x + 0.5, gy, z + 0.5, { black: Math.random() < 0.15 });
    else if (r < 0.4 && MOBN('snake') < 3) spawnMob('snake', x + 0.5, gy, z + 0.5);
    return;
  }
  if (top === B.GRASS && Math.random() < 0.03 && MOBN('snake') < 2) spawnMob('snake', x + 0.5, gy, z + 0.5);
}
const _trySpawn7 = trySpawn;
trySpawn = function () {
  if (G.run && !G.dim && onSkull(P.x, P.z)) {
    MXsafe(wildSpawn, 'ilha');
    return;
  }
  _trySpawn7();
  if (G.run && !G.dim) MXsafe(wildSpawn, 'animais');
};
/* ---------- animais do zoológico ---------- */
const ZOOSP = new Map();
function zooTick() {
  if (G.dim) return;
  const lx0 = Math.floor(P.x / CITY_L),
    lz0 = Math.floor(P.z / CITY_L);
  for (let a = -2; a <= 2; a++)
    for (let b = -2; b <= 2; b++) {
      const lx = lx0 + a,
        lz = lz0 + b,
        key = lx + ',' + lz;
      const lot = cityLot(lx, lz);
      if (!lot || lot.type !== 'zoo') continue;
      const cx = lx * CITY_L + 15,
        cz = lz * CITY_L + 15;
      if (Math.hypot(cx - P.x, cz - P.z) > 58) continue;
      if (MOBS.some((m) => m.zooKey === key)) continue;
      if (ZOOSP.get(key) > performance.now()) continue;
      ZOOSP.set(key, performance.now() + 15000);
      const box = (qx, qz) => {
          const x0 = lx * CITY_L + (qx ? 17 : 9),
            z0 = lz * CITY_L + (qz ? 17 : 9);
          return [x0, z0, x0 + 4, z0 + 4];
        },
        y = CITY_H + 1.02;
      const put = (t, q, o) => {
        const Z = box(q & 1, q >> 1);
        const m = spawnMob(t, Z[0] + rr(1, 3), y, Z[1] + rr(1, 3), Object.assign({ zoo: Z }, o || {}));
        if (m) {
          m.zoo = Z;
          m.zooKey = key;
        }
      };
      put('lion', 0);
      put('lion', 0, { male: false });
      put('giraffe', 1);
      put('zebra', 1);
      put('croc', 2);
      put(Math.random() < 0.5 ? 'jaguar' : 'snake', 3);
    }
}
