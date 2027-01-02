import * as THREE from 'three';

export type Hair = 'short' | 'bob' | 'long' | 'long_fringe' | 'ponytail' | 'curly' | 'braids' | 'bun' | 'pigtails' | 'spiky' | 'afro' | 'crest' | 'buzz' | 'fade' | 'quiff' | 'curtain' | 'sidepart' | 'topcurls' | 'mullet' | 'surfer' | 'samurai' | 'dreads' | 'pixie' | 'wavy' | 'sidebraid' | 'spacebuns' | 'halfup';
/** One lock of hair: a flat ribbon with body that follows a curve and thins to a point. */
export function lockGeometry(points: THREE.Vector3[], width: number, thick: number, tipAt = 0.55, seg = 8, rows = 12, outward?: THREE.Vector3) {
  const curve = new THREE.CatmullRomCurve3(points);
  const p: number[] = [],
    c: number[] = [],
    idx: number[] = [];
  const t = new THREE.Vector3(),
    n = new THREE.Vector3(),
    b = new THREE.Vector3(),
    at = new THREE.Vector3();
  for (let r = 0; r <= rows; r++) {
    const k = r / rows;
    curve.getPoint(k, at);
    curve.getTangent(k, t);
    n.copy(outward ?? at).normalize();
    b.crossVectors(t, n).normalize();
    n.crossVectors(b, t).normalize();
    const taper = (k < 0.12 ? 0.62 + k * 3.2 : 1) * (k > tipAt ? Math.sqrt(Math.max(0, 1 - ((k - tipAt) / (1 - tipAt)) ** 2)) : 1);
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2,
        x = Math.cos(a) * width * Math.max(0.03, taper),
        y = Math.sin(a) * thick * Math.max(0.05, taper);
      p.push(at.x + b.x * x + n.x * y, at.y + b.y * x + n.y * y, at.z + b.z * x + n.z * y);
      // Darker near the scalp and in the gaps, with a soft band of shine
      const shine = Math.exp(-(((k - 0.3) / 0.12) ** 2)) * 0.32;
      const v = 0.78 + 0.22 * Math.max(0, Math.sin(a)) + shine * Math.max(0, Math.sin(a)) - (k < 0.1 ? 0.1 : 0) + k * 0.07;
      c.push(v, v, v);
    }
  }
  for (let r = 0; r < rows; r++)
    for (let j = 0; j < seg; j++) {
      const a = r * seg + j,
        q = r * seg + ((j + 1) % seg);
      idx.push(a, a + seg, q, q, a + seg, q + seg);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
