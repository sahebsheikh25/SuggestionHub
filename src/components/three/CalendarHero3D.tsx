"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";

function CalendarParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const count = 84;

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#20D9FF"),
      new THREE.Color("#FF8A24"),
      new THREE.Color("#9875FF"),
    ];
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 15.7 + 0.9) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 41.3 + 2.4) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 77.9 + 5.1) * 43758.5453;
      const r3 = s3 - Math.floor(s3);
      const r = 1.6 + r1 * 1.45;
      const a = r2 * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = (r3 - 0.5) * 2.2;
      positions[i * 3 + 2] = Math.sin(a) * r - 0.4;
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
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    ref.current.rotation.y = t * 0.16;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.88}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function CalendarCommandCore({ reducedMotion }: { reducedMotion: boolean }) {
  const boardRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const minuteHandRef = useRef<THREE.Group>(null);
  const hourHandRef = useRef<THREE.Group>(null);
  const docRef = useRef<THREE.Group>(null);

  const tiles = useMemo(() => {
    const out: Array<{ x: number; y: number; color: string }> = [];
    const cols = 4;
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        out.push({
          x: -0.63 + c * 0.42,
          y: 0.22 - r * 0.38,
          color:
            idx === 5
              ? "#FF8A24"
              : idx % 3 === 0
                ? "#20D9FF"
                : "#1e2e52",
        });
      }
    }
    return out;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    if (boardRef.current) {
      boardRef.current.rotation.y = -0.25 + Math.sin(t * 0.55) * 0.22;
      boardRef.current.rotation.x = -0.14 + Math.cos(t * 0.45) * 0.08;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.38;
      ring1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= dt * 0.42;
      ring2Ref.current.rotation.z = Math.PI / 6;
    }
    if (minuteHandRef.current) {
      minuteHandRef.current.rotation.z -= dt * 1.1;
    }
    if (hourHandRef.current) {
      hourHandRef.current.rotation.z -= dt * 0.22;
    }
    if (docRef.current) {
      docRef.current.position.y = -0.35 + Math.sin(t * 1.15) * 0.14;
      docRef.current.rotation.y = -0.45 + Math.cos(t * 0.7) * 0.18;
    }
  });

  return (
    <group>
      {/* Orbiting calendar energy rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.65, 0.032, 12, 72]} />
        <meshStandardMaterial
          color="#20D9FF"
          emissive="#20D9FF"
          emissiveIntensity={0.85}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.88, 0.022, 10, 72]} />
        <meshStandardMaterial
          color="#9875FF"
          emissive="#9875FF"
          emissiveIntensity={0.75}
        />
      </mesh>

      {/* Main Floating 3D Calendar Board */}
      <Float speed={reducedMotion ? 0.5 : 1.8} rotationIntensity={0.14} floatIntensity={0.3}>
        <group ref={boardRef}>
          {/* Deep navy body slab */}
          <mesh>
            <boxGeometry args={[1.95, 1.65, 0.16]} />
            <meshStandardMaterial
              color="#0f1b36"
              emissive="#1e3a8a"
              emissiveIntensity={0.22}
              metalness={0.7}
              roughness={0.28}
            />
          </mesh>
          {/* Glowing orange/gold top header bar */}
          <mesh position={[0, 0.64, 0.085]}>
            <boxGeometry args={[1.86, 0.28, 0.04]} />
            <meshStandardMaterial
              color="#FF8A24"
              emissive="#FF8A24"
              emissiveIntensity={0.85}
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
          {/* Twin metal calendar binder rings */}
          <mesh position={[-0.55, 0.84, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.028, 10, 24]} />
            <meshStandardMaterial color="#20D9FF" emissive="#20D9FF" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[0.55, 0.84, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.028, 10, 24]} />
            <meshStandardMaterial color="#20D9FF" emissive="#20D9FF" emissiveIntensity={0.9} />
          </mesh>
          {/* Protruding 3D date tiles */}
          {tiles.map((tile, idx) => (
            <mesh key={idx} position={[tile.x, tile.y, 0.11]}>
              <boxGeometry args={[0.3, 0.24, 0.05]} />
              <meshStandardMaterial
                color={tile.color}
                emissive={tile.color === "#1e2e52" ? "#0b142d" : tile.color}
                emissiveIntensity={tile.color === "#1e2e52" ? 0.1 : 0.72}
                metalness={0.5}
                roughness={0.28}
              />
            </mesh>
          ))}
        </group>
      </Float>

      {/* Floating 3D Clock on top-right */}
      <Float speed={1.9} rotationIntensity={0.2} floatIntensity={0.35}>
        <group position={[1.38, 0.62, 0.45]}>
          <mesh>
            <torusGeometry args={[0.34, 0.042, 12, 36]} />
            <meshStandardMaterial
              color="#FFC15A"
              emissive="#FF8A24"
              emissiveIntensity={0.9}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <circleGeometry args={[0.31, 32]} />
            <meshBasicMaterial color="#090D18" transparent opacity={0.9} />
          </mesh>
          <group ref={minuteHandRef} position={[0, 0, 0.02]}>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.028, 0.2, 0.02]} />
              <meshBasicMaterial color="#20D9FF" />
            </mesh>
          </group>
          <group ref={hourHandRef} position={[0, 0, 0.03]}>
            <mesh position={[0, 0.065, 0]}>
              <boxGeometry args={[0.036, 0.13, 0.02]} />
              <meshBasicMaterial color="#FFAA45" />
            </mesh>
          </group>
        </group>
      </Float>

      {/* Floating Document / Routine Sheet on bottom-left */}
      <group ref={docRef} position={[-1.4, -0.35, 0.4]}>
        <mesh>
          <boxGeometry args={[0.52, 0.68, 0.04]} />
          <meshStandardMaterial
            color="#0c1c3b"
            emissive="#20D9FF"
            emissiveIntensity={0.35}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.18, 0.03]}>
          <boxGeometry args={[0.34, 0.045, 0.01]} />
          <meshBasicMaterial color="#FF8A24" />
        </mesh>
        <mesh position={[-0.03, 0.03, 0.03]}>
          <boxGeometry args={[0.28, 0.028, 0.01]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
        <mesh position={[0, -0.1, 0.03]}>
          <boxGeometry args={[0.32, 0.028, 0.01]} />
          <meshBasicMaterial color="#B8C3D9" />
        </mesh>
      </group>

      <CalendarParticles reducedMotion={reducedMotion} />
    </group>
  );
}

export default function CalendarHero3D({
  reducedMotion = false,
}: {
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
      camera={{ position: [0, 0.25, 4.35], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(gl.domElement);
      }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 5]} intensity={1.3} color="#ffffff" />
      <pointLight position={[-3, 1, 3]} intensity={1.8} color="#20D9FF" />
      <pointLight position={[3, -1, 3]} intensity={1.6} color="#FF8A24" />
      <CalendarCommandCore reducedMotion={reducedMotion} />
    </Canvas>
  );
}
