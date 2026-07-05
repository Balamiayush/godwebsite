"use client";

import { Center, Environment, Float, useGLTF, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import React, { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Color stops mapped to scroll progress ────────────────────────────────
const COLOR_STOPS = [
  { progress: 0.00, color: new THREE.Color("#C8C8D0") }, // silver
  { progress: 0.33, color: new THREE.Color("#C9A84C") }, // temple gold
  { progress: 0.66, color: new THREE.Color("#6B3A1F") }, // dark bronze
  { progress: 1.00, color: new THREE.Color("#1A0A0A") }, // obsidian
];

// Reusable target color to prevent garbage collection on every single frame
const TARGET_COLOR = new THREE.Color();

function getScrollColor(progress) {
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    const a = COLOR_STOPS[i];
    const b = COLOR_STOPS[i + 1];
    if (progress >= a.progress && progress <= b.progress) {
      const t = (progress - a.progress) / (b.progress - a.progress);
      return TARGET_COLOR.copy(a.color).lerp(b.color, t);
    }
  }
  return TARGET_COLOR.copy(COLOR_STOPS[COLOR_STOPS.length - 1].color);
}

// ─── Dust motes ───────────────────────────────────────────────────────────
const DustMotes = ({ count = 50 }) => {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 7;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.04;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.008} color="#ffffff" transparent opacity={0.2} sizeAttenuation />
    </points>
  );
};

// ─── Camera rig ───────────────────────────────────────────────────────────
const CameraRig = ({ mousePos }) => {
  const { camera } = useThree();
  useFrame(() => {
    if (!mousePos?.current) return;
    const { x, y } = mousePos.current;
    camera.position.x += (x * 0.4 - camera.position.x) * 0.05;
    camera.position.y += (-y * 0.3 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });
  return null;
};

// ─── Model mesh — Responsive Scale + Framerate Independent Updates ───────
const ModelMesh = ({ scrollProgress }) => {
  const { scene } = useGLTF("/model.glb");
  const { viewport } = useThree();

  // Dynamically calculate scale based on viewport width to ensure responsiveness
  const responsiveScale = useMemo(() => {
    const baseScale = 0.15;
    // Shrink scale slightly on narrow viewports (mobile)
    return viewport.width < 4 ? baseScale * (viewport.width / 4) : baseScale;
  }, [viewport.width]);

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color:              new THREE.Color("#C8C8D0"),
        metalness:          0,
        roughness:          0.25,
        clearcoat:          1,
        clearcoatRoughness: 0.05,
        reflectivity:       1,
        envMapIntensity:    2.5, // Slightly lower for optimal mobile performance
      }),
    []
  );

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.material = material;
      }
    });
  }, [scene, material]);

  useFrame(() => {
    const p = scrollProgress.current;
    const target = getScrollColor(p);
    material.color.lerp(target, 0.06);

    const targetRoughness = 0.25 + p * 0.45;
    material.roughness += (targetRoughness - material.roughness) * 0.05;

    const targetMetal = 1.0 - p * 0.35;
    material.metalness += (targetMetal - material.metalness) * 0.05;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.85}>
      <primitive object={scene} scale={responsiveScale} />
    </Float>
  );
};

// ─── Lights ───────────────────────────────────────────────────────────────
const AnimatedLights = () => {
  const light1 = useRef();
  const light2 = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (light1.current) {
      light1.current.position.x = Math.sin(t * 0.5) * 4;
      light1.current.position.y = Math.cos(t * 0.3) * 2 + 1;
      light1.current.intensity   = 1.2 + Math.sin(t * 0.7) * 0.3;
    }
    if (light2.current) {
      light2.current.position.x = Math.cos(t * 0.4) * 3;
      light2.current.position.z = Math.sin(t * 0.6) * 3;
      light2.current.intensity   = 0.6 + Math.cos(t * 0.9) * 0.2;
    }
  });

  return (
    <>
      <pointLight ref={light1} position={[4, 2, 2]}  color="#a0aaff" intensity={1.2} />
      <pointLight ref={light2} position={[-3, -1, 3]} color="#ffccaa" intensity={0.6} />
    </>
  );
};

// ─── Scene — scroll animation + color/scale progress ─────────────────────
const Scene = ({ mousePos, groupRef, scrollProgress }) => {
  useEffect(() => {
    if (!groupRef.current) return;

    // Reset initial states
    gsap.set(groupRef.current.rotation, { y: 0, x: 0 });
    gsap.set(groupRef.current.scale,    { x: 1, y: 1, z: 1 });

    const rotTl = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start:   "top top",
        end:     "bottom bottom",
        scrub:   1.5, // Slightly lower scrub latency for tighter responsiveness
        onUpdate: (self) => {
          scrollProgress.current = self.progress;
        },
      },
    });

    rotTl.to(groupRef.current.rotation, {
      y:    Math.PI * 2,
      ease: "none",
    });

    const scaleTl = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start:   "top top",
        end:     "bottom bottom",
        scrub:   2,
      },
    });
    
    scaleTl
      .to(groupRef.current.scale, { x: 1.1, y: 1.1, z: 1.1, ease: "sine.inOut" })
      .to(groupRef.current.scale, { x: 0.9, y: 0.9, z: 0.9, ease: "sine.inOut" });

    // Clean up triggers gracefully to avoid serious memory leaks
    return () => {
      rotTl.scrollTrigger?.kill();
      scaleTl.scrollTrigger?.kill();
    };
  }, [groupRef, scrollProgress]);

  return (
    <>
      <Environment preset="studio" />
      <AnimatedLights />
      <CameraRig mousePos={mousePos} />
      <DustMotes />

      <group ref={groupRef}>
        <Center>
          <ModelMesh scrollProgress={scrollProgress} />
        </Center>
      </group>

      <Sparkles count={30} scale={5} size={1.2} speed={0.3} opacity={0.4} color="#ccccff" />
    </>
  );
};

// ─── Export ───────────────────────────────────────────────────────────────
const Model = ({ mousePos }) => {
  const modelRef       = useRef();
  const scrollProgress = useRef(0);

  return (
    <section className="w-full h-full fixed inset-0 z-[10] pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 2]} // Performance: limits retina calculations on 3x screens
        gl={{
          antialias:           true,
          alpha:               true,
          powerPreference:    "high-performance",
          toneMapping:         THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <Suspense fallback={null}>
          <Scene
            mousePos={mousePos}
            groupRef={modelRef}
            scrollProgress={scrollProgress}
          />
        </Suspense>
      </Canvas>
    </section>
  );
};

export default Model;

useGLTF.preload("/model.glb");