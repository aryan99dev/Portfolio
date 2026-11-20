"use client";

import TechText, { TechTextRef } from "@/components/ui/TechText/TechText";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/all";

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const techTextRef = useRef<TechTextRef>(null);

  useGSAP(
    () => {
      // 1. Initial character reveal animation (completes as section reaches "top top")
      const proxy = { progress: 0 };
      gsap.fromTo(
        proxy,
        { progress: 0 },
        {
          progress: 1,
          ease: "0.01, 0.02, 0.00, 1.00",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "-=400",
            end: "top top",
            scrub: true,
            onUpdate: (self) => {
              techTextRef.current?.setProgress(self.progress);
            },
          },
        }
      );

      // 2. Pin container and animate text to top-left scaled down by 50%
      // The travel needed to land the (scaled, centre-anchored) text in the corner
      // depends on the viewport, so phones get their own smaller offsets.
      const mm = gsap.matchMedia();

      mm.add(
        {
          isPhone: "(max-width: 767px)",
          isDesktop: "(min-width: 768px)",
        },
        (context) => {
          const { isPhone } = context.conditions as { isPhone: boolean };

          const pinTl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom bottom",
              pin: containerRef.current,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });

          // Scales down by 50% and translates to top-left corner
          pinTl.to(".about-text", {
            scale: 0.5,
            x: isPhone ? "-24vw" : "-35vw",
            y: isPhone ? "-33vh" : "-42vh",
            transformOrigin: "center center",
            ease: "0.19, 0.04, 0.01, 1.00",
            force3D: true,
            duration: 1,
          });

          // Keeps it stuck and visible at top-left for the remainder of the section
          pinTl.to({}, { duration: 3 });
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="bg-[#bcbcbc] h-[400vh] md:h-[800vh] min-h-svh relative"
    >
      
      <div
        ref={containerRef}
        className="relative flex h-svh w-full items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3] p-[2vw]"
      >
        <TechText
          ref={techTextRef}
          progress={0}
          className="about-text relative z-20 will-change-transform"
          text="About-Me"
          color="rgb(26, 26, 26)"
        />
      </div>
    </section>
  );
};

export default About;
