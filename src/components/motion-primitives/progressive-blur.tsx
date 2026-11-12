"use client";
import { cn } from "@/lib/utils";
import { HTMLAttributes, useEffect, useRef } from "react";

export const GRADIENT_ANGLES = {
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
};

// How long the blur stays at full strength once scrolling stops.
const DEFAULT_FADE_DELAY = 3000;
// How long the blur takes to fade out.
const DEFAULT_FADE_DURATION = 700;
// How long the blur takes to fade in when scrolling starts.
const SHOW_DURATION = 700;

export type ProgressiveBlurProps = {
  direction?: keyof typeof GRADIENT_ANGLES;
  blurLayers?: number;
  className?: string;
  blurIntensity?: number;
  /** Milliseconds to keep the blur visible after scrolling stops. */
  fadeDelay?: number;
  /** Milliseconds the blur takes to fade out. */
  fadeDuration?: number;
} & Omit<HTMLAttributes<HTMLDivElement>, "children">;

export function ProgressiveBlur({
  direction = "bottom",
  blurLayers = 3,
  className,
  // Accepted for API compatibility; the layers have never been scaled by it,
  // so applying it now would change the rendered blur.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  blurIntensity: _blurIntensity = 0.2,
  fadeDelay = DEFAULT_FADE_DELAY,
  fadeDuration = DEFAULT_FADE_DURATION,
  ...props
}: ProgressiveBlurProps) {
  const layers = Math.max(blurLayers, 2);
  const segmentSize = 1 / (layers + 1);
  const containerRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Toggle opacity through CSS transitions instead of starting a new
    // animation on every scroll event. `visibility: hidden` stops the
    // backdrop-filter layers from painting once they are fully faded out.
    const show = () => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        el.style.transition = `opacity ${SHOW_DURATION}ms linear, visibility 0s`;
        el.style.opacity = "1";
        el.style.visibility = "visible";
      }

      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(hide, fadeDelay);
    };

    const hide = () => {
      timerRef.current = null;
      if (!visibleRef.current) return;
      visibleRef.current = false;
      el.style.transition = `opacity ${fadeDuration}ms linear, visibility 0s linear ${fadeDuration}ms`;
      el.style.opacity = "0";
      el.style.visibility = "hidden";
    };

    // Coalesce scroll events into at most one style write per frame.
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
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [fadeDelay, fadeDuration]);

  return (
    <div
      ref={containerRef}
      {...props}
      className={cn("relative", className)}
      style={{ opacity: 0, visibility: "hidden", ...props.style }}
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
            }}
          />
        );
      })}
    </div>
  );
}
