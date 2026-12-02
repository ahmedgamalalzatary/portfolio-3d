"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INTRO_EVENT, sceneTarget } from "@/lib/store";

type Key = Omit<typeof sceneTarget, "intro" | "dim">;

// One camera/orb pose per section. The scene blends between them as the page scrolls.
const KEYS: { id: string; pose: Key }[] = [
  { id: "hero", pose: { orbX: 2.05, orbY: 0.05, orbScale: 0.82, camZ: 6, distort: 0.32, galaxyTilt: 0.62, palette: 0 } },
  { id: "about", pose: { orbX: -2, orbY: -0.1, orbScale: 1.25, camZ: 6, distort: 0.55, galaxyTilt: 0.9, palette: 0.7 } },
  { id: "work", pose: { orbX: 0, orbY: 0.2, orbScale: 0.55, camZ: 9, distort: 0.22, galaxyTilt: 1.25, palette: 1 } },
  { id: "capabilities", pose: { orbX: 2.6, orbY: 0.7, orbScale: 0.62, camZ: 6.5, distort: 0.4, galaxyTilt: 0.6, palette: 1.5 } },
  { id: "journey", pose: { orbX: -2.3, orbY: 0, orbScale: 0.85, camZ: 6.5, distort: 0.3, galaxyTilt: 0.2, palette: 2 } },
  { id: "contact", pose: { orbX: 2.2, orbY: 0.15, orbScale: 0.85, camZ: 6, distort: 0.6, galaxyTilt: 0.5, palette: 1 } },
];

const smooth = (t: number) => t * t * (3 - 2 * t);

export function ScrollDirector() {
  useEffect(() => {
    let anchors: number[] = [];
    let mobile = false;

    const measure = () => {
      mobile = window.innerWidth < 768;
      const vh = window.innerHeight;
      anchors = KEYS.map(({ id }, i) => {
        if (i === 0) return 0;
        const el = document.getElementById(id);
        if (!el) return Infinity;
        return el.getBoundingClientRect().top + window.scrollY - vh * 0.55;
      });
    };

    const apply = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < anchors.length - 2 && y >= anchors[i + 1]) i++;
      const a = anchors[i];
      const b = anchors[i + 1];
      const t = smooth(gsap.utils.clamp(0, 1, (y - a) / Math.max(b - a, 1)));
      const from = KEYS[i].pose;
      const to = KEYS[i + 1].pose;
      (Object.keys(from) as (keyof Key)[]).forEach((k) => {
        sceneTarget[k] = from[k] + (to[k] - from[k]) * t;
      });
      if (mobile) {
        // phones: the hero orb sits right behind the name; after the hero it is a dim glow behind text
        const away = i === 0 ? t : 1;
        sceneTarget.orbX *= 0.08;
        sceneTarget.orbY += 0.6 + (0.35 - 0.6) * away;
        sceneTarget.orbScale *= 0.56 + (0.7 - 0.56) * away;
        sceneTarget.camZ += 1.5;
        sceneTarget.dim = away;
      } else {
        sceneTarget.dim = 0;
      }
    };

    measure();
    apply();
    ScrollTrigger.addEventListener("refresh", measure);
    gsap.ticker.add(apply);

    const onIntro = () =>
      gsap.to(sceneTarget, { intro: 1, duration: 2.4, ease: "expo.out", delay: 0.1 });
    window.addEventListener(INTRO_EVENT, onIntro);

    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      gsap.ticker.remove(apply);
      window.removeEventListener(INTRO_EVENT, onIntro);
    };
  }, []);

  return null;
}
