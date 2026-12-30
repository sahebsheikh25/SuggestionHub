"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";

function BrandPrismMesh({ variant }: { variant: "shield" | "orbit" }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (outerRef.current) {
      outerRef.current.rotation.y += delta * 0.45;
      outerRef.current.rotation.x = Math.sin(t * 0.5) * 0.18;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.28;
      ringARef.current.rotation.x = Math.PI / 2.8;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= delta * 0.32;
      ringBRef.current.rotation.z = Math.PI / 4;
    }
  });

  return (
    <group>
      <Float speed={1.8} rotationIntensity={0.35} floatIntensity={0.55}>
        <mesh ref={outerRef}>
          {variant === "shield" ? (
            <octahedronGeometry args={[0.92, 0]} />
          ) : (
            <dodecahedronGeometry args={[0.85, 0]} />
          )}
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={0.65}
            metalness={0.85}
            roughness={0.12}
            wireframe
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#a855f7"
            emissiveIntensity={0.95}
            transparent
            opacity={0.78}
            metalness={0.75}
            roughness={0.15}
          />
        </mesh>
      </Float>

      <mesh ref={ringARef}>
        <torusGeometry args={[1.45, 0.02, 12, 72]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.55} />
      </mesh>
      <mesh ref={ringBRef}>
        <torusGeometry args={[1.18, 0.015, 12, 64]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.6} />
      </mesh>
      <Sparkles count={28} scale={4.2} size={1.5} speed={0.35} color="#38f5ff" opacity={0.55} />
    </group>
  );
}

export default function Brand3DCanvas({ variant = "shield" }: { variant?: "shield" | "orbit" }) {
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
      camera={{ position: [0, 0, 4.1], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      className="h-full w-full"
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(gl.domElement);
      }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 4, 4]} intensity={1.2} color="#c8f4ff" />
      <pointLight position={[-3, -2, 3]} intensity={1.1} color="#8b5cf6" />
      <BrandPrismMesh variant={variant} />
    </Canvas>
  );
}
