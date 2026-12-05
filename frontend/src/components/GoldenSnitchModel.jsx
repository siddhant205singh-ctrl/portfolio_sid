import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

let cachedSnitchTextures = null;
let cachedGlowTexture = null;

/**
 * Generates and caches high-resolution equirectangular albedo, bump, and roughness
 * maps directly from 3D unit-sphere coordinates so the Snitch's engraved seams,
 * central bridge, crown filigree arches, and parallel side-shield grooves wrap cleanly.
 */
export function getSharedSnitchTextures() {
  if (cachedSnitchTextures) return cachedSnitchTextures;

  const width = 1024;
  const height = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext("2d");

  const colorImg = colorCtx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);
  const roughImg = roughCtx.createImageData(width, height);

  const smoothstep = (edge0, edge1, x) => {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  const groove = (dist, halfWidth) => 1 - smoothstep(halfWidth * 0.25, halfWidth, Math.abs(dist));

  for (let py = 0; py < height; py += 1) {
    const theta = (py / (height - 1)) * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let px = 0; px < width; px += 1) {
      const phi = (px / (width - 1)) * Math.PI * 2;
      const sx = -Math.cos(phi) * sinTheta;
      const sy = cosTheta;
      const sz = Math.sin(phi) * sinTheta;

      const ax = Math.abs(sx);
      const az = Math.abs(sz);

      let crease = 0;

      // 1. Center vertical spine rib + bordering double-seams
      if (sy < 0.45 && sy > -0.82) {
        crease = Math.max(crease, groove(ax - 0.052, 0.022));
      }

      // 2. Left & right circular side shields with horizontal parallel grooves
      const shieldCx = 0.48;
      const shieldCy = -0.10;
      const shieldCz = 0.87;
      const dShield = Math.hypot(ax - shieldCx, sy - shieldCy, az - shieldCz);
      const shieldRadius = 0.46;

      crease = Math.max(crease, groove(dShield - shieldRadius, 0.024));
      crease = Math.max(crease, groove(dShield - (shieldRadius - 0.055), 0.016) * 0.75);

      if (dShield < shieldRadius - 0.045 && ax > 0.065) {
        const ribWave = Math.abs(Math.sin((sy + 0.06) * 34.0));
        const ribGroove = 1 - smoothstep(0.08, 0.34, ribWave);
        const mask =
          smoothstep(shieldRadius - 0.03, shieldRadius - 0.09, dShield) *
          smoothstep(0.065, 0.11, ax);
        crease = Math.max(crease, ribGroove * mask * 0.94);
      }

      // 3. Upper sweeping wing-socket collar arches & crown teardrop seams
      const dSocket = Math.hypot(ax - 0.73, sy - 0.62, sz);
      crease = Math.max(crease, groove(dSocket - 0.17, 0.024));

      if (sy > 0.08 && sy < 0.82) {
        const curveY = 0.18 + Math.pow(ax / 0.85, 1.35) * 0.56 + (1 - az) * 0.10;
        crease = Math.max(crease, groove(sy - curveY, 0.024));
        crease = Math.max(crease, groove(sy - (curveY + 0.085), 0.020) * 0.85);
      }

      // 4. Equatorial side bands wrapping smoothly under the wing axis
      if (ax > 0.55) {
        const sideBand = Math.abs(Math.sin(sy * 26.0));
        const sideMask = smoothstep(0.55, 0.72, ax) * smoothstep(0.55, 0.32, Math.abs(sy));
        crease = Math.max(crease, (1 - smoothstep(0.08, 0.30, sideBand)) * sideMask * 0.8);
      }

      // 5. Lower polar petal seam arches
      if (sy < -0.52) {
        const petalWave = Math.cos(Math.atan2(sz, sx) * 4.0) * 0.08;
        crease = Math.max(crease, groove(sy + 0.68 + petalWave, 0.024));
        crease = Math.max(crease, groove(sy + 0.80 - petalWave * 0.6, 0.020) * 0.85);
      }

      const idx = (py * width + px) * 4;

      colorImg.data[idx] = Math.round(252 - crease * 98);
      colorImg.data[idx + 1] = Math.round(196 - crease * 108);
      colorImg.data[idx + 2] = Math.round(62 - crease * 42);
      colorImg.data[idx + 3] = 255;

      const bumpVal = Math.round(220 - crease * 190);
      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      const roughVal = Math.round(38 + crease * 96);
      roughImg.data[idx] = roughVal;
      roughImg.data[idx + 1] = roughVal;
      roughImg.data[idx + 2] = roughVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  cachedSnitchTextures = { map, bumpMap, roughnessMap };
  return cachedSnitchTextures;
}

/**
 * Shared smooth-falloff golden halo radial gradient texture.
 */
export function getSharedGlowTexture() {
  if (cachedGlowTexture) return cachedGlowTexture;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, "rgba(255, 240, 175, 0.95)");
  grad.addColorStop(0.28, "rgba(251, 191, 36, 0.62)");
  grad.addColorStop(0.55, "rgba(245, 158, 11, 0.24)");
  grad.addColorStop(0.8, "rgba(217, 119, 6, 0.06)");
  grad.addColorStop(1.0, "rgba(217, 119, 6, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGlowTexture = tex;
  return cachedGlowTexture;
}

/**
 * Generates a studio PMREM environment map locally on the GPU with warm golden key
 * softboxes and a subtle cool teal under-bounce matching polished metal highlights.
 */
export function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#0d0905");

    const addPanel = (color, intensity, position, scale, lookAt = [0, 0, 0]) => {
      const geo = new THREE.PlaneGeometry(1, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      mesh.lookAt(...lookAt);
      envScene.add(mesh);
    };

    addPanel("#fff5d6", 3.6, [0, 7, 3], [10, 6, 1]);
    addPanel("#fde68a", 3.0, [6, 3.5, 4.5], [7, 5, 1]);
    addPanel("#fef3c7", 2.4, [-6, 4.5, 3], [6, 5, 1]);
    addPanel("#f59e0b", 2.2, [5, -1, -5], [6, 6, 1]);
    addPanel("#ffffff", 4.0, [-3, 6, -4], [4, 2.5, 1]);
    addPanel("#5eead4", 1.15, [0, -7, 2], [9, 6, 1]);
    addPanel("#99f6e4", 0.9, [4, -5, 3], [5, 4, 1]);

    const envRT = pmrem.fromScene(envScene, 0.035);
    scene.environment = envRT.texture;

    return () => {
      scene.environment = null;
      envRT.dispose();
      pmrem.dispose();
      envScene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    };
  }, [gl, scene]);

  return null;
}

