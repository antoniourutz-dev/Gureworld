import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const R = 0.22;
const smooth = THREE.MathUtils.smoothstep;
/** Surface of the face for a direction: round skull, full cheeks, soft chin, small nose. */
export function facePoint(d: THREE.Vector3, out = new THREE.Vector3()) {
  const { x, y, z } = d;
  const front = Math.max(0, z);
  let r = R;
  r += 0.014 * smooth(y, 0.1, 0.9);
  const jaw = smooth(-y, 0.18, 0.95);
  const cheek = Math.exp(-(((y + 0.3) / 0.24) ** 2)) * Math.exp(-(((Math.abs(x) - 0.56) / 0.3) ** 2)) * front;
  const nose = Math.exp(-(((y + 0.13) / 0.06) ** 2) - (x / 0.062) ** 2) * front;
  const socket = Math.exp(-(((y - 0.02) / 0.2) ** 2) - ((Math.abs(x) - 0.38) / 0.2) ** 2) * front;
  r += 0.011 * cheek + 0.017 * nose - 0.006 * socket;
  out.set(x * r * (1 - 0.2 * jaw), y * r * (1 + 0.02 * jaw), z * r * (z > 0 ? 0.985 - 0.05 * jaw : 0.96));
  return out;
}
const dir = (yaw: number, pitch: number) => new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));

let skull: THREE.BufferGeometry | null = null;
/** White where the skin colour applies, warmer on cheeks, nose and ears. */
export function headGeometry() {
  if (skull) return skull;
  const g = new THREE.SphereGeometry(1, 56, 42);
  const p = g.attributes.position,
    v = new THREE.Vector3(),
    q = new THREE.Vector3();
  const paint = (geo: THREE.BufferGeometry, f: (d: THREE.Vector3) => number) => {
    const c = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < geo.attributes.position.count; i++) {
      const k = f(v.fromBufferAttribute(geo.attributes.position, i));
      c.set([1, 1 - 0.3 * k, 1 - 0.26 * k], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  };
  paint(g, (d) => {
    const a = Math.exp(-(((d.y + 0.27) / 0.13) ** 2) - ((Math.abs(d.x) - 0.6) / 0.17) ** 2) * (d.z > 0 ? 1 : 0);
    const n = Math.exp(-(((d.y + 0.13) / 0.07) ** 2) - (d.x / 0.08) ** 2) * (d.z > 0 ? 0.32 : 0);
    return Math.min(1, a * 0.85 + n);
  });
  for (let i = 0; i < p.count; i++) {
    facePoint(v.fromBufferAttribute(p, i).normalize(), q);
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  const ears = [-1, 1].map((s) => {
    const e = new THREE.SphereGeometry(1, 16, 12);
    paint(e, (d) => (d.z > 0 && Math.hypot(d.x, d.y) < 0.6 ? 0.6 : 0.12));
    e.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(s * 0.207, -0.018, -0.006), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * 0.5, s * -0.12)), new THREE.Vector3(0.026, 0.046, 0.033)));
    return e;
  });
  skull = mergeGeometries([g, ...ears])!;
  return skull;
}
/** A small patch that hugs the face, with the picture of an eye or a mouth on it. */
function patch(yaw: number, pitch: number, w: number, h: number, lift: number, flip = false) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 10);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = facePoint(dir(yaw + p.getX(i) * w, pitch + p.getY(i) * h));
    v.multiplyScalar(1 + lift / R);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  if (flip) for (let i = 0; i < g.attributes.uv.count; i++) g.attributes.uv.setX(i, 1 - g.attributes.uv.getX(i));
  g.computeVertexNormals();
  return g;
}
export const eyeGeometry = [-1, 1].map((s) => patch(s * 0.395, 0.012, 0.46, 0.5, 0.0035, s < 0));
export const mouthGeometry = patch(0, -0.45, 0.62, 0.34, 0.003);
export const browGeometry = [-1, 1].map((s) => {
  const pts = [-0.17, -0.06, 0.06, 0.17].map((k, i) => facePoint(dir(s * 0.4 + k * s, 0.4 + [0, 0.035, 0.038, -0.005][i])).multiplyScalar(1.018));
  return lockGeometry(pts, 0.0125, 0.007, 0.35, 6, 14);
});

