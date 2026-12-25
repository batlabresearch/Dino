// The living dinosaurs: loads the bodies made by tools/dino_build.mjs, paints their skin, and moves their bones.
import * as THREE from './vendor/three.js';
import { LOOKS } from './looks.js';
import { BY } from './data.js';
const BONES = ['root', 'chest', 'neck1', 'neck2', 'neck3', 'head', 'jaw', 'lidL', 'lidR', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'thighL', 'shinL', 'footL', 'toesL', 'thighR', 'shinR', 'footR', 'toesR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'];
const PARENT = [-1, 0, 1, 2, 3, 4, 5, 5, 5, 0, 9, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20, 1, 22, 23, 1, 25, 26];
const { sin, cos, PI, min, max, abs } = Math, mix = (a, b, t) => a + (b - a) * t, sm = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
export const BODY = {};                 // id -> { live, fossil, joints, lo, hi, belly }
export async function loadDinos(onStep) {
  let idx, all;
  for (let k = 0; k < 3 && !all; k++) try {      // a weak connection may break off: ask again
    const [i, r] = await Promise.all(['dinos.json', 'dinos.bin'].map(u => fetch('dino/' + u, k ? { cache: 'reload' } : {}))); if (!i.ok || !r.ok) continue; idx = await i.json(); const parts = []; let n = 0;
    for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onStep?.(min(1, n / idx.size)); }
    if (n === idx.size) all = await new Blob(parts).arrayBuffer();
  } catch { /* try again */ }
  if (!all) throw Error('offline'); skinMap();
  for (const id in idx.list) {
    const d = idx.list[id], geo = m => {
      const o = m.o.map(v => v + d.at), g = new THREE.BufferGeometry(), q = new Int16Array(all, o[0], m.n * 3), p = new Float32Array(m.n * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 8000;
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(all, o[1], m.n * 3).slice(), 3, true)); g.setAttribute('aux', new THREE.BufferAttribute(new Uint8Array(all, o[2], m.n * 4), 4, true));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(all, o[3], m.n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(all, o[4], m.n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(all, o[5], m.i), 1)); g.userData.full = m.i;
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3((d.lo[0] + d.hi[0]) / 2, d.hi[1] / 2, 0), 3.6); g.userData.keep = true; return g;
    };
    BODY[id] = { ...d, live: geo(d.live), fossil: geo(d.fossil) };
  }
}
/* ---------- skin ---------- */
let skinT;
/** One picture that repeats: red = scales, green = soft noise, blue = round spots. */
export function skinMap() {
  if (skinT) return skinT; const N = 256, D = new Uint8Array(N * N * 4), rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(7);
  const cells = (n, jit) => { const g = Math.round(Math.sqrt(n)), P = []; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) P.push([(i + .5 + (rnd() - .5) * jit + (j % 2) * .5) / g, (j + .5 + (rnd() - .5) * jit) / g, rnd()]); return (x, y) => { let a = 9, b = 9, id = 0; const ci = Math.floor(x * g), cj = Math.floor(y * g); for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) { const q = P[((i % g + g) % g) * g + (j % g + g) % g], wx = Math.floor(i / g), wy = Math.floor(j / g), d = Math.hypot(q[0] + wx - x, q[1] + wy - y) * g; if (d < a) { b = a; a = d; id = q[2]; } else if (d < b) b = d; } return [a, b, id]; }; };
  const scale = cells(324, .75), spot = cells(25, .8), gr = Array.from({ length: 4 }, (_, o) => { const g = 4 << o, v = Array.from({ length: g * g }, rnd); return (x, y) => { x *= g; y *= g; const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), w = sm(y - j), q = (a, b) => v[((a % g + g) % g) * g + (b % g + g) % g]; return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), w); }; });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, [a, b, id] = scale(x, y), [c, , s] = spot(x, y), k = (j * N + i) * 4; D[k] = 255 * sm((b - a) * 1.5) * (.72 + .28 * id); D[k + 1] = 255 * (gr[0](x, y) * .5 + gr[1](x, y) * .27 + gr[2](x, y) * .15 + gr[3](x, y) * .08); D[k + 2] = 255 * sm(1.05 - c * (1.5 + s * .9)); D[k + 3] = 255; }
  skinT = new THREE.DataTexture(D, N, N); skinT.wrapS = skinT.wrapT = THREE.RepeatWrapping; skinT.magFilter = THREE.LinearFilter; skinT.minFilter = THREE.LinearMipmapLinearFilter; skinT.generateMipmaps = true; skinT.anisotropy = 4; skinT.needsUpdate = true; return skinT;
}
let scaleT;
/** The skin seen from very near: small knobs of many sizes, side by side. Red, green = slope, blue = height, alpha = a number for every knob. */
function scaleMap() {
  if (scaleT) return scaleT; const N = 512, G = 26, rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(11), P = [], B = Array.from({ length: G * G }, () => []), wrap = d => d - Math.round(d), bin = (x, y) => B[(Math.floor(y * G) % G + G) % G * G + (Math.floor(x * G) % G + G) % G];
  for (const [r, tries] of [[.042, 90], [.031, 420], [.022, 2600], [.0155, 9000]]) for (let t = 0; t < tries; t++) { const x = rnd(), y = rnd(); let ok = true; for (let i = -2; i <= 2 && ok; i++) for (let j = -2; j <= 2 && ok; j++) for (const q of bin(x + i / G, y + j / G)) if (Math.hypot(wrap(q[0] - x), wrap(q[1] - y)) < (q[2] + r) * .93) { ok = false; break; } if (ok) { const q = [x, y, r, rnd()]; P.push(q); bin(x, y).push(q); } }
  const Hh = new Float32Array(N * N), D = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N, v = (y + .5) / N; let a = 9, b = 9, id = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const q of bin(u + i / G, v + j / G)) { const d = Math.hypot(wrap(q[0] - u), wrap(q[1] - v)) - q[2] * .8; if (d < a) { b = a; a = d; id = q[3]; } else if (d < b) b = d; } const e = sm((b - a) * 70), k = (y * N + x), dome = 1 - Math.min(1, Math.max(0, a + .022) / .026) ** 2; Hh[k] = e * (.42 + .1 * id) + .48 * Math.max(0, dome) * e; D[k * 4 + 3] = 255 * id; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x, g = (i, j) => Hh[((y + j + N) % N) * N + (x + i + N) % N], c = v => Math.max(0, Math.min(255, 128 + v * 190)); D[k * 4] = c(g(1, 0) - g(-1, 0)); D[k * 4 + 1] = c(g(0, 1) - g(0, -1)); D[k * 4 + 2] = 255 * Math.min(1, Hh[k]); }
  scaleT = new THREE.DataTexture(D, N, N); scaleT.wrapS = scaleT.wrapT = THREE.RepeatWrapping; scaleT.magFilter = THREE.LinearFilter; scaleT.minFilter = THREE.LinearMipmapLinearFilter; scaleT.generateMipmaps = true; scaleT.anisotropy = 4; scaleT.needsUpdate = true; return scaleT;
}
/** How each skin feels: size of the scales, how deep they are, how much bigger scales are mixed in, folds, shine, and what the thin parts are (1 plates, 2 frill, 3 sail, 4 crest). */
const FEEL = {
  tyrannosaurus: [3.7, 1.1, .5, .8, .5, 0], triceratops: [3, 1.2, .8, .9, .35, 2], stegosaurus: [3.7, 1, .5, .6, .4, 1], brachiosaurus: [3.6, .85, .4, 1.1, .3, 0], ankylosaurus: [3.1, 1.2, .8, .7, .3, 0],
  spinosaurus: [3.9, 1, .4, .5, .8, 3], velociraptor: [5.4, .7, .15, 0, .4, 0], parasaurolophus: [4, .95, .45, .6, .45, 4], pachycephalosaurus: [4.1, 1, .4, .5, .45, 5],
};
const VERT = 'attribute vec4 aux;\n#ifdef PAINTED\nattribute vec4 paint;varying vec4 vPaint;\n#endif\nvarying vec3 vRest,vRestN;varying vec4 vAux;\n';
const FRAG = `
uniform sampler2D tSkin,tScale;uniform vec3 cBack,cBelly,cMark,cAcc,cIris;uniform vec4 uPat,uFeel,uHead;uniform float uFossil,uGone,uGlow,uK,uThin;varying vec3 vRest,vRestN;varying vec4 vAux;
#ifdef PAINTED
varying vec4 vPaint;
#endif
float dRough=.8,dAo=1.,dSheen=0.;vec3 dSlope=vec3(0.);
vec3 triW(){vec3 w=pow(abs(vRestN),vec3(6.));return w/(w.x+w.y+w.z);}
vec3 tri(float s){vec3 w=triW();return texture2D(tSkin,vRest.zy*s).rgb*w.x+texture2D(tSkin,vRest.xz*s).rgb*w.y+texture2D(tSkin,vRest.xy*s).rgb*w.z;}
// scales: gives height and number of the scale, and adds their slope
vec2 knobs(vec3 s,float deep){vec3 w=triW(),q=vRest*s;vec4 a=texture2D(tScale,q.zy),b=texture2D(tScale,q.xz),c=texture2D(tScale,q.xy);vec2 ga=(a.xy-.502)*w.x,gb=(b.xy-.502)*w.y,gc=(c.xy-.502)*w.z;dSlope+=deep*vec3(gb.x+gc.x,ga.y+gc.y,ga.x+gb.y);return a.zw*w.x+b.zw*w.y+c.zw*w.z;}
vec3 warm(vec3 c,float k){return c*mix(vec3(.88,.95,1.06),vec3(1.16,1.06,.88),k);}
vec3 dinoColor(){
  float part=floor(vAux.x*255.+.5),shade=vAux.y,ex=vAux.w;vec3 c=vec3(1.);dRough=.78;dSlope=vec3(0.);dAo=vAux.z;dSheen=0.;
  if(uFossil>.5){vec3 hi=tri(2.5);float g=tri(.55).g,f=hi.g;c=mix(vec3(.80,.70,.52),vec3(.50,.36,.21),smoothstep(.3,.75,g)*.75);c*=.8+.35*f;if(part==4.)c*=1.15;if(part==1.||part==2.||part==9.||part==12.)c*=.9;knobs(vec3(5.),.25);dRough=.85;return c;}
  if(part==0.||part==10.||part==12.||part>=13.){
    vec3 lo=tri(uPat.w),me=tri(1.7);float n=lo.g,m2=me.g;vec2 k1=vec2(.8,.5);float headZ=smoothstep(uHead.w,uHead.w*.55,distance(vRest,uHead.xyz)),footZ=smoothstep(.34,.16,vRest.y);
    bool plume=part>=13.;float down=0.;
    #ifdef FEATHERS
    down=part==0.?smoothstep(.34,.5,vRest.y)*smoothstep(uHead.x+uHead.w*.05,uHead.x-uHead.w*.28,vRest.x-step(vRest.y,uHead.y-uHead.w*.6)*9.):0.;
    #endif
    if(!plume){float big=smoothstep(.42,.62,m2)*uFeel.z*(1.-headZ);float s=uFeel.x;vec2 a=knobs(vec3(s),uFeel.y*(1.-big)*(1.-.35*headZ)),b=knobs(vec3(s*.47),uFeel.y*big*1.15);k1=mix(a,b,big);
      if(uFeel.w>.01){vec2 f=knobs(vec3(s*.62,s*.13,s*.2),.55*uFeel.w*smoothstep(.45,.75,1.-abs(vRestN.y))*(1.-footZ)*(1.-headZ*.7)*smoothstep(.35,.6,me.r+.2));k1.x*=mix(1.,.72+.28*f.x,.7*uFeel.w);}
      if(down>0.){float st=texture2D(tSkin,vec2(vRest.x*.9+vRest.y*.7,(vRest.y-vRest.x*.6+vRest.z*.8)*5.)).g*.6+texture2D(tSkin,vec2(vRest.x*2.+vRest.y*1.4,(vRest.y-vRest.x*.6+vRest.z*.8)*11.)).g*.4;k1=mix(k1,vec2(st*1.5-.2,.5),down);dSlope*=1.-down;}}
    float cell=k1.y-.5,groove=1.-k1.x;
    // from the back to the belly, softly, scale by scale
    float top=smoothstep(.38,.88,shade+(n-.5)*.2);vec3 back=warm(cBack,smoothstep(.3,.7,me.g*.6+lo.r*.4));back*=.86+.34*m2;c=mix(cBelly*(.92+.16*m2),back,smoothstep(.06,.56,shade+(n-.5)*.3+cell*.22));
    // the pattern
    float m=0.,edge=0.,k=uPat.x,j=cell*.34;if(k==1.){float v=sin(vRest.x*uPat.y+(n-.5)*9.+(m2-.5)*2.6+vRest.y*2.2)+j*1.6-.35*(1.-top);m=smoothstep(.12,.42,v);edge=smoothstep(-.25,.1,v)*(1.-m);}else if(k==2.){float v=lo.b+j*.5+(m2-.5)*.35;m=smoothstep(.42,.6,v);edge=smoothstep(.2,.42,v)*(1.-m);m*=1.-.35*smoothstep(.75,.98,v);}else if(k==3.){float v=n+j*.16+(m2-.5)*.2;m=smoothstep(.5,.57,v);edge=smoothstep(.43,.5,v)*(1.-m);}
    c=mix(c,cMark*(.85+.3*m2),m*uPat.z*top);c=mix(c,c*1.22+.012,edge*uPat.z*(k==3.?.28:.5)*top);
    float spine=smoothstep(.07,.0,abs(vRest.z)+(m2-.5)*.04)*smoothstep(.8,1.,shade);c=mix(c,mix(cMark,cBack,.35),spine*.5);
    c=mix(c,mix(cBack,cMark,.7)*(.8+.4*m2),footZ*.45);
    float ac=max(0.,ex*2.-1.),mo=max(0.,1.-ex*2.);
    if(part==13.||part==14.||part==15.){            // a feather: across = u, along = ex
      float u=vAux.z*2.-1.,v=ex,au=abs(u),id=fract(sin(floor(vRest.x*9.)*12.9+floor(vRest.y*9.)*78.2)*43.);float barb=texture2D(tSkin,vec2(v*1.6-au*.42+id,u*.09+id*.7)).r,fine=texture2D(tScale,vec2(v*2.6-au*.7+id,u*.05+id)).b;
      if(au>.86-.34*smoothstep(.55,1.,v)*0.-.24*step(.62,barb)*smoothstep(.15,.5,v)&&au>.5)discard;
      if(part==14.){float tip=smoothstep(.45,.75,v);c=mix(c,mix(cMark,cBack,.3),.35);c=mix(c,cAcc,smoothstep(.34,.5,v)*(1.-smoothstep(.78,.84,v)));float bar=smoothstep(.25,.6,sin(v*21.+au*.9));c=mix(c,cMark,bar*.65*(1.-.35*tip));c=mix(c,cBelly,smoothstep(.93,.97,v)*.8);dSheen=.35;}
      if(part==15.){c=mix(c,cAcc,smoothstep(.1,.5,v));c=mix(c,cMark,smoothstep(.86,.95,v)*.8);dSheen=.25;}
      c*=.72+.46*fine;c*=1.-.35*smoothstep(.12,.0,au)*smoothstep(1.,.5,v);c*=mix(.38,1.14,smoothstep(.0,.72,v));c*=.86+.28*id;c=mix(c,c*1.25,smoothstep(.8,1.,v)*.5);dAo=mix(.55,1.,smoothstep(0.,.6,v));dRough=.86;return c;}
    if(part==0.)c=mix(c,cAcc*(.8+.4*m2)*(1.-.35*step(.12,cell)),smoothstep(.08,.75,ac+cell*.25*step(.02,ac)));
    if(uThin>3.5&&ac>.02&&part==0.){if(uThin<4.5){float b=smoothstep(.25,.6,sin(vRest.x*15.+vRest.y*5.+(n-.5)*5.));c=mix(c,mix(cMark,cAcc,.25),b*.55*ac);c=mix(c,cBelly,(1.-b)*smoothstep(.6,1.,m2)*.25*ac);}else{dSlope*=1.-.8*ac;k1=mix(k1,vec2(.82,.5),ac*.85);cell=k1.y-.5;c=mix(c,cAcc*(.72+.5*me.r*.3+.35*m2),ac*.8);dRough=.4;}}
    if(part==12.){float r=smoothstep(.0,.9,ex);c=mix(mix(cBack,cMark,.5)*(.7+.5*n),mix(cBelly,cAcc,.45)*(.72+.5*m2),smoothstep(.12,.95,r+(m2-.5)*.3));dSlope*=.55;dRough=.7;}
    if(part==10.)c=mix(c,cBack*.6,.45);
    c*=.66+.46*k1.x;c*=1.+cell*.26;c*=.97+.16*lo.r;dRough=mix(.93,.72-.24*uFeel.w*0.-.12*step(.5,uThin),k1.x);dSheen=.25;
    #ifdef PAINTED
    c=mix(c,vPaint.rgb*(.62+.46*k1.x)*(1.+cell*.2),vPaint.a);
    #endif
    if(part==0.&&mo>.01){float w=smoothstep(.2,.7,mo);c=mix(c,vec3(.50,.13,.13)*(.7+.5*n),w);dRough=mix(dRough,.32,w);dSlope*=1.-.85*w;}
    return c;}
  if(part==9.){                                  // plates, frill, sail
    float n=tri(.8).g,m=tri(2.1).g,u=vAux.y*2.-1.,v=ex,rim=0.;c=mix(cBack,cAcc,smoothstep(.0,.5,v+(n-.5)*.3));
    if(uThin<1.5){float e=max(abs(u),smoothstep(.35,1.,v)*1.02);rim=smoothstep(.66,.98,e+(m-.5)*.3)*smoothstep(.05,.3,v);float vein=smoothstep(.80,1.,sin(u*(16.-7.*v)+(n-.5)*7.+v*3.)*.5+.5+(m-.5)*.25);c=mix(c,cAcc*1.28,(1.-abs(u))*smoothstep(.2,.55,v)*(1.-smoothstep(.6,.95,v))*.5);c=mix(c,cMark,rim*.72);c*=1.-.2*vein*(1.-rim)*(1.-v*.5);knobs(vec3(2.6,.9,2.6),.55);}
    else if(uThin<2.5){rim=smoothstep(.80,.93,v+(m-.5)*.09);float ring=smoothstep(.30,.10,abs(length(vec2((abs(u)-.36)*2.7,(v-.58)*1.9))-.42+(m-.5)*.14)),eye=smoothstep(.30,.20,length(vec2((abs(u)-.36)*2.7,(v-.58)*1.9))+(m-.5)*.1);c=mix(cBack,cAcc,smoothstep(.12,.5,v+(n-.5)*.35));c=mix(c,cMark,ring*.62*smoothstep(.2,.4,v));c=mix(c,cBelly,eye*.6);c=mix(c,cMark,rim*.8);c=mix(c,warm(cBack,.5),smoothstep(.78,.97,abs(u)+(m-.5)*.16));float ray=sin(u*42.+(n-.5)*6.);c*=.92+.10*ray*smoothstep(.2,.6,v);vec2 a=knobs(vec3(2.),.9);c*=(.62+.44*a.x)*(1.+(a.y-.5)*.3);}
    else{float rib=cos((u+1.)*15.*3.14159);c=mix(mix(cBack,cMark,.25),cAcc,smoothstep(.02,.62,v+(n-.5)*.4));float bl=smoothstep(.46,.62,tri(1.15).b+(m-.5)*.3)*smoothstep(.1,.3,v)*(1.-smoothstep(.75,.95,v));c=mix(c,cMark,bl*.55);c=mix(c,cAcc*1.3+.02,smoothstep(.4,.7,n)*.35*v);c=mix(c,cMark,smoothstep(.80,.97,v+(m-.5)*.16)*.78);c*=.84+.2*smoothstep(-.4,1.,rib);c*=1.-.25*smoothstep(.78,1.,sin(vRest.y*26.+vRest.x*9.+(n-.5)*16.)*.5+.5);vec2 a=knobs(vec3(3.),.4);c*=.75+.28*a.x;}
    dRough=.72;dSheen=.4;
    #ifdef PAINTED
    c=mix(c,vPaint.rgb*(.8+.3*m),vPaint.a);
    #endif
    return c*(.86+.28*m);}
  if(part==1.){float g=tri(1.3).g,f=tri(4.).g;c=mix(vec3(.085,.058,.038),vec3(.66,.54,.37),smoothstep(-.02,.7,ex+(g-.5)*.3));c=mix(c,vec3(.20,.14,.10),smoothstep(.78,1.05,ex)*.5);float ring=sin(ex*46.+(g-.5)*7.);c*=.9+.09*ring*(1.-ex);c*=.76+.44*f;knobs(vec3(1.6,.5,1.6),.35);dRough=.46;return c;}
  if(part==2.){float g=texture2D(tSkin,vec2(ex*.6,(vRest.z+vRest.y)*3.)).g;c=mix(vec3(.23,.18,.14),vec3(.075,.065,.06),smoothstep(0.,.8,ex))*(.75+.6*g);dRough=.3;return c;}
  if(part==3.){float g=tri(4.).r;dRough=.3;return vec3(.62,.21,.23)*(.75+.4*g);}
  if(part==4.){float g=tri(3.).g;dRough=.22;return mix(vec3(.72,.60,.40),vec3(.95,.91,.80),smoothstep(.0,.55,ex))*(.86+.24*g);}
  if(part==6.){                                  // the eye: around = shade, from the middle = ex
    float r=ex*1.35,a=vAux.y;float pu=smoothstep(.49,.45,r),fi=texture2D(tSkin,vec2(a*3.,r*.22)).g*.6+texture2D(tSkin,vec2(a*9.,r*.4)).r*.4;vec3 ir=mix(cIris*1.35,cIris*.5,smoothstep(.5,.95,r));ir*=.55+.9*fi;ir=mix(ir,cIris*1.7,smoothstep(.16,.0,abs(r-.58))*.45);
    c=mix(ir,vec3(.03,.022,.018),smoothstep(.84,.96,r));c=mix(c,vec3(.10,.075,.06),smoothstep(1.0,1.1,r));c=mix(c,vec3(.006),pu);dRough=.06;dAo=1.;return c;}
  return vec3(1.);
}
`;
const cols = l => ({ cBack: l.back, cBelly: l.belly, cMark: l.mark, cAcc: l.acc, cIris: l.iris });
/** kind: 'live' or 'fossil'. look: colours, see looks.js. painted: the geometry has its own paint. */
export function skin(look, { fossil = false, painted = false, feathers = false, id = 'tyrannosaurus', k = 1 } = {}) {
  const q = FEEL[id], J = BODY[id]?.joints[5] ?? [0, 0, 0], sn = BODY[id]?.snout ?? [.5, 0], u = { tSkin: { value: skinMap() }, tScale: { value: scaleMap() }, uFeel: { value: new THREE.Vector4(...q.slice(0, 4)) }, uThin: { value: q[5] }, uK: { value: k }, uHead: { value: new THREE.Vector4(J[0] + sn[0] * .5, J[1], 0, sn[0] * 1.15) }, uPat: { value: new THREE.Vector4(...look.pat) }, uFossil: { value: fossil ? 1 : 0 }, uGone: { value: 0 }, uGlow: { value: 0 } }; for (const [k, v] of Object.entries(cols(look))) u[k] = { value: new THREE.Color(v) };
  const m = new THREE.MeshStandardMaterial({ roughness: .8, side: feathers ? THREE.DoubleSide : THREE.FrontSide }); m.defines = { ...(painted ? { PAINTED: 1 } : {}), ...(feathers && !fossil ? { FEATHERS: 1 } : {}) }; m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VERT + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=position;vRestN=normal;vAux=aux;\n#ifdef PAINTED\nvPaint=paint;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
      .replace('#include <color_fragment>', 'diffuseColor.rgb=dinoColor();float gn=0.;if(uGone>0.){gn=tri(.7).g*.8+tri(2.3).g*.2;if(gn<uGone*1.02)discard;}')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=dRough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec3 px=dFdx(vRest),py=dFdy(vRest);vec2 dh=vec2(dot(dSlope,px),dot(dSlope,py))*uK;vec3 sp=-vViewPosition,dx=dFdx(sp),dy=dFdy(sp),r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse*=dAo*(1.+fr*dSheen*2.4);reflectedLight.directDiffuse*=mix(1.,dAo,.55);reflectedLight.directSpecular*=dAo;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(floor(vAux.x*255.+.5)==8.)totalEmissiveRadiance+=vec3(.9);if(uGone>0.)totalEmissiveRadiance+=vec3(1.,.62,.2)*1.6*smoothstep(.09,.0,gn-uGone*1.02);totalEmissiveRadiance+=vec3(1.,.7,.3)*uGlow;');
  };
  m.customProgramCacheKey = () => 'dino' + (painted ? 'p' : '') + (feathers ? 'f' : '') + (fossil ? 'z' : ''); return m;
}
/* ---------- simpler bodies for shadows and for dinosaurs far away ---------- */
const CELL = [.017, .036];
/** Joins points that lie close together. The points stay the same, only the list of triangles gets shorter: [all | near | far] in one index. */
function simpler(g) {
  if (g.userData.cut) return g; const P = g.attributes.position, N = g.attributes.normal, X = g.attributes.aux, I = g.index.array, n = P.count, out = [I], cut = [[0, I.length]], pos = new Float32Array(n * 3), kind = new Uint8Array(n), side = new Uint8Array(n); let at = I.length;
  for (let v = 0; v < n; v++) { pos[v * 3] = P.getX(v) + 8; pos[v * 3 + 1] = P.getY(v) + 8; pos[v * 3 + 2] = P.getZ(v) + 8; kind[v] = Math.round(X.getX(v) * 255); const a = N.getX(v), b = N.getY(v), c = N.getZ(v), q = Math.abs(a), w = Math.abs(b), e = Math.abs(c); side[v] = q > w && q > e ? (a > 0 ? 0 : 1) : w > e ? (b > 0 ? 2 : 3) : c > 0 ? 4 : 5; }
  for (const cell of CELL) {
    const map = new Map(), rep = new Uint16Array(n), t = []; for (let v = 0; v < n; v++) { const c = kind[v] >= 4 && kind[v] <= 8 || kind[v] === 10 || kind[v] >= 14 ? cell * .4 : cell, key = (((pos[v * 3] / c | 0) * 4096 + (pos[v * 3 + 1] / c | 0)) * 4096 + (pos[v * 3 + 2] / c | 0)) * 128 + kind[v] * 8 + side[v]; let q = map.get(key); if (q === undefined) map.set(key, q = v); rep[v] = q; }
    for (let i = 0; i < I.length; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a !== b && b !== c && a !== c) t.push(a, b, c); } out.push(t); cut.push([at, t.length]); at += t.length;
  }
  const all = new Uint16Array(at); let o = 0; for (const q of out) { all.set(q, o); o += q.length; } g.setIndex(new THREE.BufferAttribute(all, 1)); g.userData.cut = cut; g.setDrawRange(0, I.length); return g;
}
const use = (g, i) => { const [a, n] = g.userData.cut[i]; g.setDrawRange(a, n); }, Q = new THREE.Vector3();
/* ---------- body and movement ---------- */
const QUAD = new Set(['triceratops', 'stegosaurus', 'brachiosaurus', 'ankylosaurus', 'parasaurolophus']), FEATHERED = new Set(['velociraptor']);
const Z = new THREE.Vector3();
/** A dinosaur that faces +x and stands on y = 0. size: how long it is, from the nose to the tail. */
export function makeDino(id, { size = 4, look = LOOKS[id], fossil = false, both = false, paint = null, baby = false } = {}) {
  const b = BODY[id], g = new THREE.Group(), long = b.hi[0] - b.lo[0], k = size / long, inner = new THREE.Group(); inner.scale.setScalar(k); g.add(inner);
  const bones = BONES.map(n => { const o = new THREE.Bone(); o.name = n; return o; }), J = b.joints; bones.forEach((o, i) => { const p = PARENT[i]; if (p < 0) { o.position.set(...J[i]); inner.add(o); } else { o.position.set(J[i][0] - J[p][0], J[i][1] - J[p][1], J[i][2] - J[p][2]); bones[p].add(o); } o.rotation.order = 'YZX'; });
  const inv = J.map(j => new THREE.Matrix4().makeTranslation(-j[0], -j[1], -j[2])), skel = new THREE.Skeleton(bones, inv), meshes = {}, fe = FEATHERED.has(id);
  const mesh = (kind) => { let geo = simpler(b[kind]); if (paint && kind === 'live') { const q = geo.userData; geo = geo.clone(); geo.userData = { full: q.full, cut: q.cut }; geo.setAttribute('paint', new THREE.BufferAttribute(new Uint8Array(geo.attributes.position.count * 4), 4, true)); } const m = new THREE.SkinnedMesh(geo, skin(look, { fossil: kind === 'fossil', painted: !!paint && kind === 'live', feathers: fe, id, k })); m.bind(skel, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3((b.lo[0] + b.hi[0]) / 2, b.hi[1] * .5, 0), Math.hypot(long, b.hi[1]) * .72); inner.add(m);
    m.onBeforeShadow = () => use(geo, 2); m.onAfterShadow = m.onAfterRender = () => use(geo, 0);
    m.onBeforeRender = (r, s, c) => { const f = r.domElement.height * k / (2 * Math.tan(c.fov * Math.PI / 360) * Math.max(.1, Q.setFromMatrixPosition(g.matrixWorld).distanceTo(c.position) - size * .5)); use(geo, f * CELL[1] < 2.6 ? 2 : f * CELL[0] < 2.6 ? 1 : 0); m.userData.f = f; }; return meshes[kind] = m; };
  if (!fossil || both) mesh('live'); if (fossil || both) mesh('fossil');
  const o = Object.fromEntries(bones.map(q => [q.name, q])), at = Object.fromEntries(BONES.map((n, i) => [n, J[i]])), quad = QUAD.has(id), rest = o.root.position.clone();
  if (baby) { o.head.scale.setScalar(1.45); o.neck2.scale.setScalar(1.08); for (const n of ['thighL', 'thighR', 'armL', 'armR']) o[n].scale.setScalar(1.06); }
  const u = g.userData = { id, size, k, bones: o, meshes, inner, quad, baby, height: b.hi[1] * k, len: long * k, mid: (b.lo[0] + b.hi[0]) / 2 * k, steps: 0, s: { walk: 0, talk: false, sleep: 0, look: 0, tilt: 0, happy: 0, roar: 0, still: false, open: 0, shut: 0, crouch: 0, stretch: 0, pace: 1, dip: 0, lash: 0, duck: 0 }, moved: 0, skel };
  // small ones take quicker steps than big ones, as real animals do; at its size in the valley a dinosaur walks at the speed 1
  const quick = max(1, min(1.8, Math.sqrt((BY[id]?.len ?? size) / size))), beat = (QUAD.has(id) ? .62 : .8) * (id === 'velociraptor' ? 1.55 : id === 'brachiosaurus' ? .72 : 1) * quick, swing = QUAD.has(id) ? .34 : .42, brisk = p => [1 + (p - 1) * .5, 1 + (p - 1) * .45];
  /** How far it gets in a second when it walks with this pace: 1 = a stroll, 1.7 = in a hurry. Longer and quicker steps, never a film that runs too fast. */
  u.speed = p => { const [a, b] = brisk(p); return 2 * sin(swing * b) * at.thighL[1] * k * beat * a / .6; };
  const legs = [['thigh', 'shin', 'foot', 'toes', 0], ['arm', 'fore', 'hand', null, 1]].flatMap(([a, c, d, e, f]) => ['L', 'R'].map((s, i) => ({ f, a: o[a + s], b: o[c + s], c: o[d + s], d: e && o[e + s], v: [[a, c], [c, d], e ? [d, e] : null].filter(Boolean).map(([x, y]) => [at[y + s][0] - at[x + s][0], at[y + s][1] - at[x + s][1]]), hip: [at[a + s][0] - at.root[0], at[a + s][1] - at.root[1]], ph: f ? (i ? .75 : .25) : i * .5, on: !f || quad, x: 0, y: 0 })));
  for (const l of legs) if (l.f) { const e = b.reach?.[l.a.name] ?? [.03, -.18]; l.v.push(e); }
  const foot = (l, th, sh, ft, rz, set) => { let a = rz, x = l.hip[0] * cos(a) - l.hip[1] * sin(a), y = l.hip[0] * sin(a) + l.hip[1] * cos(a); [th, sh, ft].forEach((r, i) => { a += r; const v = l.v[i]; if (!v) return; x += v[0] * cos(a) - v[1] * sin(a); y += v[0] * sin(a) + v[1] * cos(a); }); return [x, y]; };
  for (const l of legs) [l.x, l.y] = foot(l, 0, 0, 0, 0);
  // how far the neck has to bend to lay the head on the ground
  let nap = 0; { const N = ['neck1', 'neck2', 'neck3', 'head'].map(n => at[n]), drop = b.belly; for (; nap < 1.15; nap += .02) { let a = 0, y = N[0][1] - drop; for (let i = 0; i < 3; i++) { a -= nap; const dx = N[i + 1][0] - N[i][0], dy = N[i + 1][1] - N[i][1]; y += dx * sin(a) + dy * cos(a); } if (y < .2) break; } }
  // and how far the tail has to hang to lie on it
  let hang = 0; { const N = [...['tail1', 'tail2', 'tail3', 'tail4', 'tail5'].map(n => at[n]), [b.lo[0], at.tail5[1] + (at.tail5[1] - at.tail4[1]) * .8]]; for (; hang < .3; hang += .01) { let a = 0, y = N[0][1] - b.belly; for (let i = 0; i < 5; i++) { a += hang * (i < 2 ? 1.5 : .67); const dx = N[i + 1][0] - N[i][0], dy = N[i + 1][1] - N[i][1]; y += dx * sin(a) + dy * cos(a); } if (y < .07) break; } }
  // drinking: how far the body leans, the legs give way and the neck bends until the mouth is at the height y (measured from its feet)
  const long3 = id === 'brachiosaurus' ? [1.75, .85, .4] : [1.25, 1, .75]; let dp = { ln: 0, a: 0, h: 0, k: 0, c: 0 };
  u.reach = y => {
    const N = ['chest', 'neck1', 'neck2', 'neck3', 'head'].map(n => at[n]), end = b.snout, goal = y / k, hind = legs[0], front = quad && legs.find(l => l.f), down = (l, ln, c) => foot(l, -ln + (l.f ? -.55 : .55) * c, l.f ? c : -c, (l.f ? -.45 : .55) * c, ln)[1] - l.y; let best = null;
    const test = (ln, kc, c) => { const low = min(down(hind, ln, kc), front ? down(front, ln, c) : 9); for (let a = 0; a < .92; a += .04) {
      let px = 0, py = rest.y - low, r = ln, p = at.root; N.forEach((n, i) => { const dx = n[0] - p[0], dy = n[1] - p[1]; px += dx * cos(r) - dy * sin(r); py += dx * sin(r) + dy * cos(r); if (i > 0 && i < 4) r -= a * long3[i - 1]; p = n; }); const h = max(-.9, min(.9, -.95 - r)), e = r + h; px += end[0] * cos(e) - end[1] * sin(e); py += end[0] * sin(e) + end[1] * cos(e);
      const off = abs(py - goal), cost = off * 9 / Math.sqrt(b.hi[1]) + a * a * .5 + ln * ln * .9 + kc * kc * .35 + c * c * .12 + max(0, abs(e + .95) - .1) * .8; if (!best || cost < best.cost) best = { cost, ln, a, h, k: kc, c, x: (px + at.root[0]) * k, y: py * k };
    } };
    if (front) for (let c = 0; c < 1.3; c += .13) for (let kc = 0; kc < .55; kc += .13) { let o = 9, ln = 0; for (let q = 0; q < .42; q += .02) { const d = abs(down(hind, -q, kc) - down(front, -q, c)); if (d < o) { o = d; ln = -q; } } test(ln, kc, c); } else for (let q = 0; q < .75; q += .05) for (let kc = 0; kc < .95; kc += .15) test(-q, kc, 0);
    return dp = best;
  };
  let ph = Math.random(), sway = Math.random() * 9, blink = 2 + Math.random() * 3, lk = 0, tl = 0, tk = 0, wk = 0, sl = 0, near = -1, px = 0, glance = 0, glT = 3 + Math.random() * 5, rl = 0, jw = 0, pc = 1;
  const tail = [1, 2, 3, 4, 5].map(i => o['tail' + i]), neck = [o.neck1, o.neck2, o.neck3];
  u.tick = (dt, t) => {
    const s = u.s, e = min(1, dt * 7); wk += (s.walk - wk) * min(1, dt * 5); sl += (s.sleep - sl) * min(1, dt * 1.3); const aw = 1 - sl; sway += dt * (.8 + wk * 1.4); pc += (s.pace - pc) * min(1, dt * 3); const [often, wide] = brisk(pc); ph += dt * beat * wk * often;
    if ((glT -= dt) < 0) { glT = 3 + Math.random() * 6; glance = Math.random() < .45 ? 0 : (Math.random() - .5) * 1.1; } lk += ((s.look || (s.still ? 0 : glance)) - lk) * min(1, dt * 2.6); tl += (s.tilt - tl) * e; rl += (s.roar - rl) * min(1, dt * 6); jw += (s.roar - jw) * min(1, dt * 18);
    // legs
    const A = swing * wide * min(1, wk * 1.15), cr = s.crouch * aw, bend = s.dip * aw, ln = dp.ln * bend - s.duck * (quad ? .05 : .2), rz = rl * .1 * (quad ? .5 : 1) - cr * .04 + ln, fc = dp.c * bend, kc = dp.k * bend; let low = 9, who = -1, lx = 0;
    legs.forEach((l, i) => {
      let th = 0, sh = 0, ft = 0; if (l.on) { const c = ((ph + l.ph) % 1 + 1) % 1, st = c < .6, q = st ? c / .6 : (c - .6) / .4, sw = st ? 0 : sin(PI * q) * min(1, wk * 1.4); th = (st ? mix(A, -A, q) : mix(-A, A, sm(q))) * (l.f ? .85 : 1); if (l.f) { sh = sw * .75; ft = -sw * 1.35; th += sw * .12; } else { sh = -sw * .95; ft = sw * .7; th += sw * .28; } } else { th = sin(sway * 1.3 + i) * .06 + wk * .1 * sin(ph * 12.56); sh = .1 * sin(sway + i * 2) + (l.a.name === 'armL' ? 1 : -1) * 0; if (rl > .1) th += rl * .4; }
      if (cr && l.on) { if (l.f) { th -= cr * .55; sh += cr * 1.0; ft -= cr * .45; } else { th += cr * .55; sh -= cr * 1.0; ft += cr * .55; } } if (l.on && (ln || bend)) { th -= ln; if (l.f) { th -= fc * .55; sh += fc; ft -= fc * .45; } else { th += kc * .55; sh -= kc; ft += kc * .55; } } if (s.stretch && l.on) { th -= s.stretch * (l.f ? -.5 : .35); }
      if (l.on) { const [x, y] = foot(l, th, sh, ft, rz), d = y - l.y; if (d < low) { low = d; who = i; lx = x; } }
      const flat = l.f ? 0 : -(th + sh + ft + rz); if (sl > .01) { th = mix(th, l.f ? -.75 : 1.15, sl * (l.on ? 1 : .3)); sh = mix(sh, l.f ? 1.75 : -2.05, sl * (l.on ? 1 : .3)); ft = mix(ft, l.f ? -.4 : 1.35, sl * (l.on ? 1 : 0)); }
      l.a.rotation.z = th; l.b.rotation.z = sh; l.c.rotation.z = ft; if (l.d) l.d.rotation.z = mix(l.on ? flat : 0, -.4, sl);
    });
    u.moved = who === near && wk > .02 ? max(0, (px - lx) * k) : -1;      // -1: another foot has just come down
    if (who !== near && wk > .3) u.steps++; near = who; px = lx;
    o.root.position.set(rest.x, rest.y + mix(-low, -b.belly + .03, sm(sl)) + (s.lift ?? 0), rest.z); o.root.rotation.set(sin(ph * 6.283) * .035 * wk * aw, sin(ph * 6.283) * .05 * wk * aw, rz * aw);
    // back, neck, head
    const br = sin(t * 1.7 + sway * .1) * .014 + sl * sin(t * 1.1) * .018, talk = s.talk ? 1 : 0; tk += (talk - tk) * min(1, dt * 9); const nod = sin(ph * 12.566) * .03 * wk + tk * sin(t * 5.3) * .03, down = -nap * sm(sl); o.chest.rotation.set(0, -sin(ph * 6.283) * .05 * wk * aw, br * .5 - (rz - ln) * .5);
    neck.forEach((n, i) => n.rotation.set(0, lk * .22 * aw + (sl ? .16 * sl : 0), br + nod * .5 + tl * .2 * aw + down + rl * [-.02, .1, .1][i] + s.stretch * -.22 - dp.a * long3[i] * bend - s.duck * [.16, .12, .06][i])); o.head.rotation.set(0, lk * .34 * aw, nod - down * 2.75 + tl * .4 * aw + rl * .16 + s.happy * .12 * sin(t * 9) + s.stretch * .5 + dp.h * bend - s.duck * .3);
    const flap = tk * (.09 + .15 * abs(sin(t * 11.3) * sin(t * 6.1 + 1)) + .05 * sin(t * 23)); o.jaw.rotation.z = -max(flap, jw * .54 + jw * .035 * sin(t * 47), s.open * .5) * aw;
    tail.forEach((n, i) => n.rotation.set(0, s.lash * [.16, .22, .26, .26, .24][i] + sin(sway - i * .55) * (.05 + .022 * i) * (1 + s.happy * 1.8) * mix(1, .25, sl) + sl * .13, sin(sway * .7 - i * .5) * .025 + rl * .05 + sl * hang * (i < 2 ? 1.5 : .67) - cr * .03));
    if ((blink -= dt) < 0) blink = 1.8 + Math.random() * 4.5; const cl = max(sl > .3 ? sm((sl - .3) * 2) : 0, blink < .16 ? sin(blink / .16 * PI) : 0, s.shut); o.lidL.rotation.x = cl * 1.75; o.lidR.rotation.x = -cl * 1.75;
  };
  u.tick(0, 0); return g;
}
/** Where the mouth, the eyes or the middle of the body are now, in the scene. */
export const spot = (g, what = 'mouth', out = new THREE.Vector3()) => { const u = g.userData, b = BODY[u.id]; if (what === 'body') return out.set((b.lo[0] + b.hi[0]) * .5 * u.k, b.belly * u.k * 1.25, 0).applyMatrix4(g.matrixWorld); u.bones.head.updateWorldMatrix(true, false); const s = b.snout; return out.set(...(what === 'mouth' ? [s[0], s[1], 0] : [s[0] * .35, .05, 0])).applyMatrix4(u.bones.head.matrixWorld); };
/** One roar with the whole body. The mouth follows the sound: shape = how loud it is, twenty times a second. */
export function roar(g, tween, shape = [0, 60, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 80, 60, 40, 20, 0]) { const s = g.userData.s, n = shape.length - 1, me = s.call = {}; return tween(n * 50, k => { if (s.call !== me) return; const i = min(n - 1, k * n | 0); s.roar = mix(shape[i], shape[i + 1], k * n - i) / 99; }, t => t).then(() => { if (s.call === me) s.roar = 0; }); }
export const release = g => { g.removeFromParent(); g.traverse(q => { if (!q.isMesh) return; q.material.dispose(); if (!q.geometry.userData.keep) q.geometry.dispose(); }); g.userData.skel?.dispose(); };
