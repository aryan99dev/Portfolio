"use client";
import React from "react";
import { motion } from "framer-motion";
import { useLenis } from "lenis/react";

const DURATION = 0.25;
const STAGGER = 0.025;

export const FlipLink = ({
  children,
  href,
  className = "",
  style = {},
}: {
  children: string;
  href: string;
  className?: string;
  style?: React.CSSProperties;
}) => {
  const lenis = useLenis();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Handle smooth scrolling for anchor links
    if (href.startsWith('#')) {
      e.preventDefault();
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);

      if (!targetElement) return;

      if (lenis) {
        // Let Lenis drive the scroll so it matches the rest of the page.
        lenis.scrollTo(targetElement, { duration: 1.2, offset: 0 });
      } else {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <motion.a
      initial="initial"
      whileHover="hovered"
      href={href}
      onClick={handleClick}
      className={`relative block overflow-hidden whitespace-nowrap uppercase ${className || 'text-4xl sm:text-7xl md:text-8xl lg:text-9xl font-black'}`}
      style={{
        lineHeight: 1.25,
        ...style,
      }}
    >
      <div>
        {children.split("").map((l, i) => (
          <motion.span
            variants={{
              initial: {
                y: 0,
              },
              hovered: {
                y: "-100%",
              },
            }}
            transition={{
              duration: DURATION,
              ease: "easeInOut",
              delay: STAGGER * i,
            }}
            className="inline-block"
            key={i}
          >
            {l}
          </motion.span>
        ))}
      </div>
      <div className="absolute inset-0">
        {children.split("").map((l, i) => (
          <motion.span
            variants={{
              initial: {
                y: "100%",
              },
              hovered: {
                y: 0,
              },
            }}
            transition={{
              duration: DURATION,
              ease: "easeInOut",
              delay: STAGGER * i,
            }}
            className="inline-block"
            key={i}
          >
            {l}
          </motion.span>
        ))}
      </div>
    </motion.a>
  );
};
