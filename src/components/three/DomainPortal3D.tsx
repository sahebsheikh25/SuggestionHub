"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";
import type { DomainId } from "@/types/academic";

function CameraRig({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  useFrame((state) => {
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    const targetZ = hovered ? 3.15 : 3.55;
    const targetX = hovered ? Math.sin(t * 0.8) * 0.28 : Math.sin(t * 0.35) * 0.14;
    const targetY = hovered ? 0.18 + Math.cos(t * 0.7) * 0.1 : Math.cos(t * 0.3) * 0.08;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.06);
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.05);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.05);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

function CodeParticleCloud({
  color,
  secondary,
  count = 56,
  reducedMotion,
}: {
  color: string;
  secondary: string;
  count?: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(color);
    const c2 = new THREE.Color(secondary);

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 17.31 + 0.5) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 53.7 + 1.9) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 91.1 + 3.1) * 43758.5453;
      const r3 = s3 - Math.floor(s3);
      const radius = 0.85 + r1 * 1.05;
      const angle = r2 * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (r3 - 0.5) * 1.5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      const c = i % 2 === 0 ? c1 : c2;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count, color, secondary]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);
    ref.current.rotation.y = t * 0.34;
    ref.current.rotation.x = Math.sin(t * 0.4) * 0.14;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.055}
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

/** CSE — Rotating 3D processor chip, sequential glowing circuit traces, binary particles */
function ProcessorPortal({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const chipRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const traceMatsRef = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const nodeMatsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const boost = hovered ? 1.9 : 1;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    if (chipRef.current) {
      chipRef.current.rotation.y += dt * 0.65 * boost;
      chipRef.current.rotation.x = -0.32 + Math.sin(t * 0.75) * 0.16;
    }
    if (outerRingRef.current) outerRingRef.current.rotation.z += dt * 0.42 * boost;
    if (innerRingRef.current) innerRingRef.current.rotation.y -= dt * 0.65 * boost;

    // Sequential illumination wave across outward circuit-board paths
    traceMatsRef.current.forEach((mat, idx) => {
      if (!mat) return;
      const wave = 0.5 + 0.5 * Math.sin(t * 3.4 - idx * 0.75);
      mat.opacity = 0.25 + wave * (hovered ? 0.75 : 0.6);
    });
    nodeMatsRef.current.forEach((mat, idx) => {
      if (!mat) return;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.4 - idx * 0.75);
      mat.emissiveIntensity = 0.45 + pulse * (hovered ? 1.65 : 1.15);
    });
  });

  const traceAngles = [0, 1, 2, 3, 4, 5, 6, 7];
  const pinOffsets = [-0.3, -0.1, 0.1, 0.3];

  return (
    <Float speed={reducedMotion ? 0.5 : 2} rotationIntensity={0.2} floatIntensity={0.38}>
      <group>
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.22, 0.075, 14, 64]} />
          <meshStandardMaterial
            color="#3b82f6"
            emissive="#2563eb"
            emissiveIntensity={hovered ? 1.3 : 0.8}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>
        <mesh ref={innerRingRef}>
          <torusGeometry args={[0.96, 0.036, 12, 56]} />
          <meshStandardMaterial
            color="#20D9FF"
            emissive="#20D9FF"
            emissiveIntensity={hovered ? 1.4 : 0.9}
            metalness={0.75}
            roughness={0.15}
          />
        </mesh>

        {/* Outward circuit-board traces & glowing data nodes */}
        {traceAngles.map((idx) => {
          const angle = (idx / traceAngles.length) * Math.PI * 2;
          return (
            <group key={idx} rotation={[0, 0, angle]} position={[0, 0, -0.14]}>
              <mesh position={[0.76, 0, 0]}>
                <boxGeometry args={[0.62, 0.03, 0.02]} />
                <meshBasicMaterial
                  ref={(el) => {
                    traceMatsRef.current[idx] = el;
                  }}
                  color={idx % 2 === 0 ? "#20D9FF" : "#60a5fa"}
                  transparent
                  opacity={0.7}
                />
              </mesh>
              <mesh position={[1.08, 0, 0.02]}>
                <sphereGeometry args={[0.052, 10, 10]} />
                <meshStandardMaterial
                  ref={(el) => {
                    nodeMatsRef.current[idx] = el;
                  }}
                  color="#F5F7FF"
                  emissive={idx % 2 === 0 ? "#20D9FF" : "#3b82f6"}
                  emissiveIntensity={1.1}
                />
              </mesh>
            </group>
          );
        })}

        {/* Central rotating 3D processor chip */}
        <group ref={chipRef}>
          <mesh>
            <boxGeometry args={[0.8, 0.8, 0.18]} />
            <meshStandardMaterial
              color="#0b1c40"
              emissive="#2563eb"
              emissiveIntensity={0.45}
              metalness={0.92}
              roughness={0.18}
            />
          </mesh>
          {/* Die surface */}
          <mesh position={[0, 0, 0.1]}>
            <boxGeometry args={[0.48, 0.48, 0.045]} />
            <meshStandardMaterial
              color="#20D9FF"
              emissive="#20D9FF"
              emissiveIntensity={hovered ? 1.45 : 0.95}
              metalness={0.75}
              roughness={0.12}
            />
          </mesh>
          {/* Gold/cyan inner silicon grid bar */}
          <mesh position={[0, 0, 0.13]}>
            <boxGeometry args={[0.22, 0.22, 0.02]} />
            <meshBasicMaterial color="#090D18" />
          </mesh>
          {pinOffsets.map((o) => (
            <group key={o}>
              <mesh position={[o, 0.49, 0]}>
                <boxGeometry args={[0.048, 0.17, 0.05]} />
                <meshBasicMaterial color="#20D9FF" />
              </mesh>
              <mesh position={[o, -0.49, 0]}>
                <boxGeometry args={[0.048, 0.17, 0.05]} />
                <meshBasicMaterial color="#20D9FF" />
              </mesh>
              <mesh position={[0.49, o, 0]}>
                <boxGeometry args={[0.17, 0.048, 0.05]} />
                <meshBasicMaterial color="#60a5fa" />
              </mesh>
              <mesh position={[-0.49, o, 0]}>
                <boxGeometry args={[0.17, 0.048, 0.05]} />
                <meshBasicMaterial color="#60a5fa" />
              </mesh>
            </group>
          ))}
        </group>

        <CodeParticleCloud color="#20D9FF" secondary="#3b82f6" reducedMotion={reducedMotion} />
      </group>
    </Float>
  );
}

