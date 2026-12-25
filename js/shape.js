// Small modelling kit for the volcano, the flying reptiles and the little animals: nets of points with a colour for each point.
import * as THREE from './vendor/three.js';
const { sin, cos, PI, hypot } = Math;
export class Shape {
  p = []; c = []; e = []; i = [];
  /** A net of nu x nv points. fn(u, v) -> [x, y, z], col(u, v) -> [r, g, b], ex(u, v) -> four numbers for the shader. round: the sides in the direction u are joined. */
  net(nu, nv, fn, col, ex = () => [0, 0, 0, 0], round = false) {
    const at = this.p.length / 3, w = round ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { const u = i / nu, v = j / nv; this.p.push(...fn(u, v)); this.c.push(...col(u, v)); this.e.push(...ex(u, v)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at + j * w + i, b = at + j * w + (i + 1) % w; this.i.push(a, a + w, b, b, a + w, b + w - 0); } return this;
  }
  /** A pipe along the points. rs: thickness at every point, a number or [up, across]. */
  pipe(pts, rs, col, ex, n = 8) {
    const m = pts.length - 1, at = v => { const f = Math.min(m - 1e-6, v * m), k = f | 0, t = f - k; return [k, t]; }, mixed = (v, l) => { const [k, t] = at(v); return l[k].map((q, i) => q + (l[k + 1][i] - q) * t); }, R = rs.map(r => Array.isArray(r) ? r : [r, r]);
    return this.net(n, m, (u, v) => {
      const k = Math.round(v * m), p = pts[k], a = pts[Math.max(0, k - 1)], b = pts[Math.min(m, k + 1)]; let d = b.map((q, i) => q - a[i]); const l = hypot(...d) || 1; d = d.map(q => q / l);
      let s = Math.abs(d[1]) > .95 ? [1, 0, 0] : [d[2], 0, -d[0]]; const sl = hypot(...s); s = s.map(q => q / sl); const h = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], c = cos(u * 2 * PI), q = sin(u * 2 * PI), r = mixed(v, R); return p.map((o, i) => o - h[i] * r[0] * c + s[i] * r[1] * q);
    }, col, ex, true);
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('ex', new THREE.Float32BufferAttribute(this.e, 4)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const C = new THREE.Color();
export const rgb = (hex, k = 1) => { C.set(hex); return [C.r * k, C.g * k, C.b * k]; };
export const blend = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
