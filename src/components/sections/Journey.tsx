"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { journey } from "@/data/site";

export function Journey() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-journey-line]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-journey-list]", start: "top 70%", end: "bottom 60%", scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
        gsap.from(step, {
          x: 60,
          autoAlpha: 0,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: step, start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="journey" ref={root} className="section journey">
      <div className="section__head">
        <span className="label">( 04 ) — Journey</span>
      </div>
      <div className="journey__grid">
        <h2 className="section__title journey__title">
          From first
          <br />
          <em>tags</em> to
          <br />
          production.
        </h2>
        <div data-journey-list className="journey__list">
          <span data-journey-line className="journey__line" aria-hidden="true" />
          <ol className="contents">
          {journey.map((j) => (
            <li key={j.year + j.title} data-step className="journey__step">
              <span className="journey__dot" aria-hidden="true" />
              <span className="label">{j.year}</span>
              <h3>{j.title}</h3>
              <p>{j.body}</p>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
