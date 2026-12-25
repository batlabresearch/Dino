// The end of every day looks the same: night comes to the valley, the dinosaurs lie down to a lullaby, and the light goes down.
import { THREE, define, camera, fit, tween, wait, el, toScreen, W, H } from './world.js';
import { land } from './land.js';
import { troupe } from './actors.js';
import { spot } from './dino.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S } from './store.js';
import { DINOS, OFFSCREEN, TX } from './data.js';
import { icon } from './icons.js';
// where each one sleeps: x, z, and the way it looks; the big ones at the back
const BED = { brachiosaurus: [2.4, -6, -.25], spinosaurus: [-7.8, -3.6, -.2], tyrannosaurus: [-.4, 4.2, -.22], parasaurolophus: [-9, .6, -.35], triceratops: [-1.4, -.9, -.45], stegosaurus: [5.9, 1.2, 3.7], ankylosaurus: [-7, 4.6, -.3], pachycephalosaurus: [10.2, -3.4, 3.5], velociraptor: [7.6, 5, 3.8] };
define('bedtime', ({ locked = false, again = false }, { root, finish }) => {
  const Z = 3; land.focus(0, Z, 14); land.night(again ? 1 : .55); ambient('night', .55); const cast = troupe(root), list = DINOS.map(d => { const [bx, bz, a] = BED[d.id], x = W > H ? bx : bx * .66, z = W > H ? bz : bz * 2 - 1, g = cast.add(d.id, { size: 3.1 + d.len * .3 }, x, z + Z, a); g.userData.s.sleep = again ? 1 : 0; if (again) for (let i = 0; i < 60; i++) g.userData.tick(.1, i * .1); return g; });
  const cam = () => { const wide = W > H, d = fit(wide ? 21 : 15.5, wide ? 10.5 : 17); camera.position.set(0, 1.6 + d * .3, Z + 2 + d * .95); camera.lookAt(0, wide ? 1.6 : 1.4, Z - 1); camera.updateMatrixWorld(); }; cam();
  let asleep = again; const dusk = el(`<div class="dusk${again ? ' soon' : ''}"></div>`);      // over everything: the whole screen gets dark slowly with the lullaby, never black
  const nap = () => { list.forEach((g, i) => wait(again ? 0 : i * 330).then(() => { g.userData.s.sleep = 1; })); if (!again) tween(6000, k => land.night(.55 + .45 * k)); asleep = true; dusk.offsetWidth; dusk.classList.add('on'); };
  if (!locked) el(`<button class="round wake" aria-label="Wake up">${icon('sun')}</button>`, () => finish('wake'));
  (async () => {
    if (again) { nap(); await say(TX.bed.hush); return; }
    await wait(700); await say(TX.bed.night); nap(); await wait(2600); sfx.sleep(); await wait(23000);
    await say(`${OFFSCREEN[S.visits % OFFSCREEN.length]} ${TX.bed.bye}`);
  })();
  const V = new THREE.Vector3(), head = g => { spot(g, 'eyes', V); return toScreen(V); };
  return {
    resize: cam,
    tap(x, y) { const g = list.map(q => { const u = q.userData, s = toScreen(V.set(Math.cos(q.rotation.y) * u.mid, .7, -Math.sin(q.rotation.y) * u.mid).add(q.position)); return [Math.hypot(s.x - x, s.y - y), q]; }).sort((a, b) => a[0] - b[0])[0]; if (g[0] > 130) return; sfx.soft(); const s = g[1].userData.s; s.sleep = .25; wait(1600).then(() => { if (asleep) s.sleep = 1; }); },
    update(dt, t) { cast.update(dt, t); cam(); list.forEach(g => { if (asleep && g.userData.s.sleep === 1 && Math.random() < dt * .13) { const s = head(g), z = el(`<b class="zz" style="left:${s.x + 10}px;top:${s.y - 50}px">z</b>`); setTimeout(() => z.remove(), 3000); } }); },
  };
});
