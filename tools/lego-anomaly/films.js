// Anomalies of Backrooms: Escape Denied, each built from bricks
import * as THREE from 'three';
import { COL, BRICK, PLATE } from './bricks.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const B = (w, d, c, x, y, z, o = {}) => ({ k: 'b', w, d, c, x, y, z, ...o });
const P = (w, d, c, x, y, z, o = {}) => ({ k: 'p', w, d, c, x, y, z, ...o });
const Rd = (r, h, c, x, y, z, o = {}) => ({ k: 'r', r, h, c, x, y, z, ...o });
const PARTY = [COL.red, COL.blue, COL.green, COL.azure, COL.orange, '#a5499b', COL.lime, COL.red, COL.blue];
const BEATS = (T, BEAT, t) => Math.max(0, Math.floor((t - T.drop) / BEAT + 1e-6));

function chair(c) {   // back at -z, faces +z; seat height 2.4
  const p = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(B(1, 1, COL.dgray, x, 0, z), B(1, 1, COL.dgray, x, BRICK, z));
  p.push(P(3, 3, c, 0, 2.4, 0), B(3, 1, c, 0, 2.8, -1), B(3, 1, c, 0, 4.0, -1), P(3, 1, c, 0, 5.2, -1));
  return p;
}

export const FILMS = {
  // ——————————————————— 1. Forgotten Birthday
  birthday: {
    hook: 'RULE #2: never take the last chair', hookRed: true,
    title: 'THE FORGOTTEN BIRTHDAY', sub: 'ANOMALY',
    center: V(0, 0, -16),
    lines: [[.5, 2.3, 'Someone left a party here…'], [2.4, 3.65, '…and it builds itself'], [3.7, 4.3, 'The candles lit up'], [4.35, 5.2, 'Every chair takes a seat…'], [5.2, 5.95, '…one is saved for YOU'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Happy birthday.']],
    objects() {
      const o = [];
      const t = [];   // table + cake
      for (const [x, z] of [[-5, -2], [5, -2], [-5, 2], [5, 2]]) for (let i = 0; i < 3; i++) t.push(B(1, 1, COL.tan, x, i * BRICK, z));
      t.push(P(12, 6, COL.white, 0, 3.6, 0), P(12, 1, COL.red, 0, 4.0, -2.5, { tile: true }), P(12, 1, COL.red, 0, 4.0, 2.5, { tile: true }));
      t.push(Rd(1.5, BRICK, '#fbe3ef', 0, 4.0, 0), Rd(1.5, PLATE, '#e0569b', 0, 5.2, 0), Rd(1, BRICK, '#fbe3ef', 0, 5.6, 0));
      for (const [x, z] of [[-.5, 0], [.5, -.3], [0, .5]]) t.push(Rd(.25, BRICK, COL.white, x, 6.8, z, { sx: 1 }), Rd(.25, .6, '#ffb030', x, 8.0, z, { trans: false, glow: '#ff9a20', gi: 6, flick: true }));
      for (const [x, z, c] of [[-4, -1, COL.yellow], [4, 1, COL.blue], [-3, 1.5, COL.green]]) t.push(Rd(.5, PLATE, c, x, 4.0, z));
      o.push({ parts: t, home: [0, -16, 0], stagger: 0 });
      const seats = [[-4, -21.5, 0], [0, -21.5, 0], [4, -21.5, 0], [-4, -10.5, Math.PI], [0, -10.5, Math.PI], [4, -10.5, Math.PI], [-8.5, -16, Math.PI / 2], [8.5, -16, -Math.PI / 2]];
      seats.forEach((s, i) => {
        const side = i % 2 ? 1 : -1, home = [side * 16, -30 + i * 3.4, side > 0 ? -Math.PI / 2 : Math.PI / 2];
        o.push({ parts: chair(PARTY[i]), home, move(t, { T, BEAT, seg, eo, lerp }) {
          const t0 = T.drop + i * BEAT * .42, u = eo(seg(t, t0, t0 + .33));
          let ry = lerp(home[2], s[2], u); if (t > T.fin) ry = lerp(s[2], 0, seg(t, T.fin + .1 * i, T.fin + .1 * i + .25));
          return { x: lerp(home[0], s[0], u), z: lerp(home[1], s[1], u), y: Math.sin(u * Math.PI) * .8, ry };
        } });
      });
      o.push({ parts: chair(COL.yellow), home: [0, -26, 0], move(t, { T, R, seg, eo, lerp }) {   // the last chair
        const u = eo(seg(t, 5.15, 5.6)); let z = lerp(-26, -4, u), y = Math.sin(u * Math.PI) * 1.5;
        if (t > T.run) { const d = (t - T.run) * 10.2; z = -4 + d; y = Math.abs(Math.sin(d * .5)) * 1.2; }
        return { x: 0, z, y, ry: 0 };
      } });
      return o;
    },
    events: (T, BEAT) => [...[...Array(8)].map((_, i) => ['thump', T.drop + i * BEAT * .42 + .33, { v: .7 }]), ['swoosh', 5.15], ['thump', 5.6, { v: 1 }], ['ding', 3.7]],
  },

  // ——————————————————— 2. Last Lesson
  lesson: {
    hook: 'RULE #3: never blink in the last classroom', hookRed: true,
    title: 'THE LAST LESSON', sub: 'ANOMALY', center: V(0, 0, -20),
    lines: [[.5, 2.3, 'An empty classroom in the Backrooms'], [2.4, 3.65, '…the desks build themselves'], [3.7, 4.3, 'I blinked.'], [4.35, 5.95, 'They turned around…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, "Don't. Blink."]],
    objects() {
      const o = [];
      o.push({ parts: [{ k: 'panel', w: 22, h: 8, c: '#264d3a', text: "DON'T BLINK", x: 0, y: 7, z: 0 }, B(1, 1, COL.tan, -9, 0, 0, { h: BRICK }), B(1, 1, COL.tan, 9, 0, 0), ...[1, 2, 3, 4, 5].flatMap(i => [B(1, 1, COL.tan, -9, i * BRICK, 0), B(1, 1, COL.tan, 9, i * BRICK, 0)])], home: [0, -38, 0], prebuiltX: 1 });
      const tdesk = [B(6, 3, '#8a5a2b', 0, 0, 0), B(6, 3, '#8a5a2b', 0, BRICK, 0), P(7, 4, '#a8743f', 0, 2.4, 0), Rd(.5, BRICK, COL.red, 2, 2.8, 0, { glow: '#ff2010', gi: 1.5 })];
      o.push({ parts: tdesk, home: [0, -32, 0] });
      let n = 0;
      for (const z of [-25, -19, -13, -7]) for (const x of [-10, 0, 10]) {
        const k = n++;
        const p = [B(1, 1, COL.lgray, -1.5, 0, 0), B(1, 1, COL.lgray, 1.5, 0, 0), B(1, 1, COL.lgray, -1.5, BRICK, 0), B(1, 1, COL.lgray, 1.5, BRICK, 0), P(4, 3, '#c79a5c', 0, 2.4, 0),
          B(1, 1, COL.dgray, -1, 0, 3), B(1, 1, COL.dgray, 1, 0, 3), P(3, 2, COL.blue, 0, 1.2, 3), B(3, 1, COL.blue, 0, 1.6, 4.5), P(3, 1, COL.blue, 0, 2.8, 4.5)];
        o.push({ parts: p, home: [x, z, 0], stagger: .05, move(t, { T, BEAT, seg, lerp, eo }) {
          const turn = seg(t, T.drop, T.drop + .1); let ry = lerp(0, Math.PI, turn), zz = z;
          const b = Math.max(0, Math.floor((t - T.drop) / BEAT)); const ph = seg((t - T.drop) % BEAT, 0, .12);
          if (t > T.drop + BEAT) zz = z + (b - 1 + eo(ph)) * 2.6;
          if (t > T.run) zz += (t - T.run) * 6.5;
          return { x, z: zz, ry, y: 0 };
        } });
      }
      return o;
    },
    events: (T, BEAT) => [['ding', 3.7], ...[...Array(10)].map((_, i) => ['scrape', T.drop + (i + 1) * BEAT, { v: .8 }])],
  },

  // ——————————————————— 3. Chess Hall part 2
  chess: {
    hook: 'The Chess Hall, part 2: they move when YOU move', hookRed: false,
    title: 'THE CHESS HALL', sub: 'PART 2', center: V(0, 0, -12),
    lines: [[.5, 2.3, 'A chessboard in the Backrooms…'], [2.4, 3.65, '…the pieces build themselves'], [3.7, 4.3, 'They opened their eyes'], [4.35, 5.95, 'I am the last piece.'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Checkmate.']],
    objects() {
      const o = [], sq = [];
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) sq.push(P(4, 4, (i + j) % 2 ? '#1e2328' : '#efece4', -14 + i * 4, 0, -26 + j * 4, { tile: true }));
      o.push({ parts: sq, home: [0, 0, 0], prebuilt: true });
      const eyes = (y, z, c = '#ff2a1a') => [P(1, 1, '#300', -.45, y, z, { tile: true, glow: c, gi: 5, sx: .45, sz: .3 }), P(1, 1, '#300', .45, y, z, { tile: true, glow: c, gi: 5, sx: .45, sz: .3 })];
      const pawn = c => [Rd(1.5, PLATE * 2, c, 0, 0, 0), Rd(1, BRICK, c, 0, .8, 0), Rd(1, BRICK, c, 0, 2, 0), Rd(1.5, PLATE, c, 0, 3.2, 0), Rd(1, BRICK, c, 0, 3.6, 0), Rd(.5, PLATE, c, 0, 4.8, 0), ...eyes(4.3, .98)];
      const king = (c, crown) => [Rd(1.5, PLATE * 2, c, 0, 0, 0), ...[0, 1, 2, 3].map(i => Rd(1, BRICK, c, 0, .8 + i * BRICK, 0)), Rd(1.5, PLATE, c, 0, 5.6, 0), Rd(1, BRICK, c, 0, 6, 0), ...eyes(6.7, .98),
        ...(crown ? [B(1, 1, COL.yellow, 0, 7.2, 0), B(3, 1, COL.yellow, 0, 8.4, 0, { h: PLATE }), B(1, 1, COL.yellow, 0, 8.8, 0)] : [{ k: 'c', r: 1, h: 1.6, c: COL.yellow, x: 0, y: 7.2, z: 0 }])];
      const rook = c => [Rd(1.5, PLATE * 2, c, 0, 0, 0), B(2, 2, c, 0, .8, 0), B(2, 2, c, 0, 2, 0), B(2, 2, c, 0, 3.2, 0), P(3, 3, c, 0, 4.4, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => B(1, 1, c, x, 4.8, z)), ...eyes(3.8, 1.02)];
      const dark = '#2a2f36';
      for (let i = 0; i < 8; i++) { const x = -14 + i * 4, delay = [3, 1, 5, 0, 2, 6, 4, 7][i];
        o.push({ parts: pawn(dark), home: [x, -14, 0], scale: 1.5, move(t, { T, BEAT, seg, eo }) {
          const b = Math.floor((t - T.drop) / BEAT - delay * .5); let z = -14, y = 0;
          if (b >= 0) { const ph = seg(((t - T.drop) / BEAT - delay * .5) % 1, 0, .4); z = -14 + (b + eo(ph)) * 4; y = Math.sin(ph * Math.PI) * 1.6; }
          return { x, z: Math.min(z, 30), y, ry: 0 };
        } });
      }
      const back = [[-14, rook], [14, rook], [-2, c => king(c, false)], [2, c => king(c, true)]];
      back.forEach(([x, fn], k) => o.push({ parts: fn(dark), home: [x, -18, 0], scale: 1.5, move(t, { T, seg, ss, lerp }) {
        const ry = k === 3 ? lerp(-.6, 0, ss(seg(t, T.on, T.on + .4))) : 0; let z = -18; if (t > T.run) z += (t - T.run) * 5;
        return { x, z, ry, y: 0 };
      } }));
      return o;
    },
    onAt: 3.7,
    events: (T, BEAT) => { const e = [['ding', 3.7]]; for (let i = 0; i < 10; i++) e.push(['hop', T.drop + i * BEAT * .5 + BEAT * .4, { v: .7 }]); return e; },
  },

  // ——————————————————— 4. Same Houses part 2
  houses: {
    hook: 'Every house here is the same… PART 2', hookRed: false,
    title: 'THE SAME HOUSES', sub: 'PART 2', center: V(0, 0, -16),
    lines: [[.5, 2.3, 'Same houses. Same doors.'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'All the lights. At once.'], [4.35, 5.95, 'Now every door is open…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, '…they follow you home']],
    objects() {
      const o = [];
      const house = () => [B(7, 6, COL.white, 0, 0, 0), B(7, 6, COL.white, 0, BRICK, 0), B(7, 6, COL.white, 0, 2 * BRICK, 0),
        B(2, 1, COL.blue, 1, 0, 3.05, { h: 2.4, pivot: 1, tile: true }), B(1, 1, '#ffd35a', -2.5, BRICK, 3.02, { glow: '#ffc840', gi: 4, tile: true, sz: .3 }), B(1, 1, '#ffd35a', 2.5, 2 * BRICK, 3.02, { glow: '#ffc840', gi: 4, tile: true, sz: .3 }),
        B(1, 1, '#1a1208', 0, 0, 2.95, { h: 2.4, tile: true, sx: 1.9, sz: .2 }),
        B(8, 7, COL.red, 0, 3.6, 0), B(6, 7, COL.red, 0, 4.8, 0), B(4, 7, COL.red, 0, 6.0, 0), B(2, 7, COL.red, 0, 7.2, 0), B(1, 1, COL.dgray, 2.5, 6.0, -1.5), B(1, 1, COL.dgray, 2.5, 7.2, -1.5)];
      let n = 0;
      for (const side of [-1, 1]) for (const z of [-32, -20, -8]) {
        const k = n++, home = [side * 11, z, side < 0 ? Math.PI / 2 : -Math.PI / 2];
        o.push({ parts: house(), home, scale: 1.35, pivot: [0, 0, 3.05], move(t, { T, BEAT, seg, eo }) {
          const piv = -1.7 * eo(seg(t, T.drop, T.drop + .2)); let x = home[0], zz = z, y = 0;
          const b = (t - T.drop) / BEAT - 1; if (b > 0) { const ph = seg(b % 1, 0, .35); zz = z + (Math.floor(b) + eo(ph)) * 3.2; y = Math.sin(ph * Math.PI) * 1.2; x = home[0] * (1 - Math.min(.35, Math.floor(b) * .05)); }
          if (t > T.run) zz += (t - T.run) * 4;
          return { x, z: zz, y, ry: home[2], piv };
        } });
      }
      return o;
    },
    cam(name, t, u, { rp, C, V, eio }) {
      if (name === 'build') return { pos: V(0, 15, C.z + 34).lerp(V(0, 13, C.z + 29), eio(u)), look: V(0, 4, C.z), fov: 52, focus: C.clone().add(V(0, 3, 0)), aper: 400 };
      if (name === 'drop') return { pos: V(0, 4, C.z + 27).lerp(V(0, 4.3, C.z + 25), u), look: V(0, 6, C.z), fov: 54, focus: C.clone().add(V(0, 4, 4)), aper: 500 };
    },
    events: (T, BEAT) => { const e = [['ding', 3.7], ['creak', T.drop, { v: 1 }]]; for (let i = 1; i < 10; i++) e.push(['thump', T.drop + (i + .35) * BEAT, { v: .8 }]); return e; },
  },

  // ——————————————————— 5. Endless generation
  generate: {
    hook: "This world doesn't exist… until you walk into it", hookRed: false,
    title: 'THE ENDLESS LEVEL', sub: 'EVERY ROOM IS GENERATED AS YOU WALK',
    walls: false, floor: false, fog: '#17120a', fogNear: 45, fogFar: 120, noRun: true, lampsZ: [], center: V(0, 0, -10),
    lines: [[.5, 2.3, 'Nothing is here… yet'], [2.4, 4.3, '…it builds itself as I run'], [4.35, 5.95, 'Every room. Every time.'], [5.95, 7.3, '…so where does it end?'], [7.3, 8.6, "It doesn't."]],
    runner(t, { walkPose, seg, lerp }) {
      const stop = 7.3, d = 7 * Math.min(t, stop) - 1.2 * Math.max(0, Math.min(t, stop) - 6.6) ** 2;
      const P = { x: 0, z: 30 - d, ry: Math.PI };
      if (t < stop) Object.assign(P, walkPose(d / 3 * Math.PI * 2, .85), { lean: .2 }); else { P.armL = P.armR = [-.2, .5]; P.look = Math.sin((t - stop) * 3) * .4; P.nod = -.1; }
      return P;
    },
    objects() {
      const o = [];
      for (let k = 0; k < 9; k++) {
        const z = 24 - 12 * k, p = [P(24, 12, '#b8a265', 0, -PLATE, 0)];
        for (const side of [-1, 1]) for (let r = 0; r < 5; r++) for (const dz of [-3, 3]) p.push(B(1, 6, ['#f2cd37', '#e9c22c', '#f5d65c'][(r + k + (dz > 0)) % 3], side * 12.5, r * 2.4, dz + (r % 2 ? 0 : 0), { h: 2.4 }));
        p.push(B(26, 2, '#e2bb2a', 0, 12, 0, { h: PLATE * 2 }), P(6, 2, '#fffbe8', 0, 11.6, 0, { tile: true, glow: '#fff3c8', gi: 2.5, on: 0 }));
        const tb = Math.max(0, (30 - z - 15) / 7);
        o.push({ parts: p, home: [0, z, 0], prebuilt: k === 0, b0: tb - .95, b1: tb });
      }
      return o;
    },
    shadowSpan: 60,
    cam(name, t, u, { R, rp, V, lerp, eio, seg }) {
      switch (name) {
        case 'intro': return { pos: V(2.5, 5.5, rp.z + 16), look: V(0, 5.5, rp.z - 22), fov: 52, focus: rp.clone().add(V(0, 5, 0)), aper: 500 };
        case 'build': return { pos: V(8, 8, rp.z + 7).lerp(V(7, 9, rp.z + 9), u), look: V(0, 4, rp.z - 20), fov: 54, focus: rp.clone().add(V(0, 4, -8)), aper: 400 };
        case 'drop': return { pos: V(0, lerp(14, 48, eio(seg(t, 4.3, 6.3))), rp.z + lerp(13, 16, u)), look: V(0, 0, rp.z - lerp(18, 26, u)), fov: 52, focus: rp.clone().add(V(0, 0, -14)), aper: 200 };
        case 'fin': return { pos: V(2.5, 4.5, rp.z - 14), look: V(0, 6, rp.z + 2), fov: 60, focus: rp.clone().add(V(0, 5.5, 0)), aper: 500 };
        default: return { pos: V(0, lerp(40, 55, u), rp.z + 12), look: V(0, 0, rp.z - 28), fov: 52, focus: rp.clone().add(V(0, 0, -18)), aper: 150 };
      }
    },
    shots: [[0, 2.3, 'intro'], [2.3, 4.3, 'build'], [4.3, 7.3, 'drop'], [7.3, 8.6, 'fin'], [8.6, 99, 'card']],
    events: () => [['swoosh', 4.3]],
  },

  // ——————————————————— 6. Vending machines
  vending: {
    hook: 'RULE #4: never buy from the last machine', hookRed: true,
    title: 'THE LAST VENDING MACHINE', sub: 'ANOMALY', center: V(0, 0, -16),
    lines: [[.5, 2.3, 'A row of vending machines…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'I pressed a button'], [4.35, 5.95, 'They all stepped closer'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Out of order.']],
    objects() {
      const o = [], cols = [COL.red, COL.blue, '#2a2f36', COL.green, COL.orange];
      const machine = c => { const p = [];
        for (let i = 0; i < 6; i++) p.push(B(4, 3, c, 0, i * BRICK, 0));
        p.push(B(1, 1, '#cfe9ff', -.6, 1.2, 1.55, { tile: true, sx: 2.6, sz: .2, h: 4.6, glow: '#dff2ff', gi: 2.2, on: 0 }), B(1, 1, '#111', 1.5, 2.4, 1.55, { tile: true, sx: .6, sz: .2 }),
          P(4, 3, '#222', 0, 6 * BRICK, 0), P(1, 1, '#300', -.6, 6.2, 1.55, { tile: true, glow: '#ff2a1a', gi: 5, sx: .5, sz: .2 }), P(1, 1, '#300', .6, 6.2, 1.55, { tile: true, glow: '#ff2a1a', gi: 5, sx: .5, sz: .2 }));
        return p; };
      [-12, -6, 0, 6, 12].forEach((x, i) => o.push({ parts: machine(cols[i]), home: [x, -24, 0], scale: 1.2, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        const b = (t - T.drop) / BEAT - i * .25; let z = -24, y = 0;
        if (b > 0) { const ph = seg(b % 1, 0, .3); z = -24 + (Math.floor(b) + eo(ph)) * 2.4; y = Math.sin(ph * Math.PI) * .9; }
        if (t > T.run) z += (t - T.run) * 5;
        return { x, z, y, ry: 0 };
      } }));
      return o;
    },
    events: (T, BEAT) => { const e = [['ding', 3.7]]; for (let i = 0; i < 12; i++) e.push(['thump', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
  },

  // ——————————————————— 7. Watching TVs
  tvs: {
    hook: 'If every TV turns on at once… run', hookRed: true,
    title: 'THE WATCHING TVS', sub: 'ANOMALY', center: V(0, 0, -18),
    lines: [[.5, 2.3, 'A wall of old TVs…'], [2.4, 3.65, '…it builds itself'], [3.7, 4.3, 'They all turned on.'], [4.35, 5.95, 'Every screen is watching me'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Stay tuned.']],
    objects() {
      const o = [];
      const tv = (k) => [B(4, 3, k % 2 ? '#6b4a2b' : '#3a3d42', 0, 0, 0), B(4, 3, k % 2 ? '#6b4a2b' : '#3a3d42', 0, BRICK, 0), B(4, 3, k % 2 ? '#6b4a2b' : '#3a3d42', 0, 2 * BRICK, 0),
        B(1, 1, '#0b1a12', 0, .4, 1.55, { tile: true, sx: 3, sz: .2, h: 2.8, glow: '#7dffb0', gi: 1.6, on: 3.7 }),
        P(1, 1, '#300', -.7, 2.0, 1.62, { tile: true, glow: '#ff2a1a', gi: 6, sx: .5, sz: .2, on: 3.7 }), P(1, 1, '#300', .7, 2.0, 1.62, { tile: true, glow: '#ff2a1a', gi: 6, sx: .5, sz: .2, on: 3.7 })];
      let k = 0;
      for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) { const i = k++, x = c * 5, y0 = r * 4.2;
        o.push({ parts: tv(i), home: [x, -26, 0], stagger: .04, move(t, { T, BEAT, seg, eo }) {
          let z = -26, y = y0; const b = (t - T.drop) / BEAT - ((i * 7) % 5) * .2;
          if (b > 1) { const ph = seg(b % 1, 0, .3); z = -26 + (Math.floor(b) - 1 + eo(ph)) * 1.8; y = y0 + Math.sin(ph * Math.PI) * .6; }
          if (t > T.run) { z += (t - T.run) * 6; y = Math.max(0, y - (t - T.run) * 4); }
          return { x, z, y, ry: 0 };
        } }); }
      return o;
    },
    events: (T, BEAT) => { const e = [['ding', 3.7]]; for (let i = 0; i < 10; i++) e.push(['hop', T.drop + (i + 1.4) * BEAT, { v: .6 }]); return e; },
  },

  // ——————————————————— 8. Waiting bears
  bears: {
    hook: 'RULE #5: never look the bears in the eyes', hookRed: true,
    title: 'THE WAITING BEARS', sub: 'ANOMALY', center: V(0, 0, -16),
    lines: [[.5, 2.3, 'A playroom in the Backrooms'], [2.4, 3.65, '…the bears build themselves'], [3.7, 4.3, 'They looked at me.'], [4.35, 5.95, 'They want to play…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Hide and seek.']],
    objects() {
      const o = [], fur = ['#a0663a', '#c58c4f', '#8a5530', '#d9a066'];
      const bear = c => [B(2, 2, c, 0, 0, 0), B(2, 2, c, 0, BRICK, 0), Rd(.5, BRICK, c, -1.5, .6, 0), Rd(.5, BRICK, c, 1.5, .6, 0), Rd(.5, PLATE * 2, c, -.6, 0, 1.3), Rd(.5, PLATE * 2, c, .6, 0, 1.3),
        B(2, 2, c, 0, 2 * BRICK, 0), B(2, 2, c, 0, 3 * BRICK, 0, { h: PLATE * 2 }), Rd(.5, PLATE * 2, c, -1, 3 * BRICK + .8, 0), Rd(.5, PLATE * 2, c, 1, 3 * BRICK + .8, 0),
        P(1, 1, '#f0d9b5', 0, 2.6, 1.02, { tile: true, sx: .9, sz: .2 }),
        P(1, 1, '#200', -.5, 3.1, 1.02, { tile: true, glow: '#ff2a1a', gi: 5, sx: .35, sz: .2, on: 3.7 }), P(1, 1, '#200', .5, 3.1, 1.02, { tile: true, glow: '#ff2a1a', gi: 5, sx: .35, sz: .2, on: 3.7 })];
      let k = 0;
      for (const z of [-26, -20, -14]) for (const x of [-9, -3, 3, 9]) { const i = k++, d = (i * 5) % 7;
        o.push({ parts: bear(fur[i % 4]), home: [x, z, 0], scale: 1.4, stagger: .05, move(t, { T, BEAT, seg, eo, lerp }) {
          const ry = t < T.on ? (i % 2 ? .9 : -.9) : lerp(i % 2 ? .9 : -.9, 0, seg(t, T.on, T.on + .08));
          let zz = z, y = 0; const b = (t - T.drop) / BEAT - d * .3;
          if (b > 0) { const ph = seg(b % 1, 0, .35); zz = z + (Math.floor(b) + eo(ph)) * 2.2; y = Math.sin(ph * Math.PI) * 1.4; }
          if (t > T.run) zz += (t - T.run) * 6;
          return { x, z: zz, y, ry };
        } }); }
      return o;
    },
    events: (T, BEAT) => { const e = [['ding', 3.7]]; for (let i = 0; i < 12; i++) e.push(['hop', T.drop + (i + .35) * BEAT, { v: .6 }]); return e; },
  },

  // ——————————————————— 9. Lockers
  lockers: {
    hook: 'Locker 13 was never opened… until now', hookRed: false,
    title: 'THE LOCKER HALL', sub: 'ANOMALY', center: V(0, 0, -16),
    lines: [[.5, 2.3, 'An empty school hallway'], [2.4, 3.65, '…the lockers build themselves'], [3.7, 4.3, 'Locker 13 opened.'], [4.35, 5.95, 'Then all of them did'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Class dismissed.']],
    objects() {
      const o = [];
      const locker = (c) => [...[0, 1, 2, 3, 4, 5].map(i => B(2, 2, c, 0, i * BRICK, 0)), B(1, 1, c, .5, 0, 1.05, { h: 6 * BRICK, sx: 1.9, sz: .12, pivot: 1, tile: true }),
        B(1, 1, '#090909', 0, 0, .98, { h: 6 * BRICK, sx: 1.8, sz: .1, tile: true }), P(1, 1, '#200', -.35, 5.3, .9, { tile: true, glow: '#ff2a1a', gi: 6, sx: .3, sz: .2, on: 3.7 }), P(1, 1, '#200', .35, 5.3, .9, { tile: true, glow: '#ff2a1a', gi: 6, sx: .3, sz: .2, on: 3.7 })];
      let n = 0;
      for (const side of [-1, 1]) for (let j = 0; j < 7; j++) { const i = n++, z = -34 + j * 4, home = [side * 9, z, side < 0 ? Math.PI / 2 : -Math.PI / 2];
        o.push({ parts: locker(side < 0 ? COL.blue : '#2a7f62'), home, scale: 1.3, stagger: .04, pivot: [.95, 0, 1.05], move(t, { T, BEAT, seg, eo }) {
          const first = i === 3; const t0 = first ? T.on : T.drop + ((i * 3) % 7) * BEAT * .25;
          const piv = -1.9 * eo(seg(t, t0, t0 + .15)); let x = home[0];
          const b = (t - T.drop) / BEAT - 1; if (b > 0) x = home[0] * (1 - Math.min(.4, (Math.floor(b) + eo(seg(b % 1, 0, .3))) * .06));
          let zz = z; if (t > T.run) zz += (t - T.run) * 4;
          return { x, z: zz, y: 0, ry: home[2], piv };
        } }); }
      return o;
    },
    events: (T, BEAT) => { const e = [['creak', 3.7]]; for (let i = 0; i < 12; i++) e.push(['click', T.drop + i * BEAT * .25 * 1.75, { v: .9 }]); for (let i = 1; i < 9; i++) e.push(['thump', T.drop + (i + .3) * BEAT, { v: .6 }]); return e; },
  },
};

// ——————————————————— 10–14 (13.12)
const EYES = (y, z, dx = .45, on = 3.7, s = .4) => [P(1, 1, '#200', -dx, y, z, { tile: true, glow: '#ff2a1a', gi: 6, sx: s, sz: .2, on }), P(1, 1, '#200', dx, y, z, { tile: true, glow: '#ff2a1a', gi: 6, sx: s, sz: .2, on })];
FILMS.centipede = {
  hook: "RULE #6: don't look away from the chairs", hookRed: true,
  title: 'THE CENTIPEDE CHAIRS', sub: 'ANOMALY', center: V(0, 0, -22),
  lines: [[.5, 2.3, 'A line of chairs in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'I looked away.'], [4.35, 5.95, 'They became ONE.'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Take a seat.']],
  objects() {
    const o = [];
    for (let i = 0; i < 9; i++) { const z0 = -12 - i * 3.3, x0 = 4.5 * Math.sin(i * .8);
      o.push({ parts: [...chair(PARTY[i]), ...EYES(4.6, -.45, .55)], home: [x0, z0, 0], scale: 1.25, move(t, { T, seg, eo }) {
        let p = 0; if (t > T.drop) p = (t - T.drop) * 5.5; if (t > T.run) p += (t - T.run) * 4;
        const k = i * .8 - p * .26, x = 4.5 * Math.sin(k), z = z0 + p, y = t > T.drop ? Math.abs(Math.sin(p * .9 + i)) * 1.1 : 0;
        return { x, z, y, ry: t > T.drop ? -Math.cos(k) * .45 : 0 };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['creak', T.drop, { v: 1 }]]; for (let i = 0; i < 14; i++) e.push(['thump', T.drop + (i + .3) * BEAT * .75, { v: .6 }]); return e; },
};
FILMS.doors = {
  hook: 'In this town, every door leads back HERE', hookRed: false,
  title: 'THE TOWN OF DOORS', sub: 'ANOMALY', center: V(0, 0, -20),
  lines: [[.5, 2.3, 'In this town there are only doors…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'One door opened.'], [4.35, 5.95, 'Then all of them did…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Welcome home.']],
  objects() {
    const o = [], cols = [COL.red, COL.blue, COL.white, COL.green, '#8a5a2b', COL.orange, '#a5499b'];
    const door = c => [...[0, 1, 2, 3, 4, 5].flatMap(i => [B(1, 1, COL.tan, -2, i * BRICK, 0), B(1, 1, COL.tan, 2, i * BRICK, 0)]), B(5, 1, COL.tan, 0, 6 * BRICK, 0),
      B(1, 1, '#080808', 0, 0, -.25, { tile: true, sx: 3, sz: .3, h: 6 * BRICK }), ...EYES(5.2, .0, .5, 99),
      B(1, 1, c, 0, 0, .3, { tile: true, sx: 3, sz: .3, h: 6 * BRICK, pivot: 1 }), Rd(.3, .4, COL.yellow, 1.0, 3.4, .55, { pivot: 1 })];
    const spots = [[-11, -12], [11, -12], [-5.5, -19], [5.5, -19], [-11, -27], [0, -27], [11, -27]];
    spots.forEach(([x, z], i) => { const tOpen = i === 5 ? 3.7 : 4.35 + ((i * 3) % 7) * .18;
      o.push({ parts: door(cols[i]).map(p => p.glow ? { ...p, on: tOpen + .1 } : p), home: [x, z, 0], scale: 1.3, stagger: .04, pivot: [-1.5, 0, .3], move(t, { T, BEAT, seg, eo }) {
        const piv = -1.8 * eo(seg(t, tOpen, tOpen + .25)); let zz = z, y = 0; const b = (t - T.drop) / BEAT - 1 - (i % 3) * .3;
        if (b > 0) { const ph = seg(b % 1, 0, .35); zz = z + (Math.floor(b) + eo(ph)) * 2.2; y = Math.sin(ph * Math.PI) * 1; }
        if (t > T.run) zz += (t - T.run) * 5;
        return { x, z: zz, y, ry: 0, piv };
      } }); });
    return o;
  },
  events: (T, BEAT) => { const e = [['creak', 3.7, { v: 1 }]]; for (let i = 0; i < 6; i++) e.push(['creak', 4.35 + i * .18, { v: .5 }]); for (let i = 1; i < 10; i++) e.push(['thump', T.drop + (i + .35) * BEAT, { v: .7 }]); return e; },
};
FILMS.clocks = {
  hook: 'RULE #7: never be awake at 3:00', hookRed: true,
  title: 'THE 3:00 CLOCKS', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'A room full of old clocks…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'It is 3:00.'], [4.35, 5.95, 'They all woke up'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Time is up.']],
  objects() {
    const o = [], wood = ['#6b4a2b', '#8a5a2b', '#4a3220', '#a8743f'];
    const clock = c => [...[0, 1, 2, 3, 4, 5].map(i => B(3, 2, c, 0, i * BRICK, 0)), B(4, 2, c, 0, 0, 0, { h: PLATE * 2 }), P(4, 3, c, 0, 6 * BRICK, 0), B(2, 1, c, 0, 6 * BRICK + PLATE, 0),
      B(1, 1, '#fbf3dc', 0, 4.4, 1.03, { tile: true, sx: 2.4, sz: .15, h: 2.3, glow: '#ffe7b0', gi: .9, on: 0 }),
      B(1, 1, '#111', 0, 5.55, 1.15, { tile: true, sx: .18, sz: .1, h: .95 }), B(1, 1, '#111', .42, 5.47, 1.15, { tile: true, sx: .85, sz: .1, h: .16 }),
      B(1, 1, '#120a05', 0, .9, 1.03, { tile: true, sx: 1.6, sz: .15, h: 3 }), Rd(.4, .3, COL.yellow, 0, 1.3, 1.1, { glow: '#ffc840', gi: 1.5, on: 0 }), ...EYES(3.1, 1.12, .4)];
    let k = 0;
    for (const [z, xs] of [[-12, [-10, 10]], [-19, [-5, 5]], [-26, [-10, 0, 10]]]) for (const x of xs) { const i = k++;
      o.push({ parts: clock(wood[i % 4]), home: [x, z, 0], scale: 1.35, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        let zz = z, y = 0; const b = (t - T.drop) / BEAT - (i % 3) * .33;
        if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * 2; y = Math.sin(ph * Math.PI) * .9; }
        if (t > T.run) zz += (t - T.run) * 5;
        return { x, z: zz, y, ry: Math.sin(t * 8 + i) * (t > T.drop ? .08 : 0) };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['ding', 3.95], ['ding', 4.2]]; for (let i = 0; i < 12; i++) e.push(['click', 1.0 + i * .2, { v: .4 }]); for (let i = 0; i < 10; i++) e.push(['thump', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
};
FILMS.mannequins = {
  hook: 'First to react loses… they only move when you blink', hookRed: false,
  title: 'THE MANNEQUIN HALL', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Mannequins in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, "Don't react."], [4.35, 5.95, 'They turned around…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'You reacted.']],
  objects() {
    const o = [], skin = '#e8dcc8';
    const man = () => [B(1, 1, skin, -.6, 0, 0), B(1, 1, skin, -.6, BRICK, 0), B(1, 1, skin, -.6, 2 * BRICK, 0), B(1, 1, skin, .6, 0, 0), B(1, 1, skin, .6, BRICK, 0), B(1, 1, skin, .6, 2 * BRICK, 0),
      B(3, 2, skin, 0, 3 * BRICK, 0), B(3, 2, skin, 0, 4 * BRICK, 0), B(3, 2, skin, 0, 5 * BRICK, 0, { h: PLATE * 2 }), B(1, 1, skin, -2, 4 * BRICK, 0), B(1, 1, skin, 2, 4 * BRICK, 0), B(1, 1, skin, -2, 3 * BRICK, 0), B(1, 1, skin, 2, 3 * BRICK, 0),
      Rd(.5, PLATE, skin, 0, 5 * BRICK + PLATE * 2, 0), Rd(1, BRICK * 1.4, skin, 0, 5 * BRICK + PLATE * 3, 0), ...EYES(7.7, .98, .38, 3.7, .32)];
    let k = 0;
    for (const z of [-26, -20, -14]) for (const x of [-10, -3.5, 3.5, 10]) { const i = k++, d = (i * 5) % 7;
      o.push({ parts: man(), home: [x + (z === -20 ? 1.5 : 0), z, Math.PI], scale: 1.35, stagger: .05, move(t, { T, BEAT, seg, lerp }) {
        const ry = lerp(Math.PI, 0, seg(t, T.on + d * .03, T.on + d * .03 + .06)); let zz = z;
        const b = (t - T.drop) / BEAT - d * .2; if (b > 0) zz = z + Math.floor(b) * 2.2;
        if (t > T.run) zz += (t - T.run) * 6;
        return { x: x + (z === -20 ? 1.5 : 0), z: zz, y: 0, ry };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['creak', T.on + .05, { v: .8 }]]; for (let i = 0; i < 12; i++) e.push(['scrape', T.drop + (i + .2) * BEAT, { v: .7 }]); return e; },
};
FILMS.pool = { ...FILMS.generate,
  hook: 'This level builds itself… and it is FLOODED', hookRed: false,
  title: 'THE ENDLESS POOLROOMS', sub: 'EVERY ROOM IS GENERATED AS YOU WALK', fog: '#0f2f38',
  lines: [[.5, 2.3, 'Nothing is here… yet'], [2.4, 4.3, '…the poolrooms build as I walk'], [4.35, 5.95, 'Same water. Every room.'], [5.95, 7.3, '…so where does it end?'], [7.3, 8.6, "It doesn't."]],
  objects() {
    const o = [], tiles = ['#f4f4f1', '#e3f1f4', '#cfe8ee'];
    for (let k = 0; k < 9; k++) {
      const z = 24 - 12 * k, p = [P(24, 12, '#e3f1f4', 0, -PLATE, 0, { tile: true }), P(16, 10, '#2ba3c8', 0, 0, 0, { tile: true, glow: '#1d8fb5', gi: .6, on: 0 })];
      for (const side of [-1, 1]) for (let r = 0; r < 5; r++) for (const dz of [-3, 3]) p.push(B(1, 6, tiles[(r + k + (dz > 0)) % 3], side * 12.5, r * 2.4, dz, { h: 2.4, tile: true }));
      if (k % 2) p.push(B(1, 2, '#1b2a34', side2(k) * 11.5, 4.8, 0, { h: 2.4, tile: true }));
      p.push(B(26, 2, '#dfeef2', 0, 12, 0, { h: PLATE * 2 }), P(6, 2, '#fffbe8', 0, 11.6, 0, { tile: true, glow: '#eafcff', gi: 2.5, on: 0 }));
      const tb = Math.max(0, (30 - z - 15) / 7);
      o.push({ parts: p, home: [0, z, 0], prebuilt: k === 0, b0: tb - .95, b1: tb });
    }
    return o;
  },
};
function side2(k) { return k % 4 === 1 ? -1 : 1; }

// ——————————————————— 15–17 (20.12): solstice + Christmas
const Cn = (r, h, c, x, y, z, o = {}) => ({ k: 'c', r, h, c, x, y, z, ...o });
FILMS.lamps = {
  hook: 'RULE #10: tonight the lamps never come back on', hookRed: true,
  title: 'THE LONGEST NIGHT', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Floor lamps in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'The lamps went out.'], [4.35, 5.95, 'Something was under every shade'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Lights out.']],
  objects() {
    const o = [], shades = ['#f4e3b0', '#f1c27d', '#e9d8a6', '#ffd9a0'];
    const lamp = c => [P(3, 3, COL.dgray, 0, 0, 0), ...[0, 1, 2, 3, 4, 5, 6].map(i => Rd(.35, BRICK, COL.dgray, 0, PLATE + i * BRICK, 0)),
      Cn(2.2, 2.6, c, 0, PLATE + 7 * BRICK, 0, { glow: '#ffe2a0', gi: 2.4, on: 0, lamp: true }), Cn(1.4, 1.6, '#111', 0, PLATE + 7 * BRICK - .05, 0),
      ...EYES(PLATE + 7 * BRICK + .3, 1.75, .5, 3.85, .5).map(e => ({ ...e, gi: 12 }))];
    let k = 0;
    for (const [z, xs] of [[-12, [-10, 10]], [-18, [-4, 4]], [-25, [-11, 0, 11]], [-31, [-6, 6]]]) for (const x of xs) { const i = k++;
      o.push({ parts: lamp(shades[i % 4]), home: [x, z, 0], scale: 1.3, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        let zz = z, y = 0; const b = (t - T.drop) / BEAT - (i % 3) * .3;
        if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * 2.1; y = Math.sin(ph * Math.PI) * .8; }
        if (t > T.run) zz += (t - T.run) * 5;
        return { x, z: zz, y, ry: t > T.drop ? Math.sin(t * 6 + i) * .1 : 0 };
      } }); }
    return o;
  },
  frame(t, { OBJ, T, scene }) {   // lamps die one by one at T.on, hall goes dim
    for (const O of OBJ) for (const P of O.parts) if (P.p.lamp) { const off = T.on + (O.i % 5) * .03; P.m.material.emissiveIntensity = t < off ? 2.4 * (t > off - .12 ? (Math.floor(t * 24) % 2 ? .2 : 1) : 1) : 0; }
    if (t > T.on + .15) { const k = t > T.card ? 1 : .1; scene.traverse(x => { if (x.isLight) x.intensity *= k; else if (x.isMesh && x.material && x.material.emissive?.getHexString() === 'fff3c8') x.material.emissiveIntensity *= k; }); }
  },
  events: (T, BEAT) => { const e = []; for (let i = 0; i < 5; i++) e.push(['click', 3.7 + i * .03, { v: 1 }]); e.push(['ding', 3.85]); for (let i = 0; i < 10; i++) e.push(['thump', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
};
FILMS.presents = {
  hook: 'RULE #11: never open the last present', hookRed: true,
  title: 'THE LAST PRESENT', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Presents in the Backrooms…'], [2.4, 3.65, '…they wrap themselves'], [3.7, 4.3, 'I opened the last one.'], [4.35, 5.95, 'Now they ALL want to open'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Merry Christmas.']],
  objects() {
    const o = [], wr = [[COL.red, COL.yellow], [COL.green, COL.red], [COL.blue, COL.white], ['#a5499b', COL.yellow], [COL.white, COL.red], [COL.azure, COL.white]];
    const gift = ([c, rb], s) => { const p = [];
      for (let i = 0; i < s; i++) p.push(B(4, 4, c, 0, i * BRICK, 0), B(1, 1, rb, 0, i * BRICK, 2.05, { tile: true, sx: .8, sz: .12 }), B(1, 1, rb, 2.05, i * BRICK, 0, { tile: true, sx: .12, sz: .8 }));
      p.push(B(1, 1, '#100', 0, s * BRICK - .2, 0, { tile: true, sx: 3.6, sz: 3.6, h: .2 }), ...EYES(s * BRICK - .05, .6, .6, 99, .45).map(e => ({ ...e, sy: .5 })),
        P(5, 5, c, 0, s * BRICK, 0, { pivot: 1 }), P(1, 5, rb, 0, s * BRICK + PLATE, 0, { pivot: 1, tile: true, sx: .8 }), Rd(.6, .6, rb, -.7, s * BRICK + 2 * PLATE, 0, { pivot: 1 }), Rd(.6, .6, rb, .7, s * BRICK + 2 * PLATE, 0, { pivot: 1 }));
      return p; };
    const spots = [[-10, -12, 3], [10, -12, 2], [-4, -18, 2], [4, -19, 3], [-11, -26, 2], [0, -27, 4], [11, -26, 3]];
    spots.forEach(([x, z, s], i) => { const tOpen = i === 5 ? 3.7 : 4.35 + ((i * 3) % 7) * .16;
      o.push({ parts: gift(wr[i % 6], s).map(p => p.glow ? { ...p, on: tOpen + .1 } : p), home: [x, z, 0], scale: 1.25, stagger: .04, pivot: [0, s * BRICK + .1, -2.5], move(t, { T, BEAT, seg, eo }) {
        const pivx = -1.9 * eo(seg(t, tOpen, tOpen + .2)); let zz = z, y = 0; const b = (t - T.drop) / BEAT - 1 - (i % 3) * .3;
        if (b > 0) { const ph = seg(b % 1, 0, .35); zz = z + (Math.floor(b) + eo(ph)) * 2.2; y = Math.sin(ph * Math.PI) * 1.2; }
        if (t > T.run) zz += (t - T.run) * 5;
        return { x, z: zz, y, ry: 0, pivx };
      } }); });
    return o;
  },
  events: (T, BEAT) => { const e = [['creak', 3.7, { v: 1 }], ['ding', 3.8]]; for (let i = 0; i < 6; i++) e.push(['click', 4.35 + i * .16, { v: .8 }]); for (let i = 1; i < 10; i++) e.push(['hop', T.drop + (i + .35) * BEAT, { v: .7 }]); return e; },
};
FILMS.trees = {
  hook: 'Which Christmas tree just moved?', hookRed: false,
  title: 'THE CHRISTMAS FOREST', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Christmas trees in the Backrooms…'], [2.4, 3.65, '…they decorate themselves'], [3.7, 4.3, 'The lights turned red.'], [4.35, 5.95, 'They are not decorations…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Ho. Ho. Ho.']],
  objects() {
    const o = [], greens = ['#237841', '#1e6b3a', '#2c8a4b'];
    const tree = i => { const g = greens[i % 3], p = [B(2, 2, '#6b4a2b', 0, 0, 0), B(2, 2, '#6b4a2b', 0, BRICK, 0),
      Cn(3.6, 3, g, 0, 2 * BRICK, 0), Cn(2.9, 2.8, g, 0, 2 * BRICK + 2.1, 0), Cn(2.1, 2.6, g, 0, 2 * BRICK + 4.1, 0),
      Rd(.45, .45, COL.yellow, 0, 2 * BRICK + 6.6, 0, { glow: '#ffd23a', gi: 3, on: 0 })];
      const balls = [[-1.6, 3.4, 1.9], [1.5, 3.2, 1.9], [-1.1, 5.5, 1.5], [1.2, 5.4, 1.5], [0, 7.4, 1.1], [2.4, 3.0, .6], [-2.4, 3.0, .6]];
      balls.forEach(([x, y, z], j) => p.push(Rd(.32, .4, [COL.blue, COL.orange, COL.white][j % 3], x, y, z, { glow: '#ff2a1a', gi: 6, on: 3.7 + j * .02 })));
      return p; };
    let k = 0;
    for (const [z, xs] of [[-12, [-10, 10]], [-19, [-4.5, 4.5]], [-26, [-11, 0, 11]], [-33, [-6, 6]]]) for (const x of xs) { const i = k++;
      o.push({ parts: tree(i), home: [x, z, 0], scale: 1.3, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        let zz = z, y = 0; const b = (t - T.drop) / BEAT - (i % 3) * .3;
        if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * 2.2; y = Math.sin(ph * Math.PI) * 1.1; }
        if (t > T.run) zz += (t - T.run) * 5;
        return { x, z: zz, y, ry: t > T.drop ? Math.sin(t * 5 + i) * .12 : 0 };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['ding', 3.9]]; for (let i = 0; i < 10; i++) e.push(['thump', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
};
// ——————————————————— 18 (21.12): snowmen
FILMS.snowmen = {
  hook: 'RULE #12: never build the last snowman', hookRed: true,
  title: 'THE LAST SNOWMAN', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Snowmen in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'I took the last carrot.'], [4.35, 5.95, 'Now they ALL want it back'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Let it snow.']],
  objects() {
    const o = [], scarf = [COL.red, COL.green, COL.blue, COL.orange], W = '#f4f7fb';
    const man = i => [Rd(2, BRICK, W, 0, 0, 0), Rd(2, BRICK, W, 0, BRICK, 0), Rd(1.5, BRICK, W, 0, 2 * BRICK, 0), Rd(1.5, BRICK, W, 0, 3 * BRICK, 0),
      Rd(1.7, PLATE, scarf[i % 4], 0, 4 * BRICK - PLATE, 0), Rd(1.1, BRICK, W, 0, 4 * BRICK, 0), Rd(1.1, BRICK, W, 0, 5 * BRICK, 0),
      Rd(1.5, PLATE, '#151515', 0, 6 * BRICK, 0), Rd(.95, BRICK, '#151515', 0, 6 * BRICK + PLATE, 0),
      B(1, 1, '#151515', 0, 2 * BRICK + .5, 1.52, { tile: true, sx: .35, sz: .15, h: .35 }), B(1, 1, '#151515', 0, 3 * BRICK + .3, 1.52, { tile: true, sx: .35, sz: .15, h: .35 }),
      ...(i === 4 ? [] : [B(1, 1, '#ff7a1a', 0, 4 * BRICK + .55, 1.35, { tile: true, sx: .35, sz: .9, h: .35 })]),
      ...EYES(5 * BRICK + .45, 1.12, .42, i === 4 ? 3.7 : 4.0 + (i % 5) * .05, .32)];
    let k = 0;
    for (const [z, xs] of [[-12, [-10, 10]], [-19, [-4.5, 4.5]], [-26, [-11, 0, 11]], [-33, [-6, 6]]]) for (const x of xs) { const i = k++;
      o.push({ parts: man(i), home: [x, z, 0], scale: 1.3, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        let zz = z, y = 0; const b = (t - T.drop) / BEAT - (i % 3) * .3;
        if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * 2.2; y = Math.sin(ph * Math.PI) * 1.1; }
        if (t > T.run) zz += (t - T.run) * 5;
        return { x, z: zz, y, ry: t > T.drop ? Math.sin(t * 5 + i) * .12 : 0 };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['ding', 3.9]]; for (let i = 0; i < 10; i++) e.push(['thump', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
};

// ——————————————————— 19 (25.12): gingerbread
FILMS.gingerbread = {
  hook: 'RULE #13: never eat the last cookie', hookRed: true,
  title: 'THE LAST GINGERBREAD', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'A bakery in the Backrooms…'], [2.4, 3.65, '…the cookies bake themselves'], [3.7, 4.3, 'I took a bite.'], [4.35, 5.95, 'Now they ALL want a bite'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Catch me if you can.']],
  objects() {
    const o = [], G = '#a0582a', ICE = '#fbfbf6', BTN = [COL.red, COL.green, COL.blue, COL.yellow];
    const man = i => [
      B(1, 1, G, -.8, 0, 0), B(1, 1, G, .8, 0, 0), B(1, 1, G, -.8, BRICK, 0), B(1, 1, G, .8, BRICK, 0),
      B(3, 1, G, 0, 2 * BRICK, 0), B(3, 1, G, 0, 3 * BRICK, 0), B(3, 1, G, 0, 4 * BRICK, 0),
      B(1, 1, G, -2, 4 * BRICK, 0), B(1, 1, G, 2, 4 * BRICK, 0), B(1, 1, G, -2.9, 3.6 * BRICK, 0), B(1, 1, G, 2.9, 3.6 * BRICK, 0),
      P(3, 1, ICE, 0, 2 * BRICK - PLATE * .5, .08, { tile: true }),
      B(1, 1, BTN[i % 4], 0, 2 * BRICK + .5, .52, { tile: true, sx: .45, sz: .15, h: .35 }), B(1, 1, BTN[(i + 1) % 4], 0, 3 * BRICK + .5, .52, { tile: true, sx: .45, sz: .15, h: .35 }),
      Rd(1.3, BRICK, G, 0, 5 * BRICK, 0), Rd(1.3, BRICK, G, 0, 6 * BRICK, 0), Rd(1.05, PLATE, G, 0, 7 * BRICK, 0),
      B(1, 1, ICE, 0, 5 * BRICK + .25, 1.25, { tile: true, sx: .9, sz: .12, h: .25 }),
      ...(i === 3 ? [] : [B(1, 1, ICE, 0, 7 * BRICK - .2, .2, { tile: true, sx: 2.2, sz: .2, h: .25 })]),
      ...EYES(6 * BRICK + .4, 1.22, .45, 3.7 + (i % 5) * .05, .34)];
    let k = 0;
    for (const [z, xs] of [[-12, [-9, 9]], [-19, [-4, 4]], [-26, [-10, 0, 10]], [-33, [-5, 5]]]) for (const x of xs) { const i = k++;
      o.push({ parts: man(i), home: [x, z, 0], scale: 1.3, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        let zz = z, y = 0, rz = 0; const b = (t - T.drop) / BEAT - (i % 3) * .3;
        if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * 2.4; y = Math.sin(ph * Math.PI) * 1.3; rz = Math.sin(b * Math.PI) * .18; }
        if (t > T.run) zz += (t - T.run) * 5.5;
        return { x, z: zz, y, rz, ry: t > T.drop ? Math.sin(t * 5 + i) * .12 : 0 };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['ding', 3.85]]; for (let i = 0; i < 10; i++) e.push(['hop', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
};

// ——————————————————— 20 (25.12 evening): New Year fireworks
FILMS.rockets = {
  hook: 'RULE #14: never count down to midnight', hookRed: true,
  title: 'THE MIDNIGHT ROCKETS', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Fireworks in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, '3… 2… 1…'], [4.35, 5.95, "They didn't go UP…"], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Happy New Year.']],
  objects() {
    const o = [], cols = [[COL.red, COL.white], [COL.blue, COL.yellow], [COL.green, COL.white], ['#a5499b', COL.yellow], [COL.orange, COL.white], [COL.azure, COL.red]];
    const rocket = (i, [c, s]) => [P(3, 3, COL.dgray, 0, 0, 0),
      Rd(1.2, BRICK, c, 0, PLATE, 0), Rd(1.2, PLATE, s, 0, PLATE + BRICK, 0), Rd(1.2, BRICK, c, 0, 2 * PLATE + BRICK, 0),
      Rd(1.2, PLATE, s, 0, 2 * PLATE + 2 * BRICK, 0), Rd(1.2, BRICK, c, 0, 3 * PLATE + 2 * BRICK, 0), Rd(1.2, BRICK, c, 0, 3 * PLATE + 3 * BRICK, 0),
      Cn(1.45, 2.4, s === COL.white ? COL.red : s, 0, 3 * PLATE + 4 * BRICK, 0),
      Rd(.18, .9, '#3a2a1a', 0, 3 * PLATE + 4 * BRICK + 2.4, 0), Rd(.3, .3, COL.yellow, 0, 3 * PLATE + 4 * BRICK + 3.3, 0, { glow: '#ffb020', gi: 8, on: 3.7 + (i % 4) * .08 }),
      ...EYES(3 * PLATE + 3 * BRICK + .5, 1.22, .45, 3.7 + (i % 5) * .05, .34)];
    let k = 0;
    for (const [z, xs] of [[-12, [-10, 10]], [-19, [-4.5, 4.5]], [-26, [-11, 0, 11]], [-33, [-6, 6]]]) for (const x of xs) { const i = k++;
      o.push({ parts: rocket(i, cols[i % 6]), home: [x, z, 0], scale: 1.3, stagger: .05, move(t, { T, BEAT, seg, eo }) {
        let zz = z, y = 0; const b = (t - T.drop) / BEAT - (i % 3) * .3;
        if (t > T.on && t < T.drop) y = Math.abs(Math.sin((t - T.on) * 40 + i)) * .25;   // shaking before launch
        if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * 2.3; y = Math.sin(ph * Math.PI) * 1.4; }
        if (t > T.run) zz += (t - T.run) * 5.5;
        return { x, z: zz, y, rx: b > 0 ? .25 : 0, ry: t > T.drop ? Math.sin(t * 5 + i) * .12 : 0 };
      } }); }
    return o;
  },
  events: (T, BEAT) => { const e = [['click', 3.7, { v: .8 }], ['click', 3.9, { v: .8 }], ['click', 4.1, { v: .8 }], ['ding', 4.3]]; for (let i = 0; i < 10; i++) e.push(['hop', T.drop + (i + .3) * BEAT, { v: .8 }]); return e; },
};

// ——————————————————— 21–26 (27.12): New Year week
const GRID = [[-12, [-10, 10]], [-19, [-4.5, 4.5]], [-26, [-11, 0, 11]], [-33, [-6, 6]]];
const march = (x, z, i, k = 2.2, jump = 1.1, sway = .12) => (t, { T, BEAT, seg, eo }) => {
  let zz = z, y = 0; const b = (t - T.drop) / BEAT - (i % 3) * .3;
  if (b > 0) { const ph = seg(b % 1, 0, .3); zz = z + (Math.floor(b) + eo(ph)) * k; y = Math.sin(ph * Math.PI) * jump; }
  if (t > T.run) zz += (t - T.run) * 5.2;
  return { x, z: zz, y, ry: t > T.drop ? Math.sin(t * 5 + i) * sway : 0 };
};
const onGrid = (make, scale = 1.3, opts = {}) => { const o = []; let k = 0;
  for (const [z, xs] of GRID) for (const x of xs) { const i = k++; o.push({ parts: make(i), home: [x, z, 0], scale, stagger: .05, move: march(x, z, i, opts.k, opts.jump, opts.sway) }); }
  return o; };
const thumps = (T, BEAT, kind = 'thump') => { const e = []; for (let i = 0; i < 10; i++) e.push([kind, T.drop + (i + .3) * BEAT, { v: .8 }]); return e; };

FILMS.wish = {
  hook: 'RULE #15: never make a wish at midnight', hookRed: true,
  title: 'THE WISH CANDLES', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Candles in the Backrooms…'], [2.4, 3.65, '…they light themselves'], [3.7, 4.3, 'I made a wish.'], [4.35, 5.95, 'They ALL heard it…'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Wish granted.']],
  objects() {
    const wax = ['#f4f4f1', '#f6d7e4', '#d9ecf7', '#fbe7b0', '#e6f5d8'];
    return onGrid(i => { const c = wax[i % 5], n = 4 + (i % 3); return [P(4, 4, '#c9a24a', 0, 0, 0), P(3, 3, '#e8c75a', 0, PLATE, 0),
      ...Array.from({ length: n }, (_, j) => Rd(1.1, BRICK, c, 0, 2 * PLATE + j * BRICK, 0)),
      Rd(.12, .6, '#222', 0, 2 * PLATE + n * BRICK, 0), Cn(.32, .9, '#ffb020', 0, 2 * PLATE + n * BRICK + .5, 0, { glow: '#ffb020', gi: 7, on: 2.5 + (i % 5) * .12 }),
      ...EYES(2 * PLATE + (n - 1.3) * BRICK, 1.12, .42, 3.75 + (i % 5) * .05, .32)]; });
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['ding', 3.95]]; for (let i = 0; i < 5; i++) e.push(['click', 2.5 + i * .12, { v: .5 }]); return e.concat(thumps(T, BEAT)); },
};
FILMS.party = {
  hook: 'Everybody is partying tonight… except me', hookRed: false,
  title: 'THE ENDLESS PARTY', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'New Year’s Eve in the Backrooms…'], [2.4, 3.65, '…the party builds itself'], [3.7, 4.3, 'The music started.'], [4.35, 5.95, 'They want ME to dance'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Party never ends.']],
  objects() {
    const hats = [[COL.red, COL.yellow], [COL.blue, COL.white], [COL.green, COL.yellow], ['#a5499b', COL.lime], [COL.orange, COL.azure], [COL.azure, COL.red]];
    const o = onGrid(i => { const [h, s] = hats[i % 6]; return [P(3, 3, COL.dgray, 0, 0, 0),
      Rd(1.3, BRICK, h, 0, PLATE, 0), Rd(1.3, PLATE, s, 0, PLATE + BRICK, 0), Rd(1.3, BRICK, h, 0, 2 * PLATE + BRICK, 0),
      Rd(1.05, BRICK, '#f2cd37', 0, 2 * PLATE + 2 * BRICK, 0), Rd(1.05, BRICK, '#f2cd37', 0, 2 * PLATE + 3 * BRICK, 0),
      Cn(1.1, 2.6, h, 0, 2 * PLATE + 4 * BRICK, 0), Rd(.4, .4, s, 0, 2 * PLATE + 4 * BRICK + 2.6, 0, { glow: '#ffffff', gi: 2, on: 3.7 }),
      ...EYES(2 * PLATE + 3 * BRICK + .4, 1.08, .4, 4.0 + (i % 5) * .05, .32)]; }, 1.3, { jump: 1.5, sway: .35 });
    const ball = []; for (let a = 0; a < 8; a++) for (let b = 0; b < 4; b++) ball.push(B(1, 1, ['#d8dde2', '#a0a5a9', '#ffffff'][(a + b) % 3], Math.cos(a * Math.PI / 4) * 2.2 * Math.sin((b + .5) * Math.PI / 4), b * 1.1, Math.sin(a * Math.PI / 4) * 2.2 * Math.sin((b + .5) * Math.PI / 4), { glow: '#ffffff', gi: 1.5, on: 3.7 }));
    o.push({ parts: ball, home: [0, -20, 0], scale: 1.2, stagger: .02, move(t) { return { x: 0, z: -20, y: 14, ry: t > 3.7 ? (t - 3.7) * 2.5 : 0 }; } });
    return o;
  },
  events: (T, BEAT) => [['ding', 3.7], ['swoosh', 4.3]].concat(thumps(T, BEAT, 'hop')),
};
FILMS.loading = { ...FILMS.generate,
  hook: 'BACKROOMS LOADING… 0%', hookRed: true,
  title: 'LOADING 100%', sub: 'EVERY ROOM IS GENERATED AS YOU WALK',
  lines: [[.5, 2.3, '0%… nothing is here yet'], [2.4, 4.3, '37%… it builds as I run'], [4.35, 5.95, '84%… same room. again.'], [5.95, 7.3, '99%…'], [7.3, 8.6, '100%. You can never leave.']],
  events: () => [['click', .6], ['click', 2.5], ['click', 4.4], ['swoosh', 4.3], ['click', 6.0], ['ding', 7.3]],
};
FILMS.phones = {
  hook: 'RULE #16: never answer the phone', hookRed: true,
  title: 'THE RINGING HALL', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Old phones in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'One rang. I answered.'], [4.35, 5.95, '“We are right behind you.”'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Missed call.']],
  objects() {
    const cs = [COL.red, '#1b2a34', COL.green, COL.white, COL.orange, COL.azure];
    return onGrid(i => { const c = cs[i % 6]; return [P(3, 3, COL.dgray, 0, 0, 0), Rd(.35, BRICK, COL.dgray, 0, PLATE, 0), Rd(.35, BRICK, COL.dgray, 0, PLATE + BRICK, 0),
      B(4, 3, c, 0, PLATE + 2 * BRICK, 0), B(4, 3, c, 0, PLATE + 3 * BRICK, 0, { h: PLATE * 2 }),
      B(1, 1, '#fbf3dc', 0, PLATE + 2 * BRICK - .2, 1.52, { tile: true, sx: 2.2, sz: .12, h: 2.0 }),
      ...[0, 1, 2, 3, 4, 5].map(j => B(1, 1, '#111', Math.cos(j * 1.05) * .65, PLATE + 2 * BRICK + .8 + Math.sin(j * 1.05) * .65, 1.6, { tile: true, sx: .25, sz: .08, h: .25 })),
      B(5, 1, c, 0, PLATE + 3 * BRICK + PLATE * 2, 0, { h: .6 }), B(1, 1, c, -2.2, PLATE + 3 * BRICK + PLATE * 2 + .6, 0), B(1, 1, c, 2.2, PLATE + 3 * BRICK + PLATE * 2 + .6, 0),
      ...EYES(PLATE + 3 * BRICK + .25, 1.55, .9, 3.7 + (i % 5) * .05, .35)]; });
  },
  events: (T, BEAT) => { const e = [['ding', 3.7], ['ding', 3.78], ['ding', 3.86], ['click', 4.0, { v: 1 }]]; for (let i = 0; i < 6; i++) e.push(['ding', 4.35 + i * .15, { v: .4 }]); return e.concat(thumps(T, BEAT)); },
};
FILMS.beds = {
  hook: 'RULE #17: never fall asleep here', hookRed: true,
  title: 'THE BEDROOM HALL', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Beds in the Backrooms…'], [2.4, 3.65, '…they make themselves'], [3.7, 4.3, 'I closed my eyes.'], [4.35, 5.95, 'Something was under EVERY blanket'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Sweet dreams.']],
  objects() {
    const bl = [COL.blue, COL.red, COL.green, '#a5499b', COL.orange, COL.azure];
    return onGrid(i => { const c = bl[i % 6]; return [
      ...[[-1.5, -2.5], [1.5, -2.5], [-1.5, 2.5], [1.5, 2.5]].map(([x, z]) => B(1, 1, '#6b4a2b', x, 0, z)),
      B(4, 6, '#8a5a2b', 0, BRICK, 0, { h: PLATE * 2 }), B(4, 6, COL.white, 0, BRICK + 2 * PLATE, 0, { h: PLATE * 2 }),
      B(4, 1, '#8a5a2b', 0, BRICK, -3.2, { h: 2 * BRICK }), B(4, 1, '#8a5a2b', 0, 2 * BRICK, -3.2),
      B(3, 1, '#fbfbf6', 0, BRICK + 4 * PLATE, -2.2, { h: PLATE * 2 }),
      B(4, 4, c, 0, BRICK + 4 * PLATE, .8, { h: PLATE * 2 }), B(3, 3, c, 0, BRICK + 6 * PLATE, .9, { h: BRICK }),
      ...EYES(BRICK + 6 * PLATE + .55, 2.42, .5, 3.85 + (i % 5) * .05, .38)]; }, 1.25, { jump: .9 });
  },
  events: (T, BEAT) => [['creak', 3.7, { v: .8 }], ['ding', 3.9]].concat(thumps(T, BEAT)),
};
FILMS.ducks = {
  hook: 'Spot the duck that is NOT a duck', hookRed: false,
  title: 'THE DUCK TEMPLE', sub: 'ANOMALY', center: V(0, 0, -18),
  lines: [[.5, 2.3, 'Rubber ducks in the Backrooms…'], [2.4, 3.65, '…they build themselves'], [3.7, 4.3, 'Did you spot it?'], [4.35, 5.95, 'Too late. They ALL woke up'], [5.95, 7.3, 'RUN!'], [7.3, 8.6, 'Quack.']],
  objects() {
    return onGrid(i => { const odd = i === 6, Y = '#f5c518';
      return [Rd(1.9, BRICK, Y, 0, 0, 0), Rd(1.9, BRICK, Y, 0, BRICK, 0), B(2, 1, Y, 0, BRICK, -2.0, { h: BRICK }), P(2, 1, Y, 0, 2 * BRICK, -2.1),
        Rd(1.25, BRICK, Y, 0, 2 * BRICK, .6), Rd(1.25, BRICK, Y, 0, 3 * BRICK, .6),
        B(1, 1, COL.orange, 0, 2 * BRICK + .6, 1.95, { tile: true, sx: 1.2, sz: .9, h: .45 }),
        B(1, 1, '#111', -.6, 3 * BRICK + .4, 1.72, { tile: true, sx: .3, sz: .12, h: .3 }), B(1, 1, '#111', .6, 3 * BRICK + .4, 1.72, { tile: true, sx: .3, sz: .12, h: .3 }),
        ...EYES(3 * BRICK + .4, 1.8, .6, odd ? 1.2 : 3.75 + (i % 5) * .05, .34).map(e => odd ? { ...e, gi: 2.5 } : e)]; }, 1.35, { jump: 1.3 });
  },
  events: (T, BEAT) => [['ding', 3.7], ['ding', 3.85]].concat(thumps(T, BEAT, 'hop')),
};
