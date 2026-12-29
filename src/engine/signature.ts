import * as THREE from 'three';

/** Light a piece gives off, as a share of its own colour. */
export function glowOf(m: THREE.MeshStandardMaterial) {
  if (!m.emissive || !m.emissiveIntensity) return 0;
  const e = m.emissive,
    c = m.color,
    k = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
  return Math.min(24, ((e.r * 0.3 + e.g * 0.59 + e.b * 0.11) * m.emissiveIntensity) / Math.max(0.02, k));
}
/** Lets every piece of a batch keep its own glow, stored where the opacity would go. */
export function glowing<M extends THREE.Material>(m: M) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * max(0.0, vColor.a - 1.0);').replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb;');
  };
  m.customProgramCacheKey = () => 'batch-glow';
  return m;
}
/** Finish of the surface in a few steps, so that nearly equal materials meet. */
export const rough = (n: number) => (n < 0.36 ? 0.3 : n < 0.66 ? 0.55 : 0.85);
export const metal = (n: number) => (n < 0.3 ? 0.04 : 0.7);
/** Meshes that share this text can be drawn together. Colour and glow stay out: each piece keeps its own. Null when it has to be drawn alone. */
export function signature(mesh: THREE.Mesh): string | null {
  const m = mesh.material as THREE.MeshStandardMaterial;
  if (Array.isArray(m) || !m.visible || m.transparent || m.alphaTest > 0 || m.vertexColors || m.wireframe) return null;
  const kind = m.type;
  if (kind !== 'MeshStandardMaterial' && kind !== 'MeshBasicMaterial' && kind !== 'MeshLambertMaterial') return null;
  // A material with its own shader cannot be mixed with the rest.
  if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return null;
  if (m.displacementMap || m.emissiveMap || m.alphaMap || m.envMap) return null;
  if (mesh.renderOrder || mesh.customDepthMaterial || !mesh.frustumCulled) return null;
  const maps = [m.map, m.normalMap, m.bumpMap, m.roughnessMap, m.metalnessMap, m.aoMap].map((x) => x?.uuid ?? '').join();
  // Light of another colour than the piece itself needs its own material.
  const e = m.emissive,
    tinted = e && m.emissiveIntensity > 0 && e.getHex() ? hueGap(e, m.color) > 0.22 : false;
  return [kind[4], maps, m.side, kind === 'MeshStandardMaterial' ? rough(m.roughness) + ',' + metal(m.metalness) : '', tinted ? e.getHexString() + m.emissiveIntensity.toFixed(1) : '', +m.flatShading, +(m.fog ?? true), +m.toneMapped, +m.depthWrite, +m.depthTest, +m.polygonOffset, +mesh.castShadow].join('|');
}
function hueGap(a: THREE.Color, b: THREE.Color) {
  const p = Math.max(a.r, a.g, a.b, 0.001),
    q = Math.max(b.r, b.g, b.b, 0.001);
  return Math.max(Math.abs(a.r / p - b.r / q), Math.abs(a.g / p - b.g / q), Math.abs(a.b / p - b.b / q));
}
const biggest = 7000;
/** Shapes that are too big or carry unusual data stay on their own. */
export function batchable(g: THREE.BufferGeometry) {
  const p = g.attributes.position;
  return !!p && p.itemSize === 3 && p.count > 0 && p.count <= biggest && !Object.keys(g.morphAttributes).length && !(g as THREE.InstancedBufferGeometry).isInstancedBufferGeometry && g.drawRange.start === 0 && g.drawRange.count === Infinity;
}
/** Same three attributes and an index for every shape, as the batch needs. */
export function uniform(g: THREE.BufferGeometry) {
  const out = new THREE.BufferGeometry(),
    p = g.attributes.position,
    n = p.count;
  const copy = (name: string, size: number) => {
    const a = g.attributes[name],
      to = new Float32Array(n * size);
    if (a) for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) to[i * size + k] = a.getComponent(i, k);
    return new THREE.BufferAttribute(to, size);
  };
  out.setAttribute('position', copy('position', 3));
  out.setIndex(g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i));
  if (g.attributes.normal) out.setAttribute('normal', copy('normal', 3));
  else out.computeVertexNormals();
  out.setAttribute('uv', copy('uv', 2));
  return out;
}
