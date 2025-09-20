import { useScroll, useTransform } from "framer-motion";
import { RefObject } from "react";

// Example 1: Slide in from left
export const useSlideInLeft = (ref: RefObject<HTMLElement>) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [-200, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return { x, opacity };
};

// Example 2: Parallax effect (slower movement)
export const useParallax = (
  ref: RefObject<HTMLElement>,
  speed: number = 0.5
) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, speed * 100]);

  return { y };
};

// Example 3: Sticky reveal with position
export const useStickyReveal = (ref: RefObject<HTMLElement>) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const scale = useTransform(scrollYProgress, [5, 0.5], [0.5, 0.5]);
  const opacity = useTransform(scrollYProgress, [0, 0, 1], [1, 1, 0]);

  return { y, scale, opacity };
};

// Example 4: Diagonal movement
export const useDiagonalMove = (ref: RefObject<HTMLElement>) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 360]);

  return { x, y, rotate };
};

// Example 5: Magnetic center pull
export const useMagneticCenter = (ref: RefObject<HTMLElement>) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Pull towards center, then push away
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [100, 0, -100]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [100, 0, -100]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.2, 0.8]);

  return { x, y, scale };
};