/** CSE-AI — Pulsing neural network core, connected line segments, holographic sphere */
function NeuralCorePortal({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const netRef = useRef<THREE.Group>(null);
  const holoRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const waveRef = useRef<THREE.Mesh>(null);
  const nodeMatsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const nodeMeshesRef = useRef<Array<THREE.Mesh | null>>([]);

  const { nodePositions, lineGeo } = useMemo(() => {
    const pts: Array<[number, number, number]> = [
      [0.72, 0.28, 0.12],
      [-0.72, 0.28, -0.15],
      [0.36, -0.68, 0.22],
      [-0.42, -0.64, 0.16],
      [0, 0.78, -0.18],
      [0.16, 0.1, 0.72],
      [-0.24, -0.08, -0.68],
    ];
    const verts: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      // Connect each node to the AI center and neighboring nodes
      verts.push(0, 0, 0, pts[i][0], pts[i][1], pts[i][2]);
      const next = pts[(i + 1) % pts.length];
      verts.push(pts[i][0], pts[i][1], pts[i][2], next[0], next[1], next[2]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return { nodePositions: pts, lineGeo: geo };
  }, []);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
    };
  }, [lineGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const boost = hovered ? 1.9 : 1;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.78 * boost;
      coreRef.current.rotation.x += dt * 0.42 * boost;
      const pulse = 1 + Math.sin(t * 2.5) * 0.08;
      coreRef.current.scale.setScalar(hovered ? pulse * 1.12 : pulse);
    }
    if (netRef.current) netRef.current.rotation.y -= dt * 0.48 * boost;
    if (holoRef.current) {
      holoRef.current.rotation.y += dt * 0.3 * boost;
      holoRef.current.rotation.x -= dt * 0.2 * boost;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.46 * boost;
      ringRef.current.rotation.x = Math.sin(t * 0.6) * 0.32;
    }
    if (waveRef.current) {
      const s = 0.65 + ((t * 0.42) % 1) * 0.75;
      waveRef.current.scale.setScalar(s);
      const mat = waveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.55 * (1 - ((t * 0.42) % 1)));
    }

    // Nodes pulse independently
    nodeMeshesRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const p = 0.85 + Math.sin(t * 2.8 + idx * 1.15) * 0.28;
      mesh.scale.setScalar(p);
    });
    nodeMatsRef.current.forEach((mat, idx) => {
      if (!mat) return;
      mat.emissiveIntensity = 0.7 + (0.5 + 0.5 * Math.sin(t * 2.8 + idx * 1.15)) * 1.25;
    });
  });

  return (
    <Float speed={reducedMotion ? 0.5 : 2.1} rotationIntensity={0.25} floatIntensity={0.4}>
      <group>
        <mesh ref={ringRef}>
          <torusGeometry args={[1.22, 0.072, 14, 64]} />
          <meshStandardMaterial
            color="#9875FF"
            emissive="#9875FF"
            emissiveIntensity={hovered ? 1.3 : 0.82}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>

        {/* Subtle rotating holographic sphere */}
        <mesh ref={holoRef}>
          <sphereGeometry args={[0.95, 18, 14]} />
          <meshBasicMaterial color="#9875FF" wireframe transparent opacity={0.24} />
        </mesh>

        {/* Emitted energy wave ring */}
        <mesh ref={waveRef}>
          <torusGeometry args={[0.85, 0.022, 8, 48]} />
          <meshBasicMaterial color="#20D9FF" transparent opacity={0.45} />
        </mesh>

        {/* Central glowing AI core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial
            color="#ede9fe"
            emissive="#9875FF"
            emissiveIntensity={hovered ? 1.4 : 0.95}
            metalness={0.8}
            roughness={0.15}
            wireframe
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial
            color="#20D9FF"
            emissive="#a855f7"
            emissiveIntensity={1.25}
          />
        </mesh>

        {/* Connected neural network nodes & glowing connection edges */}
        <group ref={netRef}>
          <lineSegments geometry={lineGeo}>
            <lineBasicMaterial color="#20D9FF" transparent opacity={0.72} />
          </lineSegments>
          {nodePositions.map((pos, idx) => (
            <mesh
              key={idx}
              position={pos}
              ref={(el) => {
                nodeMeshesRef.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial
                ref={(el) => {
                  nodeMatsRef.current[idx] = el;
                }}
                color="#F5F7FF"
                emissive={idx % 2 === 0 ? "#20D9FF" : "#c084fc"}
                emissiveIntensity={1.2}
              />
            </mesh>
          ))}
        </group>

        <CodeParticleCloud color="#20D9FF" secondary="#9875FF" reducedMotion={reducedMotion} />
      </group>
    </Float>
  );
}

/** CSE-CS — Floating 3D cyber shield, rotating lock core, security rings & scanning beam */
function CyberShieldPortal({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const shieldRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const netRef = useRef<THREE.Group>(null);

  const { shieldGeo, netLineGeo, secNodes } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.62);
    shape.lineTo(0.46, 0.38);
    shape.lineTo(0.4, -0.15);
    shape.quadraticCurveTo(0.26, -0.48, 0, -0.64);
    shape.quadraticCurveTo(-0.26, -0.48, -0.4, -0.15);
    shape.lineTo(-0.46, 0.38);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
    });
    geo.center();

    const nodes: Array<[number, number, number]> = [
      [0.88, 0.45, -0.1],
      [-0.86, 0.42, -0.1],
      [0.85, -0.42, -0.15],
      [-0.85, -0.45, -0.15],
    ];
    const verts: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      verts.push(0, 0, -0.1, nodes[i][0], nodes[i][1], nodes[i][2]);
      const nxt = nodes[(i + 1) % nodes.length];
      verts.push(nodes[i][0], nodes[i][1], nodes[i][2], nxt[0], nxt[1], nxt[2]);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return { shieldGeo: geo, netLineGeo: lineGeo, secNodes: nodes };
  }, []);

  useEffect(() => {
    return () => {
      shieldGeo.dispose();
      netLineGeo.dispose();
    };
  }, [shieldGeo, netLineGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const boost = hovered ? 1.9 : 1;
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    if (shieldRef.current) {
      shieldRef.current.rotation.y = Math.sin(t * 0.85) * 0.42 + (hovered ? 0.25 : 0);
      shieldRef.current.rotation.x = Math.cos(t * 0.6) * 0.1;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 1.15 * boost;
      coreRef.current.rotation.z += dt * 0.45 * boost;
    }
    if (outerRef.current) {
      outerRef.current.rotation.z += dt * 0.4 * boost;
      outerRef.current.rotation.x = Math.sin(t * 0.5) * 0.22;
    }
    if (midRef.current) {
      midRef.current.rotation.y -= dt * 0.68 * boost;
      midRef.current.rotation.x = Math.PI / 3;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z -= dt * 0.9 * boost;
      innerRef.current.rotation.y = Math.PI / 5;
    }
    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 1.9) * 0.52;
    }
    if (netRef.current) {
      netRef.current.rotation.z = Math.sin(t * 0.35) * 0.12;
    }
  });

  return (
    <Float speed={reducedMotion ? 0.5 : 2} rotationIntensity={0.2} floatIntensity={0.4}>
      <group>
        {/* Multiple orbiting security rings at distinct speeds & axes */}
        <mesh ref={outerRef}>
          <torusGeometry args={[1.22, 0.072, 14, 64]} />
          <meshStandardMaterial
            color="#20D9FF"
            emissive="#20D9FF"
            emissiveIntensity={hovered ? 1.3 : 0.82}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>
        <mesh ref={midRef}>
          <torusGeometry args={[0.98, 0.036, 12, 56]} />
          <meshStandardMaterial
            color="#25D6A2"
            emissive="#25D6A2"
            emissiveIntensity={hovered ? 1.35 : 0.9}
            metalness={0.75}
            roughness={0.15}
          />
        </mesh>
        <mesh ref={innerRef}>
          <torusGeometry args={[0.84, 0.022, 10, 48]} />
          <meshStandardMaterial
            color="#9875FF"
            emissive="#9875FF"
            emissiveIntensity={0.85}
          />
        </mesh>

        {/* Connected pulsing threat-network nodes */}
        <group ref={netRef}>
          <lineSegments geometry={netLineGeo}>
            <lineBasicMaterial color="#25D6A2" transparent opacity={0.45} />
          </lineSegments>
          {secNodes.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.068, 10, 10]} />
              <meshStandardMaterial
                color="#F5F7FF"
                emissive={idx === 2 ? "#f43f5e" : "#25D6A2"}
                emissiveIntensity={1.2}
              />
            </mesh>
          ))}
        </group>

        {/* Extruded 3D Cybersecurity Shield + rotating security core + scanning beam */}
        <group ref={shieldRef}>
          <mesh geometry={shieldGeo}>
            <meshStandardMaterial
              color="#072830"
              emissive="#20D9FF"
              emissiveIntensity={hovered ? 0.72 : 0.42}
              metalness={0.88}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={coreRef} position={[0, 0.02, 0.14]}>
            <octahedronGeometry args={[0.19, 0]} />
            <meshStandardMaterial
              color="#25D6A2"
              emissive="#25D6A2"
              emissiveIntensity={1.35}
            />
          </mesh>
          {/* Scanning beam sweeping vertically across the shield */}
          <mesh ref={scanRef} position={[0, 0, 0.15]}>
            <boxGeometry args={[0.92, 0.032, 0.015]} />
            <meshBasicMaterial color="#25D6A2" transparent opacity={0.92} />
          </mesh>
        </group>

        <CodeParticleCloud color="#25D6A2" secondary="#20D9FF" reducedMotion={reducedMotion} />
      </group>
    </Float>
  );
}

export default function DomainPortal3D({
  domainId,
  hovered = false,
  reducedMotion = false,
}: {
  domainId: DomainId;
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
      camera={{ position: [0, 0, 3.55], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(gl.domElement);
      }}
    >
      <ambientLight intensity={0.68} />
      <directionalLight position={[3, 4, 4]} intensity={1.25} color="#ffffff" />
      <pointLight
        position={[-2, -2, 3]}
        intensity={1.7}
        color={domainId === "cse-cs" ? "#25D6A2" : domainId === "cse-ai" ? "#9875FF" : "#3b82f6"}
      />
      <pointLight
        position={[2, 2, 3]}
        intensity={1.7}
        color={domainId === "cse-cs" ? "#f43f5e" : "#20D9FF"}
      />
      <CameraRig hovered={hovered} reducedMotion={reducedMotion} />

      {domainId === "cse" && (
        <ProcessorPortal hovered={hovered} reducedMotion={reducedMotion} />
      )}
      {domainId === "cse-ai" && (
        <NeuralCorePortal hovered={hovered} reducedMotion={reducedMotion} />
      )}
      {domainId === "cse-cs" && (
        <CyberShieldPortal hovered={hovered} reducedMotion={reducedMotion} />
      )}
    </Canvas>
  );
}
