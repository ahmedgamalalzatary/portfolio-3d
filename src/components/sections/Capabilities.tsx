"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { capabilities } from "@/data/site";

export function Capabilities() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-cap]").forEach((row) => {
        gsap.from(row, {
          clipPath: "inset(0 0 100% 0)",
          y: 40,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: row, start: "top 90%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="capabilities" ref={root} className="section caps">
      <div className="section__head">
        <span className="label">( 03 ) — Capabilities</span>
        <span className="label hidden md:inline">What I bring to a team</span>
      </div>
      <h2 className="section__title">
        One engineer,
        <br />
        <em>the whole stack.</em>
      </h2>
      <ol className="caps__list">
        {capabilities.map((c, i) => (
          <li key={c.title} data-cap className="caps__row">
            <span className="caps__num label">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="caps__title">{c.title}</h3>
            <p className="caps__body">{c.body}</p>
            <ul className="caps__tags" aria-label={`${c.title} tools`}>
              {c.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
