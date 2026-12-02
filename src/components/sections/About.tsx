"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { projects, site } from "@/data/site";

const FACTS = [
  { value: String(projects.length), label: "Live platforms featured" },
  { value: "Web + iOS + Android", label: "One engineer, every surface" },
  { value: "Schema → server", label: "Owned end to end" },
];

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const split = SplitText.create("[data-manifesto]", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: "[data-manifesto]", start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
      gsap.from("[data-fact]", {
        y: 60,
        autoAlpha: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: "[data-facts]", start: "top 85%" },
      });
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="section about">
      <div className="section__head">
        <span className="label">( 01 ) — About</span>
        <span className="label hidden md:inline">{site.fullName}</span>
      </div>
      <p data-manifesto className="about__manifesto">
        {site.manifesto}
      </p>
      <div className="about__grid">
        <p className="about__intro">{site.intro}</p>
        <dl data-facts className="about__facts">
          {FACTS.map((f) => (
            <div key={f.label} data-fact className="about__fact">
              <dt className="label">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
