"use client";

import { Center, Environment, Float, useGLTF, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import React, { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Color stops mapped to scroll progress ────────────────────────────────
// 0.0  → silver (start)
// 0.33 → antique gold
// 0.66 → deep bronze / dark maroon
// 1.0  → near-black obsidian with red tint
const COLOR_STOPS = [
  { progress: 0.00, color: new THREE.Color("#C8C8D0") }, // silver
  { progress: 0.33, color: new THREE.Color("#C9A84C") }, // temple gold
  { progress: 0.66, color: new THREE.Color("#6B3A1F") }, // dark bronze
  { progress: 1.00, color: new THREE.Color("#1A0A0A") }, // obsidian
];

// Lerp between color stops based on 0–1 scroll progress
function getScrollColor(progress) {
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    const a = COLOR_STOPS[i];
    const b = COLOR_STOPS[i + 1];
    if (progress >= a.progress && progress <= b.progress) {
      const t = (progress - a.progress) / (b.progress - a.progress);
      return a.color.clone().lerp(b.color, t);
    }
  }
  return COLOR_STOPS[COLOR_STOPS.length - 1].color.clone();
}

// ─── Particle ring ────────────────────────────────────────────────────────
const ParticleRing = ({ count = 120, radius = 2.8 }) => {
  const meshRef = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = radius + (Math.random() - 0.5) * 0.6;
      arr[i * 3]     = Math.cos(angle) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 0.8;
      arr[i * 3 + 2] = Math.sin(angle) * r;
    }
    return arr;
  }, [count, radius]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = clock.getElapsedTime() * 0.08;
    meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.15) * 0.05;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#aaaacc" transparent opacity={0.55} sizeAttenuation />
    </points>
  );
};

// ─── Dust motes ───────────────────────────────────────────────────────────
const DustMotes = ({ count = 60 }) => {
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
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.04;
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

// ─── Model mesh — reads scroll progress every frame ───────────────────────
const ModelMesh = ({ scrollProgress }) => {
  const { scene } = useGLTF("/model.glb");

  // Start silver
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color:              new THREE.Color("#C8C8D0"),
        metalness:          1,
        roughness:          0.25,
        clearcoat:          1,
        clearcoatRoughness: 0.05,
        reflectivity:       1,
        envMapIntensity:    3,
      }),
    []
  );

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.material    = material;
        child.castShadow  = true;
        child.receiveShadow = true;
      }
    });
  }, [scene, material]);

  // Every frame: pull scroll progress → update material color smoothly
  useFrame(() => {
    const p = scrollProgress.current;
    const target = getScrollColor(p);
    material.color.lerp(target, 0.06); // 0.06 = smooth lag, not instant snap

    // Roughness also shifts: silver is polished, obsidian is matte
    const targetRoughness = 0.25 + p * 0.45;
    material.roughness += (targetRoughness - material.roughness) * 0.05;

    // Metalness drops slightly at the dark end (stone-like)
    const targetMetal = 1.0 - p * 0.35;
    material.metalness += (targetMetal - material.metalness) * 0.05;

    material.needsUpdate = false; // color/roughness don't need full recompile
  });

  return (
    <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.85}>
      <group rotation={[0, 0, 0]} position={[0, 0, 0]}>
        <primitive object={scene} scale={0.15} />
      </group>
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

    gsap.set(groupRef.current.rotation, { y: 0, x: 0 });
    gsap.set(groupRef.current.scale,    { x: 1, y: 1, z: 1 });

    // Rotation driven by scroll
    const rotTl = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start:   "top top",
        end:     "bottom bottom",
        scrub:   2,
        onUpdate: (self) => {
          // Write scroll progress into the ref — ModelMesh reads it every frame
          scrollProgress.current = self.progress;
        },
      },
    });

    rotTl.to(groupRef.current.rotation, {
      y:    Math.PI * 2,
      ease: "none",
    });

    // Scale: starts at 1, grows slightly to 1.12 at mid-scroll, returns to 0.92
    const scaleTl = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start:   "top top",
        end:     "bottom bottom",
        scrub:   3,
      },
    });
    scaleTl
      .to(groupRef.current.scale, { x: 1.12, y: 1.12, z: 1.12, ease: "sine.inOut" })
      .to(groupRef.current.scale, { x: 0.92, y: 0.92, z: 0.92, ease: "sine.inOut" });

    return () => {
      
    };
  }, [groupRef, scrollProgress]);

  return (
    <>
      <Environment preset="studio" />
      <AnimatedLights />
      <CameraRig mousePos={mousePos} />
      {/* <ParticleRing /> */}
      <DustMotes />

      <group ref={groupRef}>
        <Center>
          <ModelMesh scrollProgress={scrollProgress} />
        </Center>
      </group>

      <Sparkles count={40} scale={5} size={1.2} speed={0.3} opacity={0.4} color="#ccccff" />
    </>
  );
};

// ─── Export ───────────────────────────────────────────────────────────────
const Model = ({ mousePos }) => {
  const modelRef      = useRef();
  const scrollProgress = useRef(0); // 0 → 1, written by ScrollTrigger

  return (
    <section
      style={{
        position:      "fixed",
        top:           0,
        left:          0,
        width:         "100%",
        height:        "100vh",
        pointerEvents: "none",
        zIndex:        0,
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{
          antialias:           true,
          alpha:               true,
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