"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { INTRO_EVENT, scroll } from "@/lib/store";
import { site } from "@/data/site";
import { scrollToTarget } from "../SmoothScroll";
import { ScrambleLink } from "./ScrambleLink";

const LINKS = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#capabilities" },
  { label: "Contact", href: "#contact" },
];

function CairoClock() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: site.timezone,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {time} Cairo
    </span>
  );
}

export function Nav() {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.set(root.current, { yPercent: -120 });
      const show = () =>
        gsap.to(root.current, { yPercent: 0, duration: 1.2, ease: "expo.out", delay: 0.9 });
      window.addEventListener(INTRO_EVENT, show, { once: true });

      let lastY = 0;
      let hidden = false;
      const tick = () => {
        if (bar.current) bar.current.style.transform = `scaleX(${scroll.progress})`;
        const y = window.scrollY;
        const shouldHide = y > lastY + 4 && y > 400;
        const shouldShow = y < lastY - 4 || y < 400;
        if (shouldHide && !hidden) {
          hidden = true;
          gsap.to(root.current, { yPercent: -120, duration: 0.6, ease: "power3.out" });
        } else if (shouldShow && hidden) {
          hidden = false;
          gsap.to(root.current, { yPercent: 0, duration: 0.6, ease: "power3.out" });
        }
        lastY = y;
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        window.removeEventListener(INTRO_EVENT, show);
      };
    },
    { scope: root },
  );

  return (
    <header ref={root} className="nav">
      <a
        href="#hero"
        className="nav__logo"
        aria-label={`${site.name}, back to top`}
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(0);
        }}
      >
        <span className="nav__mark">AG</span>
        <span className="hidden sm:inline label">{site.role}</span>
      </a>
      <nav aria-label="Sections" className="nav__links">
        {LINKS.map((l) => (
          <ScrambleLink
            key={l.href}
            href={l.href}
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(l.href);
            }}
          >
            {l.label}
          </ScrambleLink>
        ))}
      </nav>
      <div className="nav__meta label">
        {site.available && (
          <span className="flex items-center gap-2">
            <span className="pulse-dot" aria-hidden="true" />
            <span className="hidden md:inline">Open to work</span>
          </span>
        )}
        <span className="hidden lg:inline">
          <CairoClock />
        </span>
      </div>
      <div className="nav__progress" aria-hidden="true">
        <div ref={bar} />
      </div>
    </header>
  );
}