function eyeTexture(color: string, lashes: boolean) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  const shape = () => {
    g.beginPath();
    g.moveTo(44, 150);
    g.bezierCurveTo(48, 74, 92, 44, 136, 46);
    g.bezierCurveTo(186, 48, 214, 92, 212, 146);
    g.bezierCurveTo(206, 198, 170, 216, 130, 216);
    g.bezierCurveTo(84, 216, 50, 196, 44, 150);
    g.closePath();
  };
  g.save();
  shape();
  g.clip();
  g.fillStyle = '#fffefb';
  g.fillRect(0, 0, 256, 256);
  const col = new THREE.Color(color);
  const dark = '#' + col.clone().multiplyScalar(0.32).getHexString(),
    light = '#' + col.clone().lerp(new THREE.Color('#ffffff'), 0.42).getHexString();
  const cx = 124,
    cy = 134;
  g.fillStyle = dark;
  g.beginPath();
  g.ellipse(cx, cy, 63, 78, 0, 0, 7);
  g.fill();
  const iris = g.createLinearGradient(0, cy - 78, 0, cy + 78);
  iris.addColorStop(0, dark);
  iris.addColorStop(0.42, color);
  iris.addColorStop(1, light);
  g.fillStyle = iris;
  g.beginPath();
  g.ellipse(cx, cy, 56, 71, 0, 0, 7);
  g.fill();
  g.strokeStyle = light;
  g.globalAlpha = 0.4;
  g.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 39);
    g.lineTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 64);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.fillStyle = '#12141c';
  g.beginPath();
  g.ellipse(cx, cy, 26, 36, 0, 0, 7);
  g.fill();
  const shade = g.createLinearGradient(0, 40, 0, 120);
  shade.addColorStop(0, '#1b2440c0');
  shade.addColorStop(1, '#1b244000');
  g.fillStyle = shade;
  g.fillRect(0, 0, 256, 140);
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.ellipse(cx - 24, cy - 34, 18, 23, -0.3, 0, 7);
  g.fill();
  g.globalAlpha = 0.85;
  g.beginPath();
  g.ellipse(cx + 26, cy + 34, 9, 11, 0, 0, 7);
  g.fill();
  g.restore();
  // Upper lid, thick at the outer corner
  g.strokeStyle = '#231a1c';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = lashes ? 15 : 11;
  g.beginPath();
  g.moveTo(42, 146);
  g.bezierCurveTo(48, 72, 92, 42, 136, 44);
  g.bezierCurveTo(186, 46, 216, 92, 214, 138);
  g.stroke();
  if (lashes) {
    g.lineWidth = 10;
    for (const [a, b, x, y] of [[210, 122, 240, 100], [198, 88, 226, 62], [176, 62, 194, 36]]) {
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo((a + x) / 2 + 5, (b + y) / 2 + 7, x, y);
      g.stroke();
    }
  }
  g.lineWidth = 4;
  g.strokeStyle = '#6d4438';
  g.beginPath();
  g.moveTo(84, 212);
  g.quadraticCurveTo(130, 224, 172, 208);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const eyeCache = new Map<string, THREE.MeshBasicMaterial | THREE.MeshStandardMaterial>();
