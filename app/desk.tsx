"use client";

import { useEffect, useRef } from "react";

export default function Desk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    canvas.toggleAttribute(
      "data-static",
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    let cancelled = false;
    let dispose: (() => void) | undefined;
    async function start() {
      try {
        const { mount } = await import("./scene");
        if (cancelled) return;
        dispose = mount(canvas);
        if (!dispose) canvas.dataset.static = "";
      } catch (error) {
        if (!cancelled) canvas.dataset.static = "";
        console.error("Unable to load the 3D desk", error);
      }
    }
    void start();
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);
  return (
    <div className="workspace" aria-hidden>
      <noscript>
        <span hidden data-static="" />
      </noscript>
      <canvas ref={ref} />
      <svg className="steam" viewBox="0 0 100 140" width="0" height="0">
        <path strokeWidth="7" d="M31 141 C53 102 7 89 33 60 S40 21 26 0" />
        <path strokeWidth="9" d="M53 141 C75 110 26 94 54 68 S68 26 52 0" />
        <path strokeWidth="6" d="M70 141 C91 94 52 88 73 51 S88 21 73 0" />
      </svg>
    </div>
  );
}
