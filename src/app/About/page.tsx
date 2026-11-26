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

      // 2. Slow flicker on the text ink
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (!reducedMotion) {
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.8 })
          .to(".about-flicker", { opacity: 0.55, duration: 0.09, ease: "none" })
          .to(".about-flicker", { opacity: 1, duration: 0.12, ease: "none" })
          .to(".about-flicker", { opacity: 0.72, duration: 0.06, ease: "none", delay: 0.18 })
          .to(".about-flicker", { opacity: 1, duration: 0.14, ease: "none" })
          .to(".about-flicker", { opacity: 1, duration: 2.4, ease: "none" });

        // Constant pulse fade on the scroll hint text (independent of ScrollTrigger)
        gsap.fromTo(
          ".scroll-hint-text",
          { opacity: 0.35 },
          {
            opacity: 1,
            duration: 1.4,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }
        );

        // Smooth independent 3D flip + float per character, seeded at random phases
        gsap.utils.toArray<HTMLElement>(".scroll-hint-char").forEach((charEl) => {
          const floatTween = gsap.fromTo(
            charEl,
            {
              y: gsap.utils.random(-5, -2),
              rotationX: gsap.utils.random(-55, -25),
              rotationY: gsap.utils.random(-35, 35),
              transformPerspective: 500,
              transformOrigin: "center center",
            },
            {
              y: gsap.utils.random(2, 5),
              rotationX: gsap.utils.random(25, 55),
              rotationY: gsap.utils.random(-35, 35),
              duration: gsap.utils.random(1.8, 2.8),
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          );
          floatTween.progress(Math.random());
        });
      }

      // 3. Pin container and animate text to top-left scaled down by 50%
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

          // Scales down by 50% and translates to top-left corner inside the full-screen canvas
          // so dragged glyphs can move freely across the entire viewport without clipping.
          const transformProxy = { scale: 1, xVw: 0, yVh: 0 };
          pinTl.to(transformProxy, {
            scale: 0.5,
            xVw: isPhone ? -24 : -35,
            yVh: isPhone ? -33 : -42,
            ease: "0.19, 0.04, 0.01, 1.00",
            duration: 1,
            onUpdate: () => {
              techTextRef.current?.setTransform({
                scale: transformProxy.scale,
                x: (transformProxy.xVw / 100) * window.innerWidth,
                y: (transformProxy.yVh / 100) * window.innerHeight,
              });
            },
          });

          // Scroll hint fades out as the section starts moving
          pinTl.to(".scroll-hint", { opacity: 0, y: 12, duration: 0.4, ease: "none" }, 0);

          // Reveal bio right below About-Me once it settles in the top-left
          pinTl.fromTo(
            ".about-bio",
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            1
          );

          // Keeps it stuck and visible at top-left for the remainder of the section
          pinTl.to({}, { duration: 2.6 });
        }
      );

      return () => {
        mm.revert();
        techTextRef.current?.setTransform({ scale: 1, x: 0, y: 0 });
      };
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
        className="relative flex h-svh w-full items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3]"
      >
        <div className="about-text relative z-20 h-full w-full">
          <div className="about-flicker h-full w-full">
            <TechText ref={techTextRef} progress={0} text="About-Me" color="rgb(26, 26, 26)" />
          </div>
        </div>

        {/* Scroll hint */}
        <div className="scroll-hint pointer-events-none absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-1.5 text-[rgb(26,26,26)] md:bottom-10">
          <span
            aria-label="KEEP SCROLLING"
            className="scroll-hint-text inline-flex font-semibold text-2xl tracking-[0.8em] md:text-xs [perspective:600px] [transform-style:preserve-3d]"
          >
            <span className="text-[0.5vh]">■</span>
            {"  KEEP SCROLLING  ".split("").map((char, index) => (
              <span
              key={index}
              aria-hidden="true"
              className="scroll-hint-char inline-block will-change-transform [transform-style:preserve-3d]"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          <span className="text-[0.5vh] ">■</span>
          </span>
        </div>

        <div className="about-bio absolute left-[1vw] top-[23vh] z-30 text-[rgb(26,26,26)] opacity-0 md:left-[2.5vw] md:top-[15vh]">
          <h1>A little about me.</h1>
          <p>
            I'm passionate about building for the web and exploring what technology can make possible. My interests lie in full-stack development, modern UI design, and creating digital products that solve real problems.

I believe good development goes beyond writing code. It's about understanding the problem, paying attention to the details, and creating experiences that feel simple and intuitive.

Always learning. Always building. Always curious.
          </p>
        </div>
      </div>
    </section>
  );
};

export default About;
