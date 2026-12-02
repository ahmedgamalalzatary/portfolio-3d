"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { stack } from "@/data/site";
import { scroll } from "@/lib/store";

function Row({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = track.current!;
    let x = 0;
    const base = reverse ? 0.6 : -0.6;
    const tick = () => {
      const half = el.scrollWidth / 2;
      // scrolling speeds the marquee up and flips it with direction
      const boost = 1 + Math.min(Math.abs(scroll.velocity) * 0.25, 10);
      const dir = scroll.velocity < -0.5 ? -1 : 1;
      x += base * boost * dir;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  });

  const doubled = [...items, ...items];
  return (
    <div className="marquee__row">
      <div ref={track} className="marquee__track">
        {doubled.map((s, i) => (
          <span key={i} className="marquee__item" aria-hidden={i >= items.length}>
            {s}
            <span className="marquee__star" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function StackMarquee() {
  const half = Math.ceil(stack.length / 2);
  return (
    <section className="marquee" aria-label="Technologies I work with">
      <Row items={stack.slice(0, half)} />
      <Row items={stack.slice(half)} reverse />
    </section>
  );
}
