// The child's dinosaur park: spend stars on toys, drag them around, tap them. The babies from the eggs live here.
import { THREE, define, camera, fit, tween, wait, ease, el, burst, cast as hitTest, onPlane, toScreen, W, H } from './world.js';
import { land, ground, bumpy, SPOT } from './land.js';
import { troupe } from './actors.js';
import { makeToy, PIC } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, save } from './store.js';
import { TOYS, TX, BY, pick } from './data.js';
import { icon } from './icons.js';
import { guide, helpButton, mid } from './guide.js';
let taught = false; const R = 5.6;

define('park', (_, { root }) => {
  const [CX, CZ] = SPOT.park, Y = ground(CX, CZ), FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), -Y), yard = new THREE.Group(); yard.position.set(CX, 0, CZ); root.add(yard); land.focus(CX, CZ, 11); ambient('valley', .5);
  // a round lawn with a low wooden fence, open at the front
  const wood = bumpy(new THREE.MeshStandardMaterial({ color: 0xa9773f, roughness: 1 }), .9, .5), n = 30, post = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .15, 1, 10), wood, n + 1), rail = new THREE.InstancedMesh(new THREE.CylinderGeometry(.055, .065, 1, 8), wood, n * 2), q = new THREE.Object3D(), FR = R + .95, at = i => { const a = -Math.PI * 1.08 + i / n * Math.PI * 1.16, x = Math.cos(a) * FR, z = Math.sin(a) * FR; return new THREE.Vector3(x, ground(CX + x, CZ + z), z); };
  for (let i = 0; i <= n; i++) { const p = at(i); q.position.copy(p).y += .32; q.rotation.set(Math.sin(i * 5) * .06, i, Math.cos(i * 7) * .06); q.scale.set(1, 1 + .12 * Math.sin(i * 3), 1); q.updateMatrix(); post.setMatrixAt(i, q.matrix); if (i < n) for (const h of [.32, .62]) { const b = at(i + 1), a = p.clone(); a.y += h; b.y += h + .03 * Math.sin(i * 4); q.position.copy(a).lerp(b, .5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); q.scale.set(1, a.distanceTo(b) * 1.12, 1); q.updateMatrix(); rail.setMatrixAt(i * 2 + (h > .4 ? 1 : 0), q.matrix); } }
  for (const m of [post, rail]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; yard.add(m); }

  const cast = troupe(root), kids = S.babies.slice(-6).map((id, i) => { const a = i * 1.05 + .4, g = cast.add(id, { size: 1.5 + BY[id].len * .085, baby: true }, CX + Math.cos(a) * 3.4, CZ + Math.sin(a) * 2.4, Math.random() * 6); g.userData.s.still = false; g.userData.rest = 1 + Math.random() * 4; return g; }); cast.loud = .5;
  const toys = S.park.map(put); let az = 0, hold = null, off = new THREE.Vector3(), moved = 0;
  function put(o) { const g = makeToy(o.id); g.position.set(o.x, Y, o.z); g.rotation.y = -Math.atan2(o.x, 8); g.userData.o = o; yard.add(g); return g; }
  const cam = () => { const wide = W > H, d = fit(wide ? R * 2.16 : R * 2.05, R * 1.7), y = Y + (wide ? .3 : .2); camera.position.set(CX + Math.sin(az) * d * .95, y + d * .29, CZ + Math.cos(az) * d * .95); camera.lookAt(CX, y + .1, CZ + (wide ? .2 : 1.2)); camera.updateMatrixWorld(); };

  const tray = el('<div class="tray shop"></div>');
  function shop() { const own = new Set(S.park.map(o => o.id)); tray.innerHTML = TOYS.filter(t => !own.has(t.id)).sort((a, b) => a.cost - b.cost).map(t => `<button data-k="${t.id}" class="${t.cost > S.stars ? 'far' : ''}" aria-label="${t.id}, ${t.cost} stars"><img src="${PIC[t.id]}" alt=""><span>${icon('star')}${t.cost}</span></button>`).join(''); tray.hidden = !tray.children.length; }
  tray.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const t = TOYS.find(o => o.id === b.dataset.k); if (S.stars < t.cost) { sfx.soft(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); say(`${TX.need(t.cost - S.stars)} ${TX.park.poor}`); return; } S.stars -= t.cost;
    let x = 0, z = 1; for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, r = .5 + Math.random() * (R - 1.4); x = Math.cos(a) * r; z = Math.sin(a) * r * .85; if (toys.every(g => Math.hypot(g.position.x - x, g.position.z - z) > 1.9) && kids.every(g => Math.hypot(g.position.x - CX - x, g.position.z - CZ - z) > 1.3)) break; }
    const o = { id: t.id, x, z }; S.park.push(o); save(); const g = put(o); toys.push(g); sfx.ding(); setTimeout(sfx.thud, 480); tween(800, k => { g.position.y = Y + 6 * (1 - k); }, k => k < .6 ? (k / .6) ** 2 : 1 - .12 * Math.sin((k - .6) / .4 * Math.PI)).then(() => { const s = toScreen(g.getWorldPosition(new THREE.Vector3())); burst(s.x, s.y, 14); call(g); }); say(t.say); shop(); document.dispatchEvent(new Event('stars'));
  };
  shop();
  /** The nearest baby runs to a toy and is happy about it. */
  function call(g) { const p = g.getWorldPosition(new THREE.Vector3()), k = kids.filter(b => b !== hold).sort((a, b) => a.position.distanceTo(p) - b.position.distanceTo(p))[0]; if (!k) return; const near = 1.75; for (const b of [k, ...kids.filter(b => b !== k && b.position.distanceTo(p) < 1.6)]) { const d = b.position.clone().sub(p).setY(0); if (d.length() < .1) d.set(.6, 0, .8); d.normalize(); if (b === k) d.z = Math.max(d.z, -.2); d.normalize(); cast.go(b, p.x + d.x * near, p.z + d.z * near, Math.atan2(d.z, -d.x), 2.6).then(() => { if (b === k) glad(k); }); } }
  async function glad(k) { const u = k.userData; u.s.happy = 1; cast.roar(k); for (let i = 0; i < 2; i++) await tween(420, q => { u.s.lift = .35 * q; }, ease.hop); u.s.happy = 0; u.rest = 3; }
  const teach = async () => { taught = true; const l = TX.park.guide; await guide([{ say: l[0] }, { say: l[1], at: () => [...tray.children].slice(0, 3).map(mid) }, { say: l[2], how: 'drag', at: () => [{ x: W * .4, y: H * .5 }, { x: W * .6, y: H * .56 }] }, { say: l[3], at: () => [mid(document.getElementById('home'))] }]); say(kids.length ? TX.park.what : TX.park.eggs); };
  helpButton(teach); if (taught) say(pick(TX.park.back)); else teach();
  const top = o => { while (o && !o.userData.o) o = o.parent; return o; }, kidAt = (x, y) => kids.map(g => { const u = g.userData, p = new THREE.Vector3(Math.cos(g.rotation.y) * u.mid, u.height * .5, -Math.sin(g.rotation.y) * u.mid).add(g.position), s = toScreen(p); return [Math.hypot(s.x - x, s.y - y), g]; }).sort((a, b) => a[0] - b[0])[0];
  function live(g, dt) {
    const u = g.userData; if (u.goal || (u.rest -= dt) > 0) return; u.rest = 1.5 + Math.random() * 4; if (Math.random() < .15) return glad(g);
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.3, r = Math.random() * (R - .8), x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r * .9, dx = x - g.position.x, dz = z - g.position.z, l2 = dx * dx + dz * dz; if (l2 < 2) continue; const hit = o => { const p = o.getWorldPosition(off2), t = Math.max(0, Math.min(1, ((p.x - g.position.x) * dx + (p.z - g.position.z) * dz) / l2)); return Math.hypot(g.position.x + dx * t - p.x, g.position.z + dz * t - p.z) < 1.35; }; if (toys.some(hit) || kids.some(o => o !== g && hit(o))) continue; cast.go(g, x, z, null, 1 + Math.random() * .4); return; }
  }
  const off2 = new THREE.Vector3();
  return {
    resize: cam,
    down(x, y) { moved = 0; const h = hitTest(x, y, toys); hold = h ? top(h.object) : null; if (hold) { const p = onPlane(x, y, FLOOR); if (p) off.set(hold.position.x + CX - p.x, 0, hold.position.z + CZ - p.z); } },
    move(x, y, dx, dy) { moved += Math.hypot(dx, dy); if (!hold) { az = Math.max(-.7, Math.min(.7, az - dx * .004)); return; } if (moved < 14) return; const p = onPlane(x, y, FLOOR); if (!p) return; let a = p.x + off.x - CX, b = p.z + off.z - CZ; const l = Math.hypot(a, b), m = R - .3; if (l > m) { a *= m / l; b *= m / l; } hold.position.set(a, Y + .35, b); },
    up() { if (hold && moved >= 14) { const g = hold; Object.assign(g.userData.o, { x: +g.position.x.toFixed(2), z: +g.position.z.toFixed(2) }); save(); sfx.put(); tween(160, k => { g.position.y = Y + .35 * (1 - k); }).then(() => call(g)); } hold = null; },
    tap(x, y) {
      const h = hitTest(x, y, toys), g = h && top(h.object), b = kidAt(x, y); if (b && b[0] < 62 && (!g || b[1].position.z > g.position.z + CZ)) { cast.stop(b[1]); glad(b[1]); say(TX.name(b[1].userData.id)); return; } if (!g) return;
      const u = g.userData, up = { ball: 0, windmill: 0, volcano: 0, pond: 0, balloons: 1.6 }[u.id] ?? .45; sfx.toy(u.id); if (u.play) tween(u.id === 'windmill' ? 2200 : u.id === 'volcano' ? 1500 : 700, k => u.play(Math.sin(k * Math.PI), k), ease.line).then(() => u.play(0, 0)); if (up) tween(560, k => { g.position.y = Y + up * k; }, ease.hop); call(g); say(TOYS.find(t => t.id === u.id).say);
    },
    update(dt, t) { cam(); kids.forEach(g => live(g, dt)); cast.update(dt, t); for (const g of toys) g.userData.tick?.(dt, t); },
  };
});
