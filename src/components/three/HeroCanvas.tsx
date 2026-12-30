"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";

interface SceneInputState {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
}

/**
 * Real-time animated 3D connected network background:
 * drifting glowing nodes linked dynamically by distance-faded 3D lines.
 */
function NetworkConstellation({
  nodeCount,
  inputRef,
  reducedMotion,
}: {
  nodeCount: number;
  inputRef: React.MutableRefObject<SceneInputState>;
  reducedMotion: boolean;
}) {
  const nodesRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const {
    nodeGeo,
    lineGeo,
    basePositions,
    velocities,
    phases,
    maxSegments,
    maxDist,
  } = useMemo(() => {
    const positions = new Float32Array(nodeCount * 3);
    const colors = new Float32Array(nodeCount * 3);
    const basePos = new Float32Array(nodeCount * 3);
    const vel = new Float32Array(nodeCount * 3);
    const ph = new Float32Array(nodeCount);

    const palette = [
      new THREE.Color("#20D9FF"),
      new THREE.Color("#3b82f6"),
      new THREE.Color("#9875FF"),
      new THREE.Color("#FF8A24"),
    ];

    for (let i = 0; i < nodeCount; i++) {
      const s1 = Math.sin(i * 17.31 + 0.9) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 53.77 + 2.4) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 91.13 + 5.7) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      const x = (r1 - 0.5) * 11.2;
      const y = (r2 - 0.5) * 6.4;
      const z = -1.6 - r3 * 4.4;

      basePos[i * 3] = x;
      basePos[i * 3 + 1] = y;
      basePos[i * 3 + 2] = z;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      vel[i * 3] = 0.25 + r1 * 0.35;
      vel[i * 3 + 1] = 0.2 + r2 * 0.3;
      vel[i * 3 + 2] = 0.15 + r3 * 0.22;
      ph[i] = r1 * Math.PI * 2;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    nGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const segCap = nodeCount * 5;
    const linePos = new Float32Array(segCap * 2 * 3);
    const lineCol = new Float32Array(segCap * 2 * 3);
    const lGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(linePos, 3);
    const colAttr = new THREE.BufferAttribute(lineCol, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    colAttr.setUsage(THREE.DynamicDrawUsage);
    lGeo.setAttribute("position", posAttr);
    lGeo.setAttribute("color", colAttr);
    lGeo.setDrawRange(0, 0);

    return {
      nodeGeo: nGeo,
      lineGeo: lGeo,
      basePositions: basePos,
      velocities: vel,
      phases: ph,
      maxSegments: segCap,
      maxDist: nodeCount <= 24 ? 3.2 : 2.65,
    };
  }, [nodeCount]);

  useEffect(() => {
    return () => {
      nodeGeo.dispose();
      lineGeo.dispose();
    };
  }, [nodeGeo, lineGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    const nPos = nodeGeo.attributes.position as THREE.BufferAttribute;
    const px = inputRef.current.pointerX * 0.32;
    const py = inputRef.current.pointerY * 0.22;

    for (let i = 0; i < nodeCount; i++) {
      const ix = i * 3;
      const p = phases[i];
      const x = basePositions[ix] + Math.sin(t * velocities[ix] + p) * 0.65 + px;
      const y = basePositions[ix + 1] + Math.cos(t * velocities[ix + 1] + p * 1.2) * 0.45 + py;
      const z = basePositions[ix + 2] + Math.sin(t * velocities[ix + 2] + p * 0.8) * 0.35;
      nPos.setXYZ(i, x, y, z);
    }
    nPos.needsUpdate = true;

    const lPos = lineGeo.attributes.position as THREE.BufferAttribute;
    const lCol = lineGeo.attributes.color as THREE.BufferAttribute;
    const arr = nPos.array as Float32Array;
    const maxDistSq = maxDist * maxDist;
    let segIdx = 0;

    for (let i = 0; i < nodeCount && segIdx < maxSegments; i++) {
      const ax = arr[i * 3];
      const ay = arr[i * 3 + 1];
      const az = arr[i * 3 + 2];

      for (let j = i + 1; j < nodeCount && segIdx < maxSegments; j++) {
        const bx = arr[j * 3];
        const by = arr[j * 3 + 1];
        const bz = arr[j * 3 + 2];
        const dx = ax - bx;
        const dy = ay - by;
        const dz = az - bz;
        const dSq = dx * dx + dy * dy + dz * dz;

        if (dSq < maxDistSq) {
          const strength = 1 - Math.sqrt(dSq) / maxDist;
          const v = segIdx * 2;
          lPos.setXYZ(v, ax, ay, az);
          lPos.setXYZ(v + 1, bx, by, bz);

          // Cyan -> violet cyber gradient tint scaled by distance
          const cyanR = 0.12 * strength;
          const cyanG = 0.85 * strength;
          const cyanB = 1.0 * strength;
          const violetR = 0.6 * strength;
          const violetG = 0.45 * strength;
          const violetB = 1.0 * strength;

          lCol.setXYZ(v, cyanR, cyanG, cyanB);
          lCol.setXYZ(v + 1, violetR, violetG, violetB);
          segIdx++;
        }
      }
    }

    lineGeo.setDrawRange(0, segIdx * 2);
    lPos.needsUpdate = true;
    lCol.needsUpdate = true;
  });

  return (
    <group>
      <points ref={nodesRef} geometry={nodeGeo}>
        <pointsMaterial
          size={0.11}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={linesRef} geometry={lineGeo}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.58}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}

