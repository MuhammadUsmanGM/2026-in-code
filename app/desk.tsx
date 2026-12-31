"use client";

import { useEffect, useRef } from "react";

export default function Desk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("./scene").then(({ mount }) => {
      if (!cancelled) dispose = mount(canvas);
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);
  return (
    <div className="workspace" aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
