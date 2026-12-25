// Dinosaurs on a stage: they stand on the ground, walk to a place, turn, talk and make the ground shake a little.
import { THREE, camera, tween, ease, wait } from './world.js';
import { makeDino, release, roar as roarMove } from './dino.js';
import { ground, WATER } from './land.js';
import { talking } from './voice.js';
import { sfx } from './sfx.js';
import { BY } from './data.js';
/** A dinosaur faces +x. This is the turn that makes it look along (dx, dz). */
export const facing = (dx, dz) => Math.atan2(-dz, dx);
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return (a < 0 ? a + 2 * Math.PI : a) - Math.PI; };
export function place(g, x, z, a = g.rotation.y) { g.position.set(x, ground(x, z), z); g.rotation.y = a; return g; }
/** The x where the view ends, at the depth z: side -1 = left, 1 = right. */
export function edge(side, z) { const v = new THREE.Vector3(side, 0, .5).unproject(camera).sub(camera.position); return camera.position.x + v.x * (z - camera.position.z) / v.z; }
/** A cut like in a film: the screen gets dark for a moment, and everybody stands somewhere else. */
export async function swap(fn) { const v = document.getElementById('veil'); v.classList.add('on'); await wait(300); await fn(); await wait(80); v.classList.remove('on'); await wait(120); }
const HURRY = 1.7;
export function troupe(root) {
  let quietT = 0;
  const list = [], T = {
    list, speaker: null, loud: .45,
    add(id, o, x, z, a = 0) { const g = place(makeDino(id, o), x, z, a); g.userData.s.still = true; root.add(g); list.push(g); return g; },
    remove(g) { const i = list.indexOf(g); if (i >= 0) list.splice(i, 1); release(g); if (T.speaker === g) T.speaker = null; },
    /** Walks there and then turns to a (if given). pace: 1 = a stroll like in the valley, up to 1.7 = in a hurry. Far ways take their time: start closer instead of going faster. */
    go: (g, x, z, a = null, pace = 1) => new Promise(done => { g.userData.goal = { x, z, a, pace: Math.min(HURRY, pace), done, left: 9e9 }; }),
    turn: (g, a, pace = 1) => new Promise(done => { g.userData.goal = { a, pace: Math.min(HURRY, pace), done }; }),
    stop(g) { g.userData.goal = null; g.userData.s.walk = 0; g.userData.v = 0; },
    /** Comes to its place (x, z) in about this many seconds. It starts behind the place and walks the way it will look, so it does not have to turn. */
    enter(g, x, z, a, secs = 2.4, far = 6) { const u = g.userData, d = Math.min(far, u.speed(1.5) * secs); place(g, x - Math.cos(a) * d, z + Math.sin(a) * d, a); u.s.walk = 1; u.s.pace = 1.5; for (let i = 0; i < 12; i++) u.tick(.06, i * .06); u.v = u.speed(1.5); return T.go(g, x, z, a, 1.5); },
    /** Walks out of the view to one side and is gone. Takes as long as it takes. */
    leave(g, side = 1, back = 2.5) { const u = g.userData, z = g.position.z - back; return T.go(g, edge(side, z) + side * (u.len * .55 + Math.abs(u.mid)), z, null, HURRY).then(() => { if (list.includes(g)) T.remove(g); }); },
    /** Whoever is not there yet slides the rest of the way: [dinosaur, x, z, turn]. */
    settle(all) { const now = all.map(([g]) => [g.position.x, g.position.z, g.rotation.y]); all.forEach(([g]) => T.stop(g)); return tween(300, k => all.forEach(([g, x, z, a], i) => { const n = now[i]; place(g, n[0] + (x - n[0]) * k, n[1] + (z - n[1]) * k, n[2] + (a - n[2]) * k); })); },
    /** Opens the mouth, shakes, and makes its own sound. */
    roar(g, v = 1) { const u = g.userData; if (u.baby) { sfx.baby(); return tween(500, k => { u.s.open = Math.sin(k * Math.PI) * .9; }); } return roarMove(g, tween, sfx.roar(u.id, v)); },
    update(dt, t) {
      quietT -= dt; const many = list.reduce((n, g) => n + (g.userData.s.walk && !g.userData.baby ? 1 : 0), 0);
      for (const g of list) {
        const u = g.userData, q = u.goal; u.s.talk = talking && T.speaker === g;
        if (q) {
          const dx = (q.x ?? g.position.x) - g.position.x, dz = (q.z ?? g.position.z) - g.position.z, d = Math.hypot(dx, dz), there = q.x === undefined || d < .22 || (d < .8 && d > q.left + .01); u.s.pace = q.pace; q.left = d;
          const want = there ? q.a ?? g.rotation.y : facing(dx, dz), off = wrap(want - g.rotation.y), step = Math.min(Math.abs(off), dt * 2.4 * (1 + (q.pace - 1) * .4) * Math.max(.7, Math.min(1.3, 7 / u.size)) * (Math.abs(off) > .6 ? 1 : .35 + Math.abs(off))); g.rotation.y += Math.sign(off) * step;
          if (there) { if (q.x !== undefined) { delete q.x; delete q.z; } u.s.walk = Math.abs(off) > .12 ? .55 : 0; if (Math.abs(off) < .06) { u.goal = null; u.s.walk = 0; q.done(); } }
          else u.s.walk = Math.abs(off) > 1 ? .5 : 1;
        }
        const n = u.steps; u.tick(dt, t);
        // the ground shakes a little under the heavy ones; the small ones walk without a sound, and a group never drums
        const heavy = u.baby ? 0 : BY[u.id]?.len ?? u.size; if (u.steps !== n && heavy > 3.4 && quietT <= 0) { quietT = .15; sfx.foot(Math.min(1, heavy / 9) * .55 * T.loud / Math.sqrt(Math.max(1, many / 2)), 1.35 - Math.min(.6, heavy / 16)); }
        // the body goes as far as the foot on the ground pushes it, without a jerk from one foot to the next
        if (dt > 0 && u.moved >= 0) u.v = (u.v ?? 0) + (u.moved / dt - (u.v ?? 0)) * Math.min(1, dt * 10);
        if (q && u.s.walk) { const a = g.rotation.y, m = (u.v ?? 0) * dt * (q.x === undefined ? .15 : 1); g.position.x += Math.cos(a) * m; g.position.z -= Math.sin(a) * m; g.position.y = ground(g.position.x, g.position.z); }
      }
    },
  };
  return T;
}
/** One hop: bend the legs, fly, land. */
export async function hop(g, x, y, z, high = 1.35) {
  const p = g.position, a = p.clone(), s = g.userData.s, d = facing(x - a.x, z - a.z), t0 = g.rotation.y; await tween(170, k => { s.crouch = k; g.rotation.y = t0 + wrap(d - t0) * k; }); sfx.hop();
  await tween(520, k => { s.crouch = Math.max(0, 1 - k * 5); s.stretch = Math.sin(k * Math.PI) * .8; p.set(a.x + (x - a.x) * k, a.y + (y - a.y) * k + high * 4 * k * (1 - k), a.z + (z - a.z) * k); }, ease.line); s.stretch = 0; tween(260, k => { s.crouch = Math.sin(k * Math.PI) * .8; });
}
/** A ring on the water. */
export function ripple(root, x, z, r, v = 1, mute = false) {
  if (!mute) sfx.splash(.35 + .4 * v); const m = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, WATER + .03, z); m.renderOrder = 2; root.add(m);
  tween(1100, k => { m.scale.setScalar(r * (1 + 1.5 * k)); m.material.opacity = .7 * (1 - k); }, ease.out).then(() => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); });
}
/** Drags a thing in front of everything: it follows the finger in a plane that faces the camera. */
export function follow(camera, o, x, y, W, H, near) {
  const v = new THREE.Vector3(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(camera).sub(camera.position).normalize(), f = camera.getWorldDirection(new THREE.Vector3()); o.position.copy(camera.position).addScaledVector(v, near / v.dot(f));
}
