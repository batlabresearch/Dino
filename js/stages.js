// What changes from year to year. Stage 1 is for age 3 and lives in the games themselves; stages 2 to 5 are for ages 4 to 7.
// Every sentence of stages 2 to 5 is written here and nowhere else: tools/lines2.mjs reads this file and records what it finds.
// {triceratops} is read in three languages and has to end its sentence.
import { BY, DINOS, NUM, cap, shuffle, pick } from './data.js';

/* ---------- numbers ----------
   long = metres from nose to tail, old = million years ago (the middle of the time in which it is found), legs = how many it walks on. All rounded: nobody knows them exactly. */
export const DATA = {
  tyrannosaurus: { long: 12, old: 67, legs: 2, food: 'meat' }, triceratops: { long: 8, old: 67, legs: 4, food: 'plants' }, stegosaurus: { long: 7, old: 150, legs: 4, food: 'plants' }, brachiosaurus: { long: 22, old: 152, legs: 4, food: 'plants' },
  ankylosaurus: { long: 6, old: 67, legs: 4, food: 'plants' }, spinosaurus: { long: 14, old: 96, legs: 2, food: 'fish' }, velociraptor: { long: 2, old: 73, legs: 2, food: 'meat' }, parasaurolophus: { long: 9, old: 75, legs: 0, food: 'plants' },
  pachycephalosaurus: { long: 5, old: 68, legs: 2, food: 'plants' },
};
export const COLS = [['long', 'Length', 'meters'], ['old', 'Lived', 'million years ago'], ['legs', 'Walks on', 'legs'], ['food', 'Eats', '']];
export const cell = (id, k) => k === 'legs' && !DATA[id].legs ? '2 or 4' : DATA[id][k];
const IDS = DINOS.map(d => d.id), PARA = 'parasaurolophus', is = (...l) => i => l.some(x => i.startsWith(x)), rest = id => shuffle(IDS.filter(i => i !== id));

