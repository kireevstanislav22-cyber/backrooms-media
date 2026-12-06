// Backrooms: Escape Denied — brick-toy anomaly shorts (vertical 1080x1920). ?film=<id>
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { makePost } from '/core/three/post.js';
import { clamp, seg, eio, eo, ss, lerp, hash, mulberry, back } from '/core/lib.js';
import { COL, BRICK, PLATE, brickGeo, roundGeo, coneGeo, plastic } from './bricks.js';
import { makeRunner, walkPose } from './actors.js';
import { FILMS } from './films.js';

const QS = new URLSearchParams(location.search);
await document.fonts.load('400 92px "Lilita One"'); await document.fonts.load('600 54px Fredoka');
const F = FILMS[QS.get('film') || 'birthday'];
const W = innerWidth, H = innerHeight;
const T = Object.assign({ build0: 2.3, build1: 3.55, on: 3.7, drop: 4.3, run: 5.95, fin: 7.3, out: 8.25, card: 8.6, dur: 11.6 }, F.T || {});
const BEAT = 60 / 140;
const q = t => Math.floor(t * 12 + 1e-6) / 12;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— renderer / post ——
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, .5, 800);
const SS = +(QS.get('ss') || 1);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SS, ao: true, aoRadius: 3, aoThickness: 3, aoAmt: .85 });
post.bloom.strength = .22; post.bloom.threshold = 1.0;
post.vig.uniforms.amt.value = .42; post.vig.uniforms.warm.value = .15; post.vig.uniforms.contrast.value = .25; post.vig.uniforms.sat.value = 1.12;

// —— environment ——
const hdr = await new RGBELoader().loadAsync('/core/assets/polyhaven/photo_studio_loft_hall_2k.hdr');
hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = hdr; scene.environmentIntensity = .38;
const FOGC = new THREE.Color(F.fog || '#6b5a24');
scene.background = FOGC.clone(); scene.fog = new THREE.Fog(FOGC, F.fogNear ?? 55, F.fogFar ?? 150);
RectAreaLightUniformsLib.init();
const key = new THREE.DirectionalLight('#fff3d6', 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 3; scene.add(key, key.target);
const hemi = new THREE.HemisphereLight('#fff1c4', '#6b5320', .55); scene.add(hemi);
const HALL = Object.assign({ w: 40, h: 24, z0: -70, z1: 80 }, F.hall || {});
const areas = [];
for (const z of F.lampsZ || [-30, -6, 18, 42]) { const l = new THREE.RectAreaLight('#fff4d0', 7, 10, 10); l.position.set(0, HALL.h - .3, z); l.lookAt(0, 0, z); scene.add(l); areas.push(l); }

// —— hall: carpet baseplate with instanced studs, yellow brick walls, ceiling with light panels ——
const panels = [];
function stud12() { const g = new THREE.CylinderGeometry(.24, .24, .18, 12, 1); g.translate(0, .09, 0); return g; }
function buildHall() {
  if (F.floor === false) return;
  const carpet = F.carpet || '#b8a265';
  const fl = new THREE.Mesh(new THREE.BoxGeometry(HALL.w, .4, HALL.z1 - HALL.z0), new THREE.MeshStandardMaterial({ color: carpet, roughness: .85 }));
  fl.position.set(0, -.2, (HALL.z0 + HALL.z1) / 2); fl.receiveShadow = true; scene.add(fl);
  const nx = HALL.w, nz = HALL.z1 - HALL.z0, st = new THREE.InstancedMesh(stud12(), new THREE.MeshStandardMaterial({ color: carpet, roughness: .7 }), nx * nz);
  let k = 0; const m4 = new THREE.Matrix4();
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { m4.makeTranslation(-HALL.w / 2 + i + .5, 0, HALL.z0 + j + .5); st.setMatrixAt(k++, m4); }
  st.receiveShadow = true; scene.add(st);
  if (F.walls === false) return;
  const rows = Math.round(HALL.h / BRICK), wm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .45, clearcoat: .5, clearcoatRoughness: .2 });
  const shades = ['#f2cd37', '#e9c22c', '#f5d65c', '#e2bb2a'].map(c => new THREE.Color(c));
  const list = [];
  for (const side of [-1, 1]) for (let r = 0; r < rows; r++) for (let z = HALL.z0 + (r % 2 ? 2 : 0); z < HALL.z1; z += 4) list.push([side * (HALL.w / 2 + .5), r * BRICK, z + 2, Math.PI / 2]);
  if (F.farWall !== false) for (let r = 0; r < rows; r++) for (let x = -HALL.w / 2 + (r % 2 ? 2 : 0); x < HALL.w / 2; x += 4) list.push([x + 2, r * BRICK, HALL.z0 - .5, 0]);
  const wall = new THREE.InstancedMesh(brickGeo(4, 1), wm, list.length); const R = mulberry(3), qn = new THREE.Quaternion(), sc = V(1, 1, 1);
  list.forEach((p, i) => { qn.setFromAxisAngle(V(0, 1, 0), p[3]); m4.compose(V(p[0], p[1], p[2]), qn, sc); wall.setMatrixAt(i, m4); wall.setColorAt(i, shades[Math.floor(R() * 4)]); });
  wall.castShadow = wall.receiveShadow = true; scene.add(wall);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(HALL.w + 2, .4, HALL.z1 - HALL.z0), new THREE.MeshStandardMaterial({ color: '#d8c27c', roughness: .9 }));
  ceil.position.set(0, HALL.h + .2, (HALL.z0 + HALL.z1) / 2); scene.add(ceil);
  const pm = new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff3c8', emissiveIntensity: 2.2 });
  for (let z = HALL.z0 + 6; z < HALL.z1; z += 12) for (const x of [-9, 9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(6, .2, 3), pm); p.position.set(x, HALL.h - .05, z); scene.add(p); }
  panels.push(pm);
}
buildHall();

