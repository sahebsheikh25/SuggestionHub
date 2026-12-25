"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Genuine Three.js / R3F articulated 3D knowledge book for the opening intro:
 * - Starts closed facing viewer, then opens smoothly (1.0s → 3.4s)
 * - 6 spine-hinged pages sweep from right → up toward viewer → left
 * - Orange, cyan, and violet particles rise from the open glowing pages
 * - On entering: book closes gently while camera glides forward
 */
function AwakeningBook({
  entering,
  onReady,
}: {
  entering: boolean;
  onReady?: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftCoverRef = useRef<THREE.Group>(null);
  const rightCoverRef = useRef<THREE.Group>(null);
  const pageRefs = useRef<Array<THREE.Group | null>>([]);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const orangeLightRef = useRef<THREE.PointLight>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const elapsedRef = useRef(0);
  const enterProgressRef = useRef(0);
  const readyFiredRef = useRef(false);

  const particleGeo = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#FF8A24"),
      new THREE.Color("#FFC15A"),
      new THREE.Color("#20D9FF"),
      new THREE.Color("#9875FF"),
    ];

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 0.7) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 1.9) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425 + 3.4) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      positions[i * 3] = (r1 - 0.5) * 3.8;
      positions[i * 3 + 1] = r2 * 3.2 - 0.7;
      positions[i * 3 + 2] = (r3 - 0.5) * 1.8;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
    };
  }, [particleGeo]);

  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady?.();
    }

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    // Scene 1 (0–1.4s): Silhouette emerges
    // Scene 2 (1.2–3.4s): Covers swing open smoothly toward camera
    const openRaw = THREE.MathUtils.clamp((t - 1.1) / 2.1, 0, 1);
    const openEase = 1 - Math.pow(1 - openRaw, 3);

    if (entering) {
      enterProgressRef.current = THREE.MathUtils.clamp(
        enterProgressRef.current + dt * 1.35,
        0,
        1
      );
    }
    const dive = enterProgressRef.current * enterProgressRef.current;

    // Effective open state folds back slightly as visitor enters the portal
    const effectiveOpen = openEase * (1 - dive * 0.45);
    const coverAngle = THREE.MathUtils.lerp(1.32, 0.3, effectiveOpen);

    // Correct right-hand hinge signs so covers open TOWARD viewer (+Z)
    if (leftCoverRef.current) {
      leftCoverRef.current.rotation.y = coverAngle;
    }
    if (rightCoverRef.current) {
      rightCoverRef.current.rotation.y = -coverAngle;
    }

    // 6 spine-hinged pages sweeping cleanly from right → up (+Z) → left
    pageRefs.current.forEach((pg, idx) => {
      if (!pg) return;
      if (effectiveOpen < 0.15) {
        pg.rotation.y = -coverAngle + 0.04;
        return;
      }
      const cycle = ((t * 0.36 + idx * 0.165) % 1);
      const eased = 0.5 - 0.5 * Math.cos(cycle * Math.PI);
      const startAngle = -coverAngle + 0.05;
      const endAngle = -Math.PI + coverAngle - 0.05;
      pg.rotation.y = THREE.MathUtils.lerp(startAngle, endAngle, eased);
    });

    if (rootRef.current) {
      const targetRotY = state.pointer.x * 0.24 + Math.sin(t * 0.5) * 0.18;
      const targetRotX = -0.24 - state.pointer.y * 0.12 + Math.cos(t * 0.45) * 0.04;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.05
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.05
      );
      rootRef.current.position.y = -0.08 + Math.sin(t * 0.9) * 0.14;
      const appearScale = THREE.MathUtils.lerp(0.75, 1.0, THREE.MathUtils.clamp(t / 1.4, 0, 1));
      rootRef.current.scale.setScalar(appearScale * (1 + dive * 0.22));
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.35;
      ringRef.current.scale.setScalar(0.8 + effectiveOpen * 0.28);
    }

    if (coreLightRef.current) {
      coreLightRef.current.intensity = 0.8 + effectiveOpen * 3.8 + dive * 4.0;
    }
    if (orangeLightRef.current) {
      orangeLightRef.current.intensity = 0.6 + effectiveOpen * 3.2 + Math.sin(t * 1.8) * 0.6;
    }

    // Rising orange, gold, cyan & violet particles from open pages
    if (particlesRef.current) {
      const attr = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) + dt * (0.35 + (i % 5) * 0.1) * (0.28 + effectiveOpen);
        if (y > 2.6) y = -0.6;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
      particlesRef.current.rotation.y += dt * 0.1;
    }

    // Cinematic camera approach
    const baseZ = THREE.MathUtils.lerp(6.8, 5.1, openEase);
    state.camera.position.z = THREE.MathUtils.lerp(baseZ, 1.35, dive);
    state.camera.position.y = THREE.MathUtils.lerp(0.72, 0.22, dive);
    state.camera.lookAt(0, 0.1, 0);
  });

  return (
    <group
      ref={rootRef}
      position={[0, -0.08, 0]}
      rotation={[-0.24, 0, 0]}
      scale={0.75}
    >
      <pointLight
        ref={coreLightRef}
        position={[0, 0.45, 0.8]}
        color="#20D9FF"
        intensity={1.2}
        distance={11}
      />
      <pointLight
        ref={orangeLightRef}
        position={[-1.2, 0.9, 1.0]}
        color="#FF8A24"
        intensity={1.0}
        distance={11}
      />
      <pointLight position={[1.2, 1.1, -1.0]} color="#9875FF" intensity={1.8} distance={12} />

      {/* Central glowing spine */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[0.26, 2.38, 0.18]} />
        <meshStandardMaterial
          color="#FF8A24"
          emissive="#FF8A24"
          emissiveIntensity={0.85}
          metalness={0.75}
          roughness={0.2}
        />
      </mesh>

      {/* Left hinged hardcover + page block (initial closed rotation avoids frame-0 snap) */}
      <group ref={leftCoverRef} position={[-0.12, 0, 0]} rotation={[0, 1.32, 0]}>
        <mesh position={[-0.88, 0, -0.02]}>
          <boxGeometry args={[1.76, 2.35, 0.1]} />
          <meshStandardMaterial
            color="#0b1a3b"
            emissive="#20D9FF"
            emissiveIntensity={0.28}
            metalness={0.82}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[-1.74, 0, 0.03]}>
          <boxGeometry args={[0.045, 2.32, 0.06]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
        {/* Left stacked pages */}
        <mesh position={[-0.86, 0, 0.1]}>
          <boxGeometry args={[1.64, 2.18, 0.12]} />
          <meshStandardMaterial
            color="#dcebff"
            emissive="#20D9FF"
            emissiveIntensity={0.2}
            roughness={0.35}
          />
        </mesh>
        {/* SuggestionHub cover accent bar */}
        <mesh position={[-0.88, 0.45, -0.08]}>
          <boxGeometry args={[1.1, 0.14, 0.02]} />
          <meshBasicMaterial color="#FF8A24" />
        </mesh>
      </group>

      {/* Right hinged hardcover + page block (initial closed rotation avoids frame-0 snap) */}
      <group ref={rightCoverRef} position={[0.12, 0, 0]} rotation={[0, -1.32, 0]}>
        <mesh position={[0.88, 0, -0.02]}>
          <boxGeometry args={[1.76, 2.35, 0.1]} />
          <meshStandardMaterial
            color="#11163d"
            emissive="#9875FF"
            emissiveIntensity={0.3}
            metalness={0.82}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[1.74, 0, 0.03]}>
          <boxGeometry args={[0.045, 2.32, 0.06]} />
          <meshBasicMaterial color="#FFAA45" />
        </mesh>
        {/* Right stacked pages */}
        <mesh position={[0.86, 0, 0.1]}>
          <boxGeometry args={[1.64, 2.18, 0.12]} />
          <meshStandardMaterial
            color="#f5e6d3"
            emissive="#FF8A24"
            emissiveIntensity={0.18}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0.88, 0.45, -0.08]}>
          <boxGeometry args={[1.1, 0.14, 0.02]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
      </group>

      {/* 6 turning holographic pages hinged cleanly at the spine */}
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            pageRefs.current[idx] = el;
          }}
          position={[0, 0, 0.12 + idx * 0.008]}
          rotation={[0, -1.27, 0]}
        >
          <mesh position={[0.78, 0, 0]}>
            <planeGeometry args={[1.52, 2.08]} />
            <meshStandardMaterial
              color={idx % 3 === 0 ? "#ffe3bd" : idx % 3 === 1 ? "#c8f4ff" : "#e9d5ff"}
              emissive={idx % 3 === 0 ? "#FF8A24" : idx % 3 === 1 ? "#20D9FF" : "#9875FF"}
              emissiveIntensity={0.38}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0.76, 0.44, 0.006]}>
            <planeGeometry args={[0.96, 0.055]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? "#FFAA45" : "#20D9FF"}
              transparent
              opacity={0.88}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle orbiting energy ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.25, 0.15, 0]}>
        <torusGeometry args={[2.35, 0.025, 10, 80]} />
        <meshBasicMaterial color="#20D9FF" transparent opacity={0.55} />
      </mesh>

      {/* Emerging multi-color particles */}
      <points ref={particlesRef} geometry={particleGeo} position={[0, -0.2, 0.35]}>
        <pointsMaterial
          size={0.06}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function IntroPortalCanvas({
  entering,
  onReady,
  onContextLost,
}: {
  entering: boolean;
  onReady?: () => void;
  onContextLost?: () => void;
}) {
  const lostHandlerRef = useRef<((event: Event) => void) | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (canvasElRef.current && lostHandlerRef.current) {
        canvasElRef.current.removeEventListener(
          "webglcontextlost",
          lostHandlerRef.current
        );
      }
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.72, 6.8], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl, camera }) => {
        camera.lookAt(0, 0.1, 0);
        const canvas = gl.domElement;
        canvasElRef.current = canvas;
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost?.();
        };
        lostHandlerRef.current = handleLost;
        canvas.addEventListener("webglcontextlost", handleLost, false);
      }}
    >
      <ambientLight intensity={0.42} />
      <directionalLight position={[3, 6, 5]} intensity={1.15} color="#fff4e6" />
      <AwakeningBook entering={entering} onReady={onReady} />
    </Canvas>
  );
}
