"use client";

import React, { useRef } from "react";

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  // const targetRef = useRef<HTMLDivElement | null>(null);

  // const { scrollYProgress } = useScroll({
  //   target: targetRef,
  //   offset: ["start end", "end start"],
  // });
  return (
    <section
      ref={sectionRef}
      id="about"
      className="bg-[#bcbcbc] min-h-screen relative"
    >
      {/* <div
        ref={targetRef}
        className="relative box-border flex h-[210vh] items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3] p-[2vw]"
      >
        <div
          className="font-geist top-50 w-full max-w-4xl text-center text-6xl font-bold uppercase tracking-tighter text-black"
          style={{
            perspective: "150px",
          }}
        >
          {["|", " ", "A", "B", "O", "U", "T", " ", "|"].map((char, index) => (
            <CharacterV1
              key={index}
              char={char}
              index={index}
              centerIndex={3.5}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>
      </div> */}
    </section>
  );
};
export default About;
