// Stepping stones for age 7: the friend is some meters away, and every hop has the same length. How many hops? Guess, test, look at the list, and guess again.
import { THREE, look, tween, wait, el, burst, toScreen, flag, W, H } from './world.js';
import { land, ground, riverX, SPOT, WATER } from './land.js';
import { troupe, hop, ripple } from './actors.js';
import { makeStone } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { me, note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { icon } from './icons.js';
import { BY, TX, NUM, cap, pick } from './data.js';
import { STONES } from './stages.js';

const T = STONES[5], MOST = 12;
/** Two rivers: how long one hop is (meters), and how many hops it takes. The second one has longer hops. */
export const rounds = () => { const a = pick([2, 3]), b = pick([4, 5]); return [[a, 4 + (Math.random() * 3 | 0)], [b, 3 + (Math.random() * 4 | 0)]]; };

export function hops(dest, { root, finish }) {
  const Z = SPOT.river[1], cx = riverX(Z); let L = cx - 4, R = cx + 4; while (ground(L, Z) < -.12) L -= .1; while (ground(R, Z) < -.12) R += .1; land.focus(cx, Z, 18); ambient('river', .6);
  const cast = troupe(root), top = WATER + .3, X0 = L - .9, X1 = R + 1.1, hero = cast.add(me?.pic ?? 'triceratops', { size: 3, baby: true }, X0, Z, 0), size = Math.min(6, 3.4 + BY[dest].len * .26), pal = cast.add(dest, { size }, X1 + 1.2, Z - 2.8, Math.PI + .5); hero.userData.s.still = true;
  const all = rounds(); let round = 0, [len, need] = all[0], n = 3, busy = true, miss = 0, idle = 0, stones = [], tags = []; const V = new THREE.Vector3(), x = k => X0 + (X1 - X0) * k / need, high = k => x(k) > L - .2 && x(k) < R + .2 ? top + .03 : ground(x(k), Z);
  const desk = el(`<div class="desk"><ul class="tries"></ul><div class="choose"><button class="mini" data-k="-1" aria-label="Fewer">${icon('minus')}</button><div class="much">${icon('stones')}<b>3</b></div><button class="mini" data-k="1" aria-label="More">${icon('plus')}</button></div><button class="done" aria-label="Go">${icon('check')}</button></div>`), much = desk.querySelector('.much b'), tries = desk.querySelector('.tries');
  const tag = (cls, html, px, py) => { const e = el(`<i class="metre ${cls}">${html}</i>`); e.pos = new THREE.Vector3(px, py, Z); tags.push(e); return e; };
  const view = () => { const wide = W > H, b = desk.getBoundingClientRect(); look((X0 + X1) / 2 + (wide ? .9 : 1.5), .7, Z, wide ? X1 - X0 + 6.4 : X1 - X0 + 6.6, 7.6, .46, { t: wide ? 60 : 100, b: H - b.top }); };
  const set = v => { n = Math.max(1, Math.min(MOST, v)); much.textContent = n; };
  desk.onclick = e => { const b = e.target.closest('button'); if (!b || busy || flag.guide) return; idle = 0; if (b.dataset.k) { const o = n; set(n + +b.dataset.k); n !== o ? sfx.step(n - 1) : sfx.soft(); if (n !== o) say(cap(NUM[n]) + '!'); } else jump(); };
  function lay() { tags.forEach(t => t.remove()); tags = []; tries.replaceChildren(); [len, need] = all[round]; set(3); tag('goal', `${len * need} <small>m</small>`, X1, -1.7); tag('', '0', X0, -1.1); }
  async function clean() { const old = stones; stones = []; await tween(500, k => old.forEach(g => { g.position.y = top - 1.2 * k; })); old.forEach(g => g.removeFromParent()); }
  async function jump() {
    busy = true; let now = null; const guess = n, li = document.createElement('li'); li.innerHTML = `<b>${guess}</b>${icon('stones')}<b>→</b><b>${guess * len} m</b>`;
    for (let k = 1; k <= Math.min(guess, need + 2); k++) {      // two hops too many are enough to see it
      const wet = x(k) > L - .2 && x(k) < R + .2; let g = null; if (wet) { g = makeStone(.9); g.position.set(x(k), top - 1.2, Z); g.rotation.y = k * 2; root.add(g); stones.push(g); tween(330, q => { g.position.y = top - 1.2 * (1 - q); }); }
      sfx.step(k - 1); await hop(hero, x(k), high(k), Z, 1.1); if (wet) { sfx.stone(); ripple(root, x(k), Z, .75, .6); } else sfx.foot(.5, 1.4); if (now) { now.classList.remove('jump'); now.pos.y = -1.1; } now = tag('jump', `${k * len} m`, x(k), 3); await wait(120);
    }
    while (tries.children.length > 3) tries.firstChild.remove(); tries.append(li);
    if (guess === need) {
      li.className = 'good'; sfx.yay(); const s = toScreen(hero); burst(s.x, s.y, 28); cast.roar(pal); pal.userData.s.happy = 1; await wait(800); await say(T.good); pal.userData.s.happy = 0;
      if (!round++) { await clean(); await hop(hero, X0, ground(X0, Z), Z, 3); hero.rotation.y = 0; lay(); await say(T.next); busy = false; idle = 0; return; }
      tags.forEach(t => t.remove()); tags = []; note('stones', Math.max(0, miss - 2)); desk.remove(); pal.userData.s.happy = 1; await say(`${TX.stones.end} ${TX.is(dest)}`); await wait(400); return finish();      // the first guess of each river can only be a guess
    }
    li.className = guess < need ? 'low' : 'high'; miss++; sfx.soft(); await say(guess < need ? T.low : T.high); await Promise.all([hop(hero, X0, ground(X0, Z), Z, 3), clean()]); await tween(200, k => { hero.rotation.y *= 1 - k; }); tags.slice(2).forEach(t => t.remove()); tags = tags.slice(0, 2);
    busy = false; idle = 0; if (tries.children.length > 1) say(T.list);
  }
  const teach = async () => { const b = busy, c = desk.querySelectorAll('.mini'); busy = true; await guide(steps(T.guide, { 2: { at: () => [mid(tags[0])] }, 3: { at: () => [mid(c[0]), mid(c[1])] }, 4: { at: () => [mid(desk.querySelector('.done'))] } })); busy = b; idle = 0; };
  helpButton(async () => { if (!busy) await teach(); });
  lay(); view(); (async () => { await wait(500); cast.roar(pal); pal.userData.s.happy = 1; await wait(900); await teach(); pal.userData.s.happy = 0; busy = false; say(T.idle); })();
  return {
    resize: view,
    update(dt, t) {
      view(); cast.update(dt, t); hero.userData.s.look = .2 * Math.sin(t * .6);
      for (const e of tags) { const s = toScreen(V.copy(e.pos)); e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; }
      if (!busy && !flag.guide) { idle += dt; if (idle > 14) { idle = 0; say(tries.children.length ? T.list : T.idle); } }
    },
  };
}
