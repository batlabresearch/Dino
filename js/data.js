// Dinosaur data. len = how long it is in the valley, wild = its real length in metres (the valley squeezes the sizes, but the order is real).
// Text rule: a dinosaur name is always written {id}, so the voice reads it in English, Korean and Chinese.
// Clues: "Find" + t. h = the hint after a mistake. no = dinosaurs that would fit the clue too, so they never stand beside it.
// p = the picture of that part of the body: [bone, how much of the length is in the picture, turn, height, move along x, along y, mouth open], i = a small sign on the picture.
export const DINOS = [
  { id: 'tyrannosaurus', en: 'Tyrannosaurus', ko: '티라노사우루스', zh: '霸王龙', len: 12.2, wild: 12.3, food: 'meat',
    facts: ['I have big, strong teeth.', 'My arms are very small.', 'I walk on two legs.'],
    clues: [{ t: 'the dinosaur with very small arms', p: ['handL', .13, .55, .05, -.02, .035], h: 'It has big teeth and little arms!', no: ['pachycephalosaurus', 'velociraptor'] }, { t: 'the dinosaur with big, strong teeth', p: ['head', .16, .75, 0, .055, -.01, 1], h: 'Its teeth are very big!', no: ['spinosaurus', 'velociraptor'] }] },
  { id: 'triceratops', en: 'Triceratops', ko: '트리케라톱스', zh: '三角龙', len: 6, wild: 8.5, food: 'leaves',
    facts: ['I have three horns.', 'I have a big frill around my neck.', 'I love to eat plants.'],
    clues: [{ t: 'the dinosaur with three horns', p: ['head', .19, .7, .12, .05, .03], h: 'Look at the face. One, two, three horns!' }, { t: 'the dinosaur with a big frill', p: ['head', .2, .35, .3, -.02, .05], h: 'It has three horns, too!' }] },
  { id: 'stegosaurus', en: 'Stegosaurus', ko: '스테고사우루스', zh: '剑龙', len: 5.4, wild: 7, food: 'leaves',
    facts: ['I have big plates on my back.', 'I have sharp spikes on my tail.', 'My head is very small.'],
    clues: [{ t: 'the dinosaur with big plates on its back', p: ['chest', .24, .25, .22, -.1, .12], h: 'Look at the top of its back!', no: ['spinosaurus', 'ankylosaurus'] }, { t: 'the dinosaur with spikes on its tail', p: ['tail5', .15, .5, .3, -.03, .02], h: 'It has big plates on its back, too!', no: ['ankylosaurus'] }] },
  { id: 'brachiosaurus', en: 'Brachiosaurus', ko: '브라키오사우루스', zh: '腕龙', len: 13.2, wild: 22, food: 'leaves',
    facts: ['I have a very long neck.', 'I eat leaves from the tallest trees.', 'My front legs are longer than my back legs.'],
    clues: [{ t: 'the dinosaur with a very long neck', p: ['neck2', .3, .3, .02, .02, .06], h: 'Look up, up, up!' }, { t: 'the tallest dinosaur', p: ['neck3', .36, .5, -.1, .0, .0], i: 'tall', h: 'Look up, up, up!' }] },
  { id: 'ankylosaurus', en: 'Ankylosaurus', ko: '안킬로사우루스', zh: '甲龙', len: 5, wild: 6.5, food: 'leaves',
    facts: ['I have a heavy club on my tail.', 'My back is hard, like armor.', 'I am low and wide.'],
    clues: [{ t: 'the dinosaur with a club on its tail', p: ['tail5', .15, .6, .45, -.05, .01], h: 'Its back is hard, like armor!', no: ['stegosaurus'] }, { t: 'the dinosaur with a hard, bumpy back', p: ['chest', .24, .3, .75, -.12, .04], h: 'It is low and wide!', no: ['stegosaurus'] }] },
  { id: 'spinosaurus', en: 'Spinosaurus', ko: '스피노사우루스', zh: '棘龙', len: 12.2, wild: 14, food: 'fish',
    facts: ['I have a big sail on my back.', 'I love to eat fish.', 'I live near the water.'],
    clues: [{ t: 'the dinosaur with a big sail on its back', p: ['chest', .28, .2, .1, -.12, .15], h: 'The sail looks like a big fan!', no: ['stegosaurus'] }, { t: 'the dinosaur that loves fish', p: ['head', .16, .5, .02, .07, 0, .7], i: 'fish', h: 'It has a big sail on its back!' }] },
  { id: 'velociraptor', en: 'Velociraptor', ko: '벨로키랍토르', zh: '迅猛龙', len: 2.9, wild: 2, food: 'meat',
    facts: ['I am small and very fast.', 'I have feathers, like a bird.', 'I have a big curved claw on each foot.'],
    clues: [{ t: 'the small dinosaur with feathers', p: ['foreL', .17, .5, .15, 0, .02], h: 'It is small and fast!' }, { t: 'the smallest dinosaur', p: ['head', .16, .7, .1, .03, 0], i: 'small', h: 'Look for the little one!' }] },
  { id: 'parasaurolophus', en: 'Parasaurolophus', ko: '파라사우롤로푸스', zh: '副栉龙', len: 6.4, wild: 9.5, food: 'leaves',
    facts: ['I have a long crest on my head.', 'My crest makes a loud sound. Toot!', 'I can walk on two legs or four legs.'],
    clues: [{ t: 'the dinosaur with a long crest on its head', p: ['head', .18, .5, .12, -.05, .05], h: 'Look at the top of its head!' }, { t: 'the dinosaur that goes toot, toot', p: ['head', .2, .9, .05, -.02, .04, .6], i: 'sound', h: 'It has a long crest on its head!' }] },
  { id: 'pachycephalosaurus', en: 'Pachycephalosaurus', ko: '파키케팔로사우루스', zh: '肿头龙', len: 4, wild: 4.5, food: 'leaves',
    facts: ['My head is round and very hard.', 'I have little bumps around my head.', 'I am as long as a car.'],
    clues: [{ t: 'the dinosaur with a round, hard head', p: ['head', .13, .6, .12, .03, .03], h: 'Its head looks like a helmet!' }, { t: 'the dinosaur with little bumps around its head', p: ['head', .12, -.5, .25, .01, .03], h: 'Its head is round and hard!', no: ['triceratops', 'ankylosaurus'] }] },
];
/** The other old animals of the valley: they fly or crawl about at home, and tell their name when one touches them. t = one more sentence. */
export const KIN = [
  { id: 'pteranodon', en: 'Pteranodon', ko: '프테라노돈', zh: '无齿翼龙', t: 'It has a long beak, but no teeth.' },
  { id: 'rhamphorhynchus', en: 'Rhamphorhynchus', ko: '람포링쿠스', zh: '喙嘴龙', t: 'It catches fish with its sharp teeth.' },
  { id: 'trilobite', en: 'Trilobite', ko: '삼엽충', zh: '三叶虫', t: 'It is much older than the dinosaurs!' },
  { id: 'arthropleura', en: 'Arthropleura', ko: '아르트로플레우라', zh: '古马陆', t: 'It is a giant millipede!' },
  { id: 'horseshoe', en: 'Horseshoe crab', ko: '투구게', zh: '马蹄蟹', t: 'Horseshoe crabs are still alive today!' },
];
export const BY = Object.fromEntries([...DINOS, ...KIN].map(p => [p.id, p]));
export const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const cap = s => s[0].toUpperCase() + s.slice(1);
// Which dinosaur calls on the 1st, 2nd, 3rd ... day of playing. Repeats every nine days.
export const CALL_ORDER = ['tyrannosaurus', 'triceratops', 'brachiosaurus', 'stegosaurus', 'spinosaurus', 'parasaurolophus', 'ankylosaurus', 'velociraptor', 'pachycephalosaurus'];
export const GAMES = ['dig', 'eggs', 'dinner'];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const STAR = 'tyrannosaurus';
/** n different dinosaurs for a game, never the ones of the last game. T. rex is the one that every child looks for: it is there whenever it was not just there. */
export const deal = (n, avoid, last = [], ok = () => true) => { const l = shuffle(DINOS.filter(d => d.id !== avoid && !last.includes(d.id) && ok(d)).map(d => d.id)); if (l.includes(STAR)) l.unshift(...l.splice(l.indexOf(STAR), 1)); return shuffle(l.slice(0, n)); };
export const pick = a => a[Math.random() * a.length | 0];
/** Things for the park. */
export const TOYS = [
  { id: 'ball', cost: 1, say: 'A big ball! Boing!' }, { id: 'flowers', cost: 1, say: 'Pretty flowers!' }, { id: 'mushroom', cost: 1, say: 'A big red mushroom!' },
  { id: 'drum', cost: 2, say: 'A drum! Boom, boom!' }, { id: 'nest', cost: 2, say: 'A soft nest!' }, { id: 'balloons', cost: 2, say: 'Balloons! Up, up, up!' }, { id: 'lamp', cost: 2, say: 'A bright lamp!' },
  { id: 'pond', cost: 3, say: 'A little pond! Splash!' }, { id: 'slide', cost: 3, say: 'A slide! Whee!' }, { id: 'tent', cost: 3, say: 'A cozy tent!' }, { id: 'cake', cost: 3, say: 'A birthday cake! Yum!' },
  { id: 'windmill', cost: 4, say: 'A windmill! Round and round!' }, { id: 'volcano', cost: 4, say: 'A little volcano! Boom!' },
];
// Something small to do away from the screen, one per day.
export const OFFSCREEN = ['Can you walk like a big dinosaur? Stomp, stomp!', 'Draw a dinosaur on paper. Any color you like!', 'Hide a toy under a blanket. Can you dig it out?', 'Stretch your neck up high, like a tall dinosaur!', 'Find three green things in your home!', 'Tell someone about your favorite dinosaur.', 'What does a hungry dinosaur say? Roar!'];

