// The tall ginkgo at home. Ginkgos are older than the dinosaurs, and only the brachiosaurus is tall enough to eat from this one: its branches bend when it pulls, the leaves come off, and new ones grow.
import * as THREE from './vendor/three.js';
import { Plant, leafMat, ground } from './land.js';
const { sin, cos, PI, min, max, hypot, sqrt, exp } = Math, mix = (a, b, t) => a + (b - a) * t, v3 = (...a) => new THREE.Vector3(...a);
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, keep = o => { o.userData.keep = true; return o; };

/* ---------- the picture: left a bunch of leaves, right one leaf ---------- */
function picture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.lineCap = 'round';
  const leaf = (px, py, a, r, h, s, l) => {
    x.save(); x.translate(px, py); x.rotate(a); x.strokeStyle = `hsl(${h - 8},${s}%,${l + 6}%)`; x.lineWidth = r * .05; x.beginPath(); x.moveTo(0, r * .45); x.quadraticCurveTo(r * .06, r * .2, 0, 0); x.stroke();
    const g = x.createLinearGradient(0, 0, 0, -r); g.addColorStop(0, `hsl(${h + 6},${s}%,${l - 9}%)`); g.addColorStop(1, `hsl(${h - 6},${s + 6}%,${l + 7}%)`); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0);
    x.quadraticCurveTo(-r * .3, -r * .18, -r * .66, -r * .52); x.quadraticCurveTo(-r * .62, -r * .78, -r * .42, -r * .9); x.quadraticCurveTo(-r * .3, -r * .92, -r * .22, -r * 1.0); x.quadraticCurveTo(-r * .1, -r * 1.02, -r * .03, -r * .94); x.lineTo(0, -r * .62); x.lineTo(r * .04, -r * .95); x.quadraticCurveTo(r * .12, -r * 1.03, r * .24, -r * .99); x.quadraticCurveTo(r * .32, -r * .9, r * .44, -r * .89); x.quadraticCurveTo(r * .64, -r * .76, r * .66, -r * .5); x.quadraticCurveTo(r * .3, -r * .18, 0, 0); x.fill();
    x.strokeStyle = `hsla(${h - 14},${s}%,${l + 16}%,.55)`; x.lineWidth = max(1, r * .014); for (let i = -5; i <= 5; i++) { if (!i) continue; const q = i / 5 * .86; x.beginPath(); x.moveTo(0, -r * .04); x.quadraticCurveTo(sin(q) * r * .4, -cos(q) * r * .42, sin(q) * r * .8, -cos(q) * r * .84); x.stroke(); } x.restore();
  };
  // a twig with five side twigs, and at the ends of each the fan shaped leaves in little bunches with air between them
  const tuft = (px, py, a, k) => { for (let i = 0; i < 6; i++) { const q = a + (i - 2.5) * .62 + (rnd() - .5) * .35; leaf(px + sin(q) * 17 * k, py - cos(q) * 17 * k, q, (46 + 12 * rnd()) * k, 80 + rnd() * 20, 48 + rnd() * 10, 24 + rnd() * 24); } };
  x.strokeStyle = 'hsl(32,28%,30%)'; const twig = (ax, ay, a, l, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + sin(a) * l, ay - cos(a) * l); x.stroke(); return [ax + sin(a) * l, ay - cos(a) * l]; }, ends = []; twig(256, 500, 0, 380, 9);
  for (const [y, a, l] of [[430, -1.15, 150], [410, 1.2, 150], [320, -1.05, 165], [300, 1.1, 165], [210, -.85, 135], [190, .9, 135], [150, 0, 40]]) { const [ex, ey] = twig(256, y, a, l, 5), m = .55; ends.push([256 + (ex - 256) * m, y + (ey - y) * m, a, .85], [ex, ey, a, 1]); } ends.push([256, 380, .4, .9], [256, 270, -.5, .95], [256, 200, .3, .9]);
  for (const e of ends) { x.strokeStyle = 'hsl(32,28%,30%)'; tuft(...e); }
  leaf(768, 400, 0, 290, 84, 54, 46); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return keep(t);
}