/** Multi-color orbital particle system using BufferGeometry vertex colors */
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
      new THREE.Color("#20D9FF"),
      new THREE.Color("#3b82f6"),
      new THREE.Color("#9875FF"),
      new THREE.Color("#FFAA45"),
    ];

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      const radius = 2.15 + r1 * 4.3;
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
        Math.cos(a) * r + px * 0.4,
        baseY[i] + Math.sin(t * 0.9 + i * 0.4) * 0.22 + py * 0.25,
        Math.sin(a) * r - 0.8
      );
    }
    pos.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.04;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.07}
        vertexColors
        transparent
        opacity={0.9}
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
          <torusGeometry args={[3.9 + idx * 0.95, 0.032, 10, 80, Math.PI]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? "#20D9FF" : "#9875FF"}
            transparent
            opacity={0.3 - idx * 0.06}
          />
        </mesh>
      ))}
      <mesh position={[0, -2.15, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.15, 0.025, 10, 84]} />
        <meshBasicMaterial color="#20D9FF" transparent opacity={0.36} />
      </mesh>
      <mesh position={[0, -2.15, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.25, 0.02, 10, 84]} />
        <meshBasicMaterial color="#FF8A24" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

/**
 * Giant articulated 3D hardcover academic book:
 * - Clearly swings open from a semi-closed book into a wide open spread around its spine
 * - Thick dark-navy & violet covers with glowing cyan/orange edges & spine ribs
 * - Thick stacked left/right page blocks with subtle shadow depth
 * - 10 smooth turning holographic pages sweeping continuously right -> up -> left
 * - Responsive scaling for desktop & mobile viewports
 */
