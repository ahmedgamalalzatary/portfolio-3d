"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import { orbFragment, orbVertex } from "./glsl";
import { orbFx, sceneTarget, scroll } from "@/lib/store";

// [core A, core B, glow C] per palette: ember, violet, aurora. Palettes wrap around.
const PALETTES = [
  ["#2a0a3d", "#ff5a2a", "#ffc38a"],
  ["#120a3d", "#7c5cff", "#ff7ad9"],
  ["#03222d", "#1fd1c4", "#b6ff8a"],
].map((p) => p.map((c) => new THREE.Color(c)));

function paletteColor(slot: number, t: number, out: THREE.Color) {
  const n = PALETTES.length;
  const tt = ((t % n) + n) % n;
  const i = Math.floor(tt);
  return out.copy(PALETTES[i][slot]).lerp(PALETTES[(i + 1) % n][slot], tt - i);
}

const CHARGE_TIME = 1.4; // seconds of holding for a full charge
const noRaycast = () => null;

/**
 * Hover: the surface reaches toward the pointer.
 * Press and hold: the orb charges — it tightens, spikes, heats up and pulls the galaxy in.
 * Drag while holding: spin it.
 * Release: a shockwave runs across the surface from where you pressed, the orb pops,
 * the galaxy and shards are thrown outward and the colors shift to the next palette.
 */