function createTaperedSparGeometry(curve, tubularSegments = 44, radialSegments = 12) {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const P = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i += 1) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    const normalVec = frames.normals[i];
    const binormalVec = frames.binormals[i];
    const radius = 0.036 * Math.pow(1 - u * 0.78, 0.85);

    for (let j = 0; j <= radialSegments; j += 1) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      normal.x = cos * normalVec.x + sin * binormalVec.x;
      normal.y = cos * normalVec.y + sin * binormalVec.y;
      normal.z = cos * normalVec.z + sin * binormalVec.z;
      normal.normalize();
      normals.push(normal.x, normal.y, normal.z);

      vertex.x = P.x + radius * normal.x;
      vertex.y = P.y + radius * normal.y;
      vertex.z = P.z + radius * normal.z;
      positions.push(vertex.x, vertex.y, vertex.z);

      uvs.push(u, j / radialSegments);
    }
  }

  for (let j = 1; j <= tubularSegments; j += 1) {
    for (let i = 1; i <= radialSegments; i += 1) {
      const a = (radialSegments + 1) * (j - 1) + (i - 1);
      const b = (radialSegments + 1) * j + (i - 1);
      const c = (radialSegments + 1) * j + i;
      const d = (radialSegments + 1) * (j - 1) + i;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function createFeatherBladeGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.022, 0.0);
  shape.lineTo(0.022, 0.0);
  shape.lineTo(0.014, -0.92);
  shape.lineTo(0.0, -1.0);
  shape.lineTo(-0.015, -0.90);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  });
  geo.translate(0, 0, -0.006);
  geo.computeVertexNormals();
  return geo;
}