/* ---------- the shapes ---------- */
/** A branch along the points, round in every direction. */
function limb(P, pts, rs, n, c) {
  const at = P.p.length / 3, m = pts.length, D = v3(), S = v3(), U = v3(), a = v3(), b = v3(); pts.forEach((p, i) => { D.subVectors(b.set(...pts[min(m - 1, i + 1)]), a.set(...pts[max(0, i - 1)])).normalize(); S.set(D.y, -D.x, 0); if (S.lengthSq() < .01) S.set(0, 0, 1).cross(D); S.normalize(); U.crossVectors(D, S); for (let k = 0; k <= n; k++) { const q = k / n * 2 * PI, X = cos(q), Y = sin(q), N = [S.x * X + U.x * Y, S.y * X + U.y * Y, S.z * X + U.z * Y]; P.v(p.map((o, j) => o + N[j] * rs[i] * (1 + .07 * (k % 2))), N, [k / n, i / m], c(i / (m - 1), k)); } });
  for (let i = 0; i < m - 1; i++) for (let k = 0; k < n; k++) { const q = at + i * (n + 1) + k, r = q + n + 1; P.i.push(q, q + 1, r, q + 1, r + 1, r); }
}
/** A card with leaves. o = the way it looks, N = the light falls on it as if it were part of a round bush. */
function card(P, p, o, N, size, c, w, one = false) {
  const X = v3(rnd() - .5, rnd() - .5, rnd() - .5).cross(o).normalize(), Y = v3().crossVectors(o, X), at = P.p.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.v([0, 1, 2].map(k => p.getComponent(k) + (X.getComponent(k) * i + Y.getComponent(k) * j) * size / 2), N.toArray(), [(i + 1) / 4 * .98 + .005 + (one ? .5 : 0), (j + 1) / 2 * .98 + .01], c, w); P.i.push(at, at + 1, at + 2, at, at + 2, at + 3);
}
const ball = () => { const y = rnd() * 2 - 1, a = rnd() * 2 * PI, r = sqrt(1 - y * y); return v3(cos(a) * r, y, sin(a) * r); };
// the bushes of leaves at the ends of the branches: x, y, z, size. The side of -x stays open, there the brachiosaurus eats.
const PUFFS = [[.2, 11.9, 0, 1.55], [-1.35, 10.9, -1.1, 1.3], [1.5, 11.1, .9, 1.45], [-.7, 10.7, 1.6, 1.3], [1.3, 10.9, -1.5, 1.4], [2.5, 9.6, -.3, 1.4], [.5, 9.5, 2.3, 1.35], [.3, 9.6, -2.3, 1.35], [-1.2, 9.2, -.4, 1.2], [2.1, 8.3, 1.6, 1.15], [1.9, 8.2, -1.8, 1.15], [-.6, 8.1, 1.5, 1.05], [-.5, 8, -1.7, 1.05]];
let kit = null;
function shapes() {
  if (kit) return kit; const map = picture(), leaf = keep(leafMat(map, { alphaTest: .4 })), bark = keep(leafMat(null, { color: 0x85715c, roughness: 1, side: THREE.FrontSide }));
  const T = new Plant(), fur = (t, k) => .62 + .42 * (k % 2) + .08 * sin(k * 2.7 + t * 9), fork = [.08, 5.1, .02]; limb(T, [[0, -.8, 0], [0, 0, 0], [-.02, .5, 0], [.05, 1.6, .03], [-.03, 3.2, .05], fork, [.12, 6.6, 0], [.16, 8.6, .03], [.2, 11.4, 0]], [1.15, .86, .64, .54, .49, .46, .33, .22, .06], 18, fur);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .4; limb(T, [[cos(a) * .3, .75, sin(a) * .3], [cos(a) * .72, .22, sin(a) * .72], [cos(a) * 1.35, -.12, sin(a) * 1.35]], [.2, .19, .06], 7, fur); }      // roots
  for (const [x, y, z] of PUFFS.slice(1)) { const s = mix(4.9, 7.4, max(0, (y - 8) / 3)); limb(T, [[.1, s, .02], [x * .3, s + (y - s) * .45, z * .3], [x * .66, s + (y - s) * .78, z * .66], [x, y, z]], [.24, .17, .11, .04], 8, fur); }
  const L = new Plant(), mid = v3(.4, 9.6, 0); for (const [x, y, z, r] of PUFFS) { const n = Math.round(27 * r * r); for (let i = 0; i < n; i++) { const o = ball(), e = .35 + .65 * sqrt(rnd()), p = v3(x, y, z).addScaledVector(o, r * e), N = o.clone().multiplyScalar(.6).addScaledVector(p.clone().sub(mid).normalize(), .6).add(v3(0, .35, 0)).addScaledVector(ball(), .45).normalize(), c = (.5 + .5 * e) * (.72 + .4 * max(0, o.y * .6 + .4)) * (.85 + .3 * rnd()); card(L, p, o.clone().add(ball().multiplyScalar(.9)).normalize(), N, 1.15 + .45 * rnd(), c, 1); } }
  const B = new Plant(); for (let i = 0; i < 11; i++) { const o = ball(), p = o.clone().multiplyScalar(.26); card(B, p, ball(), o.clone().add(v3(0, .5, .3)).normalize(), .9 + .25 * rnd(), .9 + .25 * rnd(), .6); }
  const F = new Plant(); card(F, v3(), v3(0, 0, 1), v3(0, .8, .6), .42, 1, 0, true);
  return kit = { leaf, bark, trunk: keep(T.geo()), crown: keep(L.geo()), bunch: keep(B.geo()), one: keep(F.geo()) };
}

