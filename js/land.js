// Dinosaur Valley: the ground, the river, the volcano, the plants and the sky. It is made once and every game happens somewhere inside it.
import * as THREE from './vendor/three.js';
import { skinMap } from './dino.js';
import { makeVolcano } from './volcano.js';
import { makeFlock } from './flyers.js';
const { sin, cos, PI, min, max, abs, hypot, exp, sqrt } = Math, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, between = (a, b) => a + (b - a) * rnd();
// the river makes a bow into the valley at z = -15: there the dinosaurs come to drink
/** Places for the games: middle of the place, on the ground. */
export const SPOT = { meadow: [0, 0], dig: [-39, 4], river: [29.5, 6], park: [-9, 41] };
export const WATER = -.42;

/* ---------- shape of the ground ---------- */
const G = 64, grid = Float32Array.from({ length: G * G }, rnd), val = (i, j) => grid[((i % G + G) % G) * G + (j % G + G) % G];
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return mix(mix(val(i, j), val(i + 1, j), u), mix(val(i, j + 1), val(i + 1, j + 1), u), v); }
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 5) * .17;
export const riverX = z => 28 + 6 * sin(z * .035 + .1) + (z < -40 ? (z + 40) * .12 : 0) - 5.5 * exp(-(((z + 15) / 8) ** 2)), riverW = z => 4.4 + 3.4 * exp(-(((z - 6) / 12) ** 2)), offRiver = (x, z) => abs(x - riverX(z)) - riverW(z);
const VOL = [-30, -205];
export function ground(x, z) {
  const r = hypot(x, z), wild = sm(27, 62, r), dig = 1 - sm(10, 19, hypot(x - SPOT.dig[0], z - SPOT.dig[1])), park = 1 - sm(11, 20, hypot(x - SPOT.park[0], z - SPOT.park[1])), d = offRiver(x, z);
  let h = (fbm(x * .035 + 3, z * .035) - .42) * 7 * wild * (1 - max(dig, park)) + (fbm(x * .12, z * .12) - .5) * .5 * (1 - max(dig, park) * .8);
  h += sm(74, 150, r) * 17 * (.35 + 1.1 * fbm(x * .018, z * .018 + 7)) * (.4 + .6 * sm(-.2, .6, -z / (r + .01))) * (1 - .72 * exp(-(((x - VOL[0] * .8) / 52) ** 2)) * sm(-55, -110, z));      // hills around the valley, lower behind the camera and in front of the volcano
  h *= sm(0, 26, d); if (d < 3) h = mix(h, -2, 1 - sm(-3.2, 2.2, d)); return h;
}

/* ---------- pictures for the plants ---------- */
function paint(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const shade = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
let frondMap; export const frondT = () => { if (!frondMap) { frondMap = drawFrond(); frondMap.userData.keep = true; } return frondMap; };
const drawFrond = () => paint(192, 512, (x, w, h) => {      // stem at the bottom, tip at the top
  x.lineCap = 'round'; for (let i = 0; i < 34; i++) { const t = i / 33, y = h - 10 - t * (h - 30), l = w * .5 * sin(PI * min(1, .14 + t * .9)) ** .55 * (.94 + .1 * rnd()); for (const s of [1, -1]) { x.fillStyle = shade(96 + rnd() * 16, 46, 27 + 13 * rnd() + t * 7); x.beginPath(); x.moveTo(w / 2, y + 6); x.quadraticCurveTo(w / 2 + s * l * .5, y - 17, w / 2 + s * l, y - 22 - 14 * t); x.quadraticCurveTo(w / 2 + s * l * .5, y + 13, w / 2, y - 3); x.fill(); } }
  x.strokeStyle = shade(78, 40, 34); x.lineWidth = 7; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 26); x.stroke();
});
const needleT = () => paint(256, 256, (x, w, h) => {
  x.lineCap = 'round'; const twig = (ax, ay, a, l, d) => { const bx = ax + cos(a) * l, by = ay + sin(a) * l; for (let i = 0; i < l / 2.3; i++) { const t = i / (l / 2.3), px = mix(ax, bx, t), py = mix(ay, by, t), n = (d ? 15 : 19) * (1 - t * .45); for (const s of [1, -1]) { x.strokeStyle = shade(108 + rnd() * 26, 34, 17 + rnd() * 17); x.lineWidth = 3.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + cos(a + s * .95) * n, py + sin(a + s * .95) * n); x.stroke(); } } x.strokeStyle = shade(28, 30, 22); x.lineWidth = d ? 3 : 5; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); };
  for (let i = 0; i < 6; i++) { const t = .12 + i * .14; for (const s of [1, -1]) twig(w / 2, h - h * t, -PI / 2 + s * .95, w * .47 * (1.05 - t), 1); } twig(w / 2, h - 2, -PI / 2, h * .9, 0);
});
const bladeT = () => paint(256, 128, (x, w, h) => { for (let i = 0; i < 46; i++) { const a = 14 + rnd() * (w - 28), l = h * (.45 + .5 * rnd()), b = (rnd() - .5) * 46; x.fillStyle = shade(74 + rnd() * 24, 50, 34 + rnd() * 18); x.beginPath(); x.moveTo(a - 4, h); x.quadraticCurveTo(a + b * .3 - 3, h - l * .55, a + b, h - l); x.quadraticCurveTo(a + b * .3 + 4, h - l * .5, a + 4, h); x.fill(); } });

