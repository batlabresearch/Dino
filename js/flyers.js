// Two kinds of flying reptiles: Pteranodon (big, a long crest, no teeth, a short tail) and Rhamphorhynchus (small, teeth, a long tail with a paddle at its end).
import * as THREE from './vendor/three.js';
import { Shape, rgb, blend } from './shape.js';
const { sin, cos, PI, min, max, abs, hypot } = Math, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
const along = (l, t) => { const f = min(l.length - 1.0001, max(0, t * (l.length - 1))), k = f | 0; return l[k].map((q, i) => mix(q, l[k + 1][i], f - k)); }, curve = l => t => { const n = l.length - 1, f = min(n - 1e-5, t * n), k = f | 0, u = f - k, p = i => l[max(0, min(n, i))]; return l[0].map((_, i) => { const a = p(k - 1)[i], b = p(k)[i], c = p(k + 1)[i], d = p(k + 2)[i]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); }); };
/* All sizes in meters. x = forward, y = up, z = to the side. ex = [how far out on the wing, skin that trembles, jaw, tail]. */
const KIND = {
  pteranodon: {
    span: 6.4, wrist: 1.5, elbow: [.02, .1, .78], hand: [.52, .13, 1.5], tip: [-.62, .1, 3.3], finger: [[.52, .13, 1.5], [.42, .13, 2.15], [.08, .12, 2.78], [-.62, .1, 3.3]], shoulder: [.28, .08, .17], ankle: [-1.02, -.1, .24], back: [[-1.02, -.1, .24], [-.72, .02, .8], [-.52, .06, 1.5], [-.5, .08, 2.3], [-.62, .1, 3.3]],
    body: [[-.62, -.02, 0], [-.45, 0, 0], [-.15, .01, 0], [.18, .02, 0], [.42, .06, 0], [.62, .15, 0], [.84, .27, 0], [1, .34, 0]], thick: [[.02, .02], [.1, .11], [.17, .17], [.23, .21], [.18, .16], [.11, .1], [.1, .09], [.1, .08]],
    upper: [[.9, .35, 0], [1.12, .4, 0], [1.4, .35, 0], [1.85, .25, 0], [2.42, .14, 0]], upperR: [[.1, .08], [.13, .095], [.085, .06], [.05, .032], [.008, .006]], lower: [[1, .27, 0], [1.3, .24, 0], [1.75, .17, 0], [2.3, .09, 0]], lowerR: [[.05, .07], [.045, .05], [.032, .03], [.006, .005]], eye: [1.17, .43, .085], hinge: [1.02, .29],
    crest: 1, tail: [[-.6, -.02, 0], [-.8, -.03, 0], [-.98, -.05, 0]], tailR: [.035, .022, .006], legs: [[-.45, -.05, .1], [-.75, -.08, .17], [-1.08, -.1, .24], [-1.3, -.09, .27]], c: { back: 0x6d5743, belly: 0xe7dcc4, skin: 0xb58a63, edge: 0x5c4030, beak: 0xe2b765, mark: 0xd8431f, eye: 0xf2c230 }, beat: 1.15, glide: .72,
  },
  rhamphorhynchus: {
    span: 1.9, wrist: .42, elbow: [0, .04, .2], hand: [.17, .05, .42], tip: [-.26, .04, 1.02], finger: [[.17, .05, .42], [.13, .05, .64], [.02, .045, .85], [-.26, .04, 1.02]], shoulder: [.09, .03, .06], ankle: [-.33, -.03, .08], back: [[-.33, -.03, .08], [-.24, 0, .24], [-.17, .02, .44], [-.16, .03, .7], [-.26, .04, 1.02]],
    body: [[-.22, 0, 0], [-.15, 0, 0], [-.04, 0, 0], [.07, .01, 0], [.16, .025, 0], [.23, .055, 0], [.29, .085, 0], [.34, .1, 0]], thick: [[.018, .018], [.045, .045], [.066, .064], [.078, .072], [.06, .052], [.042, .036], [.04, .034], [.04, .032]],
    upper: [[.31, .105, 0], [.38, .118, 0], [.46, .1, 0], [.56, .078, 0], [.7, .068, 0]], upperR: [[.038, .03], [.045, .034], [.032, .024], [.019, .014], [.003, .003]], lower: [[.34, .075, 0], [.43, .062, 0], [.55, .045, 0], [.68, .045, 0]], lowerR: [[.018, .026], [.017, .021], [.012, .012], [.003, .003]], eye: [.4, .127, .03], hinge: [.34, .08],
    teeth: 7, tail: [[-.21, 0, 0], [-.42, .005, 0], [-.68, .01, 0], [-.95, .01, 0], [-1.12, .01, 0]], tailR: [.02, .015, .011, .008, .005], vane: 1, legs: [[-.17, -.02, .035], [-.27, -.03, .06], [-.36, -.03, .08], [-.44, -.028, .09]], c: { back: 0x3d3430, belly: 0xd9c3a0, skin: 0xa4623c, edge: 0x3a211a, beak: 0x4a3a34, mark: 0xf0a52b, eye: 0xe8542a }, beat: 2.3, glide: .4,
  },
};
function model(k) {
  const K = KIND[k], S = new Shape(), c = Object.fromEntries(Object.entries(K.c).map(([n, h]) => [n, rgb(h)])), big = K.span / 6.4, hash = (a, b) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5; return q - Math.floor(q); };
  const fur = (dark = 1) => (u, v) => { const up = .5 + .5 * cos(u * 2 * PI), n = .82 + .3 * hash(Math.round(u * 40), Math.round(v * 40)); return blend(c.belly, c.back, sm(.34, .62, up) * dark).map(q => q * n); };      // a pipe starts at its upper side
  const smooth = (l, r, n, col, ex, round = 14) => { const f = curve(l), R = r.map(q => Array.isArray(q) ? q : [q, q]), g = t => along(R, t); return S.pipe(Array.from({ length: n + 1 }, (_, i) => f(i / n)), Array.from({ length: n + 1 }, (_, i) => g(i / n)), col, ex, round); };
  smooth(K.body, K.thick, 26, fur(), undefined, 18);
  // head: beak, jaw, eyes, crest or teeth
  const beak = (u, v) => blend(blend(c.belly, c.back, sm(.35, .6, .5 + .5 * cos(u * 2 * PI))), c.beak, sm(.12, .4, v)); smooth(K.upper, K.upperR, 20, beak, undefined, 14); smooth(K.lower, K.lowerR, 14, (u, v) => blend(blend(c.belly, c.beak, sm(.1, .4, v)), rgb(0x8a3b34), .0), () => [0, 0, 1, 0], 10);
  for (const s of [1, -1]) { const [x, y, z] = K.eye, r = .034 * (big < 1 ? .52 : 1); S.net(10, 8, (u, v) => { const a = u * 2 * PI, b = v * PI; return [x + r * sin(b) * cos(a), y + r * cos(b), s * (z + r * .55 * sin(b) * sin(a) * s * s - r * .25)]; }, (u, v) => { const a = u * 2 * PI, b = v * PI, d = hypot(sin(b) * cos(a), cos(b)); return d < .5 ? [.01, .01, .012] : c.eye; }, undefined, true); }
  if (K.crest) S.net(14, 16, (u, v) => { const w = u < .5 ? u * 2 : 2 - u * 2, f = curve([[1.24, .5, 0], [.98, .7, 0], [.6, .97, 0], [.08, 1.22, 0]])(v), l = curve([[1.0, .38, 0], [.8, .45, 0], [.48, .72, 0], [.05, 1.2, 0]])(v), p = l.map((q, i) => mix(q, f[i], w)); p[2] = (u < .5 ? 1 : -1) * .045 * sin(w * PI) * (1 - v * .8); return p; }, (u, v) => blend(blend(c.beak, c.mark, sm(.05, .35, v)), c.edge, sm(.75, 1, v) * .6 + (sin(v * 34) > .7 ? .18 : 0)), undefined, true);
  for (let i = 0; i < (K.teeth ?? 0); i++) for (const s of [1, -1]) for (const low of [0, 1]) { const t = .32 + i * .095, p = along(low ? K.lower : K.upper, min(.97, t)), r = along(low ? K.lowerR : K.upperR, min(.97, t)), a = [p[0], p[1] + (low ? 1 : -1) * r[0] * .5, s * r[1] * .8]; S.pipe([a, [a[0] + .012, a[1] + (low ? .016 : -.016), a[2] * 1.5], [a[0] + .03, a[1] + (low ? .034 : -.034), a[2] * 1.75]], [.0045, .0034, .0006], () => [.93, .88, .74], () => [0, 0, low, 0], 5); }
  // tail
  smooth(K.tail, K.tailR, 16, fur(), (u, v) => [0, 0, 0, v], 8);
  if (K.vane) { const [x0, y0] = K.tail.at(-1); S.net(8, 12, (u, v) => { const w = sin(PI * v ** .8) * .075, h = (u * 2 - 1) * w; return [x0 + .08 - v * .24, y0 + h, 0]; }, (u, v) => blend(c.mark, c.edge, max(sm(.3, .5, abs(u - .5)), abs(sin(v * 22)) > .85 ? .6 : 0) * .8), () => [0, 0, 0, 1.08]); }
  // wings: arm, long finger, three small claws and the skin between the finger and the leg
  const zone = z => max(0, (abs(z) - K.shoulder[2]) / (K.span / 2 - K.shoulder[2])), t = big < 1 ? .4 : 1, arm = [K.shoulder, K.elbow, K.hand], fold = curve(K.finger), rear = curve(K.back);
  for (const s of [1, -1]) {
    const side = p => [p[0], p[1], p[2] * s], bone = (l, r, col) => S.pipe(l.map(side), r, col, undefined, 9), at = S.p.length / 3;
    bone([K.shoulder, along(arm, .25), K.elbow, along(arm, .75), K.hand].map((p, i) => [p[0], p[1] + .015 * t, p[2]]), [.085 * t, .062 * t, .058 * t, .045 * t, .05 * t], fur()); bone(Array.from({ length: 13 }, (_, i) => fold(i / 12)), Array.from({ length: 13 }, (_, i) => mix(.042, .007, i / 12) * t * (i % 4 === 0 ? 1.3 : 1)), (u, v) => blend(c.back, c.edge, v * .7));
    for (let q = 0; q < 3; q++) { const h = K.hand, o = (q - 1) * .045 * t; bone([[h[0] + .02 * t, h[1], h[2] + o], [h[0] + .1 * t, h[1] - .01 * t, h[2] + o * 1.5], [h[0] + .15 * t, h[1] - .05 * t, h[2] + o * 1.7]], [.014 * t, .012 * t, .002 * t], () => c.edge); }
    bone(K.legs, [.05 * t, .035 * t, .022 * t, .008 * t], fur()); for (let q = -1; q < 2; q++) { const h = K.legs.at(-1); bone([K.legs.at(-2), [h[0] - .05 * t, h[1], h[2] + q * .04 * t], [h[0] - .12 * t, h[1] - .015 * t, h[2] + q * .055 * t]], [.012 * t, .008 * t, .002 * t], () => c.edge); }
    const front = v => v < .4 ? mix2(v / .4) : fold((v - .4) / .6), mix2 = q => { const a = K.shoulder, b = K.hand, e = K.elbow; return [mix(a[0] + .12 * t, b[0], q ** .8), mix(mix(a[1], e[1], sin(PI * q) * .5), b[1], q), mix(a[2] * .7, b[2], q)]; };
    S.net(34, 14, (u, v) => { const a = front(u), b = u < .02 ? [K.ankle[0], K.ankle[1], .05 * t] : rear(u), p = a.map((q, i) => mix(q, b[i], v)); p[1] += sin(PI * v) * .09 * t * sin(PI * min(1, u * 1.1 + .06)); return side(p); }, (u, v) => { const ray = abs(sin((u * 1.25 + v * .22) * 52)), n = .86 + .24 * hash(Math.round(u * 34), Math.round(v * 14)); return blend(blend(c.belly, c.skin, sm(.02, .2, u)), c.edge, min(1, sm(.7, 1, v) * .55 + sm(.86, 1, ray) * .3 + sm(.55, 1, u) * .35)).map(q => q * n); }, (u, v) => [0, sin(PI * v) * sm(0, .3, u) + v * .5, 0, 0]);
    for (let i = at; i < S.p.length / 3; i++) S.e[i * 4] = zone(S.p[i * 3 + 2]) * s;
  }
  const g = S.geo(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), K.span * .62); return g;
}
/** The same movement for the skin and the colour: the arm and the finger beat one after the other. */
const MOVE = `uniform vec4 flap;uniform vec4 pose;attribute vec4 ex;varying float wing;
vec2 beatAt(float s,float half0,float root){float o=abs(s),j=.36,a=flap.x,b=flap.y;float w=smoothstep(j-.14,j+.14,o);float y=0.,z=0.,l=half0-root;for(int i=0;i<8;i++){float m=o*(float(i)+.5)/8.,q=a+b*smoothstep(j-.14,j+.14,m);y+=sin(q);z+=cos(q);}return vec2(y,z)*o*l/8.;}
`;
const bodies = {};
export function makeFlyer(kind) {
  const K = KIND[kind], geo = bodies[kind] ??= model(kind), u = { flap: { value: new THREE.Vector4() }, pose: { value: new THREE.Vector4() } }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), half = (K.span / 2).toFixed(3), root = K.shoulder[2].toFixed(3), hinge = K.hinge.map(q => q.toFixed(3)).join(',');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = MOVE + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      if(ex.x!=0.){float q=(flap.x+flap.y*smoothstep(.22,.5,abs(ex.x)))*sign(ex.x),c=cos(q),k=sin(q);objectNormal.yz=vec2(objectNormal.y*c+objectNormal.z*k,-objectNormal.y*k+objectNormal.z*c);}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      wing=ex.y;if(ex.x!=0.){vec2 b=beatAt(ex.x,${half},${root});float g=sign(ex.x);transformed.y+=b.x;transformed.z=g*(min(abs(position.z),${root})+b.y);transformed.x-=flap.z*abs(ex.x)*abs(ex.x);transformed.y+=ex.y*sin(flap.w*3.+position.x*9.+position.z*5.)*.012*${half};}
      if(ex.z>0.){vec2 h=vec2(${hinge}),d=transformed.xy-h;float c=cos(pose.x),k=sin(pose.x);transformed.xy=h+vec2(d.x*c+d.y*k,-d.x*k+d.y*c);}
      if(ex.w>0.){transformed.z+=sin(flap.w*1.7-ex.w*2.4)*.07*ex.w*ex.w*${half};transformed.y+=pose.y*ex.w*ex.w*${half};}`);
    // thin skin: the sun shines through it
    s.fragmentShader = 'varying float wing;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.42)*min(1.,wing)*.16;');
  }; m.customProgramCacheKey = () => 'flyer' + kind;
  const g = new THREE.Mesh(geo, m); g.castShadow = false; g.frustumCulled = true; let ph = Math.random() * 9, power = 1, open = 0; g.rotation.order = 'YXZ';
  g.userData = { kind, span: K.span, u, /** Opens the beak for a cry. */ cry() { open = 1; },
    beat(dt, t, want) { power += (want - power) * min(1, dt * 1.4); ph += dt * K.beat * 2 * PI * mix(.55, 1.1, power); const a = mix(.05, .62, power); u.flap.value.set(sin(ph) * a + .07, sin(ph - 1.05) * a * .85 - .05 - .05 * (1 - power), .16 * power * max(0, cos(ph)) * K.span * .3, t); open = max(0, open - dt * 1.1); u.pose.value.set(sin(min(1, open) * PI) * .42, sin(t * 1.1) * .03, 0, 0); return sin(ph) * a; } };
  return g;
}
/** Some of each kind over the valley. They glide in wide circles and beat their wings now and then. */
export function makeFlock() {
  const group = new THREE.Group(), V = new THREE.Vector3(), W = new THREE.Vector3(), list = []; let close = 0, want = 0;
  // never more than three in the sky
  for (let i = 0; i < 3; i++) { const big = i < 2, g = makeFlyer(big ? 'pteranodon' : 'rhamphorhynchus'); g.scale.setScalar(big ? 1.1 + i * .2 : 2); Object.assign(g.userData, { a: big ? i * 3 + .4 : 1.7, v: big ? .13 + i * .012 : -.21, i, big, next: 2 + i * 1.7, want: .2 }); group.add(g); list.push(g); }
  /** far: big circles over the hills. near: lower, over the back of the valley, where one sees the crest and the tail. */
  const path = (g, a, k, out) => { const { big, i } = g.userData, rx = big ? mix(46 + i * 15, 20 + i * 4, k) : mix(38, 18, k), rz = big ? mix(24 + i * 9, 9 + i * 2, k) : mix(20, 5, k); out.set(cos(a) * rx + (big ? -2 : 5), (big ? mix(25 + i * 6, 11.8 + i * 1.7, k) : mix(21, 10.6, k)) + sin(a * 3 + i * 2) * (big ? .9 : .7), (big ? mix(-44, -15 - i * 3, k) : mix(-40, -5.5, k)) + sin(a) * rz);
    if (!big) for (const o of list) if (o !== g) { const d = min(1, hypot(o.position.x - out.x, o.position.z - out.z) / 9), q = 1 - d * d * (3 - 2 * d); out.y -= q * max(0, 3.4 - (o.position.y - out.y)); }      // the small one dives under the big ones
    return out; };
  return {
    group, list, near(on, now = false) { want = on ? 1 : 0; if (now || !on) close = want; },
    tick(dt, t, dark) {
      group.visible = dark < .5; if (!group.visible) return; close += (want - close) * min(1, dt * .8);
      for (const g of list) { const u = g.userData; u.a += dt * u.v * (u.big ? 1 : 1 + .25 * sin(t * .7 + u.i)); if ((u.next -= dt) < 0) { u.want = u.want > .5 ? .12 : 1; u.next = u.want > .5 ? 1.6 + Math.random() * 2 : (u.big ? 3 : 1.2) + Math.random() * 3; } path(g, u.a, close, V); path(g, u.a + Math.sign(u.v) * .03, close, W); const s = u.beat(dt, t, u.want); g.position.copy(V); g.position.y -= s * .16 * g.scale.x; W.sub(V); g.rotation.set(-Math.sign(u.v) * (u.big ? .34 : .42) * (.7 + .3 * abs(sin(u.a))), Math.atan2(-W.z, W.x), Math.atan2(W.y, hypot(W.x, W.z)) * .8 + .05); }
    },
  };
}
