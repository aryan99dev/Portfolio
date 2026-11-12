"use client";
import { useState, useEffect, useRef } from "react";
import { FlipLink } from "../FlipLink/FlipLink";
import BubbleMenu from "../ui/BubbleMenu/BubbleMenu";

const items = [
  {
    label: "Home",
    href: "#hero",
    ariaLabel: "Home",
    rotation: -8,
    hoverStyles: { bgColor: "#3b82f6", textColor: "#ffffff" },
  },
  {
    label: "About",
    href: "#about",
    ariaLabel: "about",
    rotation: -8,
    hoverStyles: { bgColor: "#3b82f6", textColor: "#ffffff" },
  },
  {
    label: "Work",
    href: "#",
    ariaLabel: "Work",
    rotation: -8,
    hoverStyles: { bgColor: "#3b82f6", textColor: "#ffffff" },
  },
  {
    label: "Contact",
    href: "#",
    ariaLabel: "",
    rotation: -8,
    hoverStyles: { bgColor: "#3b82f6", textColor: "#ffffff" },
  },
];

const Navbar = () => {
  const [useDarkText, setUseDarkText] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parseRgb = (color: string) => {
      const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return null;
      return {
        r: parseInt(match[1], 10),
        g: parseInt(match[2], 10),
        b: parseInt(match[3], 10),
      };
    };

    const isLight = (color: string) => {
      const rgb = parseRgb(color);
      if (!rgb) return false;
      // Perceived luminance (sRGB)
      const luminance =
        (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
      return luminance > 0.55;
    };

    const getEffectiveBg = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      if (!el) return "rgba(0, 0, 0, 0)";
      let current: Element | null = el;
      while (current && current !== document.documentElement) {
        const bg = getComputedStyle(current).backgroundColor;
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
          return bg;
        }
        current = current.parentElement;
      }
      return "rgb(0, 0, 0)";
    };

    const checkBackground = () => {
      if (navRef.current) navRef.current.style.pointerEvents = "none";

      const y = 40;
      const xs = [
        Math.round(window.innerWidth * 0.25),
        Math.round(window.innerWidth * 0.5),
        Math.round(window.innerWidth * 0.75),
        window.innerWidth - 40,
      ];

      let overLight = false;
      for (const x of xs) {
        if (isLight(getEffectiveBg(x, y))) {
          overLight = true;
          break;
        }
      }

      if (navRef.current) navRef.current.style.pointerEvents = "";
      setUseDarkText(overLight);
    };

    checkBackground();

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        checkBackground();
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", checkBackground);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", checkBackground);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const linkClassName = useDarkText
    ? "text-black/70 text-[18px] font-[400] tracking-[15] transition-colors duration-300 cursor-target"
    : "text-white/50 text-[18px] font-[400] tracking-[15] transition-colors duration-300 cursor-target";

  return (
    <div ref={navRef} id="navbar-root">
      {/* Desktop Navigation */}
      <div className="p-5 fixed top-0 right-0 z-10 hidden md:block">
        <nav>
          <div className="flex items-center gap-[50px]">
            <FlipLink href="#hero" className={linkClassName}>
              Home
            </FlipLink>
            <FlipLink href="#about" className={linkClassName}>
              About
            </FlipLink>
            <FlipLink href="#" className={linkClassName}>
              Projects
            </FlipLink>
            <FlipLink href="#" className={linkClassName}>
              Contact
            </FlipLink>
          </div>
        </nav>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden">        <BubbleMenu
          items={items}
          menuAriaLabel="Toggle navigation"
          menuBg="#bcbcbc"
          menuContentColor="#111111"
          useFixedPosition={true}
          animationEase="back.out(1.5)"
          animationDuration={0.5}
          staggerDelay={0.12}
        />
      </div>
    </div>
  );
};

export default Navbar;
