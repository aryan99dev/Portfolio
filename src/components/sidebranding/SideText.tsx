"use client";

import React from "react";
import { motion } from "framer-motion";
const SideText = () => {
  return (
    <div>
      <div className="">
        <motion.div>
          <h1 className="fixed rounded-tr-2xl rounded-br-2xl
        bg-white/2 backdrop:blur-2xl  text-white/50 hover:text-white 
          hover:drop-shadow-[0px_0px_10px_rgba(255,255,255,0.3)]
          px-3 py-2 bottom-[35em] right-0 font-bold text-[0.7em] tracking-[1em] 
          duration-300 ease-in-out [writing-mode:vertical-rl] rotate-180">
            ARYAN SHARMA
          </h1>
        </motion.div>
      </div>
    </div>
  );
};

export default SideText;
