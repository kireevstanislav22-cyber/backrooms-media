// brick-built runner in an orange hazmat suit (no minifigure silhouette: columns of 1x1 bricks, 2x2 torso, round-brick arms, round helmet)
import * as THREE from 'three';
import { COL, BRICK, PLATE, brick, plate, mesh, roundGeo, plastic } from './bricks.js';
export const HIP = PLATE + 2 * BRICK, SHOULDER = HIP + PLATE + 2 * BRICK, ARM_L = 3 * BRICK;
export function makeRunner(suit = '#fe8a18') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legs = [-.5, .5].map(x => { const g = new THREE.Group(); g.position.set(x, HIP, 0); body.add(g);
    for (let i = 0; i < 2; i++) { const b = brick(1, 1, suit); b.position.y = -HIP + PLATE + i * BRICK; g.add(b); }
    const f = plate(1, 2, COL.black); f.position.set(0, -HIP, .3); g.add(f); return g; });
  const hip = plate(2, 2, COL.dgray); hip.position.y = HIP; body.add(hip);
  for (let i = 0; i < 2; i++) { const b = brick(2, 2, suit); b.position.y = HIP + PLATE + i * BRICK; body.add(b); }
  const stripe = plate(2, 2, '#f4f4f1', { tile: true }); stripe.scale.set(1.02, .5, 1.02); stripe.position.y = HIP + PLATE + BRICK * 1.15; body.add(stripe);
  const pack = brick(2, 1, COL.yellow); pack.position.set(0, HIP + PLATE + .2, -1.5); body.add(pack);
  const arms = [-1.5, 1.5].map(x => { const g = new THREE.Group(); g.position.set(x, SHOULDER - .1, 0); body.add(g);
    for (let i = 0; i < 3; i++) { const b = mesh(roundGeo(.5), i ? suit : COL.black); b.position.y = -ARM_L + i * BRICK; g.add(b); }
    return { g }; });
  const collar = plate(2, 2, COL.dgray); collar.position.y = SHOULDER; body.add(collar);
  const head = new THREE.Group(); head.position.set(0, SHOULDER + PLATE, 0); body.add(head);
  const helm = mesh(roundGeo(1, BRICK * 2), suit); helm.scale.set(1.12, 1, 1.12); head.add(helm);
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.17, 1.3, 40, 1, true, -1.0, 2.0),
    new THREE.MeshPhysicalMaterial({ color: '#10161f', roughness: .05, metalness: .3, clearcoat: 1, envMapIntensity: 1.8, side: THREE.DoubleSide }));
  visor.position.y = BRICK; head.add(visor);
  root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  function pose(p) {
    root.position.set(p.x, p.y ?? 0, p.z); root.rotation.y = p.ry ?? 0;
    body.position.y = p.bob ?? 0; body.rotation.x = p.lean ?? 0;
    legs[0].rotation.x = p.legs?.[0] ?? 0; legs[1].rotation.x = p.legs?.[1] ?? 0;
    const aL = p.armL ?? [0, .06], aR = p.armR ?? [0, .06];
    arms[0].g.rotation.set(aL[0], 0, -aL[1]); arms[1].g.rotation.set(aR[0], 0, aR[1]);
    head.rotation.set(p.nod ?? 0, p.look ?? 0, 0);
  }
  return { root, pose };
}
export function walkPose(phi, amp = .55) { const s = Math.sin(phi);
  return { legs: [s * amp, -s * amp], armL: [-s * amp * .7, .08], armR: [s * amp * .7, .08], bob: Math.abs(Math.cos(phi)) * .2 }; }
