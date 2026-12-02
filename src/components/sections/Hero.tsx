"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { INTRO_EVENT } from "@/lib/store";
import { site } from "@/data/site";
import { Magnetic } from "../ui/Magnetic";
import { scrollToTarget } from "../SmoothScroll";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const split = SplitText.create("[data-hero-name]", { type: "chars", mask: "chars" });
      const sub = SplitText.create("[data-hero-sub]", { type: "lines", mask: "lines" });
      gsap.set(split.chars, { yPercent: 120, rotateX: -80, transformOrigin: "50% 100%" });
      gsap.set(sub.lines, { yPercent: 110 });
      const fades = gsap.utils.toArray<HTMLElement>("[data-hero-fade]", root.current);
      gsap.set(fades, { autoAlpha: 0, y: 20 });

      const play = () => {
        const tl = gsap.timeline({ delay: 0.35 });
        tl.to(split.chars, {
          yPercent: 0,
          rotateX: 0,
          duration: 1.6,
          ease: "expo.out",
          stagger: 0.045,
        })
          .to(sub.lines, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.1 }, "-=1.2")
          .to(fades, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08 }, "-=1");
      };
      window.addEventListener(INTRO_EVENT, play, { once: true });

      // drift away on scroll
      gsap.to("[data-hero-content]", {
        yPercent: -35,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      return () => window.removeEventListener(INTRO_EVENT, play);
    },
    { scope: root },
  );

  return (
    <section id="hero" ref={root} className="hero">
      <div data-hero-content className="hero__content">
        <h1 className="hero__title" aria-label={`${site.name}, ${site.role}`}>
          <span data-hero-name className="hero__line" aria-hidden="true">
            Ahmed
          </span>
          <span data-hero-name className="hero__line hero__line--outline" aria-hidden="true">
            Gamal
          </span>
        </h1>

        <div className="hero__bottom">
          <p data-hero-sub className="hero__sub">
            <em>Full-stack engineer</em> building complete products — web, mobile, API and the servers they
            run on.
          </p>
          <div data-hero-fade className="hero__ctas flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href="#work"
                className="btn btn--solid"
                data-cursor="View"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget("#work");
                }}
              >
                Selected work <span aria-hidden="true">↘</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a href={`mailto:${site.email}`} className="btn btn--ghost">
                Start a project
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div data-hero-fade className="hero__scroll label" aria-hidden="true">
        <span className="hero__scroll-line" />
        Scroll
      </div>
    </section>
  );
}
