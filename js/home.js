// Home: the whole valley. Drag to look around, pinch to come closer, tap a dinosaur to visit it.
import { THREE, define, camera, fit, tween, wait, ease, el, toScreen, W, H, burst } from './world.js';
import { land, ground, offRiver } from './land.js';
import { troupe, facing } from './actors.js';
import { makeOwn } from './own.js';
import { wild, dust } from './wild.js';
import { crawl } from './critters.js';
import { makeTree } from './tree.js';
import { spot } from './dino.js';
import { PIC } from './props.js';
import { say, hush } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, day, me } from './store.js';
import { DINOS, BY, TX, STAR, pick, shuffle } from './data.js';
import { TALK } from './stages.js';
import { icon } from './icons.js';
import { guide, mid } from './guide.js';
const taught = new Set();         // who has heard the explanation since the app was opened

define('home', ({ quiet = false, show = null, demo = false }, { root, finish }) => {
  land.focus(0, 0, 27); land.flock.near(true, true); ambient('valley', .5); const cast = troupe(root); cast.loud = .4; const all = cast.list, TREE = [9, -16.2], free = (x, z, r) => offRiver(x, z) > r && Math.hypot(x / 25, (z + 2) / 17) < 1 && Math.hypot(x - TREE[0], z - TREE[1]) > r + 1.4;
  // T. rex stands in front, in the middle: x, z, and the way it looks
  const AT = { tyrannosaurus: [-1.8, 7.4, -.62], triceratops: [-15, 3, .4], stegosaurus: [-13, -6, -.5], brachiosaurus: [.3, -16.6, -.05], ankylosaurus: [-10.5, 9.5, -.3], spinosaurus: [16, -5, 3.6], velociraptor: [8.5, 11, 3.5], parasaurolophus: [11, 3.5, -2.6], pachycephalosaurus: [4.5, -5, .5] };
  DINOS.forEach(d => { const [x, z, a] = AT[d.id], g = cast.add(d.id, { size: d.len }, x, z, a); Object.assign(g.userData, { rest: 1.5 + Math.random() * 5 }); g.userData.s.still = false; });
  S.mine.slice(-4).forEach((m, i) => { const g = makeOwn(m, 4.6), p = [[-6, 9], [6, 10], [-14, 7], [13, 5]][i]; g.position.set(p[0], ground(...p), p[1]); g.rotation.y = -.6; Object.assign(g.userData, { mine: true, rest: 3 + Math.random() * 5 }); root.add(g); all.push(g); });

  // the tall tree: its branches hang out to where the mouth of the brachiosaurus comes to, for three ways to hold the neck (tilt, look)
  const POSES = [[.15, -.3], [-.85, .25], [-.35, -.75]], tall = all.find(g => g.userData.id === 'brachiosaurus'), tree = makeTree({ at: TREE, bites: POSES.map(([tilt, look]) => { const s = tall.userData.s; Object.assign(s, { tilt, look, still: true }); for (let i = 0; i < 50; i++) tall.userData.tick(.06, 0); tall.updateMatrixWorld(true); return spot(tall, 'mouth', new THREE.Vector3()); }) }); root.add(tree.group);
  Object.assign(tall.userData.s, { tilt: 0, look: 0, still: false }); for (let i = 0; i < 40; i++) tall.userData.tick(.06, 0); tall.userData.rest = 14;
  const past = (x0, z0, x1, z1) => { const l = Math.max(.01, (x1 - x0) ** 2 + (z1 - z0) ** 2), t = Math.max(0, Math.min(1, ((TREE[0] - x0) * (x1 - x0) + (TREE[1] - z0) * (z1 - z0)) / l)); return Math.hypot(x0 + (x1 - x0) * t - TREE[0], z0 + (z1 - z0) * t - TREE[1]); };      // how close a way passes by the tree

  // small old animals on the ground, three kinds
  const bugs = crawl(root, { start: [['trilobite', -4.5, 13.2, .4], ['trilobite', 3.4, 12.6, 2.6], ['trilobite', 18.4, 5, 1.9], ['horseshoe', 6, 14, 2.9], ['horseshoe', 18.5, -1.5, -.8], ['arthropleura', -9, 13.5, .2], ['arthropleura', 9, -10, 3.4]], busy: () => all.filter(g => g.visible).map(g => { const u = g.userData, a = g.rotation.y; return [g.position.x + Math.cos(a) * u.mid * .4, g.position.z - Math.sin(a) * u.mid * .4, u.len * .3 + .5]; }), ok: (x, z) => offRiver(x, z) > .9 && Math.hypot(x / 23, (z + 1) / 16) < 1 && Math.hypot(x - TREE[0], z - TREE[1]) > 1.9 });
  const life = wild({ root, cast, all, free, tree, stand: AT.brachiosaurus, poses: POSES, mute: demo });
  if (window.__heard) window.__home = { all, life, bugs, tree };      // for the tests
  let az = .08, el0 = .135, zoom = 1, vaz = 0, foc = null, f = 0, fact = 0, facts = [], turn = 0, side = 1, base = 0;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), LA = new THREE.Vector3(), LB = new THREE.Vector3(), V = new THREE.Vector3();
  function cam() {
    const wide = W > H, d = fit(wide ? 47 : 34, 25) * zoom; LA.set(0, 3.2 + (1 - zoom), -3); A.set(Math.sin(az) * Math.cos(el0) * d, Math.sin(el0) * d + .6, Math.cos(az) * Math.cos(el0) * d).add(LA); A.y = Math.max(A.y, ground(A.x, A.z) + 2.2);
    if (foc) {
      const u = foc.userData, w = u.len * 1.02, h = u.height, a = base + turn, q = fit(w + 1.2, h * 1.55 + .8); V.set(Math.cos(foc.rotation.y) * u.mid, 0, -Math.sin(foc.rotation.y) * u.mid); LB.copy(foc.position).add(V); LB.y += h * .46; B.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(q).add(LB); B.y += h * .12 + .5; B.y = Math.max(B.y, ground(B.x, B.z) + .8);
    }
    camera.position.lerpVectors(A, B, foc ? f : 0); camera.lookAt(LA.lerp(LB, foc ? f : 0)); camera.updateMatrixWorld();
  }
  const dock = demo ? null : el(`<nav class="dock">${[['stones', 'stones', 'Stepping stones'], ['dig', 'bone', 'Dinosaur dig'], ['eggs', 'egg', 'Lost eggs'], ['dinner', 'dinner', 'Dinner time'], ['maker', 'paint', 'Make a dinosaur'], ['park', 'park', 'Dinosaur park'], ['album', 'cards', 'Dinosaur cards'], ['bedtime', 'moon', 'Good night']].map(([k, i, t]) => `<button data-k="${k}" aria-label="${t}">${icon(i)}</button>`).join('')}</nav>`);
  if (dock) dock.onclick = e => { const b = e.target.closest('button'); if (b) { sfx.tap(); finish({ open: b.dataset.k }); } };
  const d = day(); let call = null;
  if (!demo && d.step < 4) call = el(`<button class="call" aria-label="${BY[d.dino].en} is calling"><img src="${PIC[d.dino + '-face']}" alt=""><i>${icon('play')}</i></button>`, () => finish({ open: 'daily' }));
  const back = el(`<button class="round back" hidden aria-label="Back">${icon('back')}</button>`, leave);

  async function focus(g) {
    if (foc) return; life.halt(); foc = g; fact = 0; facts = [...BY[g.userData.id].facts]; for (let n = 2; n <= S.stage.talk; n++) facts.unshift(...shuffle(TALK[n][g.userData.id])); turn = 0; vaz = 0; cast.stop(g); const u = g.userData; u.s.still = true; dock?.classList.add('off'); call?.classList.add('off'); back.hidden = false; cast.speaker = g;
    // look at it from the side that is nearer to the camera, a little from the front
    const h = g.rotation.y, two = [1, -1].map(s => Math.atan2(Math.cos(h) * .55 + s * Math.sin(h), -Math.sin(h) * .55 + s * Math.cos(h))), off = a => Math.abs(Math.atan2(Math.sin(a - az), Math.cos(a - az))); base = off(two[0]) < off(two[1]) ? two[0] : two[1]; side = base === two[0] ? 1 : -1; u.s.look = side * -.7;
    const p = g.position, cx = p.x + Math.sin(base) * 9, cz = p.z + Math.cos(base) * 9; for (const o of all) if (o !== g) { const q = o.position, t = Math.max(0, Math.min(1.4, ((q.x - p.x) * (cx - p.x) + (q.z - p.z) * (cz - p.z)) / 81)); if (Math.hypot(p.x + (cx - p.x) * t - q.x, p.z + (cz - p.z) * t - q.z) < 4.6 + o.userData.len * .45) { o.userData.away = true; o.visible = false; } }
    if (past(p.x + Math.sin(base) * 3, p.z + Math.cos(base) * 3, p.x + Math.sin(base) * 24, p.z + Math.cos(base) * 24) < 5) tree.group.visible = false;
    sfx.whoosh(); tween(1300, k => { f = k; }); await wait(1100); if (foc !== g) return; land.focus(p.x, p.z, 9); await cast.roar(g); if (foc !== g) return; if (u.mine) say(TX.home.mine); else if (await say(TX.name(u.id)) && foc === g) tell();
  }
  function tell() { if (!foc) return; if (foc.userData.mine) return say(TX.home.mineHi); say(facts[fact++ % facts.length]); }          // the newest things first, then the easier ones
  function leave() { const g = foc; if (!g || back.hidden) return; hush(); back.hidden = true; dock?.classList.remove('off'); call?.classList.remove('off'); land.focus(0, 0, 27); tree.group.visible = true; for (const o of all) { o.visible = true; o.userData.away = false; } cast.speaker = null; tween(1000, k => { f = 1 - k; }).then(() => { g.userData.s.still = false; g.userData.s.look = 0; g.userData.rest = 2; foc = null; life.resume(); }); }
  cam();

  const buttons = [{ say: TX.home.hi }, { say: TX.home.look, how: 'drag', at: () => [{ x: W * .35, y: H * .6 }, { x: W * .65, y: H * .6 }] }, { say: TX.home.tap, at: () => [all[1], all[2]].map(g => { const s = toScreen(V.copy(g.position).setY(g.position.y + g.userData.height * .5)); return s; }) }];
  if (show === 'mine' && S.mine.length) { const g = all.at(-1); wait(500).then(() => foc || (focus(g), burst())); }
  else if (!demo && !taught.has(me?.k)) {
    taught.add(me?.k); wait(700).then(() => { if (!foc) guide([...buttons, ...(call ? [{ say: `${TX.home.call} ${TX.is(d.dino)}` }, { say: TX.home.help, at: () => [mid(call)] }] : [{ say: TX.home.play, at: () => [...dock.children].slice(0, 4).map(mid) }])]); });
  }
  else if (call && !quiet) { sfx.roar(d.dino, .5); wait(1300).then(() => { if (!foc) say(`${TX.home.call} ${TX.is(d.dino)} ${TX.home.help}`); }); }

  /** What a dinosaur does when nobody visits it: walk, look around, eat a little, call. */
  function live(g, dt) {
    const u = g.userData; if (g === foc || u.goal || u.away || u.act) return; u.rest -= dt; u.s.tilt = u.graze ? -1 : 0; u.s.open = u.graze ? .12 + .1 * Math.sin(performance.now() / 110) : 0; if (u.rest > 0) return; u.graze = false;
    const r = Math.random(); if (r < .2) { u.graze = true; u.rest = 3 + Math.random() * 3; return; } if (r < .27) { tween(900, k => { u.s.roar = Math.sin(k * Math.PI) * .7; }); u.rest = 3; return; }
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.3, l = 5 + Math.random() * 9, x = g.position.x + Math.cos(a) * l, z = g.position.z + Math.sin(a) * l; if (!free(x, z, 1.5 + u.len * .3) || u.id === STAR && Math.hypot((x + 1) / 1.5, z - 4) > 7.5 || past(g.position.x, g.position.z, x, z) < 1.4 + u.len * .25) continue; if (all.some(o => { if (o === g) return false; const t = Math.max(0, Math.min(1, ((o.position.x - g.position.x) * (x - g.position.x) + (o.position.z - g.position.z) * (z - g.position.z)) / (l * l))), e = o.userData.goal; return Math.hypot(g.position.x + (x - g.position.x) * t - o.position.x, g.position.z + (z - g.position.z) * t - o.position.z) < (o.userData.len + u.len) * .42 || e?.x !== undefined && Math.hypot(e.x - x, e.z - z) < (o.userData.len + u.len) * .45; })) continue; cast.go(g, x, z).then(() => { u.rest = 2 + Math.random() * 7; }); return; } u.rest = 2;
  }
  /** One of the other old animals under the finger: near it, and nearer than the dinosaur beside it. */
  function touch(x, y, than) {
    let best = null, bd = 34; for (const g of [...bugs.list, ...land.flock.list]) { V.copy(g.position); const s = toScreen(V); if (s.x < 0 || s.x > W || s.y < 0) continue; const r = g.userData.len ?? g.userData.span * g.scale.x * .8, d = Math.hypot(s.x - x, s.y - y) - Math.min(70, r * .4 * H / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(g.position))); if (d < bd) { bd = d; best = g; } } return best && (than > 0 || bd < than * .6) ? best : null;
  }
  async function greet(g) { const k = g.userData.kind; if (g.userData.critter) { bugs.poke(g); sfx.scuttle(.7, 1.2 - g.userData.len * .06); dust(root, g.position.x, g.position.y + .1, g.position.z, .5, 5); } else { g.userData.cry(); g.userData.want = 1; g.userData.next = 3; sfx.cry(k, .6); } await wait(500); if (!foc) say(`${TX.name(k)} ${BY[k].t}`); }
  /** A finger on the tree: leaves come down, and the brachiosaurus says what it likes and comes to eat. */
  async function rustle() { tree.shake(); sfx.leaves(.7); await wait(450); if (foc) return; cast.speaker = tall; await say('I eat leaves from the tallest trees.'); if (foc) return; cast.speaker = null; life.eat(); }
  let ringT = 0;
  return {
    move(x, y, dx, dy) { if (demo) return; if (foc) { turn -= dx * .006; return; } vaz = -dx * .0028; az = Math.max(-1, Math.min(1, az + vaz)); el0 = Math.max(.1, Math.min(.75, el0 + dy * .0022)); },
    pinch(k) { if (!foc && !demo) zoom = Math.max(.42, Math.min(1.1, zoom * k)); },
    tap(x, y) {
      if (demo) return; if (foc) { if (f > .95) { const g = foc; g.userData.s.happy = 1; wait(1800).then(() => { g.userData.s.happy = 0; }); sfx.boing(); tell(); } return; }
      let best = null, bd = 46; for (const g of all) { const u = g.userData; V.set(Math.cos(g.rotation.y) * u.mid, u.height * .45, -Math.sin(g.rotation.y) * u.mid).add(g.position); const s = toScreen(V), e = Math.max(u.len * .33, u.height * .42) * H / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(V)), q = Math.hypot(s.x - x, s.y - y) - e; if (q < bd) { bd = q; best = g; } } const other = touch(x, y, best ? bd : 60); const c = toScreen(V.copy(tree.top)), onTree = Math.hypot(c.x - x, c.y - y) - tree.r * H / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(tree.top)); if (other) greet(other); else if (onTree < 0 && onTree < bd) rustle(); else if (best) focus(best);
    },
    update(dt, t) { if (!foc) { vaz *= .92; az = Math.max(-1, Math.min(1, az + vaz * .6)); if (demo) az = Math.sin(t * .05) * .5; } all.forEach(g => live(g, dt)); life.update(dt); cast.update(dt, t); bugs.update(dt, t); tree.update(dt, t); cam(); if (call && !foc && (ringT += dt) > 16) { ringT = 0; sfx.roar(d.dino, .35); } },
  };
});
