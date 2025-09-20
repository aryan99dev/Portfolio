"use client";

import React, { useState, useRef, useEffect } from "react";

interface RippleProps {
  x: number;
  y: number;
  id: number;
}

interface TextRippleDistortionProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const TextRippleDistortion: React.FC<TextRippleDistortionProps> = ({
  children,
  className = "",
  style = {},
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
    }, 2000);
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden cursor-pointer ${className}`}
      style={style}
      onMouseMove={createRipple}
      onClick={createRipple}
    >
      <div className="relative z-10">
        {children}
      </div>
      
      {/* Distortion overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {ripples.map((ripple) => (
          <div
            key={ripple.id}
            className="absolute pointer-events-none"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: "200px",
              height: "200px",
              transform: "translate(-50%, -50%)",
              background: `radial-gradient(circle, 
                transparent 0%, 
                rgba(255,255,255,0.1) 20%, 
                rgba(255,255,255,0.05) 40%, 
                transparent 60%
              )`,
              borderRadius: "50%",
              animation: "textDistortion 2s ease-out forwards",
              backdropFilter: "blur(1px)",
              mixBlendMode: "overlay",
            }}
          />
        ))}
      </div>

      {/* Multiple text layers for distortion effect */}
      <div className="absolute inset-0 pointer-events-none">
        {ripples.map((ripple) => (
          <div
            key={`layer-${ripple.id}`}
            className={`absolute inset-0 ${className}`}
            style={{
              ...style,
              transform: `translate(${(ripple.x - (containerRef.current?.offsetWidth || 0) / 2) * 0.01}px, ${(ripple.y - (containerRef.current?.offsetHeight || 0) / 2) * 0.01}px)`,
              opacity: 0.3,
              filter: "blur(0.5px)",
              animation: "textWave 2s ease-out forwards",
              animationDelay: "0.1s",
            }}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TextRippleDistortion;