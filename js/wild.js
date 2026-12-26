// What happens at home when nobody touches anything: a dinosaur goes to the river and drinks, two of them fight a little, the volcano throws out fire, and the flying reptiles call. Nobody gets hurt.
import { THREE, flag, tween, wait, ease } from './world.js';
import { land, ground, riverX, riverW, offRiver, WATER } from './land.js';
import { ripple, facing } from './actors.js';
import { spot } from './dino.js';
import { talking } from './voice.js';
import { sfx } from './sfx.js';
const { sin, cos, hypot, min, max, abs, random, PI } = Math, HOW = { tyrannosaurus: 'bite', spinosaurus: 'bite', velociraptor: 'bite', stegosaurus: 'tail', ankylosaurus: 'tail', brachiosaurus: 'none' }, V = new THREE.Vector3();
// who likes to fight with whom; the others take whoever is near
const RIVALS = [['tyrannosaurus', 'triceratops'], ['tyrannosaurus', 'ankylosaurus'], ['triceratops', 'stegosaurus'], ['tyrannosaurus', 'spinosaurus'], ['velociraptor', 'pachycephalosaurus'], ['pachycephalosaurus', 'parasaurolophus'], ['ankylosaurus', 'stegosaurus'], ['triceratops', 'parasaurolophus'], ['tyrannosaurus', 'stegosaurus']];

let dustT; const dotMap = () => { if (dustT) return dustT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dustT = new THREE.CanvasTexture(c); dustT.userData.keep = true; return dustT; };
/** A little cloud of dust, or drops of water. */
export function dust(root, x, y, z, r = 1, n = 9, color = 0xd9c69a) {
  const l = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotMap(), color, transparent: true, depthWrite: false })), a = random() * 6.3; s.position.set(x, y, z); s.userData = { x: cos(a) * r * (.6 + random()), z: sin(a) * r * (.6 + random()), y: r * (.2 + .7 * random()), s: r * (.5 + .7 * random()) }; root.add(s); return s; });
  tween(1100, k => l.forEach(s => { const u = s.userData; s.position.set(x + u.x * k, y + u.y * k, z + u.z * k); s.scale.setScalar(u.s * (.4 + 1.3 * k)); s.material.opacity = .62 * (1 - k) * min(1, k * 9); }), ease.out).then(() => l.forEach(s => { s.removeFromParent(); s.material.dispose(); }));
}

