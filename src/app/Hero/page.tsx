"use client";
import TargetCursor from "@/components/ui/TargetCursor/TargetCursor";
import Shuffle from "@/components/ui/Shuffle";
import { useState, useEffect, useRef } from "react";
import { gsap, CustomEase, useGSAP } from "@/lib/gsap";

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

  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!heroRef.current) return;

      try {
        CustomEase.create("heroScaleEase", "0.85, 0.02, 1.00, 1.18");
      } catch {}

      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      heroTl.to(".Hero-title", {
        y: "-100vh",
        ease: "heroScaleEase",
      }).to(".hero-description",{
           y: "-100vh",
           ease: "heroScaleEase",
      }, "<0.05").to(".about-button",{
           y: "-100vh",
           ease: "heroScaleEase",
      }, "<0.05").to(".hero-quote",{
           y: "-100vh",
           ease: "heroScaleEase",
      }, "<0.05")
    },
    { scope: heroRef }
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="hero hero-section min-h-svh flex items-center justify-center relative overflow-hidden"
    >
      {/* Image Ripple Background */}
      <div className="absolute inset-0 z-0"></div>
      <div className="hidden md:flex relative z-10">
        <TargetCursor spinDuration={2} hideDefaultCursor={isMediumScreen} />
      </div>
      <div className="hero-content absolute text-center top-32 md:top-45  text-[24vw] md:text-[11vw]">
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
          className="Hero-title text-[#bcbcbc] tracking-wider inline-block whitespace-nowrap"
          respectReducedMotion={true}
          onShuffleComplete={undefined}
          colorFrom={undefined}
          colorTo={undefined}
        >
          <span id="Hero-title" className="inline-block whitespace-nowrap">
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
        <div className="hero-description">
        <p className=" text-white text-[10px] md:text-xl scale-90 tracking-[0.3em] md:tracking-[50px]  cursor-target hover:bg-[#bcbcbc] hover:text-[#1b1b1b] transition-all duration-300 ease-in-out px-2 py-1">
          FULL STACK DEVELOPER
        </p>
        </div>
      </div>
      <div className="about-button absolute bottom-24 md:bottom-25 inset-x-0 mx-auto w-fit z-10">
        <a
          href="#about"
          onClick={handleClick}
          className={`block px-5 py-3 rounded-2xl tracking-widest text-xl font-medium
            transition-all duration-300 hover:border-transparent border-3 border-dashed border-[#bcbcbc] outline-3 hover:outline-[#bcbcbc] outline-transparent 
            text-white hover:text-black hover:scale-105
            ${
              isClicked
                ? "bg-transparent hover:bg-[#8a8a8a] duration-300 outline-offset-[0px] scale-90"
                : "bg-transparent hover:bg-[#bcbcbc] duration-300 outline-offset-[0px] hover:outline-offset-[5px] scale-100"
            } cursor-target`}
        >
          ABOUT ME
        </a>
      </div>
      <div className="hero-quote absolute bottom-6 md:bottom-14 inset-x-0 z-10 px-4 text-center">
      <p className=" text-[#6e6e6e] text-[10px] md:text-sm tracking-[0.26em] md:tracking-[1em] ">
        STRIVE FOR PROGRESS , NOT PERFECTION.
      </p>
      </div>
    </section>
  );
};

export default Hero;