/* ---------- what a dinosaur tells when it is tapped ---------- */
export const TALK = {
  2: {
    tyrannosaurus: ['I am as long as a bus.', 'My long tail keeps me steady.'],
    triceratops: ['Two of my horns are over my eyes.', 'I am as big as an elephant.'],
    stegosaurus: ['I swing my tail when I am angry.', 'I eat plants near the ground.'],
    brachiosaurus: ['I am much taller than a giraffe.', 'I eat all day long.'],
    ankylosaurus: ['I keep my belly close to the ground.', 'My tail goes left and right. Bam, bam!'],
    spinosaurus: ['I like to walk in the water.', 'I am even longer than {tyrannosaurus}.'],
    velociraptor: ['I am as long as a bed.', 'I run on only two toes.'],
    parasaurolophus: ['I call my friends with my crest.', 'We walk together in a big group.'],
    pachycephalosaurus: ['My head looks like a helmet.', 'I run on two strong legs.'],
  },
  3: {
    tyrannosaurus: ['My arms are small, but they are strong.', 'I can eat a lot at once, because my mouth is so big.'],
    triceratops: ['I am safe, because I have three sharp horns.', 'I live at the same time as {tyrannosaurus}.'],
    stegosaurus: ['My head is near the ground, because my front legs are short.', 'I lived long before {tyrannosaurus}.'],
    brachiosaurus: ['I do not need to climb, because my neck is so long.', 'My neck is not too heavy, because its bones are full of air.'],
    ankylosaurus: ['I do not need to run fast, because I wear armor.', 'I stay low, because my belly has no armor.'],
    spinosaurus: ['Fish cannot slip away, because my teeth are like cones.', 'My nose is high on my head, so I can breathe in the water.'],
    velociraptor: ['I stay warm, because I have feathers.', 'I live in a dry and sandy place.'],
    parasaurolophus: ['My crest is hollow, so it makes a deep sound.', 'I stand on two legs when I want to look around.'],
    pachycephalosaurus: ['My teeth are small, so I eat soft plants.', 'People often find only my head, because it is so hard.'],
  },
  4: {
    tyrannosaurus: ['I can bite through bones.', 'I can smell food from far away.', 'My eyes look to the front.'],
    triceratops: ['I have a beak, like a parrot.', 'My head alone is longer than a bed.', 'I have hundreds of teeth for cutting plants.'],
    stegosaurus: ['My brain is as small as a plum.', 'I have four long spikes on my tail.', 'The plates on my back stand in two rows.'],
    brachiosaurus: ['I am as heavy as six elephants.', 'I can reach as high as the fourth floor.', 'I swallow leaves without chewing.'],
    ankylosaurus: ['My tail can break bones.', 'I am as wide as a car.', 'Plates of bone cover my whole back.'],
    spinosaurus: ['My tail is like a big paddle.', 'My sail is as tall as a grown-up.', 'My mouth looks like the mouth of a crocodile.'],
    velociraptor: ['I am about as big as a turkey.', 'I have feathers on my arms, but I cannot fly.', 'When I walk, I hold my big claws up.'],
    parasaurolophus: ['My crest is a long, empty tube.', 'My mouth is wide, like the beak of a duck.', 'I make deep sounds with my head.'],
    pachycephalosaurus: ['The bone on top of my head is very thick.', 'I am about as heavy as a horse.', 'Little bumps go around my head.'],
  },
  5: {
    tyrannosaurus: ['I lived about sixty-seven million years ago.', 'Some of my teeth are as long as a banana.'],
    triceratops: ['My head is about two and a half meters long.', 'I can have up to eight hundred teeth.'],
    stegosaurus: ['I lived about one hundred and fifty million years ago.', 'I lived about eighty million years before {tyrannosaurus}.'],
    brachiosaurus: ['I am about twenty-two meters long.', 'I can hold my head about twelve meters high.'],
    ankylosaurus: ['I weigh about six tons, as much as an elephant.', 'I lived about sixty-seven million years ago.'],
    spinosaurus: ['I am about fourteen meters long.', 'The bones in my sail are more than one and a half meters long.'],
    velociraptor: ['I weigh only about fifteen kilograms.', 'My big claw is about six centimeters long.'],
    parasaurolophus: ['With the crest, my head is more than one and a half meters long.', 'I lived about seventy-five million years ago.'],
    pachycephalosaurus: ['The bone on my head can be twenty-five centimeters thick.', 'I weigh about four hundred and fifty kilograms.'],
  },
};

/* ---------- stepping stones ---------- */
export const STONES = {
  2: { guide: ['Your friend is on the other side of the river!', 'These are big numbers! I will tell you the first one.', 'Hop on the stones, and count up, one by one.', 'Your turn!'] },
  3: { guide: ['Your friend is on the other side of the river!', 'Every stone has two numbers. Put them together!', 'You can count the dots.', 'Your turn!'], ask: n => `Which one makes ${NUM[n]}?`, wrong: n => `That makes ${NUM[n]}.` },
  4: {
    guide: ['Your friend is on the other side of the river!', 'Some stones are gone. Find a way around!', 'Tap the arrows. Every arrow is one hop.', 'When your plan is ready, tap the red button.', 'Your turn!'],
    idle: 'Tap the arrows to make a plan.', wet: 'Splash! There is no stone here. Change your plan.', short: 'Not there yet! Add more hops.', good: 'What a good plan!', again: 'One more river! This one is harder.', dots: 'Look at the yellow dots. They show your plan.',
  },
  5: {
    guide: ['Your friend is on the other side of the river!', 'Every hop is the same length.', 'First, make a guess. How many hops do you need?', 'Tap plus or minus to change the number.', 'Then tap the red button, and see how far you get.', 'The list remembers every try. It helps you to find the answer!', 'Your turn!'],
    idle: 'How many hops do you need?', low: 'Not far enough! Try more hops.', high: 'Too far! Try fewer hops.', good: 'Just right! You found it!', next: 'Now every hop is longer. Try again!', list: 'Look at the list. How far does one hop go?',
  },
};
export const sum = (a, b) => `${cap(NUM[a])} and ${NUM[b]} make ${NUM[a + b]}!`;