function SnitchWing({ side = 1, wingRef, sparMaterial, bladeMaterial, bladeGeometry }) {
  const { sparGeometry, blades } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.56, 0.25, -0.05),
      new THREE.Vector3(side * 1.24, 0.45, -0.14),
      new THREE.Vector3(side * 1.78, 0.39, -0.24),
      new THREE.Vector3(side * 2.08, 0.20, -0.32),
    ]);

    const spar = createTaperedSparGeometry(curve, 44, 12);

    const bladeCount = 26;
    const list = [];
    for (let i = 0; i < bladeCount; i += 1) {
      const frac = i / (bladeCount - 1);
      const u = 0.13 + frac * 0.83;
      const point = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u);

      const foil = Math.sin(Math.pow(frac, 0.72) * Math.PI);
      const length = 0.12 + 0.50 * Math.pow(foil, 0.82);

      const pitchAngle = -side * (0.20 + frac * 0.16);
      const tangentRoll = Math.atan2(tangent.y, side * tangent.x) * 0.18 * side;

      list.push({
        key: i,
        position: [point.x, point.y, point.z],
        rotation: [0.10 + frac * 0.14, side * -0.16, pitchAngle + tangentRoll],
        scale: [1.0 - frac * 0.28, length, 1.0 - frac * 0.2],
      });
    }

    return { sparGeometry: spar, blades: list };
  }, [side]);

  useEffect(() => () => sparGeometry.dispose(), [sparGeometry]);

  return (
    <group ref={wingRef} position={[side * 0.43, 0.37, 0.01]}>
      <mesh geometry={sparGeometry} material={sparMaterial} />
      {blades.map((b) => (
        <mesh
          key={b.key}
          geometry={bladeGeometry}
          material={bladeMaterial}
          position={b.position}
          rotation={b.rotation}
          scale={b.scale}
        />
      ))}
    </group>
  );
}

/**
 * Shared Golden Snitch material & shader bundle with automatic disposal.
 */
export function useSnitchMaterials() {
  const textures = useMemo(() => getSharedSnitchTextures(), []);
  const glowTexture = useMemo(() => getSharedGlowTexture(), []);
  const bladeGeometry = useMemo(() => createFeatherBladeGeometry(), []);

  const materials = useMemo(() => {
    const goldMaterial = new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: 0.032,
      roughnessMap: textures.roughnessMap,
      roughness: 0.24,
      metalness: 0.92,
      emissive: new THREE.Color("#b45309"),
      emissiveIntensity: 0.22,
      envMapIntensity: 1.5,
    });

    const socketMaterial = new THREE.MeshStandardMaterial({
      color: "#f6c445",
      metalness: 0.94,
      roughness: 0.14,
      emissive: new THREE.Color("#b45309"),
      emissiveIntensity: 0.18,
      envMapIntensity: 1.55,
    });

    const sparMaterial = new THREE.MeshStandardMaterial({
      color: "#e6e0cc",
      metalness: 0.92,
      roughness: 0.18,
      envMapIntensity: 1.45,
    });

    const bladeMaterial = new THREE.MeshStandardMaterial({
      color: "#dad2ba",
      metalness: 0.9,
      roughness: 0.24,
      envMapIntensity: 1.4,
    });

    const coronaMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#fbbf24") },
        uIntensity: { value: 1.65 },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(clamp(dot(vViewDir, -normalize(vNormalView)), 0.0, 1.0), 2.4);
          gl_FragColor = vec4(uColor * (rim * uIntensity), rim * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });

    const haloMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: "#fde68a",
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      goldMaterial,
      socketMaterial,
      sparMaterial,
      bladeMaterial,
      coronaMaterial,
      haloMaterial,
    };
  }, [textures, glowTexture]);

  useEffect(
    () => () => {
      bladeGeometry.dispose();
      materials.goldMaterial.dispose();
      materials.socketMaterial.dispose();
      materials.sparMaterial.dispose();
      materials.bladeMaterial.dispose();
      materials.coronaMaterial.dispose();
      materials.haloMaterial.dispose();
    },
    [bladeGeometry, materials]
  );

  return { bladeGeometry, ...materials };
}

/**
 * Updates wing flutter strokes, figure-8 pitch feathering, and golden ball glow pulse.
 */