/** Everything else the voice says, so that the list of recordings is always complete. */
export const TX = {
  turn: 'Your turn!', yes: 'Yes!', thanks: 'Thank you!',
  home: { hi: 'Welcome to Dinosaur Valley!', look: 'Drag your finger to look around.', tap: 'Tap a dinosaur to say hello.', call: 'Listen! Someone is calling you.', help: 'Tap the big round button to help!', play: 'Tap a picture to play a game!', mine: 'You made this dinosaur! I love it!', mineHi: 'Hello! I am your dinosaur!' },
  stones: { guide: ['Your friend is on the other side of the river!', 'Hop on the stones, and count from one.', 'Tap the stone with the next number.'], first: 'Find the number one.', next: 'What comes next?', end: 'Hooray! You crossed the river!' },
  visit: { hello: 'Hello!', dig: 'I found some old bones in the sand. Can you help me dig?', eggs: 'Some eggs rolled away. Can you bring them home?', dinner: 'My friends are very hungry. Can you feed them?', start: 'Tap the picture to start!', choose: 'Thank you! What do you want to do next? You choose!', prize: 'You did it! Here is my card.', stars: 'You have new stars! Tap the button to go to your dinosaur park!', park: 'Tap the button to go to your dinosaur park!' },
  dig: { guide: ['Look! Something is hiding in the sand.', 'Rub the sand with your finger, and dig, dig, dig!', 'When you find all the bones, the dinosaur will wake up!', 'Then tap the right name.'], start: 'Dig, dig, dig! What is in the sand?', idle: 'Rub the sand with your finger!', bone: 'I see a bone!', many: 'So many bones!', all: 'Wow! Dinosaur bones!', wake: 'Look, it is waking up!', who: 'Who is this?', name: 'Tap the name!', other: 'Try another one!', thanks: 'Thank you for finding me!', again: 'Here is another one! Dig, dig, dig!', guide2: ['Look at the dinosaur. Who is it?', 'Tap the right name.'] },
  eggs: { guide: ['Oh no, the eggs are lost!', 'Look at the picture! It shows a part of the mother.', 'Find the dinosaur that has this part.', 'Then drag the egg to the right dinosaur.'], ask: 'Whose egg is this?', no: 'This is not my egg.', mine: 'This is my egg!', baby: 'Crack, crack! Look, a baby!', end: 'The babies will play in your dinosaur park!' },
  dinner: { guide: ['It is dinner time!', 'Listen. The dinosaur tells you what it eats.', 'Then drag the food to its mouth.'], hungry: 'I am so hungry!', meat: 'I eat meat. Meat, please!', fish: 'I eat fish. Fish, please!', leaves: 'I eat leaves. Leaves, please!', no: 'No, thank you.', yum: 'Yum, yum!', more: 'More, please!', full: 'I am full now. Thank you!' },
  maker: { guide: ['Let\'s make a new dinosaur!', 'Pick a body, and pick a color.', 'You can add stripes or spots.', 'You can draw on it with your finger, too!', 'When you finish, tap the red button.'], body: 'Pick a body!', color: 'Pick a color!', pattern: 'Stripes or spots?', draw: 'Draw on your dinosaur with your finger!', plain: 'Plain!', stripes: 'Stripes!', spots: 'Spots!', patches: 'Patches!', again: 'A new start!', done: 'Wow! You made a new dinosaur!', live: 'It will live in your valley!' },
  colors: { red: 'Red!', orange: 'Orange!', yellow: 'Yellow!', green: 'Green!', blue: 'Blue!', purple: 'Purple!', pink: 'Pink!', brown: 'Brown!', white: 'White!', black: 'Black!' },
  park: { guide: ['This is your dinosaur park!', 'Use your stars to get a toy. Just tap it!', 'Drag a toy to move it.', 'When you finish, tap the home button.'], what: 'What do you want to put here?', back: ['Welcome back to your dinosaur park!', 'Hello! Your park looks great!'], eggs: 'Bring some eggs home, and baby dinosaurs will play here!', poor: 'Help a dinosaur!' },
  album: { hi: 'These are your dinosaur cards! Tap a card.', dark: 'Help me to get my card!' },
  bed: { night: 'The dinosaurs are sleepy now. Good night!', hush: 'Hush. The dinosaurs are sleeping. See you tomorrow!', bye: 'See you tomorrow!', soon: 'The dinosaurs are getting sleepy. You can play one more game!' },
  // sentences with a name or a number inside
  am: id => `I am {${id}}.`, says: id => `This one says {${id}}.`, is: id => `It is {${id}}!`, name: id => `{${id}}!`,
  count: n => cap(NUM[n]) + '!', find: n => `Find ${NUM[n]}!`, that: n => `That is ${NUM[n]}.`, need: n => `You need ${NUM[n]} more ${n === 1 ? 'star' : 'stars'}.`, clue: c => `Find ${c.t}!`,
};
