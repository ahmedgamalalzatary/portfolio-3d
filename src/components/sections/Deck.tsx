"use client";

import { useRef, useState, type PointerEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { projects } from "@/data/site";
import { ProjectCard } from "./ProjectCard";

const OFFSET_Y = 14; // px between cards in the pile
const SWIPE_DISTANCE = 80; // px of drag that throws the card away
const SWIPE_SPEED = 0.5; // px/ms flick that throws it away

/**
 * Phones: the projects are a deck of cards.
 * Drag/flick the top card left or right (or tap a side of it) to throw it off; it goes to the
 * bottom of the deck and the next card comes up. The arrows do the same, and "back" pulls the
 * last card from the bottom onto the top again.
 */
export function Deck() {
  const root = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const busy = useRef(false);
  const drag = useRef({ id: -1, x: 0, y: 0, t: 0, dx: 0, dragging: false, onLink: false });
  const first = useRef(true);

  // lay the pile out whenever the order changes
  useGSAP(
    () => {
      order.forEach((idx, k) => {
        const el = items.current[idx];
        if (!el) return;
        gsap.set(el, { zIndex: order.length - k });
        gsap.to(el, {
          x: 0,
          y: k * OFFSET_Y,
          scale: 1 - k * 0.05,
          rotate: k === 0 ? 0 : k % 2 ? 3.5 : -3.5,
          opacity: 1,
          filter: `brightness(${1 - k * 0.2})`,
          duration: first.current ? 0 : 0.7,
          ease: "expo.out",
          overwrite: "auto",
          onComplete: k === 0 ? () => (busy.current = false) : undefined,
        });
      });
      first.current = false;
    },
    { dependencies: [order], scope: root },
  );

  // deal the deck in when it scrolls into view
  useGSAP(
    () => {
      gsap.from("[data-deck-stack]", {
        y: 120,
        rotate: -6,
        autoAlpha: 0,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 85%" },
      });
    },
    { scope: root },
  );

  const throwTop = (dir: 1 | -1) => {
    if (busy.current) return;
    busy.current = true;
    const top = order[0];
    const el = items.current[top];
    if (!el) return;
    gsap.to(el, {
      x: dir * window.innerWidth * 1.15,
      y: "-=40",
      rotate: dir * 28,
      duration: 0.45,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        // slip it in at the bottom of the pile, then let the layout raise the rest
        gsap.set(el, { x: 0, rotate: 0, y: order.length * OFFSET_Y, opacity: 0, zIndex: 0 });
        setOrder((o) => [...o.slice(1), o[0]]);
      },
    });
    navigator.vibrate?.(12);
  };

  const bringBack = () => {
    if (busy.current) return;
    busy.current = true;
    const last = order[order.length - 1];
    const el = items.current[last];
    if (!el) return;
    gsap.set(el, { x: -window.innerWidth * 1.15, y: -40, rotate: -28, opacity: 1, zIndex: order.length + 1 });
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (busy.current || e.button > 0) return;
    const d = drag.current;
    d.id = e.pointerId;
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = performance.now();
    d.dx = 0;
    d.dragging = false;
    d.onLink = !!(e.target as HTMLElement).closest("a, button");
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.dragging) {
      // only claim clearly horizontal drags; vertical ones keep scrolling the page
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      d.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    d.dx = dx;
    const el = items.current[order[0]];
    if (el) gsap.set(el, { x: dx, rotate: dx * 0.06, y: Math.abs(dx) * -0.05 });
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    const el = items.current[order[0]];
    if (d.dragging) {
      const speed = Math.abs(d.dx) / Math.max(performance.now() - d.t, 1);
      if (Math.abs(d.dx) > SWIPE_DISTANCE || speed > SWIPE_SPEED) throwTop(d.dx > 0 ? 1 : -1);
      else if (el) gsap.to(el, { x: 0, y: 0, rotate: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
      return;
    }
    // a tap: throw the card toward the side that was tapped (links still work as links)
    if (!d.onLink && el) {
      const r = el.getBoundingClientRect();
      throwTop(e.clientX > r.left + r.width / 2 ? 1 : -1);
    }
  };

  const onCancel = () => {
    drag.current.id = -1;
    const el = items.current[order[0]];
    if (el) gsap.to(el, { x: 0, y: 0, rotate: 0, duration: 0.5, ease: "power3.out" });
  };

  const current = order[0];

  return (
    <div ref={root} className="deck">
      <div
        data-deck-stack
        className="deck__stack"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
      >
        {projects.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => {
              items.current[i] = el;
            }}
            className="deck__item"
            aria-hidden={i !== current}
            inert={i !== current}
          >
            <ProjectCard p={p} i={i} idPrefix="deck" />
          </div>
        ))}
      </div>

      <div className="deck__controls">
        <button type="button" className="deck__btn" onClick={bringBack} aria-label="Previous project">
          ←
        </button>
        <p className="label deck__count" aria-live="polite">
          {projects[current].index} / {String(projects.length).padStart(2, "0")}
          <span className="sr-only">: {projects[current].name}</span>
        </p>
        <button type="button" className="deck__btn" onClick={() => throwTop(1)} aria-label="Next project">
          →
        </button>
      </div>
      <p className="label deck__hint" aria-hidden="true">
        Swipe or tap the card
      </p>
    </div>
  );
}
