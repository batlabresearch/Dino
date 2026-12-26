// Make a dinosaur: pick a body and colours, add a pattern, draw on the skin with a finger, then it lives in the valley.
import { tr } from './lang.js';
import { THREE, define, camera, fit, look, tween, wait, ease, el, burst, toScreen, pxPer, flag, W, H } from './world.js';
import { land, ground, riverX, SPOT, WATER } from './land.js';
import { place, facing, troupe } from './actors.js';
import { release } from './dino.js';
import { INKS, lookOf, dab, pack, makeOwn } from './own.js';
import { PIC } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, save, note } from './store.js';
import { icon } from './icons.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { readAll, rich, ear } from './cards.js';
import { DINOS, BY, TX, pick, shuffle } from './data.js';
import { SHOP, order, hidden } from './stages.js';
let taught = 0; const KINDS = ['plain', 'stripes', 'spots', 'patches'], hex = c => '#' + c.toString(16).padStart(6, '0');

define('maker', (_, { root, finish }) => {
  const st = S.stage.maker; let Z = 4, OX = 0; land.focus(0, Z, 10); ambient('valley', .5); const cast = troupe(root), ray = new THREE.Raycaster(), M4 = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3();
  const me = { base: pick(['triceratops', 'stegosaurus', 'parasaurolophus', 'tyrannosaurus']), skin: Math.random() * 8 | 0, ink: 0, kind: 0 }; me.ink = (me.skin + 3) % 10; let strokes = [], undo = [], g = null, tab = 'body', pen = 0, big = false, busy = true, turn = 0, still = 0;
  // stages 2 to 4: somebody wants a dinosaur; stage 5: a dinosaur that can hide in a place
  const need = st > 1 && st < 5 ? order(st) : [], places = shuffle(['grass', 'sand', 'water']).slice(0, 2), who = pick(DINOS).id; let place5 = null, paper = null, miss = 0, seeker = null; const fits = o => me[o.k] === o.v && (o.k !== 'ink' || me.kind > 0);
  while (need.length && need.some(fits)) { me.base = pick(DINOS).id; me.skin = Math.random() * 10 | 0; me.kind = 0; me.ink = (me.skin + 3) % 10; }      // nothing is right at the start
  const SIZE = 6.4, home = () => -.32 + turn;
  const cam = () => { if (st > 1) { const wide = W > H, h = Math.max(3.6, g?.userData.height ?? 3), a = paper?.getBoundingClientRect(), b = tray.isConnected ? tray.getBoundingClientRect().height + 20 : 24, side = tabs.isConnected ? tabs.getBoundingClientRect().right + 6 : 20; return look(OX, (place5 === 'water' ? WATER : ground(OX, Z)) + h * .48, Z, seeker ? 11.5 : 7.4, h + (st === 5 ? 1.6 : 1.2), st === 5 ? .42 : .15, { l: wide ? side : side * .8, t: wide ? 74 : 112, r: wide && a ? W - a.left : 0, b: a && !wide ? H - a.top + 8 : st === 5 && !tray.isConnected ? 210 : b }); } const wide = W > H, u = g?.userData, h = Math.max(3.6, u?.height ?? 3), k = fit(wide ? 9.4 : 7.2, h * (wide ? 1.5 : 1.7) + 2.2); camera.position.set(wide ? -.1 : 0, h * .5 + k * .13, Z + k); camera.lookAt(wide ? -.1 : 0, h * .5 - (wide ? .65 : 1.1), Z); camera.updateMatrixWorld(); };
  const sit = () => { const u = g.userData, a = home(); place(g, OX - u.mid * Math.cos(a), Z + u.mid * Math.sin(a), a); g.position.y = place5 === 'water' ? WATER - .4 : ground(OX, Z); };
  function build() {
    const old = g; let size = SIZE; if (st === 5 && !me.kind) me.ink = me.skin;      // plain means one colour from head to tail
    g = makeOwn({ ...me, dabs: pack(strokes.flat()) }, size); if (g.userData.height > 5) { size *= 5 / g.userData.height; release(g); g = makeOwn({ ...me, dabs: pack(strokes.flat()) }, size); } g.userData.s.still = true; g.userData.s.look = -.12; root.add(g); if (old) { cast.list.splice(cast.list.indexOf(old), 1); release(old); } cast.list.push(g); sit(); for (let i = 0; i < 20; i++) g.userData.tick(.05, 1); pose(); if (st < 4) mark();
  }
  const snap = () => { undo.push({ ...me, strokes: strokes.map(s => [...s]) }); if (undo.length > 12) undo.shift(); };
  /** While the child draws, the body stands quite still, so that the paint lands under the finger. */
  const pose = () => { if (!still) return; const u = g.userData; for (const o of Object.values(u.bones)) o.quaternion.slerp(new THREE.Quaternion(), still); u.bones.lidL.rotation.x = u.bones.lidR.rotation.x = 0; };

  const tabs = el(`<div class="tabs">${[['body', 'body', 'Body'], ['color', 'drops', 'Color'], ['pattern', 'stripes', 'Pattern'], ['draw', 'brush', 'Draw']].slice(0, st === 5 ? 3 : 4).map(([k, i, t]) => `<button data-k="${k}" aria-label="${t}">${icon(i)}</button>`).join('')}</div>`), tray = el('<div class="tray"></div>'), ok = el(`<button class="done" aria-label="Done">${icon('check')}</button>`, () => st === 1 ? send() : st === 5 ? test() : check());
  const inks = (on, key) => INKS.map(([n, c], i) => `<button class="ink ${i === on ? 'on' : ''}" data-${key}="${i}" aria-label="${n}" style="--c:${hex(c)}"></button>`).join('');
  function open(k, quiet) {
    tab = k; [...tabs.children].forEach(b => b.classList.toggle('on', b.dataset.k === k)); tray.classList.toggle('shop', k === 'body');
    if (k === 'body') tray.innerHTML = DINOS.map(d => `<button data-b="${d.id}" class="${d.id === me.base ? 'on' : ''}" aria-label="${d.en}"><img src="${PIC[d.id]}" alt=""></button>`).join('');
    if (k === 'color') tray.innerHTML = inks(me.skin, 's');
    if (k === 'pattern') tray.innerHTML = KINDS.map((n, i) => `<button class="tool ${i === me.kind ? 'on' : ''}" data-n="${i}" aria-label="${n}">${icon(n)}</button>`).join('') + '<hr>' + inks(me.ink, 'i');
    if (k === 'draw') tray.innerHTML = [['brush', 0], ['spot', 1]].map(([n, v]) => `<button class="tool ${!!v === big ? 'on' : ''}" data-t="${v}" aria-label="${n}">${icon(n)}</button>`).join('') + '<hr>' + inks(pen, 'p') + `<hr><button class="mini" data-u="1" aria-label="Undo">${icon('undo')}</button>`;
    const a = still, b = k === 'draw' ? 1 : 0; if (a !== b) tween(350, q => { still = a + (b - a) * q; }); if (b && turn) { const t = turn; tween(350, q => { turn = t * (1 - q); }); } if (!quiet) say(TX.maker[k]); hint();
  }
  /* the order */
  const lines = () => [...paper.children], drops = i => `<i class="swatch" style="--c:${hex(INKS[i][1])}"></i>`, TAB = { base: 'body', skin: 'color', kind: 'pattern', ink: 'pattern' }, KEY = { base: 'b', skin: 's', kind: 'n', ink: 'i' };
  if (need.length) { paper = el(`<div class="order">${need.map(o => `<button class="line">${st === 4 || o.k === 'base' ? ear : o.k === 'skin' ? drops(o.v) : icon(KINDS[o.v])}<span>${rich(o.t)}</span></button>`).join('')}</div>`); paper.onclick = e => { const b = e.target.closest('.line'); if (b && !busy && !flag.guide) readAll([[b, need[lines().indexOf(b)].t]]); }; }
  const mark = () => { if (paper) need.forEach((o, i) => lines()[i].classList.toggle('met', fits(o))); }, wish = () => readAll(need.map((o, i) => [lines()[i], o.t]));
  /** After two mistakes the right buttons light up. */
  function hint() { document.querySelectorAll('.tabs .hint,.tray .hint').forEach(b => b.classList.remove('hint')); const o = need.find(q => !fits(q)); if (!o || miss < 2) return; if (tab !== TAB[o.k]) tabs.querySelector(`[data-k="${TAB[o.k]}"]`).classList.add('hint'); else tray.querySelector(`[data-${KEY[o.k]}="${o.v}"]`)?.classList.add('hint'); }
  async function check() {
    if (busy || flag.guide) return; const bad = need.map((o, i) => fits(o) ? null : i).filter(i => i !== null); mark();
    if (bad.length) { miss++; sfx.soft(); hint(); bad.forEach(i => { lines()[i].classList.add('look'); }); wait(3500).then(() => lines().forEach(b => { b.classList.remove('look'); if (st === 4) b.classList.remove('met'); })); if (await say(SHOP.check) && st < 4) readAll([[lines()[bad[0]], need[bad[0]].t]]); return; }
    busy = true; note('maker', miss); tabs.remove(); tray.remove(); ok.remove(); sfx.yay(); g.userData.s.happy = 1; const c = cast.add(who, { size: Math.min(6, 3.6 + BY[who].len * .24) }, OX + 4.6, Z - 2, Math.PI + .55); await cast.enter(c, OX + 4.6, Z - 2, Math.PI + .55, 2.6); cast.speaker = c; cast.roar(c, .8); await wait(900); burst(W / 2, H * .4, 30); await say(SHOP.perfect); cast.speaker = null; busy = false; paper.remove(); paper = null; send();
  }
  /* hide and seek */
  async function move(p, first) {
    const v = document.getElementById('veil'); if (!first) { v.classList.add('on'); await wait(320); } place5 = p; [OX, Z] = p === 'grass' ? [0, 4] : p === 'sand' ? [SPOT.dig[0], SPOT.dig[1] + 1] : [riverX(SPOT.river[1]), SPOT.river[1]]; land.focus(OX, Z, 11); ambient(p === 'water' ? 'river' : 'valley', p === 'water' ? .6 : .5); turn = 0; while (hidden(p, me)) me.skin = Math.random() * 10 | 0; if (me.ink === me.skin) me.ink = (me.skin + 3) % 10; build(); cam(); if (!first) { v.classList.remove('on'); await wait(300); }
  }
  /** The right colours melt into the place while somebody is looking: k = 0 ... 1. */
  function melt(k) {
    const u = g.userData.meshes.live.material.userData.u, tone = { grass: [0x7f9445, 0x93a55a, 0x5d7534], sand: [0xc9b27c, 0xdac795, 0xa98f5c], water: [0x3f93a8, 0x62afbf, 0x2b7288] }[place5];
    for (const [n, c] of [['cBack', tone[0]], ['cBelly', tone[1]], ['cMark', tone[2]], ['cAcc', tone[2]]]) { const was = u[n].was ??= u[n].value.clone(); u[n].value.copy(was).lerp(new THREE.Color(c), k * .8); }
  }
  const choose = () => new Promise(res => { const box = el(`<div class="whys two">${[['eye', SHOP.easy, 0], ['noeye', SHOP.hard, 1]].map(([i, t, k]) => `<button class="why" data-k="${k}">${icon(i)}<span>${tr(t).replace(/[!！]/, '')}</span></button>`).join('')}</div>`), read = () => say(SHOP.guess).then(k => k && readAll([...box.children].map((b, i) => [b, i ? SHOP.hard : SHOP.easy]))); read(); box.onclick = e => { const b = e.target.closest('.why'); if (!b) return; sfx.tap(); box.remove(); res(b.dataset.k === '1'); }; });
  async function test() {
    if (busy || flag.guide) return; busy = true; tabs.remove(); tray.remove(); ok.style.display = 'none'; if (turn) { const t = turn; tween(300, q => { turn = t * (1 - q); sit(); }); } const guess = await choose(), hid = hidden(place5, me); let gone; g.userData.s.look = -.1;
    const id = me.base === 'tyrannosaurus' ? 'spinosaurus' : 'tyrannosaurus'; seeker = cast.add(id, { size: 6.5 }, OX - 6.4, Z - 2.2, -.2); const came = cast.enter(seeker, OX - 6.4, Z - 2.2, -.2, 3.4, 9); say(SHOP.seek); if (hid) tween(1500, melt); await came; const s = seeker.userData.s; await tween(2200, k => { s.look = Math.sin(k * 12.6) * .6; }, ease.line); s.look = 0; cast.speaker = seeker;
    if (hid) { await say(SHOP.lost); tween(900, k => melt(1 - k)); cast.speaker = null; gone = cast.leave(seeker, -1, 2.5); g.userData.s.happy = 1; await wait(500); sfx.yay(); burst(W / 2, H * .4, 24); } else { cast.roar(seeker, .8); await say(SHOP.found); cast.speaker = null; sfx.boing(); g.userData.s.happy = 1; await wait(500); }
    await say(`${guess === hid ? SHOP.right : SHOP.look} ${hid ? SHOP.same : SHOP.other}`); g.userData.s.happy = 0; const old = seeker; if (!hid) gone = cast.leave(old, -1, 2.5); await gone; seeker = null; if (!hid) miss++;
    if (hid && !places.length) { note('maker', Math.max(0, miss - 1)); await say(SHOP.end); busy = false; return send(); }
    if (hid) await move(places.shift()); document.getElementById('layer').append(tabs, tray); ok.style.display = ''; open(hid ? 'color' : tab, true); busy = false; await say(hid ? `${SHOP.next} ${SHOP.place[place5]}` : SHOP.change);
  }
  tabs.onclick = e => { const b = e.target.closest('button'); if (b && !busy) { sfx.tap(); open(b.dataset.k); } };
  const puff = () => { const f = g.scale.clone(); tween(480, k => { const q = Math.sin(k * Math.PI * 2) * .09 * (1 - k); g.scale.set(f.x * (1 - q), f.y * (1 + q), f.z * (1 - q)); }, ease.line); };
  tray.onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return; const d = b.dataset;
    if (d.b) { if (d.b === me.base) return; snap(); me.base = d.b; strokes = []; build(); puff(); sfx.bloop(); open(tab, true); say(TX.name(d.b)); }
    else if (d.s) { snap(); me.skin = +d.s; if (me.ink === me.skin) me.ink = (me.skin + 3) % 10; build(); puff(); sfx.pour(); open(tab, true); say(TX.colors[INKS[d.s][0]]); }
    else if (d.n) { snap(); me.kind = +d.n; if (me.kind && me.ink === me.skin) me.ink = (me.skin + 3) % 10; build(); puff(); d.n === '0' ? sfx.wipe() : sfx.stamp(); open(tab, true); say(TX.maker[KINDS[d.n]]); }
    else if (d.i) { snap(); me.ink = +d.i; if (!me.kind) me.kind = 1; build(); puff(); sfx.pour(); open(tab, true); say(TX.colors[INKS[d.i][0]]); }
    else if (d.p) { pen = +d.p; sfx.tap(); open(tab, true); say(TX.colors[INKS[d.p][0]]); }
    else if (d.t) { big = d.t === '1'; sfx.tap(); open(tab, true); }
    else if (d.u) { const u = undo.pop(); sfx.wipe(); if (!u) return; strokes = u.strokes; for (const k of ['base', 'skin', 'ink', 'kind']) me[k] = u[k]; build(); }
  };

  /* drawing: the nearest point of the skin under the finger */
  let line = null, lastP = null, spin = false;
  function under(x, y) {
    ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const u = g.userData, m = u.meshes.live, P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array; g.updateWorldMatrix(true, true); M4.copy(u.inner.matrixWorld).invert(); O.copy(ray.ray.origin).applyMatrix4(M4); D.copy(ray.ray.direction).transformDirection(M4);
    const near = .035 * (u.len / u.k); let best = -1, score = 1e9; for (let i = 0; i < P.length; i += 3) { const a = P[i] - O.x, b = P[i + 1] - O.y, c = P[i + 2] - O.z, l = a * D.x + b * D.y + c * D.z, q = Math.sqrt(Math.max(0, a * a + b * b + c * c - l * l)); if (q > near || (N[i] * D.x + N[i + 1] * D.y + N[i + 2] * D.z) > 0) continue; const s = l + q * 3; if (s < score) { score = s; best = i; } }
    return best < 0 ? null : [P[best], P[best + 1], P[best + 2]];
  }
  const radius = () => (big ? 26 : 13) * Math.max(1, Math.min(W, H) / 700) / pxPer(new THREE.Vector3(0, g.userData.height * .5, Z)) / g.userData.k;
  function put(x, y) {
    const r = radius(), steps = lastP ? Math.max(1, Math.ceil(Math.hypot(x - lastP.x, y - lastP.y) / (big ? 20 : 9))) : 1, from = lastP ?? { x, y }; if (strokes.flat().length > 1600) return;
    for (let i = 1; i <= Math.min(steps, 12); i++) { const p = under(from.x + (x - from.x) * i / steps, from.y + (y - from.y) * i / steps); if (p) { const o = [...p, pen, r]; line.push(o); dab(g, o); } } lastP = { x, y };
  }

  async function teach() { taught = st; const l = TX.maker.guide, t = [...tabs.children]; if (st > 1) { const a = { at: () => t.slice(1, 3).map(mid) }, fin = { at: () => [mid(ok)] }, read = { at: () => lines().map(b => mid(b.firstElementChild)) }; return guide(steps(SHOP[st].guide, { 2: { 1: read, 2: fin }, 3: { 1: read, 2: a, 3: fin }, 4: { 1: read, 2: read, 3: fin }, 5: { 1: a, 2: { at: () => [mid(t[1]), mid(ok)] } } }[st])); } await guide([{ say: l[0] }, { say: l[1], at: () => [mid(t[0]), mid(t[1])] }, { say: l[2], at: () => [mid(t[2])] }, { say: l[3], how: 'drag', at: () => { const s = toScreen(new THREE.Vector3(0, g.userData.height * .5, Z)); return [{ x: s.x - 90, y: s.y }, { x: s.x + 20, y: s.y - 30 }, { x: s.x + 100, y: s.y + 10 }]; } }, { say: l[4], at: () => [mid(ok)] }, { say: TX.turn }]); }
  helpButton(async () => { if (st > 1 && busy) return; await teach(); if (st > 1) start(); });
  const start = () => st === 5 ? say(SHOP.place[place5]) : st === 4 ? say(SHOP[4].guide[1]) : wish();
  async function send() {
    if (busy || flag.guide) return; busy = true; tabs.remove(); tray.remove(); ok.remove(); if (still) tween(300, k => { still = 1 - k; }); sfx.yay(); burst(W / 2, H * .4, 40);
    const o = { id: 'd' + Date.now().toString(36), ...me, dabs: pack(strokes.flat()) }, p = makeOwn(o, 4); PIC.draw('mine', p); release(p); o.img = PIC.mine; S.mine.push(o); while (S.mine.length > 6) S.mine.shift(); save();
    g.userData.s.happy = 1; cast.speaker = null; await say(TX.maker.done); await cast.roar(g); say(TX.maker.live); cast.go(g, OX + 12, Z - 5, null, 1.5); await wait(3400); finish({ mine: true });
  }
  (async () => {
    if (st === 5) { await move(places.shift(), true); open('color', true); await wait(700); } else { build(); cam(); open('body', true); mark(); await cast.enter(g, g.position.x, g.position.z, home(), 2.4); await cast.settle([[g, OX - g.userData.mid * Math.cos(home()), Z + g.userData.mid * Math.sin(home()), home()]]); }
    if (taught !== st) await teach(); busy = false; st > 1 ? start() : say(TX.maker.body);
  })();
  return {
    resize: cam,
    down(x, y) { spin = false; if (busy || tab !== 'draw') { spin = !busy; return; } if (!under(x, y)) { spin = true; return; } snap(); line = []; strokes.push(line); lastP = null; put(x, y); },
    move(x, y, dx) { if (line) { put(x, y); sfx.paint(x, y); } else if (spin && tab !== 'draw') turn += dx * .008; },
    up() { if (line && !line.length) { strokes.pop(); undo.pop(); } line = null; lastP = null; spin = false; },
    tap(x, y) { if (busy || tab === 'draw') return; sfx.boing(); g.userData.s.happy = 1; wait(1300).then(() => { if (!busy) g.userData.s.happy = 0; }); cast.roar(g, .7); if (st > 1) start(); },
    update(dt, t) { cast.update(dt, t); if (!busy) sit(); pose(); cam(); },
  };
});
