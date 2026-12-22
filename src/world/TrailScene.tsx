import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import type { WorldRuntimeState } from './RuntimeBridge';
import type { SceneId } from '../types/world';
import { friends, indexOfRun, nests, pads, worlds, type Atlas, type Run } from '../systems/Atlas';
type Runtime = MutableRefObject<WorldRuntimeState>;
const PI = Math.PI;

function Gem({ color = '#ffdb63', size = 1 }: { color?: string; size?: number }) {
  const geo = useMemo(() => {
    const profile = new T.Shape();
    for (let j = 0; j <= 10; j++) {
      const a = (PI * j) / 5,
        r = j % 2 ? 0.44 : 1;
      const x = r * Math.sin(a),
        y = r * Math.cos(a);
      if (!j) profile.moveTo(x, y);
      else profile.lineTo(x, y);
    }
    return new T.ExtrudeGeometry(profile, {
      depth: 0.23,
      bevelSegments: 2,
      bevelThickness: 0.13,
      bevelSize: 0.09,
    }).center();
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} scale={size}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.55}
        metalness={0.24}
        roughness={0.24}
      />
    </mesh>
  );
}

function Familiar({ i, rt, finale, reveal }: { i: number; rt: Runtime; finale: boolean; reveal: boolean }) {
  const { mark, color, trim } = friends[i];
  const root = useRef<T.Group>(null),
    face = useRef<T.Group>(null),
    lids = useRef<T.Group>(null),
    wings = useRef<T.Group>(null),
    ears = useRef<T.Group>(null);
  const goal = useMemo(() => new T.Vector3(), []);
  const flying = mark === 'owl' || mark === 'star' || mark === 'leaf';
  useFrame(({ clock }, delta) => {
    const r = rt.current,
      g = root.current!,
      p = r.playerPos,
      t = clock.elapsedTime + i * 0.86,
      dt = Math.min(0.09, delta);
    g.visible = !r.closeUp && r.festivalStart === null;
    if (!g.visible) return;
    const beat = Math.sin(t * (r.isMoving ? 10 : 4.2)),
      hop = Math.abs(beat) * (mark === 'rabbit' ? 0.38 : 0.21);
    const yaw = r.cameraYaw;
    if (reveal) {
      const x = finale ? [-1.19, -0.84, -0.51, 0.51, 0.84, 1.19][i] : -0.8;
      goal.set(x, finale ? 1.19 + (i % 2) * 0.73 + beat * 0.06 : 1.28 + beat * 0.07, 8.06);
    } else {
      const side = r.playerYaw + 1.93;
      goal.set(
        p.x + 1.35 * Math.sin(side),
        p.y + (flying || r.hoverboardActive ? 1.32 + beat * 0.11 : 0.53 + (r.isMoving ? hop : 0.018 * beat)),
        p.z + 1.35 * Math.cos(side),
      );
    }
    if (reveal || g.position.distanceToSquared(goal) > 14) g.position.copy(goal);
    else g.position.lerp(goal, 1 - Math.exp(-dt * (r.isMoving ? 8 : 4.8)));
    const target = reveal ? 0 : r.isMoving ? r.playerYaw : yaw + 0.23 * Math.sin(t * 1.6);
    const diff = target - g.rotation.y;
    g.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 8));
    g.rotation.z = 0.065 * Math.sin(t * 2.7);
    face.current!.rotation.x = r.isMoving ? 0.1 * beat : 0.05 * Math.sin(t * 2);
    lids.current!.scale.y = Math.abs(Math.cos(t * 0.98)) < 0.055 ? 0.08 : 1;
    wings.current!.children.forEach(
      (wing, j) =>
        (wing.rotation.z = (j ? 1 : -1) * (0.46 + Math.sin(t * (flying ? 9 : 4)) * (flying ? 0.43 : 0.13))),
    );
    ears.current!.rotation.x = 0.08 + beat * (r.isMoving ? 0.18 : 0.04);
  });
  return (
    <group ref={root} scale={finale ? 0.57 : reveal ? 0.83 : 0.76}>
      <mesh position={[0, -0.18, 0]} castShadow>
        <sphereGeometry args={[0.36, 20, 14]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, -0.21, 0.159]} scale={[1, 1, 0.69]}>
        <sphereGeometry args={[0.278, 16, 12]} />
        <meshStandardMaterial color="#fff4d7" />
      </mesh>
      <group ref={wings}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.29, -0.09, 0]}>
            <mesh
              position={[s * (flying ? 0.19 : 0.06), -0.096, 0]}
              scale={[flying ? 1.86 : 0.85, 1.27, 0.64]}
            >
              <sphereGeometry args={[0.136, 12, 10]} />
              <meshStandardMaterial color={trim} />
            </mesh>
          </group>
        ))}
      </group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.14, -0.47, 0.083]} scale={[1, 0.73, 1.36]}>
          <sphereGeometry args={[0.105, 12, 8]} />
          <meshStandardMaterial color={trim} />
        </mesh>
      ))}
      <group ref={face} position={[0, 0.18, 0]}>
        <mesh castShadow scale={[1, 0.93, 0.91]}>
          <sphereGeometry args={[0.43, 24, 16]} />
          <meshStandardMaterial color={color} roughness={0.54} />
        </mesh>
        <group ref={ears}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.23, 0.26, 0]} rotation={[0, 0, -s * 0.35]}>
              {mark === 'rabbit' || mark === 'leaf' ? (
                <mesh position={[0, 0.141, 0]} scale={[0.82, mark === 'rabbit' ? 2.29 : 1.44, 0.52]}>
                  <sphereGeometry args={[0.143, 16, 10]} />
                  <meshStandardMaterial color={mark === 'leaf' ? trim : color} />
                </mesh>
              ) : (
                <mesh position={[0, 0.078, 0]}>
                  <coneGeometry args={[0.195, mark === 'owl' ? 0.28 : 0.43, 6]} />
                  <meshStandardMaterial color={color} />
                </mesh>
              )}
              <mesh position={[0, 0.114, 0.072]} scale={[0.52, mark === 'rabbit' ? 1.9 : 0.93, 0.27]}>
                <sphereGeometry args={[0.09, 10, 9]} />
                <meshStandardMaterial color={trim} />
              </mesh>
            </group>
          ))}
        </group>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.135, -0.107, 0.239]} scale={[1, 0.77, 0.59]}>
              <sphereGeometry args={[0.214, 16, 12]} />
              <meshStandardMaterial color="#fff3d3" />
            </mesh>
            {mark === 'owl' && (
              <mesh position={[s * 0.164, 0.022, 0.292]}>
                <sphereGeometry args={[0.165, 14, 12]} />
                <meshStandardMaterial color="#fff4cf" />
              </mesh>
            )}
            <mesh position={[s * 0.23, -0.111, 0.35]} scale={[1, 0.54, 0.42]}>
              <sphereGeometry args={[0.057, 10, 6]} />
              <meshStandardMaterial color="#fb937f" />
            </mesh>
          </group>
        ))}
        <group ref={lids}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.16, 0.01, mark === 'owl' ? 0.423 : 0.355]}>
              <mesh scale={[0.86, 1.14, 0.66]}>
                <sphereGeometry args={[0.078, 16, 12]} />
                <meshStandardMaterial color="#11243d" roughness={0.19} />
              </mesh>
              <mesh position={[-0.019, 0.03, 0.046]}>
                <sphereGeometry args={[0.022, 10, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
        <mesh position={[0, -0.088, 0.36]} scale={[1, 0.7, 0.62]}>
          <sphereGeometry args={[0.047, 12, 10]} />
          <meshStandardMaterial color="#28203b" />
        </mesh>
        <mesh position={[0, -0.098, 0.361]} rotation={[0, 0, PI * 1.18]}>
          <torusGeometry args={[0.055, 0.009, 6, 14, PI * 0.64]} />
          <meshBasicMaterial color="#32273e" />
        </mesh>
        <group position={[0, 0.19, 0.346]}>
          <Gem size={0.076} color={trim} />
        </group>
        {mark === 'star' && (
          <mesh rotation={[PI * 0.43, 0.21, 0.23]} position={[0, 0.28, 0]}>
            <torusGeometry args={[0.56, 0.028, 8, 36]} />
            <meshBasicMaterial color={trim} />
          </mesh>
        )}
        {mark === 'lynx' &&
          [-1, 1].map((s) => (
            <mesh key={s} rotation={[0, 0, s * 0.45]} position={[s * 0.315, 0.511, 0]}>
              <coneGeometry args={[0.048, 0.18, 6]} />
              <meshStandardMaterial color="#4d2d3e" />
            </mesh>
          ))}
      </group>
    </group>
  );
}
function ChoicePad({ i }: { i: number }) {
  const color = ['#087d70', '#ad5318', '#7543b8'][i];
  const texture = useMemo(() => {
    const el = document.createElement('canvas');
    el.width = el.height = 128;
    const ctx = el.getContext('2d')!;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(64, 64, 59, 0, 2 * PI);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fff5c7';
    ctx.stroke();
    ctx.fillStyle = 'white';
    ctx.font = 'bold 81px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ABC'[i], 64, 69);
    const tex = new T.CanvasTexture(el);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }, [i, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={[pads[i][0], 0.18, pads[i][1]]}>
      <mesh>
        <cylinderGeometry args={[1.1, 1.24, 0.17, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.42} />
      </mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, 0.11, 0]}>
        <torusGeometry args={[1.02, 0.049, 8, 32]} />
        <meshBasicMaterial color="#ffec93" />
      </mesh>
      <sprite position={[0, 1.23, 0]} scale={1.16}>
        <spriteMaterial map={texture} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}
