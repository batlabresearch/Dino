// Stepping stones: tap the numbers in order, and the child's own dinosaur hops over the river to a friend.
import { define, camera, fit, tween, wait, el, burst, toScreen, pxPer, flag, W, H } from './world.js';
import { land, ground, riverX, riverW, SPOT, WATER } from './land.js';
import { troupe, hop, ripple } from './actors.js';
import { makeStone } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, me, note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { nope } from './cards.js';
import { DINOS, BY, TX, pick } from './data.js';
import { STONES, sum } from './stages.js';
import { path } from './path.js';
import { hops } from './hops.js';

// a sum on a stone: the numbers, and the same number of dots
const sumFace = (a, b) => `<b>${a}<i>+</i>${b}</b><span>${[a, b].map(k => `<s>${'<u></u>'.repeat(k)}</s>`).join('')}</span>`, split = n => { const a = 1 + (Math.random() * (n - 1) | 0); return a * 2 < n ? [n - a, a] : [a, n - a]; };

define('stones', ({ dest = pick(DINOS.filter(d => d.id !== me?.pic)).id }, { root, finish }) => {
  const st = S.stage.stones; if (st > 3) return (st === 4 ? path : hops)(dest, { root, finish });
  // stage 1 counts from 1, stage 2 goes on from 11, 12 or 13, and in stage 3 every stone has a sum
  const N = st === 1 ? S.level.stones : st === 2 ? 8 : 7, plus = st === 1 ? 0 : st === 2 ? 10 + (Math.random() * 3 | 0) : 1, low = st === 3 ? 2 : 1, Z = SPOT.river[1], cx = riverX(Z); let L = cx - 4, R = cx + 4; while (ground(L, Z) < -.12) L -= .1; while (ground(R, Z) < -.12) R += .1;
  land.focus(cx, Z, 15); ambient('river', .6); const cast = troupe(root), gap = (R - L) / (N + 1), r = Math.min(.92, gap * (st === 3 ? .47 : .43)), top = WATER + .3;
  const hero = cast.add(me?.pic ?? 'triceratops', { size: 2.5, baby: true }, L - 1.6, Z, 0), pal = cast.add(dest, { size: Math.min(6.2, 3 + BY[dest].len * .35) }, R + 4.6, Z - 1.6, Math.PI + .5); hero.userData.s.still = true;
  let next = 1, miss = 0, busy = true, hopping = false, later = null, idle = 0, look = R + 1.6, meet = 1, stones = [];
  // every step has two stones: the next number, and another number
  for (let i = 1; i <= N; i++) { const far = i % 2 ? 1 : -1, s = Math.random() < .5 ? 1 : -1, others = Array.from({ length: Math.max(N, 5) + (st > 1 ? 2 : 0) }, (_, k) => k + 1).filter(k => k !== i && Math.abs(k - i) < 5), no = pick(others);
    for (const [q, side] of [[i, s], [no, -s]]) { const n = q + plus, parts = st === 3 ? split(n) : null, g = makeStone(r); g.position.set(L + gap * i + side * .06, top, Z + side * (r * 1.62) + far * .12); g.rotation.y = Math.random() * 6; root.add(g); const b = el(`<button class="num step ${parts ? 'sum' : ''} c${n % 5}" data-n="${n}" data-step="${i}" aria-label="${parts ? parts.join(' + ') : n}">${parts ? sumFace(...parts) : n}</button>`), o = { g, b, n, parts, step: i, ok: q === i, dip: 0 }; b.onclick = () => hit(o); stones.push(o); } }
  const track = el(`<ol class="track">${Array.from({ length: N }, (_, i) => `<li data-n="${i + 1 + plus}"></li>`).join('')}</ol>`), of = n => stones.find(o => o.step === n && o.ok);
  // from above while the child counts, and from the side when the two friends meet
  const view = () => { const wide = W > H, h = pal.userData.height, m = meet, mix = (a, b) => a + (b - a) * m, d = mix(fit(wide ? 15.5 : 9.5, 9), fit(wide ? 13 : 8.6, Math.max(7, h * 1.45 + 1))); camera.position.set(look, mix(8.2, h * .55 + 2.4), Z + d); camera.lookAt(look, mix(-.5, h * .5 - .3), Z - 1.2); camera.updateMatrixWorld(); };

  // what the voice asks for now, and what it says about a stone
  const first = () => st === 1 ? TX.stones.first : st === 2 ? TX.find(next + plus) : STONES[3].ask(next + plus), ask = () => st === 3 ? STONES[3].ask(next + plus) : TX.find(next + plus), wrong = o => st === 3 ? STONES[3].wrong(o.n) : TX.that(o.n), right = o => st === 3 ? sum(...o.parts) : TX.count(o.n);
  async function hit(o) {
    if (hopping && o.step === next) { later = o; return; }      // tapped while the dinosaur is still in the air: it goes there right after
    if (busy || flag.guide || o.step !== next) return; idle = 0;
    if (!o.ok) { miss++; nope(o.b); tween(700, k => { o.dip = Math.sin(k * Math.PI) * .22; }); ripple(root, o.g.position.x, o.g.position.z, r, .3); of(next).b.classList.add('hint'); say(`${wrong(o)} ${ask()}`); return; }
    busy = hopping = true; stones.filter(q => q.step === next).forEach(q => { q.b.classList.remove('hint'); q.b.classList.add('gone'); }); const n = next++; mark(); const li = track.children[n - 1]; li.textContent = o.n; li.className = 'on'; sfx.step(n - 1);
    const p = o.g.position, talk = say(right(o)); tween(1300, (c => k => { look = c + (Math.min(R - 1, p.x + 3.4) - c) * k; })(look)); await hop(hero, p.x - .1, top + .03, p.z); sfx.stone(); ripple(root, p.x, p.z, r); tween(500, k => { o.dip = Math.sin(k * Math.PI) * .12; hero.position.y = top + .03 - o.dip; });
    stones.forEach(q => { if (q.step === n && q !== o) tween(600, k => { q.dip = k * 1.1; }); }); mark(); if (next <= N) { await wait(180); busy = hopping = false; idle = 0; if (later) { const q = later; later = null; hit(q); } else if (st === 3 && await talk && !busy && next === n + 1) say(ask()); return; }
    await talk; note('stones', miss); await hop(hero, R + .9, ground(R + .9, Z), Z, 1.6); sfx.foot(.5, 1.4); track.classList.add('off'); cast.go(hero, R + 1.9, Z + .5, -.35); tween(1200, (c => k => { look = c + (R + 2.2 - c) * k; meet = k; })(look)); sfx.yay(); burst(W / 2, H * .45, 28); cast.roar(pal); pal.userData.s.happy = 1; await wait(1200); await say(`${TX.stones.end} ${TX.is(dest)}`); await wait(500); finish();
  }
  const mark = () => stones.forEach(q => { q.b.classList.toggle('far', q.step > next); q.b.classList.toggle('now', q.step === next); });
  async function teach() { if (next > N) return; busy = true; const l = TX.stones.guide, now = () => [of(next)].map(o => mid(o.b)); if (st > 1) await guide(steps(STONES[st].guide, st === 2 ? { 1: { at: now }, 2: { at: () => [next, next + 1, next + 2].map(of).filter(Boolean).map(o => mid(o.b)) } } : { 1: { at: () => stones.filter(o => o.step === next).map(o => mid(o.b)) }, 2: { at: now } })); else await guide([{ say: l[0] }, { say: l[1], at: () => [of(next)].map(o => mid(o.b)) }, { say: l[2], at: () => [next, next + 1, next + 2].map(of).filter(Boolean).map(o => mid(o.b)) }, { say: TX.turn }]); busy = false; idle = 0; }
  helpButton(teach); mark(); view();
  (async () => { await wait(500); cast.roar(pal); pal.userData.s.happy = 1; const see = tween(2600, k => { look = R + 1.6 + (L + 1 - R) * k; meet = 1 - k; }); await see; await teach(); pal.userData.s.happy = 0; say(first()); })();
  return {
    resize: view,
    update(dt, t) {
      view(); cast.update(dt, t); hero.userData.s.look = .25 * Math.sin(t * .6);
      for (const o of stones) { o.g.position.y = top - o.dip + Math.sin(t * 1.3 + o.g.position.x * 3) * .02; if (o.b.classList.contains('gone')) continue; const s = toScreen(o.g.position), k = Math.max(st === 3 ? 74 : 58, Math.min(130, pxPer(o.g.position) * r * (st === 3 ? 1.5 : 1.26))); o.b.style.cssText = `left:${s.x}px;top:${s.y - k * .06}px;width:${k}px;font-size:${k * (st === 3 ? .33 : st === 2 ? .54 : .62)}px`; }
      if (!busy && !flag.guide) { const was = idle; idle += dt; if (was < 6 && idle >= 6) say(next === 1 || st === 3 ? first() : `${TX.count(next - 1 + plus)} ${TX.stones.next}`); if (idle > 12) { idle = 0; say(ask()); of(next).b.classList.add('hint'); } }
    },
  };
});
