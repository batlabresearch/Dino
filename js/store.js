// Everything is saved on this device only.
import { BY, CALL_ORDER, DINOS, GAMES, STAR } from './data.js';
import { useLang } from './lang.js';
// The app was called Dino Helper until 2026-12-26. These names stay: the records on the tablets and the market page use them.
const BASE = 'dino-helper-v1', LIST = 'dino-helper-players';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const fresh = () => ({
  v: 1, limit: 15, sound: true,
  level: { stones: 5, dig: 3, eggs: 3 },                                      // small steps inside stage 1: how many numbers, names and dinosaurs a game shows
  stage: { stones: 1, dig: 1, eggs: 1, dinner: 1, maker: 1, talk: 1 },        // 1 = age 3 ... 5 = age 7, chosen by the parent
  tries: {},                        // game -> mistakes in the last plays of this stage
  stars: 0, park: [],               // toys in the park: {id, x, z}
  babies: [],                       // eggs that were brought home: dinosaur ids, the newest last
  mine: [],                         // dinosaurs the child made: {id, base, look, dabs}
  cards: {},                        // dinosaur id -> how many facts are open (1 to 3)
  visits: 0,           // finished daily missions; also decides whose turn it is
  day: null,
});
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Everything of the child who is playing now. The object stays the same when somebody else plays; only what is in it changes. */
export const S = fresh();
function load(k) {
  const o = read(BASE + k); for (const q in S) delete S[q]; Object.assign(S, fresh());
  if (o && o.v === 1) Object.assign(S, o, { level: { ...S.level, ...o.level }, stage: { ...S.stage, ...o.stage }, tries: { ...o.tries } });
  // one dinosaur of the first versions is not in the app any more
  S.babies = S.babies.filter(i => BY[i]); S.mine = S.mine.map(m => BY[m.base] ? m : { ...m, base: STAR, dabs: [] }); if (S.day && !BY[S.day.dino]) S.day.dino = STAR;
}
/** The IDs on this device: {k, name, pic}. k is the end of the key their things are saved under. */
const saved = read(LIST);
export const players = (Array.isArray(saved?.list) ? saved.list : []).filter(p => typeof p?.k === 'string' && typeof p.name === 'string' && typeof p.pic === 'string');
for (const p of players) if (!BY[p.pic]) p.pic = [STAR, ...DINOS.map(d => d.id)].find(i => !players.some(q => q.pic === i)) ?? STAR;
export let me = players.find(p => p.k === saved.last) ?? players[0] ?? null;
load(me?.k ?? ' '); useLang('dino', me?.k);
const keep = () => write(LIST, { list: players, last: me?.k ?? '' });
export const MOST = 8;
export const peek = p => p === me ? S : read(BASE + p.k) ?? fresh();       // a look at somebody's things without changing who plays
export function use(p) { if (p !== me) { me = p; load(p.k); } keep(); useLang('dino', p.k); }
export function add(name, pic) { const p = { k: '.' + Date.now().toString(36), name, pic }; players.push(p); me = null; use(p); save(); return p; }
export function rename(p, name, pic) { p.name = name; p.pic = pic; keep(); }
/** Takes an ID away together with everything that was saved for it. */
export function remove(p) { players.splice(players.indexOf(p), 1); try { localStorage.removeItem(BASE + p.k); } catch { /* nothing was saved */ } if (p === me) { me = null; load(' '); } keep(); }

export const save = () => !me || write(BASE + me.k, S);
// step: 0 stepping stones, 1 first game, 2 the child chooses, 3 prize, 4 finished
export function day() {
  const t = today();
  if (S.day?.date !== t) {
    S.day = { date: t, dino: CALL_ORDER[S.visits % CALL_ORDER.length], game: GAMES[S.visits % GAMES.length], step: 0, used: 0, earned: 0, asleep: false };
    save();
  }
  return S.day;
}
const DAILY_STARS = 7;
export function earn(n = 1) {
  const d = day(), k = Math.max(0, Math.min(n, DAILY_STARS - d.earned));
  d.earned += k; S.stars += k; save(); return k;
}
/** Remembers how a game went. The parent screen uses it to say when the next stage may fit; the app never changes a stage by itself. */
export function note(game, miss) { const l = S.tries[game] ??= []; l.push(miss); while (l.length > 5) l.shift(); save(); }
export const easy = game => { const l = (S.tries[game] ?? []).slice(-3); return S.stage[game] < 5 && l.length === 3 && l.every(m => m < 2); };
export function setStage(game, n) { if (S.stage[game] === n) return; S.stage[game] = n; delete S.tries[game]; save(); }
const older = o => Object.values(o.stage ?? {}).some(n => n > 1);
export const grown = () => older(S) || players.some(p => older(peek(p)));          // somebody needs the second voice file
export const timeUp = () => S.limit > 0 && day().used >= S.limit * 60;
