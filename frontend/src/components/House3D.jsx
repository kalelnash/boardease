import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { useRef } from 'react';

function House() {
  const group = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    group.current.position.y = Math.sin(t * 1.4) * 0.12;
    group.current.rotation.y = t * 0.5;
  });

  return (
    <group ref={group} position={[0, -0.4, 0]}>
      {/* body */}
      <RoundedBox args={[1.7, 1.1, 1.5]} radius={0.06} position={[0, 0.55, 0]} castShadow>
        <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
      </RoundedBox>
      {/* pyramid roof */}
      <mesh position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.5, 0.85, 4]} />
        <meshStandardMaterial color="#f75b3d" flatShading roughness={0.7} />
      </mesh>
      {/* chimney */}
      <mesh position={[0.55, 1.75, -0.3]} castShadow>
        <boxGeometry args={[0.22, 0.5, 0.22]} />
        <meshStandardMaterial color="#9c2f1e" roughness={0.9} />
      </mesh>
      {/* door */}
      <mesh position={[0, 0.38, 0.76]}>
        <boxGeometry args={[0.38, 0.76, 0.08]} />
        <meshStandardMaterial color="#1f5a63" roughness={0.6} />
      </mesh>
      {/* windows — warm glow */}
      <mesh position={[-0.55, 0.6, 0.76]}>
        <boxGeometry args={[0.34, 0.34, 0.08]} />
        <meshStandardMaterial color="#ffd9a0" emissive="#ffbe6e" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0.55, 0.6, 0.76]}>
        <boxGeometry args={[0.34, 0.34, 0.08]} />
        <meshStandardMaterial color="#ffd9a0" emissive="#ffbe6e" emissiveIntensity={0.9} />
      </mesh>
      {/* side window */}
      <mesh position={[0.86, 0.6, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.08]} />
        <meshStandardMaterial color="#bfe9ec" emissive="#7cc7cf" emissiveIntensity={0.5} />
      </mesh>
      {/* doormat */}
      <mesh position={[0, 0.02, 0.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.6, 0.3]} />
        <meshStandardMaterial color="#c23720" roughness={1} />
      </mesh>
    </group>
  );
}

export default function House3D() {
  return (
    <div className="h-64 w-64 sm:h-80 sm:w-80">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [3.2, 2.6, 4.2], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 3]} intensity={1.4} castShadow shadow-mapSize={[512, 512]} />
        <directionalLight position={[-3, 3, -2]} intensity={0.4} color="#bfe9ec" />
        <House />
        <ContactShadows position={[0, -1.05, 0]} opacity={0.45} scale={6} blur={2.4} far={3} color="#082630" />
      </Canvas>
    </div>
  );
}
