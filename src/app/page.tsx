"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import Hero from "./Hero/page";
import About from "./About/page";
import { LoadingScreen } from "@/components/LoadingScreen/LoadingScreen";

const Bracket3D = dynamic(() => import("@/components/Bracket 3d/Bracket3D"), {
  ssr: false,
});

const Page = () => {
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
        <main className="main relative">
          <Bracket3D className="bracket-3d fixed inset-0 z-20 pointer-events-none w-screen h-screen [&_*]:pointer-events-none" />
          <Hero />
          <About />
        </main>
      )}
    </>
  );
};

export default Page;
