// Stepping stones for age 6: some stones are gone. The child plans the whole way with arrows first, and then the dinosaur walks the plan.
import { THREE, look, tween, wait, el, burst, toScreen, flag, W, H } from './world.js';
import { land, ground, riverX, SPOT, WATER } from './land.js';
import { troupe, hop, ripple, place, swap } from './actors.js';
import { makeStone } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { me, note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { icon } from './icons.js';
import { BY, TX, pick } from './data.js';
import { STONES } from './stages.js';

const GO = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] }, T = STONES[4], MOST = 14;
/** The shortest way from the left bank (row a) over the stones to the right bank (row b), or null. */
export function way(cols, rows, has, a, b) {
  const seen = new Set([`0,${a}`]), list = has(0, a) ? [[0, a, ['right']]] : [];
  for (const [c, r, p] of list) { if (c === cols - 1 && r === b) return [...p, 'right']; for (const d in GO) { const x = c + GO[d][0], y = r + GO[d][1], k = `${x},${y}`; if (x < 0 || y < 0 || x >= cols || y >= rows || seen.has(k) || !has(x, y)) continue; seen.add(k); list.push([x, y, [...p, d]]); } }
  return null;
}
/** Stones with gaps, so that the way needs a turn: more hops than going straight. */
export function river(cols, rows, extra) {
  for (; ;) {
    const a = Math.random() * rows | 0, b = Math.random() * rows | 0, on = new Set(); for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (Math.random() < .68) on.add(`${c},${r}`);
    const has = (c, r) => on.has(`${c},${r}`), p = way(cols, rows, has, a, b); if (!p || p.length < cols + 1 + Math.abs(a - b) + extra || p.length > MOST - 2) continue; return { cols, rows, a, b, has, best: p };
  }
}

