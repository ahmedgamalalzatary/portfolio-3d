"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction, type BloomEffect } from "postprocessing";
import * as THREE from "three";
import { easing } from "maath";
import { Orb } from "./Orb";
import { Galaxy } from "./Galaxy";
import { Shards } from "./Shards";
import { orbFx, sceneTarget } from "@/lib/store";

function CameraRig() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;
    easing.damp3(
      cam.position,
      [state.pointer.x * 0.35, state.pointer.y * 0.25, sceneTarget.camZ],
      0.5,
      dt,
    );
    cam.lookAt(0, 0, 0);
  });
  return null;
}

// bloom flares while the orb charges and when it bursts
function ReactiveBloom() {
  const bloom = useRef<BloomEffect>(null);
  useFrame(() => {
    const b = bloom.current;
    if (b) b.intensity = 0.9 + orbFx.charge * 0.7 + orbFx.burst * 0.9;
  });
  return <Bloom ref={bloom} intensity={0.9} luminanceThreshold={0.22} luminanceSmoothing={0.4} mipmapBlur />;
}

const caOffset = new THREE.Vector2(0.0007, 0.0009);

export default function Scene() {
  const [mobile, setMobile] = useState(false);
  const [dpr, setDpr] = useState(1.5);
  const [effects, setEffects] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <Canvas
      dpr={dpr}
      // the canvas sits behind the page, so listen on the body and map client coords
      eventSource={document.body}
      eventPrefix="client"
      camera={{ position: [0, 0, 6], fov: 40, near: 0.1, far: 100 }}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl }) => {
        gl.setClearColor("#05050a");
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          setEffects(false);
        }}
        onIncline={() => setDpr(mobile ? 1.25 : 1.75)}
      />
      <fog attach="fog" args={["#05050a", 8, 22]} />
      <CameraRig />
      <Suspense fallback={null}>
        <Orb detail={mobile ? 40 : 72} />
        <Galaxy count={mobile ? 9000 : 26000} />
        <Shards />
        <Environment resolution={128} frames={1}>
          <Lightformer form="ring" intensity={4} color="#ff7a4d" position={[-4, 3, 2]} scale={4} />
          <Lightformer form="rect" intensity={3} color="#7c5cff" position={[5, -2, 3]} scale={[6, 3, 1]} />
          <Lightformer form="rect" intensity={2} color="#ffffff" position={[0, 6, -4]} scale={[10, 1, 1]} />
        </Environment>
      </Suspense>
      {effects && (
        <EffectComposer multisampling={0}>
          <ReactiveBloom />
          <ChromaticAberration offset={caOffset} radialModulation={false} modulationOffset={0} />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.45} />
          <Vignette eskil={false} offset={0.2} darkness={0.85} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