function Nest({ i, rt }: { i: number; rt: Runtime }) {
  const star = useRef<T.Group>(null),
    trail = useRef<T.InstancedMesh>(null);
  const [x, z] = nests[i],
    matrix = useMemo(() => new T.Matrix4(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime,
      p = rt.current.playerPos;
    star.current!.position.y = 1.5 + Math.sin(t * 3) * 0.18;
    star.current!.rotation.y = t * 1.9;
    const dots = trail.current!;
    for (let j = 0; j < 20; j++) {
      const u = ((j + t * 3) % 20) / 20;
      const size = 0.07 + 0.05 * Math.sin(j + t * 2);
      matrix
        .makeScale(size, size, size)
        .setPosition(p.x + (x - p.x) * u, 0.3 + Math.sin(u * PI) * 0.38, p.z + (z - p.z) * u);
      dots.setMatrixAt(j, matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={trail} args={[undefined, undefined, 20]} frustumCulled={false}>
        <octahedronGeometry />
        <meshBasicMaterial color="#ffe370" />
      </instancedMesh>
      <group position={[x, 0, z]}>
        <mesh rotation={[PI / 2, 0, 0]} position={[0, 0.22, 0]}>
          <torusGeometry args={[1.16, 0.06, 8, 32]} />
          <meshBasicMaterial color="#ffdd4b" />
        </mesh>
        <group ref={star}>
          <Gem size={0.68} />
        </group>
      </group>
    </>
  );
}
// Six streams of sparks rise behind the reunited guardians.
function Dawnburst() {
  const ref = useRef<T.InstancedMesh>(null);
  const point = useMemo(() => new T.Object3D(), []);
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame(({ clock }) => {
    const stars = ref.current!,
      time = still ? 0 : clock.elapsedTime;
    for (let j = 0; j < 90; j++) {
      const lane = j % 6,
        phase = (time * 0.25 + j * 0.381966) % 1;
      const a = phase * PI * 2 + lane;
      point.position.set(
        (lane - 2.5) * (0.61 + phase * 0.6) + 0.28 * Math.sin(a),
        phase * 3.9,
        6.51 + Math.cos(a),
      );
      point.rotation.set(j * 0.42, time + j * 0.53, a);
      point.scale.set(0.026, 0.061, 0.026).multiplyScalar(Math.sin(phase * PI));
      point.updateMatrix();
      stars.setMatrixAt(j, point.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 90]} frustumCulled={false}>
      <octahedronGeometry />
      <meshBasicMaterial color="#ffe67d" toneMapped={false} />
    </instancedMesh>
  );
}
export function TrailScene({
  atlas,
  run,
  rt,
  scene,
}: {
  atlas: Atlas;
  run: Run | null;
  rt: Runtime;
  scene: SceneId;
}) {
  const returning = run?.day === null && run.n === 11 && atlas.results.length === 12;
  const active = run && (returning ? scene === 'exterior' : worlds[indexOfRun(run)] === scene) ? run : null;
  const won =
    active && (active.day !== null ? atlas.lastDay === active.day : atlas.results.length > active.n);
  const reveal = !!(won && active && active.n % 2),
    finale = reveal && active?.n === 11;
  return (
    <>
      {finale && <Dawnburst />}
      {friends.map((f, i) =>
        finale || i === (reveal ? indexOfRun(active!) : atlas.equipped) ? (
          <Familiar key={f.name} i={i} rt={rt} finale={finale} reveal={reveal} />
        ) : null,
      )}
      {active &&
        !won &&
        (active.n % 2 ? (
          <Nest i={indexOfRun(active)} rt={rt} />
        ) : (
          pads.map((_, i) => <ChoicePad key={i} i={i} />)
        ))}
    </>
  );
}
