// Dinosaur dig: rub the sand away, find the bones, wake the dinosaur up, then find out who it is.
import { tr, word } from './lang.js';
import { THREE, define, camera, fit, look, tween, wait, ease, el, burst, toScreen, onPlane, flag, W, H } from './world.js';
import { land, ground, bumpy, SPOT } from './land.js';
import { troupe, swap } from './actors.js';
import { say, talking } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { DINOS, BY, TX, shuffle, pick, deal } from './data.js';
import { DIG, TALK, WORDS, WHY, trueFalse, askTable, isRight } from './stages.js';
import { icon } from './icons.js';
import { plate, readAll, nope, rich, ear, table, food } from './cards.js';
let recent = []; const told = {};

define('dig', ({ avoid, rounds = 2 }, { root, finish }) => {
  const st = S.stage.dig; let panel = null, again = null, miss = 0; const pads = { l: 0, t: 0, r: 0, b: 0 };
  const [OX, OZ] = SPOT.dig, BASE = ground(OX, OZ) + .06, LX = 6.6, LZ = 4.6, NX = 120, NZ = 84; land.focus(OX, OZ - 1, 11); ambient('valley', .5); const cast = troupe(root);
  const queue = deal(rounds, avoid, recent); recent = [...queue];
  // the sand is a real heap: every point has a height, and the finger takes sand away
  const top = new Float32Array((NX + 1) * (NZ + 1)), hgt = new Float32Array(top.length), foot = new Uint8Array(top.length), P = new Float32Array(top.length * 3), C = new Float32Array(top.length * 3), I = [], X = i => (i / NX * 2 - 1) * LX, Zz = j => (j / NZ * 2 - 1) * LZ, wave = (x, z) => Math.sin(x * 1.7 + z * .6) * .06 + Math.sin(x * .8 - z * 1.9 + 1) * .07 + Math.sin(x * 4.1 + z * 3.3) * .02;
  const rim = [], light = new THREE.Color(0xe2c78e), deep = new THREE.Color(0x9c7443), wet = new THREE.Color(0x7d5a36), col = new THREE.Color();
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = X(i), z = Zz(j), an = Math.atan2(z / LZ, x / LX), e = Math.hypot(x / LX, z / LZ) * (1.06 + .05 * Math.sin(an * 3 + 1) + .035 * Math.sin(an * 5) + .02 * Math.sin(an * 11)), s = Math.max(0, Math.min(1, (1 - e) / .42)), q = s * s * (3 - 2 * s); rim[k] = q; top[k] = hgt[k] = q * (1.0 + wave(x, z)); P[k * 3] = OX + x; P[k * 3 + 2] = OZ + z; if (i < NX && j < NZ) I.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); geo.setIndex(I);
  const sand = new THREE.Mesh(geo, bumpy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), .11, .5, true)); sand.receiveShadow = sand.castShadow = true; sand.frustumCulled = false; root.add(sand);
  function lay(i0 = 0, i1 = NX, j0 = 0, j1 = NZ) {       // heights, colours and light of one part
    i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(NX, i1); j1 = Math.min(NZ, j1); const w = NX + 1, n = geo.attributes.normal.array;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * w + i, h = hgt[k], g = ground(P[k * 3], P[k * 3 + 2]); P[k * 3 + 1] = (g + .02) * (1 - rim[k]) + BASE * rim[k] + h - .02 * (1 - rim[k]) * 3; const d = Math.max(0, Math.min(1, (top[k] - h) / Math.max(.2, top[k]))); col.copy(light).lerp(deep, Math.min(1, d * 1.5)).lerp(wet, Math.max(0, d - .72) * 2.2); if (rim[k] < .3) col.lerp(new THREE.Color(0xcdb27a), 1 - rim[k] / .3); C[k * 3] = col.r; C[k * 3 + 1] = col.g; C[k * 3 + 2] = col.b; }
    const sx = 2 * LX / NX, sz = 2 * LZ / NZ; for (let j = Math.max(0, j0 - 1); j <= Math.min(NZ, j1 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(NX, i1 + 1); i++) { const k = j * w + i, a = P[(k - (i > 0 ? 1 : 0)) * 3 + 1], b = P[(k + (i < NX ? 1 : 0)) * 3 + 1], c = P[(k - (j > 0 ? w : 0)) * 3 + 1], d = P[(k + (j < NZ ? w : 0)) * 3 + 1], x = (a - b) / (2 * sx), z = (c - d) / (2 * sz), l = 1 / Math.sqrt(x * x + 1 + z * z); n[k * 3] = x * l; n[k * 3 + 1] = l; n[k * 3 + 2] = z * l; }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }
  // grains that fly away
  const G = 150, gp = new Float32Array(G * 3).fill(-99), gv = Array.from({ length: G }, () => ({ x: 0, y: 0, z: 0, l: 0 })), gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); const dust = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xd9bd86, size: .13, sizeAttenuation: true })); dust.frustumCulled = false; root.add(dust); let gi = 0;
  const throwSand = (x, y, z, n, dx, dz) => { for (let i = 0; i < n; i++) { const v = gv[gi], k = gi * 3; gp[k] = x + (Math.random() - .5) * .9; gp[k + 1] = y + .1; gp[k + 2] = z + (Math.random() - .5) * .7; Object.assign(v, { x: dx * (2 + 3 * Math.random()) + (Math.random() - .5) * 2, y: 2 + Math.random() * 3, z: dz * (2 + 3 * Math.random()) + (Math.random() - .5) * 2, l: .9 }); gi = (gi + 1) % G; } };

  let g = null, id = '', ready = false, up = 0, ak = 0, left = 1, lx, lz, idle = 0, read = null, said = 0, first = true, n = 0;
  const view = () => { const wide = W > H, a = up, h = g?.userData.height ?? 3, w = Math.max(g?.userData.len ?? 7, 5), d0 = fit(wide ? 12.4 : 11.6, 8.2), d1 = fit(w + 1.4, h * 1.12 + .8 + ak * (wide ? h * .5 + 1.1 : h * .6 + 1.8)), mix = (p, q) => p + (q - p) * a; const th = mix(1.0, .16), d = mix(d0, d1), ty = mix(BASE, BASE + h * .5 - ak * (wide ? h * .07 + .12 : h * .1 + .3)); if (st > 1) return look(OX, mix(BASE, BASE + h * .5), OZ + mix(0, -.4), mix(wide ? 12.4 : 11.6, w + 1.2), mix(8.2, h * 1.1 + .6), th, { l: pads.l * ak, t: pads.t * ak, r: pads.r * ak, b: pads.b * ak }); camera.position.set(OX, ty + Math.sin(th) * d, OZ + mix(0, -.4) + Math.cos(th) * d); camera.lookAt(OX, ty, OZ + mix(0, -.4)); camera.updateMatrixWorld(); };
  const lie = k => { const u = g.userData; g.rotation.set(-Math.PI / 2 * (1 - k), 0, 0); g.rotation.y = -.55 * k; g.position.set(OX - u.mid * Math.cos(.55 * k), BASE + .06 * (1 - k), OZ + (1 - k) * u.height * .5 - .4 * k); };
  function bury() {
    id = queue.shift(); n++; const s0 = Math.min(8.6, 5.2 + BY[id].len * .34); g = cast.add(id, { size: s0, both: true }, OX, OZ); const u = g.userData; if (u.height > 6.6) { cast.remove(g); g = cast.add(id, { size: s0 * 6.6 / u.height, both: true }, OX, OZ); }
    g.userData.s.still = true; g.userData.meshes.live.visible = false; for (let i = 0; i < 30; i++) g.userData.tick(.03, 0); lie(0); g.updateMatrixWorld(true);
    // which part of the sand lies over bones
    foot.fill(0); const p = g.userData.meshes.fossil, q = p.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < q.count; i += 5) { v.fromBufferAttribute(q, i).applyMatrix4(p.matrixWorld); const a = Math.round((v.x - OX + LX) / (2 * LX) * NX), b = Math.round((v.z - OZ + LZ) / (2 * LZ) * NZ); if (a >= 0 && b >= 0 && a <= NX && b <= NZ) foot[b * (NX + 1) + a] = 1; }
  }
  const fill = k => { for (let i = 0; i < hgt.length; i++) hgt[i] = top[i] * k; lay(); };
  async function start() {
    up = 0; ak = 0; left = 1; said = 0; bury(); fill(1); lay(); view(); if (first) { first = false; await wait(400); await teach(); } else say(TX.dig.again); ready = true; idle = 0; if (n === 1) say(TX.dig.start);
  }
  const zig = () => [[-3.4, -1.1], [3.2, -1.3], [-3.3, .1], [3.3, .2], [-3, 1.3], [3, 1.4], [-3.4, -1.1]].map(([a, b]) => toScreen(new THREE.Vector3(OX + a, BASE + .9, OZ + b)));
  const teach = () => { const l = TX.dig.guide; return guide(st > 1 ? steps(DIG[st].guide, { 1: { how: 'rub', at: zig } }) : [{ say: l[0] }, { say: l[1], how: 'rub', at: zig }, { say: l[2], at: () => [toScreen(new THREE.Vector3(OX, BASE + .9, OZ))] }, { say: l[3], at: () => [{ x: W / 2, y: H * .72 }], carry: `<div class="tags">${['triceratops', 'stegosaurus', 'spinosaurus'].map(o => `<div class="tag">${plate(o)}</div>`).join('')}</div>` }, { say: TX.turn }]); };
  helpButton(async () => { if (again) return again(); if (panel) return; const box = document.querySelector('.plates'); if (box?.querySelector('.yes')) return; if (box) return guide([{ say: TX.dig.guide2[0], at: () => [{ x: W / 2, y: H * .4 }] }, { say: TX.dig.guide2[1], at: () => [...box.children].map(mid) }, { say: TX.turn }]); if (ready) { await teach(); idle = 0; } });

  const FLAT = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(BASE + .55)), BR = 1.12;
  function rub(x, y) {
    if (!ready) return; const p = onPlane(x, y, FLAT); if (!p) return; const x0 = p.x - OX, z0 = p.z - OZ; if (Math.abs(x0) > LX || Math.abs(z0) > LZ) { lx = undefined; return; } idle = 0;
    const px = lx ?? x0, pz = lz ?? z0, l = Math.hypot(x0 - px, z0 - pz), k = Math.max(1, Math.ceil(l / .3)), w = NX + 1; lx = x0; lz = z0; sfx.dig(x, y);
    for (let s = 1; s <= k; s++) { const cx = px + (x0 - px) * s / k, cz = pz + (z0 - pz) * s / k, i0 = Math.floor((cx - BR + LX) / (2 * LX) * NX), i1 = Math.ceil((cx + BR + LX) / (2 * LX) * NX), j0 = Math.floor((cz - BR + LZ) / (2 * LZ) * NZ), j1 = Math.ceil((cz + BR + LZ) / (2 * LZ) * NZ); for (let j = Math.max(0, j0); j <= Math.min(NZ, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(NX, i1); i++) { const d = Math.hypot(X(i) - cx, Zz(j) - cz) / BR; if (d < 1) { const q = j * w + i, a = (1 - d * d) ** 1.3; hgt[q] = Math.max(top[q] * .02, hgt[q] - top[q] * a * (.12 + .34 * Math.min(1, l / k / .25))); } } }
    lay(Math.floor((Math.min(px, x0) - BR + LX) / (2 * LX) * NX) - 1, Math.ceil((Math.max(px, x0) + BR + LX) / (2 * LX) * NX) + 1, Math.floor((Math.min(pz, z0) - BR + LZ) / (2 * LZ) * NZ) - 1, Math.ceil((Math.max(pz, z0) + BR + LZ) / (2 * LZ) * NZ) + 1);
    if (l > .05) { throwSand(OX + x0, BASE + .5, OZ + z0, 3, (x0 - px) / l, (z0 - pz) / l); if (Math.random() < .05) sfx.scoop(); }
    let a = 0, b = 0; for (let i = 0; i < foot.length; i++) if (foot[i]) { a++; if (hgt[i] > top[i] * .42) b++; } const was = left; left = b / a; if (was - left > .001 && Math.random() < (was - left) * 14) sfx.bone();
    if (!said && left < .72) { said = 1; say(TX.dig.bone); } else if (said === 1 && left < .38) { said = 2; say(TX.dig.many); } if (left < .13) found();
  }
  async function found() {
    ready = false; const from = hgt.slice(); sfx.scoop(); tween(700, k => { for (let i = 0; i < hgt.length; i++) hgt[i] = from[i] * (1 - k); lay(); }); await wait(500); sfx.ding(); const s = toScreen(new THREE.Vector3(OX, BASE, OZ)); burst(s.x, s.y, 24); const u = g.userData, F = u.meshes.fossil.material.userData.u, L = u.meshes.live.material.userData.u; await say(TX.dig.all);
    tween(1500, k => { F.uGlow.value = Math.sin(k * Math.PI) * .5; }); sfx.wake(); say(TX.dig.wake); await wait(500); sfx.rattle(); await tween(2300, k => { up = k; lie(k); g.position.y += Math.sin(k * Math.PI) * .5; g.rotation.z = Math.sin(k * 40) * .012 * Math.sin(k * Math.PI); }); sfx.foot(.8, 1);
    L.uGone.value = 1; u.meshes.live.visible = true; tween(2600, k => { L.uGone.value = 1 - k; F.uGone.value = Math.max(0, k * 1.6 - .6); }, ease.line).then(() => { L.uGone.value = 0; u.meshes.fossil.visible = false; }); u.s.shut = 1; await wait(2300); tween(400, k => { u.s.shut = 1 - k; }); await wait(400); u.s.look = -.5; cast.roar(g); await wait(1700); meet();
  }
  /** The dinosaur tells two things about itself. Both lines stay on the screen, and the one being read lights up. Next time it is another pair. */
  async function tell(not) {
    const n = S.stage.talk, all = (n > 1 ? TALK[n][id] : BY[id].facts).filter(t => t !== not), k = told[id] = ((told[id] ?? Math.random() * 3 | 0) + 1) % 3, two = all.length > 2 ? all.filter((_, i) => i !== k) : all, box = el(`<div class="facts on ${st > 3 ? 'beside' : ''}">${two.map(t => `<p>${rich(t)}</p>`).join('')}</div>`); if (st > 1) free(box); await readAll(two.map((t, i) => [box.children[i], t])); box.classList.remove('on'); await say(TX.dig.thanks); box.remove();
  }
  /** The dinosaur is awake: who is it, a question for the age, and then two things about it. */
  async function meet() {
    const u = g.userData; let used; cast.speaker = g; if (st < 3) await ask(); else { u.s.happy = 1; await say(`${TX.visit.hello} ${TX.am(id)}`); u.s.happy = 0; }
    if (st > 1) { used = await [, , words, why, truth, chart][st](); u.s.happy = 1; } await tell(used); u.s.happy = 0; next();
  }
  /** Keeps the dinosaur in the part of the screen that the panel leaves free. */
  function free(box) { panel = box; const from = { ...pads }, a = ak, r = box.getBoundingClientRect(), side = W > H && r.left > W * .3 && r.height > 0 && r.right > W - 60, to = { l: 0, t: W > H ? 84 : 120, r: side ? W - r.left : 0, b: side ? 0 : H - r.top + 6 }; tween(500, k => { ak = a + (1 - a) * k; for (const q in pads) pads[q] = from[q] + (to[q] - from[q]) * k; }); }
  /** Waits for the right tap in a panel. test(button) gives true, false, or null when it was something else; talk = asks again. */
  const solve = (box, sel, test, talk, wrong, hint) => new Promise(res => {
    let n = 0; idle = 0; again = read = talk; free(box); talk();
    box.onclick = async e => {
      const b = e.target.closest(sel); if (!b || !again) return; idle = 0; const ok = test(b); if (ok === null) return;
      if (!ok) { n++; miss++; nope(b); g.userData.s.look = -.5; tween(900, k => { g.userData.s.look = -.5 + Math.sin(k * 19) * .4 * (1 - k); }, ease.line); await wrong(b); if (n > 1 && again) box.querySelectorAll(sel).forEach(q => test(q) && hint(q)); return; }
      again = read = null; b.classList.add('yes'); sfx.yay(); burst(W / 2, H * .4, 26); g.userData.s.happy = 1; res(b);
    };
  });
  async function words() {
    const [yes, no] = WORDS[id], list = shuffle([pick(yes), ...shuffle(no).slice(0, 2)]), box = el(`<div class="words">${list.map(w => `<button class="word" data-w="${w}">${word(w)}</button>`).join('')}</div>`), G = DIG[2];
    const b = await solve(box, '.word', q => yes.includes(q.dataset.w), () => say(G.ask), q => say(`${q.dataset.w} ${G.no}`), q => q.classList.add('now')); await say(`${b.dataset.w} ${TX.yes}`); await wait(300); box.remove();
  }
  async function why() {
    const [q, right, ...wrong] = WHY[id], G = DIG[3], list = shuffle([right, ...wrong]), box = el(`<div class="whys">${list.map(([p, t]) => `<button class="why" data-t="${t}">${icon(p)}<span>${tr(t)}</span></button>`).join('')}</div>`);
    const b = await solve(box, '.why', e => e.dataset.t === right[1], async () => { if (await say(q)) await readAll([...box.children].map(e => [e, e.dataset.t])); }, () => say(`${G.no} ${q}`), e => e.classList.add('now')); await say(`${b.dataset.t} ${G.why}`); g.userData.s.happy = 0; box.remove();
    const plants = BY[id].food === 'leaves', two = el(`<div class="whys two">${[['leaves', 'plant eater', 1], ['meat', 'meat eater', 0]].map(([p, t, k]) => `<button class="why" data-k="${k}">${food(p)}<span>${tr(t)}</span></button>`).join('')}</div>`);
    await solve(two, '.why', e => !!+e.dataset.k === plants, () => say(G.kind), () => say(`${G.no} ${G.kind}`), e => e.classList.add('now')); await say(plants ? G.plants : G.meat); two.remove();
  }
  async function truth() {
    // the ear reads a sentence, and the sentence itself is the answer
    const G = DIG[4], list = trueFalse(id), box = el(`<div class="side">${list.map(([t, ok]) => `<div class="truth" data-ok="${ok}"><button class="listen" aria-label="Listen">${ear}</button><button class="tap" data-t="${t}">${tr(t)}</button></div>`).join('')}</div>`); box.querySelectorAll('.listen').forEach(b => { b.onclick = e => { e.stopPropagation(); idle = 0; if (again) say(b.nextElementSibling.dataset.t); }; });
    const b = await solve(box, '.tap', e => !!+e.parentNode.dataset.ok, () => say(G.ask), () => say(G.no), e => e.parentNode.classList.add('now')); const t = b.dataset.t; b.parentNode.classList.add('yes'); await say(`${t} ${G.yes}`); box.remove(); return t;
  }
  async function chart() {
    const G = DIG[5], list = shuffle([id, ...shuffle(DINOS.map(d => d.id).filter(i => i !== id)).slice(0, 3)]), box = el(`<div class="side"><button class="line ask">${ear}<span></span></button>${table(list)}</div>`), line = box.querySelector('.ask'); box.querySelector(`[data-r="${id}"]`).classList.add('me');
    for (const me of [1, undefined]) {
      const q = askTable(list, me), ask = () => say(q.t); line.lastElementChild.innerHTML = rich(q.t); line.onclick = ask; let n = 0; box.querySelectorAll('.look,.yes').forEach(e => e.classList.remove('look', 'yes'));
      const b = await solve(box, 'td', e => e.dataset.k === q.k && isRight(q, list, id, e.dataset.id), ask, () => { if (n++) box.querySelectorAll(`[data-k="${q.k}"],[data-c="${q.k}"]`).forEach(e => e.classList.add('look')); return say(`${G.no} ${q.t}`); }, e => e.classList.add('look')); await say(G.yes); g.userData.s.happy = 0; await wait(200);
    }
    box.remove();
  }
  const ask = () => new Promise(res => {
    if (st === 1) tween(500, k => { ak = k; }); const others = shuffle(DINOS.filter(o => o.id !== id).map(o => o.id)).slice(0, S.level.dig - 1), box = el(`<div class="plates n${S.level.dig}">${shuffle([id, ...others]).map(o => `<button data-id="${o}">${plate(o)}</button>`).join('')}</div>`); let done = false; if (st > 1) free(box);
    box.onclick = async e => {
      const b = e.target.closest('button'); if (!b || done) return; idle = 0; box.querySelector('.now')?.classList.remove('now');
      if (b.dataset.id !== id) { miss++; nope(b); await say(`${TX.says(b.dataset.id)} ${TX.dig.other}`); return; }
      done = true; read = null; b.classList.add('yes'); sfx.yay(); burst(W / 2, H * .4, 30); cast.speaker = g; g.userData.s.happy = 1; await say(`${TX.yes} ${TX.am(id)}`); box.remove(); g.userData.s.happy = 0; res();
    };
    // The child cannot read yet: the voice says every name while its plate lights up. A tap stops it.
    read = async () => { if (!await say(TX.dig.who)) return; for (const b of box.children) { b.classList.add('now'); const go = await say(TX.name(b.dataset.id)); b.classList.remove('now'); if (!go) return; } say(TX.dig.name); }; idle = 0; read();
  });
  async function next() {
    panel = null; if (!queue.length) { note('dig', miss); await cast.roar(g); return finish(); }
    const old = g; cast.speaker = null; const a0 = st > 1 ? ak : 0; if (a0) tween(500, k => { ak = a0 * (1 - k); }); cast.leave(old, 1, 4); await wait(2000); await swap(() => { if (cast.list.includes(old)) cast.remove(old); g = null; for (const q in pads) pads[q] = 0; start(); }); sfx.scoop();
  }
  start();
  return {
    resize: view, down(x, y) { lx = lz = undefined; rub(x, y); }, move: rub, up() { lx = lz = undefined; },
    tap() { if (g && up === 1 && !ready) { sfx.boing(); g.userData.s.happy = 1; wait(1500).then(() => { g.userData.s.happy = 0; }); } },
    update(dt, t) {
      cast.update(dt, t); view(); for (let i = 0; i < G; i++) { const v = gv[i]; if (v.l <= 0) continue; v.l -= dt; v.y -= 11 * dt; gp[i * 3] += v.x * dt; gp[i * 3 + 1] += v.y * dt; gp[i * 3 + 2] += v.z * dt; if (v.l <= 0) gp[i * 3 + 1] = -99; } gg.attributes.position.needsUpdate = true;
      if (ready && !flag.guide) { idle += dt; if (idle > 8) { idle = 0; say(TX.dig.idle); } } if (read && !flag.guide && !talking) { idle += dt; if (idle > (st > 3 ? 20 : 10)) { idle = 0; read(); } }
    },
  };
});
