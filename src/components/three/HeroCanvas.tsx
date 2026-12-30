"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

interface SceneInputState {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
}

/** Multi-color 320-particle 3D orbital system using BufferGeometry vertex colors */
function OrbitalParticles({
  count,
  inputRef,
  reducedMotion,
}: {
  count: number;
  inputRef: React.MutableRefObject<SceneInputState>;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, baseRadii, baseAngles, baseY, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const angles = new Float32Array(count);
    const ys = new Float32Array(count);
    const spd = new Float32Array(count);

    const palette = [
      new THREE.Color("#00f0ff"),
      new THREE.Color("#3b82f6"),
      new THREE.Color("#a855f7"),
    ];

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution (SSR/hydration safe)
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      const radius = 2.0 + r1 * 4.4;
      const angle = r2 * Math.PI * 2;
      const y = (r3 - 0.5) * 4.8;

      radii[i] = radius;
      angles[i] = angle;
      ys[i] = y;
      spd[i] = 0.14 + r1 * 0.28;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 0.6;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      baseRadii: radii,
      baseAngles: angles,
      baseY: ys,
      speeds: spd,
    };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const px = inputRef.current.pointerX;
    const py = inputRef.current.pointerY;

    for (let i = 0; i < count; i++) {
      const a = baseAngles[i] + t * speeds[i];
      const r = baseRadii[i] + Math.sin(t * 0.8 + i) * 0.12;
      pos.setXYZ(
        i,
        Math.cos(a) * r + px * 0.45,
        baseY[i] + Math.sin(t * 0.9 + i * 0.4) * 0.22 + py * 0.3,
        Math.sin(a) * r - 0.8
      );
    }
    pos.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.04;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.075}
        vertexColors
        transparent
        opacity={0.92}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Distant futuristic library arches with continuous energy pulse */
