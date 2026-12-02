"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { projects } from "@/data/site";
import { ProjectCard } from "./ProjectCard";
import { Deck } from "./Deck";

export function Work() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        gsap.utils.toArray<HTMLElement>(".card", el).forEach((c) => {
          gsap.from(c.querySelectorAll(".card__body > *"), {
            autoAlpha: 0,
            ease: "none",
            stagger: 0.05,
            scrollTrigger: {
              trigger: c,
              containerAnimation: tween,
              start: "left 95%",
              end: "left 45%",
              scrub: true,
            },
          });
        });
        gsap.to("[data-work-count]", {
          textContent: projects.length,
          snap: { textContent: 1 },
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 60%", end: "top top", scrub: true },
        });
      });

      // fonts change widths; re-measure once they are in
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="work" ref={root} className="work">
      <div ref={track} className="work__track">
        <div className="work__intro">
          <span className="label">( 02 ) — Selected work</span>
          <h2 className="work__heading">
            Things I&apos;ve <em>shipped</em>
            <sup data-work-count className="work__count">
              {projects.length}
            </sup>
          </h2>
          <p className="work__lede">
            Real platforms in production — each one designed, built, deployed and maintained by me.
          </p>
          <span className="label work__hint" aria-hidden="true">
            Keep scrolling →
          </span>
        </div>
        {projects.map((p, i) => (
          <ProjectCard key={p.id} p={p} i={i} />
        ))}
        <div className="work__outro" aria-hidden="true">
          <span>More on GitHub</span>
        </div>
      </div>
      {/* phones and tablets get a swipeable deck instead of the horizontal track */}
      <Deck />
    </section>
  );
}
