"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import { galaxyFragment, galaxyVertex } from "./glsl";
import { orbFx, sceneTarget, scroll } from "@/lib/store";

const noRaycast = () => null;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Galaxy({ count = 24000 }: { count?: number }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = mulberry32(7);
    const branches = 4;
    const radius = 12;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const mixes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rand(), 1.6) * radius + 0.6;
      const branch = ((i % branches) / branches) * Math.PI * 2;
      positions[i * 3] = Math.cos(branch) * r;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = Math.sin(branch) * r;
      const spread = (n: number) => Math.pow(rand(), 3) * (rand() < 0.5 ? 1 : -1) * 0.45 * n;
      randoms[i * 3] = spread(r * 0.6);
      randoms[i * 3 + 1] = spread(r * 0.25);
      randoms[i * 3 + 2] = spread(r * 0.6);
      scales[i] = 0.3 + rand() * 1.1;
      mixes[i] = Math.min(r / radius + rand() * 0.15, 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 55 },
      uPixelRatio: { value: Math.min(dpr, 2) },
      uInner: { value: new THREE.Color("#ffb38a") },
      uOuter: { value: new THREE.Color("#5b6cff") },
    }),
    [dpr],
  );

  useFrame((_, delta) => {
    const p = points.current;
    if (!p || !material.current) return;
    const u = material.current.uniforms;
    const dt = Math.min(delta, 0.05);
    u.uTime.value +=
      dt * (1 + Math.min(Math.abs(scroll.velocity) * 0.05, 3) + orbFx.charge * 5 + orbFx.burst * 8);
    // the orb pulls the galaxy in while charging and throws it out on release
    const k = 1 - orbFx.charge * 0.35 + orbFx.burst * 0.55;
    p.scale.setScalar(THREE.MathUtils.damp(p.scale.x, k, 6, dt));
    easing.damp(p.rotation, "x", sceneTarget.galaxyTilt, 0.8, dt);
    p.rotation.y = scroll.progress * Math.PI * 1.2;
    p.position.y = -1.2 + scroll.progress * 1.5;
  });

  return (
    <points ref={points} raycast={noRaycast} geometry={geometry} position={[0, -1.2, -5]}>
      <shaderMaterial
        ref={material}
        vertexShader={galaxyVertex}
        fragmentShader={galaxyFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
