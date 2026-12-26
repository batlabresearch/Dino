// Dinner time: a hungry dinosaur says what it eats. The child drags the food to its mouth, three times.
import { tr } from './lang.js';
import { THREE, define, camera, fit, look, tween, wait, ease, el, burst, toScreen, pxPer, flag, W, H } from './world.js';
import { land, ground } from './land.js';
import { troupe, follow, swap } from './actors.js';
import { makeFood, makeStone, FOODS } from './props.js';
import { spot } from './dino.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { icon } from './icons.js';
import { readAll, ear, nope, food } from './cards.js';
import { DINOS, BY, TX, STAR, shuffle } from './data.js';
import { DINNER, meal } from './stages.js';
import { share } from './share.js';
let recent = [];

define('dinner', ({ avoid, rounds = 3 }, { root, finish }) => {
  const st = S.stage.dinner; if (st === 5) return share(avoid, { root, finish });
  const Z = 3; land.focus(0, Z, 13); ambient('valley', .5); const cast = troupe(root), can = shuffle(DINOS.filter(d => d.id !== avoid && !recent.includes(d.id))).sort((a, b) => (b.id === STAR) - (a.id === STAR)), queue = [];
  for (const f of shuffle([...FOODS])) { const d = can.find(d => d.food === f && !queue.includes(d)); if (d) queue.push(d); } for (const d of can) if (queue.length < rounds && !queue.includes(d)) queue.push(d); queue.length = Math.min(rounds, queue.length); recent = queue.map(d => d.id).filter(i => i !== 'spinosaurus');
  let g = null, busy = true, idle = 0, ate = 0, drag = null, first = true, high = 5, miss = 0, off = 0, job = null, paper = null, board = null, n = 0; const V = new THREE.Vector3(), bits = [];
  const foods = FOODS.map((k, i) => { const o = new THREE.Group(), s = makeStone(1.05), f = makeFood(k); o.add(s); f.scale.setScalar(k === 'leaves' ? 1.05 : .92); f.userData.full = f.scale.x; root.add(o, f); return { k, o, f, i }; });
  const cam = () => { if (st > 1) { const wide = W > H, a = paper?.getBoundingClientRect(), b = board?.getBoundingClientRect(); return look(wide ? .2 : 0, high * .5 - .35, Z + .5, wide ? 13.4 : Math.max(8.4, (g?.userData.len ?? 7) + 1.2), high + 1.9, .2, { t: wide ? 74 : a ? a.bottom + 8 : 210, r: wide ? (a ? W - a.left : W * .32) : 0, b: b ? H - b.top : 180 }); } const wide = W > H, h = Math.max(6.6, high * (wide ? 1.32 : 1.5) + 1.6), w = wide ? 13.4 : Math.max(8.6, (g?.userData.len ?? 7) + 1.6); const d = fit(w, h); camera.position.set(0, h * (wide ? .42 : .95), Z + d); camera.lookAt(0, h * .5 - (wide ? 1.35 : 2.4), Z); camera.updateMatrixWorld(); };
  function lay() { const wide = W > H; cam(); foods.forEach(({ o, f, i }) => { const x = wide ? (st > 1 ? 1.35 : .25) + i * 1.95 : (i - 1) * 2.4, z = Z + (wide ? 2.1 - i * .12 : 3.6); o.position.set(x, ground(x, z) + .34, z); f.userData.home = new THREE.Vector3(x, ground(x, z) + .36, z); if (!busy || !f.userData.off) f.position.copy(f.userData.home); f.rotation.y = -.25; }); }
  const at = f => toScreen(V.copy(f.position).setY(f.position.y + .5)), stand = () => { const u = g.userData, wide = W > H; return [wide ? -2.3 - u.mid : -u.mid * .9, Z - (wide ? .6 : 1.2)]; };

  async function enter() {
    busy = true; ate = 0; const d = queue.shift(), size = Math.min(8, 4.7 + d.len * .3); const come = () => { if (st > 1) order(d); g = cast.add(d.id, { size }, 0, Z); if (g.userData.height > 6) { cast.remove(g); g = cast.add(d.id, { size: size * 6 / g.userData.height }, 0, Z); } high = g.userData.height; lay(); return cast.enter(g, ...stand(), -.42); }; let here;
    if (g) { const old = g; cast.leave(old, 1, 3); await wait(1500); await swap(() => { if (cast.list.includes(old)) cast.remove(old); here = come(); }); } else here = come(); await here; g.userData.s.look = -.15; cast.speaker = g; cast.roar(g, .8); await wait(1300);
    await say(`${TX.visit.hello} ${TX.am(d.id)} ${TX.dinner.hungry}`); if (first) { first = false; cast.speaker = null; await teach(); cast.speaker = g; } busy = false; idle = 0; want();
  }
  const want = async () => { if (st === 1) return say(TX.dinner[BY[g.userData.id].food]); if (st === 4) return say(DINNER.read); if (await readAll(rows().map(([b, t]) => [b, t])) && st === 3) say(DINNER.more); };
  /* from age 4 on: an order on paper, and a table with ten places */
  const rows = () => job.text.map((t, i) => [paper.children[i], t]), cells = () => [...board.querySelectorAll('.ten button')];
  function order(d) {
    paper?.remove(); board?.remove(); job = meal(st); job.food = d.food; job.text = [DINNER.eat[d.food], ...job.say(job)]; n = job.h; off = 0; const pics = [food(d.food), `<b class="numeral">${job.n}</b>`, `<b class="numeral">${job.h}</b>`];
    paper = el(`<div class="order">${job.text.map((t, i) => `<button class="line">${st === 4 ? ear : pics[i]}<span>${tr(t)}</span></button>`).join('')}</div>`); paper.onclick = e => { const b = e.target.closest('.line'), i = [...paper.children].indexOf(b); if (!b || busy || flag.guide) return; idle = 0; readAll([[b, job.text[i]]]); };
    board = el(`<div class="table10"><div class="ten">${Array.from({ length: 10 }, (_, i) => `<button data-i="${i}" aria-label="Place ${i + 1}"></button>`).join('')}</div><button class="done" aria-label="Ready">${icon('check')}</button></div>`); board.querySelector('.done').onclick = check; board.querySelector('.ten').onclick = e => { const b = e.target.closest('.on'); if (!b || busy || flag.guide || n <= job.h) return; idle = 0; n--; sfx.take(job.food); set(); say(`${TX.count(n)}`.replace('Zero!', '')); }; set();
  }
  const set = () => cells().forEach((b, i) => { b.className = `${i < n ? 'on' : ''} ${i < job.h && i < n ? 'old' : ''} ${off > 1 && i >= n && i < job.n ? 'help' : ''}`; if (i < n ? !b.firstChild : b.firstChild) b.innerHTML = i < n ? food(job.food) : ''; });
  /** One piece goes from its stone to the table. */
  async function serve(o) {
    const f = o.f, a = f.position.clone(); if (n >= 10) { sfx.soft(); home(f).then(() => { f.userData.off = false; }); board.querySelector('.done').classList.add('hint'); busy = false; return; }
    const i = n++, p = mid(cells()[i]), t = new THREE.Vector3(), u = { position: t }; follow(camera, u, p.x, p.y, W, H, camera.position.distanceTo(a) * .8); say(TX.count(n)); await tween(260, k => { f.position.lerpVectors(a, t, k); f.position.y += Math.sin(k * Math.PI) * .6; f.scale.setScalar(f.userData.full * (1 - .45 * k)); }); sfx.put(); set(); const c = cells()[i]; f.position.copy(f.userData.home); f.scale.setScalar(.001); tween(260, k => { f.scale.setScalar(Math.max(.001, f.userData.full * k)); }, ease.back).then(() => { f.userData.off = false; }); busy = false;
  }
  async function check() {
    if (busy || flag.guide) return; busy = true; idle = 0; const u = g.userData, talk = st === 4 ? [paper.children[1], job.text[1]] : rows().at(-1);
    if (n !== job.n) {
      miss++; off++; sfx.soft(); tween(1100, k => { u.s.look = -.15 + Math.sin(k * 21) * .55 * (1 - k); }, ease.line); await say(`${n < job.n ? DINNER.few : DINNER.many} ${off > 1 ? '' : DINNER.count}`.trim()); set(); busy = false; if (off > 1) { cells().forEach((b, i) => { if (i >= job.n && i < n) nope(b); }); await readAll(st === 3 ? rows().slice(1) : [talk]); if (st === 3 && !busy) say(DINNER.more); } return;
    }
    off = 0; set(); sfx.yay(); const c = mid(board); burst(c.x, c.y, 18); u.s.happy = 1; await say(DINNER.right); u.s.happy = 0;
    for (let k = 0; k < 3; k++) { n = Math.round(job.n * (2 - k) / 3); u.s.open = 1; await wait(200); set(); sfx.chew(job.food); tween(330, q => { u.s.open = 1 - Math.sin(q * Math.PI); }, ease.line); crumbs(job.food, spot(g)); await wait(330); } u.s.open = 0; u.s.happy = 1; await say(`${TX.dinner.yum} ${TX.dinner.full}`);
    await cast.roar(g); u.s.happy = 0; cast.speaker = null; if (queue.length) return enter(); note('dinner', miss); finish();
  }
  const teach = () => { const l = TX.dinner.guide; if (st > 1) { const go = { how: 'drag', at: () => { const f = foods.find(o => o.k === job.food), p = mid(board.querySelector('.ten')); return [at(f.f), p]; } }, done = { at: () => [mid(board.querySelector('.done'))] }, read = { at: () => rows().map(([b]) => mid(b)) }; return guide(steps(DINNER[st].guide, { 2: { 1: read, 2: go, 3: done }, 3: { 1: { at: () => [mid(cells()[0])] }, 2: read, 3: go }, 4: { 1: read, 2: go, 3: { at: () => rows().map(([b]) => mid(b.firstElementChild)) } } }[st])); } return guide([{ say: l[0], at: () => foods.map(o => at(o.f)) }, { say: l[1], at: () => [toScreen(spot(g))] }, { say: l[2], how: 'drag', at: () => { const m = toScreen(spot(g)); return foods.flatMap(o => [at(o.f), { x: m.x, y: m.y }]); } }, { say: TX.turn }]); };
  helpButton(async () => { if (busy) return; busy = true; cast.speaker = null; await teach(); cast.speaker = g; busy = false; idle = 0; want(); });
  async function home(f) { const a = f.position.clone(); await tween(380, k => { f.position.lerpVectors(a, f.userData.home, k); }, ease.back); sfx.put(); }
  const COL = { meat: 0xb5533a, fish: 0x9fc0cf, leaves: 0x5fae4a };
  function crumbs(k, p) { for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.07 + Math.random() * .06, 0), new THREE.MeshStandardMaterial({ color: COL[k] })); m.position.copy(p); m.userData = { x: (Math.random() - .5) * 2.4, y: 1 + Math.random() * 2, z: Math.random() * 1.6, l: 1.1 }; root.add(m); bits.push(m); } }
  async function feed(o) {
    if (busy) return; busy = true; idle = 0; const u = g.userData, f = o.f, right = BY[u.id].food; f.userData.off = true;
    if (o.k !== right) { sfx.soft(); u.s.open = 0; home(f).then(() => { f.userData.off = false; }); tween(1100, k => { u.s.look = -.15 + Math.sin(k * 21) * .55 * (1 - k); }, ease.line); miss++; await say(TX.dinner.no); busy = false; want(); return; }
    if (st > 1) return serve(o);
    const a = f.position.clone(), m = spot(g).clone(); u.s.open = 1; await tween(320, k => { f.position.lerpVectors(a, m, k); f.position.y -= .35 * k; f.scale.setScalar(f.userData.full * (1 - .25 * k)); }); ate++;
    for (let i = 0; i < 3; i++) { sfx.chew(o.k); const s = f.scale.x; tween(300, k => { u.s.open = 1 - Math.sin(k * Math.PI); }, ease.line); await wait(150); f.scale.setScalar(s * [.7, .55, .001][i]); crumbs(o.k, spot(g)); await wait(190); } u.s.open = 0; f.visible = false; u.s.happy = 1; sfx.step(ate * 2); const c = toScreen(spot(g)); burst(c.x, c.y, 12);
    await say(`${TX.count(ate)} ${TX.dinner.yum}`); u.s.happy = 0; f.position.copy(f.userData.home); f.visible = true; sfx.take(o.k); await tween(400, k => { f.scale.setScalar(Math.max(.001, f.userData.full * k)); }, ease.back); f.userData.off = false;
    if (ate < 3) { busy = false; idle = 0; say(TX.dinner.more); return; }
    sfx.yay(); u.s.happy = 1; await say(TX.dinner.full); await cast.roar(g); u.s.happy = 0; cast.speaker = null; if (queue.length) return enter(); note('dinner', miss); finish();
  }
  lay(); enter();
  const pickAt = (x, y) => foods.map(o => { const s = at(o.f); return [Math.hypot(s.x - x, s.y - y), o]; }).sort((a, b) => a[0] - b[0])[0], close = (x, y) => { const m = toScreen(spot(g)); return Math.hypot(m.x - x, m.y - y) < Math.max(110, g.userData.height * .2 * pxPer(spot(g))); };
  const inBody = (x, y) => { const u = g.userData, a = g.rotation.y, p = V.set(Math.cos(a) * u.mid, u.height * .5, -Math.sin(a) * u.mid).add(g.position), s = toScreen(p); return Math.hypot(s.x - x, s.y - y) < Math.max(u.len * .4, u.height * .5) * pxPer(p); };
  return {
    resize: lay,
    down(x, y) { if (busy || !g) return; const [d, o] = pickAt(x, y); if (d < 90) { drag = { o, x, y, far: 0 }; sfx.take(o.k); } },
    move(x, y) { if (!drag) return; drag.far = Math.max(drag.far, Math.hypot(x - drag.x, y - drag.y)); idle = 0; follow(camera, drag.o.f, x, y + 20, W, H, camera.position.z - Z - 1.6); g.userData.s.open = drag.o.k === BY[g.userData.id].food && close(x, y) ? .8 : 0; },
    up(x, y) { if (!drag) return; const { o, far } = drag; drag = null; g.userData.s.open = 0; if (far < 14) return feed(o); const b = board?.getBoundingClientRect(); close(x, y) || inBody(x, y) || (b && x > b.left - 30 && x < b.right + 30 && y > b.top - 60) ? feed(o) : home(o.f); },      // tapping works as well as dragging
    tap(x, y) { if (!busy && g && pickAt(x, y)[0] > 90 && inBody(x, y)) { idle = 0; want(); } },
    update(dt, t) {
      cast.update(dt, t); for (const m of [...bits]) { const v = m.userData; v.l -= dt; v.y -= 9 * dt; m.position.x += v.x * dt; m.position.y = Math.max(ground(m.position.x, m.position.z) + .05, m.position.y + v.y * dt); m.position.z += v.z * dt; if (v.l < 0) { bits.splice(bits.indexOf(m), 1); m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
      if (!busy && !drag && !flag.guide) { idle += dt; const f = foods.find(o => o.k === BY[g.userData.id].food); if (idle > (st === 4 ? 20 : st > 1 ? 13 : 9)) { idle = 0; want(); if (st > 1) return; tween(900, k => { f.f.position.y = f.f.userData.home.y + Math.abs(Math.sin(k * 6.28)) * .5; }, ease.line); } }
    },
  };
});
