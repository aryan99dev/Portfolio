"use client";

import React, { useMemo, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useGLTF, Center, Float } from "@react-three/drei";
import * as THREE from "three";
import { gsap, CustomEase } from "@/lib/gsap";

export interface Bracket3DRef {
  material: THREE.MeshStandardMaterial;
}

// The floating brackets are decorative, so the idle animation is fine at 30fps.
// Frames are only produced when something invalidates the scene, which keeps the
// GPU idle instead of re-rendering an unchanging full-screen canvas every frame.
const IDLE_FPS = 30;

function BracketScene({
  material,
  wrapperRef,
}: {
  material: THREE.MeshStandardMaterial;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { scene } = useGLTF("/3d Models/Untitled.glb");

  const leftBracket = useMemo(() => scene.clone(), [scene]);
  const rightBracket = useMemo(() => scene.clone(), [scene]);

  // Bracket colours are pre-built once so the scroll tween never parses strings per frame.
  const startColor = useMemo(() => new THREE.Color("#bcbcbc"), []);
  const endColor = useMemo(() => new THREE.Color("rgb(26, 26, 26)"), []);

  const leftGroup = useRef<THREE.Group>(null);
  const rightGroup = useRef<THREE.Group>(null);
  const awake = useRef(false);

  useEffect(() => {
    [leftBracket, rightBracket].forEach((model) => {
      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).material = material;
        }
      });
    });
    invalidate();
  }, [leftBracket, rightBracket, material, invalidate]);

  // Drives the idle float animation at a capped rate; nothing is drawn while hidden.
  useEffect(() => {
    let raf = 0;
    let lastDraw = 0;

    const tick = (time: number) => {
      raf = requestAnimationFrame(tick);
      if (!awake.current) return;
      if (time - lastDraw < 1000 / IDLE_FPS) return;
      lastDraw = time;
      invalidate();
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [invalidate]);

  useEffect(() => {
    const trigger = document.querySelector("#about");
    if (!trigger || !leftGroup.current || !rightGroup.current) return;

    try {
      CustomEase.create("bracketEnterEase", "0.00, 0.77, 0.60, 1.01");
      CustomEase.create("bracketExitEase", "0.95, 0.01, 1.00, 0.17");
    } catch { }

    const wakeUp = () => {
      if (leftGroup.current) leftGroup.current.visible = true;
      if (rightGroup.current) rightGroup.current.visible = true;
      if (wrapperRef.current) wrapperRef.current.style.visibility = "visible";
      awake.current = true;
      invalidate();
    };

    const killModel = () => {
      if (leftGroup.current) leftGroup.current.visible = false;
      if (rightGroup.current) rightGroup.current.visible = false;
      if (wrapperRef.current) wrapperRef.current.style.visibility = "hidden";
      awake.current = false;
    };

    // 1. Entrance: triggers halfway through Hero section (top of #about reaches viewport center)
    // and completes when #about reaches top of viewport.
    const enterTl = gsap.timeline({
      scrollTrigger: {
        trigger,
        start: "top center", // Halfway done scrolling Hero section
        end: "top top",      // Hero finished scrolling
        markers: false,
        scrub: true,
        onUpdate: () => invalidate(),
        onEnter: wakeUp,
        onLeaveBack: killModel,
      },
      defaults: {
        ease: "bracketEnterEase",
      },
    });

    // Material color: starts at #bcbcbc in Hero section, transitions to rgb(26, 26, 26) as it lands in About
    const colorProxy = { t: 0 };
    material.color.copy(startColor);

    enterTl.fromTo(
      colorProxy,
      { t: 0 },
      {
        t: 1,
        ease: "power2.inOut",
        onUpdate: () => {
          material.color.lerpColors(startColor, endColor, colorProxy.t);
        },
      },
      0
    );

    // Left Bracket: enters from top-left of Hero with heavy tumbling rotation
    enterTl.fromTo(
      leftGroup.current.position,
      { x: -9, y: 5.5, z: -2 },
      { x: -2.3, y: 0, z: 0, ease: "bracketEnterEase" },
      0
    );
    enterTl.fromTo(
      leftGroup.current.rotation,
      { x: Math.PI * 2, y: Math.PI * 3, z: Math.PI * 1.5 },
      { x: 0, y: Math.PI, z: 0, ease: "bracketEnterEase" },
      0
    );

    // Right Bracket: enters from top-right of Hero with heavy tumbling rotation
    enterTl.fromTo(
      rightGroup.current.position,
      { x: 9, y: 5.5, z: -2 },
      { x: 2.3, y: 0, z: 0, ease: "bracketEnterEase" },
      0
    );
    enterTl.fromTo(
      rightGroup.current.rotation,
      { x: -Math.PI * 2, y: -Math.PI * 2, z: -Math.PI * 1.5 },
      { x: 0, y: 0, z: 0, ease: "bracketEnterEase" },
      0
    );

    // 2. Exit: when "About-Me" moves to top-left, brackets fly off-screen left & right rotating
    const exitTl = gsap.timeline({
      scrollTrigger: {
        trigger,
        start: "+=50",
        end: "+=175vh",
        markers: false,
        scrub: true,
        onUpdate: () => invalidate(),
        onLeave: killModel,
        onEnterBack: wakeUp,
      },
      defaults: {
        ease: "bracketExitEase",
      },
    });

    exitTl.to(
      leftGroup.current.position,
      { x: -9.5, y: -0.5, z: 0.5, ease: "bracketExitEase" },
      0
    );
    exitTl.to(
      leftGroup.current.rotation,
      { x: 0.4, y: Math.PI + 1.5, z: -1.8, ease: "bracketExitEase" },
      0
    );

    exitTl.to(
      rightGroup.current.position,
      { x: 9.5, y: -0.5, z: 0.5, ease: "bracketExitEase" },
      0
    );
    exitTl.to(
      rightGroup.current.rotation,
      { x: -0.4, y: -1.5, z: 1.8, ease: "bracketExitEase" },
      0
    );

    // Initial check: if before entrance or after exit, kill render loop
    const enterProgress = enterTl.scrollTrigger?.progress ?? 0;
    const exitProgress = exitTl.scrollTrigger?.progress ?? 0;
    if (enterProgress <= 0 || exitProgress >= 1) {
      killModel();
    }

    return () => {
      enterTl.scrollTrigger?.kill();
      enterTl.kill();
      exitTl.scrollTrigger?.kill();
      exitTl.kill();
    };
  }, [invalidate, startColor, endColor, material, wrapperRef]);

  return (
    <Center>
      {/* Left Bracket (<) with floating offset & rotation effect */}
      <Float
        speed={2}
        rotationIntensity={0.6}
        floatIntensity={0.7}
        floatingRange={[-0.08, 0.08]}
      >
        <group
          ref={leftGroup}
          position={[-2.3, 0, 0]}
          rotation={[0, Math.PI, 0]}
        >
          <primitive object={leftBracket} />
        </group>
      </Float>

      {/* Right Bracket (>) with floating offset & rotation effect */}
      <Float
        speed={2}
        rotationIntensity={0.6}
        floatIntensity={0.7}
        floatingRange={[-0.08, 0.08]}
      >
        <group ref={rightGroup} position={[2.3, 0, 0]}>
          <primitive object={rightBracket} />
        </group>
      </Float>
    </Center>
  );
}

const Bracket3D = forwardRef<Bracket3DRef, { className?: string }>(
  ({ className = "" }, ref) => {
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Matte finish: high roughness with minimal metalness for a clean, non-glossy chalk/slate look
    const material = useMemo(
      () =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color("rgb(26, 26, 26)"),
          roughness: 0.9, // High roughness diffuses light for a true matte finish
          metalness: 0.02, // Near-zero metalness removes glossy reflections
        }),
      []
    );

    useImperativeHandle(ref, () => ({ material }), [material]);

    return (
      <div
        ref={wrapperRef}
        className={`pointer-events-none [&_*]:pointer-events-none ${className}`}
        style={{ pointerEvents: "none" }}
      >
        {/* Renders only when the scene changes (scroll tweens + idle float) instead of every vsync */}
        <Canvas
          frameloop="demand"
          dpr={[1, 1.25]}
          gl={{ powerPreference: "high-performance", stencil: false }}
          camera={{ position: [0, 0, 5], fov: 45 }}
          style={{ pointerEvents: "none" }}
        >
          <ambientLight intensity={1.0} />
          <directionalLight position={[-4, 5, 6]} intensity={2.5} color="#ffffff" />
          <directionalLight position={[5, -2, 3]} intensity={1.2} color="#e5e5e5" />
          <BracketScene material={material} wrapperRef={wrapperRef} />
        </Canvas>
      </div>
    );
  }
);

Bracket3D.displayName = "Bracket3D";
export default Bracket3D;

useGLTF.preload("/3d Models/Untitled.glb");
