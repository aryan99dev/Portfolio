"use client";
import TargetCursor from "@/components/ui/TargetCursor/TargetCursor";
import Shuffle from "@/components/ui/Shuffle";
import { useState, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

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

  useGSAP(()=>{

    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero",
        start: "1% top",
        scrub: true,
        end: "bottom top",
      }
    })
    heroTl.to(".hero", {
           rotate: 7,
            scale: 0.9,
            yPercent: 30,
            ease: "power1.inOut" 
    })
  });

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
      <div className="hero-content absolute text-center top-45  text-[8em] lg:text-[10em] md:text-[10em]">
        <Shuffle
          shuffleDirection="right"
          duration={0.35}
          animationMode="evenodd"
          shuffleTimes={1}
          ease="power4.out"
          stagger={0.02}
          threshold={0.5}
          triggerOnce={false}
          triggerOnHover={true}
          style={{ fontFamily: "var(--font-syne), monospace" }}
          className="text-[#bcbcbc] tracking-wider "
          respectReducedMotion={true}
          onShuffleComplete={undefined}
          colorFrom={undefined}
          colorTo={undefined}
        >
          <span className=" inline-block">
            <span className="hover:text-transparent text-stroke scale-100  hover:scale-[120%] hover:rotate-[-5deg] cursor-target duration-150 ease-in-out inline-block transition-transform">
              A
            </span>
            <span className="text-transparent hover:text-[#bcbcbc] scale-100 hover:scale-[120%] hover:rotate-[5deg]  inline-block text-stroke cursor-target duration-150 ease-in-out">
              rY
            </span>
            <span className="hover:text-transparent text-stroke scale-100 hover:scale-[80%] inline-block cursor-target duration-150 ease-in-out">
              aN
            </span>
          </span>
          <span className="scale-100 md:scale-100 lg:scale-75 xl:scale-100 block md:inline-block md:whitespace-nowrap">
            <span className="hover:text-transparent text-stroke scale-100 hover:scale-[80%] inline-block cursor-target duration-150 ease-in-out">
              sHa
            </span>
            <span className="text-transparent hover:text-[#bcbcbc] text-stroke scale-100 hover:scale-[120%] hover:rotate-[-5deg] inline-block cursor-target duration-150 ease-in-out md:ml-8">
              RmA
            </span>
          </span>
        </Shuffle>
        <p className="text-white text-[10px] lg:text-xl scale-90 tracking-[15px] lg:tracking-[50px]  cursor-target hover:bg-[#bcbcbc] hover:text-[#1b1b1b] transition-all duration-300 ease-in-out px-2 py-1">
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
      <p className="absolute text-center bottom-5 left-1/2 transform -translate-x-1/2 text-[#6e6e6e] text-sm tracking-[1em] ">
        STRIVE FOR PROGRESS , NOT PERFECTION.
      </p>
    </section>
  );
};

export default Hero;
