"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { orbFx } from "@/lib/store";

// A dot that follows the pointer exactly and a ring that trails it.
// Elements with data-cursor="label" grow the ring and show that label.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const d = dot.current!;
    const r = ring.current!;
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });

    const move = (e: PointerEvent) => {
      gsap.to([d, r], { opacity: 1, duration: 0.3, overwrite: "auto" });
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };

    let domTarget = false;
    let domText = "";
    let shown = "";
    const over = (e: PointerEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor]");
      domTarget = !!target;
      domText = target?.dataset.cursor ?? "";
    };

    // DOM labels win; otherwise reflect the orb (hover → hold → charging → release)
    const sync = () => {
      const orb = !domTarget && (orbFx.hover || orbFx.pressing);
      const text = domText
        ? domText
        : orb
          ? orbFx.pressing
            ? orbFx.charge >= 1
              ? "Release"
              : "Charging"
            : "Hold"
          : "";
      if (text !== shown && label.current) {
        label.current.textContent = text;
        shown = text;
      }
      r.classList.toggle("is-hover", domTarget);
      r.classList.toggle("is-label", !!domText);
      r.classList.toggle("is-orb", orb);
      r.classList.toggle("is-charged", orb && orbFx.pressing && orbFx.charge >= 1);
      r.style.setProperty("--charge", orbFx.pressing ? orbFx.charge.toFixed(3) : "0");
    };
    gsap.ticker.add(sync);

    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.3 });

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", leave);
    return () => {
      gsap.ticker.remove(sync);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true">
        <span ref={label} />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
