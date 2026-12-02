"use client";

import { useRef, type AnchorHTMLAttributes } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/";

export function scramble(el: HTMLElement, final: string, duration = 450) {
  const start = performance.now();
  const step = (now: number) => {
    const p = Math.min((now - start) / duration, 1);
    const reveal = Math.floor(p * final.length);
    let out = "";
    for (let i = 0; i < final.length; i++) {
      if (i < reveal || final[i] === " ") out += final[i];
      else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { children: string };

export function ScrambleLink({ children, className = "", ...rest }: Props) {
  const text = useRef<HTMLSpanElement>(null);
  return (
    <a
      {...rest}
      className={`scramble ${className}`}
      onPointerEnter={() => text.current && scramble(text.current, children)}
    >
      <span ref={text} aria-hidden="true">
        {children}
      </span>
      <span className="sr-only">{children}</span>
    </a>
  );
}
