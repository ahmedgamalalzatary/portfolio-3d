"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { site } from "@/data/site";
import { Magnetic } from "../ui/Magnetic";
import { scrollToTarget } from "../SmoothScroll";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const split = SplitText.create("[data-contact-title]", { type: "chars", mask: "chars" });
      gsap.from(split.chars, {
        yPercent: 110,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.03,
        scrollTrigger: { trigger: "[data-contact-title]", start: "top 85%" },
      });
      // gradient text can't be split into letters, so it rises as one line
      gsap.from("[data-contact-accent]", {
        yPercent: 110,
        duration: 1.4,
        ease: "expo.out",
        delay: 0.25,
        scrollTrigger: { trigger: "[data-contact-accent]", start: "top 90%" },
      });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="contact" ref={root} className="contact">
      <span className="label">( 05 ) — Contact</span>
      <h2 className="contact__title">
        <span data-contact-title className="block">Let&apos;s build</span>
        <span className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
          <span data-contact-accent className="block contact__title--accent">
            something real.
          </span>
        </span>
      </h2>
      <p className="contact__lede">
        Have a product to build or a system to rescue? Tell me about it — I usually reply within a day.
      </p>

      <div className="contact__actions">
        <Magnetic strength={0.25}>
          <a href={`mailto:${site.email}`} className="contact__orb" data-cursor="Say hi">
            <span>Get in touch</span>
          </a>
        </Magnetic>
        <div className="contact__email">
          <button type="button" onClick={copy} className="contact__copy" data-cursor="Copy">
            {site.email}
          </button>
          <span className="label" role="status" aria-live="polite">
            {copied ? "Copied to clipboard ✓" : "Click to copy"}
          </span>
        </div>
      </div>

      <footer className="footer">
        <ul className="footer__socials">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer" className="link-underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <span className="label">
          © 2026 {site.fullName} — Built with Next.js, Three.js & GSAP
        </span>
        <button type="button" className="label link-underline" onClick={() => scrollToTarget(0)}>
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
