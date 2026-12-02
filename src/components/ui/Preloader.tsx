"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { INTRO_EVENT, prefersReducedMotion } from "@/lib/store";
import { site } from "@/data/site";

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const html = document.documentElement;
      const reduced = prefersReducedMotion();
      const counter = { v: 0 };
      const num = root.current!.querySelector<HTMLSpanElement>("[data-count]")!;
      const bar = root.current!.querySelector<HTMLDivElement>("[data-bar]")!;

      const finish = () => {
        html.classList.remove("is-loading");
        window.dispatchEvent(new Event(INTRO_EVENT));
      };

      const tl = gsap.timeline({ onComplete: () => setDone(true) });
      tl.from("[data-pre-line]", { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.08 })
        .to(
          counter,
          {
            v: 100,
            duration: reduced ? 0.3 : 2,
            ease: "power3.inOut",
            onUpdate: () => {
              const v = Math.round(counter.v);
              num.textContent = String(v).padStart(3, "0");
              bar.style.transform = `scaleX(${v / 100})`;
            },
          },
          0.2,
        )
        .to("[data-pre-line]", { yPercent: -110, duration: 0.6, ease: "expo.in", stagger: 0.04 })
        .add(finish, "-=0.1")
        .to(root.current, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.1,
          ease: "expo.inOut",
        }, "-=0.25");

      // fallback: never trap the visitor behind the loader
      const safety = window.setTimeout(() => {
        if (html.classList.contains("is-loading")) {
          tl.progress(1);
        }
      }, 6000);
      return () => window.clearTimeout(safety);
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div ref={root} className="preloader" role="status" aria-live="polite" aria-label="Loading portfolio">
      <div className="preloader__inner">
        <div className="overflow-hidden">
          <p data-pre-line className="label">{site.fullName}</p>
        </div>
        <div className="overflow-hidden">
          <p data-pre-line className="preloader__count">
            <span data-count>000</span>
          </p>
        </div>
        <div className="overflow-hidden">
          <p data-pre-line className="label">{site.role}</p>
        </div>
      </div>
      <div className="preloader__bar">
        <div data-bar />
      </div>
    </div>
  );
}
