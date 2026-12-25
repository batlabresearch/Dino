// Dinner for age 7: friends share a pile of leaves. How many for each one? The child guesses, watches the leaves being dealt out, and guesses again.
import { look, tween, wait, ease, el, burst, toScreen, flag, W, H, THREE } from './world.js';
import { land } from './land.js';
import { troupe, swap } from './actors.js';
import { spot } from './dino.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { icon } from './icons.js';
import { DINOS, BY, TX, NUM, cap, shuffle, pick } from './data.js';
import { DINNER, SHARE } from './stages.js';
let recent = [];

export function share(avoid, { root, finish }) {
  const T = DINNER, Z = 3, leaf = icon('leaf'), V = new THREE.Vector3(); land.focus(0, Z, 13); ambient('valley', .5); const cast = troupe(root), games = [pick(SHARE.filter(s => s[0] === 2)), pick(SHARE.filter(s => s[0] === 3))];
  const bag = shuffle(DINOS.filter(d => d.food === 'leaves' && d.id !== avoid && !recent.includes(d.id)).map(d => d.id)); while (bag.length < 5) bag.push(...shuffle(DINOS.filter(d => d.food === 'leaves' && !bag.includes(d.id)).map(d => d.id))); recent = [];
  let list = [], dishes = [], round = 0, many = 0, need = 0, e = 2, busy = true, miss = 0, idle = 0, wide = 12, high = 5, first = true;
  const desk = el(`<div class="desk"><div class="pile"></div><div class="choose"><button class="mini" data-k="-1" aria-label="Fewer">${icon('minus')}</button><div class="much">${leaf}<b>2</b></div><button class="mini" data-k="1" aria-label="More">${icon('plus')}</button></div><button class="done" aria-label="Share">${icon('check')}</button><ul class="tries"></ul></div>`), pile = desk.querySelector('.pile'), much = desk.querySelector('.much b'), tries = desk.querySelector('.tries');
  const size = id => 3.6 + BY[id].len * .24, dishH = () => Math.max(60, dishes[0]?.offsetHeight ?? 60);
  const cam = () => { const b = desk.getBoundingClientRect(); look(0, high * .5, Z, wide + .5, high + 1, .14, { t: W > H ? 74 : 112, b: H - b.top + dishH() + 14 }); };
  const set = v => { e = Math.max(1, Math.min(8, v)); much.textContent = e; };
  const fill = () => { pile.innerHTML = `<i>${leaf}</i>`.repeat(many); dishes.forEach(d => { d.innerHTML = ''; }); };
  async function enter() {
    busy = true; const [k, each] = games[round]; many = k * each; need = each; tries.replaceChildren(); set(2); const old = list; dishes.forEach(d => d.remove()); dishes = []; const ids = bag.splice(0, k); recent.push(...ids);
    const span = id => size(id) * .85 + 1, w = ids.reduce((a, i) => a + span(i), 0); let x = -w / 2, here; const at = ids.map(i => { x += span(i); return x - span(i) / 2; });
    const come = () => { list = ids.map(id => cast.add(id, { size: size(id) }, 0, Z)); wide = w; high = Math.max(...list.map(g => g.userData.height)); cam(); fill(); here = Promise.all(list.map((g, i) => cast.enter(g, at[i] - .75 * g.userData.mid, Z, -.72))); };
    if (old.length) { old.forEach(g => cast.leave(g, 1, 3)); await wait(1400); await swap(() => { old.forEach(g => cast.list.includes(g) && cast.remove(g)); come(); }); } else come(); sfx.take('leaves');
    await here; dishes = list.map(() => el('<div class="dish"></div>')); sfx.put(); cast.roar(list[0], .7); await wait(900);
    if (first) { first = false; await teach(); } busy = false; idle = 0; ask();
  }
  const ask = () => say(`${T.friends(list.length)} ${T.leaves(many)} ${T.ask}`);
  const teach = async () => { const c = desk.querySelectorAll('.mini'); await guide(steps(T[5].guide, { 0: { at: () => list.map(g => toScreen(spot(g))) }, 1: { at: () => dishes.map(mid) }, 2: { at: () => [mid(c[0]), mid(c[1])] }, 3: { at: () => [mid(desk.querySelector('.done'))] } })); };
  helpButton(async () => { if (busy) return; busy = true; await teach(); busy = false; idle = 0; ask(); });
  desk.onclick = ev => { const b = ev.target.closest('button'); if (!b || busy || flag.guide) return; idle = 0; if (b.dataset.k) { const o = e; set(e + +b.dataset.k); if (o === e) return sfx.soft(); sfx.step(e - 1); say(cap(NUM[e]) + '!'); } else deal(); };
  /** Deals the leaves out one by one, round and round. When they run out, the empty places stay empty. */
  async function deal() {
    busy = true; const k = list.length, total = e * k; let left = many; fill();
    for (let i = 0; i < total; i++) {
      const d = dishes[i % k]; if (!left) { d.insertAdjacentHTML('beforeend', '<i></i>'); sfx.soft(); await wait(90); continue; }
      const from = pile.children[--left], a = mid(from), f = el(`<i class="leaffly">${leaf}</i>`), b = mid(d); from.classList.add('gone'); if (i % 2 === 0) sfx.take('leaves'); const go = tween(230, q => { f.style.left = a.x + (b.x - a.x) * q + 'px'; f.style.top = a.y + (b.y - a.y) * q - Math.sin(q * Math.PI) * 40 + 'px'; }).then(() => { f.remove(); d.insertAdjacentHTML('beforeend', `<i>${leaf}</i>`); sfx.step(i / k | 0); }); await wait(i < 6 ? 260 : 170); if (i === total - 1 || left === 0) await go;
    }
    await wait(300); const li = document.createElement('li'); li.className = e === need ? 'good' : e < need ? 'low' : 'high'; li.innerHTML = `<b>${Array(k).fill(e).join(' + ')} =</b><b>${total}</b>`; while (tries.children.length > 1) tries.firstChild.remove(); tries.append(li);
    if (e !== need) { miss++; sfx.soft(); list.forEach(g => tween(900, q => { g.userData.s.look = Math.sin(q * 19) * .45 * (1 - q); }, ease.line)); await say(e < need ? T.left : T.short); fill(); sfx.take('leaves'); busy = false; idle = 0; return; }
    sfx.yay(); burst(W / 2, H * .4, 30); list.forEach(g => { g.userData.s.happy = 1; }); await say(T.fair); list.forEach(g => { g.userData.s.happy = 0; });
    for (let i = 0; i < 3; i++) { list.forEach(g => { const s = g.userData.s; tween(420, q => { s.open = Math.sin(q * Math.PI * 2) ** 2; }, ease.line); }); await wait(200); dishes.forEach(d => { const n = Math.round(need * (2 - i) / 3); while (d.children.length > n) d.lastChild.remove(); }); sfx.chew('leaves'); await wait(260); }
    await say(TX.dinner.yum); await cast.roar(pick(list)); if (++round < 2) return enter(); note('dinner', Math.max(0, miss - 1)); desk.remove(); await say(TX.dinner.full); finish();
  }
  cam(); enter();
  return {
    resize: cam, tap() { if (!busy) { idle = 0; ask(); } },
    update(dt, t) {
      cast.update(dt, t); cam(); dishes.forEach((d, i) => { const g = list[i], u = g.userData, a = g.rotation.y, s = toScreen(V.set(g.position.x + Math.cos(a) * u.mid, g.position.y, g.position.z - Math.sin(a) * u.mid)); d.style.left = s.x + 'px'; d.style.top = s.y + 12 + 'px'; });
      if (!busy && !flag.guide) { idle += dt; if (idle > 15) { idle = 0; ask(); } }
    },
  };
}
