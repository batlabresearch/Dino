// Talking with today's dinosaur between the missions, and the prize at the end.
import { define, camera, fit, tween, wait, ease, el, burst, W, H } from './world.js';
import { land, ground } from './land.js';
import { troupe } from './actors.js';
import { PIC } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, save, day, earn } from './store.js';
import { BY, TX, GAMES, pick } from './data.js';
import { plate } from './cards.js';
import { icon } from './icons.js';
const GAME = { dig: ['bone', 'Dinosaur dig'], eggs: ['egg', 'Lost eggs'], dinner: ['dinner', 'Dinner time'], maker: ['paint', 'Make a dinosaur'] };

define('visit', ({ mode }, { root, finish }) => {
  const Z = 5; land.focus(0, Z, 11); ambient('valley', .5); const d = day(), id = d.dino, cast = troupe(root), A = -.62;
  let size = Math.min(7.4, 3.8 + BY[id].len * .36), g = cast.add(id, { size }, -40, Z, 0); if (g.userData.height > 5.6) { size *= 5.6 / g.userData.height; cast.remove(g); g = cast.add(id, { size }, -40, Z, 0); }
  const u = g.userData, X = -u.mid * Math.cos(A); let side = 0; u.s.look = -.3;
  const cam = () => { const wide = W > H, w = u.len * .95 + 1.6 + (wide ? side * 5.4 : 0), h = u.height * 1.28 + 1.4 + (wide ? 0 : side * 5), k = fit(Math.max(w, wide ? 8.6 : 5.4), Math.max(h, 4.4)), y = u.height * .52 - (wide ? 0 : side * 2.4), x = wide ? side * 2.6 : 0; camera.position.set(x, y + k * .1 + .3, Z + k); camera.lookAt(x, y, Z); camera.updateMatrixWorld(); };
  const done = mode === 'hello' ? 1 : mode === 'choose' ? 2 : 3;
  el(`<div class="goal">${[1, 2, 3].map(i => `<span class="${i <= done ? 'on' : ''}">${icon('star')}</span>`).join('')}</div>`);
  const picks = list => { const b = el(`<div class="picks">${list.map(k => `<button data-k="${k}" aria-label="${GAME[k][1]}">${icon(GAME[k][0])}</button>`).join('')}</div>`); b.onclick = e => { const q = e.target.closest('button'); if (q) { sfx.yay(); finish(q.dataset.k); } }; tween(700, k => { side = k; }); };
  (async () => {
    await cast.enter(g, X, Z, A, 2.6); cast.speaker = g; u.s.look = -.2;
    if (mode === 'hello') { await cast.roar(g); await say(`${TX.visit.hello} ${TX.am(id)} ${BY[id].facts[0]} ${TX.visit[d.game]}`); picks([d.game]); say(TX.visit.start); }
    if (mode === 'choose') { sfx.ding(); u.s.happy = 1; picks([GAMES[(GAMES.indexOf(d.game) + 1 + S.visits % 2) % 3], 'maker']); await say(TX.visit.choose); u.s.happy = 0; }
    if (mode === 'prize') {
      sfx.yay(); burst(W / 2, H * .4, 40); cast.roar(g); u.s.happy = 1; const had = S.cards[id] ?? 0, n = Math.min(3, had + 1), fact = had < 3 ? BY[id].facts[n - 1] : pick(BY[id].facts); S.cards[id] = n; const got = earn(2); S.visits++; d.step = 4; save(); document.dispatchEvent(new Event('stars'));
      tween(700, k => { side = k; });
      const c = el(`<div class="prize"><div class="card big"><div class="pic"><img src="${PIC[id]}" alt=""></div>${plate(id)}<em>${[1, 2, 3].map(i => `<u class="${i <= n ? 'on' : ''}">${icon('star')}</u>`).join('')}</em></div><button class="done" aria-label="Go to the park">${icon('park')}</button></div>`); c.querySelector('button').onclick = () => { sfx.tap(); finish('park'); };
      await wait(900); await say(`${TX.visit.prize} ${TX.name(id)} ${fact}`); say(got ? TX.visit.stars : TX.visit.park);
    }
  })();
  return { resize: cam, tap() { sfx.boing(); u.s.happy = 1; tween(420, k => { u.s.lift = .5 * k; }, ease.hop); wait(1400).then(() => { u.s.happy = 0; }); }, update(dt, t) { cast.update(dt, t); cam(); } };
});
