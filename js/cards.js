// Things to read: names in three languages, and lines that light up while the voice reads them.
import { BY } from './data.js';
import { COLS, cell } from './stages.js';
import { icon } from './icons.js';
import { PIC } from './props.js';
import { say, written } from './voice.js';
import { lang, tr, names, plate as card } from './lang.js';
import { sfx } from './sfx.js';

/** The name in three languages, for the buttons with names. */
export const plate = id => card(BY[id]);
export const name3 = id => names(BY[id]);
/** 'It is not {triceratops}.' as HTML. */
export const rich = t => lang.say === 'en' ? t.replace(/\w+-\w+/g, '<span class="nb">$&</span>').replace(/\{(\w+)\}/g, (_, id) => `<span class="n3"><b lang="en">${BY[id].en}</b> ${names(BY[id], 'en')}</span>`) : written(t) + (t.match(/\{\w+\}/g) ?? []).map(m => ` <span class="n3">${names(BY[m.slice(1, -1)], lang.say)}</span>`).join('');
export const ear = '<span class="ear" role="img" aria-label="Listen">' + icon('ear') + '</span>';
export const table = list => `<table class="nums"><tr><th></th>${COLS.map(([k, t, u]) => `<th data-c="${k}">${tr(t)}<small>${tr(u)}</small></th>`).join('')}</tr>${list.map(id => `<tr data-r="${id}"><th class="n3">${name3(id)}</th>${COLS.map(([k]) => `<td data-id="${id}" data-k="${k}">${tr(String(cell(id, k)))}</td>`).join('')}</tr>`).join('')}</table>`;
/** A small picture of a food. A leaf is drawn: the bunch of leaves is too fine at this size. */
export const food = k => k === 'leaves' ? icon('leaf') : `<img src="${PIC[k]}" alt="">`;
/** The picture that belongs to a clue: a part of the body, a small drawing, or the face of a friend with a sign on it. */
export const art = c => { const sign = c.i ? `<i>${icon(c.i)}</i>` : ''; return c.part ? `<span class="art part"><img src="${PIC.part(...c.part)}" alt="">${sign}</span>` : c.who ? `<span class="art who"><img src="${PIC[c.who + '-face']}" alt=""><i>${icon(c.p)}</i></span>` : c.p === 'meat' ? `<span class="art"><img src="${PIC.meat}" alt=""></span>` : c.p ? `<span class="art">${icon(c.p)}</span>` : ''; };
/** Reads the lines one by one while each one lights up. False when the child did something else. */
export async function readAll(items) {
  for (const [e, t] of items) { e.classList.add('now'); const ok = await say(t); e.classList.remove('now'); if (!ok) return false; }
  return true;
}
export const nope = b => { sfx.soft(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); };
