"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { attachWebGLContextGuard } from "@/components/three/webglGuard";

const HUBS = [
  { id: "CSE", pos: new THREE.Vector3(-2.35, 0.72, 0.55), color: "#3b82f6", accent: "#20D9FF" },
  { id: "CSE-AI", pos: new THREE.Vector3(0.0, 1.55, -0.75), color: "#9875FF", accent: "#FFAA45" },
  { id: "CSE-CS", pos: new THREE.Vector3(2.35, -0.58, 0.65), color: "#25D6A2", accent: "#20D9FF" },
] as const;

function DigitalGlobeScene({ reducedMotion }: { reducedMotion: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const packetRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nodeCloudRef = useRef<THREE.Points>(null);
  const { size } = useThree();
  const isCompact = size.width < 520;

  const { curves, tubeGeos, nodeGeo } = useMemo(() => {
    const center = new THREE.Vector3(0, 0, 0);
    const builtCurves: THREE.QuadraticBezierCurve3[] = [];
    const builtTubes: THREE.TubeGeometry[] = [];

    // Curved connections from each domain hub to the central globe
    HUBS.forEach((hub, idx) => {
      const mid = hub.pos.clone().multiplyScalar(0.5);
      mid.y += idx === 1 ? 0.55 : 0.75;
      mid.z += 0.45;
      const curve = new THREE.QuadraticBezierCurve3(center, mid, hub.pos);
      builtCurves.push(curve);
      builtTubes.push(new THREE.TubeGeometry(curve, 36, 0.018, 6, false));
    });

    // Cross-domain link curves forming a true interconnected network
    for (let i = 0; i < HUBS.length; i++) {
      const a = HUBS[i].pos;
      const b = HUBS[(i + 1) % HUBS.length].pos;
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.multiplyScalar(1.18);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      builtCurves.push(curve);
      builtTubes.push(new THREE.TubeGeometry(curve, 32, 0.012, 6, false));
    }

    // Surface nodes distributed evenly around the globe (Fibonacci sphere)
    const count = 90;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#20D9FF"),
      new THREE.Color("#FF8A24"),
      new THREE.Color("#9875FF"),
      new THREE.Color("#25D6A2"),
    ];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const radius = 1.18;

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      positions[i * 3] = Math.cos(theta) * r * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = Math.sin(theta) * r * radius;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    nGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return { curves: builtCurves, tubeGeos: builtTubes, nodeGeo: nGeo };
  }, []);

  useEffect(() => {
    return () => {
      tubeGeos.forEach((g) => g.dispose());
      nodeGeo.dispose();
    };
  }, [tubeGeos, nodeGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const t = state.clock.elapsedTime * (reducedMotion ? 0.25 : 1);

    if (globeRef.current) {
      globeRef.current.rotation.y += dt * 0.38;
      globeRef.current.rotation.x = Math.sin(t * 0.3) * 0.14;
    }
    if (nodeCloudRef.current) {
      nodeCloudRef.current.rotation.y += dt * 0.38;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.24;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 0.18;
    }
    if (rootRef.current) {
      const targetRotY = state.pointer.x * 0.22 + Math.sin(t * 0.24) * 0.12;
      const targetRotX = -state.pointer.y * 0.12;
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
      const targetScale = isCompact ? 0.78 : 1.0;
      const nextScale = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, 0.08);
      rootRef.current.scale.setScalar(nextScale);
    }

    // Move glowing data packets smoothly along every connection curve
    packetRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const curveIndex = idx % curves.length;
      const offset = Math.floor(idx / curves.length) * 0.5;
      const u = (t * (0.28 + (curveIndex % 3) * 0.07) + offset + curveIndex * 0.14) % 1;
      mesh.position.copy(curves[curveIndex].getPointAt(u));
    });
  });

  return (
    <group ref={rootRef} scale={isCompact ? 0.78 : 1}>
      {/* Central Digital Globe */}
      <group ref={globeRef}>
        {/* Wireframe latitude/longitude shell */}
        <mesh>
          <sphereGeometry args={[1.15, 22, 16]} />
          <meshBasicMaterial
            color="#20D9FF"
            wireframe
            transparent
            opacity={0.42}
          />
        </mesh>
        {/* Inner glowing translucent energy core */}
        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color="#0b1d45"
            emissive="#20D9FF"
            emissiveIntensity={0.62}
            transparent
            opacity={0.76}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#FF8A24"
            emissive="#FF8A24"
            emissiveIntensity={0.9}
            wireframe
          />
        </mesh>
      </group>

      {/* Orbiting globe node cloud */}
      <points ref={nodeCloudRef} geometry={nodeGeo}>
        <pointsMaterial
          size={0.075}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Tilted orbital rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[1.55, 0.018, 10, 72]} />
        <meshBasicMaterial color="#FF8A24" transparent opacity={0.58} />
      </mesh>
      <mesh ref={ringBRef} rotation={[Math.PI / 1.9, -0.45, 0]}>
        <torusGeometry args={[1.82, 0.014, 10, 72]} />
        <meshBasicMaterial color="#9875FF" transparent opacity={0.48} />
      </mesh>

      {/* Domain Hub Nodes (CSE / CSE-AI / CSE-CS) */}
      {HUBS.map((hub) => (
        <group key={hub.id} position={hub.pos}>
          <mesh>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial
              color="#F5F7FF"
              emissive={hub.color}
              emissiveIntensity={1.15}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.28, 0.018, 8, 32]} />
            <meshBasicMaterial color={hub.accent} transparent opacity={0.85} />
          </mesh>
        </group>
      ))}

      {/* Curved network connection tubes */}
      {tubeGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshBasicMaterial
            color={idx < 3 ? HUBS[idx].color : "#20D9FF"}
            transparent
            opacity={idx < 3 ? 0.58 : 0.34}
          />
        </mesh>
      ))}

      {/* 12 moving glowing data particles traveling continuously along the arcs */}
      {Array.from({ length: 12 }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            packetRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial
            color={idx % 3 === 0 ? "#FFAA45" : idx % 3 === 1 ? "#20D9FF" : "#c084fc"}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function DomainNetworkGlobe3D({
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
      camera={{ position: [0, 0.35, 5.4], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl }) => {
        detachGuardRef.current?.();
        detachGuardRef.current = attachWebGLContextGuard(gl.domElement);
      }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-3, 1, 3]} intensity={1.8} color="#20D9FF" />
      <pointLight position={[3, -1, 3]} intensity={1.6} color="#FF8A24" />
      <DigitalGlobeScene reducedMotion={reducedMotion} />
    </Canvas>
  );
}