function LibraryArches({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const rings = [-3.2, -5.0, -7.0];

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    groupRef.current.rotation.z = Math.sin(t * 0.25) * 0.05;
  });

  return (
    <group ref={groupRef}>
      {rings.map((z, idx) => (
        <mesh key={z} position={[0, 0.2, z]}>
          <torusGeometry args={[3.9 + idx * 0.95, 0.035, 10, 80, Math.PI]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? "#00f0ff" : "#8b5cf6"}
            transparent
            opacity={0.34 - idx * 0.07}
          />
        </mesh>
      ))}
      {/* Glowing floor perspective ring */}
      <mesh position={[0, -2.15, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.1, 0.025, 10, 84]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.38} />
      </mesh>
      <mesh position={[0, -2.15, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.2, 0.02, 10, 84]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Giant articulated 3D academic book constructed from real Three.js geometry:
 * - Thick beveled covers with glowing spine and cover bars
 * - Thick stacked page blocks on left & right sides
 * - 8 continuously turning/opening holographic pages
 */
function GiantFloatingBook({
  inputRef,
  reducedMotion,
}: {
  inputRef: React.MutableRefObject<SceneInputState>;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftCoverRef = useRef<THREE.Group>(null);
  const rightCoverRef = useRef<THREE.Group>(null);
  const pageRefs = useRef<Array<THREE.Group | null>>([]);
  const cyanLightRef = useRef<THREE.PointLight>(null);
  const violetLightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const speed = reducedMotion ? 0.25 : 1;
    const t = state.clock.elapsedTime * speed;
    const scroll = inputRef.current.scrollProgress;

    // Gentle breathing open/close cycle cradling the open pages TOWARD the camera (+Z)
    // Open angle: small = wide open facing viewer; larger = slightly closed V-shape
    const openAngle = 0.28 + Math.sin(t * 0.55) * 0.14;

    if (leftCoverRef.current) {
      // Negative X rotated by +ry swings outer left edge toward +Z (viewer)
      leftCoverRef.current.rotation.y = openAngle;
    }
    if (rightCoverRef.current) {
      // Positive X rotated by -ry swings outer right edge toward +Z (viewer)
      rightCoverRef.current.rotation.y = -openAngle;
    }

    // 8 continuously turning pages hinged at the spine (x = 0) sweeping right → up (+Z) → left
    pageRefs.current.forEach((pg, idx) => {
      if (!pg) return;
      const phase = (t * 0.28 + idx * 0.125) % 1;
      const eased = 0.5 - 0.5 * Math.cos(phase * Math.PI);
      const startAngle = -openAngle + 0.04;
      const endAngle = -Math.PI + openAngle - 0.04;
      pg.rotation.y = THREE.MathUtils.lerp(startAngle, endAngle, eased);
    });

    if (rootRef.current) {
      // Continuous float + gentle rotation + pointer + scroll perspective zoom
      const targetRotY = inputRef.current.pointerX * 0.34 + Math.sin(t * 0.38) * 0.2;
      const targetRotX = -0.26 - inputRef.current.pointerY * 0.16 + Math.cos(t * 0.3) * 0.06;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.06);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.06);
      rootRef.current.position.y = -0.28 + Math.sin(t * 0.85) * 0.22 + scroll * 0.42;
      const scale = 1 + scroll * 0.55;
      rootRef.current.scale.setScalar(scale);
    }

    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = 4.2 + Math.sin(t * 1.4) * 1.1;
      cyanLightRef.current.position.x = -1.6 + Math.sin(t * 0.7) * 0.7;
    }
    if (violetLightRef.current) {
      violetLightRef.current.intensity = 3.8 + Math.cos(t * 1.3) * 1.0;
      violetLightRef.current.position.x = 1.6 + Math.cos(t * 0.65) * 0.7;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.3, 0]}>
      {/* Animated rim point lights */}
      <pointLight ref={cyanLightRef} position={[-1.6, 1.2, 1.4]} color="#00f0ff" intensity={4.5} distance={12} />
      <pointLight ref={violetLightRef} position={[1.6, 1.1, 1.2]} color="#a855f7" intensity={4.0} distance={12} />

      {/* Central luminous spine */}
      <mesh position={[0, 0, -0.06]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.45, 0.2]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={1.15}
          metalness={0.7}
          roughness={0.18}
        />
      </mesh>

      {/* Left cover + thick left page block */}
      <group ref={leftCoverRef} position={[-0.12, 0, 0]}>
        <mesh position={[-0.95, 0, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 2.45, 0.1]} />
          <meshStandardMaterial
            color="#0b1d45"
            emissive="#00f0ff"
            emissiveIntensity={0.28}
            metalness={0.75}
            roughness={0.22}
          />
        </mesh>
        {/* Glowing neon trim along outer cover edge */}
        <mesh position={[-1.88, 0, 0.04]}>
          <boxGeometry args={[0.05, 2.42, 0.06]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
        {/* Thick left page stack */}
        <mesh position={[-0.92, 0, 0.12]}>
          <boxGeometry args={[1.76, 2.28, 0.16]} />
          <meshStandardMaterial
            color="#dcebff"
            emissive="#00f0ff"
            emissiveIntensity={0.22}
            roughness={0.35}
          />
        </mesh>
        {/* Glowing text accent bars on top page */}
        <mesh position={[-0.92, 0.55, 0.21]}>
          <boxGeometry args={[1.15, 0.08, 0.01]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
        <mesh position={[-1.02, 0.28, 0.21]}>
          <boxGeometry args={[0.92, 0.045, 0.01]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[-0.96, 0.06, 0.21]}>
          <boxGeometry args={[1.05, 0.045, 0.01]} />
          <meshBasicMaterial color="#94a3b8" />
        </mesh>
      </group>

      {/* Right cover + thick right page block */}
      <group ref={rightCoverRef} position={[0.12, 0, 0]}>
        <mesh position={[0.95, 0, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 2.45, 0.1]} />
          <meshStandardMaterial
            color="#111842"
            emissive="#8b5cf6"
            emissiveIntensity={0.32}
            metalness={0.75}
            roughness={0.22}
          />
        </mesh>
        {/* Glowing violet trim */}
        <mesh position={[1.88, 0, 0.04]}>
          <boxGeometry args={[0.05, 2.42, 0.06]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
        {/* Thick right page stack */}
        <mesh position={[0.92, 0, 0.12]}>
          <boxGeometry args={[1.76, 2.28, 0.16]} />
          <meshStandardMaterial
            color="#ece4ff"
            emissive="#a855f7"
            emissiveIntensity={0.22}
            roughness={0.35}
          />
        </mesh>
        {/* Glowing text accent bars on top right page */}
        <mesh position={[0.92, 0.55, 0.21]}>
          <boxGeometry args={[1.15, 0.08, 0.01]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
        <mesh position={[0.82, 0.28, 0.21]}>
          <boxGeometry args={[0.92, 0.045, 0.01]} />
          <meshBasicMaterial color="#c084fc" />
        </mesh>
      </group>

      {/* 8 animated turning 3D pages hinged at the spine (x = 0) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            pageRefs.current[idx] = el;
          }}
          position={[0, 0, 0.14 + idx * 0.008]}
        >
          <mesh position={[0.84, 0.01, 0]}>
            <planeGeometry args={[1.64, 2.2]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#c8f4ff" : "#edd8ff"}
              emissive={idx % 2 === 0 ? "#00f0ff" : "#a855f7"}
              emissiveIntensity={0.4}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              roughness={0.22}
            />
          </mesh>
          {/* Glowing line markings so turning pages read clearly on both faces */}
          <mesh position={[0.84, 0.5, 0.006]}>
            <planeGeometry args={[1.05, 0.06]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? "#00f0ff" : "#c084fc"}
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.78, 0.22, 0.006]}>
            <planeGeometry args={[0.92, 0.036]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.68} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Orbiting glowing knowledge ring around the book */}
      <mesh rotation={[Math.PI / 2.2, 0.15, 0]}>
        <torusGeometry args={[2.65, 0.026, 12, 96]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

/** Floating translucent holographic exam document plates */
function FloatingHoloPage({
  position,
  rotation,
  accent,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  accent: string;
}) {
  const edgeGeo = useMemo(() => {
    const plane = new THREE.PlaneGeometry(0.95, 1.28);
    const edges = new THREE.EdgesGeometry(plane);
    plane.dispose();
    return edges;
  }, []);

  useEffect(() => {
    return () => {
      edgeGeo.dispose();
    };
  }, [edgeGeo]);

  return (
    <Float speed={2.1} rotationIntensity={0.45} floatIntensity={0.85}>
      <group position={position} rotation={rotation}>
        <mesh>
          <planeGeometry args={[0.92, 1.25]} />
          <meshStandardMaterial
            color="#071836"
            emissive={accent}
            emissiveIntensity={0.32}
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 0.44, 0.012]}>
          <planeGeometry args={[0.66, 0.085]} />
          <meshBasicMaterial color={accent} transparent opacity={0.95} side={THREE.DoubleSide} />
        </mesh>
        {[0.2, 0.02, -0.16, -0.34].map((y, idx) => (
          <mesh key={y} position={[-0.04 + (idx % 2) * 0.04, y, 0.012]}>
            <planeGeometry args={[idx === 3 ? 0.42 : 0.62, 0.036]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial color={accent} transparent opacity={0.9} />
        </lineSegments>
      </group>
    </Float>
  );
}

function UniverseScene({
  inputRef,
  particleCount,
  reducedMotion,
}: {
  inputRef: React.MutableRefObject<SceneInputState>;
  particleCount: number;
  reducedMotion: boolean;
}) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const scroll = inputRef.current.scrollProgress;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    // Camera visibly approaches & travels toward the glowing open book as user scrolls!
    const targetZ = 6.2 - scroll * 2.8 + Math.sin(t * 0.35) * 0.16;
    const targetY = 0.72 - scroll * 0.55 + Math.cos(t * 0.28) * 0.08;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.07);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.07);
    state.camera.lookAt(inputRef.current.pointerX * 0.35, -0.1 + inputRef.current.pointerY * 0.2, 0);

    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        inputRef.current.pointerX * 0.16,
        0.05
      );
    }
  });

  return (
    <group ref={rigRef}>
      <LibraryArches reducedMotion={reducedMotion} />
      <GiantFloatingBook inputRef={inputRef} reducedMotion={reducedMotion} />
      <OrbitalParticles count={particleCount} inputRef={inputRef} reducedMotion={reducedMotion} />

      <FloatingHoloPage position={[-3.1, 1.05, -0.9]} rotation={[0.1, 0.45, -0.08]} accent="#00f0ff" />
      <FloatingHoloPage position={[3.1, 0.9, -1.0]} rotation={[-0.08, -0.45, 0.08]} accent="#a855f7" />
      <FloatingHoloPage position={[-2.75, -1.25, -0.5]} rotation={[-0.12, 0.38, -0.06]} accent="#38bdf8" />
      <FloatingHoloPage position={[2.8, -1.2, -0.6]} rotation={[0.08, -0.35, 0.06]} accent="#00f0ff" />
    </group>
  );
}

