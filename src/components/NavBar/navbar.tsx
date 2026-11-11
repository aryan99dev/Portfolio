"use client";
import React, { useState, useEffect } from "react";
import { FlipLink } from "../FlipLink/FlipLink";
import BubbleMenu from "../ui/BubbleMenu/BubbleMenu";

// Configuration: specify which sections should have dark text
const DARK_TEXT_SECTIONS = [
  "about", // Add section IDs here where you want dark text
  // 'work',    // Uncomment to make work section use dark text
  // 'contact', // Uncomment to make contact section use dark text
];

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
  const [, setCurrentSection] = useState("");
  const [useDarkText, setUseDarkText] = useState(false);

  useEffect(() => {
    const checkCurrentSection = () => {
      const sections = document.querySelectorAll("section[id]");
      const scrollPosition = window.scrollY + 100; // Offset for navbar height

      let activeSection = "";

      sections.forEach((section) => {
        const htmlSection = section as HTMLElement;
        const sectionTop = htmlSection.offsetTop;
        const sectionHeight = htmlSection.offsetHeight;

        if (
          scrollPosition >= sectionTop &&
          scrollPosition < sectionTop + sectionHeight
        ) {
          activeSection = section.id;
        }
      });

      setCurrentSection(activeSection);
      setUseDarkText(DARK_TEXT_SECTIONS.includes(activeSection));
    };

    // Initial check
    checkCurrentSection();

    // Listen to scroll events
    const handleScroll = () => {
      requestAnimationFrame(checkCurrentSection);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const linkClassName = useDarkText
    ? "text-black/70 text-[18px] font-[400] tracking-[15] transition-colors duration-300 cursor-target"
    : "text-white/50 text-[18px] font-[400] tracking-[15] transition-colors duration-300 cursor-target";

  return (
    <>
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
      <div className="md:hidden">
        <BubbleMenu
          // logo={<span style={{ fontWeight: 700 }}></span>}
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
    </>
  );
};

export default Navbar;
