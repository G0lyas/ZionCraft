'use strict';
/* ===== NLNet: modo online com SALA + SENHA (Jogos do Luizão)
   - quem cria a sala é o anfitrião; os amigos entram digitando o MESMO nome de sala e a MESMA senha
   - a senha entra no código da sala: senha errada = sala não encontrada
   - conexão direta entre os celulares (WebRTC/PeerJS) com servidores de apoio (TURN) para redes difíceis
   - precisa de internet; funciona no app (APK) e no navegador ===== */
window.NLNet =
  window.NLNet ||
  (function () {
    const N = {
      role: '',
      id: '',
      name: '',
      room: '',
      players: new Map(),
      open: false,
      _h: { msg: [], join: [], leave: [], close: [] },
      _peer: null,
      _conns: new Map(),
      _host: null,
      _bc: null,
      game: '',
      _seen: new Map(),
      _hb: 0,
    };
    const PCFG = {
      debug: 0,
      config: {
        iceCandidatePoolSize: 4,
        iceServers: [
          {
            urls: [
              'stun:stun.l.google.com:19302',
              'stun:stun1.l.google.com:19302',
              'stun:stun2.l.google.com:19302',
              'stun:stun.cloudflare.com:3478',
              'stun:global.stun.twilio.com:3478',
            ],
          },
          {
            urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'],
            username: 'peerjs',
            credential: 'peerjsp',
          },
          {
            urls: [
              'turn:openrelay.metered.ca:80',
              'turn:openrelay.metered.ca:443',
              'turn:openrelay.metered.ca:443?transport=tcp',
              'turns:openrelay.metered.ca:443?transport=tcp',
            ],
            username: 'openrelayproject',
            credential: 'openrelayproject',
          },
        ],
      },
    };
    const LOCAL = () => !!(window.NL_LOCAL || /nllocal/.test(location.search + location.hash));
    const hash = (s) => {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return h.toString(36);
    };
    const clean = (s) =>
      String(s || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 20) || 'sala';
    const emit = (k, ...a) =>
      N._h[k].forEach((f) => {
        try {
          f(...a);
        } catch (e) {
          console.warn('NLNet', k, e);
        }
      });
    N.on = (k, f) => {
      N._h[k].push(f);
      return N;
    };
    N.off = (k) => {
      N._h[k] = [];
    };
    function loadPeer() {
      const U = [
        'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',
        'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js',
      ];
      return new Promise((ok, no) => {
        let i = 0;
        const nx = () => {
          if (window.Peer) return ok();
          if (i >= U.length) return no(new Error('sem internet'));
          const sc = document.createElement('script');
          sc.src = U[i++];
          sc.onload = () => (window.Peer ? ok() : nx());
          sc.onerror = () => {
            sc.remove();
            nx();
          };
          document.head.appendChild(sc);
        };
        nx();
      });
    }
    function deliver(d, from) {
      if (!d) return;
      N._seen.set(from || 'host', Date.now());
      if (d.__sys === 'ping') {
        return;
      }
      if (d.__sys) {
        sysMsg(d, from);
        return;
      }
      emit('msg', d, from);
    }
    function sysMsg(d, from) {
      if (d.__sys === 'hello' && N.role === 'host') {
        N.players.set(from, d.name || 'Amigo');
        sendTo(from, { __sys: 'welcome', you: from, list: [...N.players] });
        broadcast({ __sys: 'joined', id: from, name: d.name }, from);
        emit('join', from, d.name || 'Amigo');
        badge();
      } else if (d.__sys === 'welcome') {
        N.id = d.you;
        N.players = new Map(d.list);
        N.open = true;
        badge();
        if (N._wok) {
          N._wok();
          N._wok = null;
        }
      } else if (d.__sys === 'joined') {
        N.players.set(d.id, d.name);
        emit('join', d.id, d.name);
        badge();
      } else if (d.__sys === 'left') {
        N.players.delete(d.id);
        emit('leave', d.id);
        badge();
      } else if (d.__sys === 'bye') {
        emit('close', 'A sala foi fechada pelo anfitrião');
        N.close(true);
      }
    }
    function sendTo(id, o) {
      o = Object.assign({}, o);
      if (N._bc) {
        N._bc.postMessage({ to: id, from: N.id, d: o });
        return;
      }
      const c = N._conns.get(id);
      if (c && c.open)
        try {
          c.send(o);
        } catch (e) {}
    }
    function broadcast(o, except) {
      if (N._bc) {
        N._bc.postMessage({ to: '*', ex: except, from: N.id, d: o });
        return;
      }
      N._conns.forEach((c, id) => {
        if (id !== except && c.open)
          try {
            c.send(o);
          } catch (e) {}
      });
    }
    N.send = (o) => {
      if (!N.open) return;
      if (N.role === 'host') broadcast(Object.assign({ _f: 'host' }, o));
      else if (N._bc) N._bc.postMessage({ to: 'host', from: N.id, d: o });
      else if (N._host && N._host.open)
        try {
          N._host.send(o);
        } catch (e) {}
    };
    N.sendTo = (id, o) => {
      if (N.role === 'host') sendTo(id, Object.assign({ _f: 'host' }, o));
      else N.send(Object.assign({ _to: id }, o));
    };
    /* ---------- anfitrião ---------- */
    N.host = async (game, room, pw, name) => {
      N.close(true);
      N.game = game;
      N.room = room;
      N.name = name || 'Anfitrião';
      const pid = 'nlz-' + game + '-' + clean(room) + '-' + hash(clean(room) + '|' + pw);
      N.players = new Map([['host', N.name]]);
      N.id = 'host';
      N.role = 'host';
      if (LOCAL()) {
        const bc = (N._bc = new BroadcastChannel(pid));
        bc.onmessage = (e) => {
          const m = e.data;
          if (m.to !== 'host' && m.to !== '*') return;
          if (m.d && m.d._to && m.d._to !== 'host') {
            sendTo(m.d._to, Object.assign({ _f: m.from }, m.d));
            return;
          }
          const d = Object.assign({ _f: m.from }, m.d);
          if (!d.__sys) broadcast(d, m.from);
          deliver(d, m.from);
        };
        bc.postMessage({ to: 'probe', from: 'x' });
        N.open = true;
        badge();
        return;
      }
      await loadPeer();
      const tryOpen = (att) =>
        new Promise((ok, no) => {
          const p = (N._peer = new Peer(pid, PCFG));
          let opened = 0;
          p.on('open', () => {
            opened = 1;
            N.open = true;
            badge();
            hbStart();
            ok();
          });
          p.on('error', (e) => {
            if (opened) return;
            try {
              p.destroy();
            } catch (x) {}
            if (e.type === 'unavailable-id' && att < 1) {
              N._try && N._try('Verificando se a sala está livre...');
              N._join2(game, room, pw, name, 1)
                .then(() =>
                  no(
                    new Error(
                      'Já existe uma sala aberta com esse nome e senha. Toque em "Entrar" para jogar nela.',
                    ),
                  ),
                )
                .catch(() => setTimeout(() => tryOpen(att + 1).then(ok, no), 2500));
            } else if (e.type === 'unavailable-id' && att < 5) {
              N._try && N._try('Liberando a sala antiga... (tentativa ' + (att + 1) + ')');
              setTimeout(() => tryOpen(att + 1).then(ok, no), 2500);
            } else if (e.type === 'unavailable-id')
              no(new Error('Já existe uma sala com esse nome e senha. Escolha "Entrar".'));
            else if (att < 3 && /network|server-error|socket-error|socket-closed/.test(e.type)) {
              N._try && N._try('Sem resposta do servidor, tentando de novo...');
              setTimeout(() => tryOpen(att + 1).then(ok, no), 2000);
            } else no(new Error('Sem conexão (' + e.type + ')'));
          });
          p.on('disconnected', () => {
            try {
              p.reconnect();
            } catch (e) {}
          });
          p.on('connection', (c) => {
            c.on('open', () => {
              N._conns.set(c.peer, c);
            });
            c.on('data', (d) => {
              if (!d) return;
              if (d._to && d._to !== 'host') {
                sendTo(d._to, Object.assign({ _f: c.peer }, d));
                return;
              }
              const dd = Object.assign({ _f: c.peer }, d);
              if (!dd.__sys) broadcast(dd, c.peer);
              deliver(dd, c.peer);
            });
            c.on('error', () => {});
            c.on('close', () => dropGuest(c.peer));
          });
        });
      return tryOpen(0);
    };
    function dropGuest(id) {
      N._conns.delete(id);
      N._seen.delete(id);
      if (N.players.has(id)) {
        N.players.delete(id);
        broadcast({ __sys: 'left', id });
        emit('leave', id);
        badge();
      }
    }
    /* batimento: descobre quem caiu (celular bloqueado, sem sinal) e avisa */
    function hbStart() {
      clearInterval(N._hb);
      N._hb = setInterval(() => {
        if (!N.open) return;
        const now = Date.now();
        if (N.role === 'host') {
          broadcast({ __sys: 'ping' });
          N._conns.forEach((c, id) => {
            const s = N._seen.get(id);
            if (s && now - s > 20000) {
              try {
                c.close();
              } catch (e) {}
              dropGuest(id);
            }
          });
        } else {
          N.send({ __sys: 'ping' });
          const s = N._seen.get('host');
          if (s && now - s > 20000) {
            emit('close', 'O anfitrião parou de responder');
            N.close(true);
          }
        }
      }, 3000);
    }
    /* ---------- convidado ---------- */
    N.join = async (game, room, pw, name) => {
      N.close(true);
      N.game = game;
      N.room = room;
      N.name = name || 'Amigo';
      N.role = 'guest';
      const pid = 'nlz-' + game + '-' + clean(room) + '-' + hash(clean(room) + '|' + pw);
      if (LOCAL()) {
        N.id = 'g' + Math.random().toString(36).slice(2, 8);
        const bc = (N._bc = new BroadcastChannel(pid));
        return new Promise((ok, no) => {
          N._wok = ok;
          bc.onmessage = (e) => {
            const m = e.data;
            if (m.to !== N.id && m.to !== '*') return;
            if (m.ex === N.id) return;
            deliver(m.d, (m.d && m.d._f) || m.from);
          };
          bc.postMessage({ to: 'host', from: N.id, d: { __sys: 'hello', name: N.name } });
          setTimeout(() => {
            if (N._wok) {
              N._wok = null;
              no(new Error('Sala não encontrada. Confira o nome e a senha.'));
            }
          }, 4000);
        });
      }
      return N._join2(game, room, pw, name, 0);
    };
    N._join2 = async (game, room, pw, name, probe) => {
      const pid = 'nlz-' + game + '-' + clean(room) + '-' + hash(clean(room) + '|' + pw);
      await loadPeer();
      const attempt = (att) =>
        new Promise((ok, no) => {
          const p = new Peer(PCFG);
          if (!probe) N._peer = p;
          let done = 0;
          const fail = (m, retry) => {
            if (done) return;
            done = 1;
            clearTimeout(to);
            try {
              p.destroy();
            } catch (x) {}
            if (retry && att < (probe ? 0 : 3)) {
              N._try && N._try('Tentando conectar de novo... (' + (att + 2) + '/4)');
              setTimeout(() => attempt(att + 1).then(ok, no), 1500 + att * 1000);
            } else no(new Error(m));
          };
          const to = setTimeout(
            () =>
              fail(
                'Sala não encontrada. Confira o nome e a senha (e se o anfitrião está com a sala aberta).',
                true,
              ),
            probe ? 6000 : 14000,
          );
          p.on('error', (e) => {
            if (e.type === 'peer-unavailable')
              fail('Sala não encontrada. Confira o nome e a senha.', att < 1);
            else fail('Sem conexão (' + e.type + ')', true);
          });
          p.on('open', () => {
            const c = p.connect(pid, { reliable: true, serialization: 'json' });
            if (probe) {
              c.on('open', () => {
                done = 1;
                clearTimeout(to);
                try {
                  p.destroy();
                } catch (x) {}
                ok();
              });
              return;
            }
            N._host = c;
            c.on('error', () => {});
            c.on('open', () => {
              N._wok = () => {
                clearTimeout(to);
                done = 1;
                N._seen.set('host', Date.now());
                hbStart();
                ok();
              };
              c.send({ __sys: 'hello', name: N.name });
            });
            c.on('data', (d) => deliver(d, (d && d._f) || 'host'));
            c.on('close', () => {
              if (N.open) {
                emit('close', 'Conexão com a sala perdida');
                N.close(true);
              }
            });
          });
        });
      return attempt(0);
    };
    N.close = (quiet) => {
      clearInterval(N._hb);
      N._seen.clear();
      try {
        if (N.role === 'host' && N.open) broadcast({ __sys: 'bye' });
      } catch (e) {}
      try {
        N._bc && N._bc.close();
      } catch (e) {}
      try {
        N._peer && N._peer.destroy();
      } catch (e) {}
      N._bc = null;
      N._peer = null;
      N._host = null;
      N._conns.clear();
      N.open = false;
      N.role = '';
      N.players = new Map();
      badge();
    };
    addEventListener('pagehide', () => {
      try {
        N.close(true);
      } catch (e) {}
    });
    /* ---------- selo "online" no canto ---------- */
    let bd = null;
    function badge() {
      if (!bd) {
        bd = document.createElement('div');
        bd.style.cssText =
          (N.badgeCss || '') +
          ';position:fixed;left:50%;' +
          (N.badgeCss ? '' : 'top:4px;') +
          'transform:translateX(-50%);z-index:9998;font:bold 12px Arial,sans-serif;color:#fff;background:rgba(0,90,40,.8);padding:3px 10px;border-radius:12px;pointer-events:none;display:none';
        (document.body || document.documentElement).appendChild(bd);
      }
      if (!N.open) {
        bd.style.display = 'none';
        return;
      }
      bd.style.display = 'block';
      bd.textContent =
        '🌐 Sala "' + N.room + '" · ' + N.players.size + ' jogador' + (N.players.size > 1 ? 'es' : '');
    }
    /* ---------- janela de criar / entrar ---------- */
    N.ui = (game, opt) =>
      new Promise((res) => {
        opt = opt || {};
        const ov = document.createElement('div');
        ov.style.cssText =
          'position:fixed;inset:0;z-index:9999;background:rgba(6,10,20,.92);display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;color:#fff';
        let last = {};
        try {
          last = JSON.parse(localStorage.getItem('nlnet_last') || '{}');
        } catch (e) {}
        ov.innerHTML = `<div style="width:min(420px,92vw);background:#141c2e;border:2px solid #3a5a9a;border-radius:16px;padding:18px;box-shadow:0 10px 40px #000;max-height:92vh;overflow:auto">
  <div style="font:900 22px Arial;text-align:center;margin-bottom:4px">🌐 ${opt.title || 'Jogar online'}</div><div style="font-size:13px;opacity:.75;text-align:center;margin-bottom:12px">${opt.sub || 'Crie uma sala com senha e mande o nome e a senha para os amigos.'}</div>
  <label style="display:block;font-size:13px;margin:6px 0 2px">Seu nome</label><input id="nlN" maxlength="14" style="width:100%;box-sizing:border-box;padding:10px;border-radius:9px;border:0;font-size:17px" value="${(last.n || '').replace(/"/g, '')}">
  <label style="display:block;font-size:13px;margin:8px 0 2px">Nome da sala</label><input id="nlR" maxlength="20" style="width:100%;box-sizing:border-box;padding:10px;border-radius:9px;border:0;font-size:17px" value="${(last.r || '').replace(/"/g, '')}" placeholder="ex.: luizao">
  <label style="display:block;font-size:13px;margin:8px 0 2px">Senha</label><input id="nlP" maxlength="20" style="width:100%;box-sizing:border-box;padding:10px;border-radius:9px;border:0;font-size:17px" placeholder="ex.: 1234">
  <div id="nlM" style="min-height:20px;margin:10px 0;font-size:14px;color:#ffd66a;text-align:center"></div>
  <div style="display:flex;gap:8px"><button id="nlC" style="flex:1;padding:12px;border:0;border-radius:10px;background:#2ecc71;color:#fff;font:bold 16px Arial">➕ Criar sala</button><button id="nlE" style="flex:1;padding:12px;border:0;border-radius:10px;background:#3a7bd5;color:#fff;font:bold 16px Arial">🚪 Entrar</button></div>
  <button id="nlX" style="width:100%;margin-top:8px;padding:10px;border:0;border-radius:10px;background:#444;color:#fff;font:bold 15px Arial">Voltar</button></div>`;
        document.body.appendChild(ov);
        const $ = (i) => ov.querySelector('#' + i),
          msg = (t) => ($('nlM').textContent = t),
          busy = (b) => {
            ['nlC', 'nlE'].forEach((i) => {
              $(i).disabled = b;
              $(i).style.opacity = b ? 0.5 : 1;
            });
          };
        N._try = (t) => {
          try {
            msg(t);
          } catch (e) {}
        };
        ov.addEventListener('pointerdown', (e) => e.stopPropagation());
        ov.addEventListener('keydown', (e) => e.stopPropagation());
        const go = async (role) => {
          const n = $('nlN').value.trim() || 'Jogador',
            r = $('nlR').value.trim(),
            p = $('nlP').value.trim();
          if (!r) {
            msg('Digite o nome da sala');
            return;
          }
          if (!p) {
            msg('Digite uma senha');
            return;
          }
          try {
            localStorage.setItem('nlnet_last', JSON.stringify({ n, r }));
          } catch (e) {}
          busy(true);
          msg(role === 'host' ? 'Criando a sala...' : 'Procurando a sala...');
          try {
            if (role === 'host') await N.host(game, r, p, n);
            else await N.join(game, r, p, n);
            ov.remove();
            res({ role, name: n, room: r });
          } catch (e) {
            busy(false);
            msg(e.message || String(e));
          }
        };
        $('nlC').onclick = () => go('host');
        $('nlE').onclick = () => go('guest');
        $('nlX').onclick = () => {
          ov.remove();
          res(null);
        };
      });
    return N;
  })();