export function Orb({ detail = 64 }: { detail?: number }) {
  const group = useRef<THREE.Group>(null);
  const spinner = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);

  // mutable interaction state, never rendered
  const fx = useRef({
    palette: 0,
    paletteOffset: 0,
    hit: new THREE.Vector3(0, 0, 1),
    hitTarget: new THREE.Vector3(0, 0, 1),
    pop: 0,
    popVel: 0,
    spinVel: 0.08,
    tiltVel: 0,
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDistort: { value: 0.35 },
      uFreq: { value: 0.9 },
      uHit: { value: new THREE.Vector3(0, 0, 1) },
      uHover: { value: 0 },
      uCharge: { value: 0 },
      uShock: { value: 10 },
      uShockAmp: { value: 0 },
      uDim: { value: 0 },
      uColorA: { value: PALETTES[0][0].clone() },
      uColorB: { value: PALETTES[0][1].clone() },
      uColorC: { value: PALETTES[0][2].clone() },
    }),
    [],
  );

  // release + drag-to-spin live on the window so they work even off the orb
  useEffect(() => {
    const html = document.documentElement;
    const release = () => {
      if (!orbFx.pressing) return;
      orbFx.pressing = false;
      html.classList.remove("orb-holding");
      const u = material.current?.uniforms;
      const c = orbFx.charge;
      const s = fx.current;
      if (u) {
        u.uShock.value = 0;
        u.uShockAmp.value = 0.3 + c * 0.6;
      }
      s.popVel += 2 + c * 9;
      s.spinVel += (Math.random() < 0.5 ? -1 : 1) * (0.8 + c * 4);
      s.paletteOffset += 1;
      orbFx.burst = 0.3 + c * 0.6;
      if (c > 0.6) navigator.vibrate?.(40);
    };
    const drag = (e: PointerEvent) => {
      if (!orbFx.pressing) return;
      fx.current.spinVel += e.movementX * 0.012;
      fx.current.tiltVel += e.movementY * 0.008;
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    window.addEventListener("pointermove", drag);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("pointermove", drag);
      html.classList.remove("orb-holding");
    };
  }, []);

  const overUi = (e: ThreeEvent<PointerEvent>) =>
    !!(e.nativeEvent.target as HTMLElement | null)?.closest?.("a, button, input, textarea, nav, .card, .deck");

  const aim = (e: ThreeEvent<PointerEvent>) => {
    if (!mesh.current) return;
    fx.current.hitTarget.copy(mesh.current.worldToLocal(e.point.clone())).normalize();
  };

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (overUi(e)) {
      orbFx.hover = false;
      return;
    }
    orbFx.hover = true;
    aim(e);
  };

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (overUi(e) || e.nativeEvent.button > 0) return;
    aim(e);
    fx.current.hit.copy(fx.current.hitTarget);
    orbFx.pressing = true;
    orbFx.charge = 0;
    document.documentElement.classList.add("orb-holding");
  };

  useFrame((state, delta) => {
    const g = group.current;
    const sp = spinner.current;
    const m = mesh.current;
    if (!g || !sp || !m || !material.current) return;
    const u = material.current.uniforms;
    const s = fx.current;
    const dt = Math.min(delta, 0.05);
    const t = sceneTarget;
    u.uTime.value += dt * (1 + orbFx.charge * 1.5);

    // charge up while held, let it drain otherwise
    orbFx.charge = orbFx.pressing
      ? Math.min(1, orbFx.charge + dt / CHARGE_TIME)
      : THREE.MathUtils.damp(orbFx.charge, 0, 10, dt);
    orbFx.burst = THREE.MathUtils.damp(orbFx.burst, 0, 1.6, dt);
    u.uCharge.value = orbFx.charge;
    u.uShock.value += dt;
    easing.damp(u.uDim, "value", t.dim, 0.3, dt);
    easing.damp(u.uHover, "value", orbFx.hover || orbFx.pressing ? 1 : 0, 0.15, dt);
    s.hit.lerp(s.hitTarget, 1 - Math.exp(-dt * 10)).normalize();
    u.uHit.value.copy(s.hit);

    const velocityKick = Math.min(Math.abs(scroll.velocity) * 0.012, 0.35);
    easing.damp(u.uDistort, "value", t.distort + velocityKick, 0.25, dt);

    // spring for the release "pop"
    s.popVel += (-90 * s.pop - 7 * s.popVel) * dt;
    s.pop += s.popVel * dt;

    const shake = orbFx.charge * orbFx.charge * 0.035;
    easing.damp3(
      g.position,
      [t.orbX + (Math.random() - 0.5) * shake, t.orbY + (Math.random() - 0.5) * shake, 0],
      0.6,
      dt,
    );
    const scale = t.orbScale * (0.001 + t.intro) * (1 - orbFx.charge * 0.14 + s.pop * 0.08);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale, orbFx.pressing || s.pop !== 0 ? 18 : 3, dt));

    // spin with inertia (drag adds to it), settling back to a slow idle turn
    s.spinVel = THREE.MathUtils.damp(s.spinVel, 0.08 + orbFx.charge * 1.2, 1.2, dt);
    s.tiltVel = THREE.MathUtils.damp(s.tiltVel, 0, 2, dt);
    sp.rotation.y += s.spinVel * dt;
    sp.rotation.x = THREE.MathUtils.clamp(sp.rotation.x + s.tiltVel * dt, -0.8, 0.8);

    // the whole orb leans toward the pointer
    easing.dampE(m.rotation, [state.pointer.y * -0.35, state.pointer.x * 0.5, 0], 0.6, dt);

    s.palette = THREE.MathUtils.damp(s.palette, t.palette + s.paletteOffset, 2.2, dt);
    paletteColor(0, s.palette, u.uColorA.value);
    paletteColor(1, s.palette, u.uColorB.value);
    paletteColor(2, s.palette, u.uColorC.value);
  });

  return (
    <group ref={group}>
      <group ref={spinner}>
        <mesh ref={mesh} raycast={noRaycast}>
          <icosahedronGeometry args={[1.25, detail]} />
          <shaderMaterial ref={material} vertexShader={orbVertex} fragmentShader={orbFragment} uniforms={uniforms} />
        </mesh>
        {/* cheap invisible sphere used only for pointer hits */}
        <mesh
          onPointerMove={onMove}
          onPointerOut={() => (orbFx.hover = false)}
          onPointerDown={onDown}
        >
          <icosahedronGeometry args={[1.35, 3]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </group>
  );
}
