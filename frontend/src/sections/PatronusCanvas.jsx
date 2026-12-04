import { PointMaterial, Points } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Generates recognizable 3D particle coordinates for 5 Patronus animal forms.
 */
function buildAnimalPointCloud(animal, count = 640) {
  const arr = new Float32Array(count * 3);

  const sampleSegment = (x1, y1, z1, x2, y2, z2, t, jitter = 0.06) => [
    x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
    y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter,
    z1 + (z2 - z1) * t + (Math.random() - 0.5) * jitter,
  ];

  const sampleArc = (cx, cy, rx, ry, a0, a1, t, jitter = 0.06) => {
    const a = a0 + (a1 - a0) * t;
    return [
      cx + Math.cos(a) * rx + (Math.random() - 0.5) * jitter,
      cy + Math.sin(a) * ry + (Math.random() - 0.5) * jitter,
      (Math.random() - 0.5) * jitter * 2.5,
    ];
  };

  for (let i = 0; i < count; i += 1) {
    const u = i / count;
    const t = Math.random();
    let pt = [0, 0, 0];

    if (animal === "Stag") {
      if (u < 0.25) pt = sampleSegment(-0.85, -0.1, 0, 0.55, 0.05, 0, t, 0.16); // torso
      else if (u < 0.42) pt = sampleSegment(0.45, 0.05, 0, 0.85, 0.85, 0, t, 0.12); // neck/head
      else if (u < 0.62) {
        // left & right antlers
        const side = i % 2 === 0 ? 1 : -1;
        pt = sampleArc(0.88, 1.25, 0.45, 0.55, 0.2, 2.3, t, 0.05);
        pt[2] += side * 0.28;
      } else if (u < 0.82) pt = sampleSegment(-0.65, -0.15, 0, -0.75, -1.15, 0, t, 0.08); // hind leg
      else pt = sampleSegment(0.35, -0.1, 0, 0.48, -1.15, 0, t, 0.08); // front leg
    } else if (animal === "Phoenix") {
      if (u < 0.32) pt = sampleArc(-0.85, 0.25, 1.15, 0.65, 0.4, 2.4, t, 0.09); // left wing
      else if (u < 0.64) pt = sampleArc(0.85, 0.25, 1.15, 0.65, 0.7, 2.75, t, 0.09); // right wing
      else if (u < 0.82) pt = sampleSegment(0, 0.9, 0, 0, -0.45, 0, t, 0.12); // body & crest
      else pt = sampleArc(0, -0.75, 0.35, 0.75, 3.6, 5.8, t, 0.08); // flowing tail plumes
    } else if (animal === "Snowy Owl") {
      if (u < 0.34) pt = sampleArc(-0.75, 0.15, 1.05, 0.48, 0.5, 2.7, t, 0.08); // left wing
      else if (u < 0.68) pt = sampleArc(0.75, 0.15, 1.05, 0.48, 0.45, 2.65, t, 0.08); // right wing
      else if (u < 0.88) pt = sampleArc(0, 0.45, 0.36, 0.36, 0, Math.PI * 2, t, 0.06); // owl head
      else pt = sampleSegment(0, 0.2, 0, 0, -0.9, 0, t, 0.14); // feathered body
    } else if (animal === "Silver Wolf") {
      if (u < 0.3) pt = sampleSegment(-0.9, -0.05, 0, 0.6, 0.08, 0, t, 0.16); // torso
      else if (u < 0.48) pt = sampleSegment(0.5, 0.12, 0, 1.05, 0.62, 0, t, 0.11); // head & snout
      else if (u < 0.62) pt = sampleSegment(-0.9, -0.05, 0, -1.35, 0.55, 0, t, 0.09); // lifted tail
      else if (u < 0.8) pt = sampleSegment(-0.65, -0.1, 0, -0.78, -1.05, 0, t, 0.08); // back legs
      else pt = sampleSegment(0.4, -0.05, 0, 0.48, -1.05, 0, t, 0.08); // front legs
    } else {
      // River Otter — graceful S-curve body & tail
      const s = u * Math.PI * 2;
      pt = [
        Math.cos(s * 0.55) * 1.15 - 0.1 + (Math.random() - 0.5) * 0.15,
        Math.sin(s) * 0.52 + (Math.random() - 0.5) * 0.15,
        Math.sin(s * 0.5) * 0.28 + (Math.random() - 0.5) * 0.12,
      ];
    }

    arr[i * 3] = pt[0];
    arr[i * 3 + 1] = pt[1];
    arr[i * 3 + 2] = pt[2];
  }

  return arr;
}

function PatronusCloud({ animal, count }) {
  const pointsRef = useRef();
  const positions = useMemo(() => buildAnimalPointCloud(animal, count), [animal, count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    pointsRef.current.rotation.y = Math.sin(t * 0.45) * 0.28 + state.pointer.x * 0.35;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.22,
      0.06
    );
    const pulse = 1 + Math.sin(t * 2.2) * 0.035;
    pointsRef.current.scale.set(pulse, pulse, pulse);
    void delta;
  });

  return (
    <Points ref={pointsRef} key={`${animal}-${count}`} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#bae6fd"
        size={0.055}
        sizeAttenuation
        depthWrite={false}
        opacity={0.92}
      />
    </Points>
  );
}

/**
 * Lazy-loaded Three.js Patronus particle animal viewer.
 */
export default function PatronusCanvas({ animal, isMobile = false }) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.2] : [1, 1.75]}
      camera={{ position: [0, 0, 3.8], fov: 46 }}
      gl={{ antialias: true, alpha: true }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.8} />
      <PatronusCloud animal={animal} count={isMobile ? 280 : 680} />
    </Canvas>
  );
}
