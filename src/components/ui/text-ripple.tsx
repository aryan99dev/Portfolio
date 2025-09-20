"use client";

import React, { useState, useRef, useEffect } from "react";

interface RippleProps {
  x: number;
  y: number;
  id: number;
}

interface TextRippleProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  rippleColor?: string;
  rippleDuration?: number;
}

const TextRipple: React.FC<TextRippleProps> = ({
  children,
  className = "",
  style = {},
  rippleColor = "rgba(255, 255, 255, 0.3)",
  rippleDuration = 600,
}) => {
  const [ripples, setRipples] = useState<RippleProps[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const createRipple = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const newRipple: RippleProps = {
      x,
      y,
      id: Date.now(),
    };

    setRipples((prev) => [...prev, newRipple]);

    // Remove ripple after animation
    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== newRipple.id));
    }, rippleDuration);
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden cursor-pointer ${className}`}
      style={style}
      onClick={createRipple}
      onMouseDown={createRipple}
    >
      {children}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute pointer-events-none animate-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: "4px",
            height: "4px",
            borderRadius: "50%",
            backgroundColor: rippleColor,
            transform: "translate(-50%, -50%)",
            animation: `ripple ${rippleDuration}ms ease-out`,
          }}
        />
      ))}
    </div>
  );
};

export default TextRipple;