// —— objects built from parts; parts fly in on arcs and snap ——
const glowMats = [];
function partMesh(p) {
  let geo;
  if (p.k === 'r') geo = roundGeo(p.r ?? .5, p.h ?? BRICK);
  else if (p.k === 'c') geo = coneGeo(p.r ?? 1, p.h ?? BRICK);
  else if (p.k === 'panel') geo = new THREE.BoxGeometry(p.w, p.h, .4);
  else geo = brickGeo(p.w ?? 1, p.d ?? 1, p.h ?? (p.k === 'p' ? PLATE : BRICK), { tile: p.tile });
  let mat;
  if (p.glow) { mat = new THREE.MeshStandardMaterial({ color: p.c, emissive: p.glow, emissiveIntensity: 0, roughness: .3 }); glowMats.push({ m: mat, o: p }); }
  else if (p.k === 'panel') { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * p.h / p.w); const x = c.getContext('2d');
    x.fillStyle = p.c; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#7a5a2e'; x.lineWidth = 30; x.strokeRect(0, 0, c.width, c.height);
    x.fillStyle = 'rgba(245,245,235,.92)'; x.font = `${c.height * .32}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.text, c.width / 2, c.height / 2);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; mat = new THREE.MeshStandardMaterial({ map: tx, roughness: .9 }); }
  else mat = plastic(p.c, { trans: p.trans });
  const m = new THREE.Mesh(geo, mat); m.castShadow = !p.trans; m.receiveShadow = true;
  if (p.sx) m.scale.set(p.sx, p.sy ?? 1, p.sz ?? p.sx);
  return m;
}
const OBJ = F.objects().map((o, i) => {
  const g = new THREE.Group(); scene.add(g); if (o.scale) g.scale.setScalar(o.scale);
  const piv = new THREE.Group(); g.add(piv);
  const parts = o.parts.map((p, j) => { const m = partMesh(p); (p.pivot ? piv : g).add(m); return { p, m, j }; });
  const R = mulberry(100 + i);
  const order = [...parts].sort((a, b) => (a.p.y ?? 0) - (b.p.y ?? 0) + (R() - .5) * .3);
  const b0 = o.b0 ?? T.build0 + (F.stagger ?? .07) * i, b1 = o.b1 ?? b0 + (F.buildLen ?? .85);
  order.forEach((P, n) => { P.tl = q(b0 + (b1 - b0) * (n + 1) / order.length) + 1 / 24; P.from = V((R() - .5) * 16, 16 + R() * 10, (R() - .5) * 16); P.spin = (R() - .5) * 6; });
  if (o.pivot) piv.position.set(o.pivot[0], o.pivot[1], o.pivot[2]);
  return { o, g, piv, parts, i, R: mulberry(500 + i) };
});
function placeParts(t, O) {
  for (const P of O.parts) {
    const p = P.p, home = V(p.x ?? 0, p.y ?? 0, p.z ?? 0); if (p.pivot && O.o.pivot) home.sub(V(...O.o.pivot));
    const fl = .36, u = (t - (P.tl - fl)) / fl;
    if (O.o.prebuilt) { P.m.visible = true; P.m.position.copy(home); P.m.rotation.set(0, p.ry ?? 0, 0); continue; }
    P.m.visible = u >= 0;
    if (u < 1) { const k = clamp(u), pos = home.clone().add(P.from.clone().multiplyScalar(1 - k)); pos.y += Math.sin(k * Math.PI) * 3;
      P.m.position.copy(pos); P.m.rotation.set(0, (p.ry ?? 0) + P.spin * (1 - k), P.spin * .3 * (1 - k)); }
    else { const s = Math.max(0, 1 - (t - P.tl) / (4 / 24)); P.m.position.copy(home).add(V(0, s * .35, 0)); P.m.rotation.set(0, p.ry ?? 0, 0); }
  }
}

// —— runner ——
const runner = makeRunner(F.suit); scene.add(runner.root);
function runnerStd(t) {
  const P = { x: F.rx ?? 0, z: 16, ry: Math.PI };
  if (t < 1.6) { const u = seg(t, 0, 1.6); P.z = lerp(32, 16, u); Object.assign(P, walkPose(u * 14 / 2.6 * Math.PI * 2 * .5 * 2, .5)); P.nod = -.1; }
  else if (t < T.run) {
    P.look = Math.sin(t * 1.3) * .25 * (1 - seg(t, 2.4, 3)); P.nod = -.15;
    if (t > T.on) { const a = ss(seg(t, T.on, T.on + .25)); P.armL = P.armR = [-.3 * a, .3 + .9 * a]; P.nod = -.25; }
    if (t > T.drop) { const u = seg(t, T.drop, T.drop + .5); P.z = 16 + eo(u) * 3; P.lean = -.15; Object.assign(P, u < 1 ? walkPose(-u * Math.PI * 2, .35) : {}); P.armL = P.armR = [-.2, 1.2]; }
  } else {
    const u = seg(t, T.run, T.run + .25); P.ry = lerp(Math.PI, Math.PI * 2, ss(u)); const d = Math.max(0, t - T.run - .12) * (F.runSpeed ?? 11);
    P.z = 19 + d; Object.assign(P, walkPose(d / 3.2 * Math.PI * 2, .95)); P.lean = .28; P.bob *= 1.4;
    if (F.runnerEnd) F.runnerEnd(t, P);
  }
  return P;
}
const runnerAt = F.runner ? t => F.runner(t, { T, walkPose, seg, ss, eo, lerp }) : runnerStd;

// —— camera ——
const shots = F.shots || [[0, T.build0, 'intro'], [T.build0, T.drop, 'build'], [T.drop, T.run, 'drop'], [T.run, T.fin, 'run'], [T.fin, T.card, 'fin'], [T.card, 99, 'card']];
function shake(t, amt) { const f = Math.floor(t * 24); return V(hash(f) - .5, hash(f + 77) - .5, 0).multiplyScalar(amt); }
function beatKick(t) { if (t < T.drop) return 0; const k = (t - T.drop) / BEAT, ph = k - Math.floor(k); return Math.exp(-ph * 9); }
function cam(t) {
  const st = shots.find(s => t >= s[0] && t < s[1]) || shots[shots.length - 1], u = seg(t, st[0], st[1]);
  const R = runnerAt(q(t)), rp = V(R.x, 0, R.z), C = F.center || V(0, 0, -16);
  let c = { pos: null, look: null, fov: 50, focus: null, aper: 700 };
  const custom = F.cam && F.cam(st[2], t, u, { R, rp, C, V, lerp, eio, ss, seg, T });
  if (custom) Object.assign(c, custom);
  else switch (st[2]) {
    case 'intro': c.pos = V(3, 7.5, rp.z + 21).lerp(V(2.5, 7.5, rp.z + 17), eio(u)); c.look = V(0, 6.5, C.z); c.focus = rp.clone().add(V(0, 6, 0)); c.aper = 500; break;
    case 'build': c.pos = V(17, 15, C.z + 30).lerp(V(11, 12, C.z + 25), eio(u)); c.look = V(0, 3.5, C.z); c.fov = 52; c.focus = C.clone().add(V(0, 3, 0)); c.aper = 450; break;
    case 'drop': c.pos = V(-7, 4, C.z + 27).lerp(V(-6, 4.2, C.z + 24), u); c.look = V(0, 6, C.z); c.fov = 54; c.focus = C.clone().add(V(0, 4, 6)); c.aper = 550; c.pos.add(shake(t, beatKick(t) * .7)); break;
    case 'run': c.pos = V(3, 5.5, rp.z + 15); c.look = V(0, 5, rp.z - 6); c.fov = 52; c.focus = rp.clone().add(V(0, 5, 0)); c.aper = 600; c.pos.add(shake(t, .35)); break;
    case 'fin': c.pos = V(-3, 3, rp.z + 10); c.look = V(0, 6, rp.z - 8); c.fov = 58; c.focus = V(0, 5, rp.z - 4); c.pos.add(shake(t, .25)); break;
    default: c.pos = V(0, 21, C.z + 52).lerp(V(0, 22.5, C.z + 58), u); c.look = V(0, 2, C.z - 4); c.fov = 50; c.focus = C.clone(); c.aper = 250;
  }
  camera.position.copy(c.pos); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.look);
  const fc = c.focus || c.look; key.target.position.copy(fc); key.position.copy(fc).add(V(-25, 70, 30)); key.target.updateMatrixWorld();
  const span = F.shadowSpan ?? 45; Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 5, far: 200 }); key.shadow.camera.updateProjectionMatrix();
  post.dof.focus = camera.position.distanceTo(fc); post.dof.aper = c.aper; post.dof.maxCoc = 14;
}

// —— 2D overlay ——
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; const g = ov.getContext('2d');
function brickIcon(x, y, s = 1, col = '#f2cd37') { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.roundRect(0, 8, 58, 26, 5); g.fill();
  g.beginPath(); g.roundRect(7, 0, 18, 10, 3); g.roundRect(33, 0, 18, 10, 3); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 28, 58, 6); g.restore(); }
function wrap(text, font, maxW) { g.font = font; const out = []; let line = ''; for (const w of text.split(' ')) { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; } out.push(line); return out; }
function pop(t, t0) { const u = seg(q(t), t0, t0 + .25); return u < 1 ? .55 + .55 * Math.sin(u * Math.PI * .72) : 1; }
function hook(t) {
  if (t > T.drop + .1) return; const a = 1 - seg(t, T.drop - .1, T.drop + .1), s = pop(t, .05);
  const lines = wrap(F.hook, '400 92px "Lilita One"', W - 120);
  g.save(); g.globalAlpha = a; g.translate(W / 2, 250); g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  lines.forEach((l, i) => { const y = i * 100 - (lines.length - 1) * 50; const hl = F.hookRed && i === lines.length - 1;
    g.lineWidth = 18; g.strokeStyle = '#111'; g.strokeText(l, 0, y); g.fillStyle = hl ? '#ff4b3e' : '#fff'; g.fillText(l, 0, y); });
  g.restore();
}
function pill(text, y, o = {}) {
  const size = o.big ? 110 : 54; g.font = `${o.big ? '400' : '600'} ${size}px ${o.big ? '"Lilita One"' : 'Fredoka'}`;
  const tw = g.measureText(text).width, pw = Math.min(W - 40, tw + (o.big ? 120 : 160)), ph = o.big ? 150 : 100, x = (W - pw) / 2;
  g.save(); const s = pop(o.t, o.t0); g.translate(W / 2, y + ph / 2); g.scale(s, s); g.translate(-W / 2, -(y + ph / 2));
  g.fillStyle = o.big ? 'rgba(205,30,20,.92)' : 'rgba(18,20,26,.72)'; g.beginPath(); g.roundRect(x, y, pw, ph, ph / 2); g.fill();
  if (!o.big) brickIcon(x + 32, y + 33, 1, '#f2cd37');
  g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = o.big ? 'center' : 'left'; g.fillText(text, o.big ? W / 2 : x + 112, y + ph / 2 + 3); g.restore();
}
function logo(cx, cy, a) {
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '400 150px "Lilita One"'; const tw = g.measureText('BACKROOMS').width;
  for (let i = 0; i < 8; i++) { g.fillStyle = '#f2cd37'; g.beginPath(); g.roundRect(cx - tw / 2 + i * tw / 8 + tw / 32, cy - 112, tw / 16, 22, 6); g.fill(); }
  g.lineWidth = 22; g.strokeStyle = '#1b1406'; g.strokeText('BACKROOMS', cx, cy); g.fillStyle = '#f2cd37'; g.fillText('BACKROOMS', cx, cy);
  g.font = '400 70px "Lilita One"'; const w2 = g.measureText('ESCAPE DENIED').width + 70; g.fillStyle = '#c91a09'; g.beginPath(); g.roundRect(cx - w2 / 2, cy + 70, w2, 96, 14); g.fill();
  g.fillStyle = '#fff'; g.fillText('ESCAPE DENIED', cx, cy + 120); g.restore();
}
function hud(t) {
  g.clearRect(0, 0, W, H); hook(t);
  for (const L of F.lines) if (t >= L[0] && t < L[1] && t < T.card) { const big = L[2] === 'RUN!' || L[3] === 'big'; pill(L[2], big ? H * .5 - 75 : H - 420, { big, t, t0: L[0] }); }
  if (t >= T.card) {
    const a = ss(seg(t, T.card, T.card + .4)); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(12,10,4,${.55 * a})`); gr.addColorStop(1, `rgba(12,10,4,${.9 * a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
    const nm = wrap(F.title, '400 84px "Lilita One"', W - 120); g.fillStyle = '#fff'; nm.forEach((l, i) => g.fillText(l, W / 2, 430 + i * 92));
    g.font = '600 44px Fredoka'; g.fillStyle = '#f2cd37'; g.fillText(F.sub || 'ANOMALY', W / 2, 430 + nm.length * 92 + 10); g.restore();
    logo(W / 2, H * .5 + 60, ss(seg(t, T.card + .25, T.card + .6)) * pop(t, T.card + .25));
    if (t > T.card + .7) { const s = pop(t, T.card + .7), y = H * .5 + 330; g.save(); g.translate(W / 2, y); g.scale(s, s);
      g.font = '400 76px "Lilita One"'; const w3 = g.measureText('PLAY FREE ON ROBLOX').width + 110; g.fillStyle = '#23a24d'; g.beginPath(); g.roundRect(-w3 / 2, -62, w3, 124, 62); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PLAY FREE ON ROBLOX', 0, 4); g.restore(); }
  }
}

// —— frame ——
function render(t0) {
  const t = q(t0);
  const R = runnerAt(t); runner.pose(R); runner.root.visible = R.vis !== false;
  for (const O of OBJ) { placeParts(t, O); const m = O.o.move ? O.o.move(t, { T, R, BEAT, seg, ss, eo, lerp, back, O }) : null;
    const h = O.o.home; O.g.position.set(m?.x ?? h[0], m?.y ?? 0, m?.z ?? h[1]); O.g.rotation.y = m?.ry ?? h[2] ?? 0; if (m?.piv !== undefined) O.piv.rotation.y = m.piv; if (m?.pivx !== undefined) O.piv.rotation.x = m.pivx; }
  const on = F.onAt ?? T.on;
  for (const G of glowMats) G.m.emissiveIntensity = (G.o.on ?? on) <= t ? (G.o.gi ?? 3) * (G.o.flick ? .75 + .25 * hash(Math.floor(t * 12)) : 1) : 0;
  const flick = t > on - .15 && t < on + .2 ? (hash(Math.floor(t0 * 24)) > .5 ? .25 : 1) : 1, dark = t > T.out ? .12 : 1;
  for (const a of areas) a.intensity = 7 * flick * dark; key.intensity = 2.2 * flick * dark; hemi.intensity = .55 * flick * (t > T.out ? .35 : 1);
  for (const p of panels) p.emissiveIntensity = 2.2 * flick * dark;
  scene.environmentIntensity = .38 * (t > T.out ? .4 : 1);
  if (F.frame) F.frame(t, { OBJ, R, T, scene });
  cam(t0); post.composer.render(); hud(t0);
}
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  const cl = []; for (const O of OBJ) if (!O.o.prebuilt) for (const P of O.parts) cl.push(P.tl);
  cl.sort((a, b) => a - b); let last = -1; for (const c of cl) if (c - last > .028) { add('click', c, { v: .9 }); last = c; }
  add('on', F.onAt ?? T.on); add('drop', T.drop); if (!F.noRun) add('run', T.run); add('fin', T.fin); add('out', T.out); add('card', T.card);
  for (const e of F.events ? F.events(T, BEAT) : []) add(e[0], e[1], e[2] || {});
  let lastS = null; for (let f = 0; f < T.dur * 12; f++) { const tt = f / 12; if (tt > T.card) break; const R = runnerAt(tt); const l = R.legs?.[0] ?? 0, s = Math.sign(l); if (lastS !== null && s && s !== lastS && Math.abs(l) > .05) add('step', tt, { v: .6 }); if (s) lastS = s; }
  return ev.sort((a, b) => a.t - b.t);
}
window.render = render; window.DUR = T.dur; window.EV = events(); window.BEAT = BEAT; window.TDROP = T.drop;
await document.fonts.load('400 92px "Lilita One"'); await document.fonts.load('600 54px Fredoka');
render(parseFloat(QS.get('t') ?? '3'));
window.READY = true;
