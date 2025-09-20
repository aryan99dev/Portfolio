"use client";
import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import Hero from "./Hero/page";
import About from "./About/page";
import { LoadingScreen } from "@/components/LoadingScreen/LoadingScreen";

const page = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time and ensure all resources are loaded
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2500); // 2.5 seconds loading time

    // Also check if document is fully loaded
    if (document.readyState === "complete") {
      const minLoadingTimer = setTimeout(() => {
        setIsLoading(false);
      }, 1500); // Minimum 1.5 seconds loading

      return () => {
        clearTimeout(timer);
        clearTimeout(minLoadingTimer);
      };
    }

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && <LoadingScreen key="loading" />}
      </AnimatePresence>

      {!isLoading && (
        <main className="main">
          <Hero />
          <About />
        </main>
      )}
    </>
  );
};

export default page;