function GiantFloatingBook({
  inputRef,
  reducedMotion,
  baseScale,
}: {
  inputRef: React.MutableRefObject<SceneInputState>;
  reducedMotion: boolean;
  baseScale: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftCoverRef = useRef<THREE.Group>(null);
  const rightCoverRef = useRef<THREE.Group>(null);
  const pageRefs = useRef<Array<THREE.Group | null>>([]);
  const ringRef = useRef<THREE.Mesh>(null);
  const cyanLightRef = useRef<THREE.PointLight>(null);
  const orangeLightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const speed = reducedMotion ? 0.25 : 1;
    const t = state.clock.elapsedTime * speed;
    const scroll = inputRef.current.scrollProgress;

    // Initial dramatic book-opening sweep on load, followed by smooth continuous breathing open/close
    const introOpen = THREE.MathUtils.clamp(t / 1.8, 0, 1);
    const introEase = 1 - Math.pow(1 - introOpen, 3);
    const breathAngle = 0.34 + Math.sin(t * 0.65) * 0.2;
    const openAngle = THREE.MathUtils.lerp(1.22, breathAngle, introEase);

    if (leftCoverRef.current) {
      leftCoverRef.current.rotation.y = openAngle;
    }
    if (rightCoverRef.current) {
      rightCoverRef.current.rotation.y = -openAngle;
    }

    // 10 continuously turning pages hinged at the spine (x = 0) sweeping right -> up (+Z) -> left
    pageRefs.current.forEach((pg, idx) => {
      if (!pg) return;
      const phase = (t * 0.3 + idx * 0.1) % 1;
      const eased = 0.5 - 0.5 * Math.cos(phase * Math.PI);
      const startAngle = -openAngle + 0.04;
      const endAngle = -Math.PI + openAngle - 0.04;
      pg.rotation.y = THREE.MathUtils.lerp(startAngle, endAngle, eased);
    });

    if (rootRef.current) {
      const targetRotY = inputRef.current.pointerX * 0.36 + Math.sin(t * 0.42) * 0.22;
      const targetRotX = -0.28 - inputRef.current.pointerY * 0.16 + Math.cos(t * 0.34) * 0.06;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.06);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.06);
      rootRef.current.position.y = -0.26 + Math.sin(t * 0.85) * 0.22 + scroll * 0.4;
      const scale = baseScale * (1 + scroll * 0.42);
      rootRef.current.scale.setScalar(scale);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.24;
    }

    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = 4.2 + Math.sin(t * 1.4) * 1.1;
      cyanLightRef.current.position.x = -1.7 + Math.sin(t * 0.7) * 0.65;
    }
    if (orangeLightRef.current) {
      orangeLightRef.current.intensity = 3.6 + Math.cos(t * 1.2) * 1.0;
      orangeLightRef.current.position.x = 1.7 + Math.cos(t * 0.65) * 0.65;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.26, 0]} scale={baseScale}>
      <pointLight ref={cyanLightRef} position={[-1.7, 1.2, 1.5]} color="#20D9FF" intensity={4.2} distance={12} />
      <pointLight ref={orangeLightRef} position={[1.7, 1.1, 1.3]} color="#FF8A24" intensity={3.6} distance={12} />
      <pointLight position={[0, -0.6, 1.8]} color="#9875FF" intensity={2.6} distance={10} />

      {/* Central luminous spine with dark cyber ribs */}
      <mesh position={[0, 0, -0.07]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 2.48, 0.24]} />
        <meshStandardMaterial
          color="#0d1b3e"
          emissive="#FF8A24"
          emissiveIntensity={0.65}
          metalness={0.82}
          roughness={0.2}
        />
      </mesh>
      {[-0.82, 0, 0.82].map((y) => (
        <mesh key={y} position={[0, y, -0.19]}>
          <boxGeometry args={[0.34, 0.08, 0.05]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
      ))}

      {/* Left hardcover + thick left page block (initial closed angle prevents frame-0 snap) */}
      <group ref={leftCoverRef} position={[-0.12, 0, 0]} rotation={[0, 1.22, 0]}>
        <mesh position={[-0.95, 0, -0.03]} castShadow receiveShadow>
          <boxGeometry args={[1.92, 2.48, 0.12]} />
          <meshStandardMaterial
            color="#0a1636"
            emissive="#20D9FF"
            emissiveIntensity={0.26}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>
        {/* Glowing neon trim along outer cover edge */}
        <mesh position={[-1.9, 0, 0.03]}>
          <boxGeometry args={[0.06, 2.45, 0.08]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
        {/* Subtle embossed front-cover badge visible while book swings open */}
        <mesh position={[-0.95, 0.35, -0.1]}>
          <boxGeometry args={[1.18, 0.14, 0.02]} />
          <meshBasicMaterial color="#FF8A24" />
        </mesh>
        <mesh position={[-0.95, 0.06, -0.1]}>
          <boxGeometry args={[0.82, 0.06, 0.02]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
        {/* Thick left page stack */}
        <mesh position={[-0.92, 0, 0.13]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 2.28, 0.18]} />
          <meshStandardMaterial
            color="#102a52"
            emissive="#20D9FF"
            emissiveIntensity={0.22}
            roughness={0.38}
          />
        </mesh>
        {/* Illuminated content lines on top left page */}
        <mesh position={[-0.92, 0.56, 0.23]}>
          <boxGeometry args={[1.15, 0.08, 0.01]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
        <mesh position={[-1.02, 0.28, 0.23]}>
          <boxGeometry args={[0.92, 0.045, 0.01]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[-0.96, 0.04, 0.23]}>
          <boxGeometry args={[1.05, 0.045, 0.01]} />
          <meshBasicMaterial color="#94a3b8" />
        </mesh>
      </group>

      {/* Right hardcover + thick right page block */}
      <group ref={rightCoverRef} position={[0.12, 0, 0]} rotation={[0, -1.22, 0]}>
        <mesh position={[0.95, 0, -0.03]} castShadow receiveShadow>
          <boxGeometry args={[1.92, 2.48, 0.12]} />
          <meshStandardMaterial
            color="#11153b"
            emissive="#9875FF"
            emissiveIntensity={0.28}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>
        {/* Glowing violet/orange trim */}
        <mesh position={[1.9, 0, 0.03]}>
          <boxGeometry args={[0.06, 2.45, 0.08]} />
          <meshBasicMaterial color="#FFAA45" />
        </mesh>
        <mesh position={[0.95, 0.35, -0.1]}>
          <boxGeometry args={[1.18, 0.14, 0.02]} />
          <meshBasicMaterial color="#20D9FF" />
        </mesh>
        <mesh position={[0.95, 0.06, -0.1]}>
          <boxGeometry args={[0.82, 0.06, 0.02]} />
          <meshBasicMaterial color="#9875FF" />
        </mesh>
        {/* Thick right page stack */}
        <mesh position={[0.92, 0, 0.13]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 2.28, 0.18]} />
          <meshStandardMaterial
            color="#1d1847"
            emissive="#9875FF"
            emissiveIntensity={0.22}
            roughness={0.38}
          />
        </mesh>
        <mesh position={[0.92, 0.56, 0.23]}>
          <boxGeometry args={[1.15, 0.08, 0.01]} />
          <meshBasicMaterial color="#FF8A24" />
        </mesh>
        <mesh position={[0.82, 0.28, 0.23]}>
          <boxGeometry args={[0.92, 0.045, 0.01]} />
          <meshBasicMaterial color="#c084fc" />
        </mesh>
      </group>

      {/* 10 animated turning 3D pages hinged at the spine (x = 0) */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            pageRefs.current[idx] = el;
          }}
          position={[0, 0, 0.15 + idx * 0.008]}
        >
          <mesh position={[0.84, 0.01, 0]}>
            <planeGeometry args={[1.64, 2.2]} />
            <meshStandardMaterial
              color={idx % 3 === 0 ? "#164e7a" : idx % 3 === 1 ? "#5a3218" : "#34206b"}
              emissive={idx % 3 === 0 ? "#20D9FF" : idx % 3 === 1 ? "#FF8A24" : "#9875FF"}
              emissiveIntensity={0.38}
              transparent
              opacity={0.44}
              side={THREE.DoubleSide}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0.84, 0.5, 0.006]}>
            <planeGeometry args={[1.05, 0.06]} />
            <meshBasicMaterial
              color={idx % 3 === 0 ? "#20D9FF" : idx % 3 === 1 ? "#FFAA45" : "#c084fc"}
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.78, 0.22, 0.006]}>
            <planeGeometry args={[0.92, 0.036]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.62} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Orbiting glowing knowledge ring around the book */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.15, 0]}>
        <torusGeometry args={[2.7, 0.026, 12, 96]} />
        <meshBasicMaterial color="#20D9FF" transparent opacity={0.62} />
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
            opacity={0.62}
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
  nodeCount,
  reducedMotion,
}: {
  inputRef: React.MutableRefObject<SceneInputState>;
  particleCount: number;
  nodeCount: number;
  reducedMotion: boolean;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const isCompact = size.width < 640;
  const bookScale = isCompact ? 0.72 : 1.0;

  useFrame((state) => {
    const scroll = inputRef.current.scrollProgress;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    const baseZ = isCompact ? 8.1 : 6.25;
    const targetZ = baseZ - scroll * 2.3 + Math.sin(t * 0.35) * 0.16;
    const targetY = 0.72 - scroll * 0.45 + Math.cos(t * 0.28) * 0.08;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.07);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.07);
    state.camera.lookAt(inputRef.current.pointerX * 0.32, -0.1 + inputRef.current.pointerY * 0.18, 0);

    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        inputRef.current.pointerX * 0.14,
        0.05
      );
    }
  });

  return (
    <group ref={rigRef}>
      <NetworkConstellation
        nodeCount={nodeCount}
        inputRef={inputRef}
        reducedMotion={reducedMotion}
      />
      <LibraryArches reducedMotion={reducedMotion} />
      <GiantFloatingBook
        inputRef={inputRef}
        reducedMotion={reducedMotion}
        baseScale={bookScale}
      />
      <OrbitalParticles count={particleCount} inputRef={inputRef} reducedMotion={reducedMotion} />

      <FloatingHoloPage position={[-3.1, 1.05, -0.9]} rotation={[0.1, 0.45, -0.08]} accent="#20D9FF" />
      <FloatingHoloPage position={[3.1, 0.9, -1.0]} rotation={[-0.08, -0.45, 0.08]} accent="#9875FF" />
      {!isCompact && (
        <>
          <FloatingHoloPage position={[-2.75, -1.25, -0.5]} rotation={[-0.12, 0.38, -0.06]} accent="#38bdf8" />
          <FloatingHoloPage position={[2.8, -1.2, -0.6]} rotation={[0.08, -0.35, 0.06]} accent="#FF8A24" />
        </>
      )}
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
  const [counts, setCounts] = useState({ particles: 220, nodes: 36 });
  const detachGuardRef = useRef<(() => void) | null>(null);
  const onContextLostRef = useRef(onContextLost);
  const onContextRestoredRef = useRef(onContextRestored);

  useEffect(() => {
    onContextLostRef.current = onContextLost;
    onContextRestoredRef.current = onContextRestored;
  }, [onContextLost, onContextRestored]);

  useEffect(() => {
    const updateCounts = () => {
      const mobile = window.innerWidth < 640;
      setCounts(mobile ? { particles: 90, nodes: 22 } : { particles: 240, nodes: 42 });
    };
    updateCounts();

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
    window.addEventListener("resize", updateCounts, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", updateCounts);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      detachGuardRef.current?.();
      detachGuardRef.current = null;
    };
  }, []);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.72, 6.25], fov: 46 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(
          gl.domElement,
          () => onContextLostRef.current?.(),
          () => onContextRestoredRef.current?.()
        );
      }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 6]} intensity={1.35} color="#d4f6ff" castShadow />
      <directionalLight position={[-5, 2, 4]} intensity={0.85} color="#c4b5fd" />
      <UniverseScene
        inputRef={inputRef}
        particleCount={counts.particles}
        nodeCount={counts.nodes}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
