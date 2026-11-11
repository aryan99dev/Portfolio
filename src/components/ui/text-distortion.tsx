"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera, useFBO } from "@react-three/drei";
import * as THREE from "three";

interface TextDistortionProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  fontSize?: number;
  fontFamily?: string;
}

const TextDistortion: React.FC<TextDistortionProps> = ({
  children,
  className = "",
  style = {},
  fontSize = 120,
  fontFamily = "Arial",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      const rect = containerRef.current!.getBoundingClientRect();
      setDimensions({ width: rect.width, height: rect.height });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  if (!dimensions.width || !dimensions.height) {
    return (
      <div ref={containerRef} className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`} style={style}>
      <div className="absolute inset-0">
        <Canvas>
          <OrthographicCamera
            makeDefault
            args={[
              -dimensions.width / 2,
              dimensions.width / 2,
              dimensions.height / 2,
              -dimensions.height / 2,
              -1000,
              1000,
            ]}
            position={[0, 0, 2]}
          />
          <TextDistortionMesh
            text={
              typeof children === "string"
                ? children
                : extractTextFromChildren(children)
            }
            width={dimensions.width}
            height={dimensions.height}
            fontSize={fontSize}
            fontFamily={fontFamily}
          />
        </Canvas>
      </div>
    </div>
  );
};

function extractTextFromChildren(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (React.isValidElement(children)) {
    const childProps = children.props as { children?: React.ReactNode };
    if (childProps.children) {
      return extractTextFromChildren(childProps.children);
    }
  }
  if (Array.isArray(children)) {
    return children.map((child) => extractTextFromChildren(child)).join("");
  }
  return "";
}

function TextDistortionMesh({
  text,
  width,
  height,
  fontSize,
  fontFamily,
}: {
  text: string;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [meshes, setMeshes] = useState<React.ReactElement[]>([]);
  const mouse = useMouse();
  const [prevMouse, setPrevMouse] = useState({ x: 0, y: 0 });
  const [currentWave, setCurrentWave] = useState(0);
  const { gl, camera } = useThree();

  const max = 50;

  // Create text texture
  const textTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "transparent";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#bcbcbc";
    ctx.font = `${fontSize * 2}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Handle text with spans (simplified)
    const cleanText = text.replace(/<[^>]*>/g, "");
    ctx.fillText(cleanText, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [text, width, height, fontSize, fontFamily]);

  // Create brush texture for distortion
  const brushTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.5)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const scene = new THREE.Scene();

  const uniforms = useRef({
    uDisplacement: { value: new THREE.Texture() },
    uTexture: { value: textTexture },
    winResolution: { value: new THREE.Vector2(width, height) },
  });

  const fboBase = useFBO(width, height);

  useEffect(() => {
    const generatedMeshes = Array.from({ length: max }).map((_, i) => (
      <mesh
        key={i}
        position={[0, 0, 0]}
        ref={(el) => {
          meshRefs.current[i] = el;
        }}
        rotation={[0, 0, Math.random()]}
        visible={false}
      >
        <planeGeometry args={[60, 60, 1, 1]} />
        <meshBasicMaterial transparent={true} map={brushTexture} />
      </mesh>
    ));
    setMeshes(generatedMeshes);
  }, [brushTexture]);

  function setNewWave(x: number, y: number, currentWave: number) {
    const mesh = meshRefs.current[currentWave];
    if (mesh) {
      mesh.position.x = x - width / 2;
      mesh.position.y = -y + height / 2;
      mesh.visible = true;
      (mesh.material as THREE.Material).opacity = 1;
      mesh.scale.x = 1.75;
      mesh.scale.y = 1.75;
    }
  }

  function trackMousePos(x: number, y: number) {
    if (Math.abs(x - prevMouse.x) > 0.1 || Math.abs(y - prevMouse.y) > 0.1) {
      setCurrentWave((currentWave + 1) % max);
      setNewWave(x, y, currentWave);
    }
    setPrevMouse({ x, y });
  }

  useFrame(() => {
    trackMousePos(mouse.x, mouse.y);

    meshRefs.current.forEach((mesh) => {
      if (mesh && mesh.visible) {
        mesh.rotation.z += 0.025;
        (mesh.material as THREE.MeshBasicMaterial).opacity *= 0.95;
        mesh.scale.x = 0.98 * mesh.scale.x + 0.155;
        mesh.scale.y = 0.98 * mesh.scale.y + 0.155;
      }
    });

    // Render displacement texture
    gl.setRenderTarget(fboBase);
    gl.clear();
    meshRefs.current.forEach((mesh) => {
      if (mesh && mesh.visible) {
        scene.add(mesh);
      }
    });
    gl.render(scene, camera);
    meshRefs.current.forEach((mesh) => {
      if (mesh && mesh.visible) {
        scene.remove(mesh);
      }
    });

    uniforms.current.uDisplacement.value = fboBase.texture;
    gl.setRenderTarget(null);
  });

  return (
    <group>
      {meshes}
      <mesh>
        <planeGeometry args={[width, height, 1, 1]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent={true}
          uniforms={uniforms.current}
        />
      </mesh>
    </group>
  );
}

function useMouse() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mouseMove = (e: MouseEvent) => {
      setMouse({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", mouseMove);
    return () => window.removeEventListener("mousemove", mouseMove);
  }, []);

  return mouse;
}

const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
uniform sampler2D uTexture;
uniform sampler2D uDisplacement;
uniform vec2 winResolution;
varying vec2 vUv;
float PI = 3.141592653589793238;

void main() {
  vec2 vUvScreen = gl_FragCoord.xy / winResolution.xy;

  vec4 displacement = texture2D(uDisplacement, vUvScreen);
  float theta = displacement.r * 2.0 * PI;

  vec2 dir = vec2(sin(theta), cos(theta));
  vec2 uv = vUv + dir * displacement.r * 0.1;
  vec4 color = texture2D(uTexture, uv);

  gl_FragColor = color;
}
`;

export default TextDistortion;