export function eyeMaterial(color: string, lashes: boolean) {
  const k = color + lashes;
  let m = eyeCache.get(k);
  if (!m) eyeCache.set(k, (m = new THREE.MeshStandardMaterial({ map: eyeTexture(color, lashes), transparent: true, roughness: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
  return m;
}
export const mouths = { smile: 0, open: 1, oh: 2, talk: 3 } as const;
export type Mouth = keyof typeof mouths;
let lips: THREE.CanvasTexture | null = null;
/** Four mouths in a row. Each person moves their own copy of the texture window. */
export function mouthMaterial() {
  if (!lips) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const g = c.getContext('2d')!;
    g.lineCap = 'round';
    g.strokeStyle = '#7c3436';
    const at = (i: number, f: () => void) => {
      g.save();
      g.translate(i * 128 + 64, 46);
      f();
      g.restore();
    };
    at(0, () => {
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(-29, -8);
      g.quadraticCurveTo(0, 21, 29, -8);
      g.stroke();
    });
    const open = (w: number, h: number) => {
      g.fillStyle = '#7a2230';
      g.beginPath();
      g.moveTo(-w, -12);
      g.quadraticCurveTo(0, -4, w, -12);
      g.quadraticCurveTo(w * 0.72, h, 0, h);
      g.quadraticCurveTo(-w * 0.72, h, -w, -12);
      g.closePath();
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = '#ffffff';
      g.fillRect(-w, -14, w * 2, 15);
      g.fillStyle = '#ee7d86';
      g.beginPath();
      g.ellipse(0, h, w * 0.52, h * 0.5, 0, 0, 7);
      g.fill();
      g.restore();
      g.lineWidth = 5;
      g.stroke();
    };
    at(1, () => open(36, 32));
    at(2, () => {
      g.fillStyle = '#7a2230';
      g.beginPath();
      g.ellipse(0, 4, 13, 17, 0, 0, 7);
      g.fill();
      g.lineWidth = 5;
      g.stroke();
    });
    at(3, () => open(24, 18));
    lips = new THREE.CanvasTexture(c);
    lips.colorSpace = THREE.SRGBColorSpace;
  }
  const map = lips.clone();
  map.repeat.x = 0.25;
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
}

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
export type Hair = 'short' | 'bob' | 'long' | 'long_fringe' | 'ponytail' | 'curly' | 'braids' | 'bun' | 'pigtails' | 'spiky' | 'afro' | 'crest';
const hairs = new Map<Hair, THREE.BufferGeometry>();
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Scalp shell with combed grooves. `edge` lowers the hairline towards the back. */
function cap(size = 1.07): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 108, 26, 0, Math.PI * 2, 0, Math.PI * 0.66);
  const p = g.attributes.position,
    c = new Float32Array(p.count * 3),
    v = new THREE.Vector3(),
    q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    // Lift the front edge above the forehead.
    if (v.z > 0.1 && v.y < 0.52 + 0.1 * Math.abs(v.x)) v.y = Math.max(v.y, Math.min(0.62, 0.62 * smooth(v.z, 0.05, 0.6)));
    v.normalize();
    facePoint(v, q);
    const a = Math.atan2(v.x, v.z),
      groove = Math.sin(a * 18) * 0.5 + 0.5;
    q.multiplyScalar(size + groove * 0.012);
    p.setXYZ(i, q.x, q.y, q.z);
    const band = Math.exp(-(((v.y - 0.66) / 0.13) ** 2)) * 0.3;
    const k = 0.74 + groove * 0.16 + band;
    c.set([k, k, k], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  return g;
}
/** A lock that starts on the scalp at yaw/pitch and passes through the given points. */
const root = (yaw: number, pitch: number, k = 1.08) => facePoint(dir(yaw, pitch)).multiplyScalar(k);
function fringe(kind: 'swept' | 'straight' | 'boy') {
  const out: THREE.BufferGeometry[] = [];
  if (kind === 'straight')
    for (let i = -4; i <= 4; i++) {
      const y = i * 0.19;
      out.push(lockGeometry([root(y * 0.72, 1.05), root(y * 0.94, 0.72, 1.13), root(y, 0.42, 1.13), root(y * 1.02, 0.25 + 0.02 * (i % 2), 1.075)], 0.031, 0.015, 0.78));
    }
  else if (kind === 'swept')
    for (let i = 0; i < 8; i++) {
      // Side parting: locks fall both ways from above the left eye.
      const part = -0.34,
        s = i < 3 ? -1 : 1,
        k = i < 3 ? i / 2 : (i - 3) / 4;
      const end = part + s * (0.3 + k * (s < 0 ? 0.68 : 1.08));
      out.push(lockGeometry([root(part + s * 0.05, 1.12 - k * 0.1), root(part + (end - part) * 0.45, 0.88 - k * 0.04, 1.14), root(end * 0.92, 0.55 - k * 0.1, 1.145), root(end, 0.3 - k * 0.42, 1.09)], 0.037, 0.018, 0.55));
    }
  else
    for (let i = 0; i < 8; i++) {
      const y = -0.86 + i * 0.245;
      const lift = 1.17 + 0.03 * Math.sin(i * 2.1);
      out.push(lockGeometry([root(y * 0.55 - 0.2, 1.18), root(y * 0.8, 0.86, lift + 0.02), root(y + 0.05, 0.6, lift), root(y + 0.17, 0.36 + 0.05 * (i % 3), 1.1)], 0.036, 0.021, 0.42));
    }
  return out;
}
export function hairGeometry(kind: Hair) {
  const old = hairs.get(kind);
  if (old) return old;
  const parts = [cap(kind === 'curly' ? 1.04 : 1.07)];
  const side = (list: [number, number, number, number][], w: number, t: number, tip = 0.6) => {
    for (const s of [-1, 1]) parts.push(lockGeometry(list.map(([x, y, z]) => V(x * s, y, z)), w, t, tip, 8, 14));
  };
  if (kind === 'long' || kind === 'long_fringe') {
    parts.push(...fringe(kind === 'long' ? 'swept' : 'straight'));
    for (let i = 0; i < 11; i++) {
      const k = (i - 5) / 5,
        a = Math.PI + k * 1.42;
      const x = Math.sin(a),
        z = Math.cos(a);
      const len = 0.6 - Math.abs(k) * 0.1 + ((i * 7) % 3) * 0.018,
        wave = kind === 'long' ? 0.018 : 0.005;
      parts.push(
        lockGeometry(
          [
            root(a, 0.75),
            V(x * 0.262, 0.02, z * 0.262 - 0.01),
            V(x * 0.262 + wave * Math.sin(i), -0.18, z * 0.272 - 0.03),
            V(x * 0.232 - wave * Math.sin(i * 2), -0.36, z * 0.262 - 0.05),
            V(x * 0.196 + wave * 1.4 * Math.sin(i * 1.7), -len, z * 0.226 - 0.05),
          ],
          0.05,
          0.026,
          0.62,
          9,
          18,
          V(x, 0.1, z),
        ),
      );
    }
    side([[0.165, 0.14, 0.12, 0], [0.225, 0.02, 0.075, 0], [0.226, -0.13, 0.072, 0], [0.205, -0.31, 0.1, 0]], 0.034, 0.018, 0.5);
    side([[0.18, 0.12, 0.07, 0], [0.24, -0.02, 0.02, 0], [0.24, -0.2, 0.01, 0], [0.215, -0.42, 0.02, 0]], 0.04, 0.021, 0.6);
  }
  if (kind === 'bob') {
    parts.push(...fringe('swept'));
    for (let i = 0; i < 13; i++) {
      const k = (i - 6) / 6,
        a = Math.PI + k * 1.95,
        x = Math.sin(a),
        z = Math.cos(a);
      parts.push(lockGeometry([root(a, 0.72), V(x * 0.258, 0.03, z * 0.256), V(x * 0.274, -0.11, z * 0.268), V(x * 0.25, -0.215, z * 0.24), V(x * 0.2, -0.245 - (i % 2) * 0.012, z * 0.19)], 0.043, 0.024, 0.72, 9, 14, V(x, 0.15, z)));
    }
  }
  if (kind === 'short') {
    parts.push(...fringe('boy'));
    // Short layers of uneven spikes, tighter at the nape
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 13; i++) {
        const j = Math.sin(row * 7.1 + i * 3.7),
          a = Math.PI + ((i - 6) / 6) * (1.86 - row * 0.05) + (row % 2) * 0.13,
          top = 1.06 - row * 0.36 + j * 0.05,
          out = 1.13 - row * 0.012;
        parts.push(lockGeometry([root(a - j * 0.05, top + 0.16), root(a + j * 0.05, top - 0.12, out), root(a + j * 0.13, top - 0.36, out + 0.015), root(a + j * 0.24, top - 0.58 - j * 0.06, 1.1 - row * 0.012)], 0.029, 0.013, 0.32, 7, 9));
      }
    // A cowlick that will not lie flat
    parts.push(lockGeometry([V(0.02, 0.2, -0.05), V(0.03, 0.275, -0.075), V(0.075, 0.315, -0.06), V(0.12, 0.305, -0.02)], 0.024, 0.014, 0.3));
    side([[0.175, 0.13, 0.09, 0], [0.222, 0.06, 0.075, 0], [0.222, -0.02, 0.066, 0], [0.205, -0.085, 0.07, 0]], 0.03, 0.014, 0.4);
  }
  if (kind === 'ponytail') {
    parts.push(...fringe('swept'));
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) / 3;
      parts.push(lockGeometry([V(0, 0.16, -0.2), V(s * 0.05, 0.2, -0.31), V(s * 0.085, 0.06, -0.39), V(s * 0.08, -0.14, -0.375), V(s * 0.04, -0.34 + Math.abs(s) * 0.06, -0.33)], 0.044, 0.03, 0.5, 8, 16, V(s, 0.2, -1)));
    }
    side([[0.17, 0.12, 0.1, 0], [0.224, 0.0, 0.075, 0], [0.216, -0.14, 0.09, 0]], 0.022, 0.012, 0.4);
  }
  if (kind === 'braids') {
    parts.push(...fringe('straight'));
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const b = new THREE.SphereGeometry(1, 12, 10);
        const c = new Float32Array(b.attributes.position.count * 3).fill(i % 2 ? 1.05 : 0.88);
        b.setAttribute('color', new THREE.BufferAttribute(c, 3));
        b.deleteAttribute('uv');
        b.applyMatrix4(new THREE.Matrix4().compose(V(s * (0.225 - i * 0.004), -0.08 - i * 0.068, -0.03 + i * 0.012), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, i % 2 ? 0.4 : -0.4)), V(0.047 - i * 0.003, 0.048, 0.044 - i * 0.002)));
        parts.push(b);
      }
  }
  if (kind === 'bun') {
    parts.push(...fringe('swept'));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283;
      parts.push(lockGeometry([V(0, 0.15, -0.21), V(Math.cos(a) * 0.075, 0.16 + Math.sin(a) * 0.075, -0.24), V(Math.cos(a + 0.9) * 0.082, 0.16 + Math.sin(a + 0.9) * 0.082, -0.3), V(Math.cos(a + 1.8) * 0.03, 0.16 + Math.sin(a + 1.8) * 0.03, -0.335)], 0.036, 0.024, 0.75, 8, 10, V(Math.cos(a), Math.sin(a), -0.6)));
    }
    side([[0.17, 0.12, 0.1, 0], [0.226, 0.02, 0.07, 0], [0.214, -0.1, 0.08, 0]], 0.02, 0.011, 0.35);
  }
  if (kind === 'pigtails') {
    parts.push(...fringe('straight'));
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const k = (i - 2.5) / 2.5;
        parts.push(lockGeometry([V(s * 0.215, 0.1, -0.04 + k * 0.012), V(s * 0.275, 0.115 + Math.abs(k) * -0.01, -0.045 + k * 0.03), V(s * 0.325, 0.06, -0.05 + k * 0.06), V(s * 0.35, -0.05, -0.045 + k * 0.08), V(s * 0.34, -0.18, -0.03 + k * 0.078), V(s * 0.3, -0.31 + Math.abs(k) * 0.05, k * 0.045)], 0.043, 0.032, 0.5, 8, 20, V(s, 0.9, k)));
      }
  }
  if (kind === 'spiky')
    for (let i = 0; i < 46; i++) {
      const y = 1 - ((i + 0.5) / 46) * 1.22,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.2 && d.y < 0.42) continue;
      const b = facePoint(d).multiplyScalar(1.02),
        up = d.clone().add(V(0, 0.7, d.z > 0 ? 0.35 : -0.15)).normalize(),
        len = 0.1 + 0.05 * Math.abs(Math.sin(i * 1.7));
      parts.push(lockGeometry([b, b.clone().addScaledVector(d, len * 0.45), b.clone().addScaledVector(d, len * 0.5).addScaledVector(up, len * 0.75)], 0.045, 0.032, 0.12, 7, 9, up.clone().cross(V(0.3, 0.1, 1))));
    }
  if (kind === 'crest') {
    for (let i = 0; i < 13; i++) {
      const p = 0.62 + i * 0.19,
        at = facePoint(V(0, Math.sin(p), Math.cos(p))).multiplyScalar(1.03),
        n = at.clone().normalize();
      for (const s of [-1, 0, 1]) parts.push(lockGeometry([at.clone().add(V(s * 0.032, 0, 0)), at.clone().addScaledVector(n, 0.09).add(V(s * 0.024, 0.01, 0)), at.clone().addScaledVector(n, 0.185 - Math.abs(i - 5) * 0.007).add(V(s * 0.01, 0.02, -0.035))], 0.034, 0.03, 0.2, 7, 9, V(1, 0, 0.2)));
    }
  }
  if (kind === 'afro') {
    // Many small tufts, so the outline is soft and the face stays open
    const v = new THREE.Vector3();
    for (let i = 0; i < 150; i++) {
      const y = 1 - ((i + 0.5) / 150) * 1.55,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.3 && d.y < 0.5) continue;
      if (d.z > 0 && d.y < 0.05) continue;
      const tuft = new THREE.SphereGeometry(0.068 + 0.012 * Math.sin(i * 5.1), 14, 10),
        at = d.clone().multiply(V(0.268, 0.262, 0.262)).add(V(0, 0.062, -0.035)),
        c = new Float32Array(tuft.attributes.position.count * 3);
      for (let k = 0; k < tuft.attributes.position.count; k++) {
        v.fromBufferAttribute(tuft.attributes.position, k);
        const out = v.dot(d) / 0.07,
          grain = Math.sin(v.x * 190 + i) * Math.sin(v.y * 180) * Math.sin(v.z * 185 + i);
        v.multiplyScalar(1 + grain * 0.07);
        tuft.attributes.position.setXYZ(k, v.x + at.x, v.y + at.y, v.z + at.z);
        const shade = 0.72 + Math.max(0, out) * 0.24 + grain * 0.16;
        c.set([shade, shade, shade], k * 3);
      }
      tuft.setAttribute('color', new THREE.BufferAttribute(c, 3));
      parts.push(tuft);
    }
  }
  if (kind === 'curly')
    for (let i = 0; i < 60; i++) {
      const y = 1 - (i + 0.5) / 60 * 1.32,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y));
      const d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.25 && d.y < 0.46) continue;
      const at = facePoint(d).multiplyScalar(1.12),
        u = V(-d.z, 0.4, d.x).normalize();
      const pts = Array.from({ length: 6 }, (_, k) => at.clone().addScaledVector(u, Math.sin(k * 1.35) * 0.04).addScaledVector(d, 0.02 + k * 0.007).add(V(Math.cos(k * 1.35) * 0.03, -k * 0.011, 0)));
      parts.push(lockGeometry(pts, 0.025, 0.021, 0.8, 7, 12));
    }
  const g = mergeGeometries(parts.map((x) => (x.deleteAttribute('uv'), x)))!;
  parts.forEach((x) => x.dispose());
  hairs.set(kind, g);
  return g;
}
