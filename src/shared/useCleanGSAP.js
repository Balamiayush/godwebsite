"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useCleanGSAP(callback, deps = []) {
  const scopeRef = useRef(null);

  useGSAP(() => {
    if (!scopeRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      callback({
        gsap,
        ScrollTrigger,
        mm,
        scope: scopeRef.current,
      });
    }, scopeRef);

    return () => {
      ctx.revert();
      
      mm.revert();

      // ONLY clear triggers inside scope (safe)
      ScrollTrigger.getAll().forEach((t) => {
        if (scopeRef.current?.contains(t.trigger)) {
          t.kill();
        }
      });

      ScrollTrigger.clearScrollMemory();
    };
  }, { scope: scopeRef, dependencies: deps });

  return scopeRef;
}