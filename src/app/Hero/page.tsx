"use client";
import CurvedLoop from "@/components/CurvedLoop";
import TargetCursor from "@/components/ui/TargetCursor/TargetCursor";
import React, { useState, useEffect } from "react";

const Hero = () => {
  const [isClicked, setIsClicked] = useState(false);
  const [isMediumScreen, setIsMediumScreen] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMediumScreen(window.innerWidth >= 768); // md breakpoint is 768px
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const handleClick = () => {
    setIsClicked(true);
    // Reset after animation duration
    setTimeout(() => setIsClicked(false), 50);
  };

  return (
    <section
      id="hero"
      className=" hero-section min-h-screen flex items-center justify-center relative overflow-hidden"
    >
      {/* Image Ripple Background */}
      <div className="absolute inset-0 z-0"></div>

      <div className="hidden md:flex relative z-10">
        <TargetCursor spinDuration={2} hideDefaultCursor={isMediumScreen} />
      </div>
      <div className="hero-content absolute text-center top-45  text-[8em] lg:text-[15em] z-10">
        <p
          className="text-[#bcbcbc] lg:whitespace-nowrap"
          style={{ fontFamily: "var(--font-syne), monospace" }}
        >
          A<span className="text-transparent text-stroke">rY</span>aN sHa
          <span className="text-transparent text-stroke">RmA</span>
        </p>
        <p className="text-white text-[10px] lg:text-xl tracking-[15px] lg:tracking-[50px]">
          FULL STACK DEVELOPER
        </p>
      </div>
      <a
        href="#about"
        onClick={handleClick}
        className={`absolute bottom-25 px-5 py-3 rounded-2xl tracking-widest text-xl font-medium z-10
          transition-all duration-300 hover:border-transparent border-3 border-dashed  border-[#bcbcbc] outline-3 hover:outline-[#bcbcbc] outline-transparent 
          text-white hover:text-black  hover:scale-105
          ${
            isClicked
              ? "bg-transparent hover:bg-[#8a8a8a] duration-300 outline-offset-[0px] scale-90"
              : "bg-transparent hover:bg-[#bcbcbc]  duration-300 outline-offset-[0px] hover:outline-offset-[5px] scale-100"
          } cursor-target`}
      >
        ABOUT ME
      </a>
      <p className="absolute bottom-5 left-1/2 transform -translate-x-1/2 text-[#6e6e6e] text-sm tracking-[1em] ">
        SCROLL TO EXPLORE MORE . . 
      </p>
    </section>
  );
};

export default Hero;
