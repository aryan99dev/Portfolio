import { useScroll, useTransform } from 'framer-motion';
import { RefObject } from 'react';

export const useScrollAnimation = (ref: RefObject<HTMLElement | null>) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // Scale animation
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.5, 1.2, 1]);
  
  // Opacity animation
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0.8]);
  
  // Position animations
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [-100, 0, 100]); // Horizontal movement
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [100, 0, -50]); // Vertical movement
  
  // Rotation animation
  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], [-10, 0, 5]);
  
  // Additional position effects
  const translateX = useTransform(scrollYProgress, [0, 1], ["-50%", "50%"]);
  const translateY = useTransform(scrollYProgress, [0, 1], ["100px", "-100px"]);
  
  // Letter spacing animation
  const letterSpacing = useTransform(scrollYProgress, [0, 0.5, 1], ["2.5m", "4em", "5em"]);

  return { 
    scale, 
    opacity, 
    x, 
    y, 
    rotate, 
    translateX, 
    translateY, 
    letterSpacing,
    scrollYProgress 
  };
};