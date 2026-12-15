"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

declare global {
  interface Window {
    __THREE_CLOCK_SUPPRESSED__?: boolean;
  }
}

if (typeof window !== "undefined" && !window.__THREE_CLOCK_SUPPRESSED__) {
  window.__THREE_CLOCK_SUPPRESSED__ = true;
  const origWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("Clock: This module has been deprecated")
    ) {
      return;
    }
    origWarn.apply(console, args);
  };
}

const scrollStore = { y: 0 };

function ArchitecturalPolyhedron() {
  const groupRef = useRef<THREE.Group>(null);

  const edgesGeometry = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(2.35, 1);
    const edges = new THREE.EdgesGeometry(ico);
    ico.dispose();
    return edges;
  }, []);

  useEffect(() => {
    return () => {
      edgesGeometry.dispose();
    };
  }, [edgesGeometry]);

  useFrame(() => {
    if (!groupRef.current) return;
    const t = performance.now() * 0.00025;
    const scrollShift = scrollStore.y * 0.0012;

    groupRef.current.rotation.y = t + scrollShift;
    groupRef.current.rotation.x = Math.sin(t * 0.7) * 0.22;
  });

  return (
    <group ref={groupRef} position={[2.4, 0.15, -1.5]}>
      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial color="#18181b" transparent opacity={0.075} />
      </lineSegments>
    </group>
  );
}

function AmbientPoints() {
  const count = 48;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 39.425) * 43758.5453;
      const rx = seed1 - Math.floor(seed1);
      const ry = seed2 - Math.floor(seed2);
      const rz = seed3 - Math.floor(seed3);

      pos[i * 3] = (rx - 0.5) * 14;
      pos[i * 3 + 1] = (ry - 0.5) * 9;
      pos[i * 3 + 2] = (rz - 0.5) * 4 - 2;
    }
    return pos;
  }, []);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame(() => {
    if (!pointsRef.current) return;
    const t = performance.now() * 0.00018;
    pointsRef.current.rotation.y = t;
    pointsRef.current.position.y = scrollStore.y * 0.0008;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#1d4ed8"
        transparent
        opacity={0.22}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export function Canvas3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      scrollStore.y = window.scrollY;
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full min-h-96" aria-hidden="true">
      <Canvas
        frameloop={isInView ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: false,
        }}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 45 }}
      >
        <ArchitecturalPolyhedron />
        <AmbientPoints />
      </Canvas>
    </div>
  );
}
