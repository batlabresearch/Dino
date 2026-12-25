// Three animals that are even older than the dinosaurs, or as old as they are, crawl over the ground: a trilobite, the giant millipede Arthropleura and a horseshoe crab.
import * as THREE from './vendor/three.js';
import { Shape, rgb, blend } from './shape.js';
import { ground, offRiver } from './land.js';
import { skinMap } from './dino.js';
const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }, wrap = a => atan2(sin(a), cos(a));
const hash = (a, b) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5; return q - Math.floor(q); };
/* All of them look along x and are about one unit long. ex = [x of the part it hangs on, leg: 0..1 from the body to the foot, side, 1 = tail spike] */
const leg = (S, x, z0, z1, y0, drop, s, r, col, back = -.02) => S.pipe([[x, y0, s * z0], [x + back * .4, y0 + .012, s * mix(z0, z1, .45)], [x + back, y0 * .55, s * mix(z0, z1, .85)], [x + back * 1.4, drop, s * z1]], [r, r * .95, r * .7, r * .2], (u, v) => blend(col, [.02, .015, .01], v * .5), (u, v) => [x, .04 + .96 * v, s, 0], 6);
const MODEL = {
  trilobite() {
    const S = new Shape(), a = rgb(0x8a5a33), b = rgb(0x3f2716), c = rgb(0xd09a5c), W = x => .29 * Math.sqrt(max(0, 1 - ((x + .02) / .56) ** 2)) ** .8 + .02, shell = (x, z, w) => { const q = z / w, ax = Math.exp(-((q / .3) ** 4)); return .055 + .085 * (1 - q * q) ** .55 * .8 + .05 * ax; };
    // head shield with the thick middle part, two big eyes and two long points at the sides
    S.net(36, 18, (u, v) => { const t = u * 2 - 1, x = .17 + v * .36 * Math.sqrt(max(0, 1 - t * t * .96)), z = t * .333 * (1 - v * .06), q = t, bump = .062 * Math.exp(-((q / .30) ** 4)) * sm(1, .78, v) * (1 + .14 * sin(v * 24) * (abs(q) < .3 ? 1 : 0)); return [x, .035 + .115 * (1 - q * q) ** .5 * (1 - v ** 3) ** .6 + bump, z]; }, (u, v) => { const t = abs(u * 2 - 1); return blend(blend(a, c, sm(.35, .1, t) * .5 + sm(.88, 1, max(v, t)) * .7), b, sm(.03, .0, v) * .8 + (hash(Math.round(u * 36), Math.round(v * 18)) > .8 ? .22 : 0)); }, (u, v) => [.2, 0, 0, 0]);
    for (const s of [1, -1]) { S.pipe([[.26, .05, s * .285], [.19, .045, s * .312], [.08, .036, s * .335], [-.06, .028, s * .34], [-.2, .022, s * .318]], [[.002, .002], [.02, .026], [.017, .021], [.012, .014], [.002, .002]], (u, v) => blend(c, b, v * .6), () => [.12, 0, 0, 0], 8);
      S.net(16, 10, (u, v) => { const g = u * 2 * PI, h = v * PI * .62; return [.29 + .055 * sin(h) * cos(g), .125 + .06 * cos(h), s * (.15 + .032 * sin(h) * sin(g) * s)]; }, (u, v) => hash(Math.round(u * 16), Math.round(v * 10)) > .55 ? [.015, .018, .022] : [.05, .06, .07], () => [.25, 0, 0, 0], true);
      S.pipe([[.5, .05, s * .05], [.62, .07, s * .1], [.74, .06, s * .19], [.84, .03, s * .3]], [.011, .009, .006, .002], () => b, (u, v) => [.5, v * .35, s, 0], 6); }
    // eleven rings, each one lies over the next, and the tail shield
    for (let i = 0; i < 11; i++) { const x0 = .185 - i * .046, w = W(x0 - .02) * (1 + .04 * i / 11), tone = i % 2 ? 1 : .88; S.net(40, 5, (u, v) => { const t = u * 2 - 1, ax = abs(t) < .33, x = x0 - v * .062 - sm(.4, 1, abs(t)) * .045 * (1 + i * .06), lip = sin(min(1, v * 1.15) * PI * .9) * .016; return [x, shell(x, t * w * .98, w) * (1 - .03 * v) + lip - sm(.9, 1, abs(t)) * .05 + (ax ? .008 : 0) - (abs(abs(t) - .34) < .03 ? .012 : 0), t * w * (1 + .05 * sin(v * PI))]; }, (u, v) => { const t = abs(u * 2 - 1); return blend(blend(a, c, (t < .3 ? .45 : sm(.85, 1, t) * .8)), b, sm(.62, 1, v) * .75 + (abs(t - .34) < .04 ? .5 : 0)).map(q => q * tone); }, () => [x0 - .03, 0, 0, 0]); }
    S.net(34, 14, (u, v) => { const t = u * 2 - 1, x = -.32 - v * .2 * Math.sqrt(max(0, 1 - t * t * .97)), w = W(-.33); return [x, .03 + (.095 * (1 - t * t) ** .5 + .035 * Math.exp(-((t / .3) ** 4))) * (1 - v ** 2) ** .7 + .007 * sin(v * 30), t * w]; }, (u, v) => { const t = abs(u * 2 - 1); return blend(blend(a, c, sm(.85, 1, max(v, t)) * .8 + (t < .3 ? .3 : 0)), b, sin(v * 30) < -.4 ? .5 : 0); }, () => [-.34, 0, 0, 0]);
    for (let i = 0; i < 12; i++) for (const s of [1, -1]) leg(S, .3 - i * .05, .08, W(.3 - i * .05) * 1.12 + .02, .05, .0, s, .012, rgb(0x9a6c42)); return S;
  },
  arthropleura() {
    const S = new Shape(), a = rgb(0x6e3524), b = rgb(0x24110d), c = rgb(0xd58a3a), N = 28, X = i => .42 - i * .032, w = i => .098 * sm(-2.2, 3.5, i) * (1 - .55 * sm(21, 28.5, i));
    for (let i = 0; i < N; i++) { const x0 = X(i), W = w(i); S.net(34, 5, (u, v) => { const t = u * 2 - 1, q = abs(t), side = sm(.5, .62, q), x = x0 + .004 - v * .042 - sm(.62, 1, q) * .014, y = .036 + .052 * Math.sqrt(max(0, 1 - (t * .93) ** 2)) * (.6 + .4 * W / .098) + sin(min(1, v * 1.1) * PI * .9) * .0065 - side * .006 - sm(.86, 1, q) * .012; return [x, y + (abs(q - .55) < .03 ? -.005 : 0), t * W * (1 + .03 * sin(v * PI))]; }, (u, v) => { const q = abs(u * 2 - 1), dots = hash(i * 7 + Math.round(u * 34), Math.round(v * 5)) > .78 ? .35 : 0; return blend(blend(a, c, sm(.6, .75, q) * .75 + (q < .09 ? .5 : 0)), b, sm(.6, 1, v) * .85 + dots * (1 - sm(.55, .7, q)) + (abs(q - .55) < .05 ? .5 : 0)); }, () => [x0 - .016, 0, 0, 0]); for (const s of [1, -1]) for (const h of [0, .016]) leg(S, x0 - .008 - h, W * .5, W * 1.32 + .008, .032, .0, s, .0062, rgb(0xb8702f), -.008); }
    S.net(24, 10, (u, v) => { const t = u * 2 - 1, r = Math.sqrt(max(0, 1 - v * v)); return [.415 + v * .055, .024 + .05 * Math.sqrt(max(0, 1 - t * t)) * r, t * .066 * (.35 + .65 * r)]; }, (u, v) => blend(a, b, .25 + .3 * v), () => [.42, 0, 0, 0]);
    for (const s of [1, -1]) { S.net(10, 8, (u, v) => { const g = u * 2 * PI, h = v * PI; return [.448 + .009 * sin(h) * cos(g), .055 + .009 * cos(h), s * .04 + .009 * sin(h) * sin(g)]; }, () => [.01, .01, .012], () => [.44, 0, 0, 0], true); S.pipe([[.46, .045, s * .02], [.495, .062, s * .038], [.53, .058, s * .062], [.562, .035, s * .09]], [.0062, .0052, .004, .0012], (u, v) => blend(c, b, sin(v * 30) > 0 ? .6 : .1), (u, v) => [.46, v * .4, s, 0], 6); }
    S.pipe([[-.465, .05, 0], [-.49, .042, 0], [-.505, .03, 0]], [[.026, .04], [.02, .028], [.002, .002]], () => a, () => [-.47, 0, 0, 0], 10); return S;
  },
  horseshoe() {
    const S = new Shape(), a = rgb(0x7b6a3c), b = rgb(0x322818), c = rgb(0xb79d5c), out = g => { const q = abs(g); return .3 * (1 + .1 * sm(.8, 2, q)); };      // g: angle from the front
    // big shield like a horseshoe, with ridges and two kidney eyes
    S.net(56, 22, (u, v) => { const g = (u * 2 - 1) * 2.12, r = out(g) * v, x = .12 + cos(g) * r * 1.06, z = sin(g) * r, d = v, ridge = .016 * Math.exp(-((z / .018) ** 2)) * (1 - d ** 2) + .017 * Math.exp(-(((abs(z) - .13 - .1 * (x - .12)) / .02) ** 2)) * (1 - d ** 3); return [x, .012 + .165 * (1 - d ** 2.3) ** .62 + ridge, z]; }, (u, v) => { const n = hash(Math.round(u * 56), Math.round(v * 22)); return blend(blend(a, c, sm(.84, .97, v) * .55 + n * .16), b, sm(.965, 1, v) * .8 + (n > .93 ? .3 : 0) + (1 - v) * .12); }, () => [.14, 0, 0, 0]);
    for (const s of [1, -1]) S.net(14, 8, (u, v) => { const g = u * 2 * PI, h = v * PI * .6; return [.15 + .034 * sin(h) * cos(g), .142 + .028 * cos(h), s * .148 + .016 * sin(h) * sin(g)]; }, (u, v) => v < .75 ? [.015, .015, .012] : b, () => [.15, 0, 0, 0], true);
    // the back shield with movable thorns
    S.net(34, 14, (u, v) => { const t = u * 2 - 1, w = mix(.225, .07, v ** 1.25), x = .13 - v * .345 - .03 * (1 - t * t) * v * (1 - v); return [x, .02 + mix(.125, .06, v) * (1 - t * t) ** .6 + .014 * Math.exp(-((t / .08) ** 2)) + (abs(abs(t) - .42) < .06 && Math.round(v * 14) % 3 === 0 ? -.012 : 0), t * w]; }, (u, v) => { const t = abs(u * 2 - 1); return blend(blend(a, c, .15 + .3 * hash(Math.round(u * 34), Math.round(v * 14))), b, sm(.88, 1, t) * .6 + (t < .07 ? .25 : 0) + (abs(v - .3) < .05 ? .5 : 0)); }, () => [-.05, 0, 0, 0]);
    for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const v = .36 + i * .115, w = mix(.225, .07, v ** 1.25), x = .13 - v * .345; S.pipe([[x, .03, s * w * .97], [x - .03, .028, s * (w + .022)], [x - .065, .024, s * (w + .03)]], [.008, .006, .001], (u, k) => blend(c, b, k), () => [-.05, 0, 0, 0], 6); }
    S.pipe([[-.2, .05, 0], [-.3, .05, 0], [-.42, .048, 0], [-.55, .044, 0], [-.68, .038, 0]], [[.024, .02], [.02, .015], [.014, .011], [.009, .007], [.001, .001]], (u, v) => blend(a, b, .35 + .5 * v), (u, v) => [-.2, 0, 0, .02 + v], 9);
    for (let i = 0; i < 5; i++) for (const s of [1, -1]) leg(S, .27 - i * .058, .1, .245 - .012 * abs(i - 1), .05, .0, s, .011, rgb(0x6a5429)); return S;
  },
};
// size, speed, how many steps per unit of way, how quickly the legs follow each other, how high the legs go, how much it can bend
export const KINDS = { trilobite: { size: 1.75, speed: .42, legs: 9, wave: 34, lift: .035, bend: .5, flat: .32 }, arthropleura: { size: 5.2, speed: .8, legs: 13, wave: 42, lift: .016, bend: 3.2, flat: .16 }, horseshoe: { size: 2, speed: .3, legs: 8, wave: 22, lift: .02, bend: .15, flat: .3 } };
const MOVE = `attribute vec4 ex;uniform vec4 go;uniform vec4 pose;uniform vec4 kind;varying vec3 vO;
vec3 bent(vec3 p,inout vec3 n){vO=position;
if(ex.y>0.){float a=go.x*6.283+ex.x*kind.x+ex.z*1.57;p.x+=sin(a)*ex.y*kind.y*1.5*go.y;p.y+=max(0.,cos(a))*ex.y*kind.y*go.y;}
if(ex.w>0.){float q=pose.z*ex.w;vec2 d=p.xy-vec2(-.2,.05);float c=cos(q),s=sin(q);p.xy=vec2(-.2,.05)+vec2(d.x*c+d.y*s,-d.x*s+d.y*c);p.z+=pose.w*ex.w*ex.w*.2;}
if(pose.y!=0.){float x0=kind.z,x=kind.w>0.?p.x:max(0.,p.x-x0),k=pose.y,q=k*x,c=cos(q),s=sin(q);if(abs(q)>1e-4){float b=p.x-x;vec2 m=vec2(s/k,(1.-c)/k);p.xy=vec2(b+m.x-p.y*s,m.y+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}if(kind.w>0.)p.y+=pose.x;}
{float k=go.z+1e-4,q=k*p.x,c=cos(q),s=sin(q);vec2 m=vec2(s/k,(1.-c)/k);p.x=m.x+p.z*s*-1.;float z=p.z;p.z=m.y+z*c;n.xz=vec2(n.x*c-n.z*s,n.x*s+n.z*c);}
p.y+=sin(go.x*6.283*.5+ex.x*kind.x*.35)*.006*go.y;return p;}
`;
const made = {};
export function makeCritter(kind) {
  const K = KINDS[kind], geo = made[kind] ??= MODEL[kind]().geo(), u = { go: { value: new THREE.Vector4() }, pose: { value: new THREE.Vector4() }, kind: { value: new THREE.Vector4(K.wave, K.lift, .12, kind === 'trilobite' ? 1 : 0) } };
  const patch = lit => s => { Object.assign(s.uniforms, u, { tN: { value: skinMap() } }); s.vertexShader = MOVE + s.vertexShader.replace('#include <begin_vertex>', lit ? 'vec3 transformed=bentP;' : 'vec3 nn=vec3(0.,1.,0.);vec3 transformed=bent(position,nn);'); if (lit) { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal;vec3 bentP=bent(position,objectNormal);'); s.fragmentShader = 'uniform sampler2D tN;varying vec3 vO;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{float a=texture2D(tN,vO.xz*2.3).g,b=texture2D(tN,vO.xz*7.+vO.y*3.).g;diffuseColor.rgb*=.5+.6*a+.4*b;}').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=.7+.6*texture2D(tN,vO.xz*5.).g;'); } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, side: THREE.DoubleSide }); mat.onBeforeCompile = patch(true); mat.customProgramCacheKey = () => 'critter'; const deep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); deep.onBeforeCompile = patch(false); deep.customProgramCacheKey = () => 'critter-shadow';
  const g = new THREE.Mesh(geo, mat); g.customDepthMaterial = deep; g.castShadow = g.receiveShadow = true; g.scale.setScalar(K.size); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .1, 0), .9); g.userData = { kind, K, u, critter: true, len: K.size, v: 0, bend: 0, ph: Math.random(), act: 0, tail: 0 }; return g;
}
/** Lets some of them crawl about. busy() -> places [x, z, room] that they walk around; ok(x, z) -> may one be there? */
export function crawl(root, { start, busy, ok }) {
  const list = start.map(([kind, x, z, a]) => { const g = makeCritter(kind); g.position.set(x, ground(x, z), z); Object.assign(g.userData, { a, way: a, rest: Math.random() * 2, walk: 3 + Math.random() * 5 }); root.add(g); return g; }), V = new THREE.Vector3(), N = new THREE.Vector3(), X = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  const T = {
    list,
    /** What it does when a finger touches it: the trilobite rolls up, Arthropleura lifts its front, the horseshoe crab swings its tail. */
    poke(g) { const u = g.userData; if (u.act <= 0) u.act = 2.6; u.rest = 2.6; },
    update(dt, t) {
      const others = busy(); for (const g of list) {
        const u = g.userData, K = u.K, p = g.position; let want = 0; if (u.act > 0) u.act -= dt; else if (u.rest > 0) u.rest -= dt; else { want = K.speed; if ((u.walk -= dt) < 0) { u.walk = 5 + Math.random() * 9; u.rest = Math.random() < .5 ? .8 + Math.random() * 2.2 : 0; u.way = u.a + (Math.random() - .5) * 2.2; } }
        // look ahead: turn away from water, big feet and the others
        let away = 0, near = 9; if (want) { const far = K.size * .8 + .9, look = q => { const x = p.x + cos(q) * far, z = p.z - sin(q) * far; let bad = ok(x, z) ? 0 : 4; for (const [ox, oz, r] of others) { const d = hypot(ox - x, oz - z); if (d < r) bad = max(bad, 1 + (r - d)); } for (const o of list) if (o !== g) { const d = hypot(o.position.x - x, o.position.z - z), r = (o.userData.len + K.size) * .5; if (d < r) bad = max(bad, .8); } return bad; }; near = look(u.a); if (near > 0) { const l = look(u.a + .8), r = look(u.a - .8); away = l < r ? 1 : l > r ? -1 : u.turn ?? 1; u.turn = away; u.way = u.a + away * 1.1; want *= near > 3 ? .5 : .8; } }
        u.v += (want - u.v) * min(1, dt * 2.5); const off = wrap(u.way - u.a), turn = max(-1, min(1, off * 1.4)) * u.v / K.size * (K.size > 3 ? 3.4 : 2.2); u.a += turn * dt; u.bend += ((u.v > .02 ? turn * K.size / max(.2, u.v) : 0) * -min(1, K.bend / 2.6) - u.bend) * min(1, dt * 1.6);
        p.x += cos(u.a) * u.v * dt; p.z -= sin(u.a) * u.v * dt; p.y = ground(p.x, p.z) - .01; u.ph = (u.ph + dt * u.v / K.size * K.legs) % 64;
        const e = K.size * .3; N.set(ground(p.x - e, p.z) - ground(p.x + e, p.z), 2 * e, ground(p.x, p.z - e) - ground(p.x, p.z + e)).normalize(); X.set(cos(u.a), 0, -sin(u.a)); X.addScaledVector(N, -X.dot(N)).normalize(); M.makeBasis(X, N, V.crossVectors(X, N)); g.quaternion.copy(Q.setFromRotationMatrix(M));
        const k = u.act > 0 ? sm(0, .5, 2.6 - u.act) * sm(0, .6, u.act) : 0; u.u.go.value.set(u.ph, min(1, u.v / K.speed * 1.6), u.bend + (u.kind === 'arthropleura' ? sin(u.ph * .55) * .35 * min(1, u.v * 2) : 0), 0);
        u.u.pose.value.set(u.kind === 'trilobite' ? k * .3 : 0, u.kind === 'trilobite' ? -k * 5.4 : u.kind === 'arthropleura' ? k * 2.9 : 0, u.kind === 'horseshoe' ? sin(u.act * 9) * .5 * k + sin(t * .7) * .05 : 0, u.kind === 'horseshoe' ? sin(u.act * 7) * .8 * k + sin(t * .9 + u.len) * .25 : 0);
      }
    },
  };
  return T;
}