/* ---------- lost eggs ---------- */
export const EGGS = {
  2: { guide: ['Oh no, the eggs are lost!', 'This time there are two clues. Listen to both!', 'Then drag the egg to the right dinosaur.', 'Your turn!'], ask: 'Whose egg is this?', again: 'Listen to both clues again.' },
  3: { guide: ['Oh no, the eggs are lost!', 'Look how long they are, from the nose to the tail.', 'Listen to all the clues, and think!', 'Only one dinosaur fits every clue.', 'Your turn!'], ask: 'Whose egg is this?', again: 'That does not fit this clue.' },
  4: { guide: ['Look, there is a note with this egg!', 'Read it by yourself. Who wrote it?', 'Look at the dinosaurs. Who looks like this?', 'Then drag the egg to that dinosaur.', 'If it is hard, tap the words, and I will read them.', 'Your turn!'], ask: 'Read the note. Who wrote it?', again: 'I did not write this note.' },
  5: { guide: ['Look, there is a note with this egg!', 'Read the note, and look at the table.', 'Which dinosaur fits every sentence?', 'If it is hard, tap the words, and I will read them.', 'Your turn!'], ask: 'Use the table. Who wrote this note?', again: 'Look at my numbers. This does not fit me.' },
};
// out = dinosaurs that never stand there together with this clue, because one could argue about them
export const LOOK = {
  teeth: { p: 'bite', t: 'It has sharp teeth.', f: is('tyr', 'spi', 'vel') }, two: { p: 'two', t: 'It walks on two legs.', f: is('tyr', 'spi', 'vel', 'pac'), out: is('par') }, four: { p: 'four', t: 'It walks on four legs.', f: is('tri', 'ste', 'bra', 'ank'), out: is('par') },
  feathers: { p: 'feather', t: 'It has feathers.', f: is('vel') }, back: { p: 'onback', t: 'It has something tall on its back.', f: is('ste', 'spi') }, tail: { p: 'ontail', t: 'It has a weapon on its tail.', f: is('ste', 'ank') }, head: { p: 'onhead', t: 'It has something special on its head.', f: is('tri', 'par', 'pac'), out: is('spi', 'tyr') },
  plants: { p: 'leaf', t: 'It eats plants.', f: is('tri', 'ste', 'bra', 'ank', 'par', 'pac') }, meat: { p: 'meat', t: 'It eats meat.', f: is('tyr', 'vel'), out: is('spi') }, small: { p: 'small', t: 'It is small.', f: is('vel', 'pac'), out: is('ank') }, tall: { p: 'tall', t: 'It is very tall.', f: is('bra'), out: is('tyr') },
  arms: { p: 'arms', t: 'It has very small arms.', f: is('tyr'), out: is('pac', 'vel') }, crest: { p: 'crest', t: 'It has a long crest on its head.', f: is('par') }, club: { p: 'club', t: 'It has a heavy club on its tail.', f: is('ank') },
};
const TWO = {
  tyrannosaurus: [['teeth', 'arms'], ['two', 'arms']], triceratops: [['four', 'head'], ['head', 'four']], stegosaurus: [['four', 'back'], ['tail', 'back'], ['plants', 'back']], brachiosaurus: [['four', 'tall'], ['plants', 'tall']], ankylosaurus: [['four', 'club'], ['tail', 'club'], ['plants', 'club']],
  spinosaurus: [['teeth', 'back'], ['two', 'back']], velociraptor: [['small', 'feathers'], ['teeth', 'feathers'], ['meat', 'small'], ['two', 'feathers']], parasaurolophus: [['plants', 'crest'], ['head', 'crest']], pachycephalosaurus: [['two', 'head'], ['small', 'plants'], ['head', 'two']],
};
/** Two clues and n dinosaurs: the first clue fits more than one, both together fit only one. */
export function twoClues(id, n = 5) {
  for (; ;) { const clues = pick(TWO[id]).map(k => LOOK[k]), list = [id, ...rest(id).filter(i => !clues.some(c => c.out?.(i))).slice(0, n - 1)]; if (list.length === n && list.filter(clues[0].f).length > 1 && list.filter(i => clues.every(c => c.f(i))).length === 1) return { list: shuffle(list), clues }; }
}
const long = i => DATA[i].long;
export const LOGIC = [x => ({ who: x, p: 'longer', t: `It is longer than {${x}}.`, f: i => long(i) > long(x) }), x => ({ who: x, p: 'shorter', t: `It is shorter than {${x}}.`, f: i => long(i) < long(x) }), x => ({ who: x, p: 'cross', t: `It is not {${x}}.`, f: i => i !== x })];
export const KIND = [{ ...LOOK.plants, k: 7 }, { p: 'noleaf', t: 'It does not eat plants.', f: i => !LOOK.plants.f(i), k: 7 }, { ...LOOK.two, k: 8 }, { ...LOOK.four, k: 8 }];
/** Every group of 2 or 3 statements that leaves exactly one dinosaur, and where no statement is useless. */
function fits(list, id, all) {
  const ok = all.filter(c => c.f(id) && !list.every(c.f) && !list.some(i => c.out?.(i))), left = g => list.filter(i => g.every(c => c.f(i))).length, out = [];
  for (let a = 0; a < ok.length; a++) for (let b = a + 1; b < ok.length; b++) {
    if (left([ok[a], ok[b]]) === 1) { if (left([ok[a]]) > 1 && left([ok[b]]) > 1) out.push([ok[a], ok[b]]); continue; }
    for (let c = b + 1; c < ok.length; c++) { const g = [ok[a], ok[b], ok[c]]; if (left(g) === 1 && [0, 1, 2].every(k => left(g.filter((_, i) => i !== k)) > 1)) out.push(g); }
  }
  return out.filter(g => new Set(g.map(c => c.k)).size === g.length);      // never two clues of the same kind
}
const search = (id, n, all, ok = () => true) => { for (; ;) { const list = [id, ...rest(id).slice(0, n - 1)]; if (!ok(list)) continue; const g = fits(list, id, all(list)); if (g.length) return { list: shuffle(list), clues: shuffle(pick(g)) }; } };
export const logicClues = (id, n = 5) => search(id, n, list => [...KIND, ...list.filter(x => x !== id).flatMap(x => LOGIC.map((m, k) => ({ ...m(x), k })))], list => { const l = list.map(long).sort((a, b) => a - b); return l.every((v, i) => !i || v / l[i - 1] > 1.15); });      // lengths that one can tell apart
export const NUMBERS = [
  ['long', 'I am longer than ten meters.', d => d.long > 10], ['long', 'I am shorter than ten meters.', d => d.long < 10], ['long', 'I am shorter than seven meters.', d => d.long < 7], ['long', 'I am longer than six meters.', d => d.long > 6],
  ['old', 'I lived more than one hundred million years ago.', d => d.old > 100], ['old', 'I lived less than one hundred million years ago.', d => d.old < 100], ['old', 'I lived less than seventy million years ago.', d => d.old < 70],
  ['legs', 'I walk on two legs.', d => d.legs === 2], ['legs', 'I walk on four legs.', d => d.legs === 4], ['food', 'I eat plants.', d => d.food === 'plants'], ['food', 'I do not eat plants.', d => d.food !== 'plants'],
].map(([k, t, f]) => ({ k, t, f: i => f(DATA[i]), out: k === 'legs' ? is('par') : undefined }));
export const tableClues = (id, n = 4) => search(id, n, () => NUMBERS);
// sentences that would be true, or could be true, for another dinosaur too
const ALSO = {
  'I can smell food from far away.': is('vel', 'spi'), 'My eyes look to the front.': is('vel'), 'I have a beak, like a parrot.': is('ste', 'ank', 'pac', 'par'), 'I have hundreds of teeth for cutting plants.': is('par'), 'I swallow leaves without chewing.': is('ste', 'ank'), 'My tail can break bones.': is('ste'), 'I am as wide as a car.': is('tri', 'bra', 'ste'),
  'My mouth looks like the mouth of a crocodile.': is('tyr'), 'My neck is long, and my belly is big.': is('bra'), 'Little bumps go around my head.': is('tri', 'ank'), 'The bone on top of my head is very thick.': is('tri', 'ank'),
};
// what one can see from outside, and only this dinosaur has it: number of the sentence in DINOS.facts, and of the picture in DINOS.clues
const SEE = { tyrannosaurus: [1, 0], triceratops: [0, 0], stegosaurus: [0, 0], brachiosaurus: [0, 0], ankylosaurus: [0, 0], spinosaurus: [0, 0], velociraptor: [1, 0], parasaurolophus: [0, 0], pachycephalosaurus: [0, 0] };
/** A note with two sentences: one is new for the child, and the other one can be checked by looking at the dinosaurs. */
export function wroteIt(id, n = 5) { const [f, c] = SEE[id], seen = BY[id].facts[f], all = TALK[4][id], odd = pick(/feathers/.test(seen) ? all.filter(t => !/feathers/.test(t)) : all), no = BY[id].clues[c].no ?? []; return { list: shuffle([id, ...rest(id).filter(i => !no.includes(i)).slice(0, n - 1)]), clues: [{ t: odd, f: i => i === id || !!ALSO[odd]?.(i) }, { t: seen, part: [id, c], f: i => i === id }] }; }