/** at: the place [x, z]. bites: where the mouth comes to in the scene, one point for every branch that hangs out. */
export function makeTree({ at, bites }) {
  const K = shapes(), group = new THREE.Group(), crown = new THREE.Group(), y0 = ground(...at), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = v3(), V = v3(), W = v3(), ONE = v3(1, 1, 1); group.position.set(at[0], y0, at[1]); group.add(crown);
  // everything here is an InstancedMesh, also what is there only once: a material that is shared with a plain Mesh is prepared again for every picture
  const many = (geo, mat, n, to) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) m.setMatrixAt(i, M.identity()); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; to.add(m); return m; };
  many(K.trunk, K.bark, 1, group); many(K.crown, K.leaf, 1, crown);
  const boughs = bites.map((p, i) => {
    const tip = p.clone().sub(group.position), from = PUFFS.slice(1).map(q => v3(q[0], q[1], q[2])).sort((a, b) => a.distanceTo(tip) - b.distanceTo(tip))[0].lerp(v3(.3, tip.y - .9, 0), .25), d = tip.clone().sub(from), P = new Plant(), side = v3(-d.z, 0, d.x).normalize(); limb(P, [0, .3, .6, .85, 1].map(t => d.clone().multiplyScalar(t).add(v3(0, sin(t * PI) * .3, 0)).toArray()), [.12, .09, .065, .045, .02], 7, (t, k) => .7 + .35 * (k % 2));
    const g = new THREE.Group(); g.position.copy(from); crown.add(g); many(P.geo(), K.bark, 1, g); const at = [d.clone(), d.clone().multiplyScalar(.8).addScaledVector(side, .42).add(v3(0, .3, 0)), d.clone().multiplyScalar(.72).addScaledVector(side, -.42).add(v3(0, .05, 0))], leaves = many(K.bunch, K.leaf, 3, g);
    return { g, leaves, at, drawn: [], grown: [1, 1, 1], next: [0, 0, 0], k: 0, cur: d.clone(), vel: v3(), aim: null, i };
  });
  const held = many(K.bunch, K.leaf, 1, group); held.visible = false; let hold = null, sway = 0, swing = 0, last = -1;
  const fall = many(K.one, K.leaf, 30, group), bits = Array.from({ length: 30 }, () => ({ on: 0, p: v3(), s: 0, a: 0 })); fall.castShadow = false;
  /** Leaves that come loose and float down. p: a point as seen from the tree. */
  const drop = (p, n, r) => { for (const b of bits) { if (n <= 0) break; if (b.on > 0) continue; n--; b.on = 9; b.p.copy(p).add(ball().multiplyScalar(r)); b.a = Math.random() * 6.3; b.v = .8 + Math.random() * .6; b.s = .8 + Math.random() * .5; b.lie = 0; } };
  const tree = {
    group, boughs, at, r: 3.4, top: v3(at[0] + .3, y0 + 9.8, at[1]),
    /** The branch with the most leaves, not the same one twice. -1: all eaten. */
    pick() { const l = boughs.map(b => b.grown.filter(q => q > .95).length + (b.i === last ? -.5 : 0)), m = max(...l); return last = m > 0 ? l.indexOf(m) : -1; },
    /** The mouth closes round a bunch: the branch follows it. mouth() -> point in the scene. */
    grab(i, mouth) { const b = boughs[i]; b.k = b.grown.findIndex(q => q > .95); if (b.k < 0) b.k = 0; b.cur.copy(b.at[b.k]); b.vel.set(0, 0, 0); b.aim = mouth; },
    /** The bunch comes off and stays in the mouth; the branch springs back. */
    tear(i) { const b = boughs[i]; if (!b.aim) return; hold = { mouth: b.aim, t: 0 }; held.visible = true; b.aim = null; b.grown[b.k] = 0; b.next[b.k] = 28 + Math.random() * 14; V.copy(b.at[b.k]).sub(b.cur).multiplyScalar(5); b.vel.copy(V).add(v3(0, 2.4, 0)); swing += .5; drop(W.copy(b.g.position).add(b.cur), 6, .7); },
    let() { for (const b of boughs) b.aim = null; },
    /** Somebody touches the tree. */
    shake() { swing += 1.6; for (const b of boughs) b.vel.add(ball().multiplyScalar(3)); drop(v3(0, 9, 0), 14, 2.6); },
    update(dt, t) {
      swing += -sway * 60 * dt - swing * 3 * dt; sway += swing * dt; crown.rotation.set(sway * .025, 0, sway * .05);
      for (const b of boughs) {
        const rest = b.at[b.k]; if (b.aim) { V.copy(b.aim()); crown.updateWorldMatrix(true, false); crown.worldToLocal(V).sub(b.g.position); b.cur.lerp(V, 1 - exp(-dt * 16)); } else { V.subVectors(rest, b.cur); b.vel.addScaledVector(V, 95 * dt).multiplyScalar(exp(-dt * 4.2)); b.cur.addScaledVector(b.vel, dt); }
        b.g.quaternion.setFromUnitVectors(V.copy(rest).normalize(), W.copy(b.cur).normalize()); b.g.scale.setScalar(max(.8, min(1.3, b.cur.length() / rest.length())));
        b.grown.forEach((q, i) => { if (b.next[i] > 0) b.next[i] -= dt; else if (q < 1) b.grown[i] = min(1, q + dt / 7); if (b.drawn[i] === b.grown[i]) return; const s = max(.001, b.drawn[i] = b.grown[i]); b.leaves.setMatrixAt(i, M.compose(b.at[i], Q.identity(), S.setScalar(s))); b.leaves.instanceMatrix.needsUpdate = true; });
      }
      if (hold) { hold.t += dt; const s = 1 - max(0, (hold.t - .35) / .95); if (s <= .02) { hold = null; held.visible = false; } else { V.copy(hold.mouth()).sub(group.position); held.setMatrixAt(0, M.compose(V, Q.setFromAxisAngle(ONE, .9), S.setScalar(s * .95))); held.instanceMatrix.needsUpdate = true; } }
      const some = bits.some(b => b.on > 0); if (some || fall.visible) bits.forEach((b, i) => { if (b.on > 0) { b.on -= dt; const gy = ground(b.p.x + at[0], b.p.z + at[1]) - y0 + .06; if (b.p.y > gy) { b.p.y = max(gy, b.p.y - b.v * dt); b.p.x += cos(t * 2.3 + b.a) * .8 * dt; b.p.z += sin(t * 1.9 + b.a) * .6 * dt; } else { b.lie += dt; if (b.lie > 2.5) b.on = min(b.on, .5); } } const f = b.p.y > .3 && !b.lie, s = b.on > 0 ? b.s * min(1, b.on * 2) : 0; fall.setMatrixAt(i, M.compose(b.p, Q.setFromEuler(E.set(f ? sin(t * 2.6 + b.a) * 1.1 : -1.5, b.a, f ? cos(t * 2.1 + b.a) * .9 : 0)), S.setScalar(max(.0001, s)))); fall.instanceMatrix.needsUpdate = true; }); fall.visible = some;      // only what has changed is sent to the graphics chip
    },
  }; tree.update(0, 0); return tree;
}
const E = new THREE.Euler();
