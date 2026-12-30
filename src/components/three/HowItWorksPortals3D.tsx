"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";

const PORTALS = [
  { x: -1.65, color: "#3b82f6", accent: "#20D9FF", phase: 0 },
  { x: 0, color: "#9875FF", accent: "#FF8A24", phase: 2.1 },
  { x: 1.65, color: "#20D9FF", accent: "#9875FF", phase: 4.2 },
] as const;

function MiniPortal({
  x,
  color,
  accent,
  phase,
  active,
  reducedMotion,
}: {
  x: number;
  color: string;
  accent: string;
  phase: number;
  active: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    const boost = active ? 1.8 : 1.0;

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.4 + phase) * 0.14;
      const targetScale = active ? 1.15 : 0.96;
      const next = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08);
      groupRef.current.scale.setScalar(next);
    }
    if (outerRef.current) {
      outerRef.current.rotation.z += dt * 0.7 * boost;
      outerRef.current.rotation.x = Math.sin(t * 0.9 + phase) * 0.28;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 1.1 * boost;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.9 * boost;
      coreRef.current.rotation.x += dt * 0.55 * boost;
    }
  });

  return (
    <group ref={groupRef} position={[x, 0, 0]}>
      <mesh ref={outerRef}>
        <torusGeometry args={[0.56, 0.06, 12, 48]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 1.25 : 0.65}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      <mesh ref={innerRef}>
        <torusGeometry args={[0.39, 0.028, 10, 40]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={active ? 1.15 : 0.55}
          metalness={0.7}
          roughness={0.18}
        />
      </mesh>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.21, 0]} />
        <meshStandardMaterial
          color="#F5F7FF"
          emissive={active ? "#FF8A24" : color}
          emissiveIntensity={active ? 1.0 : 0.55}
          wireframe
        />
      </mesh>
    </group>
  );
}

function MicroParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const count = 42;

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 19.3 + 0.7) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 47.9 + 2.1) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 71.1 + 4.3) * 43758.5453;
      const r3 = s3 - Math.floor(s3);
      positions[i * 3] = (r1 - 0.5) * 5.2;
      positions[i * 3 + 1] = (r2 - 0.5) * 2.0;
      positions[i * 3 + 2] = (r3 - 0.5) * 1.4 - 0.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    ref.current.rotation.y = Math.sin(t * 0.25) * 0.14;
    ref.current.position.y = Math.cos(t * 0.6) * 0.08;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.055}
        color="#20D9FF"
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function HowItWorksPortals3D({
  activeIndex,
  reducedMotion = false,
}: {
  activeIndex: number;
  reducedMotion?: boolean;
}) {
  const detachGuardRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      detachGuardRef.current?.();
      detachGuardRef.current = null;
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 3.65], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(gl.domElement);
      }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 3, 4]} intensity={1.15} color="#ffffff" />
      <pointLight position={[-2, 0, 2]} intensity={1.2} color="#20D9FF" />
      <pointLight position={[2, 0, 2]} intensity={1.2} color="#9875FF" />
      <MicroParticles reducedMotion={reducedMotion} />
      {PORTALS.map((portal, idx) => (
        <MiniPortal
          key={portal.x}
          x={portal.x}
          color={portal.color}
          accent={portal.accent}
          phase={portal.phase}
          active={activeIndex === idx}
          reducedMotion={reducedMotion}
        />
      ))}
    </Canvas>
  );
}
