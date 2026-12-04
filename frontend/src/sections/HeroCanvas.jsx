import { Float, PointMaterial, Points } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function CandleEmbers({ count = 420 }) {
  const pointsRef = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 2.6 + Math.random() * 3.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.05;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.2,
      0.05
    );
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#fbbf24"
        size={0.036}
        sizeAttenuation
        depthWrite={false}
        opacity={0.82}
      />
    </Points>
  );
}

function GoldenSnitchAndTimeTurner() {
  const groupRef = useRef();
  const outerRingRef = useRef();
  const innerRingRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.22;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.45,
        0.06
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -state.pointer.x * 0.45,
        0.06
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += delta * 0.35;
      outerRingRef.current.rotation.y += delta * 0.2;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= delta * 0.45;
      innerRingRef.current.rotation.z += delta * 0.25;
    }
    if (leftWingRef.current && rightWingRef.current) {
      const flap = Math.sin(t * 14) * 0.35;
      leftWingRef.current.rotation.z = 0.25 + flap;
      rightWingRef.current.rotation.z = -0.25 - flap;
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.85}>
      <group ref={groupRef}>
        {/* Golden Snitch Core */}
        <mesh>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshStandardMaterial
            color="#f5c451"
            metalness={0.88}
            roughness={0.18}
            emissive="#b45309"
            emissiveIntensity={0.35}
          />
        </mesh>

        {/* Snitch Fluttering Wings */}
        <mesh ref={leftWingRef} position={[-1.05, 0.16, 0]} scale={[1.15, 0.28, 0.08]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial
            color="#fef3c7"
            metalness={0.7}
            roughness={0.25}
            emissive="#fde68a"
            emissiveIntensity={0.25}
          />
        </mesh>
        <mesh ref={rightWingRef} position={[1.05, 0.16, 0]} scale={[1.15, 0.28, 0.08]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial
            color="#fef3c7"
            metalness={0.7}
            roughness={0.25}
            emissive="#fde68a"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Time-Turner Gyroscopic Rings */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.65, 0.045, 16, 100]} />
          <meshStandardMaterial
            color="#d4af37"
            metalness={0.9}
            roughness={0.15}
            emissive="#d97706"
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.3, 0.038, 16, 80]} />
          <meshStandardMaterial
            color="#dc2626"
            metalness={0.75}
            roughness={0.25}
            emissive="#991b1b"
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>
    </Float>
  );
}

/**
 * Interactive 3D Golden Snitch, Time-Turner rings, and Great Hall candle embers.
 */
export default function HeroCanvas({ isMobile = false }) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.2] : [1, 1.8]}
      camera={{ position: [0, 0, 5.2], fov: 48 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 4, 5]} intensity={2.0} color="#fde68a" />
      <pointLight position={[-4, -3, -2]} intensity={1.6} color="#dc2626" />
      <GoldenSnitchAndTimeTurner />
      <CandleEmbers count={isMobile ? 160 : 420} />
    </Canvas>
  );
}
