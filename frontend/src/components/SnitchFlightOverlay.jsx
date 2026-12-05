import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  GoldenSnitchMesh,
  StudioEnvironment,
  updateSnitchWingsAndGlow,
  useSnitchMaterials,
} from "./GoldenSnitchModel";

const HERO_CAMERA_Z = 5.1;
const HERO_CAMERA_FOV = 48;
const HERO_SNITCH_SCALE = 0.86;
const HERO_WORLD_H = 2 * HERO_CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(HERO_CAMERA_FOV) / 2);

const OVERLAY_CAMERA_Z = 10;
const OVERLAY_CAMERA_FOV = 45;
const OVERLAY_VIEW_H =
  2 * OVERLAY_CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(OVERLAY_CAMERA_FOV) / 2);

const TRAIL_POINTS = 72;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Full-viewport flight controller that emerges from the wand-swirl center when the
 * intro starts revealing content, swirls the 3D Golden Snitch across the screen with a
 * glowing stardust trail, and docks pixel-accurately inside `#hero-snitch-slot`.
 */
function SwirlFlightScene({ active, durationSec, onLanded }) {
  const snitchRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();
  const haloSpriteRef = useRef();
  const auraLightRef = useRef();
  const trailPointsRef = useRef();

  const elapsedRef = useRef(0);
  const landedCalledRef = useRef(false);
  const trailIndexRef = useRef(0);

  const materials = useSnitchMaterials();

  const { trailPositions, trailGeometry, trailMaterial, curve } = useMemo(() => {
    const positions = new Float32Array(TRAIL_POINTS * 3);
    positions.fill(9999);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: "#fde68a",
      size: 0.11,
      transparent: true,
      opacity: 0.82,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const flightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);

    return { trailPositions: positions, trailGeometry: geo, trailMaterial: mat, curve: flightCurve };
  }, []);

  useEffect(
    () => () => {
      trailGeometry.dispose();
      trailMaterial.dispose();
    },
    [trailGeometry, trailMaterial]
  );

  useEffect(() => {
    if (active) {
      elapsedRef.current = 0;
      landedCalledRef.current = false;
      trailPositions.fill(9999);
      if (trailGeometry.attributes.position) {
        trailGeometry.attributes.position.needsUpdate = true;
      }
    }
  }, [active, trailPositions, trailGeometry]);

  useFrame((state, delta) => {
    if (!snitchRef.current) return;

    if (!active) {
      snitchRef.current.visible = false;
      return;
    }

    const slotEl = document.getElementById("hero-snitch-slot");
    if (!slotEl) {
      if (!landedCalledRef.current) {
        landedCalledRef.current = true;
        onLanded?.();
      }
      return;
    }

    snitchRef.current.visible = true;
    elapsedRef.current += Math.min(delta, 0.05);
    const p = Math.min(1, elapsedRef.current / durationSec);

    const winW = Math.max(window.innerWidth, 1);
    const winH = Math.max(window.innerHeight, 1);
    const viewW = OVERLAY_VIEW_H * (winW / winH);

    // Live target coordinates and exact pixel-matched scale of HeroCanvas slot
    const rect = slotEl.getBoundingClientRect();
    const targetNdcX = ((rect.left + rect.width / 2) / winW) * 2 - 1;
    const targetNdcY = -((rect.top + rect.height / 2) / winH) * 2 + 1;
    const landingX = targetNdcX * (viewW / 2);
    const landingY = targetNdcY * (OVERLAY_VIEW_H / 2);
    const landingScale =
      HERO_SNITCH_SCALE * (rect.height / HERO_WORLD_H) * (OVERLAY_VIEW_H / winH);

    // Update pre-allocated swirl control points smoothly -> docks inside #hero-snitch-slot
    curve.points[0].set(0, 0.03 * OVERLAY_VIEW_H, -2.0);
    curve.points[1].set(-0.27 * viewW, 0.25 * OVERLAY_VIEW_H, 2.7);
    curve.points[2].set(-0.35 * viewW, -0.15 * OVERLAY_VIEW_H, 1.9);
    curve.points[3].set(-0.02 * viewW, -0.24 * OVERLAY_VIEW_H, 2.3);
    curve.points[4].set(landingX + 0.1 * viewW, landingY + 0.19 * OVERLAY_VIEW_H, 1.0);
    curve.points[5].set(landingX, landingY, 0);
    curve.needsUpdate = true;

    const linearMix = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const u = Math.min(1, 0.2 * p + 0.8 * linearMix);

    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u);
    snitchRef.current.position.copy(pos);

    // Emerge cleanly from wand swirl core, swell slightly in foreground, settle at landingScale
    const emerge = smoothstep(0.0, 0.16, p);
    const scaleFactor = 0.28 + 0.72 * emerge;
    snitchRef.current.scale.setScalar(landingScale * scaleFactor);

    // Dynamic flight banking aligned to motion tangent, settling smoothly to (0, 0, 0)
    const dockAlign = smoothstep(0.62, 1.0, p);
    const flightRotY = THREE.MathUtils.clamp(tangent.x * 0.72, -0.9, 0.9);
    const flightRotX = THREE.MathUtils.clamp(tangent.y * 0.38, -0.45, 0.45);
    const flightRotZ = THREE.MathUtils.clamp(-tangent.x * 0.42, -0.5, 0.5);

    snitchRef.current.rotation.set(
      flightRotX * (1 - dockAlign),
      flightRotY * (1 - dockAlign),
      flightRotZ * (1 - dockAlign)
    );

    const t = state.clock.elapsedTime;
    const boost = Math.max(0, 1.35 * (1 - p));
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

    // Record golden stardust wake behind the flying Snitch and fade out near dock
    const idx = trailIndexRef.current % TRAIL_POINTS;
    trailPositions[idx * 3] = pos.x + (Math.random() - 0.5) * 0.08;
    trailPositions[idx * 3 + 1] = pos.y + (Math.random() - 0.5) * 0.08;
    trailPositions[idx * 3 + 2] = pos.z - 0.06;
    trailIndexRef.current += 1;
    trailGeometry.attributes.position.needsUpdate = true;
    trailMaterial.opacity = 0.85 * (1 - smoothstep(0.78, 1.0, p));

    if (p >= 1 && !landedCalledRef.current) {
      landedCalledRef.current = true;
      onLanded?.();
    }
  });

  return (
    <>
      <points ref={trailPointsRef} geometry={trailGeometry} material={trailMaterial} frustumCulled={false} />
      <GoldenSnitchMesh
        groupRef={snitchRef}
        leftWingRef={leftWingRef}
        rightWingRef={rightWingRef}
        haloSpriteRef={haloSpriteRef}
        auraLightRef={auraLightRef}
        scale={1}
        visible={false}
        {...materials}
      />
    </>
  );
}

/**
 * Full-screen WebGL overlay rendering the synchronized arrival swirl of the Golden Snitch
 * over the entire viewport right after the intro wand swirl before handing off to HeroCanvas.
 */
export default function SnitchFlightOverlay({ phase = "waiting", fast = false, onLanded }) {
  if (phase === "landed") return null;

  const isFlying = phase === "flying";
  const durationSec = fast ? 1.55 : 3.35;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[112] transition-opacity duration-150 ${
        isFlying ? "opacity-100" : "opacity-0"
      }`}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, OVERLAY_CAMERA_Z], fov: OVERLAY_CAMERA_FOV }}
        style={{ pointerEvents: "none" }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="pointer-events-none h-full w-full"
      >
        <StudioEnvironment />
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 5, 6]} intensity={2.3} color="#fff1c4" />
        <directionalLight position={[-4, 2, 4]} intensity={0.95} color="#fde68a" />
        <pointLight position={[0, -4, 3]} intensity={1.1} color="#5eead4" />
        <SwirlFlightScene active={isFlying} durationSec={durationSec} onLanded={onLanded} />
      </Canvas>
    </div>
  );
}