/* ---------- dinosaur dig ---------- */
export const DIG = {
  2: { guide: ['Look! Something is hiding in the sand.', 'Dig it out, and tell me its name.', 'And then, read a word! Which word is right?', 'Your turn!'], ask: 'Read the words. Which one is right for me?', no: 'Hmm, not that one. Think again!' },
  3: { guide: ['Look! Something is hiding in the sand.', 'Dig it out. Then the dinosaur asks you two questions.', 'Listen to the answers, and tap the right one.', 'Your turn!'], kind: 'Am I a plant eater, or a meat eater?', plants: 'Yes! I am a plant eater.', meat: 'Yes! I am a meat eater.', no: 'Hmm, not that one. Think again!', why: 'Yes! That is why!' },
  4: { guide: ['Look! Something is hiding in the sand.', 'Dig it out. Then read the sentences by yourself.', 'Only one of them is true. Tap it!', 'Your turn!'], ask: 'Read the sentences. Which one is true?', no: 'That is not true for me.', yes: 'Yes! That is true.' },
  5: { guide: ['Look! Something is hiding in the sand.', 'Dig it out. Then look at the table. It is full of numbers!', 'Find the answer, and tap it in the table.', 'Your turn!'], no: 'Not that one. Look at the table again.', yes: 'Exactly! You can read a table!' },
};
// short words to read: right ones and wrong ones
export const WORDS = {
  tyrannosaurus: [['Teeth!', 'Meat!', 'Big!'], ['Horn!', 'Sail!', 'Club!']], triceratops: [['Horn!', 'Plants!'], ['Meat!', 'Sail!', 'Club!']], stegosaurus: [['Plate!', 'Spike!'], ['Horn!', 'Meat!', 'Sail!']], brachiosaurus: [['Neck!', 'Tall!', 'Big!'], ['Small!', 'Meat!', 'Horn!']],
  ankylosaurus: [['Club!', 'Hard!'], ['Tall!', 'Sail!', 'Fast!']], spinosaurus: [['Sail!', 'Fish!'], ['Horn!', 'Small!', 'Club!']], velociraptor: [['Fast!', 'Small!'], ['Big!', 'Horn!', 'Sail!']], parasaurolophus: [['Crest!', 'Plants!'], ['Spike!', 'Club!', 'Meat!']],
  pachycephalosaurus: [['Hard!', 'Bump!'], ['Sail!', 'Tall!', 'Meat!']],
};
// question, right answer, two wrong answers; the first word is the picture on the card
export const WHY = {
  tyrannosaurus: ['Why are my teeth so big?', ['bite', 'To bite through meat and bones.'], ['smile', 'To make a nice smile.'], ['hole', 'To dig holes in the sand.']],
  triceratops: ['Why do I have a big frill?', ['shield', 'To show off, and to protect my neck.'], ['rain', 'To stay dry in the rain.'], ['fly', 'To fly high in the sky.']],
  stegosaurus: ['Why do I have plates on my back?', ['look', 'Maybe to look big, and to show off.'], ['cut', 'To cut vegetables.'], ['fly', 'To fly high in the sky.']],
  brachiosaurus: ['Why is my neck so long?', ['tree', 'To reach leaves high up in the trees.'], ['bed', 'To look under the bed.'], ['fish', 'To catch fish at night.']],
  ankylosaurus: ['Why do I have a club on my tail?', ['hit', 'To hit back when somebody attacks me.'], ['drum', 'To play the drum.'], ['swim', 'To swim very fast.']],
  spinosaurus: ['Why is my mouth so long and thin?', ['fish', 'To catch slippery fish.'], ['drum', 'To play music.'], ['tree', 'To pick apples from the trees.']],
  velociraptor: ['Why do I have feathers?', ['warm', 'To stay warm, and to show off.'], ['fly', 'To fly high in the sky.'], ['swim', 'To swim very fast.']],
  parasaurolophus: ['Why do I have a long crest?', ['sound', 'To make loud sounds, and to show off.'], ['coat', 'To hang up my coat.'], ['hole', 'To dig holes in the sand.']],
  pachycephalosaurus: ['Why is my head so hard?', ['bump', 'Maybe to bump heads with others.'], ['rock', 'It is full of rocks.'], ['tree', 'I bumped into a tree.']],
};
/** One true sentence and two false ones about this dinosaur. */
export function trueFalse(id) {
  const no = shuffle(IDS.filter(o => o !== id).flatMap(o => TALK[4][o]).filter(s => !ALSO[s]?.(id))).slice(0, 2); return shuffle([[pick(TALK[4][id]), 1], ...no.map(s => [s, 0])]);
}
// questions about a table of four dinosaurs: k = column, g(cell) = is this cell right; if = when the question makes sense
const most = (k, m) => (l, i) => DATA[i][k] === m(...l.map(j => DATA[j][k]));
export const TABLE = [
  { t: 'How many meters long am I?', k: 'long', me: 1 }, { t: 'How many million years ago did I live?', k: 'old', me: 1 }, { t: 'How many legs do I walk on?', k: 'legs', me: 1 }, { t: 'What do I eat?', k: 'food', me: 1 },
  { t: 'Which dinosaur is the longest?', k: 'long', g: most('long', Math.max) }, { t: 'Which dinosaur is the shortest?', k: 'long', g: most('long', Math.min) }, { t: 'Which dinosaur lived the longest time ago?', k: 'old', g: most('old', Math.max) },
  { t: 'Which dinosaur eats fish?', k: 'food', g: (l, i) => DATA[i].food === 'fish' }, { t: 'Which dinosaur walks on four legs?', k: 'legs', g: (l, i) => DATA[i].legs === 4, if: l => !l.includes(PARA) }, { t: 'Which dinosaur walks on two legs?', k: 'legs', g: (l, i) => DATA[i].legs === 2, if: l => !l.includes(PARA) },
];
export const isRight = (q, list, id, i) => q.me ? i === id : q.g(list, i);
/** A question that has exactly one right cell in this table. */
export const askTable = (list, me) => shuffle(TABLE.filter(q => q.me === me && (q.me || (!q.if || q.if(list)) && list.filter(i => q.g(list, i)).length === 1)))[0];

