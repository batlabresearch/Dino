// Dinosaurs the child made: a body, colours, a pattern, and dabs of paint that stay on the skin.
import { makeDino, BODY } from './dino.js';
import * as THREE from './vendor/three.js';
export const INKS = [['red', 0xe0352b], ['orange', 0xf08a24], ['yellow', 0xf7cf2d], ['green', 0x4aa84a], ['blue', 0x2f7fd0], ['purple', 0x8a55c0], ['pink', 0xf07fb0], ['brown', 0x7d5233], ['white', 0xf6f2e8], ['black', 0x33302f]];
const C = new THREE.Color(), D = new THREE.Color(), hex = c => '#' + c.getHexString();
/** Colours for the whole body from one colour for the skin and one for the pattern. */
export function lookOf({ skin = 3, ink = 1, kind = 0 }) {
  const a = INKS[skin][1], b = INKS[ink][1], belly = hex(C.set(a).lerp(D.set(0xfff3dc), .55)), mark = kind ? b : hex(C.set(a).multiplyScalar(.6)); return { back: a, belly, mark, acc: b, iris: 0xf0a81e, pat: [kind, 13, kind ? .9 : 0, [.6, .6, .8, .5][kind]] };
}
/** One dab: every point of the skin near it takes the colour. p is a place on the resting body. Seen from one side only. */
export function dab(g, [x, y, z, c, r]) {
  const geo = g.userData.meshes.live.geometry, P = geo.attributes.position.array, A = geo.attributes.paint, T = A.array, X = geo.attributes.aux.array, r2 = r * r; C.set(INKS[c][1]); const R = Math.round(C.r * 255), G = Math.round(C.g * 255), B = Math.round(C.b * 255);
  for (let i = 0, k = 0, n = P.length / 3; i < n; i++, k += 3) { const dx = P[k] - x, dy = P[k + 1] - y, dz = P[k + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d > r2 || X[i * 4] > 0 && X[i * 4] !== 9 && X[i * 4] !== 10 && X[i * 4] < 12) continue; const q = 1 - d / r2, a = Math.min(1, q * 2.4), j = i * 4, o = T[j + 3] / 255, m = a + o * (1 - a); if (!m) continue; for (const [e, v] of [[0, R], [1, G], [2, B]]) T[j + e] = (v * a + T[j + e] * o * (1 - a)) / m; T[j + 3] = m * 255; }
  A.needsUpdate = true;
}
const Q = 400;          // dabs are saved as whole numbers
export const pack = l => l.flatMap(([x, y, z, c, r]) => [Math.round(x * Q), Math.round(y * Q), Math.round(z * Q), c, Math.round(r * Q)]);
export const unpack = a => { const l = []; for (let i = 0; i + 4 < a.length; i += 5) l.push([a[i] / Q, a[i + 1] / Q, a[i + 2] / Q, a[i + 3], a[i + 4] / Q]); return l; };
export function makeOwn(m, size) { const g = makeDino(BODY[m.base] ? m.base : 'tyrannosaurus', { size, look: lookOf(m), paint: true }); for (const d of unpack(m.dabs ?? [])) if (INKS[d[3]]) dab(g, d); return g; }
