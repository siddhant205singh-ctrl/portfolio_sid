import { OrbitControls, PointMaterial, Points } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  GoldenSnitchMesh,
  StudioEnvironment,
  updateSnitchWingsAndGlow,
  useSnitchMaterials,
} from "../components/GoldenSnitchModel";

/**
 * Floating magical dust sparks & candle embers around the Snitch.
 */
function CandleEmbers({ count = 340 }) {
  const pointsRef = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 1.6 + Math.random() * 3.8;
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
    pointsRef.current.rotation.y += delta * 0.045;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.16,
      0.04
    );
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#fcd34d"
        size={0.032}
        sizeAttenuation
        depthWrite={false}
        opacity={0.78}
      />
    </Points>
  );
}

/**
 * Resting Golden Snitch inside the hero canvas. Stays hidden while the full-screen
 * arrival flight overlay is sweeping across the screen, then smoothly blossoms into
 * interactive 3D hover from the exact landing pose (0, 0, 0).
 */
function DockedGoldenSnitch({ boostRef, snitchDocked = true }) {
  const snitchRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();
  const haloSpriteRef = useRef();
  const auraLightRef = useRef();
  const dockElapsedRef = useRef(snitchDocked ? 2 : 0);

  const materials = useSnitchMaterials();

  useEffect(() => {
    if (!snitchDocked) {
      dockElapsedRef.current = 0;
      if (snitchRef.current) {
        snitchRef.current.position.set(0, 0, 0);
        snitchRef.current.rotation.set(0, 0, 0);
      }
    }
  }, [snitchDocked]);

  useFrame((state, delta) => {
    if (!snitchRef.current) return;

    snitchRef.current.visible = snitchDocked;
    if (!snitchDocked) return;

    dockElapsedRef.current += delta;
    const blend = Math.min(1, dockElapsedRef.current / 0.9);
    const easeBlend = blend * blend * (3 - 2 * blend);

    const t = state.clock.elapsedTime;
    boostRef.current = Math.max(0, boostRef.current - delta * 1.4);
    const boost = boostRef.current;

    updateSnitchWingsAndGlow({
      t,
      boost,
      leftWing: leftWingRef.current,
      rightWing: rightWingRef.current,
      coronaMaterial: materials.coronaMaterial,
      haloMaterial: materials.haloMaterial,
      haloSprite: haloSpriteRef.current,
      auraLight: auraLightRef.current,
    });

    const hoverX = (Math.sin(t * 1.15) * 0.26 + state.pointer.x * 0.34) * easeBlend;
    const hoverY =
      (Math.sin(t * 1.85) * 0.18 + Math.cos(t * 0.8) * 0.08 + state.pointer.y * 0.24) *
      easeBlend;
    const hoverZ = (Math.cos(t * 0.95) * 0.42 + boost * 0.55) * easeBlend;

    snitchRef.current.position.x = THREE.MathUtils.lerp(snitchRef.current.position.x, hoverX, 0.08);
    snitchRef.current.position.y = THREE.MathUtils.lerp(snitchRef.current.position.y, hoverY, 0.08);
    snitchRef.current.position.z = THREE.MathUtils.lerp(snitchRef.current.position.z, hoverZ, 0.08);

    const targetRotY =
      (Math.sin(t * 0.55) * 0.68 + state.pointer.x * 0.65 + boost * Math.PI * 1.8) * easeBlend;
    const targetRotX =
      (-0.05 + Math.cos(t * 1.1) * 0.14 - state.pointer.y * 0.42) * easeBlend;
    const targetRotZ = (-Math.cos(t * 1.15) * 0.16 - state.pointer.x * 0.22) * easeBlend;

    snitchRef.current.rotation.y = THREE.MathUtils.lerp(
      snitchRef.current.rotation.y,
      targetRotY,
      0.08
    );
    snitchRef.current.rotation.x = THREE.MathUtils.lerp(
      snitchRef.current.rotation.x,
      targetRotX,
      0.08
    );
    snitchRef.current.rotation.z = THREE.MathUtils.lerp(
      snitchRef.current.rotation.z,
      targetRotZ,
      0.08
    );
  });

  return (
    <GoldenSnitchMesh
      groupRef={snitchRef}
      leftWingRef={leftWingRef}
      rightWingRef={rightWingRef}
      haloSpriteRef={haloSpriteRef}
      auraLightRef={auraLightRef}
      scale={0.86}
      visible={snitchDocked}
      {...materials}
    />
  );
}

/**
 * Interactive 3D Golden Snitch scene with procedural studio metal reflections
 * and floating Great Hall candle embers. Click/tap the Snitch for a burst spin.
 */
export default function HeroCanvas({ isMobile = false, snitchDocked = true }) {
  const boostRef = useRef(0);

  return (
    <Canvas
      dpr={isMobile ? [1, 1.35] : [1, 2]}
      camera={{ position: [0, 0, 5.1], fov: 48 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onClick={() => {
        if (snitchDocked) boostRef.current = 1.2;
      }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <StudioEnvironment />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 5]} intensity={2.2} color="#fff1c4" />
      <directionalLight position={[-4, 2, 3]} intensity={0.9} color="#fde68a" />
      <pointLight position={[0, -4, 2]} intensity={1.1} color="#5eead4" />
      <DockedGoldenSnitch boostRef={boostRef} snitchDocked={snitchDocked} />
      <CandleEmbers count={isMobile ? 180 : 420} />
      {!isMobile && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.65}
        />
      )}
    </Canvas>
  );
}