/* ---------- dinner ---------- */
export const DINNER = {
  2: { guide: ['It is dinner time!', 'Listen. What does it eat, and how many?', 'Put the food on the table, one by one.', 'When you are ready, tap the red button.', 'Your turn!'] },
  3: { guide: ['It is dinner time!', 'Some food is on the table already.', 'How many more does the dinosaur need?', 'Put them on the table, and tap the red button.', 'Your turn!'] },
  4: { guide: ['It is dinner time!', 'The dinosaur wrote an order. Read it by yourself.', 'Put the food on the table, and tap the red button.', 'If it is hard, tap the words, and I will read them.', 'Your turn!'] },
  5: { guide: ['These friends want to share the leaves.', 'Everyone wants the same number.', 'Make a guess. How many leaves for each one?', 'Then tap the red button, and watch.', 'Your turn!'] },
  eat: { meat: 'I eat meat.', fish: 'I eat fish.', leaves: 'I eat leaves.' }, want: n => `I want ${NUM[n]}, please!`, have: n => `I have ${NUM[n]}.`, more: 'How many more do I need?', read: 'Can you read my order?', up: (a, b) => `I want ${NUM[a]} more than ${NUM[b]}.`, down: (a, b) => `I want ${NUM[a]} fewer than ${NUM[b]}.`,
  few: 'That is not enough.', many: 'That is too many.', right: 'That is just right!', count: 'Count again!',
  leaves: n => `There are ${NUM[n]} leaves.`, friends: n => `There are ${NUM[n]} of us.`, ask: 'How many leaves for each one?', left: 'Some leaves are left. Try more!', short: 'Oh no, there are not enough leaves! Try fewer.', fair: 'That is fair! Everyone has the same.',
};
/** What the dinosaur wants: n in all, h of them are on the table already. */
export function meal(st) {
  if (st === 2) return { n: 3 + (Math.random() * 6 | 0), h: 0, say: o => [DINNER.want(o.n)] };
  if (st === 3) { const n = 5 + (Math.random() * 6 | 0), h = 2 + (Math.random() * Math.min(5, n - 3) | 0); return { n, h, say: o => [DINNER.want(o.n), DINNER.have(o.h)] }; }
  const a = 1 + (Math.random() * 3 | 0), up = Math.random() < .5, b = up ? 3 + (Math.random() * 5 | 0) : 6 + (Math.random() * 5 | 0); return { n: up ? b + a : b - a, h: 0, say: () => [(up ? DINNER.up : DINNER.down)(a, b)] };
}
/** Sharing: k friends, each gets e. */
export const SHARE = [[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [3, 5]];

/* ---------- make a dinosaur: orders ---------- */
const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'white', 'black'];
export const WANT = {
  body: { tyrannosaurus: 'I want very small arms.', triceratops: 'I want three horns.', stegosaurus: 'I want big plates on the back.', brachiosaurus: 'I want a very long neck.', ankylosaurus: 'I want a club on the tail.', spinosaurus: 'I want a big sail on the back.', velociraptor: 'I want a small body with feathers.', parasaurolophus: 'I want a long crest on the head.', pachycephalosaurus: 'I want a round, hard head.' },
  skin: COLORS.map(c => `I want ${/^[aeiou]/.test(c) ? 'an' : 'a'} ${c} dinosaur.`), kind: [, 'I want stripes.', 'I want spots.', 'I want patches.'], ink: COLORS.map(c => `Make them ${c}.`),
};
/** An order: which part, and what it has to be. */
export function order(st) {
  const skin = Math.random() * 10 | 0, base = pick(IDS), kind = 1 + (Math.random() * 3 | 0); let ink; do ink = Math.random() * 10 | 0; while (ink === skin);
  return [...(st > 2 ? [['base', base, WANT.body[base]]] : []), ['skin', skin, WANT.skin[skin]], ['kind', kind, WANT.kind[kind]], ...(st > 3 ? [['ink', ink, WANT.ink[ink]]] : [])].map(([k, v, t]) => ({ k, v, t }));
}
export const SHOP = {
  2: { guide: ['Somebody wants a new friend!', 'Look at the order. Which color, and which pattern?', 'When you finish, tap the red button.', 'Your turn!'] },
  3: { guide: ['Somebody wants a new friend!', 'Listen to the order. Which body is it?', 'Then pick the color and the pattern.', 'When you finish, tap the red button.', 'Your turn!'] },
  4: { guide: ['Somebody wrote you a letter!', 'Read the order by yourself.', 'If it is hard, tap the words, and I will read them.', 'When you finish, tap the red button.', 'Your turn!'] },
  5: { guide: ['Let us play hide and seek!', 'Look at the place. Which colors are good for hiding?', 'Pick the colors, and tap the red button.', 'Make a guess before we test it.', 'Your turn!'] },
  place: { grass: 'It hides in the green grass.', sand: 'It hides on the yellow sand.', water: 'It hides in the blue water.' },
  guess: 'Is it easy to see, or hard to see? Make a guess!', easy: 'Easy to see!', hard: 'Hard to see!', seek: 'Ready or not, here I come!', found: 'I found you!', lost: 'Where are you? I cannot see you!', right: 'You guessed right!', look: 'Oh, look at that!',
  same: 'The colors are like the place. That is good for hiding!', other: 'The colors are not like the place.', change: 'Change the colors, and test it again.', next: 'Now it hides in a new place. Which colors are good here?', end: 'You are great at hiding!',
  perfect: 'Perfect! That is just what I wanted!', check: 'Almost! Look at the order again.',
};
// colours that disappear in a place (numbers of the paints): the skin, and the pattern on it
const HIDE = { grass: [[3], [2, 7, 9]], sand: [[2, 7], [1, 2, 7, 8]], water: [[4], [3, 5, 8, 9]] };
export const hidden = (place, { skin, kind, ink }) => HIDE[place][0].includes(skin) && (!kind || HIDE[place][1].includes(ink));

