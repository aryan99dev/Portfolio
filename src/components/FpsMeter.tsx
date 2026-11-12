"use client";

import { useEffect, useState, useRef } from "react";

export default function FpsMeter() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return <FpsBadge />;
}

function FpsBadge() {
  const [fps, setFps] = useState(60);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const rafId = useRef<number>(0);

  useEffect(() => {
    const loop = (now: number) => {
      frameCount.current++;
      const delta = now - lastTime.current;
      if (delta >= 500) {
        setFps(Math.round((frameCount.current * 1000) / delta));
        frameCount.current = 0;
        lastTime.current = now;
      }
      rafId.current = requestAnimationFrame(loop);
    };

    rafId.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  const color = fps >= 55 ? "#22c55e" : fps >= 30 ? "#eab308" : "#ef4444";

  return (
    <div
      style={{
        position: "fixed",
        bottom: "12px",
        right: "12px",
        zIndex: 999999,
        pointerEvents: "none",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        fontSize: "11px",
        fontWeight: 600,
        lineHeight: 1,
        padding: "4px 8px",
        borderRadius: "6px",
        backgroundColor: "rgba(10, 10, 10, 0.8)",
        color,
        border: `1px solid ${color}40`,
        display: "flex",
        alignItems: "center",
        gap: "6px",
        backdropFilter: "blur(4px)",
        userSelect: "none",
      }}
    >
      <span
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: color,
        }}
      />
      <span>{fps} FPS</span>
    </div>
  );
}