export function wild({ root, cast, all, free, tree, stand, poses, mute = false, slow = 1 }) {
  const acts = new Set(), next = { eat: 3 * slow, drink: 7 * slow, fight: 15 * slow, fire: 10 * slow, cry: 6 }, last = []; let order = 0, stopped = false;
  const busy = g => g.userData.act || g.userData.away, sound = (n, ...a) => { if (!mute) return sfx[n](...a); }, calm = g => { const s = g.userData.s; Object.assign(s, { walk: 0, pace: 1, roar: 0, open: 0, tilt: 0, crouch: 0, stretch: 0, happy: 0, look: 0 }); const a = { dip: s.dip, lash: s.lash, duck: s.duck }; tween(500, k => { if (g.userData.act) return; for (const n in a) s[n] = a[n] * (1 - k); }); };
  function begin(...who) { const A = { on: true, who }; who.forEach(g => { cast.stop(g); g.userData.act = A; g.userData.graze = false; calmNow(g); }); acts.add(A); return A; }
  const calmNow = g => Object.assign(g.userData.s, { tilt: 0, open: 0, look: 0 });
  function end(A, rest = 3) { if (!A.on) return; A.on = false; acts.delete(A); A.off?.(); A.who.forEach(g => { g.userData.act = null; g.userData.rest = rest + random() * 4; cast.stop(g); calm(g); }); }
  /** Walks there, but gives up after a while. */
  const reach = async (A, g, x, z, a, pace = 1.15, ms = 30000) => { const ok = await Promise.race([cast.go(g, x, z, a, pace).then(() => true), wait(ms).then(() => false)]); return A.on && ok; };
  // is the way free? The small ones fit under the branches of the tall tree, the big one keeps its neck out of them
  const clear = (x0, z0, x1, z1, r, not) => { const l = max(.01, (x1 - x0) ** 2 + (z1 - z0) ** 2); if (tree) { const [x, z] = tree.at, t = max(0, min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l)); if (hypot(x0 + (x1 - x0) * t - x, z0 + (z1 - z0) * t - z) < (not.some(g => g.userData.height > 8) ? 4.4 : min(r + 1, 3))) return false; } return !all.some(o => { if (not.includes(o)) return false; const p = o.position, q = o.userData.goal, t = max(0, min(1, ((p.x - x0) * (x1 - x0) + (p.z - z0) * (z1 - z0)) / l)), room = r + o.userData.len * .4; return hypot(x0 + (x1 - x0) * t - p.x, z0 + (z1 - z0) * t - p.z) < room || q?.x !== undefined && hypot(q.x - x1, q.z - z1) < room; }); };

  /* ---------- drinking ---------- */
  // the brachiosaurus goes round its tree: behind it, or far in front of it
  async function drink(g) {
    const u = g.userData, size = u.size; let plan = null;
    for (let i = 0; i < 24 && !plan; i++) { const z = u.height <= 8 ? -21 + random() * 17 : random() < .7 ? -26 + random() * 3 : -11 + random() * 11, a = (random() - .35) * .7, bx = riverX(z) - riverW(z) - .15; let x = bx - cos(a) * size * .4, zz = z + sin(a) * size * .4, r; for (let k = 0; k < 3; k++) { r = u.reach(WATER + .04 - ground(x, zz)); x = bx - cos(a) * r.x; zz = z + sin(a) * r.x; } if (abs(r.y - (WATER + .04 - ground(x, zz))) < .3 && clear(g.position.x, g.position.z, x, zz, u.len * .32, [g])) plan = { x, z: zz, a, mx: bx + .1, mz: z }; }
    if (!plan) return false; const A = begin(g), s = u.s; last.unshift(u.id); last.length = min(last.length, 4);
    (async () => {
      if (!await reach(A, g, plan.x, plan.z, plan.a)) return end(A, 1); u.reach(WATER + .04 - g.position.y); s.still = true; await wait(350); if (!A.on) return;
      for (let round = 0; round < 2; round++) {
        await tween(1300, k => { if (A.on) s.dip = k; }); if (!A.on) return; const n = 3 + (random() * 2 | 0);
        for (let i = 0; i < n; i++) { spot(g, 'mouth', V); if (offRiver(V.x, V.z) < 1.4) ripple(root, V.x, V.z, .32 + size * .05, 0, true); sound('drink', .34 + size * .02, 1.25 - size * .035); await tween(820, k => { if (A.on) { s.open = .1 + .34 * abs(sin(k * PI * 2)); s.dip = 1 - .05 * sin(k * PI * 2) ** 2; } }, ease.line); if (!A.on) return; }
        s.open = 0; await tween(1000, k => { if (A.on) { s.dip = 1 - k; s.tilt = .8 * k; } }); if (!A.on) return; if (!round) sound('gulp', .3); await wait(900); s.tilt = 0; if (!A.on) return; await wait(500); if (!A.on) return;
      }
      s.still = false; const x = g.position.x - 5 - random() * 5, z = g.position.z + 3 + random() * 8; if (free(x, z, 2) && clear(g.position.x, g.position.z, x, z, u.len * .35, [g])) { u.act = null; A.on = false; acts.delete(A); calm(g); cast.go(g, x, z).then(() => { u.rest = 2 + random() * 5; }); } else end(A, 1);
    })(); return true;
  }

  /* ---------- eating from the tall tree ---------- */
  /** The brachiosaurus goes to its tree, takes three bunches of leaves and swallows them without chewing. */
  function eat() {
    const g = all.find(g => g.userData.id === 'brachiosaurus' && !g.userData.mine); if (!tree || !g || !g.visible || busy(g)) return false; const u = g.userData, s = u.s, [x, z, a] = stand; if (!clear(g.position.x, g.position.z, x, z, u.len * .28, [g])) return false;
    const A = begin(g), mouth = () => spot(g, 'mouth', V); A.off = () => tree.let();
    (async () => {
      if (!await reach(A, g, x, z, a, 1, 45000)) return end(A, 1); s.still = true; const x0 = g.position.x, z0 = g.position.z, a0 = g.rotation.y; await tween(500, k => { if (A.on) { g.position.set(x0 + (x - x0) * k, 0, z0 + (z - z0) * k); g.position.y = ground(g.position.x, g.position.z); g.rotation.y = a0 + (a - a0) * k; } }); if (!A.on) return;
      for (let n = 0; n < 3; n++) {
        const b = tree.pick(); if (b < 0) break; const [tilt, look] = poses[b], t0 = s.tilt, l0 = s.look; await tween(1000, k => { if (A.on) { s.tilt = t0 + (tilt - t0) * k; s.look = l0 + (look - l0) * k; s.open = 1.05 * max(0, k * 2 - 1); } }); if (!A.on) return; await wait(350); if (!A.on) return;
        tree.grab(b, mouth); await tween(200, k => { if (A.on) s.open = 1.05 - .95 * k; }); if (!A.on) return; sound('strip', .75, .95 + random() * .12);
        await tween(560, k => { if (A.on) { s.tilt = tilt + .55 * k; s.look = look * (1 - .5 * k); } }, k => k * k); if (!A.on) return; tree.tear(b);
        await tween(1100, k => { if (A.on) { s.tilt = tilt + .55 + (1 - tilt - .55) * k; s.look = look * .5 * (1 - k); s.open = .1 + .28 * abs(sin(k * PI * 2)); } }); if (!A.on) return; s.open = 0; sound('gulp', .4, .72); await wait(650); if (!A.on) return;
      }
      s.still = false; end(A, 4);
    })(); return true;
  }

  /* ---------- fighting ---------- */
  const nose = g => { const u = g.userData; return u.mid + u.len / 2; };
  /** Pushes a dinosaur along the way it looks, d units from its place, with quick steps. */
  const push = (A, g, from, to, ms, e, more) => { const s = g.userData.s, a = g.rotation.y, p = g.userData.stand; return tween(ms, k => { if (!A.on) return; const d = from + (to - from) * k; g.position.set(p[0] + cos(a) * d, 0, p[1] - sin(a) * d); g.position.y = ground(g.position.x, g.position.z); more?.(k, s); }, e); };
  function duel(a, b) {
    const ua = a.userData, ub = b.userData, gap = 1.5 + (ua.size + ub.size) * .07, la = nose(a), lb = nose(b); let plan = null; const mx = (a.position.x + b.position.x) / 2, mz = (a.position.z + b.position.z) / 2;
    for (let i = 0; i < 60 && !plan; i++) { const x = mx * .7 + (random() - .5) * 12, z = Math.min(9, mz * .7 + (random() - .5) * 10 + 1), t = (random() - .5) * .7, s = a.position.x < b.position.x ? 1 : -1, dx = cos(t) * s, dz = sin(t), A = [x - dx * (la + gap / 2), z - dz * (la + gap / 2)], B = [x + dx * (lb + gap / 2), z + dz * (lb + gap / 2)]; if (![A, B, [A[0] - dx * 2, A[1]], [B[0] + dx * 2, B[1]]].every(p => free(p[0], p[1], 1.5)) || !clear(...A, ...B, 1.6, [a, b]) || !clear(a.position.x, a.position.z, ...A, ua.len * .3, [a, b]) || !clear(b.position.x, b.position.z, ...B, ub.len * .3, [a, b])) continue; plan = { A, B, dx, dz, x, z }; }
    if (!plan) return false; const act = begin(a, b);
    (async () => {
      const f = facing(plan.dx, plan.dz), [ra, rb] = await Promise.all([reach(act, a, ...plan.A, f, 1.4), reach(act, b, ...plan.B, f + PI, 1.4)]); if (!act.on) return; if (!ra || !rb) return end(act, 1); const both = [a, b]; both.forEach(g => { g.userData.s.still = true; g.userData.stand = [g.position.x, g.position.z]; });
      const shout = async (g, v) => { if (mute) { const s = g.userData.s; return tween(900, k => { s.roar = sin(k * PI); }); } return cast.roar(g, v); };
      // first they threaten each other
      shout(a, .5); await wait(1000); if (!act.on) return; await Promise.race([shout(b, .5), wait(1500)]); if (!act.on) return;
      // a tall biter bends down to the height of the other one; how: [pose, how far its mouth comes in that pose]
      const hit = gap / 2 + .12, how = new Map(both.map(q => { const u = q.userData, o = q === a ? ub : ua, y = o.height * .55; if (HOW[u.id] === 'bite' && spot(q, 'mouth', V).y - q.position.y > y * 1.3) { const r = u.reach(y); return [q, ['dip', hit + max(0, min(1.6, nose(q) - r.x))]]; } return [q, ['duck', hit]]; }));
      for (let r = 0; r < 3; r++) {
        const tails = both.filter(g => HOW[g.userData.id] === 'tail'), g = tails.length && (r % 2 === 0 || tails.length === 2) ? tails[r % tails.length] : null, o = g === a ? b : a; if (g) await swing(act, g, o); else {
          // both step back, lower the head and run into each other
          await Promise.all(both.map(q => push(act, q, 0, -.55, 520, undefined, (k, s) => { s.walk = .7; s.crouch = .35 * k; s[how.get(q)[0]] = k; }))); if (!act.on) return; both.forEach(q => { if (HOW[q.userData.id] === 'bite') tween(330, k => { q.userData.s.open = 1.7 * k; }); });
          await Promise.all(both.map(q => push(act, q, -.55, how.get(q)[1], 300, k => k * k, (k, s) => { s.walk = 1; s.pace = 1.7; s.crouch = .35 * (1 - k); }))); if (!act.on) return;
          const heavy = min(1, (ua.size + ub.size) / 17), bite = both.some(q => HOW[q.userData.id] === 'bite'); sound(bite ? 'bump' : 'bonk', .45 + .4 * heavy, 1.3 - .4 * heavy); if (bite) sound('chew', 'meat'); const h = min(ua.height, ub.height) * .55; dust(root, plan.x, ground(plan.x, plan.z) + h, plan.z, .5 + heavy * .5, 6, 0xf2e6c4); both.forEach(q => dust(root, q.position.x, q.position.y + .1, q.position.z, .5 + q.userData.size * .07, 6));
          await Promise.all(both.map((q, i) => push(act, q, how.get(q)[1], -.1 - .35 * (i ? 1 : .6), 480, ease.out, (k, s) => { s.walk = .5 * (1 - k); s.pace = 1; s.duck = min(s.duck, 1 - k); s.dip = min(s.dip, 1 - k); s.open *= .8; s.tilt = .7 * sin(k * PI); s.look = sin(k * 14) * .4 * (1 - k); }))); if (!act.on) return;
        }
        both.forEach(q => { Object.assign(q.userData.s, { walk: 0, open: 0, tilt: 0, look: 0, duck: 0, dip: 0 }); }); await wait(420 + random() * 400); if (!act.on) return; await Promise.all(both.map(q => { const d = along(q); return push(act, q, d, 0, max(300, abs(d) / q.userData.speed(1.2) * 1000), undefined, (k, s) => { s.walk = abs(d) > .1 ? .5 * (1 - k * k) : 0; }); })); if (!act.on) return;
      }
      // the bigger one often wins: it calls out loud, and the other one goes away
      const win = random() < ua.size / (ua.size + ub.size) ? a : b, lose = win === a ? b : a, p = lose.position, dx = p.x - plan.x, dz = p.z - plan.z, l = hypot(dx, dz) || 1; both.forEach(q => { q.userData.s.walk = 0; q.userData.s.still = false; }); shout(win, .7); let to = null; for (let i = 0; i < 12 && !to; i++) { const w = (random() - .5) * 1.6, x = p.x + (dx * cos(w) - dz * sin(w)) / l * 5, z = p.z + (dx * sin(w) + dz * cos(w)) / l * 5; if (free(x, z, 2) && clear(p.x, p.z, x, z, lose.userData.len * .35, both)) to = [x, z]; }
      win.userData.s.happy = 1; if (to) await reach(act, lose, ...to, null, 1.4, 12000); else await wait(1800); if (!act.on) return; win.userData.s.happy = 0; end(act, 2);
    })(); return true;
  }
  const along = g => { const p = g.userData.stand, a = g.rotation.y; return (g.position.x - p[0]) * cos(a) - (g.position.z - p[1]) * sin(a); };
  /** The other one runs at it; it turns its back and swings the tail against the legs (or whatever is low enough). Then it walks off a little and turns round again. */
  async function swing(act, g, o) {
    const u = g.userData, v = o.userData, s = u.s, os = v.s, a0 = g.rotation.y, p = u.stand, side = random() < .5 ? 1 : -1, f = [cos(a0), -sin(a0)], tail = (u.len / 2 - u.mid) * .86; let far = 99; o.updateWorldMatrix(true, true);
    for (const n in v.bones) { v.bones[n].getWorldPosition(V); if (V.y - ground(V.x, V.z) < u.height * .85) far = min(far, (V.x - p[0]) * f[0] + (V.z - p[1]) * f[1]); }
    const sg = u.speed(1.5), so = v.speed(1.6), way = max(0, far - tail), rg = way * sg / (sg + so), ro = way - rg, ms = max(1150, way / (sg + so) * 1000); const put = (d, k) => { g.position.set(p[0] + f[0] * d, 0, p[1] + f[1] * d); g.position.y = ground(g.position.x, g.position.z); };
    push(act, o, 0, ro, ms, ease.line, (k, t) => { t.walk = 1; t.pace = 1.6; t.open = .9 * k; });
    await tween(ms, k => { if (!act.on) return; g.rotation.y = a0 + side * 2.35 * min(1, k * 1.15); put(rg * k); s.walk = 1; s.pace = 1.5; s.lash = -side * 1.1 * k; s.look = side * .5 * k; }, ease.line); if (!act.on) return; s.walk = 0; os.walk = 0; sound('swing', .7, 1.2 - u.size * .04); let done = false;
    await tween(430, k => { if (!act.on) return; s.lash = -side * 1.1 + side * 2.5 * k; g.rotation.y = a0 + side * (2.35 + .75 * k); if (k > .62 && !done) { done = true; sound('slam', .75, 1.25 - u.size * .045); const x = p[0] + f[0] * (rg + tail), z = p[1] + f[1] * (rg + tail); dust(root, x, ground(x, z) + .3, z, 1, 12); push(act, o, ro, ro - 1.1, 420, ease.out, (j, t) => { t.walk = 1 - j; t.tilt = .8 * sin(j * PI); t.crouch = .5 * sin(j * PI); t.open = .9 * (1 - j); }); } }, k => k * k * (3 - 2 * k)); if (!act.on) return;
    await wait(500); if (!act.on) return; os.tilt = 0;
    // it goes back to the right distance: forwards, away from the other one, and only if there is no room the other one steps back
    let off = -(ro - 1.1); if (free(p[0] + f[0] * off, p[1] + f[1] * off, 1.2)) v.stand = [o.position.x, o.position.z]; else off = 0;
    const a1 = g.rotation.y; await tween(max(700, (rg - off) / sg * 1000), k => { if (!act.on) return; s.lash = side * 1.4 * (1 - k) ** 2; put(rg + (off - rg) * k); s.walk = 1; s.pace = 1.5; s.look = side * .5 * (1 - k); }, ease.line); if (!act.on) return;
    await tween(1100, k => { if (!act.on) return; g.rotation.y = a1 + (a0 - a1) * k; s.walk = .6; s.pace = 1.2; }); if (!act.on) return; g.rotation.y = a0; s.lash = 0; s.walk = 0; s.pace = 1; u.stand = [g.position.x, g.position.z];
  }

  const idle = g => !busy(g) && g.visible && !g.userData.mine;
  return {
    acts, drink, duel, eat,
    /** Everybody stops what they are doing, because the child wants to visit one of them. */
    halt() { for (const A of [...acts]) end(A, 2); stopped = true; }, resume() { stopped = false; next.drink = max(next.drink, 5); next.fight = max(next.fight, 8); },
    update(dt) {
      for (const n in next) next[n] -= dt; const speaking = talking || flag.guide;
      if (next.fire < 0 && !flag.guide) { next.fire = 26 + random() * 16; if (land.erupt(6.5 + random() * 2)) { sound('erupt', stopped ? .25 : .55); for (const g of all) if (idle(g) && random() < .5) tween(2600, k => { if (!g.userData.act) g.userData.s.tilt = .5 * sin(k * PI); }, ease.line); } }
      if (next.cry < 0) { next.cry = 9 + random() * 11; const l = land.flock.list, g = l[random() * l.length | 0]; g.userData.cry(); if (!speaking && !stopped) sound('cry', g.userData.kind, .3); }
      if (stopped || speaking) return;
      if (next.eat < 0) next.eat = eat() ? 30 + random() * 14 : 3;
      if (next.drink < 0) { next.drink = 16 + random() * 12; if ([...acts].filter(A => A.who.length === 1).length < 2) { const l = all.filter(g => idle(g) && !last.includes(g.userData.id)).sort((a, b) => (b.position.x - a.position.x) * .7 + (random() - .5) * 14); for (const g of l.slice(0, 4)) if (drink(g)) break; } }
      if (next.fight < 0) { next.fight = 6; if (![...acts].some(A => A.who.length === 2)) for (let i = 0; i < RIVALS.length; i++) { const k = (order + i) % RIVALS.length, [a, b] = RIVALS[k].map(n => all.find(g => g.userData.id === n && idle(g))); if (a && b && duel(a, b)) { order = k + 1; next.fight = 30 + random() * 14; break; } } }
    },
  };
}
