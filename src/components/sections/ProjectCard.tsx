"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { projects, type Project } from "@/data/site";

export function ProjectCard({ p, i, idPrefix = "track" }: { p: Project; i: number; idPrefix?: string }) {
  const card = useRef<HTMLElement>(null);

  // soft highlight that follows the pointer (no 3D tilt: the track moves under a still pointer)
  const glow = (e: PointerEvent<HTMLElement>) => {
    const el = card.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const style = { "--c1": p.hue[0], "--c2": p.hue[1], "--i": i } as CSSProperties;

  return (
    <article ref={card} onPointerMove={glow} className="card" style={style} aria-labelledby={`${idPrefix}-${p.id}-title`}>
      <div className="card__body">
        <div className="card__meta label">
          <span>
            {p.index} / {String(projects.length).padStart(2, "0")}
          </span>
          <span>{p.year}</span>
        </div>
        <h3 id={`${idPrefix}-${p.id}-title`} className="card__title">
          {p.name}
          {p.nameAr && <span className="card__ar"> {p.nameAr}</span>}
        </h3>
        <p className="card__kind label">{p.kind}</p>
        <p className="card__summary">{p.summary}</p>
        <ul className="card__points">
          {p.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        <ul className="card__stack" aria-label="Tech stack">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {p.links.length > 0 && (
          <div className="card__links">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" data-cursor="Visit">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
