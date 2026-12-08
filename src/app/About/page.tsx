"use client";

import TechText, { TechTextRef } from "@/components/ui/TechText/TechText";
import FlipCard from "@/components/ui/FlipCard/FlipCard";
import { textSplitter } from "@/lib/textSplitter";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/all";

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);

const ABOUT_PARAGRAPHS = [
  "I’m Aryan, a final-year Computer Applications student. What started as curiosity about how websites actually work quickly turned into building things from scratch—learning by breaking code, fixing it, and obsessing over why one interface feels natural while another feels frustrating.",
  "I’ve always been drawn to the space where logic meets design. I don’t like building things just to check a box; I care about whether something actually makes sense to the person on the other side of the screen. If a flow feels clunky or an interaction feels slow, I’ll keep refining it until it clicks.",
  "When I step away from my laptop, I enjoy slowing down with photography—paying attention to light, framing, and quiet details—or diving into good stories, whether through cinema, anime, or games. Those interests shape how I build more than anything else: pacing, mood, and intentionality matter everywhere.",
] as const;

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const techTextRef = useRef<TechTextRef>(null);
  const [cardRevealed, setCardRevealed] = useState(false);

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

          // Reveal bio right below About-Me as it finishes settling in the top-left
          pinTl.fromTo(".about-bio", { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" }, 0.55);
          pinTl.from(
            ".about-bio-char",
            {
              scale: 1.3,
              y: 40,
              rotate: 25,
              opacity: 0,
              stagger: 0.04,
              ease: "back.out(3)",
              duration: 0.4,
              force3D: true,
            },
            0.55
          );
          pinTl.fromTo(
            ".about-bio-line-bar",
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: "right center",
              duration: 0.6,
              ease: "power2.out",
              force3D: true,
            },
            0.65
          );
          pinTl.fromTo(
            ".about-bio-line-box",
            {
              opacity: 1,
              x: (_index: number, target: HTMLElement) => {
                const line = target.closest(".about-bio-line") as HTMLElement | null;
                return line ? Math.max(0, line.clientWidth - target.offsetWidth) : 0;
              },
            },
            {
              opacity: 1,
              x: 0,
              duration: 0.6,
              ease: "power2.out",
              force3D: true,
            },
            0.65
          );
          pinTl.from(
            ".about-bio-body",
            {
              y: 20,
              opacity: 0,
              duration: 0.4,
              ease: "power2.out",
              force3D: true,
            },
            ">-0.15"
          );

          // Sticky card-stacking scroll: each bio card slides up over and covers the previous one
          const cards = gsap.utils.toArray<HTMLElement>(".about-bio-card", sectionRef.current);
          if (cards.length >= 3) {
            const [card0, card1, card2] = cards;
            pinTl.fromTo(
              card1,
              { y: () => card0.offsetHeight },
              { y: 0, duration: 1, ease: "none", force3D: true },
              ">0.15"
            );
            pinTl.fromTo(
              card2,
              { y: () => card0.offsetHeight + card1.offsetHeight },
              { y: () => card1.offsetHeight, duration: 1, ease: "none", force3D: true },
              "<"
            );
            pinTl.to(card2, { y: 0, duration: 1, ease: "none", force3D: true });
            pinTl.to({}, { duration: 0.4 });
          } else {
            // Keeps it stuck and visible at top-left for the remainder of the section
            pinTl.to({}, { duration: 2.2 });
          }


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

        <div className="about-bio pointer-events-none absolute left-[1vw] right-[1vw] top-[23vh] z-30 text-[rgb(26,26,26)] opacity-0 md:left-[2.5vw] md:right-[2.5vw] md:top-[15vh]">
          <div className="pointer-events-auto ml-auto w-fit max-w-full">
            <h1 aria-label="A Little About Me" className="cursor-target mt-5 flex w-fit flex-wrap justify-end text-balance text-5xl font-bold text-[rgb(26,26,26)] lg:text-7xl">
              {textSplitter("A Little About Me").map(({ char, index, space }) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className="about-bio-char inline-block will-change-transform"
                >
                  {space ? "\u00A0" : char}
                </span>
              ))}
            </h1>
            <div className="about-bio-stack relative mt-1 -ml-8 w-[calc(100%+2rem)] overflow-hidden pb-24">
              {ABOUT_PARAGRAPHS.map((paragraph, index) => (
                <div
                  key={index}
                  className={
                    index === 0
                      ? "about-bio-card relative z-10 bg-[#f5f4f3] pt-2 pb-8 will-change-transform"
                      : `about-bio-card absolute inset-x-0 top-0 ${index === 1 ? "z-20" : "z-30"} bg-[#f5f4f3] pt-2 pb-8 will-change-transform`
                  }
                >
                  <div className="about-bio-line relative h-px w-full">
                    <div className="about-bio-line-bar h-full w-full origin-right bg-[#1a1a1a] will-change-transform" />
                    <span
                      aria-hidden="true"
                      className="about-bio-line-box absolute bottom-0 left-0 h-2 w-2 bg-[#1a1a1a] will-change-transform"
                    />
                  </div>
                  <div className="pl-8">
                    <p className="about-bio-body mt-6 w-0 min-w-full text-xl text-left font-semibold leading-relaxed text-balance">
                      {paragraph}
                    </p>
                  </div>
                  {index > 0 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-full h-[50vh] bg-[#f5f4f3]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>


          <div className="about-photo-card pointer-events-auto mt-2 inline-block rounded-[38px]  transition-colors duration-300 ease-in-out hover:border-[#1a1a1a]">
            <FlipCard
              className="cursor-target hover:scale-105 transition-all transform duration-300 ease-in-out"
              width={260}
              height={347}
              radius={22}
              background="#f5f4f3"
              color="#1a1a1a"
              onFlipChange={() => setCardRevealed(true)}
              front={
                <div
                  className="relative h-full w-full"
                  onPointerMove={(e) => {
                    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
                    const s = e.currentTarget.style;
                    s.setProperty("--mx", `${((e.clientX - left) / width) * 100}%`);
                    s.setProperty("--my", `${((e.clientY - top) / height) * 100}%`);
                  }}
                >
                  <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
                    <filter id="about-mosaic">
                      <feFlood x="7" y="7" width="2" height="2" />
                      <feComposite width="16" height="16" />
                      <feTile />
                      <feComposite in="SourceGraphic" operator="in" />
                      <feMorphology operator="dilate" radius="8" />
                    </filter>
                  </svg>
                  <img src="/Pictures-components/Card-About.jpg" alt="Click me" className="h-full w-full object-cover" />
                  <img
                    src="/Pictures-components/Card-About.jpg"
                    alt=""
                    aria-hidden="true"
                    className="card-img pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 [mask-image:radial-gradient(circle_110px_at_var(--mx,50%)_var(--my,50%),#000_0%,#000_45%,transparent_100%)]"
                    style={{ filter: "url(#about-mosaic)" }}
                  />
                  {!cardRevealed && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-md/50 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100">
                      <span className="px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#f5f4f3]">
                        Click me
                      </span>
                    </div>
                  )}
                </div>
              }
              back={
                <div className="flex h-full w-full flex-col justify-between bg-[#1a1a1a] p-6 text-[#f5f4f3]">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] opacity-60">Developer</p>
                    <h3 className="mt-1 text-xl font-semibold">Aryan Sharma</h3>
                  </div>
                  <p className="text-sm leading-relaxed opacity-80">
                    Full-stack developer &amp; UI designer crafting intuitive digital products.
                  </p>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