export function path(dest, { root, finish }) {
  const Z = SPOT.river[1], cx = riverX(Z); let L = cx - 4, R = cx + 4; while (ground(L, Z) < -.12) L -= .1; while (ground(R, Z) < -.12) R += .1; land.focus(cx, Z, 16); ambient('river', .6);
  const cast = troupe(root), top = WATER + .3, hero = cast.add(me?.pic ?? 'triceratops', { size: 3.1, baby: true }, L - 1.5, Z, 0), pal = cast.add(dest, { size: Math.min(6, 3.4 + BY[dest].len * .26) }, R + 3, Z, Math.PI + .5); hero.userData.s.still = true;
  let q = null, stones = [], plan = [], busy = true, round = 0, miss = 0, idle = 0, dots = false, marks = []; const V = new THREE.Vector3();
  const gx = () => (R - L) / (q.cols + 1), X = c => L + gx() * (c + 1), zz = r => Z + (r - (q.rows - 1) / 2) * 2.6, bank = r => [L - 1.5, ground(L - 1.5, zz(r)), zz(r)];
  const list = el('<ol class="steps"></ol>'), pad = el(`<div class="pad">${Object.keys(GO).map(d => `<button class="go-${d}" data-d="${d}" aria-label="${d}">${icon('arrow')}</button>`).join('')}<button class="mini" data-undo="1" aria-label="Undo">${icon('undo')}</button><button class="done" aria-label="Go">${icon('check')}</button></div>`);
  const view = () => { const wide = W > H, a = list.getBoundingClientRect(), b = pad.getBoundingClientRect(); look(cx + (wide ? .4 : 1), 0, Z - .1, wide ? R - L + 9.6 : R - L + 9.8, 11.6, .95, wide ? { t: 66, r: W - b.left + 4, b: H - a.top } : { t: 110, b: H - a.top }); };
  const show = (now = -1, bad = -1) => {
    const n = Math.max(q.best.length, plan.length); list.innerHTML = Array.from({ length: n }, (_, i) => plan[i] ? `<li class="on ${i === now ? 'now' : ''} ${i === bad ? 'wrong' : ''}" data-i="${i}"><span class="go-${plan[i]}">${icon('arrow')}</span></li>` : '<li></li>').join('');
    marks.forEach(m => m.remove()); marks = []; if (!dots) return; let c = -1, r = q.a; for (const d of plan) { c += GO[d][0]; r += GO[d][1]; const m = el('<i class="spotmark"></i>'); m.pos = new THREE.Vector3(c < q.cols ? X(c) : R + .9, top + .1, zz(r)); marks.push(m); }
  };
  function lay() {
    q = river(round ? 5 : 4, round ? 4 : 3, round ? 2 : 1); plan = []; dots = false; stones.forEach(o => o.g.removeFromParent()); stones = [];
    for (let c = 0; c < q.cols; c++) for (let r = 0; r < q.rows; r++) if (q.has(c, r)) { const g = makeStone(Math.min(1.12, gx() * .43)); g.position.set(X(c), top, zz(r)); g.rotation.y = Math.random() * 6; root.add(g); stones.push({ g, c, r }); }
    const [x, y, z] = bank(q.a), far = R + 2.9; hero.position.set(x, y, z); hero.rotation.y = 0; place(pal, far, zz(q.b), Math.PI + .5); show(); view();
  }
  function add(d, b) {
    if (busy || flag.guide || plan.length >= MOST) return; idle = 0; pad.querySelector('.hint')?.classList.remove('hint');
    if (!plan.length && d !== 'right') { b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 500); sfx.soft(); pad.querySelector('.go-right').classList.add('hint'); return; }      // from the bank there is only one way: into the river
    plan.push(d); sfx.step(plan.length - 1); show();
  }
  pad.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) add(b.dataset.d, b); else if (b.dataset.undo) { if (busy || !plan.length) return; idle = 0; plan.pop(); sfx.wipe(); show(); } else walk(); };
  const back = async () => { const [x, y, z] = bank(q.a); await hop(hero, x, y, z, 3); sfx.foot(.4, 1.4); await tween(200, k => { hero.rotation.y *= 1 - k; }); };
  async function walk() {
    if (busy || flag.guide) return; idle = 0; if (!plan.length) { say(T.idle); return; } busy = true; let c = -1, r = q.a;
    for (const [i, d] of plan.entries()) {
      c += GO[d][0]; r += GO[d][1]; show(i); sfx.step(i);
      if (c === q.cols && r === q.b) return home();
      if (!q.has(c, r) || c < 0) {
        miss++; const x = c < 0 ? L + .4 : Math.min(X(c), R - .5), z = zz(r); await hop(hero, x, WATER - .75, z); sfx.splash(1); ripple(root, x, z, 1); ripple(root, x, z, .6); const s = toScreen(V.set(x, 0, z)); burst(s.x, s.y, 8); show(-1, i);
        await say(T.wet); await back(); dots = true; show(-1, i); busy = false; idle = 0; return;
      }
      await hop(hero, X(c) - .1, top + .03, zz(r)); sfx.stone(); ripple(root, X(c), zz(r), .8); await wait(90);
    }
    miss++; show(); await say(T.short); await back(); dots = true; show(); busy = false; idle = 0;
  }
  async function home() {
    const z = zz(q.b); await hop(hero, R + .9, ground(R + .9, z), z, 1.6); sfx.foot(.5, 1.4); sfx.yay(); const s = toScreen(hero); burst(s.x, s.y, 26); cast.roar(pal); pal.userData.s.happy = 1; marks.forEach(m => m.remove()); marks = []; await wait(900); await say(T.good); pal.userData.s.happy = 0;
    if (!round++) { await say(T.again); await swap(lay); busy = false; idle = 0; say(T.idle); return; }
    note('stones', miss); pad.remove(); list.remove(); pal.userData.s.happy = 1; await say(`${TX.stones.end} ${TX.is(dest)}`); await wait(500); finish();
  }
  const btn = d => mid(pad.querySelector('.go-' + d)), teach = async () => { if (busy && round) return; const b = busy; busy = true; await guide(steps(T.guide, { 1: { at: () => stones.slice(0, 1).map(() => toScreen(V.set(X(1), top, Z))) }, 2: { at: () => ['right', 'up', 'right', 'down'].map(btn) }, 3: { at: () => [mid(pad.querySelector('.done'))] } })); busy = b; idle = 0; };
  helpButton(async () => { if (!busy) { await teach(); if (dots) say(T.dots); } });
  lay(); (async () => { await wait(500); cast.roar(pal); pal.userData.s.happy = 1; await wait(900); await teach(); pal.userData.s.happy = 0; busy = false; say(T.idle); })();
  return {
    resize: view,
    update(dt, t) {
      view(); cast.update(dt, t); hero.userData.s.look = .2 * Math.sin(t * .6); for (const o of stones) o.g.position.y = top + Math.sin(t * 1.3 + o.g.position.x * 3 + o.g.position.z) * .02;
      for (const m of marks) { const s = toScreen(m.pos); m.style.left = s.x + 'px'; m.style.top = s.y + 'px'; }
      if (!busy && !flag.guide) { idle += dt; if (idle > 14) { idle = 0; say(dots && plan.length ? T.dots : T.idle); if (miss > 1) { let i = 0; while (i < plan.length && plan[i] === q.best[i]) i++; if (i === plan.length) pad.querySelector('.go-' + q.best[i])?.classList.add('hint'); } } }
    },
  };
}
