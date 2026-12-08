"use client";

import React, { useEffect, useRef } from "react";

export interface GrainProps {
  /** Overall grain visibility (0 to 1). */
  opacity?: number;
  /** SVG feTurbulence baseFrequency — higher = finer grain, lower = chunkier grain. */
  baseFrequency?: number;
  /** SVG feTurbulence numOctaves (1–4). Higher = richer detail, 2–3 is optimal. */
  octaves?: number;
  /** Tile size in px before repeating across the viewport. */
  tileSize?: number;
  /** Enables stepped GPU-composited jitter so the grain feels alive without re-rasterizing. */
  animated?: boolean;
  /** Steps per second when animated. */
  fps?: number;
  /** CSS mix-blend-mode for the grain layer. */
  blendMode?: React.CSSProperties["mixBlendMode"];
}

const Grain = ({
  opacity = 0.1,
  baseFrequency = 0.78,
  octaves = 4,
  tileSize = 180,
  animated = true,
  fps = 16,
  blendMode = "normal",
}: GrainProps) => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el || !animated) return;

    let raf = 0;
    let last = 0;
    const interval = 1000 / Math.max(1, fps);

    const tick = (now: number) => {
      if (now - last >= interval) {
        last = now;
        const x = Math.round((Math.random() * 2 - 1) * 60);
        const y = Math.round((Math.random() * 2 - 1) * 60);
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animated, fps]);

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${tileSize}' height='${tileSize}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${baseFrequency}' numOctaves='${octaves}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  const dataUri = `url("data:image/svg+xml,${svg}")`;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <div
        ref={layerRef}
        className="absolute -inset-[80px] will-change-transform"
        style={{
          backgroundImage: dataUri,
          backgroundRepeat: "repeat",
          backgroundSize: `${tileSize}px ${tileSize}px`,
          opacity,
          mixBlendMode: blendMode,
        }}
      />
    </div>
  );
};

export default Grain;
