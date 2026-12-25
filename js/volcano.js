// The volcano: a mountain of old lava with a broken crater, a stream of lava, a cloud of smoke that never stops, and now and then a fountain of fire.
import * as THREE from './vendor/three.js';
import { Shape, rgb, blend } from './shape.js';
const { sin, cos, PI, min, max, abs, exp } = Math, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
const R = 78, RIM = 8.2, OPEN = 1.42, wrap = a => Math.atan2(sin(a), cos(a));      // OPEN: the side where the rim is broken, towards the valley
export function makeVolcano({ at: [X, Z], top, ground, noise, map, time, dark, haze }) {
  const all = new THREE.Group(), foot = ground(X, Z), H = top - foot, U = { time, night: dark, tN: { value: map }, hazeC: haze, power: { value: 0 }, phase: { value: 0 }, front: { value: 9 }, age: { value: 99 }, last: { value: 0 } };
  const ridge = (a, v, f) => 1 - abs(2 * noise(cos(a) * f + 40 + v * .035, sin(a) * f + 40 + v * .02) - 1);
  // the lava runs out of the gap in the rim and splits
  const path = v => OPEN + .1 * sin(v * .21) + .06 * sin(v * .47 + 1), stream = (a, v) => { const w = v < RIM ? 2.6 : mix(1.9, .75, sm(RIM, 44, v)), d = abs(wrap(a - path(v))) * v, b = v > 19 ? abs(wrap(a - path(v) - .012 * (v - 19))) * v : 99; return max((1 - sm(w * .55, w, d)) * (1 - sm(40, 47, v)), (1 - sm(w * .35, w * .75, b)) * (1 - sm(30, 36, v)) * .9); };
  const high = (a, v) => {
    const gap = exp(-((wrap(a - OPEN) / .34) ** 2)), rim = 1 + (noise(cos(a) * 2.4 + 9, sin(a) * 2.4 + 9) - .5) * .1 - gap * .11; if (v <= RIM) { const k = v / RIM; return H * mix(.72, rim, sm(.35, 1, k) ** 1.3); }
    const k = min(1, (v - RIM) / (R - RIM)), body = (1 - k) ** 2.05 * .93 + (1 - k) * .07, rough = sin(PI * min(1, k * 1.15 + .04)) * (1 - k * .35); return H * body * mix(rim, 1, sm(0, .25, k)) + rough * ((ridge(a, v, 5) - .55) * 4.4 + (ridge(a, v * 1.7, 13) - .5) * 1.5) - stream(a, v) * .7 * sm(RIM, RIM + 4, v);
  };
  const S = new Shape(), far = t => t < .16 ? RIM * t / .16 : RIM + (R - RIM) * ((t - .16) / .84) ** 1.35;
  S.net(260, 96, (u, w) => { const a = -u * 2 * PI, v = far(w), x = X + cos(a) * v, z = Z + sin(a) * v; return [x, (v > RIM ? mix(foot, ground(x, z), sm(RIM, R * .8, v)) : foot) + high(a, v) - 2.2 * sm(R * .8, R, v), z]; }, (u, w) => {
    const a = -u * 2 * PI, v = far(w), n = noise(cos(a) * 9 + 5 + v * .08, sin(a) * 9 + 5 + v * .05), r = ridge(a, v, 5); let c = blend(rgb(0x4a4041), rgb(0x2f2a2d), sm(.35, .75, n)); c = blend(c, rgb(0x7c4a38), (1 - sm(1, 15, abs(v - RIM - 3))) * sm(.35, .7, noise(cos(a) * 5 + 70, sin(a) * 5 + v * .1)) * .85); c = blend(c, rgb(0x8d857c), sm(.62, .95, r) * .4); c = blend(c, rgb(0x56663c), sm(40, 62, v + (n - .5) * 26 - (r - .5) * 12)); c = blend(c, rgb(0x6c8a47), sm(58, 76, v)); if (v < RIM) c = blend(c, rgb(0x1f1718), .7 * (1 - v / RIM)); return c;
  }, (u, w) => { const a = -u * 2 * PI, v = far(w); return [max(stream(a, v), 1 - sm(3, RIM - 1, v)), u * 24, v, 1 - sm(RIM, RIM + 20, v)]; }, true);
  const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, fog: false }); rock.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = 'attribute vec4 ex;varying vec4 vE;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=ex;vP=position;');
    s.fragmentShader = 'uniform sampler2D tN;uniform float time,night,power;uniform vec3 hazeC;varying vec4 vE;varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float g1=texture2D(tN,vP.xz*.05).g,g2=texture2D(tN,vec2(vE.y*.5,vE.z*.022)).g,g3=texture2D(tN,vP.xz*.19+vP.y*.11).g;diffuseColor.rgb*=max(.25,.05+.75*g1+.8*g2+.7*g3);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {float f=texture2D(tN,vec2(vE.y*1.7,vE.z*.05-time*.012)).g,q=texture2D(tN,vec2(vE.y*3.1+.4,vE.z*.13-time*.03)).g,h=smoothstep(.12,.8,vE.x*(.72+.7*f)-(1.-q)*.34);diffuseColor.rgb*=1.-.8*smoothstep(.02,.4,vE.x);
      vec3 hot=mix(vec3(.40,.02,.003),mix(vec3(1.,.16,.012),vec3(1.5,.55,.07),smoothstep(.6,1.,h)),smoothstep(.05,.6,h));totalEmissiveRadiance+=hot*h*(1.+power*.6+night*.2);totalEmissiveRadiance+=vec3(1.,.2,.03)*vE.w*(.03+.3*power+.12*night)*smoothstep(-.2,.9,normal.y*.4+.5);}`)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeC,mix(.60,.27,smoothstep(2.,26.,vP.y))*(1.-.6*smoothstep(.1,.6,vE.x)));'); };
  const hill = new THREE.Mesh(S.geo(), rock); hill.frustumCulled = false; all.add(hill);

  /* ---------- smoke: round clouds that roll up, get wide and are blown away ---------- */
  const N = 256, D = new Uint8Array(N * N * 4), rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let q = 0; q < 4; q++) { const balls = Array.from({ length: 30 }, () => { const a = rnd() * 6.28, d = rnd() ** .6 * .52; return [cos(a) * d, sin(a) * d * .9, .15 + rnd() * .25]; }); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const x = i / 63.5 - 1, y = j / 63.5 - 1; let h = 0, nx = 0, ny = 0, sum = 0; for (const [a, b, r] of balls) { const dx = x - a, dy = y - b, d = (dx * dx + dy * dy) / (r * r); if (d < 1) { const z = Math.sqrt(1 - d) * r, w = exp(z * 22); h = max(h, z); sum += w; nx += w * dx / r; ny += w * dy / r; } } const k = ((q >> 1) * 128 + j) * N * 4 + ((q & 1) * 128 + i) * 4; if (sum) { nx /= sum; ny /= sum; } D[k] = 128 + nx * 127; D[k + 1] = 128 + ny * 127; D[k + 2] = min(255, h * 640); D[k + 3] = 255 * sm(0, .2, h) * (1 - sm(.72, 1, Math.hypot(x, y))); } }
  const puff = new THREE.DataTexture(D, N, N); puff.magFilter = THREE.LinearFilter; puff.minFilter = THREE.LinearMipmapLinearFilter; puff.generateMipmaps = true; puff.needsUpdate = true;
  const many = (n, seeds, mat, order) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => seeds(i / 4 | 0, i % 4)), 4)); g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; all.add(m); return m; };
  const mouth = new THREE.Vector3(X, top - 3, Z), END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  many(84, (i, k) => k ? rnd() : (i * .618034) % 1, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, map: { value: puff }, mouth: { value: mouth } }, vertexShader: `attribute vec4 seed;uniform vec3 mouth;uniform float phase,power,front,time;varying vec2 q,rot;varying float k,a,dirt;
    void main(){k=fract(seed.x+phase);float burst=power*(1.-smoothstep(front,front+.12,k)),s=pow(k,.72);vec3 p=mouth+vec3((seed.y-.5)*5.,0.,(seed.z-.5)*4.);
    p.y+=s*(40.+seed.w*9.);p.x+=30.*pow(k,1.7)+sin(k*7.+seed.y*6.3)*(1.+6.*k)*(seed.z-.3);p.z+=(seed.w-.5)*16.*k;float size=mix(4.2,17.,pow(k,.8))*(.75+.55*seed.z)*(1.+.3*burst);
    float r=seed.w*6.283+(seed.y-.5)*3.4*k+sin(time*.2+seed.z*9.)*.12;rot=vec2(cos(r),sin(r));vec2 c=position.xy;q=(c*.5+.5)*.5+.5*floor(vec2(seed.y*2.,seed.z*2.));dirt=.32+.5*(1.-k)*(1.-k)*.5+.55*burst;a=smoothstep(0.,.05,k)*pow(1.-k,1.1)*(.62+.25*burst);
    vec4 v=modelViewMatrix*vec4(p,1.);v.xy+=vec2(c.x*rot.x-c.y*rot.y,c.x*rot.y+c.y*rot.x)*size;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform sampler2D map;uniform vec3 hazeC;uniform float night,power;varying vec2 q,rot;varying float k,a,dirt;void main(){vec4 t=texture2D(map,q);vec2 n=t.xy*2.-1.;n=vec2(n.x*rot.x-n.y*rot.y,n.x*rot.y+n.y*rot.x);float l=clamp(.5+.62*dot(n,vec2(-.5,.8))+.25*(t.z-.5),0.,1.);
    vec3 lit=mix(vec3(.90,.87,.84),vec3(.40,.36,.34),dirt),sh=mix(vec3(.40,.41,.45),vec3(.09,.08,.085),dirt),c=mix(sh,lit,l*l*.4+l*.6);c=mix(c,hazeC,.10+.28*k);c*=mix(1.,.13,night);c+=vec3(1.,.27,.05)*exp(-k*13.)*(.22+1.1*power+.5*night)*(1.-.6*l);gl_FragColor=vec4(c,t.a*a);${END}}` }), 2);

  /* ---------- fire ---------- */
  // tongues of fire in the crater: one picture that always looks at the camera
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, mouth: { value: mouth } }, vertexShader: 'uniform vec3 mouth;uniform float power;varying vec2 q;void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(mouth+vec3(0.,1.+7.*power,0.),1.);v.xy+=q*vec2(8.5,3.+8.5*power);gl_Position=projectionMatrix*v;}',
    fragmentShader: `uniform sampler2D tN;uniform float time,power,night;varying vec2 q;void main(){float h=q.y*.5+.5,n=texture2D(tN,vec2(q.x*.22,h*.3-time*.42)).g,m=texture2D(tN,vec2(q.x*.5+.3,h*.62-time*.95)).g,w=(1.-h)*(.62+.2*n);float x=abs(q.x+(n-.5)*.7*h);float f=smoothstep(w,w*.25,x)*smoothstep(.0,.07,h)*(1.-smoothstep(.55,1.,h+(m-.5)*.7));f*=.55+.9*m;f=clamp(f,0.,1.);vec3 c=mix(vec3(.75,.05,.004),mix(vec3(1.3,.26,.015),vec3(1.9,1.05,.2),smoothstep(.6,1.,f)),smoothstep(.12,.62,f));float o=min(1.,f*1.5)*min(1.,.25*night+1.3*power);gl_FragColor=vec4(c*o,o*.86);${END}}` })); flame.frustumCulled = false; flame.renderOrder = 3; all.add(flame);
  // glowing stones that are thrown out, fly in a curve and roll down
  const G = 11, sparks = many(420, (i, k) => k ? rnd() : i / 420, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, mouth: { value: mouth } }, vertexShader: `attribute vec4 seed;uniform vec3 mouth;uniform float age,last;varying vec2 q;varying float t,on;
    vec3 at(float t){float a=seed.y*6.283,o=.6+3.6*seed.z*seed.z,up=10.+9.5*pow(seed.w,.8);return mouth+vec3(cos(a)*o*t+t*.7,2.+up*t-${(G / 2).toFixed(1)}*t*t,sin(a)*o*t);}
    void main(){float round=2.9,b=seed.x*round,k=age-b;float turn=floor(k/round);t=k-turn*round;on=step(0.,k)*step(b+turn*round,last);vec3 p=at(t);vec4 v=modelViewMatrix*vec4(p,1.),w=modelViewMatrix*vec4(at(max(0.,t-.09)),1.);vec2 d=v.xy-w.xy;d=length(d)>.01?normalize(d):vec2(0.,1.);q=position.xy;float s=(.13+.34*seed.z*seed.y+.12*seed.w)*on;v.xy+=(d*q.y*(2.2+2.6*seed.w)+vec2(d.y,-d.x)*q.x)*s;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying float t,on;void main(){float f=smoothstep(1.,.1,length(q))*on*(1.-smoothstep(2.1,2.9,t));vec3 c=mix(vec3(1.9,1.05,.22),mix(vec3(1.3,.24,.012),vec3(.42,.03,.006),smoothstep(1.,2.5,t)),smoothstep(.15,1.,t));gl_FragColor=vec4(c*f,f*.9);${END}}` }), 4);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.35, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: 0xff5a1c, transparent: true, depthWrite: false, fog: false })); glow.position.set(X, top - .5, Z + 2); glow.renderOrder = 3; all.add(glow);
  let left = 0, long = 1, p = 0; flame.visible = true; sparks.visible = false;
  return {
    group: all, get power() { return p; },
    /** Throws out fire for some seconds. */
    erupt(secs = 6.5) { if (left > 0) return false; left = long = secs; U.age.value = 0; U.last.value = secs - 1.4; U.front.value = 0; sparks.visible = true; return true; },
    tick(dt, t) {
      left = max(0, left - dt); const run = long - left, want = left > 0 ? min(1, run / .35) * sm(0, 1.8, left) * (.8 + .2 * sin(run * 7.3) * sin(run * 3.1 + 1)) : 0; p += (want - p) * min(1, dt * 7); U.power.value = p; U.age.value += dt; U.front.value += dt * .042; if (U.age.value > U.last.value + 3) sparks.visible = false;
      U.phase.value = (U.phase.value + dt * (.03 + .012 * p)) % 1; const n = dark.value; glow.scale.set(20 + 26 * p, 12 + 22 * p, 1); glow.material.opacity = (.3 + .3 * n + .34 * p) * (.92 + .08 * sin(t * 5.3) * sin(t * 3.7));
    },
  };
}