/* ---------- plants ---------- */
const wind = { value: 0 }, dark = { value: 0 };
/** Collects cards and tubes into one geometry. c = brightness, sway = how much the wind moves the point. */
export class Plant {
  p = []; n = []; u = []; c = []; w = []; i = [];
  v(p, n, u, c = 1, w = 0) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.c.push(c, c, c); this.w.push(w); return this.p.length / 3 - 1; }
  /** A leaf that hangs down along its length. dir: angle around the stem, up: first slope, drop: how much it bends. */
  leaf(x, y, z, a, len, wide, up, drop, seg = 5, c = 1, w = 1, twist = 0) {
    let px = 0, py = 0, e = up; const st = len / seg; for (let i = 0; i <= seg; i++) { const t = i / seg, sx = -sin(a), sz = cos(a), cx = x + cos(a) * px, cz = z + sin(a) * px, up2 = [cos(a) * -sin(e) * .5, .9, sin(a) * -sin(e) * .5]; for (const s of [-1, 1]) this.v([cx + sx * s * wide / 2, y + py + s * twist * wide, cz + sz * s * wide / 2], [up2[0] + sx * s * .35, up2[1], up2[2] + sz * s * .35], [s / 2 + .5, t], c * (.62 + .5 * t), w * t * t); if (i) { const k = this.p.length / 3 - 4; this.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } px += cos(e) * st; py += sin(e) * st; e -= drop / seg; }
  }
  tube(pts, rs, nr = 8, c = () => 1) { const v0 = this.p.length / 3; pts.forEach((p, i) => { for (let k = 0; k <= nr; k++) { const a = k / nr * 2 * PI; this.v([p[0] + cos(a) * rs[i], p[1], p[2] + sin(a) * rs[i]], [cos(a), .1, sin(a)], [k / nr * 2, p[1] * .4], c(i / (pts.length - 1), k)); } }); for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < nr; k++) { const a = v0 + i * (nr + 1) + k, b = a + nr + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); } }
  geo() { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3], ['sway', this.w, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); return g; }
}
export function leafMat(map, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: .85, side: THREE.DoubleSide, alphaTest: map ? .42 : 0, ...o });
  m.onBeforeCompile = s => { s.uniforms.wind = wind; s.vertexShader = 'uniform float wind;attribute float sway;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    vec3 at=vec3(instanceMatrix[3]);float g=sin(wind*1.3+at.x*.21+at.z*.17)*.6+sin(wind*2.9+at.x*.9+position.x)*.4;transformed.x+=g*sway*.11;transformed.z+=g*sway*.06;
    #endif`); if (map) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };      // both sides of a leaf get the same light
  return m;
}
const all = new THREE.Group(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
function plantAll(list, parts, { shadow = true, tint = .16 } = {}) {
  for (const [geo, mat, cast = shadow] of parts) { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, z, s, a, y = 0, q = rnd()], i) => { M4.compose(new THREE.Vector3(x, ground(x, z) + y, z), Q.setFromAxisAngle(UP, a), new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M4); m.setColorAt(i, col.setRGB(1 + (q - .5) * tint * 1.5, 1 + (q - .5) * tint, 1 - (q - .5) * tint)); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; all.add(m); }
}
/** Random places that keep away from the river, the games and the view. */
function places(n, r0, r1, { s = [.8, 1.25], gap = 0, room = 1, front = true, river = 3, tall = true, near = null } = {}) {
  const out = []; for (let t = 0; t < n * 40 && out.length < n; t++) {
    const a = rnd() * 2 * PI, r = sqrt(mix(r0 * r0, r1 * r1, rnd())), x = near ? near(r)[0] : cos(a) * r, z = near ? near(r)[1] : sin(a) * r, d = offRiver(x, z); if (d < river) continue;
    if (hypot(x - SPOT.dig[0], z - SPOT.dig[1]) < 10 + room || hypot(x - SPOT.park[0], z - SPOT.park[1]) < 10.5 + room || abs(ground(x, z)) > 16) continue;
    if (tall) { if (z > 14 && abs(x) < 74) continue; if (abs(x - SPOT.dig[0]) < 13 && z > -4 || abs(x - SPOT.river[0]) < 21 && z > -5) continue; if (abs(x - riverX(z)) < 8 && z > -60) continue; }
    if (gap && out.some(o => hypot(o[0] - x, o[1] - z) < gap)) continue; out.push([x, z, between(...s), rnd() * 6.28]);
  } return out;
}
function plants() {
  const fr = frondT(), nd = needleT(), leaf = leafMat(fr), needle = leafMat(nd), bark = leafMat(null, { color: 0x7a5b41, roughness: 1, side: THREE.FrontSide }), fernBark = leafMat(null, { color: 0x5c4632, roughness: 1, side: THREE.FrontSide }), blade = leafMat(bladeT());
  // tall conifers
  for (const [n, h, r0, r1, first] of [[46, 13, 33, 92, .32], [38, 17, 44, 120, .5]]) {
    const T = new Plant(), L = new Plant(); T.tube([[0, -1, 0], [0, 0, 0], [.1, h * .4, .05], [0, h * .8, 0], [0, h, 0]], [.62, .42, .3, .15, .03], 8, (t, k) => .8 + .25 * (k % 2)); const rows = 9; for (let i = 0; i < rows; i++) { const t = i / (rows - 1), y = mix(h * first, h * .97, t), l = mix(4.3, .9, t ** 1.2), m = i % 2 ? 6 : 7; for (let k = 0; k < m; k++) L.leaf(0, y + rnd() * .3, 0, k / m * 2 * PI + i * .7, l * (.85 + .3 * rnd()), l * .82, mix(.18, .75, t), mix(.75, .3, t), 3, .75 + .45 * t, .8, .07); }
    plantAll(places(n, r0, r1, { gap: 5.2, room: 5 }), [[T.geo(), bark], [L.geo(), needle]]);
  }
  // tree ferns
  { const T = new Plant(), L = new Plant(), h = 5.2; T.tube([[0, -.6, 0], [0, 0, 0], [.18, h * .5, .05], [.42, h, .1]], [.42, .32, .22, .26], 9, (t, k) => .75 + .4 * ((k + Math.round(t * 9)) % 2)); for (let i = 0; i < 15; i++) L.leaf(.42, h - .05, .1, i / 15 * 2 * PI * 3.02, 4.3 * (.85 + .25 * rnd()), 1.7, i % 3 ? .5 : .95, i % 3 ? 1.7 : 1.5, 6, .85 + .3 * rnd(), 1); plantAll(places(34, 30, 72, { gap: 4.5, room: 3 }), [[T.geo(), fernBark], [L.geo(), leaf]]); }
  // cycads
  { const T = new Plant(), L = new Plant(); T.tube([[0, -.3, 0], [0, .1, 0], [0, .7, 0], [0, 1.05, 0]], [.34, .38, .33, .16], 9, (t, k) => .7 + .45 * (k % 2)); for (let i = 0; i < 17; i++) L.leaf(0, .95, 0, i * 2.4, 2.4 * (.8 + .35 * rnd()), .85, .35 + .6 * (i % 3) / 2, 1.15, 5, .9 + .3 * rnd(), .7); plantAll(places(38, 27, 66, { gap: 3, room: 1.5, s: [.8, 1.5] }), [[T.geo(), fernBark], [L.geo(), leaf]]); }
  // ferns on the ground, also near the games
  { const L = new Plant(); for (let i = 0; i < 11; i++) L.leaf(0, -.05, 0, i / 11 * 2 * PI * 3.1, 1.15 * (.7 + .5 * rnd()), .56, .95 + .35 * (i % 2), 1.35, 5, .85 + .4 * rnd(), .8); plantAll(places(190, 19, 78, { gap: 1.4, room: 0, tall: false, s: [.6, 1.7], river: 1 }), [[L.geo(), leaf]]); }
  // reeds at the water
  { const T = new Plant(); for (let i = 0; i < 9; i++) { const a = rnd() * 6.3, r = rnd() * .35, x = cos(a) * r, z = sin(a) * r, h = 1 + rnd() * .9; T.tube([[x, -.8, z], [x * 1.1, h * .5, z * 1.1], [x * 1.3, h, z * 1.3]], [.028, .024, .008], 4, t => .8 + .5 * t); } const l = []; while (l.length < 90) { const z = between(-70, 52), s = rnd() < .5 ? 1 : -1; if (abs(z - 6) < 9) continue; const x = riverX(z) + s * (riverW(z) + between(-.4, .8)); l.push([x, z, between(.8, 1.3), rnd() * 6]); } plantAll(l, [[T.geo(), leafMat(null, { color: 0x7f9a45, side: THREE.FrontSide })]], { shadow: false }); }
  // stones
  for (let k = 0; k < 3; k++) { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = .78 + .5 * fbm(x * 1.3 + k * 7 + 20, z * 1.3 + y * 1.7 + 20); p.setXYZ(i, x * f * 1.25, y * f * .72, z * f); c.push(1, 1, 1); } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('sway', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
    const l = places(20, 24, 84, { tall: false, s: [.3, 1.3], river: -.3, room: 0 }); plantAll(l.map(o => [...o, -.1]), [[g, rockMat()]], { tint: .1 }); }
  // grass
  { const L = new Plant(); for (let i = 0; i < 3; i++) { const a = i / 3 * PI, c = cos(a) * .55, s = sin(a) * .55; [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([u, v]) => L.v([c * u, v * .46 - .04, s * u], [0, 1, 0], [u / 2 + .5, v], .8 + .5 * v, v * .7)); const k = L.p.length / 3 - 4; L.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const l = []; for (let t = 0; l.length < 5200 && t < 40000; t++) { const a = rnd() * 6.283, r = 80 * rnd() ** .72, x = cos(a) * r, z = sin(a) * r; if (offRiver(x, z) < 2.6 || hypot(x - SPOT.dig[0], z - SPOT.dig[1]) < 9.5 + rnd() * 3 || fbm(x * .1 + 40, z * .1) < .34 + .1 * rnd()) continue; l.push([x, z, between(.6, 1.35), rnd() * 6.28]); } plantAll(l, [[L.geo(), blade]], { shadow: false, tint: .3 }); }
}
export const rockMat = () => { const m = new THREE.MeshStandardMaterial({ color: 0x9a9184, roughness: 1 }); bumpy(m, .35, .55); return m; };
/** Adds spots and grain that do not repeat with the shape: the picture sticks to the place, not to the model. */
export function bumpy(m, size, k, flat = false) {
  m.onBeforeCompile = s => { s.uniforms.tN = { value: skinMap() }; s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvP=(modelMatrix*q).xyz;}');
    s.fragmentShader = 'uniform sampler2D tN;varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n{float a=texture2D(tN,vP.xz*${size.toFixed(3)}+${flat ? '.1' : 'vP.y*.3'}).g,b=texture2D(tN,${flat ? 'vP.zx' : 'vec2(vP.x+vP.z,vP.y)'}*${(size * 3.1).toFixed(3)}).g;diffuseColor.rgb*=${(1 - k / 2).toFixed(3)}+${k.toFixed(3)}*(a*.6+b*.4)*1.15;}`); };
  m.customProgramCacheKey = () => 'bumpy' + size + k + flat; return m;
}

/* ---------- ground, water, sky ---------- */
function soil() {
  const N = 230, R = 330, u = i => { const t = i / N * 2 - 1; return Math.sign(t) * (abs(t) * .34 + abs(t) ** 2.6 * .66) * R; }, P = [], C = [], I = [], a = new THREE.Color(), b = new THREE.Color(), c3 = (h, o) => o.set(h);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = u(i), z = u(j) - 20, h = ground(x, z), e = .8, sl = hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e), d = offRiver(x, z), n = fbm(x * .09, z * .09); P.push(x, h, z);
    c3(0x86a03f, a).lerp(c3(0x5f8a3a, b), sm(.3, .65, n)); a.lerp(c3(0xb3a457, b), sm(.55, .8, fbm(x * .05 + 9, z * .05)) * .75); a.lerp(c3(0xcdb27a, b), max(1 - sm(1.2, 3.4, d + n * 2), 1 - sm(8.5, 11.5, hypot(x - SPOT.dig[0], z - SPOT.dig[1]) + n * 2.4))); a.lerp(c3(0x9c7b52, b), .55 * sm(.62, .72, fbm(x * .13 + 60, z * .13)));
    a.lerp(c3(0x6d7a4a, b), sm(60, 150, hypot(x, z)) * .5); a.lerp(c3(0x8a7a66, b), sm(.55, 1, sl) * .8); if (d < 0) a.lerp(c3(0x8b8a63, b), sm(0, -3, d)); C.push(a.r, a.g, a.b);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; I.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, bumpy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), .11, .5, true)); m.receiveShadow = true; m.frustumCulled = false; all.add(m);
}
const skyU = { night: dark, time: wind, tN: { value: null } }, fogC = { value: new THREE.Color() };
const HORIZON = [new THREE.Color(0xb9d9df), new THREE.Color(0x1d2b50)], SKY = `uniform float night,time;uniform sampler2D tN;vec3 skyAt(vec3 d,vec3 sun){float h=max(d.y,0.);vec3 day=mix(vec3(.62,.80,.86),vec3(.10,.36,.72),smoothstep(0.,.42,h));day+=vec3(1.,.72,.4)*pow(max(dot(d,sun),0.),6.)*.28;vec3 dk=mix(vec3(.045,.075,.17),vec3(.008,.016,.06),smoothstep(0.,.5,h));return mix(day,dk,night);}`;
function water() {
  const P = [], D = [], I = [], n = 26, m = 230; for (let j = 0; j <= m; j++) { const z = mix(-250, 96, (j / m) ** .8), c = riverX(z), w = riverW(z) + 2.2; for (let i = 0; i <= n; i++) { const x = c + (i / n * 2 - 1) * w; P.push(x, WATER, z); D.push(WATER - ground(x, z)); } } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('deep', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I);
  const w = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...skyU, sun: { value: SUN }, fog: fogC }, vertexShader: 'attribute float deep;varying float d;varying vec3 p;void main(){d=deep;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY + `uniform vec3 sun,fog;varying float d;varying vec3 p;
    void main(){vec2 q=p.xz*.09,f=vec2(0.,time*.035);float a=texture2D(tN,q-f).g,b=texture2D(tN,q*2.3-f*2.1+.3).g,c=texture2D(tN,q*5.-f*4.+.7).g;vec3 V=normalize(cameraPosition-p);float far=smoothstep(90.,15.,distance(cameraPosition,p));vec3 n=normalize(vec3((a-.5)*.5+(b-.5)*.35+(c-.5)*.25*far,1.7,(b-.5)*.5+(a-.5)*.3+(c-.5)*.22*far));
    float fr=.05+.95*pow(1.-max(dot(n,V),0.),4.);vec3 body=mix(vec3(.30,.50,.40),vec3(.04,.23,.27),smoothstep(0.,1.3,d))*mix(1.,.16,night);vec3 col=mix(body,skyAt(reflect(-V,n),sun),fr*.85);col+=mix(vec3(1.,.93,.75)*1.6,vec3(.5,.6,.9)*.5,night)*pow(max(dot(reflect(-V,n),sun),0.),140.);
    float foam=smoothstep(.17,.03,d+(b-.5)*.22)*smoothstep(.35,.6,c+.12);col=mix(col,vec3(.95)*mix(1.,.2,night),foam*.7);float dist=distance(cameraPosition,p);col=mix(col,fog,1.-exp(-pow(dist*.0042,2.)));
    gl_FragColor=vec4(col,smoothstep(-.02,.14,d)*(.72+.26*smoothstep(0.,.8,d)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); w.renderOrder = 1; w.frustumCulled = false; all.add(w);
}
const SUN = new THREE.Vector3(-.42, .62, .62).normalize(), MOON = new THREE.Vector3(.30, .235, -.92).normalize(), GLOW = new THREE.Vector3(.5, .72, .3).normalize(); let dome, lamp, sky, volcano, flock, flies;
const dotT = () => paint(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
function air() {
  dome = new THREE.Mesh(new THREE.SphereGeometry(620, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...skyU, sun: { value: SUN }, moon: { value: MOON } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY + `uniform vec3 sun,moon;varying vec3 d;
    void main(){vec3 v=normalize(d),c=skyAt(v,sun);vec2 q=v.xz/(v.y+.18);float a=texture2D(tN,q*.05+time*.0006).g,b=texture2D(tN,q*.13-time*.0009).g,e=texture2D(tN,q*.37).g,cl=smoothstep(.56,.80,a*.6+b*.34+e*.16)*smoothstep(.03,.2,v.y);c=mix(c,mix(vec3(1.,.985,.95)*(1.05-.2*b),vec3(.05,.07,.14),night),cl*.85);
    if(night>0.){vec2 g=floor(v.xz/(abs(v.y)+.35)*90.);float s=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);vec2 l=fract(v.xz/(abs(v.y)+.35)*90.)-.5;c+=night*(1.-cl)*step(.985,s)*smoothstep(.32,.05,length(l))*(.55+.45*sin(time*2.+s*900.))*smoothstep(.05,.2,v.y);float m=dot(v,moon);c+=night*(vec3(1.,.95,.8)*smoothstep(.99885,.99905,m)*(.8+.2*texture2D(tN,v.xy*3.).g)+vec3(.35,.42,.6)*pow(max(m,0.),180.)*.5);}
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); dome.renderOrder = -5; dome.frustumCulled = false; all.add(dome);
  sky = new THREE.HemisphereLight(0xd6ebff, 0x8b7a4c, 1.35); lamp = new THREE.DirectionalLight(0xfff0d2, 3.3); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.normalBias = .05; lamp.shadow.bias = -.0006; all.add(sky, lamp, lamp.target);
  volcano = makeVolcano({ at: VOL, top: 32, ground, noise, map: skinMap(), time: wind, dark, haze: fogC }); all.add(volcano.group);
  flock = makeFlock(); all.add(flock.group);
  const f = new Float32Array(130 * 3); for (let i = 0; i < 130; i++) { const a = rnd() * 6.28, r = 4 + 30 * rnd(), X = cos(a) * r, Z = sin(a) * r; f.set([X, ground(X, Z) + .4 + rnd() * 2.6, Z], i * 3); } const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(f, 3)); flies = new THREE.Points(fg, new THREE.PointsMaterial({ map: dotT(), color: 0xd8ff7a, size: .5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); all.add(flies);
}
export const land = {
  group: all, ready: false,
  build(scene) { skyU.tN.value = skinMap(); scene.add(all); scene.fog = new THREE.FogExp2(0xffffff, .0042); this.scene = scene; soil(); water(); plants(); air(); this.ready = true; this.night(0); this.focus(0, 0, 26); },
  /** The sun shines on this place; span = half the width that gets sharp shadows. */
  focus(x, z, span = 14) { if (!this.ready) return; const y = ground(x, z); lamp.target.position.set(x, y, z); lamp.position.copy(this.dark > .5 ? GLOW : SUN).multiplyScalar(90).add(lamp.target.position); const c = lamp.shadow.camera; Object.assign(c, { left: -span, right: span, top: span, bottom: -span, near: 30, far: 160 }); c.updateProjectionMatrix(); },
  dark: 0,
  /** The volcano throws out fire for a while. Answers false when it is doing so already. */
  erupt: secs => land.ready && volcano.erupt(secs),
  /** The flying reptiles. near(true): they come down into the valley, so that one can see them well. */
  get flock() { return flock; },
  /** 0 = day, 1 = night. */
  night(k) { this.dark = k; dark.value = k; lamp.color.setRGB(mix(1, .55, k), mix(.92, .68, k), mix(.78, 1, k)); lamp.intensity = mix(3.3, 1.15, k); sky.intensity = mix(1.35, .55, k); sky.color.set(0xd6ebff).lerp(col.set(0x6f86c8), k); sky.groundColor.set(0x8b7a4c).lerp(col.set(0x2c3554), k); this.scene.fog.color.copy(HORIZON[0]).lerp(HORIZON[1], k); fogC.value.copy(this.scene.fog.color); this.scene.background.copy(this.scene.fog.color); flies.material.opacity = k * .9; },
  /** Back to the day, for every new scene. */
  rest() { if (!this.ready) return; flock.near(false); if (this.dark) this.night(0); },
  tick(dt, t, cam) {
    if (!this.ready) return; wind.value = t; dome.position.copy(cam.position); volcano.tick(dt, t);
    flock.tick(dt, t, this.dark);
  },
};
