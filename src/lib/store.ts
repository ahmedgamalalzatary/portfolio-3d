// Plain mutable state shared between the DOM (GSAP / Lenis) and the WebGL scene.
// Read every frame inside useFrame, so it never triggers React renders.

export const scroll = {
  /** 0..1 progress of the whole page */
  progress: 0,
  /** smoothed scroll velocity from Lenis */
  velocity: 0,
};

/** Targets the scroll timeline tweens; the scene eases toward them every frame. */
export const sceneTarget = {
  orbX: 1.6,
  orbY: 0,
  orbScale: 1,
  camZ: 6,
  distort: 0.35,
  galaxyTilt: 0.35,
  /** 0 = ember, 1 = violet, 2 = aurora */
  palette: 0,
  intro: 0,
  /** 0 = full brightness, 1 = dimmed behind text (phones) */
  dim: 0,
};

export const INTRO_EVENT = "portfolio:intro";

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Live state of the hero orb interaction (hover / press-and-hold / release burst). */
export const orbFx = {
  hover: false,
  pressing: false,
  /** 0..1 while holding */
  charge: 0,
  /** decays from ~1 to 0 after a release */
  burst: 0,
};
