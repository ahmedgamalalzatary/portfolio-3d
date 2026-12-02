"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { orbFx, sceneTarget } from "@/lib/store";

const noRaycast = () => null;

const SHARDS: { pos: [number, number, number]; scale: number; geo: "oct" | "tet" | "torus" | "ico"; speed: number }[] = [
  { pos: [-4.2, 2.1, -2], scale: 0.32, geo: "oct", speed: 1.2 },
  { pos: [4.6, -2.2, -1.5], scale: 0.26, geo: "tet", speed: 1.6 },
  { pos: [-3.4, -2.6, -0.5], scale: 0.22, geo: "torus", speed: 1 },
  { pos: [3.2, 2.6, -3], scale: 0.4, geo: "ico", speed: 0.8 },
  { pos: [-5.8, -0.4, -4], scale: 0.3, geo: "tet", speed: 1.4 },
  { pos: [6.2, 0.8, -4.5], scale: 0.34, geo: "oct", speed: 1.1 },
];

function Geo({ kind }: { kind: (typeof SHARDS)[number]["geo"] }) {
  switch (kind) {
    case "oct":
      return <octahedronGeometry args={[1, 0]} />;
    case "tet":
      return <tetrahedronGeometry args={[1, 0]} />;
    case "torus":
      return <torusGeometry args={[0.8, 0.28, 24, 64]} />;
    default:
      return <icosahedronGeometry args={[1, 0]} />;
  }
}

export function Shards() {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.z += orbFx.burst * Math.min(delta, 0.05) * 5;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, state.pointer.x * 0.15, 0.04);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -state.pointer.y * 0.1, 0.04);
    const s = Math.max(sceneTarget.intro, 0.001) * (1 - orbFx.charge * 0.25 + orbFx.burst * 0.6);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, s, 0.05));
  });

  return (
    <group ref={group}>
      {SHARDS.map((s, i) => (
        <Float key={i} speed={s.speed} rotationIntensity={2} floatIntensity={1.4} position={s.pos}>
          <mesh scale={s.scale} raycast={noRaycast}>
            <Geo kind={s.geo} />
            <meshPhysicalMaterial
              color="#d9d4ff"
              metalness={1}
              roughness={0.12}
              iridescence={1}
              iridescenceIOR={1.6}
              clearcoat={1}
              flatShading={s.geo !== "torus"}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}
