"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";

function DomainPortalsMesh({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);
  const p1Ref = useRef<THREE.Mesh>(null);
  const p2Ref = useRef<THREE.Mesh>(null);
  const p3Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    const boost = hovered ? 1.75 : 1.0;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        Math.sin(t * 0.45) * 0.18 + (hovered ? 0.25 : 0),
        0.06
      );
      rootRef.current.position.y = Math.sin(t * 0.9) * 0.08;
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.z += dt * 0.55 * boost;
      orbitRef.current.rotation.x = Math.PI / 2.6;
    }
    if (p1Ref.current) p1Ref.current.rotation.z += dt * 0.85 * boost;
    if (p2Ref.current) p2Ref.current.rotation.y -= dt * 0.95 * boost;
    if (p3Ref.current) p3Ref.current.rotation.z -= dt * 0.85 * boost;
  });

  return (
    <group ref={rootRef}>
      {/* Glowing horizontal connector line linking the 3 domains */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.018, 0.018, 3.2, 8]} />
        <meshBasicMaterial color="#20D9FF" transparent opacity={0.55} />
      </mesh>

      {/* Left Portal: CSE (Electric Blue) */}
      <mesh ref={p1Ref} position={[-1.4, 0.05, 0]}>
        <torusGeometry args={[0.48, 0.06, 12, 40]} />
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#3b82f6"
          emissiveIntensity={hovered ? 1.15 : 0.75}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Center Portal: CSE-AI (Cyan/Violet core) */}
      <mesh ref={p2Ref} position={[0, 0.16, 0.22]}>
        <torusGeometry args={[0.56, 0.065, 12, 44]} />
        <meshStandardMaterial
          color="#20D9FF"
          emissive="#20D9FF"
          emissiveIntensity={hovered ? 1.25 : 0.85}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* Right Portal: CSE-CS (Electric Cyan/Blue) */}
      <mesh ref={p3Ref} position={[1.4, 0.05, 0]}>
        <torusGeometry args={[0.48, 0.06, 12, 40]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#20D9FF"
          emissiveIntensity={hovered ? 1.15 : 0.7}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Orbiting semester nodes around the center portal */}
      <group ref={orbitRef}>
        <mesh>
          <torusGeometry args={[1.15, 0.015, 8, 60]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} />
        </mesh>
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx / 4) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 1.15, Math.sin(angle) * 1.15, 0]}
            >
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial
                color="#F5F7FF"
                emissive={idx % 2 === 0 ? "#20D9FF" : "#3b82f6"}
                emissiveIntensity={1.15}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function NotesStackMesh({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const topPageRef = useRef<THREE.Group>(null);
  const midPageRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        -0.38 + Math.sin(t * 0.6) * 0.16 + (hovered ? 0.24 : 0),
        0.06
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -0.46 + (hovered ? 0.12 : 0),
        0.06
      );
      rootRef.current.position.y = -0.05 + Math.sin(t * 1.1) * 0.1;
    }

    // Gentle continuous open/close page motion
    const lift = hovered ? 0.62 : 0.34 + Math.sin(t * 1.2) * 0.18;
    if (topPageRef.current) {
      topPageRef.current.rotation.z = lift;
    }
    if (midPageRef.current) {
      midPageRef.current.rotation.z = lift * 0.55;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.05, 0]}>
      {/* Base solid booklet cover */}
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[1.65, 0.12, 2.05]} />
        <meshStandardMaterial
          color="#16121f"
          emissive="#FF8A24"
          emissiveIntensity={0.25}
          metalness={0.65}
          roughness={0.3}
        />
      </mesh>

      {/* Thick stacked white-tinted notes block */}
      <mesh position={[0.02, -0.07, 0]}>
        <boxGeometry args={[1.56, 0.2, 1.94]} />
        <meshStandardMaterial
          color="#e5eaf5"
          emissive="#FFC15A"
          emissiveIntensity={0.14}
          roughness={0.4}
        />
      </mesh>

      {/* Glowing orange spine bar */}
      <mesh position={[-0.82, -0.06, 0]}>
        <boxGeometry args={[0.12, 0.42, 2.05]} />
        <meshStandardMaterial
          color="#FF8A24"
          emissive="#FF8A24"
          emissiveIntensity={0.95}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>

      {/* Middle hinged page */}
      <group ref={midPageRef} position={[-0.76, 0.05, 0]}>
        <mesh position={[0.76, 0, 0]}>
          <boxGeometry args={[1.52, 0.03, 1.9]} />
          <meshStandardMaterial
            color="#f5e6cc"
            emissive="#FFC15A"
            emissiveIntensity={0.28}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Top hinged page with glowing orange important-topic bars */}
      <group ref={topPageRef} position={[-0.76, 0.09, 0]}>
        <mesh position={[0.76, 0, 0]}>
          <boxGeometry args={[1.52, 0.035, 1.9]} />
          <meshStandardMaterial
            color="#fff4e0"
            emissive="#FF8A24"
            emissiveIntensity={0.22}
            roughness={0.3}
          />
        </mesh>
        {/* Orange glowing highlight strip (UNIT / topic label) */}
        <mesh position={[0.62, 0.024, -0.45]}>
          <boxGeometry args={[0.92, 0.015, 0.16]} />
          <meshBasicMaterial color="#FF8A24" />
        </mesh>
        <mesh position={[0.68, 0.024, -0.1]}>
          <boxGeometry args={[1.05, 0.012, 0.08]} />
          <meshBasicMaterial color="#FFC15A" />
        </mesh>
        <mesh position={[0.58, 0.024, 0.16]}>
          <boxGeometry args={[0.85, 0.012, 0.08]} />
          <meshBasicMaterial color="#FFAA45" />
        </mesh>
      </group>
    </group>
  );
}

export default function WhyChoose3DCanvas({
  variant,
  hovered = false,
  reducedMotion = false,
}: {
  variant: "portals" | "notes";
  hovered?: boolean;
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
      camera={{
        position: variant === "portals" ? [0, 0.1, 3.85] : [0, 0.75, 3.25],
        fov: 42,
      }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(gl.domElement);
      }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 4]} intensity={1.2} color="#ffffff" />
      <pointLight
        position={[-2, 1, 2]}
        intensity={1.5}
        color={variant === "portals" ? "#20D9FF" : "#FF8A24"}
      />
      <pointLight
        position={[2, -1, 2]}
        intensity={1.2}
        color={variant === "portals" ? "#3b82f6" : "#FFC15A"}
      />
      {variant === "portals" ? (
        <DomainPortalsMesh hovered={hovered} reducedMotion={reducedMotion} />
      ) : (
        <NotesStackMesh hovered={hovered} reducedMotion={reducedMotion} />
      )}
    </Canvas>
  );
}
