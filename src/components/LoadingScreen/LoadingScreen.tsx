"use client";
import { motion } from "framer-motion";
import React from "react";
import LatticeLoader from "@/components/ui/LatticeLoader/LatticeLoader";
import "@/components/ui/LatticeLoader/LatticeLoader.css";

// Main Loading Screen Component
export const LoadingScreen = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[rgb(26,26,26)]"
    >
      <div className="mb-8">
        <LatticeLoader
          status="working"
          label="L O A D I N G"
          pattern="orbit"
          grid={3}
          shape="round"
          color="#bcbcbc" 
          cellSize={8}
          gap={4}
          fontSize={28}
          step={125}
          idleOpacity={0.08}
          glow
          glowColor="#ffffff"
          showTimer
          style={{ color: "#ffffff" }}
        />
      </div>

      {/* Slim glowing progres s bar at the bottom */}
      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-white/10">
        <motion.div
          className="h-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2.3, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
};