/* ---------- names of the stages for the parent screen (Korean, never read aloud) ---------- */
export const AGES = ['만 3세', '만 4세', '만 5세', '만 6세', '만 7세'];
export const ABOUT = {
  stones: ['징검다리', ['1부터 차례로 세기', '11~20에서 이어 세기', '두 수를 더해 다음 수 찾기', '화살표로 건널 길 계획하기', '뛸 횟수를 어림하고 확인하기']],
  dig: ['뼈 찾기', ['누구인지 맞히기', '짧은 영어 낱말 읽기', '까닭 찾기, 초식과 육식 나누기', '영어 문장을 읽고 맞는 것 고르기', '표에서 답 찾기']],
  eggs: ['알 배달', ['단서 1개', '단서 2개', '길이를 비교하고 빼며 추리하기', '쪽지를 직접 읽기', '표와 비교해 찾기']],
  dinner: ['먹이 주기', ['무엇을 먹는지 듣고 3번 주기', '3~8개 세어 놓기', '몇 개 더 필요한지 찾기', '주문을 읽고 더하거나 빼기', '똑같이 나누어 주기']],
  maker: ['공룡 만들기', ['마음대로 만들기', '주문대로 색과 무늬 고르기', '설명을 듣고 몸까지 고르기', '주문을 직접 읽고 만들기', '숨기 좋은 색 실험하기']],
  talk: ['공룡 이야기', ['생김새와 특징', '크기와 움직임', '까닭과 사는 곳', '더 놀라운 사실', '숫자로 말하기']],
};
