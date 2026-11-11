"use client";

import { useRef } from "react";

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="bg-[#bcbcbc] min-h-screen relative"
    >
      <div className="flex h-[210vh] items-center justify-center gap-[2vw] overflow-hidden bg-[#f5f4f3] p-[2vw]">
        <p>ABOUT</p>
      </div>
    </section>
  );
};
export default About;
