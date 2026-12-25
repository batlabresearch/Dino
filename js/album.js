// Dinosaur cards. Each finished day opens one more fact of that dinosaur.
import { define, camera, el } from './world.js';
import { land } from './land.js';
import { PIC } from './props.js';
import { say } from './voice.js';
import { sfx, ambient } from './sfx.js';
import { S } from './store.js';
import { DINOS, TX } from './data.js';
import { plate } from './cards.js';
import { icon } from './icons.js';
define('album', () => {
  ambient('valley', .4); camera.position.set(0, 6, 34); camera.lookAt(0, 6, -20); land.focus(0, 5, 22);
  const g = el(`<div class="album">${DINOS.map(p => { const n = S.cards[p.id] ?? 0; return `<button class="card ${n ? '' : 'dark'}" data-id="${p.id}"><div class="pic"><img src="${PIC[p.id]}" alt=""></div>${plate(p.id)}<em>${[1, 2, 3].map(i => `<u class="${i <= n ? 'on' : ''}">${icon('star')}</u>`).join('')}</em></button>`; }).join('')}</div>`);
  g.onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = DINOS.find(q => q.id === b.dataset.id), n = S.cards[p.id] ?? 0; sfx.card(); g.querySelector('.now')?.classList.remove('now'); b.classList.add('now'); say(n ? `${TX.name(p.id)} ${p.facts.slice(0, n).join(' ')}` : `${TX.name(p.id)} ${TX.album.dark}`); };
  say(TX.album.hi); return {};
});
