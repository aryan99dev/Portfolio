"use client";
import { cn } from "@/lib/utils";
import { HTMLAttributes, useEffect, useRef, useState } from "react";



export const GRADIENT_ANGLES = {
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
};

// How long the blur stays at full strength once scrolling stops.
const DEFAULT_FADE_DELAY = 300;
// How long the blur takes to fade in and out.
const DEFAULT_FADE_DURATION = 300;

export type ProgressiveBlurProps = {
  direction?: keyof typeof GRADIENT_ANGLES;
  blurLayers?: number;
  className?: string;
  blurIntensity?: number;
  /** Milliseconds to keep the blur visible after scrolling stops. */
  fadeDelay?: number;
  /** Milliseconds the blur takes to fade in and out. */
  fadeDuration?: number;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function ProgressiveBlur({
  direction = "bottom",
  blurLayers = 1,
  className,
  // Accepted for API compatibility; the layers have never been scaled by it,
  // so applying it now would change the rendered blur.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  blurIntensity: _blurIntensity = 0.3,
  fadeDelay = DEFAULT_FADE_DELAY,
  fadeDuration = DEFAULT_FADE_DURATION,
  ...props
}: ProgressiveBlurProps) {
  const layers = Math.max(blurLayers, 2);
  const segmentSize = 1 / (layers + 1);
  const [isVisible, setIsVisible] = useState(false);
  const visibleRef = useRef(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    // Only toggle React state when the blur actually changes, so scrolling
    // does not re-render on every frame.
    const show = () => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setIsVisible(true);
      }

      if (idleTimerRef.current !== null) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(hide, fadeDelay);
    };

    const hide = () => {
      idleTimerRef.current = null;
      if (!visibleRef.current) return;
      visibleRef.current = false;
      setIsVisible(false);
    };

    // Coalesce scroll events into at most one check per frame.
    const handleScroll = () => {
      if (frameRef.current !== null) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        show();
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      if (idleTimerRef.current !== null) clearTimeout(idleTimerRef.current);
    };
  }, [fadeDelay]);

  return (
    <div
      {...props}
      className={cn("relative", className)}
      style={{
        // Stay visible while the layers fade out, then stop painting the
        // backdrop-filter layers entirely once they are fully transparent.
        visibility: isVisible ? "visible" : "hidden",
        transition: isVisible
          ? "visibility 0s linear 0s"
          : `visibility 0s linear ${fadeDuration}ms`,
        ...props.style,
      }}
    >
      {Array.from({ length: layers }).map((_, index) => {
        // The first layer has blur(0) / hue-rotate(0) / saturate(1): it renders
        // nothing but would still force a full-size backdrop-filter pass.
        if (index === 0) return null;

        const angle = GRADIENT_ANGLES[direction];
        const gradientStops = [
          index * segmentSize,
          (index + 1) * segmentSize,
          (index + 2) * segmentSize,
          (index + 3) * segmentSize,
        ].map(
          (pos, posIndex) =>
            `rgba(255, 255, 255, ${posIndex === 1 || posIndex === 2 ? 1 : 0}) ${
              pos * 100
            }%`
        );

        const gradient = `linear-gradient(${angle}deg, ${gradientStops.join(
          ", "
        )})`;

        return (
          <div
            key={index}
            className='pointer-events-none absolute inset-0 rounded-[inherit]'
            style={{
              maskImage: gradient,
              WebkitMaskImage: gradient,
              backdropFilter: `blur(${index * 2}px)`,
              WebkitBackdropFilter: `blur(${index * 2}px)`,
              filter: `blur(${index * 0.9}px) hue-rotate(${
                index * 8
              }deg) saturate(1)`,
              // Animate the layer itself, never an ancestor: an ancestor with
              // opacity < 1 becomes the backdrop root, so the blur would
              // sample nothing and pop in instead of fading.
              opacity: isVisible ? 1 : 0,
              transition: `opacity ${fadeDuration}ms linear`,
            }}
          />
        );
      })}
    </div>
  );
}