export default function HeroCanvas({
  reducedMotion = false,
  onContextLost,
  onContextRestored,
}: {
  reducedMotion?: boolean;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}) {
  const inputRef = useRef<SceneInputState>({
    pointerX: 0,
    pointerY: 0,
    scrollProgress: 0,
  });
  const [particleCount, setParticleCount] = useState(280);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const lostHandlerRef = useRef<((event: Event) => void) | null>(null);
  const restoredHandlerRef = useRef<(() => void) | null>(null);
  const onContextLostRef = useRef(onContextLost);
  const onContextRestoredRef = useRef(onContextRestored);

  useEffect(() => {
    onContextLostRef.current = onContextLost;
    onContextRestoredRef.current = onContextRestored;
  }, [onContextLost, onContextRestored]);

  useEffect(() => {
    setParticleCount(window.innerWidth < 640 ? 140 : 320);

    const onPointerMove = (event: PointerEvent) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      inputRef.current.pointerX = (event.clientX / w) * 2 - 1;
      inputRef.current.pointerY = -(event.clientY / h) * 2 + 1;
    };

    const onScroll = () => {
      inputRef.current.scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
    };

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      if (canvasElRef.current) {
        if (lostHandlerRef.current) {
          canvasElRef.current.removeEventListener("webglcontextlost", lostHandlerRef.current);
        }
        if (restoredHandlerRef.current) {
          canvasElRef.current.removeEventListener("webglcontextrestored", restoredHandlerRef.current);
        }
      }
      canvasElRef.current = null;
      lostHandlerRef.current = null;
      restoredHandlerRef.current = null;
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.72, 6.2], fov: 46 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        if (canvasElRef.current) {
          if (lostHandlerRef.current) {
            canvasElRef.current.removeEventListener("webglcontextlost", lostHandlerRef.current);
          }
          if (restoredHandlerRef.current) {
            canvasElRef.current.removeEventListener("webglcontextrestored", restoredHandlerRef.current);
          }
        }
        canvasElRef.current = canvas;
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLostRef.current?.();
        };
        const handleRestored = () => {
          onContextRestoredRef.current?.();
        };
        lostHandlerRef.current = handleLost;
        restoredHandlerRef.current = handleRestored;
        canvas.addEventListener("webglcontextlost", handleLost, false);
        canvas.addEventListener("webglcontextrestored", handleRestored, false);
      }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 6]} intensity={1.35} color="#d4f6ff" />
      <directionalLight position={[-5, 2, 4]} intensity={0.85} color="#c4b5fd" />
      <UniverseScene
        inputRef={inputRef}
        particleCount={particleCount}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