export function updateSnitchWingsAndGlow({
  t,
  boost = 0,
  leftWing,
  rightWing,
  coronaMaterial,
  haloMaterial,
  haloSprite,
  auraLight,
}) {
  const glowPulse = 0.88 + 0.14 * Math.sin(t * 3.2) + boost * 0.65;
  coronaMaterial.uniforms.uIntensity.value = 1.65 * glowPulse;
  haloMaterial.opacity = Math.min(1, 0.72 * glowPulse);
  if (haloSprite) {
    const haloSize = 2.65 + 0.18 * Math.sin(t * 3.2) + boost * 0.7;
    haloSprite.scale.set(haloSize, haloSize, 1);
  }
  if (auraLight) {
    auraLight.intensity = 2.2 * glowPulse;
  }

  if (leftWing && rightWing) {
    const burstEnvelope = 0.55 + 0.45 * Math.sin(t * 1.8) + boost * 0.9;
    const flapSpeed = 24 + boost * 18;
    const primaryFlap = Math.sin(t * flapSpeed) * (0.34 * burstEnvelope);
    const featherPitch = Math.cos(t * flapSpeed) * (0.16 * burstEnvelope);
    const wingSweep = Math.sin(t * flapSpeed * 0.5) * 0.05;

    leftWing.rotation.z = -0.06 - primaryFlap;
    leftWing.rotation.x = featherPitch;
    leftWing.rotation.y = 0.04 + wingSweep;

    rightWing.rotation.z = 0.06 + primaryFlap;
    rightWing.rotation.x = featherPitch;
    rightWing.rotation.y = -0.04 - wingSweep;
  }
}

/**
 * Complete 3D Golden Snitch mesh hierarchy shared between the full-screen reveal flight
 * overlay and the resting hero canvas.
 */
export function GoldenSnitchMesh({
  groupRef,
  leftWingRef,
  rightWingRef,
  haloSpriteRef,
  auraLightRef,
  bladeGeometry,
  goldMaterial,
  socketMaterial,
  sparMaterial,
  bladeMaterial,
  coronaMaterial,
  haloMaterial,
  scale = 0.86,
  visible = true,
}) {
  return (
    <group ref={groupRef} scale={scale} visible={visible}>
      {/* Polished Embossed Golden Sphere */}
      <mesh material={goldMaterial}>
        <sphereGeometry args={[0.62, 64, 64]} />
      </mesh>

      {/* Volumetric Golden Ball Glow (3D Corona Shell + Soft Radial Halo + Wing Illumination) */}
      <mesh material={coronaMaterial} renderOrder={-1}>
        <sphereGeometry args={[0.80, 48, 48]} />
      </mesh>
      <sprite ref={haloSpriteRef} material={haloMaterial} scale={[2.65, 2.65, 1]} renderOrder={-2} />
      <pointLight ref={auraLightRef} color="#fbbf24" intensity={2.2} distance={3.4} decay={2} />

      {/* Left & Right Wing Hinge Ball Sockets */}
      <group position={[-0.43, 0.37, 0.01]}>
        <mesh material={socketMaterial}>
          <sphereGeometry args={[0.082, 24, 24]} />
        </mesh>
        <mesh rotation={[0.45, 0.65, 0.72]} material={goldMaterial}>
          <torusGeometry args={[0.095, 0.016, 12, 32]} />
        </mesh>
      </group>

      <group position={[0.43, 0.37, 0.01]}>
        <mesh material={socketMaterial}>
          <sphereGeometry args={[0.082, 24, 24]} />
        </mesh>
        <mesh rotation={[0.45, -0.65, -0.72]} material={goldMaterial}>
          <torusGeometry args={[0.095, 0.016, 12, 32]} />
        </mesh>
      </group>

      {/* Left & Right Articulated Metallic Feather Wings */}
      <SnitchWing
        side={-1}
        wingRef={leftWingRef}
        sparMaterial={sparMaterial}
        bladeMaterial={bladeMaterial}
        bladeGeometry={bladeGeometry}
      />
      <SnitchWing
        side={1}
        wingRef={rightWingRef}
        sparMaterial={sparMaterial}
        bladeMaterial={bladeMaterial}
        bladeGeometry={bladeGeometry}
      />
    </group>
  );
}
