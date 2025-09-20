"use client";

import { FlipLink } from "@/components/FlipLink/FlipLink";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import React, { useRef } from "react";

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { letterSpacing } = useScrollAnimation(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="bg-[#bcbcbc] min-h-screen relative"
    >
      <motion.div
        className="cursor-target text-[#1b1b1b] absolute top-35 left-1/2 
      transform -translate-x-1/2"
      >
        <motion.div className="" style={{ letterSpacing }}>
          <FlipLink
            href="#about"
            className=" flex ms-15 text-4xl sm:text-8xl md:text-[2em] lg:text-[3rem] font-black text-center justify-center"
            style={{ fontFamily: "Barrio" }}
          >
            About
          </FlipLink>
        </motion.div>
      </motion.div>
      <motion.div className=" flex items-center justify-center mt-5 ">
        <motion.div className="w-[25em] lg:w-[40em] mt-65  overflow-hidden 
        drop-shadow-2xl hover:shadow-[4px_4px_0px_black] active:translate-x-[0px] active:translate-y-[0px] active:rounded-2xl active:shadow-none">
          <img
            src="/A-components/code-moniter.png"
            className="h-auto w-full  hover:scale-105 transition-transform duration-300 
            ease-in-out transform-gpu grayscale hover:grayscale-0"
          />
        </motion.div>
      </motion.div>
    </section>
  );
};
export default About;
