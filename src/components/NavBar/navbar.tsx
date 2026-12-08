"use client";
import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { FlipLink } from "../FlipLink/FlipLink";

const NAV_ITEMS = [
  { id: "hero", label: "Home", href: "#hero" },
  { id: "about", label: "About", href: "#about" },
  { id: "projects", label: "Projects", href: "#" },
  { id: "contact", label: "Contact", href: "#" },
] as const;

const Navbar = () => {
  const [useDarkText, setUseDarkText] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");
  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hasPlacedRef = useRef(false);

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

      // Detect active section at 40% viewport height
      const triggerY = window.innerHeight * 0.4;
      let currentActive = "hero";
      for (const item of NAV_ITEMS) {
        const section = document.getElementById(item.id);
        if (!section) continue;
        const rect = section.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom > 0) {
          currentActive = item.id;
        }
      }
      setActiveId((prev) => (prev === currentActive ? prev : currentActive));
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

  useEffect(() => {
    const indicator = indicatorRef.current;
    const targetEl = itemRefs.current[activeId];
    if (!indicator || !targetEl) return;

    const getTargetX = () => {
      const linkEl = targetEl.firstElementChild as HTMLElement | null;
      const letterSpacing = linkEl ? parseFloat(getComputedStyle(linkEl).letterSpacing) || 0 : 0;
      const visualWidth = targetEl.offsetWidth - letterSpacing;
      return targetEl.offsetLeft + visualWidth / 2 - indicator.offsetWidth / 2;
    };

    let flickerTl: gsap.core.Timeline | null = null;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (!hasPlacedRef.current) {
      hasPlacedRef.current = true;
      gsap.set(indicator, { x: getTargetX(), opacity: 1 });
    } else {
      gsap.to(indicator, {
        x: getTargetX(),
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
      if (!reducedMotion) {
        flickerTl = gsap
          .timeline()
          .to(indicator, { opacity: 0, duration: 0.05, ease: "steps(1)" })
          .to(indicator, { opacity: 1, duration: 0.06, ease: "steps(1)" })
          .to(indicator, { opacity: 0, duration: 0.05, ease: "steps(1)" })
          .to(indicator, { opacity: 1, duration: 0.08, ease: "steps(1)" })
          .to(indicator, { opacity: 0, duration: 0.04, ease: "steps(1)" })
          .to(indicator, { opacity: 1, duration: 0.06, ease: "steps(1)" });
      }
    }

    let idleTl: gsap.core.Timeline | null = null;
    if (!reducedMotion) {
      idleTl = gsap
        .timeline({ repeat: -1, repeatDelay: 2.2, delay: 0.8 })
        .to(indicator, { opacity: 0, duration: 0.05, ease: "steps(1)" })
        .to(indicator, { opacity: 1, duration: 0.07, ease: "steps(1)" })
        .to(indicator, { opacity: 0, duration: 0.04, ease: "steps(1)", delay: 0.1 })
        .to(indicator, { opacity: 1, duration: 0.06, ease: "steps(1)" });
    }

    const handleResize = () => {
      gsap.set(indicator, { x: getTargetX() });
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      flickerTl?.kill();
      idleTl?.kill();
    };
  }, [activeId]);

  const linkClassName = useDarkText
    ? "text-black/70 text-[11px] sm:text-[14px] md:text-[18px] font-[400] tracking-[0.25em] sm:tracking-[0.45em] md:tracking-[15] transition-colors duration-300 cursor-target"
    : "text-white/50 text-[11px] sm:text-[14px] md:text-[18px] font-[400] tracking-[0.25em] sm:tracking-[0.45em] md:tracking-[15] transition-colors duration-300 cursor-target";

  return (
    <div ref={navRef} id="navbar-root">
      <div className="fixed top-0 inset-x-0 z-10 p-3 sm:p-4 md:inset-x-auto md:right-0 md:p-5">
        <nav className="w-full md:w-auto">
          <div className="relative flex w-full items-center justify-evenly md:w-auto md:justify-end md:gap-[50px]">
            {NAV_ITEMS.map((item) => (
              <span
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                className="inline-flex"
              >
                <FlipLink href={item.href} className={linkClassName}>
                  {item.label}
                </FlipLink>
              </span>
            ))}
            {/* <span
              ref={indicatorRef}
              aria-hidden="true"
              className={`pointer-events-none absolute -top-5 left-0 h-1.5 w-3 opacity-0 transition-colors duration-300 will-change-transform md:h-1 md:w-4 ${
                useDarkText ? "bg-black/70" : "bg-white/50" 
              }`}
            /> */}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
