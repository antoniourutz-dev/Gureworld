import { Canvas, useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { Model, Disc, type ModelProps } from './Models';
function Fit({ high }: { high: boolean }) {
  const { size, camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, high ? 9 : 4.71, 10);
    camera.lookAt(0, high ? 0.94 : 1.55, 0);
    camera.zoom = Math.min(size.width / 7.42, size.height / (high ? 5.39 : 4.79));
    camera.updateProjectionMatrix();
  }, [size, camera, high]);
  return null;
}
export default function Stage(props: ModelProps) {
  return (
    <Canvas
      orthographic
      dpr={[1, 1.65]}
      camera={{ position: [0, 5, 10], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      fallback={<span>3D · WebGL 2</span>}
    >
      <Fit high={props.id === 'bira'} />
      <hemisphereLight args={['#f5fcff', '#ffe4d1', 1.72]} />
      <directionalLight position={[-5, 7, 5]} intensity={2.19} color="#fff4e3" />
      <directionalLight position={[4, 3, -4]} intensity={1.37} color="#93dfff" />
      <Disc p={[0, -0.243, 0]} r={3.23} top={3.42} h={0.396} c="#215470" />
      <Disc p={[0, -0.125, 0]} r={3.433} h={0.061} c="#ffd347" />
      <Disc p={[0, -0.039, 0]} r={3.418} h={0.082} c={props.id === 'arte' ? '#47779e' : '#ffce87'} />
      <Model {...props} />
    </Canvas>
  );
}
