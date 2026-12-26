// Lost eggs: listen to the clue and bring the egg to the right dinosaur. A baby comes out.
import { THREE, define, camera, fit, look, tween, wait, ease, el, burst, toScreen, pxPer, flag, W, H } from './world.js';
import { land, ground } from './land.js';
import { troupe, follow, swap } from './actors.js';
import { makeEgg } from './props.js';
import { spot } from './dino.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S, save, note } from './store.js';
import { guide, steps, helpButton, mid } from './guide.js';
import { DINOS, BY, TX, STAR, deal, shuffle, pick } from './data.js';
import { DATA, EGGS, twoClues, logicClues, wroteIt, tableClues } from './stages.js';
import { readAll, rich, ear, table, plate, art } from './cards.js';
let recent = [];

define('eggs', ({ avoid, rounds = 3 }, { root, finish }) => {
  const Z = 2; land.focus(0, Z, 15); ambient('valley', .5); const cast = troupe(root), need = W > H ? S.level.eggs : 3, bag = deal(rounds, avoid, recent); recent = [...bag];
  let list = [], width = 14, high = 5, target = '', clue = null, busy = true, miss = 0, idle = 0, near = null, egg = null, drag = null, first = true; const V = new THREE.Vector3(), st = S.stage.eggs, G = EGGS[st], size = id => st === 3 ? 2.7 + DATA[id].long * .3 : 3.1 + BY[id].len * .36;
  let clues = [], paper = null, grid = null, tags = [], all = 0, feet = 0, tape = 0; const lines = () => [...paper.querySelectorAll('.line')];
  // the clue lies on a card at the bottom, with a picture, and the dinosaurs stand in the free part above it
  const eggAt = () => { const a = paper.getBoundingClientRect(), wide = W > H; return wide && st < 5 ? { x: (a.right + W) / 2, y: H - Math.min(130, H * .17) } : { x: wide ? a.left + a.width / 2 : W / 2, y: a.top - Math.min(58, H * (wide ? .1 : .075)) }; };
  const cam = () => { const e = paper && eggAt(), y = paper ? Math.min(W > H && st < 5 ? H : e.y - 56, paper.getBoundingClientRect().top, grid ? grid.getBoundingClientRect().top : H) : H * .7; look(0, high * .5 + .15, Z, width + .6, high + (st === 3 || st === 5 ? 2 : 1.5), .16, { t: W > H ? 78 : 112, b: H - y + (st === 3 ? 58 : st === 5 ? 34 : 0) }); };
  const rest = () => { cam(); const e = eggAt(); hold(e.x, e.y + 34); };
  // under the finger, and never inside the ground: where the ground is nearer than the egg would be, the egg lies on it
  const hold = (x, y) => { let n = camera.position.z - Z - 3.2; for (let i = 0; i < 24; i++) { follow(camera, egg, x, y, W, H, n); const g = ground(egg.position.x, egg.position.z); if (egg.position.y >= g - .02) break; n *= .94; } };
  const middle = g => { const u = g.userData, a = g.rotation.y; return V.set(Math.cos(a) * u.mid, u.height * .5, -Math.sin(a) * u.mid).add(g.position); };
  const hitOf = (x, y, pad) => { let best = null, bd = 1e9; for (const g of list) { const s = toScreen(middle(g)), r = Math.max(g.userData.len * .36, g.userData.height * .45) * pxPer(middle(g)), d = Math.hypot(s.x - x, s.y - y) - r; if (d < pad && d < bd) { bd = d; best = g; } } return best; };

  async function round() {
    busy = true; miss = 0; near = null; const old = list; target = bag.shift(); clue = pick(BY[target].clues); clues = [];
    const wide = W > H, set = st > 1 ? [, , twoClues, logicClues, wroteIt, tableClues][st](target, !wide ? 3 : st === 5 ? 4 : 5) : null; if (set) clues = set.clues; else clues = [{ t: `${TX.clue(clue)}`, part: [target, BY[target].clues.indexOf(clue)], i: clue.i }];
    const others = shuffle(DINOS.filter(p => p.id !== target && !clue.no?.includes(p.id)).map(p => p.id)).sort((a, b) => (b === STAR) - (a === STAR)), ids = set?.list ?? shuffle([target, ...others.slice(0, need - 1)]), A = .72, span = id => size(id) * Math.cos(A) + 1.1, all = ids.reduce((a, i) => a + span(i), 0) + .6; let x = -all / 2 + .3, here; const spots = ids.map(i => { const w = span(i); x += w; return x - w / 2; });
    const to = i => [spots[i] - Math.cos(A) * list[i].userData.mid, Z + (i % 2 ? .5 : -.5)], come = () => { old.forEach(g => cast.remove(g)); tags.forEach(t => t.remove()); tags = []; paper?.remove(); grid?.remove(); paper = grid = null; width = all; list = ids.map(id => cast.add(id, { size: size(id) }, 0, Z)); high = Math.max(...list.map(g => g.userData.height)); write(); cam(); here = Promise.all(list.map((g, i) => cast.enter(g, ...to(i), -A))); };
    if (old.length) { old.forEach(g => cast.go(g, g.position.x + 16, Z - 4, null, 1.6)); await wait(1300); await swap(come); } else come();
    await here; await cast.settle(list.map((g, i) => [g, ...to(i), -A])); list.forEach(g => { g.userData.s.look = -.35; });
    egg = makeEgg(target); egg.scale.setScalar(1.15); root.add(egg); rest(); const y = egg.position.y; sfx.bloop(); await tween(700, k => { egg.position.y = y + 7 * (1 - k); }, q => q < .6 ? (q / .6) ** 2 : 1 - .1 * Math.sin((q - .6) / .4 * Math.PI)); sfx.egg();
    if (first) { first = false; await teach(); } busy = false; idle = 0; ask();
  }
  /** The note with the clues, the names or the table, and in stage 3 a tape for every dinosaur: one mark is one meter. */
  function write() {
    paper = el(`<div class="paper ${st === 5 ? 'half' : st === 1 ? 'one' : ''}">${clues.map((c, i) => `<button class="line ${st === 4 ? 'late' : ''}" data-i="${i}">${art(c)}${ear}<span>${rich(c.t)}</span></button>`).join('')}</div>`); paper.onclick = async e => { const b = e.target.closest('.line'); if (!b || busy || flag.guide) return; idle = 0; b.classList.remove('late'); await readAll([[b, clues[b.dataset.i].t]]); };      // age 6 reads first, and a tap shows the picture
    if (st === 5) { grid = el(`<div class="grid">${table(list.map(g => g.userData.id))}</div>`); if (W < H) paper.style.bottom = grid.getBoundingClientRect().height + 28 + 'px'; }
    if (st === 3 || st === 5) tags = list.map(g => { const e = el(`<div class="nametag">${plate(g.userData.id)}</div>`); e.g = g; if (st === 3) { e.tape = el('<i class="tape"></i>'); } return e; }); tags.push(...tags.map(t => t.tape).filter(Boolean));
  }
  function label() {      // under the feet of each dinosaur
    if (!tags.length) return; const u = pxPer(V.set(0, 0, Z)); tape = Math.min(...list.slice(0, tags.filter(t => t.g).length).map(g => (size(g.userData.id) * .75 + 1) * u * .94 / DATA[g.userData.id].long));
    for (const t of tags) { if (!t.g) continue; const p = toScreen(middle(t.g).setY(t.g.position.y - .15)), x = p.x + 'px'; feet = p.y + 8; if (t.tape) { t.tape.style.cssText = `left:${x};top:${feet}px;width:${DATA[t.g.userData.id].long * tape}px;--m:${tape}px`; t.style.top = feet + 20 + 'px'; } else t.style.top = feet + 'px'; t.x = p.x; t.w ||= t.offsetWidth; }
    const row = tags.filter(t => t.g).sort((a, b) => a.x - b.x); for (let k = 0; k < 4; k++) row.forEach((t, i) => { const n = row[i + 1], over = n ? (t.w + n.w) / 2 + 6 - (n.x - t.x) : 0; if (over > 0) { t.x -= over / 2; n.x += over / 2; } }); let edge = 4; for (const t of row) { t.x = Math.max(t.x, edge + t.w / 2); edge = t.x + t.w / 2 + 6; } edge = innerWidth - 4; for (const t of [...row].reverse()) { t.x = Math.min(t.x, edge - t.w / 2); edge = t.x - t.w / 2 - 6; } row.forEach(t => { t.style.left = t.x + 'px'; });      // the names stand side by side, never on each other
  }
  const ask = async () => { if (st === 1) { if (await say(TX.eggs.ask)) await readAll([[lines()[0], clues[0].t]]); return; } if (await say(G.ask) && st < 4) await readAll(lines().map((b, i) => [b, clues[i].t])); }, here = () => toScreen(V.copy(egg.position).setY(egg.position.y + .7));
  const teach = () => { const l = TX.eggs.guide, carry = { how: 'drag', at: () => list.flatMap(g => { const a = here(); return [a, toScreen(middle(g))]; }) }, read = { at: () => lines().map(b => mid(b.firstElementChild)) }; if (st > 1) return guide(steps(G.guide, { 2: { 1: read, 2: carry }, 3: { 1: { at: () => tags.filter(t => t.tape).map(t => mid(t.tape)) }, 2: read, 3: carry }, 4: { 1: { at: () => lines().map(b => mid(b.lastElementChild)) }, 2: { at: () => list.map(g => toScreen(middle(g))) }, 3: carry, 4: read }, 5: { 1: { at: () => [mid(paper), mid(grid)] }, 2: carry, 3: read } }[st])); const part = { at: () => [mid(lines()[0].firstElementChild)] }; return guide([{ say: l[0], at: () => [here()] }, { say: l[1], ...part }, { say: l[2], at: () => list.map(g => toScreen(middle(g))) }, { say: l[3], how: 'drag', at: () => list.flatMap(g => { const a = here(); return [a, toScreen(middle(g))]; }) }, { say: TX.turn }]); };
  helpButton(async () => { if (busy) return; busy = true; await teach(); busy = false; idle = 0; ask(); });
  async function back() { const a = egg.position.clone(); rest(); const b = egg.position.clone(); await tween(380, k => { egg.position.lerpVectors(a, b, k); }, ease.back); sfx.egg(.6); }

  async function give(g) {
    if (busy) return; busy = true; idle = 0; near = null; const id = g.userData.id; cast.speaker = g;
    if (id !== target) { miss++; all++; sfx.soft(); back(); const a = g.userData.s; tween(900, k => { a.look = -.35 + Math.sin(k * 19) * .5 * (1 - k); }, ease.line);
      if (st > 1) {      // shows which sentence does not fit
        const i = st === 4 ? 1 : clues.findIndex(c => !c.f(id)), c = clues[i], b = lines()[i]; if (st === 4) b.classList.remove('late'); const hot = [b, ...(grid ? [grid.querySelector(`[data-id="${id}"][data-k="${c.k}"]`), grid.querySelector(`[data-c="${c.k}"]`)] : [])]; hot.forEach(e => e?.classList.add('look')); await say(`${TX.am(id)} ${st === 2 ? TX.eggs.no : G.again}${st < 4 ? ' ' + c.t : ''}`); cast.speaker = null; busy = false; idle = 0; wait(2500).then(() => hot.forEach(e => e?.classList.remove('look'))); return;
      }
      await say(`${TX.am(id)} ${TX.eggs.no}`); cast.speaker = null; busy = false; const l = lines()[0]; l.classList.add('look'); wait(4000).then(() => l.classList.remove('look')); say(clue.h); return; }
    // the egg flies to the ground in front of the dinosaur
    tags.forEach(t => t.remove()); tags = []; for (const e of [paper, grid]) e?.classList.add('gone');
    const u = g.userData, a = egg.position.clone(), b = spot(g, 'mouth').clone(); b.set(middle(g).x + .5, 0, g.position.z + u.mid * Math.sin(-g.rotation.y) + 2.3); b.x = Math.max(-width / 2 + 1.7, Math.min(width / 2 - 1.7, b.x)); b.y = ground(b.x, b.z) - .02; await tween(620, k => { egg.position.lerpVectors(a, b, k); egg.position.y += Math.sin(k * Math.PI) * 1.2; egg.scale.setScalar(1.15 - .15 * k); }); sfx.egg(); sfx.yay(.1); const s = toScreen(b); burst(s.x, s.y, 24); u.s.happy = 1; u.s.look = -.6; tween(500, k => { u.s.tilt = -.7 * k; }); await say(`${TX.yes} ${TX.am(id)} ${TX.eggs.mine}`);
    for (let i = 0; i < 2; i++) { sfx.crack(); await tween(420, k => { egg.rotation.z = Math.sin(k * 25) * .16 * (1 - k); }, ease.line); await wait(160); }
    const talk = say(TX.eggs.baby), baby = cast.add(id, { size: Math.min(2.5, 1.45 + BY[id].len * .1), baby: true }, b.x, b.z, -.9), e = egg; const full = baby.scale.clone(); baby.scale.setScalar(.001); sfx.crack(); tween(500, k => e.userData.open(k), ease.out); await wait(260); baby.position.x -= baby.userData.mid * .6; tween(650, k => { baby.scale.copy(full).multiplyScalar(Math.max(.001, k)); baby.position.y = b.y + .12 + Math.sin(k * Math.PI) * .9; }, ease.back).then(() => { baby.position.y = b.y; sfx.baby(); }); await wait(700); tween(600, k => { e.scale.setScalar(Math.max(.001, 1 - k)); }).then(() => { e.removeFromParent(); });
    S.babies.push(id); while (S.babies.length > 12) S.babies.shift(); save(); cast.speaker = null; await talk; tween(300, k => { u.s.tilt = -.7 * (1 - k); }); baby.userData.s.happy = 1; cast.roar(baby); await tween(500, k => { baby.position.y = b.y + .5 * k; }, ease.hop); list.push(baby); await wait(500);
    if (bag.length) return round(); note('eggs', all); await say(TX.eggs.end); finish();
  }
  round();
  return {
    resize() { cam(); if (egg && !drag && !busy) rest(); },
    down(x, y) { if (busy || !egg) return; const s = here(); if (Math.hypot(s.x - x, s.y - y) < 95) { drag = { x, y, far: 0 }; sfx.egg(.7); } },
    move(x, y) { if (!drag) return; drag.far = Math.max(drag.far, Math.hypot(x - drag.x, y - drag.y)); idle = 0; hold(x, y + 34); near = hitOf(x, y, 50); },
    up(x, y) { if (!drag) return; const d = drag; drag = null; near = null; if (d.far < 14) { back(); return ask(); } const g = hitOf(x, y, 70); g ? give(g) : back(); },
    tap(x, y) { if (busy || drag) return; const s = here(); if (Math.hypot(s.x - x, s.y - y) < 95) return; const g = hitOf(x, y, 20); if (g) give(g); },      // tapping works as well as dragging
    update(dt, t) {
      cast.update(dt, t); cam(); label(); if (egg && !busy && !drag) egg.rotation.z = Math.sin(t * 2.4) * .06;
      for (const g of list) { const hot = g === near || (miss > 1 && !busy && g.userData.id === target && Math.sin(t * 5) > 0), k = hot ? 1.1 : 1; if (!busy) g.scale.setScalar(g.scale.x + (k - g.scale.x) * Math.min(1, dt * 9)); }
      if (!busy && !drag && !flag.guide) { idle += dt; if (idle > (st > 3 ? 20 : st > 1 ? 13 : 9)) { idle = 0; st > 1 ? st === 2 ? say(G.again).then(ok => ok && readAll(lines().map((b, i) => [b, clues[i].t]))) : ask() : say(`${TX.clue(clue)} ${clue.h}`); } }
    },
  };
});
