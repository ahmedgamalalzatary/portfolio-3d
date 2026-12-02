"use client";

import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./canvas/Scene"), { ssr: false });

export function Experience() {
  return (
    <div className="webgl" aria-hidden="true">
      <Scene />
    </div>
  );
}
